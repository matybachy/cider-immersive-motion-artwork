# Lyric Sources (modified version)

This is my locally modified version of [Lyric Sources](https://github.com/Dazaike/cider-lyric-sources) by Dazaike, adjusted to work with Immersive Self-Uploaded Artwork v5.6.0 and Desktop Lyrics. The original plugin provides lyrics from lrc.red, BiniLyrics, LRCLIB, KuGou, Genius and more through Cider's Community lyrics provider; credit for the original work belongs to its author.

Version: 0.1.2+local.561

## Changes in this modified version

### Improvements
- Smart lyrics selection based on synchronization quality.
- Apple Music prioritized when both providers offer identical timing quality.
- Automatic switching to Community Word-by-Word lyrics when Apple Music only provides Line-by-Line timing.
- Improved manual provider selection and fallback behavior.
- Automatic retries for unsuccessful searches.
- Improved caching, TTML validation and provider response handling.
- Integration with Immersive Self-Uploaded Artwork v5.6.0 and Desktop Lyrics.

### Bug fixes
- Incorrect Apple Music provider overrides.
- False "Nothing found" results.
- Synchronization recovery after track changes.
- Unsuccessful searches are no longer cached long-term.

## Installation

Copy this folder into Cider's plugins directory as `daz-public-sources-lr` (containing `plugin.js`, `timing.js` and `plugin.yml`) and restart Cider.
