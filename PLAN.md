# Implementierungsplan: sonos-mass-card

Generische Lovelace-Card zur Steuerung von **Sonos** und **Music Assistant**.
Discovery ausschließlich über die Standard-Home-Assistant-API (WebSocket/REST im `hass`-Objekt),
keine hardcodierten Entitäts-IDs.

**Tech:** TypeScript, Vanilla Web Component (Shadow DOM, keine Runtime-Dependencies),
Build via esbuild zu einer einzigen, leichtgewichtigen JS-Datei.

## API-Grundlagen (Standard-HA-API)

| Zweck | API |
|---|---|
| Player Discovery | `hass.states` (Domain `media_player`) |
| Integrations-Zuordnung | `hass.callWS({type: "config/entity_registry/list"})` → Feld `platform` (`sonos`, `music_assistant`, ...) |
| Geräte-Zuordnung (Extras) | Entity-Registry `device_id` + `config/device_registry/list` |
| Quellen-Browser | `hass.callWS({type: "media_player/browse_media", entity_id})` |
| Wiedergabe | `media_player.play_media` mit `media_content_id`/`media_content_type` aus dem Browser |
| Gruppierung | `media_player.join` (Target = Leader, Daten `group_members`) / `media_player.unjoin` (Target = Player) – von Sonos und Music Assistant implementiert; Erkennung über `hass.services` + `GROUPING`-Feature |
| Gruppen-Status | Standard-Attribut `group_members` |
| Kontext-Extras | Switches/Numbers/Selects am selben `device_id` (z. B. Night Sound, Surround, Speech Enhancement, Loudness, Sub, Bass/Treble) |
| Service-Calls | `hass.callService(...)` |

## Schritte

