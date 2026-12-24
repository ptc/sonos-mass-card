# Sonos & Music Assistant Card

A clean, lightweight card for your **Home Assistant** dashboard to control your **Sonos** and **Music Assistant** speakers – with cover art, source browsing, speaker groups and smart extras like night mode.

![The card in action](screenshot/screenshot.png)

## What it can do

- 🎵 **Now playing** – cover art, track, artist and album, with a soft blurred backdrop
- ⏯️ **Full control** – play/pause, skip, seek, volume, mute, shuffle and repeat
- 🔍 **Browse your sources** – pick **Sonos** or **Music Assistant** at the top (same badges as on the speaker chips). Sonos opens your favorites, playlists, Line-In & TV; Music Assistant opens a clean library view (artists, albums, tracks, playlists, radio stations, podcasts, audiobooks) – no folder clutter
- 🔗 **Group your speakers** – join speakers for multi-room audio and ungroup them with one click
- 🌙 **Smart extras** – night mode, surround, speech enhancement, loudness, bass & treble … shown automatically when your speaker supports them
- 📱 **Compact mode** – a slim variant for tight spaces: the cover fills the full card height flush to the left edge, and **all** controls (transport, volume, shuffle/repeat, actions + speaker dropdown) sit in the column right of the cover. No title, no progress bar. Height tunable via `--smc-compact-height` (default `120px`)
- ✨ **Automatic discovery** – your speakers show up on their own, no entity IDs to configure

## Installation

### Option 1: HACS (recommended)

1. Open **HACS → Integrations → ⋮ → Custom repositories**
2. Add this repository with category **Lovelace**
3. Install the card and reload your dashboard

### Option 2: Manual

1. Download `sonos-mass-card.js` from this repository
2. Copy it into your Home Assistant `www` folder (usually `/config/www/`)
3. Go to **Settings → Dashboards → ⋮ (top right) → Resources**
4. Add `/local/sonos-mass-card.js` as type **JavaScript module**
5. Reload the page with **Ctrl+Shift+R** (Mac: **Cmd+Shift+R**)

## Add it to your dashboard

Edit your dashboard → **Add card** → the card appears in the picker as *"Sonos / Music Assistant Card"*.
Or add it manually:

```yaml
type: custom:sonos-mass-card
title: Music
```

That's it – your Sonos and Music Assistant speakers appear automatically.

## Make it yours

Everything is optional:

```yaml
type: custom:sonos-mass-card
title: Living Room
compact: true         # slim version: full-height cover on the left, all controls right of it
browse_folders: true  # optional: show raw folders in the Music Assistant browser (default: off)
player_dropdown: true # optional: speaker picker as a header dropdown instead of the chips row (default: off)
show_title: false     # optional: hide the title in the header (default: shown)
exclude:              # hide players you don't need, e.g. your TV
  - media_player.philips_tv
names:                # choose how a speaker is displayed
  media_player.xyz: Kitchen
```

You can also configure everything visually: open the card editor (pencil icon) – there are checkboxes for the compact mode, the dropdown speaker picker and more, plus fields for filters.

## Good to know

- **Your TV pops up and disappears?** TVs often become "unavailable" in standby, and the card hides unavailable players automatically. Add the TV to `exclude` to hide it for good.
- **Long speaker names?** Duplicated words are cleaned up automatically, and the shortest sensible name is shown. Use `names:` if you want full control.
- **Grouping** uses Home Assistant's standard services and works with both Sonos and Music Assistant.
- **Music Assistant browser:** by default you get the clean library view instead of folder trees. Set `browse_folders: true` if you want the raw folders back.
- **Save space in the large view:** with `player_dropdown: true` the speaker chips row is replaced by a small dropdown in the header (with a Sonos/MA badge) – the card gets roughly 40px shorter.
- **No title needed?** Set `show_title: false` to hide the title in the header – useful when your dashboard already shows a heading above the card.
- The compact mode drops the title and the progress bar and puts the speaker picker as a dropdown next to the action buttons – perfect for small dashboard columns. Its height can be tuned with the CSS variable `--smc-compact-height` (default `120px`).

## Requirements

- Home Assistant **2024.8** or newer
- The **Sonos** and/or **Music Assistant** integration

## License

MIT
