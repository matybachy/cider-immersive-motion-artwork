# Changelog

## Version 1.x – Initial Release

### v1.0.0
- Initial plugin release.
- Added MP4 artwork playback in Immersive View.
- Automatic artwork switching based on the currently playing album.
- Seamless, muted video looping.
- Preserved native playback controls and lyrics.
- Added fallback artwork rendering.

## Version 2.x – Self-Uploaded Artwork

### v2.0.0
- Completely redesigned the artwork-loading system.
- Removed bundled MP4 files.
- Removed the hardcoded LPU album list.
- Added automatic detection of self-uploaded animated artworks.
- Added detection through .animated.aa-ready and video elements.
- Introduced automatic album-to-artwork matching.
- Added local artwork persistence.
- Added diagnostic tools through window.__SELF_MOTION_ART__.
- Extended compatibility to albums from any artist.

## Version 3.x – Animated Interface

### v3.0.0
- Added animated album previews.
- Extended motion artwork support beyond Immersive View.
- Added animated Immersive backgrounds.
- Introduced visibility-based album card detection.
- Added a maximum of 12 simultaneously animated album previews.

### v3.1.0
- Added application-wide Immersive Background support.
- Integrated with Cider's native ChromeArtworkBlurMap.
- Preserved animated album previews.
- Preserved Immersive View functionality.

### v3.2.0
- Fixed animated backgrounds in the standard Cider interface.
- Fixed background rendering in Immersive View.
- Preserved native background animations and visual filters.

### v3.3.0
- Fixed animated artwork rendering in Album View.
- Added support for .ri-shelf-item album containers.
- Improved album and artist metadata matching.
- Improved handling of album release years.
- Preserved Immersive Background functionality in both interface modes.

### v3.4.0
- Removed the previous limit of 12 animated album previews.
- Improved tolerance when matching album names.
- Improved artwork matching across different album metadata formats.
- Added automatic persistence of discovered animated artworks.

### v3.5.0
- Introduced native plugin settings through PluginKit's SettingsElement.
- Expanded album card detection.
- Improved support for alternative album titles.
- Added improved Roman numeral matching.
- Improved detection of demo and LPU releases.
- Updated Immersive Background handling in both interface modes.
- Added optional importing of the original 18 LPU videos.

### v3.6.0
- Added detection of .animated-artwork-video elements.
- Added support for assets served through /customizations/assets/.
- Improved detection and persistence of paused artwork videos.
- Removed the override of nowPlayingExtended.
- Improved compatibility with Cider's native playback state.
- Immersive Background issues remained partially unresolved.

### v3.7.0
- Introduced SHA-256-based recovery of existing LPU artwork uploads.
- Added the Recover existing LPU uploads function.
- Added support for recovering all 18 original LPU artwork uploads.
- Eliminated the need to manually upload existing artwork files again.
- Preserved original album metadata during artwork recovery.

### v3.8.0
- Added an AAC audio-quality indicator.
- Improved identification of 256 kbps AAC playback.
- Replaced incorrect or generic quality indicators for applicable streams.

### v3.8.1
- Updated the audio-quality tooltip to High Quality (AAC 256kbps).
- Preserved all working LPU artwork animations.
- Preserved Immersive View functionality.
- Preserved plugin settings and album title handling.

### v3.9.0
- Added official Apple Music Motion Art support.
- Added automatic fallback to Apple Music animated artwork when local animated artwork was unavailable.
- Introduced the following artwork priority:
  1. Local animated artwork.
  2. Apple Music animated artwork.
  3. Static artwork.

## Version 4.x – Native Artwork Integration

### v4.0.0
- Added animated artwork support to MiniPlayer.
- Added support for both local and Apple Music animated artworks.
- Added support for Square and Compact MiniPlayer layouts.
- Added automatic MiniPlayer artwork switching.
- Preserved native MiniPlayer controls.
- Added corresponding settings toggles.

### v4.1.0
- Extended Apple Music animated artwork support to all visible albums.
- Added queued artwork processing.
- Added separate toggles for local and Apple Music motion artwork.
- Prioritized local animated artworks.
- Preserved MiniPlayer and Immersive View integration.
- Preserved the AAC audio-quality indicator.

### v4.2.0
- Added local static artwork support in Album View.
- Added separate settings for local static artwork.
- Updated the artwork priority system:
  1. Local animated artwork.
  2. Local static artwork.
  3. Apple Music animated artwork.
  4. Default static artwork.

