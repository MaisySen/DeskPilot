using System.Globalization;
using System.Security.Cryptography;
using System.Text;

namespace DeskPilot.Agent;

internal enum DeskViewer { Desktop, VsCode, GitHub }

/// <summary>Short-lived grants issued from authenticated desktop settings, one per viewer.</summary>
internal sealed class DeskViewerSessions(TimeProvider clock)
{
    private sealed record Pending(byte[] Code, DateTimeOffset Expires, int Attempts);
    private sealed record Active(byte[] Proof, DateTimeOffset Expires);
    private readonly Lock _lock = new();
    private readonly Dictionary<DeskViewer, Pending> _pending = [];
    private readonly Dictionary<DeskViewer, Active> _active = [];

    internal static DeskViewer? Scope(string name) => name switch
    {
        "desktop" => DeskViewer.Desktop,
        "vscode" => DeskViewer.VsCode,
        "github" => DeskViewer.GitHub,
        _ => null,
    };

    internal (string Code, DateTimeOffset Expires) Allow(DeskViewer viewer)
    {
        var code = RandomNumberGenerator.GetInt32(100_000_000).ToString("D8", CultureInfo.InvariantCulture);
        var expires = clock.GetUtcNow().AddMinutes(2);
        lock (_lock)
        {
            _active.Remove(viewer);
            _pending[viewer] = new Pending(Hash(code), expires, 5);
        }
        return (code, expires);
    }

    internal (string Token, DateTimeOffset Expires)? Claim(DeskViewer viewer, string code, string credential)
    {
        if (code.Length != 8 || !code.All(char.IsAsciiDigit) || credential.Length == 0) return null;
        lock (_lock)
        {
            var now = clock.GetUtcNow();
            if (!_pending.TryGetValue(viewer, out var pending) || now >= pending.Expires)
            {
                _pending.Remove(viewer);
                return null;
            }
            if (!CryptographicOperations.FixedTimeEquals(pending.Code, Hash(code)))
            {
                if (pending.Attempts <= 1) _pending.Remove(viewer);
                else _pending[viewer] = pending with { Attempts = pending.Attempts - 1 };
                return null;
            }

            _pending.Remove(viewer);
            var token = Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(32));
            var expires = now.AddMinutes(10);
            _active[viewer] = new Active(Proof(token, credential), expires);
            return (token, expires);
        }
    }

    internal bool Authorized(DeskViewer viewer, string token, string credential)
    {
        if (token.Length != 64 || !token.All(char.IsAsciiHexDigitLower) || credential.Length == 0) return false;
        lock (_lock)
            return _active.TryGetValue(viewer, out var active) && clock.GetUtcNow() < active.Expires
                && CryptographicOperations.FixedTimeEquals(active.Proof, Proof(token, credential));
    }

    internal void Revoke(DeskViewer viewer)
    {
        lock (_lock)
        {
            _pending.Remove(viewer);
            _active.Remove(viewer);
        }
    }

    private static byte[] Hash(string value) => SHA256.HashData(Encoding.UTF8.GetBytes(value));
    private static byte[] Proof(string token, string credential) => Hash(token + "\n" + credential);
}
