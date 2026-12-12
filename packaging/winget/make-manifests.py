#!/usr/bin/env python3
"""Writes the winget manifests for a release:  python packaging/winget/make-manifests.py 0.6.3 <sha256 of the Windows installer>

They land in packaging/winget/manifests/b/bidurkhatri/DeskPilot/<version>/ (the layout of microsoft/winget-pkgs). Check them
with `winget validate --manifest <folder>` and submit them with `wingetcreate submit <folder>` (or a pull request to
microsoft/winget-pkgs). The release workflow runs this script and attaches the result to the release.
"""
import sys
from pathlib import Path

if len(sys.argv) != 3:
    sys.exit(__doc__)
version, sha = sys.argv[1], sys.argv[2].upper()
pkg = 'bidurkhatri.DeskPilot'
out = Path(__file__).resolve().parent / 'manifests' / 'b' / 'bidurkhatri' / 'DeskPilot' / version
out.mkdir(parents=True, exist_ok=True)
schema = '1.6.0'
header = '# yaml-language-server: $schema=https://aka.ms/winget-manifest.{kind}.' + schema + '.schema.json\n'

(out / f'{pkg}.yaml').write_text(header.format(kind='version') + f"""
PackageIdentifier: {pkg}
PackageVersion: {version}
DefaultLocale: en-US
ManifestType: version
ManifestVersion: {schema}
""".lstrip('\n'), encoding='utf-8')

(out / f'{pkg}.installer.yaml').write_text(header.format(kind='installer') + f"""
PackageIdentifier: {pkg}
PackageVersion: {version}
InstallerType: inno
Scope: user
Installers:
- Architecture: x64
  InstallerUrl: https://github.com/bidurkhatri/DeskPilot/releases/download/v{version}/DeskPilot-{version}-win-x64-setup.exe
  InstallerSha256: {sha}
ManifestType: installer
ManifestVersion: {schema}
""".lstrip('\n'), encoding='utf-8')

(out / f'{pkg}.locale.en-US.yaml').write_text(header.format(kind='defaultLocale') + f"""
PackageIdentifier: {pkg}
PackageVersion: {version}
PackageLocale: en-US
Publisher: bidurkhatri
PublisherUrl: https://github.com/bidurkhatri
PackageName: DeskPilot
PackageUrl: https://github.com/bidurkhatri/DeskPilot
License: MIT
LicenseUrl: https://github.com/bidurkhatri/DeskPilot/blob/main/LICENSE
ReleaseNotesUrl: https://github.com/bidurkhatri/DeskPilot/releases/tag/v{version}
ShortDescription: Turn an old Android phone into a desk panel for your PC.
Description: |-
  DeskPilot has two parts: an Android app that runs full screen on an old phone, and this agent, which lives in the
  tray and feeds it over USB or Wi-Fi: widgets for the PC, AI coding sessions and quotas, music, calendars,
  Home Assistant, OBS, Docker, webhooks and more. After installing, start DeskPilot, plug the phone in and use
  the signed Android APK from the same release.
Tags:
- android
- dashboard
- desk-panel
- stream-deck
- widgets
- claude-code
ManifestType: defaultLocale
ManifestVersion: {schema}
""".lstrip('\n'), encoding='utf-8')
print(f'winget manifests written to {out}')
