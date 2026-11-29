# DeskPilot

DeskPilot turns an Android phone into a desk panel for a Windows PC. It is an open-source fork of [PhoneBox 0.9.32](https://github.com/ersinkoc/phonebox), with separate app identities, settings, and connection ports.

The panel includes **138 widgets** and **30 templates**.

## Connect a phone

Install the DeskPilot Windows installer and Android APK from the same DeskPilot preview or release. The Windows agent opens settings from its tray menu. Install the APK manually until DeskPilot has a verified update channel.

- **USB.** Connect with a data cable and authorize USB debugging on the phone. The agent uses a DeskPilot-specific ADB reverse port and authenticates the phone over a pinned TLS connection.
- **Wi-Fi.** Put the phone and PC on the same network. In desktop settings, enable Wi-Fi, restart the agent, and choose **Pair a phone over Wi-Fi**. Tap **Pair over Wi-Fi** in the Android app, scan the desktop code, and compare the confirmation codes. Ordinary Wi-Fi use requires neither the cable nor USB debugging.

## Authorize a viewer

In desktop settings, open **Desk viewers** and create a code for **Remote Desktop**, **VS Code**, or **GitHub**. In the phone panel, long-press a page to open the overview, choose **Desk viewers**, and enter the code for that viewer. The code can be used once and expires after two minutes. Viewer sessions last ten minutes and can be revoked from desktop settings.

Remote Desktop and VS Code show read-only views of the primary Windows display and a visible VS Code window. To use the GitHub viewer, list the GitHub CLI logins you want to share in desktop settings and save. Viewer requests use the existing authenticated USB or Wi-Fi connection.

## Development

Build from an isolated checkout. Use .NET 10 for the Windows agent and Java 17 with Android SDK platform 35 for Android. Inno Setup 6 is used for the Windows installer. See [development notes](docs/DEVELOPMENT.md) for build and signing details. Use `assembleDebug` for local Android testing. Release builds require a DeskPilot signing key, which must be kept outside the source tree.

The base PhoneBox project and bundled third-party components retain their respective licenses. See the [MIT license](LICENSE), [desktop notices](agent/PhoneBox.Agent/THIRD-PARTY-NOTICES.txt), and [Android notices](android/app/src/main/assets/licenses/NOTICE.md).