### v4.3.0
- Added catalog ID resolution through the library index.
- Improved artwork detection for albums that had never been opened.
- Extended scanning to all supported Album View cards.
- Reduced dependence on manually opening individual albums.

### v4.4.0
- Added bulk scanning of the entire music library.
- Processed albums in batches of 20.
- Improved Apple Music catalog API integration.
- Added HLS and MP4 artwork processing.
- Added AVC video codec handling.
- Added retry handling for failed artwork requests.
- Preserved existing local artwork, MiniPlayer and audio-quality features.

### v4.5.0
- Integrated Cider's native customization-store.
- Added native retrieval of local static and animated artworks.
- Integrated Cider's native animatedArtwork.worker.
- Improved Apple Music HLS artwork processing.
- Improved artwork detection for unopened albums.
- Added improved support for newly uploaded artworks.
- Addressed previous HTTP 401 and 404 artwork retrieval errors.
- Updated Immersive Background rendering using stored artwork images.

### v4.5.1
- Expanded support for additional Album View containers.
- Improved matching against the local customization registry.
- Added fallback from resized artwork images to original images.
- Fixed artwork layering issues.
- Improved artwork rescanning.
- Extended diagnostic information.
- Improved restoration of existing local artworks.

### v4.5.2
- Added independent matching of Apple Music catalog IDs and library IDs.
- Improved artwork binding for uploaded albums without a catalog ID.
- Improved detection of locally customized album editions.
- Fixed artwork matching issues affecting albums such as Three Days Grace (Expanded Edition).

#### Additional 4.5.2-era changes
The following changes were made during the 4.5.2 development period, but their individual revision numbers could not be recovered:
- Added artwork mode switching between Apple Music Motion, Local Motion and Off.
- Added MiniPlayer artwork crossfading.
- Improved Preview artwork support.
- Fixed incorrect removal of the LP Underground – title prefix.
- Improved album grid alignment and centering.
- Added the ability to disable animated artwork on the album page.
- Improved plugin settings integration.
- Added PowerShell-based configuration controls.
- Improved instrumental lyrics countdown functionality.
- Added integration with the separate Meteora Artwork Fix.
- Added a Square MiniPlayer artwork visibility fix.

### v4.5.3
- No independently recoverable release notes.
- The existence of a separately released 4.5.3 build could not be verified.

### v4.5.4
- Improved local and Apple Music artwork integration.
- Improved Ghost Album hiding.
- Added experimental invalid-album detection.
- Improved centering of incomplete album grid rows.
- Integrated the Square MiniPlayer artwork fix.
- Added a customizable instrumental lyrics countdown.
- Fixed countdown timing to preserve the final second.
- Added countdown customization:
  - Font size and weight.
  - Color and opacity.
  - Position and spacing.
  - Display format.
  - Glow and fade effects.
- Restored the default countdown size to 15 px.
- Improved settings layout.
- Improved dark-mode dropdown styling.
- Added plugin settings import and export.

## Version 5.x – Unified Cider Enhancement Plugin

### v5.0.0 – Major Feature Update
- Introduced Smart Artwork Fallback.
- Added per-album artwork controls.
- Added optional Smart Animation Pause.
- Added live Lyrics Countdown Preview.
- Added individual countdown profiles.
- Added plugin diagnostics.
- Introduced collapsible settings sections.
- Added optional static posters generated from local animated artworks.
- Improved settings organization and persistence.

#### v5.0.0 Unified
Merged four previously separate plugins into a single extension:
- Immersive Self-Uploaded Artwork.
- Custom EDM.
- Meteora Artwork Fix.
- Viewport Context Menus.

Additional changes:
- Completely redesigned the settings interface.
- Introduced seven settings categories.
- Added settings search.
- Added persistent expanded and collapsed section states.
- Added individual module controls.
- Preserved existing plugin configuration.
- Preserved Ghost Album hiding.
- Preserved the Square MiniPlayer fix.
- Preserved the 15 px default lyrics countdown.

### v5.1.0 – Artwork Management & Customization

#### Artwork
- Added customizable artwork source priority.
- Added static video frame selection.
- Introduced Artwork Manager.
- Added artwork positioning and zoom controls.
- Added the option to pause artwork animations when music is paused.
- Added artwork cache management.

