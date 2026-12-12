using DeskPilot.Agent;
using Xunit;

public sealed class DeskViewerSessionTests
{
    private const string UsbCredential = "synthetic USB credential";
    private const string WifiCredential = "synthetic Wi-Fi credential";

    [Fact]
    public void GrantCanBeClaimedOnceAndOnlyAuthorizesItsViewerAndConnection()
    {
        var sessions = new DeskViewerSessions(TimeProvider.System);
        var approval = sessions.Allow(DeskViewer.VsCode);

        Assert.Null(sessions.Claim(DeskViewer.Desktop, approval.Code, UsbCredential));
        var session = sessions.Claim(DeskViewer.VsCode, approval.Code, UsbCredential);
        Assert.NotNull(session);
        Assert.Null(sessions.Claim(DeskViewer.VsCode, approval.Code, UsbCredential));

        Assert.True(sessions.Authorized(DeskViewer.VsCode, session.Value.Token, UsbCredential));
        Assert.False(sessions.Authorized(DeskViewer.Desktop, session.Value.Token, UsbCredential));
        Assert.False(sessions.Authorized(DeskViewer.VsCode, session.Value.Token, WifiCredential));
        sessions.Revoke(DeskViewer.VsCode);
        Assert.False(sessions.Authorized(DeskViewer.VsCode, session.Value.Token, UsbCredential));
    }

    [Fact]
    public void UnusedCodesAndActiveSessionsExpire()
    {
        var clock = new TestClock();
        var sessions = new DeskViewerSessions(clock);
        var approval = sessions.Allow(DeskViewer.Desktop);
        clock.Now = approval.Expires;
        Assert.Null(sessions.Claim(DeskViewer.Desktop, approval.Code, WifiCredential));

        var replacement = sessions.Allow(DeskViewer.Desktop);
        var session = sessions.Claim(DeskViewer.Desktop, replacement.Code, WifiCredential);
        Assert.NotNull(session);
        Assert.True(sessions.Authorized(DeskViewer.Desktop, session.Value.Token, WifiCredential));
        clock.Now = session.Value.Expires;
        Assert.False(sessions.Authorized(DeskViewer.Desktop, session.Value.Token, WifiCredential));
    }

    [Fact]
    public void TooManyRejectedCodesRequireANewDesktopApproval()
    {
        var sessions = new DeskViewerSessions(TimeProvider.System);
        var approval = sessions.Allow(DeskViewer.GitHub);
        var incorrect = approval.Code == "00000000" ? "00000001" : "00000000";
        for (var attempt = 0; attempt < 5; attempt++)
            Assert.Null(sessions.Claim(DeskViewer.GitHub, incorrect, WifiCredential));

        Assert.Null(sessions.Claim(DeskViewer.GitHub, approval.Code, WifiCredential));
    }

    private sealed class TestClock : TimeProvider
    {
        public DateTimeOffset Now { get; set; } = DateTimeOffset.UnixEpoch;
        public override DateTimeOffset GetUtcNow() => Now;
    }
}
