# DeskPilot

[![DeskPilot — Your PC dashboard on Android](docs/deskpilot-social.png)](https://bidurkhatri.github.io/DeskPilot/)

[![Build](https://github.com/bidurkhatri/DeskPilot/actions/workflows/build.yml/badge.svg?branch=main)](https://github.com/bidurkhatri/DeskPilot/actions/workflows/build.yml)
[![Website](https://github.com/bidurkhatri/DeskPilot/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/bidurkhatri/DeskPilot/actions/workflows/pages.yml)
[![License](https://img.shields.io/badge/license-MIT-148574)](LICENSE)

DeskPilot by [bidurkhatri](https://github.com/bidurkhatri)

Turn an Android phone into a second control surface for your Windows PC. Check temperatures during a game, pause music or open a favourite app without switching windows. Build your own layout with **138 widgets** and **30 templates**.

[Download Beta 3](https://github.com/bidurkhatri/DeskPilot/releases/tag/v0.9.32-beta.3) · [Try the demo](https://bidurkhatri.github.io/DeskPilot/) · [Get support or send feedback](https://multies.si/f/ogrjshhrw5d7) · [Privacy policy](https://bidurkhatri.github.io/DeskPilot/privacy/)

| Monitor your PC | Launch apps and control media |
| --- | --- |
| ![Dashboard with CPU, GPU, memory and music controls](docs/screenshots/dashboard.png) | ![Control Deck shortcuts for apps, audio and display](docs/screenshots/deck.png) |

## Get started

1. [Try the live demo](https://bidurkhatri.github.io/DeskPilot/) with sample data. No account or installation required.
2. [Download Beta 3](https://github.com/bidurkhatri/DeskPilot/releases/tag/v0.9.32-beta.3) for Windows x64 and Android 7+. Check the download hashes against the release checksums. The Android APK is signed. The Windows beta installer is unsigned. Keep Windows security protections enabled.
3. Open DeskPilot from the Windows tray and connect over shared Wi-Fi or USB. [Follow the full setup guide](docs/SETUP.md).

## Connect a phone

In Android build 60 and later, tap **Try demo** on the disconnected screen to explore the panel with sample data. Swipe between pages and tap **Exit demo** to return to pairing. Demo controls do not affect your computer.

Starting with build 61, long-press a demo page and select **Desk viewers** to try all three viewers with local examples. No accounts or pairing codes are needed in the demo.

Build 59 and later require Android 7.0 or newer. [Beta 2](https://github.com/bidurkhatri/DeskPilot/releases/tag/v0.9.32-beta.2) remains available for Android 5 and 6.

Install the DeskPilot Windows installer and Android APK from the same DeskPilot preview or release. See [installation and connection steps](docs/SETUP.md). The Windows agent opens settings from its tray menu. Install the APK manually until DeskPilot has a verified update channel.

- **USB.** Connect with a data cable and authorize USB debugging on the phone. The agent uses a DeskPilot-specific ADB reverse port and authenticates the phone over a pinned TLS connection.
- **Wi-Fi.** Put the phone and PC on the same network. In desktop settings, enable Wi-Fi, restart the agent, and choose **Pair a phone over Wi-Fi**. Tap **Pair over Wi-Fi** in the Android app, scan the desktop code, and compare the confirmation codes. Ordinary Wi-Fi use requires neither the cable nor USB debugging.

## Authorize a viewer

In desktop settings, open **Desk viewers** and create a code for **Remote Desktop**, **VS Code**, or **GitHub**. In the phone panel, long-press a page to open the overview, choose **Desk viewers**, and enter the code for that viewer. The code can be used once and expires after two minutes. Viewer sessions last ten minutes and can be revoked from desktop settings.

Remote Desktop and VS Code show read-only views of the primary Windows display and a visible VS Code window. To use the GitHub viewer, list the GitHub CLI logins you want to share in desktop settings and save. Viewer requests use the existing authenticated USB or Wi-Fi connection.

## Development

Build from an isolated checkout. Use .NET 10 for the Windows agent and Java 17 with Android SDK platform 36 for Android. Inno Setup 6 is used for the Windows installer. See [development notes](docs/DEVELOPMENT.md) for build and signing details. Use `assembleDebug` for local Android testing. Release builds require a DeskPilot signing key, which must be kept outside the source tree.