#### Custom EDM
- Added Custom EDM Studio.
- Added adjustable effect intensity.
- Added blur controls.
- Added glow controls.
- Added animation speed controls.

#### Lyrics
- Improved Lyric Sources integration.
- Prioritized genuine word-by-word synchronized lyrics.
- Added Apple Music lyrics fallback.
- Improved lyrics provider classification.
- Added duplicate request prevention.
- Improved failed-request handling.
- Added countdown timing offset.

#### Settings
- Added Module Manager.
- Added settings presets.
- Added configuration backup tools.

The Instrumental Progress Bar, artwork transition duration and artwork animation speed controls were excluded from the final patch.

### v5.2.0 – Advanced Customization

#### Artwork
- Added a per-album artwork editor.
- Added crop and zoom customization.
- Added per-view motion overrides.
- Added artwork color controls.
- Extended bulk artwork importing.

#### Lyrics
- Added lyrics typography controls.
- Added optional persistent lyrics caching.
- Added improved lyrics request retry handling.
- Added lyrics provider diagnostics.
- Added experimental recovery of the native provider menu trigger.

#### Immersive View
- Added background appearance controls.
- Added artwork reflection effects.
- Added artwork glow controls.
- Added customizable artwork corner radius.

#### MiniPlayer
- Added adjustable artwork size.
- Added artwork opacity controls.
- Added available audio stream information.

#### Library
- Added library indicators.
- Added album grid customization.
- Added duplicate album detection.
- Added missing artwork detection.
- Added album track indicators.

#### Performance
- Added a configurable generated poster cache limit.
- Added compatibility diagnostics.

#### Settings
- Introduced Basic and Advanced settings modes.
- Added favorite settings sections.
- Added individual setting resets.
- Added settings undo functionality.
- Added version history.

Queue Duration, Album Release Year and Instrumental Progress Bar were excluded. Native per-song lyric timing and full native layout editing remained unfinished. Cider-5.2.0-PowerShell.txt

### v5.3.0 – Bulk Artwork Manager

#### Artwork management
- Introduced Bulk Artwork Manager.
- Added bulk album selection.
- Added album search.
- Added exact artwork variant selection.
- Added bulk ZIP export.
- Added artwork importing from individual files and ZIP archives.
- Added manifest-based artwork matching.
- Added import previews.
- Added manual album assignment.
- Added artwork replacement options.
- Added import progress reporting.
- Added import cancellation and retry functionality.
- Added selection between official Apple Music and local artworks.
- Added optional static artwork fallback.
- Introduced alternate-edition motion artwork recovery.
- Added artist, album title and track-order validation when matching alternate editions.
- Added optional importing of recovered animations.
- Introduced plugin-owned artwork storage without modifying Cider's native customization database.

#### Library
- Added optional bold text for library content.

### v5.4.0 – Sound Analysis & Collection Tools

#### Sound Analysis
- Added Sound Analysis for confirmed personal iTunes cloud uploads.
- Added playback-based BPM estimation.
- Added musical key estimation.
- Added fade detection.
- Added optional analysis from original local audio files.
- Added integrated LUFS measurement for readable local audio files.
- Introduced a guarded adapter for Cider's native Properties → Sound interface.
- Preserved native Apple Music audio-analysis data.

#### Artwork
- Added advanced artwork recovery tools.
- Added an album edition browser.
- Added artwork variant quality comparison.
- Added artwork collection statistics.

#### Typography
- Added adjustable library font weight.
- Added adjustable font size.
- Added adjustable line height.

#### Backup and diagnostics
- Added manual local artwork backups.
- Added optional weekly backup download requests.
- Added an English version history.
- Added additional diagnostic controls.

Native Sound integration was not fully verified, and advanced character and vocal analysis metrics were not implemented. Cider-5.4.0-PowerShell.txt

### v5.4.1 – Batch Offline Sound Analysis
- Added Batch Offline Sound Analysis.
- Added support for analyzing up to 100 readable personal audio files.
- Removed the playback requirement for offline analysis.
- Added library scanning for eligible personal uploads.
- Added automatic file-to-song matching.
- Added explicit pairing confirmation.
- Added batch analysis progress reporting.
- Added batch cancellation.
- Added persistent analysis results.
- Added offline BPM estimation.
- Added offline musical key estimation.
- Added integrated LUFS measurement.
- Added detectable fade analysis.
- Excluded catalog-linked songs and songs with existing native analysis.
- Added automatic analysis cancellation when the plugin stops. Cider-5.4.1-PowerShell.txt

