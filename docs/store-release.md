# DeskPilot store release

Google Play is the only target for this release. The Windows companion remains available from [GitHub Releases](https://github.com/bidurkhatri/DeskPilot/releases). Keep Beta 2 available for Android 5 and 6.
Record the source commit, tool versions, signer fingerprints and package hashes
for each submission. Never attach keystores, pairing codes, logs or real accounts.

## Listing draft

**DeskPilot** · Turn an Android phone into a live dashboard for your Windows PC.

Choose widgets for system activity, media and shortcuts. Arrange pages on the PC
and switch between them on your phone. Pair on shared Wi-Fi by scanning a QR code
and confirming the matching code. Everyday wireless use needs no debugging.
USB mode requires a data cable, Android debugging and an authorized computer.

The Android panel needs the companion desktop agent. The Windows app runs in
the system tray. Open its settings to pair, manage devices and grant temporary
access to a screen, a VS Code window or selected GitHub accounts. GitHub access
requires the GitHub CLI on the computer. Internet widgets use external services.
Use HTTPS for web widgets. Some optional phone features require specific platforms.

## Review instructions

For Android build 60 and later, start without a connected PC and tap **Try demo**.
Swipe between pages to see sample readings, media and shortcuts. Tap **Exit demo**
to return to pairing. The demo runs locally and cannot control a computer. It has
no access to a user's screen, accounts or pairing keys. Build 61 also provides
[three sample viewers](SETUP.md#review-android-build-60-without-personal-data)
from the demo overview, with no account or approval code. Use the following steps
to review live features separately. Never submit a personal account or a reusable
viewer code as review credentials.

1. Install the matching agent and panel on clean devices. Start the Windows
   agent, open settings from its tray menu and select Wi-Fi pairing. On the
   phone select Pair over Wi-Fi, allow the camera and scan the code. Reject a
   mismatch. Repeat with matching codes. Confirm live values with USB disconnected.
2. Read Privacy from the disconnected screen and the page overview. Deny camera
   and microphone separately and verify unrelated features still work. Test
   revocation, offline startup, sleep, rotation, system Back and reconnect.
3. With synthetic content, verify a viewer cannot start before approval, then
   test one-time codes, expiry and revocation. Exclude real desktops and account
   data from screenshots and review videos.
4. Test USB separately. Update an existing beta without uninstalling. Check
   pairing and saved pages. Build 58 and later replace the previous panel identifier,
   so the device may need its page assigned again.

## Google Play

- Confirm the publisher controls the Play Console listing for
  `dev.deskpilot.panel`. Retain the existing app signing certificate for updates.
  Follow [Play App Signing](https://developer.android.com/studio/publish/app-signing)
  for an existing key. Use a separate upload key once enrolled. The current
  private workflow compares the two local signers. Change the bundle pin to the
  approved upload certificate when separating keys.
- Use JDK 17 or 21, Android platform 36 and the Gradle wrapper. With the existing
  protected release settings, run `./gradlew testReleaseUnitTest lintRelease assembleRelease bundleRelease`
  in `android`. Check the APK with apksigner. From the repository root run
  `java tools/VerifyBundle.java <bundle.aab> <trusted-signer-sha256>`.
  Verify the delivered APK certificate again on a Play test track.
- Keep both lint reports clean and test Android 16, tablets, the oldest supported
  WebView and a physical phone. Check HTTPS widgets and failed HTTP redirects.
  Review crashes, performance and accessibility in the Play pre-launch report.
- Publish a current [privacy policy](../PRIVACY.md) on a public, stable page.
  Provide publisher contact and support details. Review each optional data
  flow against [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469).
  Include connected device identifiers, speech providers, web feeds, account
  summaries, contacts, notification filtering, clipboard and screen content.
  Confirm prominent disclosure and consent before enabling sensitive access.
  Document the user-started clipboard service, notification, stop control and
  restart behavior for foreground-service review. Supply a synthetic demo video.
- Complete audience, content rating, app access, permissions and ads declarations.
  Supply current phone and tablet screenshots, launcher artwork and feature graphic.
  Complete any account-specific testing requirement before production rollout.

## Deferred Microsoft Store work

Publish the self-contained Windows x64 agent to a clean directory. From the
repository root, exercise packaging without creating a publisher identity:

```powershell
dotnet publish agent/DeskPilot.Agent -c Release -f net10.0-windows10.0.19041.0 -r win-x64 --self-contained true -p:PublishSingleFile=true -o out
./packaging/windows/Build-Store.ps1 -PublishDir out -OutputDir store -TestIdentity
```

For submission, replace `-TestIdentity` with `-Identity`, `-Publisher`,
`-PublisherDisplayName` from Partner Center and a higher four-part `-Version`
ending in zero. Never submit the local test package. Explain the full-trust
capability for the Win32 tray process, local hardware readings and authorized
desktop integrations. The package registers no startup task.

Check installation, launch, LAN permissions, upgrade, removal and coexistence
with the desktop beta on disposable Windows systems. Run the Windows App
Certification Kit, test the Store-delivered build and review accessibility,
screenshots, pricing, support and privacy details. An unsigned standalone
installer is excluded from production distribution. See the
[Microsoft Store publishing guide](https://learn.microsoft.com/en-us/windows/apps/publish/get-started).

## Deferred Apple App Store work

The companion targets iPhone and iPad. Pair over shared Wi-Fi first. USB on
iOS reuses that pairing. Keep Android-specific claims out of the Apple listing.
Use the [Apple build requirements](https://developer.apple.com/news/upcoming-requirements/)
and the steps in [the iOS project](../ios/DeskPilot/README.md).

1. Confirm the team owns the proposed explicit ID `dev.deskpilot.ios` before
   signing. Confirm the marketing version and increment the build number for
   each upload. Never commit a team credential or provisioning profile.
2. Generate the project using XcodeGen. Run the Swift package tests, compile
   both the simulator and Release device targets and inspect the archive for
   AppIcon, licenses, offline privacy text and PrivacyInfo.xcprivacy. Review
   the Xcode privacy report, network flows and encryption classification.
3. Sign and validate a distribution archive with the enrolled team. Use
   TestFlight on a physical iPhone and iPad. Test camera and local network
   denial, matching-code confirmation, wrong certificates, Keychain removal,
   wake and reconnect, rotation, VoiceOver, text scaling and tablet layouts.
4. Supply real screenshots with synthetic data, support and privacy URLs,
   age ratings, App Privacy answers, export compliance and pairing instructions
   for review. Include a working companion download and an accessible test
   path for reviewers. Hold production until review and device checks pass.
