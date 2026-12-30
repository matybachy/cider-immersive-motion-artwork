> **This modified version was made entirely by AI.**

# Lyric Sources (modified version)

This is my locally modified version of [Lyric Sources](https://github.com/Dazaike/cider-lyric-sources) by Dazaike, adjusted to work with Immersive Self-Uploaded Artwork v5.6.0 and Desktop Lyrics. The original plugin provides lyrics from lrc.red, BiniLyrics, LRCLIB, KuGou, Genius and more through Cider's Community lyrics provider; credit for the original work belongs to its author.

Version: 0.1.2+local.561

## Changes in this modified version

I changed this because the stock version kept making choices I did not want. It picks lyrics by synchronization quality now, prefers Apple Music when both sides are equally good, and switches to Community word-by-word when Apple Music only has line-by-line. Manual provider selection still works and falls back properly.

Failed searches retry instead of being cached as "nothing found" forever. That was the most annoying bug, honestly. Caching and TTML validation are stricter, slow providers time out instead of hanging, and the whole thing talks directly to Immersive Self-Uploaded Artwork v5.6.0 and Desktop Lyrics, including the original TTML data.

## Installation

Copy this folder into Cider's plugins directory as `daz-public-sources-lr` (containing `plugin.js`, `timing.js` and `plugin.yml`) and restart Cider.
