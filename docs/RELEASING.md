# Release DeskPilot

## Prepare and test the private preview

Keep the public source repository separate from the private preview repository. Review the source and history for personal data and secrets before pushing. Keep notices and the upstream MIT license with the source. Mirror the audited commit to the private repository's `main` branch. Use `scripts/release.ps1 -Repository OWNER/REPOSITORY` from a clean checkout matching that commit and specify the private repository.

The dispatcher passes the reviewed commit SHA to GitHub Actions. If `main` advances before GitHub accepts the dispatch, the workflow stops before checks or signing. Use the commit SHA in each workflow artifact name to match it to the reviewed source.

The artifact workflow builds the signed Android APK and stages the Windows installer for signing. Configure `DESKPILOT_KEYSTORE_BASE64`, `DESKPILOT_STORE_PASSWORD`, `DESKPILOT_KEY_ALIAS`, and `DESKPILOT_KEY_PASSWORD` in the protected `deskpilot-signing` environment. Keep the long-lived Android key in protected storage. The Windows build artifact is unsigned. Sign the Windows release installer with the authorized DeskPilot signer and verify that Authenticode reports a valid signature before public distribution.

Check fresh Windows and Android installs, USB, and shared Wi-Fi with USB unplugged and debugging off. Exercise Remote Desktop, VS Code, and GitHub over both paths. Verify that a viewer requires desktop approval, that a grant applies to one viewer, and that revocation stops access. Record the tested commit, artifact hashes, environments, and results. Keep preview delivery private for review.

For the Wi-Fi check, open Settings from the DeskPilot tray icon and select **General**. Enable wireless access, save and restart DeskPilot if needed. Choose **Pair a phone over Wi-Fi** at the top of General. In DeskPilot on Android, tap **Pair over Wi-Fi**, scan the QR code and confirm that the code matches the desktop. Verify that a panel action reaches the PC over shared Wi-Fi with the cable still unplugged.

## Prepare the public release

Use the same Android app ID and signing identity as the preview. Increase Android's version code, then install the public candidate over the preview on the test phone. Verify that pairing and settings still work. Verify the APK signature and Windows installer signature on the exact files to be released.

Run `tools/verify-release-artifacts.ps1` on Windows with the preview APK, candidate APK, signed installer, Android Build Tools directory and SHA-256 fingerprint of the authorized Windows signing certificate. It checks the Android package ID, signer and increasing version code, then verifies the Windows signature and signer before printing checksum lines for the two release files. Save the successful output as `SHA256SUMS.txt`.

Audit the proposed public history, source, notices, and artifacts. Publish only after preview review and release acceptance. Attach the signed APK, signed Windows installer, and SHA-256 checksums to the release for the audited commit in the authorized repository. Download the published files and compare their hashes with the verified local files.
