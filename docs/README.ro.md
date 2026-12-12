> This guide describes inherited features. For DeskPilot installation and pairing, see the [DeskPilot setup guide](SETUP.md).

<p align="center"><img src="../agent/DeskPilot.Agent/deskpilot.ico" width="72" alt="DeskPilot icon"></p>

<h1 align="center">DeskPilot</h1>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.tr.md">Türkçe</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <b>Română</b> ·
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

<p align="center"><b>Transformă un telefon Android vechi într-un panou de birou pentru computerul tău.</b><br>
Statistici PC, sesiuni de programare cu AI, muzică și comenzi tactile prin USB sau Wi-Fi.<br>
Windows, Linux și macOS. Fără root, fără cont DeskPilot și fără serviciu cloud.</p>

<p align="center">
  <a href="https://github.com/bidurkhatri/DeskPilot/"><b>Încearcă demo-ul interactiv</b></a> ·
  <a href="https://github.com/bidurkhatri/DeskPilot/releases"><b>Descarcă</b></a> ·
  <a href="#pornire-rapidă"><b>Pornire rapidă</b></a>
</p>

<p align="center">
  <a href="https://github.com/bidurkhatri/DeskPilot/actions/workflows/build.yml"><img src="https://github.com/bidurkhatri/DeskPilot/actions/workflows/build.yml/badge.svg" alt="Build status"></a>
  <a href="https://github.com/bidurkhatri/DeskPilot/releases"><img src="https://img.shields.io/github/v/release/bidurkhatri/DeskPilot?label=release" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux%20%C2%B7%20macOS-.NET%2010-512bd4" alt="Windows, Linux, macOS; .NET 10">
  <img src="https://img.shields.io/badge/Android-7%2B-3ddc84" alt="Android 7+">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
</p>

<p align="center"><img src="screenshots/dashboard.png" width="780" alt="DeskPilot"></p>

DeskPilot combină o **aplicație Android** pe tot ecranul cu un mic **agent desktop**. Îți construiești panoul într-un
editor vizual din browser: **137 de widgeturi**, **30 de șabloane**, mai multe pagini și previzualizare în timp real. Conectează mai multe
telefoane, fiecare cu propriul layout, sau comută un telefon între mai multe computere asociate.

## Ce poți face

| Folosește-l pentru    | Ce apare pe telefon                                                                                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Monitorizare PC**   | CPU, GPU, RAM, discuri, rețea și ping; grafice, detalii GPU și controlul proceselor                                                                                                              |
| **Programare cu AI**  | Cotele Claude, Codex și Antigravity, momentele de resetare și prognoze ale ritmului de consum; sesiuni locale Claude Code, Codex și OpenCode (native și în WSL); recenzii de cod GitHub și starea CI |
| **Comenzi tactile**   | Scurtături pentru aplicații și URL-uri, combinații de taste și macrocomenzi; audio pe aplicații, microfon, media, OBS și comenzi de sistem prin [Control Deck](CONTROL-DECK.md)            |
| **Utilizare zilnică** | Se redă acum, radio pe internet, ceasuri, vreme, calendare, notițe, liste de verificare, pomodoro și cronometre                                                                                   |
| **Automatizare**      | Valori și notificări prin webhook, comenzi Home Assistant și reguli care reacționează la activitatea de pe computer                                                                              |

