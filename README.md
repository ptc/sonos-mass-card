# Sonos & Music Assistant Card

A clean, lightweight card for your **Home Assistant** dashboard to control your **Sonos** and **Music Assistant** speakers – with cover art, source browsing, speaker groups and smart extras like night mode.

![The card in action](screenshot/screenshot.png)

## What it can do

- 🎵 **Now playing** – cover art, track, artist and album, with a soft blurred backdrop
- ⏯️ **Full control** – play/pause, skip, seek, volume, mute, shuffle and repeat
- 🔍 **Browse your sources** – favorites, playlists, albums, radio and more (works with the Sonos favorites and the Music Assistant library)
- 🔗 **Group your speakers** – join speakers for multi-room audio and ungroup them with one click
- 🌙 **Smart extras** – night mode, surround, speech enhancement, loudness, bass & treble … shown automatically when your speaker supports them
- 📱 **Compact mode** – a slim variant for tight spaces, with the speaker picker as a dropdown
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
compact: true        # slim version (~40% of the normal height)
exclude:             # hide players you don't need, e.g. your TV
  - media_player.philips_tv
names:               # choose how a speaker is displayed
  media_player.xyz: Kitchen
```

You can also configure everything visually: open the card editor (pencil icon) – there is a checkbox for the compact mode and fields for filters.

## Good to know

- **Your TV pops up and disappears?** TVs often become "unavailable" in standby, and the card hides unavailable players automatically. Add the TV to `exclude` to hide it for good.
- **Long speaker names?** Duplicated words are cleaned up automatically, and the shortest sensible name is shown. Use `names:` if you want full control.
- **Grouping** uses Home Assistant's standard services and works with both Sonos and Music Assistant.
- The compact mode drops the title and the progress bar and puts the speaker picker as a dropdown in the top right – perfect for small dashboard columns.

## Requirements

- Home Assistant **2024.8** or newer
- The **Sonos** and/or **Music Assistant** integration

## License

MIT
