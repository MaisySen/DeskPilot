# DeskPilot development

Use .NET SDK 10, Java 17, Android SDK platform 36 and build tools 36.0.0. Install Inno Setup 6.3 or later to build the Windows installer.

## Run the checks

- Windows agent regression tests: `dotnet test agent/DeskPilot.Agent.Tests --nologo`
- Android debug APK, unit tests and lint: run `gradlew.bat assembleDebug testDebugUnitTest lintDebug` from `android`.
- Source metadata and localization: `python tools/check-release.py`

Use a disposable checkout or Windows profile for installer acceptance. To smoke-test the published desktop binary without installing it, run `python tools/smoke-agent.py <path-to-exe> --version <version>`. It uses a temporary data root and a simulated ADB command.

## Build the Windows installer

```powershell
dotnet publish agent/DeskPilot.Agent -c Release -f net10.0-windows10.0.19041.0 -r win-x64 --self-contained true -p:PublishSingleFile=true -o out
.\tools\make-windows-installer.ps1 -Exe out\DeskPilotAgent.exe -Version 0.9.32 -OutDir dist
```

The installer installs `DeskPilotAgent.exe` under `%LOCALAPPDATA%\DeskPilot\app`. Running the installer test changes the test profile. Run `tools/test-windows-installer.ps1` only on a disposable profile or CI runner.

## Build a signed APK

Set `DESKPILOT_STORE_FILE`, `DESKPILOT_STORE_PASSWORD`, `DESKPILOT_KEY_ALIAS`, and `DESKPILOT_KEY_PASSWORD` in the build environment or user Gradle properties. Run `gradlew.bat assembleRelease` from `android`. Release builds require the configured key. Local development can use `assembleDebug`.

Keep real credentials, device data, GitHub accounts and all signing keys outside the source tree and distributed files. See the [release steps](RELEASING.md) before building a preview or public candidate.