Atinge o sesiune AI pentru detalii despre model, durată și tokeni. Activează, dacă vrei, solicitările de permisiune din Codex,
Claude Code sau OpenCode, ca să răspunzi cu **Allow**, **Deny** (și **Always allow** pentru OpenCode) direct de pe telefon.
[Integrarea opțională CodexBar](GUIDE.md#widgets) adaugă furnizori de cote și o privire de ansamblu asupra costurilor.

<p align="center"><img src="screenshots/dashboard.png" width="780" alt="DeskPilot"></p>

## Pornire rapidă

Ai nevoie de un **telefon cu Android 7+** și de un computer compatibil. Conexiunea USB necesită un
cablu de date și depanarea USB; asocierea prin Wi-Fi funcționează fără ele. Agenții din versiunile publicate includ .NET, deci nu trebuie
să instalezi mediul de rulare.

[DeskPilot · Windows x64 + Android](SETUP.md) · [APK + EXE](https://github.com/bidurkhatri/DeskPilot/releases)

## Pagini și șabloane

Pornește de la un șablon Home, System, AI quotas, Sessions, Music, Planner, Automation sau Control Deck, apoi adaptează
grila de 12 × 6 la telefonul tău. Sunt acceptate layout-uri portret și peisaj. Smart Stack pune până la 12 widgeturi într-un singur loc.

| Acasă                                                               | Sesiuni AI                                                                              |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| ![Clock, weather, media and PC metrics](screenshots/home.png)  | ![Coding sessions and GitHub activity](screenshots/work.png)                       |
| **Sistem**                                                          | **Editor de layout**                                                                    |
| ![CPU, GPU, memory and network charts](screenshots/system.png) | ![Pages and widget settings in the visual editor](screenshots/settings-editor.png) |

Capturile de ecran folosesc date demo. [Răsfoiește galeria de șabloane și widgeturile](GUIDE.md#pages--templates).
Schimbă fonturile, dimensiunea, spațierea, colțurile și suprafețele global sau pentru o singură pagină ori un singur widget cu [ghidul de aspect](APPEARANCE.md).

## Platforme acceptate

|                                   | Windows                                                                                                                                | Linux                         | macOS                                                        |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------ |
| Build-uri publicate               | x64                                                                                                                                    | x64 / ARM64, glibc            | Apple silicon / Intel                                        |
| CPU, RAM, discuri, rețea, procese | ✓                                                                                                                                      | ✓                             | ✓                                                            |
| Date GPU                          | Contoare Windows; NVIDIA prin `nvidia-smi`; senzori suplimentari prin [LibreHardwareMonitor](DESKPILOT-SETUP.md#librehardwaremonitor-on-windows) | NVIDIA / AMD; frecvență Intel | Apple silicon, când macOS le expune                          |
| Media                             | Sesiunile media ale sistemului                                                                                                         | `playerctl`                   | `nowplaying-cli`; rezervă Spotify / Music                    |
| Volum                             | Nativ                                                                                                                                  | `wpctl` / `pactl`             | Ieșirea sistemului; disponibilitatea variază după dispozitiv |
| Interfața agentului               | Pictogramă în bara de sistem + setări în browser                                                                                       | Setări în browser             | Setări în browser                                            |

Widgeturile depind de hardware-ul gazdei, de instrumentele instalate și de permisiuni. Funcțiile avansate Control Deck au
[propriile cerințe de platformă](CONTROL-DECK.md). Windows pe ARM necesită Windows 11.
Linux cu musl (de exemplu Alpine) nu are build publicat. Vezi [tabelul complet de compatibilitate](DESKPILOT-SETUP.md#what-works-where).

## Documentație

| Ghid                                          | Conținut                                                                                                                         |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| [Instalare și conexiuni](SETUP.md)       | Opțiuni de instalare, avertismente, instalare manuală și din sursă, USB, Wi-Fi, Tailscale, actualizări, dezinstalare și depanare |
| [Ghidul utilizatorului](GUIDE.md)        | Galeria de șabloane, widgeturi, integrări AI, editor, solicitări Claude Code, webhookuri și reguli de automatizare               |
| [Aspect](APPEARANCE.md)                  | Fonturi, suprafețe, presetări, moștenire și previzualizare în timp real                                                                  |
| [Control Deck](CONTROL-DECK.md)          | Audio, media, OBS, scurtături, sarcini, protocoale, dependențe și limitări de platformă                                          |
| [Widgetul Discord](DISCORD.md)           | Crearea aplicației Discord, conectarea ei, comenzi și depanare                                                                   |
| [Dezvoltare](DEVELOPMENT.md)             | Arhitectură, demo local, build-uri, teste, sursele widgeturilor și rulări izolate ale agentului                                  |
| [Contribuții](../CONTRIBUTING.md)                | Domeniul contribuțiilor, așteptări privind recenzia codului, confidențialitate și verificări obligatorii                                        |
| [Jurnal de modificări](../CHANGELOG.md)          | Istoricul versiunilor și modificările nepublicate                                                                                |
| [Lista de verificare pentru lansare](RELEASING.md)         | Fluxul de build, semnare și publicare pentru cei care întrețin proiectul                                                                          |

[Suplimentele pentru UMIDIGI BISON](../extras/umidigi-bison) conțin optimizarea reversibilă, fără root, folosită pe telefonul inițial de dezvoltare.

## Extensii din comunitate

Extensiile sunt scrise și întreținute de autorii lor. DeskPilot nu le verifică și nu le distribuie. Ele rulează cu propriile tale
drepturi pe computer și pot modifica setările DeskPilot prin `PUT /api/settings`, așa că citește ce face o extensie
înainte să o instalezi.

| Extensie                                                                                       | Ce face                                                                                                                                           | Ce trimite în afara PC-ului                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [DeskPilot Games Tab](https://github.com/lucasaz/deskpilot-games-tab) (Windows)                  | O pagină Games cu FPS în timp real, coperți și timp de joc, prin API-ul push și un widget Custom HTML                                                     | Numele pachetelor aplicațiilor Store / Xbox, împreună cu limba de afișare și regiunea Windows, către catalogul Microsoft Store (`displaycatalog.mp.microsoft.com`); ID-urile aplicațiilor jocurilor Steam către magazinul Steam (`store.steampowered.com`), pentru adresa copertei; telefonul încarcă imaginile copertelor de pe serverele de imagini Microsoft și Steam, al căror URL conține ID-ul aplicației Steam a jocului |
| [DeskPilot for GNOME](https://github.com/Gabrielmororo180/deskpilot-gnome) (Linux, GNOME)        | CPU și cota sesiunii Claude în bara de sus GNOME; un clic deschide panoul, cu file de pagini, chiar sub ea. Funcționează și ca widget de desktop  | Nimic propriu; panoul pe care îl deschide face aceleași cereri ca pe telefon, de exemplu vremea de la `api.open-meteo.com` (vezi [PRIVACY.md](../PRIVACY.md))                                                                                                                                                                                                                                        |
| [DeskPilot Keyboard Addon](https://github.com/Ultraalmir/Keyboard-Addon-for-DeskPilot) (Windows) | Scurtături globale de tastatură pentru navigarea directă între pagini, plus comenzi Următoarea / Anterioara și un panou de setări în bara de sistem | Nimic; apelează doar agentul local pe `127.0.0.1`                                                                                                                                                                                                                                                                                                                                                 |

## Securitate și confidențialitate

Serverul de setări de pe desktop ascultă pe `127.0.0.1:28765`. Prin USB, telefonul ajunge la agent prin `adb reverse` pe un port
loopback separat, peste TLS fixat (pinned) la fel ca la Wi-Fi, cu o cheie pe care o generează aplicația de pe telefon și pe care agentul o citește prin adb.
Wi-Fi-ul opțional folosește HTTPS pe portul 28766, cu un certificat fixat și o cheie asociată. Punctele de acces (endpoints) de setări și de asociere
rămân locale. Telefonul cere acțiunile configurate după ID; comenzile și credențialele integrărilor rămân pe computer.

DeskPilot nu are telemetrie, analiză sau conturi proprii. Widgeturile și integrările opționale contactează servicii externe
pentru vreme, cote, GitHub și alte date, iar agentul verifică GitHub pentru actualizări.
Fluxurile publice acceptate pot trece prin agent, prin USB, când telefonul nu are internet.
[Politica de confidențialitate](../PRIVACY.md) enumeră conexiunile de ieșire și modul în care le poți dezactiva.
Citește [detaliile de securitate](GUIDE.md#security--privacy). Pentru a raporta o vulnerabilitate, urmează [SECURITY.md](../SECURITY.md).

## Dezvoltare

Agentul folosește **.NET 10**; aplicația Android folosește **Kotlin și un WebView** cu widgeturi în JavaScript simplu.
Aplicația iOS opțională este SwiftUI + `WKWebView` și refolosește resursele panoului Android; vezi
[ios/DeskPilot/README.md](../ios/DeskPilot/README.md).
Pentru build-uri Android, instalează **JDK 17** și **Android SDK Platform 35** (SDK-ul cu care este compilată aplicația; aplicația
în sine rulează pe Android 7.0, API 24, și mai nou).
Previzualizează panoul și editorul din sursă cu Python 3, folosind date simulate:

```sh
python tools/demo-server.py
```

Deschide <http://127.0.0.1:8790/panel/> sau <http://127.0.0.1:8790/settings/>.
Vezi [comenzile de dezvoltare](DEVELOPMENT.md#development) pentru rularea agentului, compilarea APK-ului și testarea modificărilor.
Contribuțiile sunt binevenite; începe cu [CONTRIBUTING.md](../CONTRIBUTING.md).

## Politica de semnare a codului

Semnare gratuită a codului oferită de [SignPath.io](https://about.signpath.io/), certificat oferit de
[SignPath Foundation](https://signpath.org/).

- **Agentul Windows:** SignPath Foundation a acceptat proiectul și un build semnat de test a trecut verificarea; versiunile rămân nesemnate
  până la emiterea certificatului de lansare al Fundației.
  Ținta de semnare prevăzută este `DeskPilotAgent.exe` din arhivele zip `win-x64` și `win-arm64`, compilate de
  [fluxul de lansare](../.github/workflows/release.yml). Fiecare cerere de semnare necesită aprobare manuală.
  Notificările pentru mediul de rulare și bibliotecile incluse se află în [THIRD-PARTY-NOTICES.txt](../agent/DeskPilot.Agent/THIRD-PARTY-NOTICES.txt).
- **Aplicația Android:** APK-urile publicate folosesc cheia de semnare proprie a proiectului, independent de SignPath.

  Pull request-urile altor contribuitori sunt verificate înainte de îmbinare.
- **Confidențialitate:** vezi [politica de confidențialitate](../PRIVACY.md).

## Mulțumiri

Persoane care au testat DeskPilot pe propriul hardware:

- [anandyakshit](https://github.com/anandyakshit): suport pentru Android 7, pe un telefon cu Android 7.1.1 (#73).

## Sponsor

<!-- sponsor: WrongStack -->
<p align="center">
  <a href="https://wrongstack.com">
    <img src="sponsors/wrongstack.svg" width="900" alt="Sponsored by WrongStack — open-source AI coding with durable memory and multi-agent workflows. Explore wrongstack.com.">
  </a>
</p>
<p align="center">
  <strong>Susținut de <a href="https://wrongstack.com">WrongStack</a></strong> ·
  Un agent de programare AI open-source care îți ține minte codul.<br>
  <a href="https://wrongstack.com"><strong>Descoperă WrongStack →</strong></a> ·
  <a href="https://github.com/wrongstack/wrongstack"><strong>Vezi pe GitHub și dă-i o stea ★</strong></a>
</p>
<!-- /sponsor: WrongStack -->

## Istoricul stelelor

<a href="https://www.star-history.com/#bidurkhatri/DeskPilot&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=bidurkhatri/DeskPilot&type=Date&theme=dark">
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=bidurkhatri/DeskPilot&type=Date">
    <img alt="Star history of bidurkhatri/DeskPilot" src="https://api.star-history.com/svg?repos=bidurkhatri/DeskPilot&type=Date">
  </picture>
</a>

## Licență

[MIT](../LICENSE)
