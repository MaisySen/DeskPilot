> This guide describes inherited features. For DeskPilot installation and pairing, see the [DeskPilot setup guide](SETUP.md).

<p align="center"><img src="../agent/DeskPilot.Agent/deskpilot.ico" width="72" alt="Εικονίδιο DeskPilot"></p>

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
  <a href="README.ro.md">Română</a> ·
  <a href="README.nl.md">Nederlands</a> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.ru.md">Русский</a> ·
  <b>Ελληνικά</b> ·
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

<p align="center"><b>Μετατρέψτε ένα παλιό τηλέφωνο Android σε πάνελ γραφείου για τον υπολογιστή σας.</b><br>
Στατιστικά του PC, συνεδρίες προγραμματισμού με AI, μουσική και χειριστήρια αφής μέσω USB ή Wi-Fi.<br>
Windows, Linux και macOS. Χωρίς root, λογαριασμό DeskPilot ή υπηρεσία cloud.</p>

<p align="center">
  <a href="https://github.com/bidurkhatri/DeskPilot/"><b>Δοκιμάστε το ζωντανό demo</b></a> ·
  <a href="https://github.com/bidurkhatri/DeskPilot/releases"><b>Λήψη</b></a> ·
  <a href="#γρήγορη-εκκίνηση"><b>Γρήγορη εκκίνηση</b></a>
</p>

<p align="center">
  <a href="https://github.com/bidurkhatri/DeskPilot/actions/workflows/build.yml"><img src="https://github.com/bidurkhatri/DeskPilot/actions/workflows/build.yml/badge.svg" alt="Κατάσταση build"></a>
  <a href="https://github.com/bidurkhatri/DeskPilot/releases"><img src="https://img.shields.io/github/v/release/bidurkhatri/DeskPilot?label=release" alt="Τελευταία έκδοση"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux%20%C2%B7%20macOS-.NET%2010-512bd4" alt="Windows, Linux, macOS; .NET 10">
  <img src="https://img.shields.io/badge/Android-7%2B-3ddc84" alt="Android 7+">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="Άδεια MIT"></a>
</p>

<p align="center"><img src="screenshots/dashboard.png" width="780" alt="DeskPilot"></p>

Το DeskPilot συνδυάζει μια **εφαρμογή Android** πλήρους οθόνης με έναν μικρό **πράκτορα (agent) για τον υπολογιστή**. Φτιάξτε το πάνελ σας σε έναν οπτικό επεξεργαστή που τρέχει στον browser: **124 widgets**, **30 πρότυπα**, πολλές σελίδες και ζωντανή προεπισκόπηση. Συνδέστε πολλά τηλέφωνα, το καθένα με τη δική του διάταξη, ή εναλλάξτε ένα τηλέφωνο ανάμεσα σε ζευγαρωμένους υπολογιστές.

## Τι μπορείτε να κάνετε

| Χρήση | Τι εμφανίζεται στο τηλέφωνο |
|---|---|
| **Παρακολούθηση PC** | CPU, GPU, RAM, δίσκοι, δίκτυο και ping· γραφήματα, λεπτομέρειες GPU και έλεγχος διεργασιών |
| **Προγραμματισμός με AI** | Όρια χρήσης, χρόνοι επαναφοράς και προβλέψεις ρυθμού κατανάλωσης για Claude, Codex και Antigravity· τοπικές συνεδρίες Claude Code και Codex· reviews και κατάσταση CI στο GitHub |
| **Χειριστήρια αφής** | Συντομεύσεις εφαρμογών και URL, συνδυασμοί πλήκτρων και μακροεντολές· ήχος εφαρμογών, μικρόφωνο, πολυμέσα, OBS και χειριστήρια συστήματος μέσω του [Control Deck](CONTROL-DECK.md) |
| **Καθημερινή χρήση** | Now Playing, ραδιόφωνο στο διαδίκτυο, ρολόγια, καιρός, ημερολόγια, σημειώσεις, λίστες ελέγχου, pomodoro και χρονόμετρα |
| **Αυτοματισμοί** | Τιμές και ειδοποιήσεις μέσω webhook, χειριστήρια Home Assistant και κανόνες που αντιδρούν στη δραστηριότητα του υπολογιστή |

