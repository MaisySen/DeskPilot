> This guide describes inherited features. For DeskPilot installation and pairing, see the [DeskPilot setup guide](SETUP.md).

<p align="center"><img src="../agent/DeskPilot.Agent/deskpilot.ico" width="72" alt="DeskPilot-Symbol"></p>

<h1 align="center">DeskPilot</h1>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.tr.md">Türkçe</a> ·
  <b>Deutsch</b> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.ro.md">Română</a> ·
  <a href="README.nl.md">Nederlands</a> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.el.md">Ελληνικά</a> ·
  <a href="README.vi.md">Tiếng Việt</a> ·
  <a href="README.zh.md">中文 (简体)</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.th.md">ไทย</a> ·
  <a href="README.uk.md">Українська</a> ·
  <a href="README.hi.md">हिन्दी</a> ·
  <a href="README.cs.md">Čeština</a> ·
  <a href="README.ar.md">العربية</a> ·
  <a href="README.zh-Hant.md">中文（繁體）</a>
</p>

<p align="center"><b>Verwandle ein altes Android-Smartphone in ein Schreibtisch-Panel für deinen Computer.</b><br>
PC-Statistiken, KI-Coding-Sitzungen, Musik und Touch-Steuerung über USB oder WLAN.<br>
Windows, Linux und macOS. Kein Root, kein DeskPilot-Konto und kein Cloud-Dienst nötig.</p>

<p align="center">
  <a href="https://github.com/MaisySen/DeskPilot/"><b>Live-Demo testen</b></a> ·
  <a href="https://github.com/MaisySen/DeskPilot/releases"><b>Herunterladen</b></a> ·
  <a href="#schnellstart"><b>Schnellstart</b></a>
</p>

<p align="center">
  <a href="https://github.com/MaisySen/DeskPilot/actions/workflows/build.yml"><img src="https://github.com/MaisySen/DeskPilot/actions/workflows/build.yml/badge.svg" alt="Build-Status"></a>
  <a href="https://github.com/MaisySen/DeskPilot/releases"><img src="https://img.shields.io/github/v/release/MaisySen/DeskPilot?label=release" alt="Neueste Version"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux%20%C2%B7%20macOS-.NET%2010-512bd4" alt="Windows, Linux, macOS; .NET 10">
  <img src="https://img.shields.io/badge/Android-5%2B-3ddc84" alt="Android 5+">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT-Lizenz"></a>
</p>

<p align="center"><img src="screenshots/dashboard.png" width="780" alt="DeskPilot"></p>

DeskPilot verbindet eine Vollbild-**Android-App** mit einem schlanken **Desktop-Agenten**. Gestalte dein Panel im browserbasierten visuellen Editor: **138 Widgets**, **30 Vorlagen**, mehrere Seiten und Live-Vorschau. Verbinde mehrere Telefone mit eigenen Layouts oder wechsle mit einem Telefon zwischen gekoppelten Computern.

## Funktionen

| Einsatzbereich | Anzeige auf dem Telefon |
|---|---|
| **PC-Überwachung** | CPU, GPU, RAM, Laufwerke, Netzwerk und Ping; Diagramme, GPU-Details und Prozesssteuerung |
| **KI-Coding** | Kontingente für Claude, Codex und Antigravity, Reset-Zeiten und Verbrauchsprognosen; lokale Claude-Code- und Codex-Sitzungen; GitHub-Reviews und CI-Status |
| **Touch-Steuerung** | App- und URL-Verknüpfungen, Tastenkombinationen und Makros; App-Audio, Mikrofon, Medien, OBS und Systemsteuerung über [Control Deck](CONTROL-DECK.md) |
| **Alltag** | Aktuelle Wiedergabe, Internetradio, Uhren, Wetter, Kalender, Notizen, Checklisten, Pomodoro und Timer |
| **Automatisierung** | Webhook-Werte und Benachrichtigungen, Home-Assistant-Steuerung und Regeln, die auf PC-Aktivität reagieren |

## Schnellstart

Du benötigst ein **Android-5+-Smartphone** (Android 6 oder neuer empfohlen) und einen unterstützten Computer. USB nutzt Datenkabel und USB-Debugging; WLAN-Kopplung funktioniert ohne beides. Release-Agenten enthalten .NET.

[DeskPilot · Windows x64 + Android](SETUP.md) · [APK + EXE](https://github.com/MaisySen/DeskPilot/releases)

## Dokumentation

| Leitfaden | Inhalt |
|---|---|
| [Installation & Verbindungen](SETUP.md) | Setup-Optionen, USB, WLAN, Tailscale, Updates, Deinstallation |
| [Benutzerhandbuch](GUIDE.md) | Vorlagen, Widgets, KI-Integrationen, Editor, Webhooks und Regeln |
| [Erscheinungsbild](APPEARANCE.md) | Schriftarten, Oberflächen, Voreinstellungen und Live-Vorschau |
| [Control Deck](CONTROL-DECK.md) | Audio, Medien, OBS, Verknüpfungen, Aufgaben und Systemlimits |
| [Entwicklung](DEVELOPMENT.md) | Architektur, lokale Demo, Builds und Tests |
| [Mitwirken](../CONTRIBUTING.md) | Beitragsrichtlinien und Datenschutz |
| [Änderungsprotokoll](../CHANGELOG.md) | Versionsverlauf |

## Sicherheit & Datenschutz

Der Einstellungsserver läuft lokal auf `127.0.0.1:28765` (USB über `adb reverse`, WLAN über HTTPS Port 28766 mit gepinntem Zertifikat). DeskPilot hat keine eigene Telemetrie oder Konten. Siehe [Datenschutzrichtlinie](../PRIVACY.md) und [SECURITY.md](../SECURITY.md).

## Lizenz

[MIT](../LICENSE)
