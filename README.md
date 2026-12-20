# Immersive Motion Artwork for Cider

**Version 5.5.1** · A Cider plugin that brings animated album artwork everywhere Cider shows a cover — and fixes the small things around it.

Cider is an Apple Music client. Apple Music has official animated ("motion") artwork for some albums, and Cider lets you upload your own artwork for albums in your library. This plugin ties those two sources together: your own animated artwork wins, official Apple Music motion artwork is the fallback, and a static cover is the last resort. The result is a library that moves — in Immersive View, in the MiniPlayer, in album grids and in the background — without giving up native playback controls or lyrics.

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
- **Smart lyrics provider selection** — prefers genuine word-by-word synchronized lyrics, then Apple Music lyrics, then other synchronized lyrics, and keeps lower-quality late results from replacing better ones. The native lyrics provider menu trigger is fixed.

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

The plugin started as MP4 artwork in Immersive View (1.x), learned to detect self-uploaded animated artwork for any artist (2.x), spread animation across the interface and backgrounds (3.x), integrated Apple Music motion artwork, MiniPlayer support and bulk library scanning (4.x), and became a unified enhancement plugin by merging four previously separate plugins — Immersive Self-Uploaded Artwork, Custom EDM, Meteora Artwork Fix and Viewport Context Menus (5.x). Version 5.5.0 deliberately removed features again — sound analysis, batch analysis and other complexity — to keep the plugin focused on artwork, lyrics and interface fixes. The full, version-by-version history is in [CHANGELOG.md](CHANGELOG.md).

## Installation

1. Download this repository (or clone it).
2. Install it as a Cider plugin: the plugin consists of `plugin.js` and `plugin.yml` (`identifier: local.immersive-motion-artwork`, PluginKit version 4).
3. Restart Cider and configure the plugin in its settings.

## Honest status

This is a personal plugin, developed against one library and one Cider installation. Some parts are intentionally specific (for example the Meteora fix and LPU artwork recovery), a few cleanup items from the 5.5.x simplification are known to be incomplete, and the smart lyrics provider selection was only partially installed because the installed Lyric Sources source differed from the expected patch location. Details and caveats are recorded in the changelog rather than hidden.

## Files

- `plugin.js` — the whole plugin, one file.
- `plugin.yml` — plugin metadata for Cider/PluginKit.
- `CHANGELOG.md` — complete version history from v1.0.0 to v5.5.1.

## Lyric Sources (modified version)

The `lyric-sources/` folder contains my locally modified version of [Lyric Sources](https://github.com/Dazaike/cider-lyric-sources) by Dazaike, integrated with v5.6.0 smart lyrics selection and Desktop Lyrics. See `lyric-sources/README.md` for its changelog and installation.