- [x] **1. Projekt-Setup** – package.json, tsconfig, esbuild-Build (`sonos-mass-card.js` im Repo-Root), minimale Card mit `customCards`-Registrierung
- [x] **2. Device-Discovery & Lautsprecher-Auswahl** – media_player über `hass.states` finden, Integration über Entity-Registry zuordnen (Badge Sonos/MA), aktive Player-Auswahl, Config-Filter (entities/exclude/platforms)
- [x] **3. Now Playing & Standard-Steuerung** – Album Art (mit Blur-Backdrop), Titel/Interpret/Album, Play/Pause/Stop, Prev/Next, Volume-Slider + Mute, Shuffle/Repeat, Seekbar mit Positions-Interpolation
- [x] **4. Quellen-Browser** – `media_player/browse_media` mit Breadcrumb-Navigation, Thumbnails, Klick spielt Medium über `media_player.play_media`
- [x] **5. Gruppierung** – Gruppenmitglieder anzeigen (`group_members`), Player multi-selektieren und joinen, Unjoin einzelner Player/ganzer Gruppe, Service-Erkennung über `hass.services`
- [x] **6. Kontextsensitive Geräte-Extras** – Switches/Numbers/Selects desselben Geräts automatisch anzeigen (Night Mode, Surround an/aus, Speech Enhancement, Loudness, Subwoofer, Bass/Treble, ...), nur wenn vorhanden
- [x] **7. Visueller Config-Editor** – `getConfigElement()` für Lovelace-UI-Konfiguration
- [x] **8. Doku & Release** – README (Installation, YAML-Konfig, Screenshots), `hacs.json`, finaler Build
- [x] **9. Kompakt-Modus** – `compact: true` konfigurierbar (YAML + Editor-Checkbox). v1.2.1 Layout: kein Titel, keine Seekbar, Player-Dropdown oben rechts neben den Actions, alle Buttons klein (Play 32 px), Cover + Meta + Transport in einer Zeile, Volume + Shuffle/Repeat schlank darunter; 140 px statt 337 px (42 %, per E2E gemessen), Dropdown-Wechsel und konstante Höhe verifiziert
- [x] **10. Quellen-Umschalter + MA-Bibliotheks-Browser** – Browser öffnet mit genau zwei Quellen (Sonos / Music Assistant) als Umschalter, mit denselben Badges wie die Player-Chips. Sonos öffnet die Sonos-Wurzel unverändert; Music Assistant öffnet eine kuratierte Bibliothek (Interpreten, Alben, Titel, Playlists, Radiosender, Podcasts, Hörbücher) ohne Ordner/Bluetooth – die MA-Integration mischt sonst HA-Medienordner (`media-source://`) und Ordner-Browser in die Wurzel. Player wechselt beim Quellen-Wechsel automatisch zum Ökosystem; Breadcrumb „Quellen“ und Zurück-Button führen zum Umschalter; bei nur einer Quelle direkter Einstieg. Opt-out `browse_folders: true` (YAML + Editor). 13 E2E-Checks grün (`test/e2e/verify-ma-browser.mjs`)
- [x] **1.3.1 – MA Album Art** – MA-Player liefern `entity_picture` als absolute externe URL (`http://192.168.1.3:8095/imageproxy/…`), die Browser bei HTTPS (Mixed Content) oder von außerhalb blockieren; Sonos liefert dagegen same-origin Proxy-URLs. Fix: `artworkUrl()` bevorzugt jetzt `entity_picture_local` (von HA generierte same-origin Proxy-URL mit Token + Cache-Buster), Fallback auf `entity_picture`. Betrifft Cover und Blur-Backdrop; Render-Key berücksichtigt die lokale Variante. An der echten Instanz verifiziert (MA: externe URL + vorhandene lokale Proxy-URL, Sonos: bereits Proxy-URL)
- [x] **1.4.0 – Kompakt-Layout neu (Cover volle Höhe)** – Cover randlos links über die volle Kartenhöhe (120×120 px, quadratisch via aspect-ratio), ALLE Controls in der Spalte rechts davon: Meta + Transport (Play 32 px), Volume + Shuffle/Repeat, Actions + Player-Dropdown. Feste Kompakt-Höhe `var(--smc-compact-height, 120px)` für deterministisches Layout und null Höhen-Sprünge; `ha-card { display: block }` explizit gesetzt. 12 E2E-Checks grün (randlos Δ0, volle Höhe 120/120, Controls rechts, Dropdown-Wechsel, konstante Höhe)
- [x] **1.5.0 – Optionales Player-Dropdown in der großen Ansicht** – `player_dropdown: true` (YAML + Editor-Checkbox) ersetzt die Chips-Leiste durch ein Dropdown im Header inkl. Plattform-Badge (Sonos/MA) des ausgewählten Players; Standard bleibt die Chips-Leiste. Titel mit Ellipsis (flex/min-width) und Actions fixiert, damit das Dropdown nicht umbricht; bei leerer Player-Liste bleibt die Hinweis-Meldung sichtbar. E2E verifiziert: Default unverändert (Chips, kein Header-Dropdown), Option blendet Chips aus (Höhe 331→288 px), Badge wechselt mit dem Player, Aktionen targeten den per Dropdown gewählten Player, Rückwechsel auf Standard stellt die Chips wieder her (`test/e2e/verify-player-dropdown.mjs`)
- [x] **1.6.0 – Titel abschaltbar** – `show_title: false` (YAML + Editor-Checkbox „Titel anzeigen") blendet den Titel im Header aus; Standard bleibt sichtbar. Render-Key berücksichtigt die Option (Umschalten rendert sofort), Actions bleiben durch `margin-left: auto` rechtsbündig, auch kombiniert mit `player_dropdown`. E2E verifiziert (`test/e2e/verify-show-title.mjs`): Titel default sichtbar, bei `show_title: false` entfernt bei identischer Actions-Position, Kombination mit Dropdown, Re-Aktivierung + Titel-Änderung rendern sofort
- [x] **1.6.1 – Veröffentlichung vorbereiten** – Umbenennung in „Sonos Mass Card" (Card-Picker, hacs.json, README), kurze englische README mit Screenshot, HA-Installationsanleitung und Trademark-Hinweis (Sonos ist eine Marke der Sonos, Inc., kein Verbindung/Endorsement). Publish-Review: src/ frei von IPs/Tokens/TODOs, Bundle sauber, .gitignore vollständig, LICENSE (MIT) + package.json `license` ergänzt; echte Instanz-IP in Tests anonymisiert (10.0.0.99). Erledigt in 1.6.2: `documentationURL` → `https://github.com/ptc/sonos-mass-card`
- [x] **1.6.2 – Repo-URL angeglichen** – `documentationURL` im Card-Picker auf `https://github.com/ptc/sonos-mass-card` umgestellt (Repo heißt jetzt sonos-mass-card)
- [x] **1.6.3 – Karten-Innenränder auf 1/3 reduziert** – `ha-card`-Padding von `14px 16px 16px` auf `5px` verkleinert (≈1/3); Kompakt-Modus unverändert (Überschreibt Padding bereits mit `:host(.compact) ha-card { padding: 0 }`, Cover bleibt randlos). Normale Ansicht wird dadurch ca. 20 px niedriger
- [x] **1.6.4 – Höhe der großen Ansicht optimiert** – Vertikale Abstände gestrafft (Button-Größen unverändert): Header `margin-bottom` 10→6 px, Player-Leiste `padding-bottom` 10→6 px, `.np-main` `margin` 2/12→0/8 px, Seek-/Volume-Zeilen `margin` 6→4 px, `.controls` `margin` 10/6→6/4 px. Höhe 311→289 px (E2E gemessen), Kompakt-Modus unverändert 120 px

## Commit-Regel

Je abgeschlossener Schritt ein Commit; Haken in dieser Datei wird im selben Commit gesetzt.

## Bugfixes

- [x] **1.0.1 – Ständiges Neu-Rendern** – Die Card hat bei *jeder* State-Änderung in HA (auch irrelevanter Entitäten) das komplette `innerHTML` neu aufgebaut → Flackern, verlorene Klicks, Springende Scroll-Position. Fix: Render-Keys (`src/renderkey.ts`) – nur bei Änderung kart-relevanter Daten wird gerendert, Renders werden per `requestAnimationFrame` gebündelt; `media_position` ist während Playback nicht Teil des Keys (1-s-Ticker aktualisiert die Seekbar direkt). Zusätzlich `type="button"` auf allen Buttons.
- [x] **1.1.0 – Seiten-Sprünge, Scrollen, Namen** – (a) Card-Höhe sprang um 24 px, wenn die Seekbar-Zeile bei Radio/ohne Duration wegfiel → Seek-Zeile wird jetzt immer gerendert (disabled statt entfernt). (b) DOM-Rebuild zerstörte Scroll-Anker und Fokus → `overflow-anchor: none` auf `:host` + Fokus-Wiederherstellung nach Re-Render. (c) Player-Leiste nicht scrollbar → ‹ › Scroll-Buttons (nur bei Overflow) + Mausrad-Handler. (d) Doppelte Namen („Schlafzimmer Sonos Lampe Schlafzimmer“) → `cleanName()` entfernt Wort-Duplikate, kürzester Kandidatenname aus Device-Registry/Friendly-Name gewinnt, `names:`-Config-Override. Verifiziert mit E2E-Tests in Headless-Chromium (`test/e2e/`).
- [x] **1.1.1 – Anker-artige Sprünge beim Maus-Loslassen** – Rendering auf stabiles Grundgerüst umgestellt: `ha-card` und Sektions-Container werden nur einmal erzeugt (`_ensureSkeleton`), Sektionen werden per HTML-Vergleich nur bei tatsächlicher Änderung ersetzt (`_setSection`). Dadurch kein ResizeObserver-/Layout-Churn mehr in HA und kein Fokus-Verlust auf Containerebene. Zusätzlich Scroll-Positions-Sicherheitsnetz: eigene synchrone DOM-Änderungen werden auf `window.scrollY` korrigiert. Verifiziert: ha-card-Identität bleibt über Renders erhalten, Scrollposition stabil (`test/e2e/verify-skeleton.mjs`).
- [x] **1.5.1 – Editor verliert Fokus nach jedem Tastendruck** – `setConfig()` baute bei jeder Config-Änderung das komplette Editor-DOM neu auf (`innerHTML`); da HA nach jedem `config-changed` erneut `setConfig` aufruft, verlor das aktive Feld nach einem Buchstaben den Fokus. Fix: `setConfig` vergleicht die Config stabil (sortierte Keys via `configKey`) und rendert nur bei tatsächlichen Änderungen neu. Zusätzlich baut `buildConfig` jetzt auf der bestehenden Config auf (`base`-Parameter): Editor-Änderungen überschreiben keine unbekannten Keys mehr (`names:` bleibt erhalten), und auf Standard zurückgesetzte Felder werden aus der Config entfernt. Verifiziert mit `test/e2e/verify-editor-focus.mjs` (ganzer Titel tippbar, Fokus + DOM-Identität bleiben, `names:`-Erhalt, externe Änderungen werden weiterhin übernommen)
