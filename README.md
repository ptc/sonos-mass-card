# sonos-mass-card

Moderne, leichtgewichtige **Lovelace-Card** für **Sonos** und **Music Assistant**.
Eine einzelne JS-Datei (~46 kB, keine Runtime-Dependencies, Vanilla Web Component), die sich
per CSS-Variablen an jedes Home-Assistant-Theme anpasst.

## Features

- **Lautsprecher-Auswahl** – alle Media-Player als Chips mit Status-Punkt und Integrations-Badge (Sonos / MA)
- **Now Playing** – Album Art mit Weichzeichner-Hintergrund, Titel/Interpret/Album, Quelle
- **Standard-Steuerung** – Play/Pause, Stop, Zurück/Weiter, Lautstärke + Mute, Shuffle, Repeat, Seekbar mit live mitlaufender Position
- **Quellen-Browser** – durchsucht die Medienbibliothek des aktiven Players über die Standard-API
  `media_player/browse_media` (Sonos: Favoriten, Playlists, Line-In, TV …; Music Assistant: Bibliothek,
  Alben, Interpreten, Playlists, Radio …), mit Breadcrumb-Navigation und Thumbnails
- **Gruppierung** – Gruppen anzeigen, Player hinzufügen (mit Leader-Auswahl), einzelne Player oder
  ganze Gruppen lösen – über die Standard-Services `media_player.join` / `media_player.unjoin`
- **Kontextsensitive Geräte-Extras** – alles, was die Integration am selben Gerät anbietet, erscheint
  automatisch als Schalter/Regler/Auswahl: Nachtmodus, Surround an/aus, Sprachverbesserung, Loudness,
  Subwoofer, Crossfade, Bass/Höhen/Balance, Audio-Verzögerung … (nur wenn das Gerät es unterstützt)
- **Visueller Config-Editor** – Konfiguration direkt in der Lovelace-Karten-UI
- **Kompakt-Modus** – `compact: true` reduziert die Kartenhöhe auf ~40 % (im Test: 140 px statt 337 px):
  kein Titel, keine Fortschrittsanzeige, **Player-Auswahl als Dropdown oben rechts** neben den
  Action-Buttons, alle Transport-Buttons klein (auch Play), Cover + Titel/Interpret in einer Zeile,
  Lautstärke + Shuffle/Repeat in einer schlanken Zeile darunter. Normal- und Kompakt-Karten
  können parallel im selben Dashboard liegen.

## Installation

### HACS (empfohlen)
1. HACS → *Integrationen* → ⋮ → *Benutzerdefinierte Repositories*
2. Repo-URL hinzufügen, Kategorie **Lovelace** (Plugin)
3. „sonos-mass-card“ installieren und Dashboard neu laden

### Manuell
1. `sonos-mass-card.js` nach `<config>/www/` kopieren
2. Unter *Einstellungen → Dashboards → ⋮ → Ressourcen* hinzufügen:
   `/local/sonos-mass-card.js` (Typ: JavaScript-Modul)
3. Dashboard neu laden (ggf. Strg+F5)

## Konfiguration

Minimal (automatische Erkennung aller Sonos- und Music-Assistant-Player):

```yaml
type: custom:sonos-mass-card
title: Musik
```

Alle Optionen:

```yaml
type: custom:sonos-mass-card
title: Wohnzimmer-Musik          # optional, Standard: "Musik"
entities:                        # optional: explizite Auswahl (überschreibt Auto-Discovery)
  - media_player.beam
  - media_player.roam
exclude:                         # optional: von der Auto-Discovery ausschließen
  - media_player.tv
platforms:                       # optional: nur diese Integrationen anzeigen
  - sonos
  - music_assistant              # Standard, wenn nicht gesetzt; [] = alle Plattformen
hide_unavailable: true           # optional, Standard: true
compact: true                    # optional: Kompakt-Modus (ca. halbe Höhe, Standard: false)
names:                           # optional: Anzeige-Namen überschreiben
  media_player.schlafzimmer_schlafzimmer_sonos_lampe_schlafzimmer: Schlafzimmer
```

Die Karte kann auch komplett über den visuellen Editor konfiguriert werden.

**Automatische Namens-Bereinigung:** Doppelte Wörter in langen Friendly-Names werden
entfernt („Schlafzimmer Sonos Lampe Schlafzimmer“ → „Schlafzimmer Sonos Lampe“), und der
kürzeste sinnvolle Name aus Device-Registry und Friendly-Name wird angezeigt. Der
Originalname steht im Tooltip. Mit `names:` (siehe oben) lässt sich jeder Name überschreiben.

## Wie die Erkennung funktioniert (Standard-HA-API)

Es sind **keine Entity-IDs hartkodiert**. Die Karte nutzt ausschließlich die öffentlichen
WebSocket-/Service-APIs, die jede Lovelace-Card über das `hass`-Objekt hat:

| Zweck | API |
|---|---|
| Player-Discovery | `hass.states` (Domain `media_player`) |
| Integrations-Zuordnung | `config/entity_registry/list` → Feld `platform` |
| Geräte-Extras | Entity-Registry `device_id` → Switches/Numbers/Selects desselben Geräts |
| Quellen-Browser | `media_player/browse_media` |
| Gruppierung | `media_player.join` / `media_player.unjoin` (von Sonos und Music Assistant implementiert) |
| Gruppen-Status | Standard-Attribut `group_members` |

## Voraussetzungen

- Home Assistant **2024.8** oder neuer (für `media_player.join`/`unjoin`)
- Sonos-Integration und/oder Music-Assistant-Integration
- Die Geräte-Extras erscheinen nur, wenn die jeweilige Integration sie als Entities
  (Switch/Number/Select) am Gerät bereitstellt – bei Sonos z. B. Nachtmodus nur auf
  Heimkino-Geräten (Beam, Arc, ...), Surround nur bei entsprechendem Setup.

## Entwicklung

```bash
npm install
npm run build   # Bundle nach ./sonos-mass-card.js (eingecheckt, für HACS/manuelle Installation)
npm run dev     # Watch-Modus
npm test        # Unit-Tests (node:test, kein Framework nötig)
npx tsc --noEmit

# E2E-Tests mit Headless-Chromium (einmalig: npx playwright install chromium)
npm run test:e2e
```

Projektstruktur:

```
src/
├── main.ts          # Card-Klasse, Event-Delegation, Service-Calls
├── ha.ts            # Registry-/Discovery-Helfer (Standard-API)
├── media.ts         # supported_features, Positions-Interpolation, Formatierung
├── browse.ts        # media_player/browse_media
├── groups.ts        # Gruppen-Berechnung, join/unjoin
├── extras.ts        # Kontextsensitive Geräte-Extras
├── views.ts         # HTML-Renderfunktionen
├── editor.ts        # Visueller Config-Editor
├── editor-config.ts # Reine Config-Logik des Editors (testbar)
├── style.ts         # CSS (Theme über CSS-Variablen)
└── icons.ts         # Inline-SVG-Icons
test/                # Unit-Tests für die gesamte Logik
```

Anpassung ans Theme über CSS-Variablen, z. B.:

```yaml
card_mod:
  style: |
    :host { --smc-backdrop-opacity: 0.5; --smc-ma: #6a1b9a; }
```

## Lizenz

MIT