### v5.4.2 – Sound, Typography & Artwork Improvements

#### Typography
- Fixed song title targeting in native ListItem rows.
- Fixed duration targeting.
- Added support for RichAlbumGridTrack rows.
- Separated album and artist card bolding into an independent setting.
- Preserved existing font weights when they were already equal to or higher than the selected weight.

#### Artwork
- Added dedicated static-only ZIP export.
- Added detection of animated artwork across alternate album editions.
- Excluded albums with existing local animation from static-only export.
- Excluded albums with incomplete or unsuccessful edition searches.

#### Sound Analysis
- Improved personal upload identity resolution.
- Improved Apple Music library API fallback.
- Improved playback analyzer selection.
- Added upload diagnostics.
- Added analyzer availability diagnostics.
- Updated the native Properties Sound adapter.

#### Settings
- Expanded the English changelog.
- Added complete changelog clipboard export.

Native compact song-page Sound integration remained unverified. Cider-5.4.2-PowerShell.txt

### v5.5.0 – Major Cleanup & Simplification
This release focused on removing unnecessary features and reducing plugin complexity.

#### Removed
- Uploaded Tracks Sound Analysis.
- Batch Offline Sound Analysis.
- Local audio-analysis modules.
- Performance management modules.
- Background task management modules.
- Advanced album edition comparison.
- Lyrics prefetching.
- Background lyrics scanning.
- Unnecessary advanced diagnostics.
- Associated experimental settings.

#### Retained
- Local animated artwork.
- Apple Music animated artwork.
- Static artwork handling.
- Immersive View artwork.
- Immersive Background.
- MiniPlayer artwork.
- AAC 256 kbps fallback indicator.
- Custom EDM.
- Instrumental Lyrics Countdown.
- Meteora Artwork Fix.
- Ghost Album hiding.
- Square MiniPlayer artwork fix.
- Essential library appearance improvements.
- Artwork importing and exporting in the initial cleanup build.

#### Technical changes
- Simplified plugin architecture.
- Reduced the number of optional modules.
- Removed obsolete Sound integration.
- Added guarded restoration of Cider's original native Sound adapter.
- Preserved existing Cider IndexedDB and Local Storage data.
- Added checksum validation to the installer. Install-Cider-5.5.0.txt

#### v5.5.0 – Artwork Simple Revision
A further simplification under the same version number.
- Removed Per-Album Motion settings.
- Removed Bulk Artwork Import.
- Removed Bulk Artwork Export.
- Removed Artwork Variants.
- Removed Import Artwork controls.
- Removed editions.js.
- Simplified the Artwork settings section.
- Retained nine essential artwork toggles.
- Removed unnecessary artwork management complexity.

### v5.5.1 – Lyrics & Interface Refinement
Last confirmed version

#### Smart Lyrics Provider Selection
- Introduced improved automatic lyrics provider selection.
- Intended provider priority:
  1. Genuine word-by-word synchronized lyrics.
  2. Apple Music lyrics.
  3. Other synchronized lyrics.
  4. Unsynchronized lyrics.
- Intended to prevent delayed, lower-quality lyrics results from replacing better results.
- Intended to preserve manually selected lyrics providers.

The provider-selection implementation was only partially installed because the existing Lyric Sources source code did not match the expected patch location.

#### Lyrics Provider Menu
- Fixed the native lyrics provider menu trigger.
- Improved access to lyrics provider selection.

#### Independent Bold Text
- Separated bold text from other typography modifications.
- Added independent bold text configuration.

#### Accurate Lyrics Countdown
- Improved countdown timing.
- Improved handling of playback seeking.
- Improved pause and resume synchronization.
- Improved track-change handling.
- Improved lyrics-provider-change handling.

#### Sound Cleanup
- Attempted to remove remaining obsolete Sound Analysis integration.
- Full native Sound cleanup remained incomplete because the installed Cider source differed from the expected version.

#### Final cleanup
- Updated the plugin version to 5.5.1.
- Updated the English changelog.
- Subsequently removed the built-in changelog at the user's request.
- Subsequently removed plugin backups at the user's request.