Πατήστε σε μια συνεδρία AI για λεπτομέρειες μοντέλου, χρονισμού και tokens. Ενεργοποιήστε προαιρετικά τα αιτήματα άδειας του Claude Code, για να απαντάτε **Allow** ή **Deny** από το τηλέφωνο. Η προαιρετική [ενσωμάτωση CodexBar](GUIDE.md#widgets) προσθέτει παρόχους ορίων χρήσης και μια επισκόπηση κόστους.

<p align="center"><img src="screenshots/dashboard.png" width="780" alt="DeskPilot"></p>

## Γρήγορη εκκίνηση

Χρειάζεστε ένα **τηλέφωνο Android 7+** και έναν υποστηριζόμενο υπολογιστή. Το USB απαιτεί καλώδιο δεδομένων και εντοπισμό σφαλμάτων USB· η σύζευξη μέσω Wi-Fi δεν χρειάζεται κανένα από τα δύο. Οι πράκτορες των εκδόσεων περιλαμβάνουν το .NET, οπότε δεν χρειάζεται να εγκαταστήσετε το runtime.

[DeskPilot · Windows x64 + Android](SETUP.md) · [APK + EXE](https://github.com/bidurkhatri/DeskPilot/releases)

## Σελίδες & πρότυπα

Ξεκινήστε με ένα πρότυπο Αρχική, Σύστημα, Όρια AI, Συνεδρίες, Μουσική, Προγραμματισμός, Αυτοματισμοί ή Control Deck και προσαρμόστε το πλέγμα 12 × 6 στο τηλέφωνό σας. Υποστηρίζονται διατάξεις σε κατακόρυφο και οριζόντιο προσανατολισμό. Το Smart Stack χωράει έως 12 widgets σε μία θέση.

| Αρχική | Συνεδρίες AI |
|---|---|
| ![Ρολόι, καιρός, πολυμέσα και μετρήσεις του PC](screenshots/home.png) | ![Συνεδρίες προγραμματισμού και δραστηριότητα GitHub](screenshots/work.png) |
| **Σύστημα** | **Επεξεργαστής διάταξης** |
| ![Γραφήματα CPU, GPU, μνήμης και δικτύου](screenshots/system.png) | ![Σελίδες και ρυθμίσεις widgets στον οπτικό επεξεργαστή](screenshots/settings-editor.png) |

Τα στιγμιότυπα οθόνης χρησιμοποιούν δεδομένα demo. [Δείτε τη συλλογή προτύπων και τα widgets](GUIDE.md#pages--templates).
Αλλάξτε γραμματοσειρές, μέγεθος, αποστάσεις, γωνίες και επιφάνειες καθολικά ή για μία σελίδα ή ένα widget με τον [οδηγό εμφάνισης](APPEARANCE.md).

## Υποστήριξη πλατφορμών

| | Windows | Linux | macOS |
|---|---|---|---|
| Εκδόσεις (builds) | x64 | x64 / ARM64, glibc | Apple silicon / Intel |
| CPU, RAM, δίσκοι, δίκτυο, διεργασίες | ✓ | ✓ | ✓ |
| Δεδομένα GPU | Μετρητές Windows· NVIDIA μέσω `nvidia-smi`· επιπλέον αισθητήρες μέσω [LibreHardwareMonitor](DESKPILOT-SETUP.md#librehardwaremonitor-on-windows) | NVIDIA / AMD· ρολόι Intel | Apple silicon, όταν τα εκθέτει το macOS |
| Πολυμέσα | Συνεδρίες πολυμέσων του συστήματος | `playerctl` | `nowplaying-cli`· εναλλακτικά Spotify / Music |
| Ένταση ήχου | Εγγενής | `wpctl` / `pactl` | Έξοδος συστήματος· η διαθεσιμότητα διαφέρει ανά συσκευή |
| Διεπαφή πράκτορα | Εικονίδιο στην περιοχή ειδοποιήσεων + ρυθμίσεις στον browser | Ρυθμίσεις στον browser | Ρυθμίσεις στον browser |

Τα widgets εξαρτώνται από το υλικό του υπολογιστή, τα εγκατεστημένα εργαλεία και τα δικαιώματα. Οι προηγμένες λειτουργίες του Control Deck έχουν
[τις δικές τους απαιτήσεις πλατφόρμας](CONTROL-DECK.md). Για Windows ARM και Linux με musl (όπως το Alpine) δεν υπάρχουν
εκδόσεις. Δείτε τον [πλήρη πίνακα συμβατότητας](DESKPILOT-SETUP.md#what-works-where).

## Τεκμηρίωση

| Οδηγός | Περιεχόμενα |
|---|---|
| [Εγκατάσταση και συνδέσεις](SETUP.md) | Επιλογές εγκατάστασης, προειδοποιήσεις, χειροκίνητη εγκατάσταση και από τον πηγαίο κώδικα, USB, Wi-Fi, Tailscale, ενημερώσεις, απεγκατάσταση και αντιμετώπιση προβλημάτων |
| [Οδηγός χρήσης](GUIDE.md) | Συλλογή προτύπων, widgets, ενσωματώσεις AI, επεξεργαστής, αιτήματα άδειας του Claude Code, webhooks και κανόνες αυτοματισμού |
| [Εμφάνιση](APPEARANCE.md) | Γραμματοσειρές, επιφάνειες, προρυθμίσεις, κληρονομικότητα και ζωντανή προεπισκόπηση |
| [Control Deck](CONTROL-DECK.md) | Ήχος, πολυμέσα, OBS, συντομεύσεις, εργασίες, πρωτόκολλα, εξαρτήσεις και περιορισμοί πλατφόρμας |
| [Widget Discord](DISCORD.md) | Δημιουργία της εφαρμογής Discord, σύνδεση, χειριστήρια και αντιμετώπιση προβλημάτων |
| [Ανάπτυξη](DEVELOPMENT.md) | Αρχιτεκτονική, τοπικό demo, builds, δοκιμές, πηγές widgets και απομονωμένες εκτελέσεις του πράκτορα |
| [Συνεισφορά](../CONTRIBUTING.md) | Πεδίο συνεισφορών, προσδοκίες review, απόρρητο και απαραίτητοι έλεγχοι |
| [Αρχείο αλλαγών](../CHANGELOG.md) | Ιστορικό εκδόσεων και αλλαγές που δεν έχουν κυκλοφορήσει ακόμη |
| [Λίστα ελέγχου έκδοσης](RELEASING.md) | Διαδικασία build, υπογραφής και δημοσίευσης για τους συντηρητές |

Τα [extras για το UMIDIGI BISON](../extras/umidigi-bison) περιέχουν την αναστρέψιμη βελτιστοποίηση χωρίς root που χρησιμοποιήθηκε στο αρχικό τηλέφωνο ανάπτυξης.

## Ασφάλεια & απόρρητο

Ο διακομιστής ρυθμίσεων του υπολογιστή ακούει στη διεύθυνση `127.0.0.1:28765`· το USB φτάνει σε αυτόν μέσω `adb reverse`.
Το προαιρετικό Wi-Fi χρησιμοποιεί HTTPS στη θύρα 28766 με καρφιτσωμένο πιστοποιητικό και ζευγαρωμένο κλειδί. Τα σημεία πρόσβασης (endpoints) ρυθμίσεων και σύζευξης
παραμένουν τοπικά. Το τηλέφωνο ζητά τις ρυθμισμένες ενέργειες με βάση το ID· οι εντολές και τα διαπιστευτήρια των ενσωματώσεων μένουν στον υπολογιστή.

Το DeskPilot δεν έχει δική του τηλεμετρία, analytics ή λογαριασμούς. Τα προαιρετικά widgets και οι ενσωματώσεις επικοινωνούν με εξωτερικές
υπηρεσίες για καιρό, όρια χρήσης, GitHub και άλλα δεδομένα, και ο πράκτορας ελέγχει το GitHub για ενημερώσεις.
Οι υποστηριζόμενες δημόσιες ροές μπορούν να περνούν μέσω του πράκτορα, μέσω USB, όταν το τηλέφωνο δεν έχει διαδίκτυο.
Η [πολιτική απορρήτου](../PRIVACY.md) απαριθμεί τις εξερχόμενες συνδέσεις και τον τρόπο απενεργοποίησής τους.
Διαβάστε τις [λεπτομέρειες ασφαλείας](GUIDE.md#security--privacy). Για να αναφέρετε μια ευπάθεια, ακολουθήστε το [SECURITY.md](../SECURITY.md).

## Ανάπτυξη

Ο πράκτορας χρησιμοποιεί **.NET 10**· η εφαρμογή Android χρησιμοποιεί **Kotlin και WebView** με widgets σε απλή JavaScript.
Για builds Android, εγκαταστήστε **JDK 17** και **Android SDK Platform 35** (το SDK με το οποίο χτίζεται η εφαρμογή· η ίδια η εφαρμογή
τρέχει σε Android 7.0, API 24, και νεότερο).
Δείτε προεπισκόπηση του πάνελ και του επεξεργαστή από τον πηγαίο κώδικα με Python 3, με προσομοιωμένα δεδομένα:

```sh
python tools/demo-server.py
```

Ανοίξτε <http://127.0.0.1:8790/panel/> ή <http://127.0.0.1:8790/settings/>.
Δείτε τις [εντολές ανάπτυξης](DEVELOPMENT.md#development) για την εκτέλεση του πράκτορα, το build του APK και τη δοκιμή των αλλαγών.
Οι συνεισφορές είναι ευπρόσδεκτες· ξεκινήστε από το [CONTRIBUTING.md](../CONTRIBUTING.md).

## Πολιτική υπογραφής κώδικα

Δωρεάν υπογραφή κώδικα από το [SignPath.io](https://about.signpath.io/), πιστοποιητικό από το
[SignPath Foundation](https://signpath.org/).

- **Πράκτορας Windows:** η αίτηση στο SignPath Foundation εκκρεμεί· οι εκδόσεις είναι χωρίς υπογραφή μέχρι την έγκριση.
  Στόχος της υπογραφής είναι το `DeskPilotAgent.exe` στο zip έκδοσης `win-x64`, που χτίζεται από τη
  [ροή εργασίας έκδοσης](../.github/workflows/release.yml). Κάθε αίτημα υπογραφής απαιτεί χειροκίνητη έγκριση.
  Οι ειδοποιήσεις για το runtime και τις βιβλιοθήκες που περιλαμβάνονται βρίσκονται στο [THIRD-PARTY-NOTICES.txt](../agent/DeskPilot.Agent/THIRD-PARTY-NOTICES.txt).
- **Εφαρμογή Android:** τα APK των εκδόσεων χρησιμοποιούν το δικό τους κλειδί υπογραφής του έργου, ανεξάρτητα από το SignPath.

  Τα pull requests από άλλους συνεισφέροντες ελέγχονται πριν από τη συγχώνευση.
- **Απόρρητο:** δείτε την [πολιτική απορρήτου](../PRIVACY.md).

## Ευχαριστίες

Άνθρωποι που δοκίμασαν το DeskPilot στο δικό τους υλικό:

- [anandyakshit](https://github.com/anandyakshit): υποστήριξη Android 7, σε τηλέφωνο με Android 7.1.1 (#73).

## Χορηγός

<!-- sponsor: WrongStack -->
<p align="center">
  <a href="https://wrongstack.com">
    <img src="sponsors/wrongstack.svg" width="900" alt="Με χορηγία της WrongStack — προγραμματισμός με AI ανοιχτού κώδικα με διαρκή μνήμη και ροές εργασίας πολλών πρακτόρων. Εξερευνήστε το wrongstack.com.">
  </a>
</p>
<p align="center">
  <strong>Με την υποστήριξη της <a href="https://wrongstack.com">WrongStack</a></strong> ·
  Ένας πράκτορας προγραμματισμού με AI ανοιχτού κώδικα που θυμάται τον κώδικά σας.<br>
  <a href="https://wrongstack.com"><strong>Εξερευνήστε τη WrongStack →</strong></a> ·
  <a href="https://github.com/wrongstack/wrongstack"><strong>Δείτε το στο GitHub &amp; δώστε ένα αστέρι ★</strong></a>
</p>
<!-- /sponsor: WrongStack -->

## Ιστορικό αστεριών

<a href="https://www.star-history.com/#bidurkhatri/DeskPilot&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=bidurkhatri/DeskPilot&type=Date&theme=dark">
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=bidurkhatri/DeskPilot&type=Date">
    <img alt="Ιστορικό αστεριών του bidurkhatri/DeskPilot" src="https://api.star-history.com/svg?repos=bidurkhatri/DeskPilot&type=Date">
  </picture>
</a>

## Άδεια χρήσης

[MIT](../LICENSE)
