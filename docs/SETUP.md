# Install and connect DeskPilot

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

See the [DeskPilot README](../README.md) for viewer approvals and [development notes](DEVELOPMENT.md) for local builds.
