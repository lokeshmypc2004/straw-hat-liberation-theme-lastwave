<div align="center">

# 🌞 One Piece — Gear 5 Liberation

### A premium, performance-first music-player theme for **LastWave**

![version](https://img.shields.io/badge/version-7.0.0-9d91ec?style=for-the-badge)
![platform](https://img.shields.io/badge/LastWave-plugin%20API%20v1-e5c991?style=for-the-badge)
![type](https://img.shields.io/badge/type-theme%20%2B%20script-70cdd2?style=for-the-badge)
![deps](https://img.shields.io/badge/dependencies-none-78c9ad?style=for-the-badge)
![size](https://img.shields.io/badge/size-~400%20KB-8796d8?style=for-the-badge)

Obsidian glass · mineral light · champagne gold · sea-glass cyan.
A floating **Liberation Deck** (Island · Compact · Standard · **Card** · Cinema) with a waveform seek bar, A–B loop and Up-next pill,
**Artwork Ambience**, a floating dock and pill navigation, an embedded **typography system**, ten skins,
and a 17-tab **Straw Hat Studio** with My Looks, Automation, Insights, rebindable shortcuts and diagnostics —
all on an engine built so it stays smooth.

[Features](#-features) · [Install](#-install) · [Quality tiers](#-performance--quality-tiers) · [Shortcuts](#-keyboard-shortcuts) · [Settings](#-settings-reference) · [Architecture](#-architecture) · [Changelog](#-changelog)

</div>

---

## Table of contents

1. [Overview](#-overview)
2. [Features](#-features)
   - [Look & atmosphere](#look--atmosphere)
   - [Typography](#typography)
   - [Interface & atmosphere](#interface--atmosphere)
   - [Automation, Insights & My Looks](#automation-insights--my-looks)
   - [Accessibility & diagnostics](#accessibility--diagnostics)
   - [Liberation Deck](#liberation-deck)
   - [Mini-player integration](#mini-player-integration)
   - [Live waves & Edge Spectrum](#live-waves--edge-spectrum)
   - [Lyrics Cinema](#lyrics-cinema)
   - [Sleep timer, history & session stats](#sleep-timer-history--session-stats)
   - [Straw Hat Studio](#straw-hat-studio)
   - [Restyled native surfaces](#restyled-native-surfaces)
3. [Performance & quality tiers](#-performance--quality-tiers)
4. [Keyboard shortcuts](#-keyboard-shortcuts)
5. [Install](#-install)
6. [Settings reference](#-settings-reference)
7. [Data, storage & privacy](#-data-storage--privacy)
8. [Architecture](#-architecture)
9. [LastWave API surface used](#-lastwave-api-surface-used)
10. [Compatibility & known limitations](#-compatibility--known-limitations)
11. [Development & testing](#-development--testing)
12. [Troubleshooting & FAQ](#-troubleshooting--faq)
13. [Changelog](#-changelog)
14. [Contributing](#-contributing)
15. [License & disclaimer](#-license--disclaimer)

---

## ✨ Overview

**Gear 5 Liberation** restyles LastWave with a dark, layered "Nika" look and adds a set of
music-player features on top of the host app. It ships as a single plugin folder with
**no dependencies, no remote fonts (the fonts are embedded), no remote images and no network access**.

| | |
|---|---|
| **Plugin id** | `one-piece-gear5-liberation` |
| **Current version** | `7.0.0` ("Sun God") |
| **Files** | `manifest.json`, `theme.css` (~85 KB), `theme.js` (~310 KB, of which ~150 KB are the embedded fonts), `FONTS-OFL.txt`, `README.md` |
| **Design goal** | Rich to look at, cheap to run: static paint for big surfaces, a single render loop that only runs while music plays |
| **Art & fonts** | 100 % original CSS/SVG. No official artwork, logos or screenshots. Four open fonts (SIL OFL 1.1) are embedded — see [Typography](#typography) |

---

## 🎛 Features

### Look & atmosphere

- **Nine skins** — Afterglow, Solar Gold, Ocean Haze, Dawn Rose, Moonlit, Jade Haki, Ember Drum, Cloud Nika, and **Custom** (pick your own primary + secondary colour).
- **Sun Cycle** — colours follow your day: Dawn Rose (05–09) → Ocean Haze (09–17) → Solar Gold (17–20) → Afterglow (20–23) → Moonlit (23–05).
- **Eight Scenes** — one tap sets skin, backdrop, wave mode, corner style and material together: *Sunrise Concert, Midnight Studio, Ocean Drift, Drums of Liberation, Cloud Nika, Ink Cinema, Zen Focus, Sun Cycle*. A Scene never replaces your own wallpaper.
- **Five built-in backdrops** — Cloud Sea, Moonlit Sky, Sunrise Horizon, Manga Ink, Minimal. All are tinted by the active skin.
- **Your own wallpaper** — JPG / PNG / WebP up to 12 MB, resized and compressed on-device, stored locally. Drag-and-drop onto the preview works. Visibility slider plus **Softness** (a cross-fade between a sharp and a pre-blurred copy — no live blur filter).
- **Artwork-reactive accent** — a hue-histogram palette is extracted from the current cover with enforced contrast, so accents stay readable. Falls back to the track's own `accentColor`.
- **Artwork bloom** — a soft accent glow derived from the cover (pure gradients, no image blur).
- **Corner styles** — Sharp / Soft / Round, applied across cards, buttons and panels.
- **Optional slow drift** — barely-there motion on the backdrop (Rich tier only; disabled for reduced-motion).
- Themed scrollbars, selection colour and focus rings.

### Typography

A real type system, not just system fonts. Four open-licence variable fonts are **embedded in the theme** (Latin subsets, ~112 KB binary) and registered with the browser's `FontFace` API from binary data — so there are **no downloads, no network requests and no `font-src` CSP dependency**. Only the fonts of the *selected* pairing are decoded.

| Pairing | Display / headlines | UI text | Character |
|---|---|---|---|
| **Nika** *(default)* | Outfit | Inter | Geometric, modern, premium |
| **Editorial** | Playfair Display | Inter | High-contrast serif, magazine feel |
| **Tech** | Space Grotesk | Inter | Sharp grotesque, studio-console look |
| **System** | Your OS display font | Your OS UI font | Lightest option, zero embedded fonts |

- Applies to the Deck, Straw Hat Studio, native `h1`–`h3` headings, and the player dock. Times and counters use **tabular numerals** so they never jitter.
- Every stack ends in the system UI font, so glyphs a subset lacks (for example **Tamil, CJK, Arabic**) fall back cleanly to your system font.
- Studio → **Typography** shows a live specimen for each pairing.

### Interface & atmosphere

Redesigned in v7 with the host's own Now Playing / Home screens as a visual reference (floating glass dock, pill navigation, big rounded cards, cool lavender accent, blurred-cover backdrop).

- **Artwork Ambience** — a new backdrop source. The whole app sits on a soft, colour-matched wash of the *current cover*, cross-fading between tracks. It uses a tiny pre-scaled copy of the artwork that the browser smooths when upscaling, so there is **no blur filter** and almost no cost. Strength slider included.
- **Floating dock** — the native player bar gets a rounded glass look with a gradient ring and a soft shadow (or *Flush*, a slim top hairline). In **Rich** quality it becomes translucent glass.
- **Pill navigation** — Glass, Solid or Outline styling with a clear active-item ring.
- **Density** — Compact / Comfortable / Spacious track rows.
- **Card style** — Solid, Glass or Outline panels. **Corner style** — Sharp / Soft / Round.
- **Periwinkle** skin (cool lavender + warm peach) and the **Periwinkle Glass** Scene that combines it with Artwork Ambience, round corners and glass cards. Nine Scenes in total.
- The **Edge Spectrum** now measures the real dock and hugs its top edge, so it sits correctly on a floating, margin-inset dock.

### Liberation Deck

A draggable, resizable floating **Console** that works on top of any screen. Redesigned in v6 around a large gradient display title, a chip row (*Now playing · codec · **Hi-Res***), a **Wave Scrubber** seek bar, a full-width live-wave strip, and a pill-shaped control bar.

| Layout | Size | What you get |
|---|---|---|
| **Island** | 460 × 80 | A slim pill: artwork, title/artist, previous / play / next, layout & hide buttons, progress hairline (click or drag to seek) |
| **Compact** | 460 × 360 | Small artwork, title, scrubber and full transport |
| **Standard** | 580 × 430 | Artwork, marquee title, chip row, Wave Scrubber, live-wave strip, transport pill, extras, volume |
| **Card** | 400 × 660 | Portrait layout modelled on the host's Now Playing panel: big artwork, title, scrubber, transport, volume and an **Up-next pill** |
| **Cinema** | 780 × 520 | Large artwork, bigger title and waveform |

**Premium controls (new in v6)**
- **Wave Scrubber** — the seek bar *is* a waveform. Bars are textured from the track, and as the song plays the **real spectrum energy** at each moment is recorded and painted in, so a track you've heard once shows its own shape. Native keyboard and pointer seeking are preserved by a transparent range input on top, and a hover tooltip shows the time under the cursor. Switchable (classic line) in Studio → Deck.
- **A–B loop** — press once to set the start, again to set the end, a third time to clear. Playback jumps back to A when it reaches B. The loop region is highlighted on the scrubber and resets on track change.
- **Hi-Res badge** — a gold chip appears for tracks above 16-bit or above 48 kHz.
- **Copy “Title — Artist”** to the clipboard in one click.
- Gradient display-font title, chip row, and a transport **pill** with an accent play button.
- **Up-next pill** (Card layout) — shows the next queued track; click to play it.

**Controls & polish**
- Shuffle · previous · play/pause · next · repeat (with a repeat-one badge) · like.
- **Seek** with a hover time-preview tooltip and live label while dragging.
- **Mute** button (restores your previous volume) and **mouse-wheel volume**.
- Click the duration to switch between **total** and **remaining** time.
- **Marquee** for long titles; animated equaliser; buffering pulse.
- **Framed or Vinyl artwork** (the vinyl spins while playing).
- **Artwork backdrop** — a tiny pre-scaled copy of the cover behind the glass (cheap, no blur filter).
- **Beat glow** — bass energy lights the artwork glow. The value is scoped to the Deck element only.
- **Queue & History drawer** — *Up next* (click to play) and the tracks you've played this session.
- **Drag by the header** (or anywhere on the Island). Dragging uses transforms and **soft-snaps to screen edges**. Resize from the bottom-right corner; position and size are remembered per layout.
- Header buttons are grouped and divided for clarity (icons share one 1.8 stroke): *Queue · Lyrics · Mini-player │ Sleep · Layout │ Studio · Hide*.

### Premium player dock

The native player bar is restyled (style only, behaviour untouched): a solid surface with a **gradient accent hairline**, display-font titles, **tabular numerals**, softly rounded transport buttons with hover/press feedback, an **accent-gradient play button**, and accent-coloured range controls. The Edge Spectrum draws on top of it.

### Mini-player integration

- A dedicated **Mini-player button in the playbar** (next to the Deck button) opens LastWave's native mini-player.
- **Launching the mini-player closes the Liberation Deck immediately**, from every entry point: the Deck header button, the playbar button, Straw Hat Studio, and <kbd>Alt</kbd>+<kbd>N</kbd>. The closed state is saved straight away.
- The Deck never appears inside a mini-player window: if a mini-player is present in the current window, an open Deck is closed and a stale "Deck visible" flag is cleared.
- **Five finishes** for the native mini-player: Studio, Vinyl (spinning art), Capsule, Compact, Ambient.
- Optional hiding of the lyric line, and automatic clean-up of a duplicated seek row or an empty "♪" lyric strip. Native controls and window behaviour are never replaced.

### Live waves & Edge Spectrum

Six modes, all driven by LastWave's real **48-band** spectrum:

| Mode | Look |
|---|---|
| **Flow Wave** | Smoothed curve with a translucent mirror |
| **Aurora** | Three layered ribbons |
| **Spectrum** | Bars with peak caps |
| **Mirror** | Symmetric centred bars |
| **Orbit Ring** | Bars radiating around an elliptical ring |
| **Dual Wave** | Two opposing lines |

- **Edge Spectrum** — a thin live spectrum line above the player bar.
- Sensitivity slider (50–180 %), frame-rate cap (15 / 20 / 30 / 60), and **Adaptive quality**.
- A paused player shows a calm static frame and consumes **no** animation time.

### Lyrics Cinema

Cinematic styling for LastWave's **native** synchronized lyrics (timing and lyric data stay owned by LastWave): spotlighted active line with glow, dimmed neighbours, richer stage background, and an optional **lyric size** slider (80–140 %, best effort via CSS `zoom`). Open it from the Deck, the track menu, Studio or <kbd>Alt</kbd>+<kbd>L</kbd>. **New in v7:** choose the **lyric font** (Native, Clean sans, Display, Serif — with Devanagari/Tamil/Bengali-aware fallbacks) and **alignment** (left or centred).

### Sleep timer, history & session stats

- **Sleep timer** — Off · 15 · 30 · 60 · 90 minutes. The last 15 seconds **fade the volume out**, playback pauses, and your previous volume is restored. Countdown chip in the Deck and Studio. Cycle with <kbd>Alt</kbd>+<kbd>Z</kbd>.
- **History** — last 12 tracks played this session (in the Deck drawer).
- **Session stats** — listening time and tracks played (Studio → Overview).

### Automation, Insights & My Looks

- **My Looks** — save your current colours, typography, backdrop preset, Deck and wave settings as a *named Look* (up to 12) and switch in one tap. Wallpaper images are not part of a Look.
- **Scene schedule** — pick a Scene for *Morning (05–12), Afternoon (12–17), Evening (17–22), Night (22–05)*; the matching Scene is applied when a period begins.
- **Hearing safety** — a hard **maximum volume** and optional **quiet hours** with a lower ceiling (checked about once a second).
- **Stop after this track**, **Auto-open the Deck** when playback starts, and an optional **“Now playing” toast**.
- **Listening Insights** — today / last 7 days / all-time listening time, tracks played, a 7-day chart, **top artists** and **most-played tracks**. Stored only on your device (per-day totals and counts — never lyrics, files or timestamps of individual plays); one click to clear.
- **Rebindable shortcuts** — click any action in Studio → Shortcuts and press the new key; duplicates and invalid keys are refused.

### Accessibility & diagnostics

- **High contrast**, **always-reduced motion** (independent of the OS setting) and **Reduce transparency** (turns every blur off).
- **Health** tab — shows which LastWave APIs and host elements were detected and the current environment, with a **Copy diagnostics report** button for bug reports.

### Straw Hat Studio

A tabbed control centre registered at `/app/straw-hat-studio` (legacy route `/app/gear5-studio` still works) and in the sidebar.

| Group | Tab | Contents |
|---|---|---|
| — | **Overview** | Hero, session stats, sleep timer + *stop after this track*, quick switches |
| Appearance | **Scenes** | Nine one-tap Scenes |
| | **My Looks** | Save / apply / delete named Looks |
| | **Colour** | Ten skins, custom colour pickers, Sun Cycle, ambient lighting |
| | **Typography** | Four embedded type pairings with live specimens, font credits |
| | **Interface** | Density, navigation style, dock style, card style, corner style |
| | **Backdrop** | Presets, **Artwork ambience**, wallpaper import/drag-drop, visibility & softness, drift, bloom, texture |
| Player | **Waves** | Live preview canvas, six modes, sensitivity, Edge Spectrum, beat glow |
| | **Deck** | Five layouts, framed/vinyl art, Wave Scrubber, artwork backdrop, drawer, remaining time, reset layout |
| | **Lyrics & Mini** | Lyrics Cinema, size, **font**, **alignment**, five mini-player finishes |
| Smart | **Automation** | Scene schedule, hearing safety, quiet hours, auto-Deck, now-playing toast |
| | **Insights** | Listening time, 7-day chart, top artists and tracks |
| | **Shortcuts** | Rebind every shortcut |
| System | **Performance** | Quality tiers, FPS cap, Adaptive quality, glass blur, live meter |
| | **Accessibility** | Contrast, motion, reduce transparency |
| | **Health** | API / host-element checks, diagnostics report |
| | **Backup** | Export / import / reset settings |

### Restyled native surfaces

The theme restyles these LastWave `data-lw` hooks without replacing their behaviour:

`app-shell` · `title-bar` · `title-search` · `sidebar` · `sidebar-item` · `main-stage` · `hero-header` · `shelf` · `artwork` · `track-table` · `track-row` · `now-playing` · `ambient-stage` · `glass-stage` · `lyrics-view` · `lyrics-line` · `queue-panel` · `stats-card` · `stats-tile` · `plugin-store-card` · `context-menu` · `command-palette` · `player-bar` · `immersive-player-dock` · `player-controls` · `player-seekbar` · `mini-player` · `mini-player-lyrics`

**Icons:** a consistent 24 px icon set (one 1.8 stroke width; the settings gear is a mathematically symmetric 8-tooth gear centred at 12,12) is registered through the icon-pack API.

---

## ⚡ Performance & quality tiers

The theme is designed around one rule: **big surfaces are static paint; motion is rare, small and compositor-friendly.**

| | **Lite** | **Balanced** *(default)* | **Rich** |
|---|:---:|:---:|:---:|
| Flat solid surfaces | ✅ | ✅ | ✅ |
| Blur on Deck / menus / mini-player | ❌ | ✅ | ✅ |
| Blur on queue panel | ❌ | ❌ | ✅ |
| Artwork bloom | ❌ | ✅ | ✅ |
| Edge Spectrum | ❌ | ✅ | ✅ |
| Beat glow | ❌ | ✅ | ✅ |
| Slow drift | ❌ | ❌ | ✅ |
| Wave frame-rate cap | 20 fps | 30 fps | 60 fps |

LastWave's own **Performance Mode** and the OS **reduced-motion** preference always force Lite behaviour.

**What keeps it fast**

- **One render loop** for every canvas (Deck, Edge Spectrum, Studio preview). It runs **only while audio plays**; otherwise a single static frame is painted.
- **Single-path drawing** and cached gradients; canvas DPR capped at 1.5 (1.0 for the Edge Spectrum).
- **No page-wide style invalidation**: animated values (beat, progress) live on the Deck element or on canvases — never on `<html>`.
- **Transform-based dragging** (no layout per pointer move); EQ, marquee, vinyl and drift animate with transforms only.
- **Wallpaper softness** is a cross-fade of two stored images — no `filter: blur` on large layers.
- **Diffed DOM writes** in the Deck, cached CSS-variable writes, debounced storage writes.
- **Mini-player repair** is throttled and ignores the theme's own DOM; it does nothing when no mini-player exists.
- **Adaptive quality** — if frames keep arriving late, the cap steps *down* 60 → 30 → 20 → 15 fps. It never steps back up automatically.

**Measured** in the project's mock-host benchmark (identical simulated playback, v4 → v5; v5.1 → v6 added a Wave Scrubber, new chips and fonts with no regression: canvas calls while playing ≈ 5,070/s → 4,650/s, still 0 when paused, still 0 `<html>` writes): canvas calls while playing ≈ 6,300/s → 4,600/s (while also drawing the Edge Spectrum); while paused ≈ 5,900/s → **0**; writes to `<html>` style 27/s → **0**. These are call counts in a simulated environment, not GPU frame times.

---

## ⌨ Keyboard shortcuts

Shortcuts use <kbd>Alt</kbd> and are ignored while you type in text fields. **Every shortcut can be rebound** in Studio → Shortcuts; these are the defaults.

| Shortcut | Action |
|---|---|
| <kbd>Alt</kbd>+<kbd>G</kbd> | Open / close the Liberation Deck |
| <kbd>Alt</kbd>+<kbd>N</kbd> | Open the mini-player (closes the Deck) |
| <kbd>Alt</kbd>+<kbd>L</kbd> | Open synchronized lyrics |
| <kbd>Alt</kbd>+<kbd>S</kbd> | Open Straw Hat Studio |
| <kbd>Alt</kbd>+<kbd>Q</kbd> | Toggle the Deck drawer |
| <kbd>Alt</kbd>+<kbd>B</kbd> | Cycle Deck layout |
| <kbd>Alt</kbd>+<kbd>V</kbd> | Cycle wave mode |
| <kbd>Alt</kbd>+<kbd>←</kbd> / <kbd>→</kbd> | Previous / next track |
| <kbd>Alt</kbd>+<kbd>↑</kbd> / <kbd>↓</kbd> | Volume up / down (5 %) |
| <kbd>Alt</kbd>+<kbd>M</kbd> | Mute / unmute |
| <kbd>Alt</kbd>+<kbd>Z</kbd> | Cycle the sleep timer |
| <kbd>Alt</kbd>+<kbd>A</kbd> | A–B loop: set start → set end → clear |
| <kbd>Alt</kbd>+<kbd>C</kbd> | Copy “Title — Artist” |
| <kbd>Alt</kbd>+<kbd>X</kbd> | Stop after this track |
| <kbd>Esc</kbd> | Hide a focused Deck |

---

## 📦 Install

1. Download or clone this repository so you have the `one-piece-gear5-liberation/` folder (it must contain `manifest.json`, `theme.css`, `theme.js`).
2. In **LastWave**, open the local plugin / theme install flow and select that folder.
3. Activate **One Piece — Gear 5 Liberation**.
4. Open **Straw Hat Studio** from the sidebar. Use the playbar's Deck button (or <kbd>Alt</kbd>+<kbd>G</kbd>) to launch the Deck, and the playbar's mini-player button (or <kbd>Alt</kbd>+<kbd>N</kbd>) for the mini-player.

Before publishing your own fork, set `author.name` in `manifest.json`.

**Upgrading** from v3 / v4 is automatic: settings and wallpaper are migrated on first run (the old *Bar* layout becomes *Island*, and heavy v4 defaults such as drift are switched off).

---

## 🧰 Settings reference

All settings are edited in Straw Hat Studio and saved under the key `gear5_state_v5`. Values are validated on load; unknown or out-of-range values fall back to the defaults.

| Key | Type / range | Default | Description |
|---|---|---|---|
| `skin` | `liberation` `sun-god` `storm-cloud` `dawn` `nightfall` `haki-bloom` `ember-drum` `cloud-nika` `custom` | `liberation` | Colour skin |
| `autoSkin` | boolean | `false` | Sun Cycle |
| `customPrimary` / `customSecondary` | `#rrggbb` | `#9d91ec` / `#e5c991` | Colours for the `custom` skin |
| `radius` | `sharp` `soft` `round` | `soft` | Corner style |
| `typeface` | `nika` `editorial` `tech` `system` | `nika` | Typography pairing |
| `scrubber` | boolean | `true` | Wave Scrubber seek bar (off = classic line) |
| `quality` | `lite` `balanced` `rich` | `balanced` | Quality tier |
| `adaptive` | boolean | `true` | Adaptive frame-rate protection |
| `vizFps` | `15` `20` `30` `60` | `30` | Visualizer frame-rate cap |
| `visualizer` | `wave` `aurora` `bars` `mirror` `radial` `dual` | `wave` | Wave mode |
| `visualizerEnabled` | boolean | `true` | Show the wave inside the Deck |
| `waveSensitivity` | 50–180 | `100` | Wave gain (%) |
| `edgeSpectrum` | boolean | `true` | Thin spectrum above the player bar |
| `dynamicAccent` | boolean | `true` | Accent from album artwork |
| `artBloom` | boolean | `true` | Artwork bloom |
| `beatGlow` | boolean | `true` | Bass-driven Deck glow |
| `glow` | boolean | `true` | Ambient edge lighting |
| `drift` | boolean | `false` | Slow drift (Rich only) |
| `glassBlur` | 0–30 | `22` | Blur radius for Deck / menus / mini-player (px) |
| `atmosphere` | 0–100 | `68` | Grain / texture strength (%) |
| `backgroundSource` | `preset` `custom` | `preset` | Built-in backdrop or your wallpaper |
| `backgroundPreset` | `cloud-sea` `moonlit` `sunrise` `manga-ink` `none` | `cloud-sea` | Built-in backdrop |
| `backgroundOpacity` | 0–100 | `42` | Wallpaper visibility (%) |
| `backgroundBlur` | 0–18 | `0` | Wallpaper softness (cross-fade amount) |
| `deckVisible` | boolean | `false` | Deck open |
| `deckMode` | `island` `compact` `standard` `cinema` | `standard` | Deck layout |
| `deckArt` | `square` `vinyl` | `square` | Framed or vinyl artwork |
| `deckBackdrop` | boolean | `true` | Artwork backdrop in the Deck |
| `showQueue` | boolean | `false` | Drawer open |
| `showRemaining` | boolean | `false` | Remaining time instead of total |
| `deck` | `{x, y, width, height}` | `null, null, 580, 430` | Position and size (clamped per layout) |
| `miniLook` | `studio` `vinyl` `capsule` `compact` `ambient` | `studio` | Mini-player finish |
| `miniLyrics` | boolean | `true` | Show the mini-player lyric line |
| `lyricsCinema` | boolean | `true` | Lyrics Cinema styling |
| `lyricsScale` | 80–140 | `100` | Lyric size (%) |
| `lastVolume` | 0.05–1 | `0.7` | Volume restored by Mute |
| `backgroundSource` | `preset` `custom` `artwork` | `preset` | Backdrop source (v7 adds `artwork`) |
| `ambientStrength` | 0–100 | `55` | Artwork ambience strength (%) |
| `density` | `compact` `comfortable` `spacious` | `comfortable` | Track-row density |
| `navStyle` | `glass` `solid` `outline` | `glass` | Pill-navigation style |
| `dockStyle` | `floating` `flush` | `floating` | Player-dock style |
| `cardStyle` | `solid` `glass` `outline` | `solid` | Panel style |
| `lyricsFont` | `native` `sans` `display` `serif` | `native` | Lyric font |
| `lyricsAlign` | `left` `center` | `left` | Lyric alignment |
| `contrast` | `standard` `high` | `standard` | Contrast |
| `motion` | `system` `reduced` | `system` | Motion preference override |
| `solid` | boolean | `false` | Reduce transparency (no blur anywhere) |
| `volumeCap` | 50–100 | `100` | Maximum volume (%) |
| `quietHours` / `quietFrom` / `quietTo` / `quietCap` | bool / 0–23 / 0–23 / 10–100 | `false` / `22` / `7` / `40` | Quiet-hours ceiling |
| `schedule` + `schedMorning` `schedAfternoon` `schedEvening` `schedNight` | bool + Scene ids | `false` + empty | Scene schedule |
| `autoDeck` | boolean | `false` | Open the Deck when playback starts |
| `trackToast` | boolean | `false` | “Now playing” toast |
| `keys` | `{ actionId: key }` | `{}` | Shortcut overrides |

**Backup:** *Studio → Backup → Export & copy* produces a JSON block (`{ "app": "gear5-liberation", "version": "…", "settings": { … } }`). Paste it back and choose *Import settings*. Your wallpaper image is **not** included in exports.

---

## 🔒 Data, storage & privacy

- Everything stays **on your device** in LastWave's per-plugin storage. Nothing is uploaded and the theme makes no network requests.
- Storage keys: `gear5_state_v5` (settings), `gear5_bg_v5` (wallpaper, JPEG data URL ≤ ~520 k characters), `gear5_bgs_v5` (tiny soft copy for the softness cross-fade), `gear5_insights_v1` (listening insights) and `gear5_looks_v1` (saved Looks). Legacy keys `gear5_state_v4`, `gear5_state_v3` and `gear5_bg_v4` are read once for migration.
- Album artwork is only read to extract a palette and a 24 × 24 backdrop; cross-origin artwork that cannot be read simply falls back to the track's `accentColor`.
- No fonts or images are loaded from the internet: the four fonts are embedded in `theme.js` and registered from binary data. Session-only data (A–B points, the Scrubber's recorded energy, history, sleep timer) is kept in memory and not persisted.

---

## 🏗 Architecture

```
one-piece-gear5-liberation/
├─ manifest.json   # id, version, variants (swatches for host theme switcher), tags
├─ theme.css       # design tokens, type pairings, 9 skins, 5 backdrops, native-surface restyle,
│                  # premium player dock, Deck / Island, mini-player, Studio, quality gates, responsive
├─ theme.js        # runs as a function body inside LastWave; returns a cleanup fn
│                  # (includes the embedded fonts as base64 + a lazy FontFace loader)
└─ FONTS-OFL.txt   # SIL Open Font License notices for the embedded fonts
```

**`theme.js` is organised in four layers**

| Layer | Responsibility |
|---|---|
| **State** | Constants, sanitised settings, debounced persistence, migration, wallpaper pipeline, quality tiers, scenes, artwork analysis, **embedded fonts + loader**, sleep timer, session/history |
| **Deck** | DOM build, geometry, drag/resize/snap, seek/volume wiring, diffed rendering, **Wave Scrubber, A–B loop**, queue/history drawer |
| **Engine** | Mini-player repair, canvas registry, **single render loop**, adaptive quality, six wave renderers, Edge Spectrum |
| **Studio & wiring** | Tabbed Studio, backup, event subscriptions, hotkeys, extension-point registration, full teardown |

**Render pipeline**

```
onSpectrum(bins) ──► g5Bins (just stores the array)
playState / trackChange ──► g5RequestLoop()
                                │ playing?  ── no ─► paint ONE static frame, stop
                                ▼ yes
                         rAF tick (capped to vizFps / adaptive cap)
                                ├─► Deck canvas   ┐
                                ├─► Edge canvas   ├─ single path, cached gradient
                                ├─► Studio canvas ┘
                                ├─► beat → --g5-beat on the Deck element only
                                └─► every 250 ms: diffed Deck DOM update
```

**CSS design system** — tokens (`--g5-*`, plus the host's `--lw-*` mapped onto them), `data-gear5-*` attributes on `<html>` switch skin, quality, corner style, backdrop and feature flags, so a setting change is one attribute write.

---

## 🔌 LastWave API surface used

Only documented plugin API v1 is used; everything is optional-chained so a missing method degrades gracefully.

- **`LastWave.player`** — `getCurrentTrack`, `isPlaying`, `isBuffering`, `getPosition`, `getDuration`, `getVolume`, `setVolume`, `getShuffle`, `getRepeat`, `togglePlay`, `previous`, `next`, `toggleShuffle`, `cycleRepeat`, `seek`, `getQueue`, `playAt`, `onSpectrum`
- **`LastWave.library`** — `toggleLike(trackId)`, `isLiked`
- **`LastWave.events.on`** — `trackChange`, `playState`, `progress`, `queueUpdate`
- **`LastWave.nav.navigate`**, **`LastWave.window.toggleMiniPlayer`**
- **`LastWave.ui`** — `showToast`, `registerIconPack`, `registerCustomApp`, `registerSidebarItem`, `registerPlayerBarControl` (Deck, Mini-player and Studio buttons), `registerTrackMenuItem` (Open Liberation Deck, Open Lyrics Cinema)
- **`LastWave.storage(pluginId)`** — `get` / `set`
- **`LastWave.theme`** — `getVariant`, `onVariantChange`

---

## ✅ Compatibility & known limitations

- Targets **LastWave plugin API v1** in a Chromium-based WebView. Embedded fonts use the `FontFace` API; if it is unavailable the theme falls back to system fonts automatically. Uses modern CSS (`color-mix()`, `:is()`, custom properties) and the Canvas 2D API.
- **Not verified inside a real LastWave build** at the time of writing: native mini-player geometry, how the host WebView handles `color-mix` / `zoom`, and real-GPU frame times. The automated suite runs against a mock host.
- **Lyric size** uses CSS `zoom` and is best-effort; it may not affect every lyric layout.
- The **mini-player repair** relies on DOM heuristics for duplicate seek rows and empty lyric strips; if a host update changes that markup the cosmetic clean-up simply does nothing.
- The Deck cannot be restored automatically after the mini-player closes (by design: launching the mini-player closes it).
- The v7 navigation/dock/card styling was written from the host's documented `data-lw` hooks and **screenshots of the host UI**, not from its source. If a hook is not present on your build the related style simply has no effect (see Studio → Health).
- The host's navigation is a pill; the theme's sidebar entry may not appear there, so Straw Hat Studio is also reachable from a **playbar button**, the Deck, and <kbd>Alt</kbd>+<kbd>S</kbd>.
- Artwork Ambience needs readable artwork (cross-origin images that cannot be sampled show no ambience).
- Adaptive quality only steps the frame rate *down*; choose a higher cap in Studio → Performance to reset it.

---

## 🧪 Development & testing

There is no build step — edit `theme.css` / `theme.js` and reload the theme.

Quick checks (Node 18+):

```bash
node --check theme.js                                  # syntax
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"   # manifest
```

The project's test suite (kept outside the plugin folder) runs `theme.js` as a function body against a mock `LastWave` host in **jsdom** and checks 140+ behaviours, including: font registration and teardown, Wave Scrubber, A–B loop, copy-track, Hi-Res chip, loop discipline (idle while paused), no per-frame `<html>` writes, Deck layouts, drag-by-transform, sleep timer + fade, history, tabbed Studio, quality tiers, scenes, custom colours, backup/restore, hotkeys, icon consistency, the mini-player launch/close behaviour, the init guard, v3/v4 migration, and full teardown. A companion benchmark compares canvas calls, style reads and `<html>` writes per second between versions.

Tips: the script must remain a **function body** (no `import`/`export`) and must **return its cleanup function**.

---

## 🩺 Troubleshooting & FAQ

**It feels slow on my machine.** Studio → Performance → choose **Lite**, or keep Balanced and lower the **FPS cap**. Make sure *Rich* (drift) is not selected. Adaptive quality will also lower the cap by itself and tell you when it does.

**The Deck closed when I opened the mini-player.** That is intentional — the two never coexist. Reopen the Deck with the playbar button or <kbd>Alt</kbd>+<kbd>G</kbd>.

**My wallpaper didn't save.** Very large or complex images may not compress under the storage limit; try a smaller image. The wallpaper is processed locally and saved in LastWave's plugin storage.

**Colours look off after switching track.** Disable *Artwork accent* in Studio → Overview / Colour to keep your skin's colours fixed.

**A Scene replaced my colours but not my wallpaper.** Correct: Scenes never touch a custom wallpaper. Use *Reset background* if you want the built-in atmosphere back.

**How do I move my look to another machine?** Studio → Backup → *Export & copy*, then *Import settings* on the other machine.

**The fonts look unchanged.** Open Studio → Typography and pick *Nika*, *Editorial* or *Tech* (*System* uses your OS font). If the host blocks the `FontFace` API the theme silently falls back to your system font.

**Tamil / CJK text looks different from the Latin text.** Expected: the embedded fonts are Latin subsets, so other scripts use your system font.

**I can't find Straw Hat Studio.** Use the Studio button in the playbar, the gear icon in the Deck header, the track menu, or <kbd>Alt</kbd>+<kbd>S</kbd>.

**The lyrics font looks wrong.** Studio → Lyrics & Mini → *Lyric font*. *Clean sans* and *Serif* include Devanagari/Tamil/Bengali-aware fallbacks; *Native* keeps whatever LastWave uses.

**Artwork Ambience is too strong / too faint.** Studio → Backdrop → *Artwork ambience strength*.

**My volume keeps dropping.** Check Studio → Automation → *Hearing safety* and *Quiet hours*.

**Where are the screenshots?** This repository intentionally contains none of the host app's artwork. Add your own captures under `docs/` and link them here.

---

## 📜 Changelog

### 7.0.0 — "Sun God"
- **Interface** reworked with the host's own UI as a reference: floating glass dock, pill navigation styling, big rounded glass cards, **Periwinkle** skin, **Artwork Ambience** backdrop, density / navigation / dock / card style options.
- **Deck**: new portrait **Card** layout with an **Up-next pill**; the Edge Spectrum now hugs a floating dock.
- **Lyrics**: font (Native / Clean sans / Display / Serif) and alignment controls with Indic-script fallbacks.
- **Straw Hat Studio** grows to **17 tabs in 4 groups**: *My Looks*, *Interface*, *Automation* (scene schedule, hearing safety, quiet hours, stop-after-track, auto-Deck, now-playing toast), *Insights*, *Shortcuts* (rebind everything), *Accessibility* (contrast, forced reduced motion, reduce transparency) and *Health* (diagnostics report).
- **Playbar** gets a Straw Hat Studio button next to the Deck and Mini-player buttons.
- Fixed *Stop after this track* failing when no track change had been seen yet; 141 automated checks; no performance regression versus v6.

### 6.0.0 — "Prestige"
- **New Liberation Deck Console UI**: gradient display-font title, chip row, Hi-Res badge, full-width live-wave strip, transport pill, bigger layouts (Island 460×80, Compact 460×360, Standard 580×430, Cinema 780×520).
- **Typography system**: four embedded open fonts (Outfit, Inter, Playfair Display, Space Grotesk) in four pairings, loaded lazily via `FontFace` from binary data; Studio → Typography with live specimens; tabular numerals; system-font fallback for other scripts.
- **Wave Scrubber** seek bar that records real spectrum energy as you listen; **A–B loop**; **Copy “Title — Artist”**; Hi-Res badge.
- **Premium player dock**: gradient accent hairline, display-font titles, accent play button, tabular numerals.
- New hotkeys <kbd>Alt</kbd>+<kbd>A</kbd> and <kbd>Alt</kbd>+<kbd>C</kbd>; new settings `typeface` and `scrubber`; Deck sizes reset to the new presets on upgrade.
- Added `FONTS-OFL.txt`; 90+ automated checks.

### 5.1.0
- **Fixed** the settings icon: replaced the hand-drawn, off-centre, thin-stroke gear with a symmetric 8-tooth gear centred in its box; **all icons now share one 1.8 stroke width**.
- **Aligned** the Deck header: buttons grouped (*Queue · Lyrics · Mini* │ *Sleep · Layout* │ *Studio · Hide*) with dividers and consistent sizes.
- **Added** a **Mini-player button in the playbar**.
- **Changed** launching the mini-player (Deck button, playbar button, Studio, <kbd>Alt</kbd>+<kbd>N</kbd>) to **close the Liberation Deck immediately**; the Deck is also never created inside a mini-player window.
- **Added** a comprehensive README.

### 5.0.0 — "Nika"
- **Rewrote** the engine and interface for performance: single render loop that runs only while playing, adaptive quality, three quality tiers, no per-frame `<html>` writes, blur only on the Deck/menus/mini-player, wallpaper softness by cross-fade, transform-based dragging.
- **New** Island layout, Queue + History drawer, Sleep timer with fade-out, Edge Spectrum, Custom skin, corner styles, session stats, tabbed Straw Hat Studio with a live performance meter, extra hotkeys.
- **Migration** from v3/v4 settings and wallpaper.

### 4.0.0 — "Rich Edition"
- Scenes, eight skins, Sun Cycle, artwork bloom, beat glow, Liberation Deck 2 (four layouts, vinyl, marquee, seek preview, mute, remaining time), six wave modes, Studio backup/restore.

### 3.0.0
- Initial public build: Gear 5 skins, Liberation Deck, Lyrics Cinema, mini-player looks, Straw Hat Studio.

---

## 🤝 Contributing

Issues and pull requests are welcome. Please:

1. Keep the **no-dependency, no-network** rule.
2. Keep big surfaces static. New always-on `backdrop-filter`, full-screen blur or per-frame work on `<html>` will be rejected; gate effects behind the quality tiers.
3. Use the shared icon style (24 px viewBox, `stroke-width="1.8"`, round caps/joins).
4. Run the syntax / manifest checks and, if you add behaviour, extend the mock-host suite.
5. Never use official *One Piece* artwork or logos.

---

## ⚖ License & disclaimer

**License:** choose a license for your repository and add a `LICENSE` file (for example MIT) — none is bundled with this plugin by default.

**Fonts:** Outfit, Inter, Playfair Display and Space Grotesk are © their respective authors and licensed under the **SIL Open Font License 1.1** (full notices in `FONTS-OFL.txt`). They are embedded as Latin subsets with their internal family names changed (*G5 Outfit, G5 Inter, G5 Playfair, G5 Grotesk*), as the OFL requires for modified versions. If you redistribute the theme, keep `FONTS-OFL.txt` with it.

**Disclaimer:** *Gear 5 Liberation* is an unofficial, fan-made tribute theme. It is **not affiliated with, endorsed by, or sponsored by** Eiichiro Oda, Shueisha, Toei Animation, or the owners of the *One Piece* franchise. *One Piece* and related names are trademarks of their respective owners. All visuals in this project are original CSS/SVG creations; no copyrighted artwork, logos or screenshots are included.

<div align="center">

*Made for people who like their music playing as loud as their joy.* 🥁

</div>
