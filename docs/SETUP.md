# Install and connect DeskPilot

[Get setup help](https://multies.si/f/ogrjshhrw5d7) if a step fails. Choose **Setup or connection help** and describe where you got stuck. Keep pairing codes and QR images private.

Build 59 requires Android 7.0 or later. For Android 5 or 6, use the [archived Beta 2 downloads](https://github.com/bidurkhatri/DeskPilot/releases/tag/v0.9.32-beta.2).

Download the Windows installer and Android APK from the same DeskPilot preview or release. For a private preview, use the files provided by the preview owner. Verify the files against the accompanying SHA-256 checksums before installing.

Run the Windows installer and open **DeskPilot** from Start. If the agent is already running, open **Settings** from the DeskPilot tray icon. On Android, open the DeskPilot APK and allow installation from that source if Android prompts you. You can turn that permission off again after installation.

DeskPilot has its own settings and connection ports. Leave other panel installations in place.

## USB

Connect the phone with a data cable. Enable USB debugging in Android's developer options and authorize this PC when prompted. Open the DeskPilot app. The Windows agent uses its own ADB reverse port for the authenticated DeskPilot connection.

## Shared Wi-Fi

1. Put the Windows PC and Android phone on the same Wi-Fi network. Unplug the USB cable and turn off USB debugging.
2. On Windows, open **DeskPilot Settings → General**. Turn on **Let the phone connect without the USB cable**, choose **Save**, then choose **Restart to apply**. If Windows Firewall asks about DeskPilot, allow access on the trusted private network.
3. Reopen Settings from the DeskPilot tray icon. Near the top of **General**, choose **Pair a phone over Wi-Fi**.
4. Open the DeskPilot app on the phone and choose **Pair over Wi-Fi**. Scan the desktop QR code, compare the verification codes on both screens, and confirm if they match.
5. Open the phone panel and confirm the PC responds to a panel action.

If the browser asks you to reopen Settings, use the DeskPilot tray icon again and allow localhost cookies. If the QR code expires, close the dialog and start a new pairing attempt.

## Review Android build 60 without personal data

DeskPilot has no account, subscription or paid tier. Use a clean test profile. Never share
passwords, QR images or codes with anyone. All approvals are generated on your own computer.

1. **Sample panel.** With no USB cable or paired computer, open DeskPilot and tap **Try demo**.
   Swipe between pages to see sample charts and shortcuts. Tap **Exit demo**. This works offline.
   The sample panel cannot control a computer or show a real account. From build 61,
   long-press a sample page, tap **Desk viewers**, select **Remote Desktop**, **VS Code**
   or **GitHub** and tap **Open viewer**. These views use local examples without signing
   in or entering a code. Live views still require approval on your computer.
2. **Live panel.** Use the [Windows beta companion](https://github.com/bidurkhatri/DeskPilot/releases/tag/v0.9.32-beta.3)
   on a test PC. Its installer is unsigned. Keep security protections enabled. You can also
   [build the companion from source](DEVELOPMENT.md). Follow the shared Wi-Fi steps above.
   Test the live panel by changing a layout in the desktop settings.
3. **Optional viewers.** Open an empty VS Code window. Under **Desk viewers** in desktop
   settings, generate a fresh code for one viewer. Long-press the Android panel, choose
   **Desk viewers** and enter the code. Repeat separately for each viewer. Each code works
   once for two minutes. Revoke sessions in desktop settings. For GitHub, authorize a test
   account through GitHub CLI on the PC and explicitly list its login in desktop settings.
4. **Optional integrations.** External services require their own apps or accounts.
   For Discord, use a test server and enable only the desired controls in desktop and
   widget settings. Screen sharing requires separate permission. Use synthetic content.
5. **Mac-only phone bridge.** On Apple silicon with .NET 10, build the companion from this
   checkout using the command below. Start the resulting DeskPilotAgent on the Mac, pair
   with the phone and enable **Phone bridge** in Mac settings. Open the page overview on
   Android, select **Phone bridge**, enable clipboard sharing and copy test text on the Mac.
   To send a test string from the phone, select it and tap **Send to Mac**. Turn off both
   switches when finished. No Mac is needed for the Windows features.

```sh
dotnet publish agent/DeskPilot.Agent -c Release -f net10.0 -r osx-arm64 --self-contained true -p:PublishSingleFile=true -o out
./out/DeskPilotAgent
```

See the [DeskPilot README](../README.md) for viewer approvals and [development notes](DEVELOPMENT.md) for local builds.
