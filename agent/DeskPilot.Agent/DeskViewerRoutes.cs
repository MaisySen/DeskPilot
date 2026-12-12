namespace DeskPilot.Agent;

internal static class DeskViewerRoutes
{
    private const string ViewerProof = "X-DeskPilot-Viewer";
    private static readonly SemaphoreSlim GitHubSlot = new(1, 1);
#if WINDOWS
    private static readonly SemaphoreSlim CaptureSlot = new(1, 1);
#endif

    internal static void Map(WebApplication app, RequestGate gate)
    {
        var settings = app.MapGroup("/api/settings/viewers/{scope}");
        settings.MapPost("/allow", IResult (string scope, DeskViewerSessions sessions) =>
        {
            if (DeskViewerSessions.Scope(scope) is not { } viewer) return Results.NotFound();
            var grant = sessions.Allow(viewer);
            return Results.Ok(new { code = grant.Code, expires = grant.Expires });
        });
        settings.MapPost("/revoke", IResult (string scope, DeskViewerSessions sessions) =>
        {
            if (DeskViewerSessions.Scope(scope) is not { } viewer) return Results.NotFound();
            sessions.Revoke(viewer);
            return Results.NoContent();
        });

        var phone = app.MapGroup("/api/viewers/{scope}");
        phone.MapPost("/claim", IResult (string scope, HttpRequest req, DeskViewerSessions sessions) =>
        {
            if (DeskViewerSessions.Scope(scope) is not { } viewer) return Results.NotFound();
            if (!Paired(gate, req)) return Results.StatusCode(403);
            var grant = sessions.Claim(viewer, req.Headers[ViewerProof].ToString(), req.Headers.Authorization.ToString());
            return grant is { } value ? Results.Ok(new { token = value.Token, expires = value.Expires }) : Results.StatusCode(403);
        });
        phone.MapGet("/data", async Task<IResult> (string scope, HttpRequest req, ConfigStore config, DeskViewerSessions sessions, CancellationToken ct) =>
        {
            if (DeskViewerSessions.Scope(scope) is not { } viewer) return Results.NotFound();
            var proof = req.Headers[ViewerProof].ToString();
            var credential = req.Headers.Authorization.ToString();
            bool Allowed() => Paired(gate, req) && sessions.Authorized(viewer, proof, credential);
            if (!Allowed()) return Results.StatusCode(403);

            if (viewer == DeskViewer.GitHub)
            {
                if (!await GitHubSlot.WaitAsync(0, ct)) return Results.StatusCode(429);
                try
                {
                    if (!Allowed()) return Results.StatusCode(403);
                    var accounts = config.Get().GitHubViewerAccounts.ToArray();
                    var data = await Task.WhenAll(accounts.Select(account => GitHub(account, ct)));
                    if (!Allowed() || !accounts.SequenceEqual(config.Get().GitHubViewerAccounts)) return Results.StatusCode(403);
                    return Results.Json(data);
                }
                finally { GitHubSlot.Release(); }
            }

#if WINDOWS
            if (!await CaptureSlot.WaitAsync(0, ct)) return Results.StatusCode(429);
            try
            {
                if (!Allowed()) return Results.StatusCode(403);
                var frame = VsCodeCapture.Snapshot(viewer == DeskViewer.Desktop);
                if (!Allowed()) return Results.StatusCode(403);
                return frame.Length > 0 ? Results.File(frame, "image/jpeg") : Results.StatusCode(503);
            }
            catch (System.ComponentModel.Win32Exception) { return Results.StatusCode(503); }
            catch (System.Runtime.InteropServices.ExternalException) { return Results.StatusCode(503); }
            finally { CaptureSlot.Release(); }
#else
            return Results.StatusCode(501);
#endif
        });
    }

    private static bool Paired(RequestGate gate, HttpRequest req) => gate.PhoneAllowed(req.HttpContext.Connection.LocalPort,
        req.IsHttps, req.Method, req.Path, req.Headers.Origin.ToString(), req.Headers.Authorization.ToString());

    private static async Task<object> GitHub(string account, CancellationToken cancellation)
    {
        try { return await GitHubMonitor.FetchViewerAccount(account, cancellation); }
        catch (OperationCanceledException) when (cancellation.IsCancellationRequested) { throw; }
        catch (Exception) { return new { user = account, error = "GitHub account is unavailable." }; }
    }
}
