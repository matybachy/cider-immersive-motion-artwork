> **This project was made entirely by AI.**

# Immersive Motion Artwork for Cider

**Version 5.6.13.1** · [Download v5.6.13.1](https://github.com/matybachy/cider-immersive-motion-artwork/releases/download/v5.6.13.1/immersive-motion-artwork-v5.6.13.1.zip) · [All releases](https://github.com/matybachy/cider-immersive-motion-artwork/releases)

 A Cider plugin that brings animated album artwork everywhere Cider shows a cover — and fixes the small things around it.

Cider is an Apple Music client. Apple Music has official animated ("motion") artwork for some albums, and Cider lets you upload your own artwork for albums in your library. This plugin ties those two sources together: your own animated artwork wins, official Apple Music motion artwork is the fallback, and a static cover is the last resort. The result is a library that moves — in Immersive View, in the MiniPlayer, in album grids and in the background — without giving up native playback controls or lyrics.

## Screenshots

### Settings

![Settings overview](screenshots/settings-overview.png)

| Artwork | Lyrics |
| --- | --- |
| ![Artwork settings](screenshots/settings-artwork.png) | ![Lyrics source priority and countdown](screenshots/settings-lyrics.png) |

| Desktop & Immersive Lyrics | Library fixes |
| --- | --- |
| ![Desktop Lyrics settings](screenshots/settings-desktop-lyrics.png) | ![Library fixes](screenshots/settings-library.png) |

| Interface | Backup & settings |
| --- | --- |
| ![Interface settings](screenshots/settings-interface.png) | ![Backup and settings](screenshots/settings-backup.png) |

## Artwork priority

1. Local animated artwork (your own uploads)
2. Local static artwork
3. Apple Music animated artwork
4. Default static artwork

## Features

### Animated artwork everywhere
- **Immersive View** — MP4 artwork playback with seamless, muted looping, automatic switching with the playing album, and native controls and lyrics preserved.
- **Immersive Background** — animated backgrounds across the whole interface, integrated with Cider's native `ChromeArtworkBlurMap`, with native background animations and visual filters preserved.
- **MiniPlayer** — local and Apple Music animated artwork in both Square and Compact layouts, with automatic switching, crossfading and a Square MiniPlayer artwork visibility fix.
- **Album View and library grids** — animated album previews with visibility-based detection, queued processing, and support for the album containers Cider actually uses (including `.ri-shelf-item`).
- **Self-uploaded artwork detection** — automatic detection of your own animated uploads, matched to albums by artist, title, release year and catalog/library IDs, with Roman-numeral, demo and LPU-release handling.
- **Persistence and recovery** — discovered artwork is remembered locally; existing LPU artwork uploads can be recovered by SHA-256 matching instead of re-uploading all 18 videos by hand.
- **Bulk library scanning** — the whole library can be scanned in batches, with Apple Music catalog API integration, HLS/MP4 artwork processing, AVC handling and retries for failed requests.

### Lyrics
- **Instrumental countdown** — a configurable countdown during instrumental sections in sing-along view, with accurate timing across seeking, pause/resume and track changes.
- **Custom EDM** — a custom EDM lyrics style.
- **Smart lyrics source selection (v5.6.0)** — automatic selection by synchronization quality: Apple Music Word-by-Word, Lyric Sources Word-by-Word, Apple Music Line-by-Line, Lyric Sources Line-by-Line, remaining community and third-party providers, then static lyrics. Apple Music is preferred when both sources are line-level, manual Community selection is preserved, and decisions are reevaluated on track change.
- **Direct Desktop TTML integration (v5.6.0)** — original TTML is read from the Lyric Sources cache and parsed independently, including word- and syllable-level timestamps, with stale-track protection and fallback to the original desktop renderer.
- **Native progressive instrumental dots (v5.6.0)** — unified across Word-by-Word and Line-by-Line Desktop Lyrics, three synchronized stages based on the real instrumental duration, no artificial looping or duplicate rows.
- **Lyrics source priority settings (v5.6.0)** — automatic switching, Apple Music preference, missing-lyrics retry and Desktop timing toggles, included in settings export/import.

### Interface fixes and polish
- **AAC 256 kbps indicator** — replaces incorrect or generic quality badges when a stream is really High Quality AAC 256 kbps.
- **Ghost Album hiding** — hides invalid/ghost albums from the library, with experimental invalid-album detection.
- **Meteora Artwork Fix** — targeted artwork fix for Linkin Park's *Meteora*.
- **Viewport context menus** — context menus kept inside the viewport.
- **Bold library text** — independent bold-text configuration for library content, separated from other typography changes.
- **Album grid polish** — alignment and centering fixes, including incomplete final rows.

### Settings
- Native plugin settings through PluginKit, organized into categories with search.
- Individual module controls, so each part of the plugin can be turned on or off.
- Settings import/export and backup tools.
- Diagnostics through `window.__SELF_MOTION_ART__`.

## History in one paragraph

The plugin started as MP4 artwork in Immersive View (1.x), learned to detect self-uploaded animated artwork for any artist (2.x), spread animation across the interface and backgrounds (3.x), integrated Apple Music motion artwork, MiniPlayer support and bulk library scanning (4.x), and became a unified enhancement plugin by merging four previously separate plugins — Immersive Self-Uploaded Artwork, Custom EDM, Meteora Artwork Fix and Viewport Context Menus (5.x). Version 5.5.0 deliberately removed features again — sound analysis, batch analysis and other complexity — to keep the plugin focused on artwork, lyrics and interface fixes. Version 5.6.0 overhauled lyrics: smart source selection by synchronization quality, direct Desktop TTML integration and native progressive instrumental dots, together with a locally modified Lyric Sources. Since v5.6.4 those providers live inside the plugin itself, so no second install is needed. The full, version-by-version history is in [CHANGELOG.md](CHANGELOG.md).

## Installation

1. Download this repository (or clone it).
2. Install it as a Cider plugin: the plugin consists of `plugin.js` and `plugin.yml` (`identifier: local.immersive-motion-artwork`, PluginKit version 4).
3. Restart Cider and configure the plugin in its settings.

## Honest status

This is a personal plugin, developed against one library and one Cider installation. Some parts are intentionally specific (for example the Meteora fix and LPU artwork recovery), a few cleanup items from the 5.5.x simplification are known to be incomplete,  Details and caveats are recorded in the changelog rather than hidden.

## Files

- `plugin.js` — the whole plugin, one file.
- `plugin.yml` — plugin metadata for Cider/PluginKit.
- `CHANGELOG.md` — complete version history from v1.0.0 to v5.6.13.1.

## Lyrics in v5.6.0

Version 5.6.0 was a lyrics overhaul built around one idea: always show the best-synchronized lyrics available, on every surface, without manual switching.

### Smart source selection

Sources are ranked by synchronization quality and the best one wins automatically:

1. Apple Music — Word-by-Word
2. Lyric Sources — Word-by-Word
3. Apple Music — Line-by-Line
4. Lyric Sources — Line-by-Line
5. Remaining community and third-party providers
6. Static lyrics, when enabled and available

When Apple Music only offers Line-by-Line and Lyric Sources has genuine Word-by-Word, the plugin switches on its own. When both are line-level, Apple Music stays. Manual Community selection is never overridden, decisions are reevaluated on every track change, outdated stored overrides are corrected, and tracks without native lyrics fall back to external providers. Catalog and Library IDs are matched, so the same track keeps the same decision in both places.

### Desktop Lyrics

Desktop Lyrics no longer depends on what the in-app renderer happened to produce. The plugin reads the original TTML directly from the Lyric Sources cache and parses word- and syllable-level timestamps itself, across multiple TTML timestamp formats. Community Word-by-Word lyrics therefore highlight word by word on the desktop too, while Line-by-Line lyrics keep honest line highlighting instead of artificial word highlighting. Delayed lyrics are detected and refreshed, lyrics from a previous track can never leak into the next one, and the original desktop renderer remains as a fallback.

Instrumental sections use native progressive dots in both synchronization modes: three stages timed to the actual length of the gap, correct after seeking, with no looping or duplicate rows. The instrumental countdown runs alongside them on the native playback clock.

### Settings

A dedicated "Lyrics source priority" section lives under the existing Lyrics settings: automatic source switching, keep Apple Music when both sources are line by line, retry when lyrics are missing, and use Lyric Sources timing on desktop. All four are enabled by default, persist across restarts and are part of settings export/import.

### Reliability

Failed searches are retried automatically and never cached long-term, provider responses are time-bounded and TTML is validated before it is accepted, and stale or overlapping source-switching operations are guarded against. This removes the classic false "Lyrics not found" results and the wrong-provider stickiness after track changes.

Up to v5.6.3 this relied on the locally modified Lyric Sources in the `lyric-sources/` folder. Since v5.6.4 the providers are built into the main plugin.

## Lyric Sources (modified version)

The `lyric-sources/` folder holds my locally modified version of [Lyric Sources](https://github.com/Dazaike/cider-lyric-sources) by Dazaike, which the plugin used up to v5.6.3. It is kept here as source history; since v5.6.4 you do not install it separately.

## A note on how this was made

Full transparency: this plugin was built with a lot of AI help. I decide what it should do, test it in my own Cider every day and fix what annoys me, but a good part of the code was written and rewritten with AI assistance. Take that into account if that matters to you. Bug reports are welcome either way, I read them.
