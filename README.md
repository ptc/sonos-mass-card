# Sonos Mass Card

A clean, lightweight [Home Assistant](https://www.home-assistant.io/) Lovelace card for your **Sonos** and **Music Assistant** speakers – with cover art, source browsing, grouping and smart extras like night mode.

![Sonos Mass Card in action](screenshot/screenshot.png)

## Features

- 🎵 **Now playing** – cover art, play/pause, skip, seek, volume, shuffle & repeat
- 🔍 **Source browser** for Sonos & Music Assistant (clean library view, no folder clutter)
- 🔗 **Grouping** – join and ungroup speakers with one click
- 🏷️ **Platform filter** – click the **Sonos** / **MA** badges in the speaker row to show only one ecosystem (click again to clear)
- 🌙 **Smart extras** – night mode, surround, bass & treble … shown when your speaker supports them
- 📱 **Flexible layout** – optional compact mode, dropdown speaker picker, hideable title

## Installation

### HACS (recommended)

1. Open **HACS → Integrations → ⋮ → Custom repositories**
2. Add this repository with category **Lovelace**
3. Install the card and reload your dashboard with **Ctrl+Shift+R** (Mac: **Cmd+Shift+R**)

### Manual

1. Copy `sonos-mass-card.js` into your Home Assistant `www` folder (usually `/config/www/`)
2. Go to **Settings → Dashboards → ⋮ (top right) → Resources** and add `/local/sonos-mass-card.js` as **JavaScript module**
3. Reload with **Ctrl+Shift+R** (Mac: **Cmd+Shift+R**)

## Usage

Add the card via **Add card** → *Sonos Mass Card*, or manually:

```yaml
type: custom:sonos-mass-card
title: Music
```

Your speakers are discovered automatically – no entity IDs needed. Everything is optional and can also be set in the visual editor (pencil icon):

```yaml
type: custom:sonos-mass-card
title: Living Room
compact: true         # slim variant with full-height cover
player_dropdown: true # speaker picker as header dropdown instead of chips
show_title: false     # hide the title
backdrop: false       # hide the blurred cover background
browse_folders: true  # raw folders in the Music Assistant browser
exclude:              # hide players you don't need, e.g. your TV
  - media_player.philips_tv
names:                # choose how a speaker is displayed
  media_player.xyz: Kitchen
```

## Requirements

- Home Assistant **2024.8** or newer
- The **Sonos** and/or **Music Assistant** integration

## License

MIT

## Trademarks

Sonos is a trademark of Sonos, Inc. Home Assistant is a trademark of Nabu Casa, Inc. This is an independent community project and is **not affiliated with, endorsed by, or sponsored by** Sonos, Inc. or Nabu Casa, Inc.
