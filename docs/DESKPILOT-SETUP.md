> This guide documents the original upstream project. See the [DeskPilot setup guide](SETUP.md) for this fork.

# Installation and connections

[DeskPilot source](https://github.com/bidurkhatri/DeskPilot)

[Quick start](#quick-start) · [Wi-Fi & Tailscale](#wi-fi--tailscale) · [Updates](#updates) · [FAQ & troubleshooting](#faq--troubleshooting)

## Quick start

Follow the [current setup guide](SETUP.md) for Windows and Android.

## Wi-Fi & Tailscale

Wi-Fi is off by default. To turn it on:

1. Open the settings page on the PC: click the tray icon, or go to `http://127.0.0.1:28765` in a browser.
2. In **General**, scroll down to **Wi-Fi & Tailscale** and turn on **Let the phone connect without the USB cable**.
3. Click **Save**, then **Restart to apply** at the top of the page. The line next to **Pair a phone over Wi-Fi**
   says "Listening on port 28766" once it works.
4. Allow DeskPilot through the firewall when Windows asks.

Then pair the phone in one of two ways:

- **Without a cable:** click **Pair a phone over Wi-Fi**. The window shows a QR code that downloads the app and one
  that pairs. Scan the second with the phone's camera, open the link and tap **Open in DeskPilot**; the phone asks you
  to confirm a code that the window also shows. No developer options, USB debugging or adb needed. The QR code holds
  the PC's addresses, its certificate fingerprint and a one-time code (5 minutes, single use), never the key itself.
  A phone paired this way only uses Wi-Fi: plugging it into the PC does not wake it or open the panel, there is no
  USB fallback when Wi-Fi drops, and app updates are installed from the release page instead of over USB.
- **Over USB:** plug the phone in once.

Either way the phone gets the PC's addresses, a secret key and the fingerprint of the agent's self-signed TLS
certificate, and trusts only that certificate. With USB, when the cable is unplugged it switches to
`https://<pc>:28766` automatically and back to USB when it is plugged in again; the status line shows which one it
uses.

- The phone and the PC need to be on the same network. If they are not (separate Wi-Fi networks, another
  building…), install [Tailscale](https://tailscale.com) on both: the agent offers its Tailscale address too.
- Windows Firewall asks once when Wi-Fi is turned on; allow it for the network types you use.
- The screen stays on, so the phone still needs a charger — just not necessarily the PC.

With several computers (each paired once over USB), the page overview on the phone lists them and switches between
them over Wi-Fi.

## Updates

The agent checks the latest GitHub release every 6 hours (or **Settings › General › Updates › Check now**) and, with
automatic updates on, installs the new APK on the phone with `adb install -r` while it is plugged in (no prompt on the
phone; over Wi-Fi the panel shows "plug in USB to update") and replaces its own files, then restarts. Android only
accepts an update signed with the same key as the installed app; the agent never uninstalls to force one.
When GitHub turns away anonymous requests (it answers 503 / 504 now and then), the agent asks again with the
[GitHub CLI](https://cli.github.com)'s token if `gh` is signed in; the token only goes to `api.github.com`.
A Mac agent running from `DeskPilot.app` (the `.dmg` of a release) updates the same way, by replacing the whole app: it
downloads the release's `DeskPilot-<version>-<rid>.dmg`, checks it against the release checksums and the new app's signature, swaps it
in and restarts. The app must sit in a folder you can write to, such as `~/Applications`.
See the [changelog](../CHANGELOG.md).

## FAQ & troubleshooting

<details><summary><b>The panel says "PC not connected".</b></summary>

Is the agent running (tray icon)? Run `adb devices`: the phone must be listed as `device`, not `unauthorized` —
accept the USB debugging prompt on the phone. If several devices are connected, pick the phone under
**Settings › General › Phone connection**. Over Wi-Fi, check that Wi-Fi is enabled on the agent, pair with the
QR code or over USB, and allow the agent through the firewall for your private network.

If `adb devices` itself doesn't answer, the adb server is hung. The agent tries to restart a local adb server that has
been hung for a minute, which also ends other tools' adb sessions (Android Studio, scrcpy). It doesn't while the phone
app is being installed, or when `ADB_SERVER_SOCKET` or `ANDROID_ADB_SERVER_ADDRESS` points adb at a server on another
machine, and it tries at most once every 5 minutes. It ends the server's process, found with `netstat` on Windows and
`lsof` (or `ss` on Linux) elsewhere. When `agent.log` says the process couldn't be found and it is "only asking it to
stop", the agent could only send `adb kill-server`, which a hung server may ignore: the restart may not have happened.

To recover at once from a local adb server, end `adb.exe` in Task Manager (`pkill adb` on Linux and macOS):
`adb kill-server` asks the server itself, so a hung one may not answer it. With `ADB_SERVER_SOCKET` or
`ANDROID_ADB_SERVER_ADDRESS` pointing at another machine, restart the adb server on that machine instead.
</details>

<details><summary><b>The phone keeps dropping off USB.</b></summary>

The panel carries on over Wi-Fi when Wi-Fi is on, and **Settings › General › Phone connection** says what the phone
itself sees: if it is charging but has no USB data connection, the cable or the port only carries power — try another
cable, or a port straight on the computer instead of a hub or a front-panel port. Updates of the phone app need USB.

On some Samsung phones the USB data link restarts each time charging stops, starts or changes speed, and adb sees
the phone go away for a few seconds. **Protect battery** (charging stops at 85 % and starts again below it) does
this every few minutes, and fast charging can too. Turning Protect battery off made the drops rare on a Galaxy A31
(Android 11), but not gone (#410); there, Wi-Fi with the phone on
a charger of its own works without drops.
</details>

<details><summary><b>Some widgets show "—" or "No data".</b></summary>

GPU values come from Windows itself (the temperature, as in Task Manager, needs Windows 10 2004 or later and a WDDM 2.4 driver), `nvidia-smi` for NVIDIA cards, `amdgpu` sysfs on Linux, an Intel card's DRM usage counters on Linux, or IORegistry on Apple Silicon. An Intel card's load on Linux needs a kernel whose driver exposes busy counters in fdinfo (`i915` from kernel 5.19, `xe`); a card whose programs never report them shows no load. A program that starts using the GPU is picked up within about 30 seconds and counts from the reading after that, and programs of other users are counted only when Linux lets the agent read them (normally as root or with `CAP_SYS_PTRACE`). The GPU hot spot and an AMD or Intel card's watts, fan and clocks need LibreHardwareMonitor. Windows CPU temperature needs LibreHardwareMonitor's web server,
GitHub needs `gh auth login`, quotas and sessions need Claude Code / Codex to have been used on this PC.
</details>

<details><summary><b>On Android 5 or 6, the weather says "Weather unavailable".</b></summary>

The weather and air quality come straight from Open-Meteo over HTTPS, and Android before 7.1.1 doesn't trust the
certificate authority its certificate chains to (Let's Encrypt's ISRG Root X1). Download `isrgrootx1.pem` from
[letsencrypt.org/certificates](https://letsencrypt.org/certificates/), rename it to `isrgrootx1.crt`, and install it
under **Settings › Security › Install from device storage**. The panel itself talks to the computer and is not
affected. Thanks to [phongnguyen2277](https://github.com/phongnguyen2277) for finding this (#184).
</details>

<details><summary><b>On an x86 tablet the panel asks for a newer WebView, and the Play Store has none.</b></summary>

Some older tablets have an Intel (x86) processor, such as the Galaxy Tab 3 10.1 (GT-P5200). On the one we tried, the
Play Store offered no WebView or Chrome newer than 101, below the 105 the panel needs to scale widgets. On a rooted
device running LineageOS 14.1 (Android 7), LineageOS's own x86 WebView can replace the system one:

1. Take `webview.apk` from the commit with
   [WebView 119.0.6045.134](https://github.com/LineageOS/android_external_chromium-webview_prebuilt_x86/tree/91c9fde9772f760daebb73402e5f3dce9808f427)
   (the APK is stored with Git LFS). 119 is the last Chromium for Android 7: from 120 on, WebView needs Android 8.0
   (API 26), and the newer builds on that repository's default branch will not run on Android 7.
2. Keep a copy of `/system/app/webview/webview.apk`, put the new APK in its place and restart the tablet.
   `adb install -r` cannot do this, because the new APK is signed with a different key than the system one.
3. On Android 7 to 9, Chrome can be the active WebView, and then replacing the system one changes nothing. Open
   **Developer options › WebView implementation**, pick *Android System WebView* (or disable Chrome), and check that
   the version is 105 or later under **Settings › Apps › Android System WebView**; the panel's update notice also
   goes away.

This worked on a GT-P5200 with LineageOS 14.1 (Android 7.1.2), where Chrome 101 is installed next to it. Without root
there is no newer WebView for these devices.
</details>

<details><summary><b>I want the volume keys to change the phone's volume.</b></summary>

Turn off **Settings › General › Display › The phone's volume keys switch pages**.
</details>

<details><summary><b>The update was not installed on the phone.</b></summary>

App updates need USB (Android installs them through adb without a prompt). They also need to be signed with the same
key as the installed app — if you built the app yourself, keep using your own release key.
</details>

<details><summary><b>Can I use it without root?</b></summary>

Yes. DeskPilot needs no root on the phone and no admin rights on the PC.
</details>
