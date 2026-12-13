namespace DeskPilot.Agent;

/// <summary>
/// Who may reach what, decided by the port a request came in on. It lives here rather than inline in Program.cs so tests
/// can put it in front of real endpoints on real (free) ports, and so a long-lived phone stream can ask it again later.
/// <list type="bullet">
/// <item>Local port (127.0.0.1 only): the Host check blocks DNS rebinding; from browsers only the settings page itself (same
/// origin) is accepted (no CSRF). The phone bridge's paths are refused here: nothing on this computer needs them, and any
/// local process (another user's, a sandboxed app with network access) could otherwise read every copy.</item>
/// <item>The phone's USB tunnel ends on a port of its own (UsbLink): every app on the phone can reach the tunnel, so it is
/// TLS with the certificate the app pins (handed over adb), needs the key the DeskPilot app made (read over adb), and serves
/// only the phone API.</item>
/// <item>The optional Wi-Fi port only serves the phone API, only over TLS, and only with the paired token.</item>
/// </list>
/// </summary>
/// <param name="lanPort">The Wi-Fi listener's port, or null when the agent did not open one.</param>
/// <param name="spotifyCallback">True for the browser's return from the Spotify sign-in, which a foreign site starts.</param>
internal sealed class RequestGate(int localPort, string[] sameOrigins, UsbLink usb, int? lanPort, ConfigStore config,
    Func<HttpContext, bool> spotifyCallback, ILogger log, bool authenticateDesktop = false)
{
    private enum Listener { Unknown, Desktop, Usb, Wifi }

    // Register the actual bound endpoints once. Reject ambiguous configurations
    // at startup and never fall back to desktop permissions for an unknown port.
    private readonly Dictionary<int, Listener> listeners = Bind(localPort, usb.Port, lanPort);

    private static Dictionary<int, Listener> Bind(int desktop, int tunnel, int? wireless)
    {
        var ports = new Dictionary<int, Listener> { { desktop, Listener.Desktop }, { tunnel, Listener.Usb } };
        if (wireless.HasValue) ports.Add(wireless.Value, Listener.Wifi);
        if (ports.Keys.Any(p => p is < 1 or > 65535))
            throw new ArgumentOutOfRangeException(nameof(desktop), "Listener ports must be valid TCP ports.");
        return ports;
    }

    private Listener Resolve(int port, bool tls) => listeners.GetValueOrDefault(port) switch
    {
        Listener.Desktop when !tls => Listener.Desktop,
        Listener.Usb when tls => Listener.Usb,
        Listener.Wifi when tls => Listener.Wifi,
        _ => Listener.Unknown
    };

    /// <summary>
    /// True when the request came from the iOS companion app, either by the explicit <c>X-DeskPilot-Platform: ios</c>
    /// header or by an Apple device identifier in <c>X-DeskPilot-Model</c> (for builds before the platform header existed).
    /// </summary>
    internal static bool IsIosApp(IHeaderDictionary headers)
    {
        if (headers.TryGetValue("X-DeskPilot-Platform", out var platform)
            && string.Equals(platform.ToString().Trim(), "ios", StringComparison.OrdinalIgnoreCase))
            return true;
        if (headers.TryGetValue("X-DeskPilot-Model", out var model))
        {
            var m = model.ToString().Trim();
            if (m.StartsWith("iOS ", StringComparison.OrdinalIgnoreCase)
                || m.StartsWith("iPhone", StringComparison.OrdinalIgnoreCase)
                || m.StartsWith("iPad", StringComparison.OrdinalIgnoreCase)
                || m.StartsWith("iPod", StringComparison.OrdinalIgnoreCase))
                return true;
        }
        return false;
    }

    /// <summary>
    /// The phone bridge's phone-only namespace: reached only through the USB tunnel or the Wi-Fi port, with the phone's key.
    /// <c>/api/bridge/notification/test</c> is the Settings page's local test button (not on the Wi-Fi allow-list in Lan.cs).
    /// </summary>
    public static bool IsBridgePath(PathString path) =>
        path.StartsWithSegments("/api/bridge") && !path.Equals("/api/bridge/notification/test", StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// True while a request on this port with this key may reach a phone path: the USB key check or the Wi-Fi check, the
    /// same ones <see cref="InvokeAsync"/> makes. A stream that stays open asks again with what its request carried, so a
    /// key that is revoked (a new Wi-Fi key, Wi-Fi turned off, a phone unplugged) ends it. Never true for the local port.
    /// </summary>
    public bool PhoneAllowed(int port, bool isHttps, string method, PathString path, string origin, string? authorization)
    {
        return Resolve(port, isHttps) switch
        {
            Listener.Usb => usb.Authorize(method, path, origin, authorization) == UsbLink.Access.Allowed,
            Listener.Wifi => Lan.AuthorizeRequest(config.Get().Lan, method, path, origin, authorization, null) == Lan.LanAccess.Phone,
            _ => false
        };
    }

    public async Task InvokeAsync(HttpContext ctx, Func<Task> next)
    {
        var origin = ctx.Request.Headers.Origin.ToString();
        var listener = Resolve(ctx.Connection.LocalPort, ctx.Request.IsHttps);
        if (listener == Listener.Unknown)
        {
            ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }
        if (listener == Listener.Usb)
        {
            // the phone over USB: only with its app's key, and only the paths the phone uses
            var access = usb.Authorize(ctx.Request.Method, ctx.Request.Path, origin, ctx.Request.Headers.Authorization);
            if (access != UsbLink.Access.Allowed)
            {
                ctx.Response.StatusCode = access == UsbLink.Access.Unauthorized ? StatusCodes.Status401Unauthorized : StatusCodes.Status403Forbidden;
                return;
            }
        }
        else if (listener == Listener.Wifi)
        {
            // The phone's key opens the panel API; the separate webhook key opens only the webhook endpoints, in a header
            // or, for senders that cannot set headers, in ?token= (URLs end up in logs, so it must not be the phone's key).
            var lan = config.Get().Lan;
            var access = Lan.AuthorizeRequest(lan, ctx.Request.Method, ctx.Request.Path, origin,
                ctx.Request.Headers.Authorization, ctx.Request.Query["token"]);
            if (access == Lan.LanAccess.Denied)
            {
                ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
                return;
            }
            if (access is Lan.LanAccess.PairingClaim or Lan.LanAccess.Webhook)
            {
                // pairing claims and webhooks must not touch phone registry, app version or "phone connected" updates
                if (access == Lan.LanAccess.PairingClaim)
                    ctx.Features.Get<Microsoft.AspNetCore.Http.Features.IHttpMaxRequestBodySizeFeature>()!.MaxRequestBodySize = 1024;
                ctx.Response.Headers.CacheControl = "no-store";
                await next();
                return;
            }
        }
        else
        {
            var host = ctx.Request.Host.Host;
            if (listener != Listener.Desktop || (host != "127.0.0.1" && host != "localhost" && !(authenticateDesktop && LocalDesktopAuth.IsBrowserHost(host)))
                || (origin != "" && !sameOrigins.Contains(origin))
                || IsBridgePath(ctx.Request.Path)
                || (!spotifyCallback(ctx) && BrowserGuard.IsForeign(ctx.Request.Headers["Sec-Fetch-Site"], ctx.Request.Headers["Sec-Fetch-Mode"], ctx.Request.Method, ctx.Request.Path)))
            {
                ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
                return;
            }
            if (authenticateDesktop && !spotifyCallback(ctx) && !await LocalDesktopAuth.AllowAsync(ctx, localPort)) return;
        }
        // any request from the app shows the phone is there, not only a state poll: an app on the live stream polls
        // nothing, and a stream that is not yet (or no longer) open must not hide the phone from a permission prompt (#497)
        if (ctx.Request.Headers.ContainsKey("X-DeskPilot-App"))
            Interlocked.Exchange(ref ApprovalStore.PhoneLastSeen, DateTimeOffset.UtcNow.ToUnixTimeMilliseconds());
        if (ctx.Request.Headers.TryGetValue("X-DeskPilot-Device", out var device))
        {
            var problem = PhoneRegistry.Touch(device.ToString(), ctx.Request.Headers["X-DeskPilot-Model"].ToString(),
                listener == Listener.Usb ? "USB" : listener == Listener.Desktop ? "local" : "Wi-Fi", ctx.Request.Headers["X-DeskPilot-WebView"].ToString());
            if (problem is not null) log.LogWarning("A connected phone reported an outdated WebView. Check the device list in settings.");
        }
        // Only Android app versions are compared against the APK release in UpdateService.Status(): the iOS app has its
        // own version (e.g. 0.1.0), and storing it here would show false update prompts and reinstall the Android APK (#604).
        if (!IsIosApp(ctx.Request.Headers) && ctx.Request.Headers.TryGetValue("X-DeskPilot-App", out var appVersion) && appVersion.ToString().Length is > 0 and < 32)
            UpdateService.AppVersion = appVersion.ToString();
        ctx.Response.Headers.CacheControl = "no-store";
        // only the panel may be framed, and only by the settings page itself (the live preview)
        ctx.Response.Headers["X-Frame-Options"] = ctx.Request.Path.StartsWithSegments("/panel") ? "SAMEORIGIN" : "DENY";
        await next();
    }
}
