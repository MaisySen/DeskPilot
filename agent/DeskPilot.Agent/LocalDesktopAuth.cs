using System.Globalization;
using System.Net;
using System.Security.Cryptography;
using System.Text;

namespace DeskPilot.Agent;

/// <summary>Authenticates desktop requests independently from DeskPilot's USB and Wi-Fi pairing.</summary>
internal static class LocalDesktopAuth
{
    private const string SignInPath = "/desktop-signin";
    private const string CookieName = "__Host-DeskPilotDesktop";
    private static readonly TimeSpan BrowserLifetime = TimeSpan.FromHours(8);
    private static readonly object TicketsLock = new();
    private static readonly Dictionary<string, long> UsedTickets = [];
    private static byte[] key = [];
    private static string adminKey = "";
    private static string hookKey = "";
    private static string browserHost = "";

    internal static string HookHeaderPath { get; private set; } = "";

    internal static void Initialize(string configDir)
    {
        Directory.CreateDirectory(configDir);
        string keyPath = Path.Combine(configDir, "desktop-access.key");
        if (!File.Exists(keyPath))
        {
            string temp = keyPath + "." + Guid.NewGuid().ToString("N");
            try
            {
                AppPaths.WriteAllTextPrivate(temp, Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(32)));
                try { File.Move(temp, keyPath); } catch (IOException) when (File.Exists(keyPath)) { }
            }
            finally { File.Delete(temp); }
        }
        adminKey = File.ReadAllText(keyPath).Trim();
        if (adminKey.Length != 64 || adminKey.Any(c => !char.IsAsciiHexDigitLower(c)))
            throw new InvalidDataException("Invalid DeskPilot desktop credential.");
        key = Convert.FromHexString(adminKey);
        hookKey = Sign("hook", "v1");
        browserHost = "deskpilot-" + Sign("origin", "v1")[..16] + ".localhost";
        HookHeaderPath = Path.Combine(configDir, "desktop-hook.header");
        var header = "Authorization: Bearer " + hookKey;
        if (!File.Exists(HookHeaderPath) || File.ReadAllText(HookHeaderPath).Trim() != header)
            AppPaths.WriteAllTextPrivate(HookHeaderPath, header + "\n");
    }

    internal static string BrowserOrigin(int port) => $"http://{browserHost}:{port}";
    internal static bool IsBrowserHost(string host) => browserHost.Length > 0 && browserHost.Equals(host, StringComparison.OrdinalIgnoreCase);

    internal static string SignInUrl(int port) => BrowserOrigin(port) + SignInPath + "#" +
        Mint("login", TimeSpan.FromSeconds(90));

    internal static string CurlHeaderArgument(bool fromWsl = false)
    {
        if (HookHeaderPath.Length == 0) return "";
        if (fromWsl)
        {
            var escaped = "'" + HookHeaderPath.Replace("'", "'\"'\"'") + "'";
            return $" --header \"@$(wslpath -u {escaped})\"";
        }
        return $" --header \"@{HookHeaderPath.Replace('\\', '/')}\"";
    }

    private static string Sign(string purpose, string content) =>
        Convert.ToHexStringLower(HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(purpose + "\n" + content)));

    private static bool Equal(string value, string expected) =>
        value.Length == 64 && expected.Length == 64 && value.All(char.IsAsciiHexDigitLower) &&
        CryptographicOperations.FixedTimeEquals(Encoding.ASCII.GetBytes(value), Encoding.ASCII.GetBytes(expected));

    private static long Now() => DateTimeOffset.UtcNow.ToUnixTimeSeconds();

    private static string Mint(string purpose, TimeSpan lifetime)
    {
        var expires = (Now() + (long)lifetime.TotalSeconds).ToString(CultureInfo.InvariantCulture);
        var payload = expires + "." + Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(16));
        return payload + "." + Sign(purpose, payload);
    }

    private static bool Valid(string purpose, string token, out long expires)
    {
        expires = 0;
        if (token.Length > 128) return false;
        var pieces = token.Split('.');
        if (pieces.Length != 3 || pieces[1].Length != 32 ||
            !long.TryParse(pieces[0], NumberStyles.None, CultureInfo.InvariantCulture, out expires) ||
            expires <= Now()) return false;
        return Equal(pieces[2], Sign(purpose, pieces[0] + "." + pieces[1]));
    }

    private static bool Consume(string ticket)
    {
        if (!Valid("login", ticket, out var expires)) return false;
        lock (TicketsLock)
        {
            long now = Now();
            foreach (var expired in UsedTickets.Where(entry => entry.Value <= now).ToArray())
                UsedTickets.Remove(expired.Key);
            return UsedTickets.TryAdd(ticket, expires);
        }
    }

    private static bool IsHook(PathString path) => path == ClaudeHook.Endpoint || path == ClaudeHook.ContinuedEndpoint
        || path == CodexHook.Endpoint || path == CursorHook.Endpoint || path == WorkBuddyHook.Endpoint;

    internal static async Task<bool> AllowAsync(HttpContext ctx, int port)
    {
        var request = ctx.Request;
        if (request.Path == SignInPath)
        {
            await SignInAsync(ctx, port);
            return false;
        }

        var header = request.Headers.Authorization.ToString();
        if (header.StartsWith("Bearer ", StringComparison.Ordinal) &&
            (Equal(header[7..], adminKey) || (HttpMethods.IsPost(request.Method) && IsHook(request.Path) && Equal(header[7..], hookKey))))
            return true;

        if (IsBrowserHost(request.Host.Host) &&
            request.Headers["Sec-Fetch-Site"].ToString() is "same-origin" or "none" &&
            request.Cookies.TryGetValue(CookieName, out var session) && Valid("browser", session, out _))
            return true;

        ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
        ctx.Response.Headers.CacheControl = "no-store";
        await ctx.Response.WriteAsync("Open DeskPilot Settings from the DeskPilot tray menu or Windows Start.");
        return false;
    }

    private static async Task SignInAsync(HttpContext ctx, int port)
    {
        var req = ctx.Request;
        var res = ctx.Response;
        res.Headers.CacheControl = "no-store";
        res.Headers["Referrer-Policy"] = "no-referrer";
        res.Headers["X-Frame-Options"] = "DENY";
        if (!IsBrowserHost(req.Host.Host))
        {
            res.StatusCode = StatusCodes.Status404NotFound;
            return;
        }
        if (HttpMethods.IsGet(req.Method))
        {
            var nonce = Convert.ToBase64String(RandomNumberGenerator.GetBytes(16));
            res.Headers["Content-Security-Policy"] = $"default-src 'none'; script-src 'nonce-{nonce}'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
            res.ContentType = "text/html; charset=utf-8";
            await res.WriteAsync(SignInHtml.Replace("__NONCE__", nonce));
            return;
        }

        if (!HttpMethods.IsPost(req.Method) || req.Headers.Origin.ToString() != BrowserOrigin(port)
            || req.Headers["Sec-Fetch-Site"].ToString() != "same-origin"
            || req.ContentType != "text/plain;charset=UTF-8" || req.ContentLength is null or <= 0 or > 128)
        {
            res.StatusCode = StatusCodes.Status403Forbidden;
            return;
        }
        using var reader = new StreamReader(req.Body, Encoding.UTF8, leaveOpen: true);
        if (!Consume(await reader.ReadToEndAsync(ctx.RequestAborted)))
        {
            res.StatusCode = StatusCodes.Status401Unauthorized;
            return;
        }
        res.Cookies.Append(CookieName, Mint("browser", BrowserLifetime), new CookieOptions
        {
            HttpOnly = true, Secure = true, SameSite = SameSiteMode.Strict, MaxAge = BrowserLifetime, Path = "/",
        });
        res.StatusCode = StatusCodes.Status204NoContent;
    }

    private const string SignInHtml = """
        <!doctype html><meta charset="utf-8"><title>DeskPilot sign-in</title>
        <main><h1>DeskPilot Settings</h1><p id="status">Open Settings from the DeskPilot tray icon or Windows Start.</p></main>
        <script nonce="__NONCE__">
          (async () => {
            const ticket = location.hash.slice(1);
            history.replaceState(null, '', '/desktop-signin');
            if (!ticket) return;
            try {
              const response = await fetch('/desktop-signin', {method:'POST',
                headers:{'Content-Type':'text/plain;charset=UTF-8'}, body:ticket, cache:'no-store'});
              if (!response.ok) return;
              const check = await fetch('/api/info', {cache:'no-store'});
              if (check.ok) location.replace('/');
              else document.getElementById('status').textContent = 'Allow localhost cookies and reopen DeskPilot Settings.';
            } catch (_) {}
          })();
        </script>
        """;
}
