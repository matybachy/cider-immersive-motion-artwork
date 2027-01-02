# Changelog

## v5.6.13.1 (2 Jan 2027)

The glass lyrics panel can be turned off now. There is a Glass lyrics panel toggle in the settings, on by default, same as the other glass surfaces.

## v5.6.13 (2 Jan 2027)

The BetterLyrics panel is glass now. The lyrics source panel and the byline button under it were solid dark boxes sitting on top of the lyrics. They are translucent grey with a blur and a thin border now, matching Audio Settings, and rows inside the panel do not get a random highlight anymore.

## v5.6.12 (1 Jan 2027)

Audio Settings is glass again. The panel had gone back to a solid black box because the glass rule ended up nested inside another style block and never reached the card. It is transparent with a blur, a thin border and rounded corners again, same as the other glass surfaces.

## v5.6.11 (1 Jan 2027)

The Play button is not blown out white anymore. On albums with a very light key color Cider derived a pure white button with white text on it, so Play was invisible. The button now uses the album color directly with dark text and icon. It can be turned off in the settings with the Fix white Play button toggle.

## v5.6.10 (1 Jan 2027)

Dialogs are glass too. Confirmation dialogs like Remove from Library were solid dark boxes, now they are almost fully transparent with a blur, a thin border and rounded corners, so the page behind shows through. There are four glass toggles in the settings now: curator notes, Add widget menu, layout edit bar and dialogs. This release also includes the glass Add widget menu and edit bar from the unreleased v5.6.9.

## v5.6.9 (31 Dec 2026)

The Add widget menu and the layout edit bar are glass now, same as curator notes. The widget menu sheet used to be a solid dark panel at 92% opacity, so it never matched the page behind it. All three glass surfaces can be turned off separately in the plugin settings: Glass curator notes, Glass Add widget menu and Glass layout edit bar.

## v5.6.8 (31 Dec 2026)

Curator notes are glass now. The album description card used to sit on a solid brown background that had nothing to do with the artwork behind it. The card, the dialog around it and the backdrop are transparent now, with just a light tint from the album color, a blur and a thin border left, so the page behind it shows through. Works for album, playlist and artist notes.

## v5.6.7 (31 Dec 2026)

Album, playlist and other routed pages were getting an unwanted brown wash over them. That is gone now.

Transparent background handling reaches further across Cider, while the Immersive Background itself still renders the artwork the same way. Settings and the rest of the plugin are untouched.

## v5.6.6 (21 Dec 2026)

Audio Settings looks like glass now. Transparent, with a soft blur right behind the panel, and the artwork colors show through as they are. The black, gray and blue tints that kept creeping in are gone, and so is the dimming outside the panel.

Dropdowns, tooltips, borders and hover states got cleaned up to match. The styling applies the moment the plugin loads, so there is no flash of the old look, and it survives closing and reopening the menu. If you do not like it, there is a toggle to turn the transparency off.

## v5.6.5 (21 Dec 2026)

Transparent Audio Settings. The panel has a lighter, 30% transparent background now, with its own toggle under Interface. Changes apply immediately, no restart, and the preference sticks.

Dropdowns got the same treatment. Rounded corners, accent-colored highlights, translucent menus and tooltips, so they finally look like they belong to Cider instead of floating on top of it. The blur and dimming outside the panel are gone, that always felt heavy.

First version of this made the whole app window transparent, which was not the plan. Fixed, the transparency stays inside the panel where it belongs. Audio processing itself is untouched.

## v5.6.4 (21 Dec 2026)

Lyric Sources lives inside the plugin now. Before this you needed it installed as a second plugin next to mine, which was clunky and confused everyone, me included. One install from now on.

Provider order, priority settings and the local lyrics cache are all in the same settings panel. There are cache controls too, including a clear button, for when something stale gets stuck and the lyrics refuse to update. Automatic source selection works exactly as before, word by word still beats line by line, and Desktop Lyrics timing validation came along with the move.

The old separate Lyric Sources zip is not needed anymore. If you still have it installed, you can remove it.

## v5.6.3 (21 Dec 2026)

Same Meteora problem as 5.6.2, different window. Desktop Player was showing the wrong artwork too, so that is fixed now, with the embedded square artwork (`assets/Meteora-Square.jpg`) so it looks the same everywhere. Local artwork loading had a compatibility issue on top of that, also fixed. MiniPlayer works exactly as it did in 5.6.2, I did not touch it this time. Lyric Sources is the same build again.

## v5.6.2 (21 Dec 2026)

MiniPlayer kept showing the wrong cover for Meteora (20th Anniversary Edition). Fixed. The correct artwork is now embedded in the plugin (`assets/Meteora.jpg`), so it works for everyone, not just on my machine where the local file happened to exist. Both MiniPlayer layouts should now agree on what they show. Nothing else changed, the bold playlist titles from 5.6.1 and the modified Lyric Sources are as they were.

## v5.6.1 (21 Dec 2026)

Small one. Song titles in playlists are bold now, same as in the library. That sounds trivial but Cider scrolls long titles with a marquee and renders playlist rows virtually, so the styling kept dropping on rows that scrolled into view. Both cases handled. The existing typography toggles still do what they did before.

## v5.6.0 (20 Dec 2026)

This is the big lyrics update. The short version: the plugin now picks the lyrics source itself based on how well the timing is actually synced, instead of leaving me to switch providers by hand whenever Apple Music only had line-by-line.

Priority is Apple Music word-by-word first, then Lyric Sources word-by-word, then Apple Music line-by-line, then Lyric Sources line-by-line, then whatever other providers return, static lyrics last. If both are only line-level, Apple Music stays. Manual Community selection is never overridden, I use that myself. Decisions get rechecked on track change because a stored override from weeks ago kept winning over better lyrics, and Catalog vs Library IDs of the same track were treated as different songs. That one took a while to notice.

Desktop Lyrics reads the original TTML straight from the Lyric Sources cache now and parses the word and syllable timestamps itself. Before that, Community word-by-word lyrics showed up on the desktop as plain line-by-line, and line-by-line lyrics got fake word highlighting. Both gone. There is protection against lyrics from the previous track leaking into the next one, which happened more often than I want to admit, and if the TTML is missing or broken it falls back to the original renderer.

Instrumental dots are native and progressive in both modes now. Three stages, timed to the actual length of the gap, no looping animation, no duplicate rows, and seeking does not break them. The countdown runs next to them on the native playback clock.

New settings section for all of this under Lyrics: automatic switching, keep Apple Music when both are line by line, retry when lyrics are missing, Lyric Sources timing on desktop. All on by default, all included in settings export.

Also fixed along the way: false "Lyrics not found" results (failed searches were cached long-term, so one bad moment stuck), slow providers hanging the whole lookup, and external lyrics arriving late never replacing the native ones that loaded first. Artwork, Custom EDM, Mini Player and the rest are untouched.

## 1.x – Initial Release
### v1.0.0 – Initial Motion Artwork Engine
#### Added
- Initial release of the Immersive Motion Artwork plugin.
- Custom animated album artwork support.
- MP4 video playback within Immersive View.
- Automatic artwork selection based on the currently playing album.
- Automatic artwork transitions when switching albums.
- Continuous video looping.
- Muted video playback to prevent interference with music.
- Support for PNG, SVG, JPG, WebP and MP4 assets.
- Static artwork fallback.
- Initial plugin configuration options.
#### Compatibility
- Preserved native Cider playback controls.
- Preserved synchronized lyrics.
- Preserved the original Immersive View layout.
- Preserved standard artwork when no custom animation was available.
#### Architecture
- Used locally bundled artwork assets.
- Used predefined album-to-artwork associations.
- Introduced the initial custom artwork rendering engine.
#### Limitations
- No automatic detection of newly uploaded artwork.
- No Apple Music editorial motion integration.
- No animated Album View previews.
- No MiniPlayer integration.
## 2.x – Dynamic Artwork Architecture
### v2.0.0 – Self-Uploaded Artwork Engine
#### Added
- Automatic detection of animated artwork uploaded directly through Cider.
- Dynamic album-to-artwork association.
- Automatic detection of supported video elements.
- Support for .animated.aa-ready artwork elements.
- Support for dynamically discovered video sources.
- Persistent artwork associations.
- Automatic restoration of previously discovered artwork.
- General compatibility with custom albums.
- Developer diagnostics through window.__SELF_MOTION_ART__.
- Artwork registry inspection through the browser developer console.
#### Changed
- Replaced predefined artwork associations with dynamic album matching.
- Replaced the bundled artwork architecture with Cider's own uploaded artwork.
- Improved compatibility with custom music libraries.
#### Removed
- Dependency on bundled video files.
- Dependency on a predefined album list.
- Requirement to manually add every supported album to the plugin source.
#### Technical significance

This release transformed the plugin into a general-purpose artwork extension capable of discovering and reusing artwork already available inside Cider.
## 3.x – Interface Expansion
### v3.0.0 – Animated Album Previews
#### Added
- Animated artwork previews in the main application interface.
- Motion artwork outside Immersive View.
- Animated background support.
- Detection of visible album cards.
- Support for up to 12 simultaneously animated album previews.
#### Improved
- Artwork playback lifecycle.
- Handling of multiple animated albums.
- Separation between album previews and Immersive artwork.
- Reuse of previously discovered animation sources.
#### Performance

- Introduced an initial limit on simultaneous album animations to reduce resource consumption.
### v3.1.0 – Native Immersive Background
#### Added
- Application-wide animated Immersive Background support.
- Integration with Cider's native ChromeArtworkBlurMap.
- Animated backgrounds while browsing the standard application interface.
#### Improved
- Compatibility between custom artwork and native background rendering.
- Artwork visibility outside Immersive View.
- Preservation of animated album previews.
- Background integration with existing Cider visual effects.
### v3.2.0 – Background Rendering Fixes
#### Fixed
- Animated backgrounds failing to appear in the standard interface.
- Incorrect background rendering when entering Immersive View.
- Compatibility issues between custom video backgrounds and native artwork backgrounds.
#### Improved
- Background switching.
- Preservation of native visual filters.
- Integration with the existing Immersive Background system.
- Consistency between standard and Immersive layouts.
### v3.3.0 – Album View Compatibility
#### Added
- Support for additional Album View containers.
- Detection of .ri-shelf-item elements.
- Improved album metadata extraction.
#### Fixed
- Animated artwork failing to appear on supported album cards.
- Incorrect matching caused by differences in album titles.
- Artwork associations affected by inconsistent release-year metadata.
#### Improved
- Album title matching.
- Artist metadata matching.
- Release-year handling.
- Compatibility with different library layouts.
- Preservation of animated backgrounds in both application modes.
### v3.4.0 – Expanded Motion Artwork
#### Changed
- Removed the previous maximum of 12 simultaneously animated album previews.
- Expanded support for visible animated albums.
- Improved artwork persistence.
#### Improved
- Album title normalization.
- Matching across alternative album metadata formats.
- Recognition of previously discovered artwork.
- Automatic restoration of artwork associations.
#### Performance considerations

- Allowing more simultaneous animations increased visual coverage but could increase GPU and video-decoding utilization in large libraries.
### v3.5.0 – Native Plugin Settings
#### Added
- Native settings integration through PluginKit's SettingsElement.
- Additional artwork configuration controls.
- Optional importing of existing artwork files.
- Expanded album card detection.
#### Improved
- Alternative album title recognition.
- Roman numeral normalization.
- Recognition of demo releases and alternative editions.
- Artwork matching when album metadata differed between views.
- Immersive Background functionality.
- Configuration persistence.
#### User experience
- Reduced reliance on developer console commands.
- Made artwork functionality more accessible through Cider's settings interface.
### v3.6.0 – Improved Local Artwork Detection
#### Added
- Detection of .animated-artwork-video elements.
- Support for artwork assets served through /customizations/assets/.
- Improved discovery of paused animation elements.
- Improved persistence of detected artwork sources.
#### Changed
- Removed the override of nowPlayingExtended.
- Reduced interference with Cider's native playback state.
- Improved the separation between artwork rendering and playback information.
#### Fixed
- Artwork detection failing when the corresponding video was paused.
- Missing artwork associations caused by alternative video element structures.
#### Known limitations

- Some Immersive Background rendering issues remained unresolved.
### v3.7.0 – Existing Artwork Recovery
#### Added
- SHA-256-based recovery of previously uploaded artwork files.
- Dedicated artwork recovery functionality.
- Automatic identification of known artwork assets.
- Restoration of existing artwork associations without re-uploading media.
- Recovery diagnostics.
#### Improved
- Persistent artwork storage.
- Restoration of previously customized albums.
- Matching between existing local files and album metadata.
- Compatibility with Cider's local customization assets.
#### Fixed
- Previously uploaded artwork becoming unavailable after plugin updates.
- Missing associations between recognized local media files and library albums.
### v3.8.0 – Audio Quality Indicator
#### Added
- AAC audio-quality identification.
- Recognition of applicable 256 kbps AAC streams.
- Custom high-quality audio indicator.
#### Fixed
- Incorrect or generic quality indicators for recognized AAC playback.
- Applicable streams appearing as unknown high-quality audio.
#### Compatibility
- Preserved existing artwork rendering.
- Preserved Immersive View functionality.
- Preserved native indicators for other supported audio formats.
### v3.8.1 – Audio Quality Tooltip
#### Changed

- Updated the applicable audio-quality tooltip to High Quality (AAC 256kbps).

#### Improved
- Audio-quality information consistency.
- Presentation of recognized AAC streams.
#### Preserved
- Local animated artwork.
- Album View previews.
- Immersive View.
- Existing plugin settings.
- Album title handling.
### v3.9.0 – Apple Music Motion Art
#### Added
- Official Apple Music editorial motion artwork support.
- Automatic selection of Apple Music animations.
- Automatic fallback when local animated artwork was unavailable.
- Support for both user-provided and official motion artwork.
#### Artwork priority
1. Local animated artwork.
2. Official Apple Music animated artwork.
3. Static artwork.
#### Improved
- Artwork availability across the music library.
- Integration with Apple Music album metadata.
- Compatibility with albums containing official animated covers.
#### Technical significance

The plugin was no longer limited to locally uploaded animations. Official catalog motion artwork became an additional artwork source.
## 4.x – Native Artwork Integration
### v4.0.0 – Animated MiniPlayer
#### Added
- Animated artwork support inside MiniPlayer.
- Local animated artwork playback.
- Official Apple Music motion artwork playback.
- Support for Square MiniPlayer.
- Support for Compact MiniPlayer.
- Automatic artwork switching when changing tracks or albums.
- Dedicated MiniPlayer artwork settings.
#### Improved
- Artwork synchronization between MiniPlayer and the main application.
- Video positioning inside MiniPlayer.
- Artwork scaling and container compatibility.
- Preservation of native MiniPlayer controls.
- Handling of albums without animated artwork.
#### Compatibility
- Preserved existing Album View animations.
- Preserved Immersive View animations.
- Preserved native artwork as a fallback.
### v4.1.0 – Library-Wide Apple Music Motion
#### Added
- Apple Music animated artwork support for all compatible visible album cards.
- Queued artwork request processing.
- Independent controls for local and Apple Music animated artwork.
- Expanded official artwork discovery.
#### Improved
- Processing of multiple album artwork requests.
- Local artwork prioritization.
- Artwork availability across larger music libraries.
- Consistency between Album View, MiniPlayer and Immersive View.
#### Performance
- Introduced queued processing to reduce simultaneous artwork requests.
- Reduced unnecessary repeated artwork retrieval.
#### Preserved
- Existing local motion artwork.
- MiniPlayer integration.
- Immersive backgrounds.
- AAC audio-quality indicator.
### v4.2.0 – Local Static Artwork
#### Added
- Support for user-uploaded static artwork inside Album View.
- Detection of locally customized static album covers.
- Dedicated local static artwork settings.
- Static artwork fallback for albums without local animation.
#### Updated artwork priority
1. Local animated artwork.
2. Local static artwork.
3. Official Apple Music animated artwork.
4. Default static artwork.
#### Improved
- Recognition of manually customized albums.
- Consistency between customized artwork and native album cards.
- Handling of albums containing only static custom artwork.
#### Fixed
- Custom static covers being replaced by default catalog artwork.
- Artwork selection incorrectly ignoring locally customized static covers.
### v4.3.0 – Catalog Resolution
#### Added
- Catalog ID resolution through Cider's library index.
- Artwork discovery for albums that had not previously been opened.
- Expanded scanning of supported album card containers.
- Automatic catalog lookup for compatible library albums.
#### Improved
- Mapping between library albums and Apple Music catalog releases.
- Artwork discovery without manual navigation.
- Album identification across different application views.
- Retrieval of official motion artwork.
#### Fixed
- Official animated artwork appearing only after opening an album.
- Missing artwork caused by unavailable catalog IDs.
- Incomplete detection of visible library albums.
### v4.4.0 – Bulk Library Scanning
#### Added
- Bulk artwork discovery across the music library.
- Album processing in batches of 20.
- Expanded Apple Music catalog API integration.
- HLS artwork processing.
- MP4 motion artwork processing.
- AVC video codec handling.
- Retry functionality for unsuccessful artwork requests.
#### Improved
- Discovery of animated artwork across large libraries.
- Catalog request organization.
- Handling of temporary request failures.
- Compatibility with different official animation formats.
- Reuse of previously retrieved artwork information.
#### Performance
- Reduced the need to manually open individual albums.
- Introduced batch-based processing instead of uncontrolled simultaneous requests.
### v4.5.0 – Native Customization Architecture
#### Added
- Integration with Cider's native customization-store.
- Native retrieval of local animated artwork.
- Native retrieval of local static artwork.
- Integration with Cider's animatedArtwork.worker.
- Improved official HLS motion artwork handling.
- Expanded artwork asset retrieval.
#### Technical changes
- Improved communication with Cider's local customization service.
- Added support for assets available through 127.0.0.1:10767/customizations.
- Improved processing of stored artwork records and associated pieces.
- Reduced dependence on discovering artwork exclusively through rendered DOM elements.
#### Improved
- Detection of newly uploaded artwork.
- Detection of previously customized albums.
- Artwork restoration after restarting Cider.
- Recognition of albums that had never been opened.
- Immersive Background rendering using stored artwork images.
#### Fixed
- Previous HTTP 401 artwork retrieval errors.
- Selected HTTP 404 artwork retrieval errors.
- Missing local artwork caused by incomplete asset discovery.
- Incorrect artwork retrieval from the customization system.
### v4.5.1 – Artwork Registry Improvements
#### Added
- Expanded support for additional album card structures.
- Extended artwork registry diagnostics.
- Original-resolution artwork fallback.
- Improved artwork rescanning functionality.
#### Improved
- Matching between customization records and library albums.
- Handling of associated artwork pieces.
- Detection of existing local animations.
- Restoration of previously customized artwork.
- Compatibility with different album card layouts.
#### Fixed
- Missing artwork caused by unavailable resized images.
- Selected artwork layering problems.
- Artwork detection inconsistencies between library views.
- Incomplete restoration of previously uploaded artwork.
#### Diagnostics
- Added improved visibility into customization records.
- Added information about matched and unmatched artwork.
- Improved reporting of available animated and static assets.
### v4.5.2 – Independent Artwork Identity Matching
#### Added
- Independent matching of library IDs and Apple Music catalog IDs.
- Improved support for uploaded albums without corresponding catalog IDs.
- Expanded support for locally customized album editions.
#### Improved
- Artwork binding for personal music uploads.
- Matching of albums with multiple identifiers.
- Detection of custom album editions.
- Compatibility with albums containing local artwork but no official catalog association.
#### Fixed
- Artwork failing to appear when a catalog ID was unavailable.
- Incorrect assumptions that every library album had a corresponding catalog release.
- Artwork matching issues affecting expanded editions.
- Selected local artwork associations being ignored.
#### Additional changes from the 4.5.2 development period
- Added Apple Music Motion / Local Motion / Off selection.
- Added MiniPlayer artwork crossfading.
- Improved artwork rendering in Preview.
- Improved album grid alignment.
- Added centering of incomplete album rows.
- Added independent Album View animation controls.
- Improved plugin settings accessibility.
- Added PowerShell-based configuration functionality.
- Improved local static artwork detection.
- Integrated additional artwork compatibility fixes.
The exact revision numbers of these additional changes could not be recovered.
### v4.5.3 – Unverified Version
No independently recoverable source snapshot or release notes are available. It cannot be confirmed whether this version was distributed separately.
### v4.5.4 – Lyrics Countdown & Interface Refinement
#### Artwork
- Preserved local animated artwork support.
- Preserved official Apple Music animated artwork.
- Preserved local static artwork handling.
- Preserved artwork previews.
- Preserved Immersive View and MiniPlayer integration.
#### Library
- Improved Ghost Album hiding.
- Added optional experimental invalid-album detection.
- Improved centering of incomplete album grid rows.
- Improved the appearance of libraries with partially filled final rows.
#### MiniPlayer
- Integrated Square MiniPlayer artwork visibility fixes.
- Improved artwork compatibility with the square layout.
- Preserved the native MiniPlayer interface.
#### Lyrics Countdown
- Added instrumental countdown functionality.
- Added independent countdown enable/disable control.
- Added configurable countdown font size.
- Added configurable font weight.
- Added custom text color.
- Added opacity controls.
- Added position adjustments.
- Added configurable spacing.
- Added countdown display formats.
- Added glow effects.
- Added fade controls.
#### Fixed
- Countdown disappearing before the final second.
- Incorrect countdown timing near the end of instrumental sections.
- Incorrect default countdown size.
#### Settings
- Restored the default countdown font size to 15 px.
- Improved settings organization.
- Improved dropdown appearance in dark mode.
- Added plugin settings export.
- Added plugin settings import.
#### Technical significance

This is the earliest later-generation source snapshot explicitly documented by the embedded changelog recovered from the 5.4.2 installation patch.
## 5.x – Unified Cider Enhancement Platform
### v5.0.0 – Smart Artwork & Configuration
#### Artwork
#### Added
- Smart Artwork Fallback.
- Per-album animation controls.
- Optional Smart Animation Pause.
- Static poster generation from local animated artwork.
- Optional use of generated posters inside the library.
- More granular artwork configuration.
#### Improved
- Artwork selection when multiple sources were available.
- Handling of unavailable animated artwork.
- Transitions between animated and static artwork.
- Control over individual album animations.
#### Lyrics Countdown
#### Added
- Live countdown preview.
- Separate countdown configuration profiles.
- Improved countdown customization workflow.
#### Settings
#### Added
- Collapsible settings sections.
- Additional diagnostic tools.
- Improved organization of artwork and lyrics settings.
#### Improved
- Settings accessibility.
- Configuration management.
- Separation between individual functionality categories.
#### Excluded from the final release
- Artwork Context Menu.
- Lyrics Highlight Color.
- Artwork Preloading.
### v5.0.0 Unified – Module Integration
#### Major architectural update

Merged four previously independent extensions into a single plugin:
Module	Functionality
Immersive Self-Uploaded Artwork	Local and official artwork rendering
Custom EDM	Immersive karaoke effects
Meteora Artwork Fix	Artwork-specific compatibility correction
Viewport Context Menus	Context menu positioning
#### Settings architecture
#### Added
- Redesigned unified settings interface.
- Seven settings categories.
- Settings search.
- Collapsible settings groups.
- Persistent expanded/collapsed section state.
- Independent module controls.
- Module diagnostics.
#### Improved
- Accessibility of individual features.
- Separation between artwork, lyrics and interface functionality.
- Management of settings previously distributed across multiple extensions.
#### Compatibility
#### Preserved
- Legacy plugin settings.
- Existing artwork associations.
- Local and official motion artwork.
- Ghost Album hiding.
- Square MiniPlayer artwork fixes.
- Existing Custom EDM configuration.
- Instrumental lyrics countdown.
- Default 15 px countdown font size.
#### Technical significance

The plugin transitioned from a dedicated artwork extension into a unified Cider customization platform.
### v5.1.0 – Artwork Manager & Custom EDM Studio
#### Artwork management
#### Added
- Configurable artwork source priority.
- Artwork Manager.
- Static video frame selection.
- Artwork positioning controls.
- Artwork zoom controls.
- Artwork cache management.
- Option to pause artwork animations when music is paused.
#### Improved
- Control over competing artwork sources.
- Static frame selection for animated albums.
- Artwork presentation inside supported application views.
- Management of cached artwork assets.
#### Custom EDM Studio
#### Added
- Custom EDM configuration interface.
- Adjustable effect intensity.
- Adjustable blur.
- Adjustable glow.
- Adjustable animation speed.
#### Improved
- Customization of Immersive Sing Along effects.
- Integration with the existing Custom EDM motion style.
- Accessibility of visual effect configuration.
#### Lyrics
#### Added
- Lyrics countdown timing offset.
- Improved Lyric Sources integration.
- Improved provider classification.
- Improved automatic provider prioritization.
- Apple Music lyrics fallback.
- Duplicate request prevention.
- Improved retry handling.
#### Improved
- Recognition of genuinely word-by-word synchronized lyrics.
- Handling of unavailable provider results.
- Prevention of unnecessary repeated lyrics requests.
- Compatibility between third-party lyrics sources and native lyrics.
#### Settings and management
#### Added
- Module Manager.
- Configuration presets.
- Backup functionality.
- Additional cache management controls.
#### Excluded from the final release
- Instrumental Progress Bar.
- Artwork Transition Duration.
- Artwork Animation Speed.
Custom EDM animation speed remained available independently of artwork video speed.

#### Limitations

- Native per-track lyrics timing was not modified.
### v5.2.0 – Advanced Customization Framework
#### Artwork Editor
#### Added
- Per-album artwork editor.
- Individual crop controls.
- Individual zoom controls.
- Per-view motion overrides.
- Artwork color controls.
- Expanded bulk artwork importing.
#### Improved
- Control over how artwork appears in different application views.
- Customization of album-specific artwork.
- Separation between global and per-album artwork behavior.
#### Lyrics
#### Added
- Lyrics typography customization.
- Optional persistent lyrics cache.
- Additional retry functionality.
- Lyrics provider diagnostics.
- Experimental native provider menu trigger recovery.
#### Improved
- Handling of previously retrieved lyrics.
- Recovery from unsuccessful provider requests.
- Visibility into provider behavior.
- Integration with the separate Lyric Sources plugin.
#### Immersive View
#### Added
- Immersive Background appearance controls.
- Artwork reflection effects.
- Configurable artwork glow.
- Configurable artwork corner radius.
#### Improved
- Customization of the Immersive artwork presentation.
- Control over background appearance.
- Visual consistency between artwork and surrounding interface elements.
#### MiniPlayer
#### Added
- Adjustable artwork size.
- Adjustable artwork opacity.
- Available audio stream information.
#### Improved
- MiniPlayer artwork presentation.
- Accessibility of supported stream information.
#### Library
#### Added
- Library indicators.
- Album grid customization.
- Duplicate album detection.
- Missing artwork detection.
- Album track indicators.
- Additional available audio information.
#### Improved
- Identification of incomplete or duplicated library entries.
- Customization of library presentation.
- Visibility into album properties.
#### Performance and diagnostics
#### Added
- Configurable generated poster cache limit.
- Additional compatibility diagnostics.
#### Settings
#### Added
- Basic settings mode.
- Advanced settings mode.
- Favorite settings sections.
- Individual field reset functionality.
- Settings undo functionality.
- Integrated version history.
#### Installation improvements
- SHA-256 verification of supported plugin source files.
- Verification of the Lyric Sources plugin before applying modifications.
- Backup of modified source files.
- Backup of the plugin manifest.
- Automatic rollback if installation failed.
#### Excluded from the final release
- Queue Duration.
- Album Release Year.
- Instrumental Progress Bar.
#### Known limitations
- Native provider menu trigger recovery remained experimental.
- Complete native layout editing was not implemented.
- Native per-song lyric timing modification was not completed.
#### Cider-5.2.0-PowerShell.txt
### v5.3.0 – Bulk Artwork Manager
#### Album selection
#### Added
- Dedicated Bulk Artwork Manager.
- Bulk album selection.
- Album search.
- Selection of individual artwork variants.
- Selection between official and locally stored artwork.
#### Artwork export
#### Added
- Bulk ZIP artwork export.
- Export of selected album artworks.
- Exact artwork variant selection.
- Optional static artwork fallback.
- Artwork manifest generation.
#### Artwork import
#### Added
- Importing selected artwork files.
- ZIP archive importing.
- Manifest-based album matching.
- Artwork import preview.
- Manual album assignment.
- Existing artwork replacement options.
- Import progress reporting.
- Import cancellation.
- Retry functionality.
#### Improved
- Assignment of imported artwork to existing library albums.
- Handling of multiple artwork files.
- Control over replacing previously customized artwork.
#### Alternate-edition artwork recovery
#### Added
- Searching for animated artwork in alternative Apple Music album editions.
- Artist identity validation.
- Album title validation.
- Track-order validation.
- Optional importing of recovered animations.
- Static artwork fallback when no animation was available.
#### Technical changes
- Introduced plugin-owned storage for imported artwork.
- Avoided direct modifications to Cider's native customization database during artwork importing.
- Added additional safeguards against incorrect album matching.
#### Library typography
#### Added
- Optional bold library text.
- Independent control over the library typography modification.
#### Installation
#### Improved
- Source checksum verification.
- Binary delta patch validation.
- Automatic backup before updating.
- Rollback protection.
- Validation of the updated plugin manifest.
### v5.4.0 – Sound Analysis & Collection Tools
#### Personal cloud-upload Sound Analysis
#### Added
- Sound Analysis for confirmed personal cloud-uploaded songs.
- Playback-based audio analysis.
- BPM estimation.
- Musical key estimation.
- Detectable fade analysis.
- Optional original local audio file analysis.
- Integrated LUFS measurement for readable audio files.
#### Native integration
- Added an adapter for Cider's native Properties → Sound interface.
- Added conditional integration with supported SPA builds.
- Preserved native Apple Music audio-analysis information.
- Added local analysis only for eligible personal uploads.
#### Safeguards
- Avoided replacing existing native catalog analysis.
- Restricted source modifications to verified application builds.
- Avoided generating unsupported character or vocal-analysis metrics.
#### Artwork collection tools
#### Added
- Advanced artwork recovery.
- Album edition browser.
- Artwork variant quality comparison.
- Artwork collection statistics.
- Inspection of actual catalog artwork variants.
- Recovery of uniquely matched animations.
#### Improved
- Identification of alternative album artwork.
- Comparison of available artwork variants.
- Visibility into artwork collection coverage.
#### Library typography
#### Added
- Adjustable font weight.
- Adjustable font size.
- Adjustable line height.
#### Improved
- Customization of library text appearance.
- Control over text density and readability.
#### Backup functionality
#### Added
- Manual local artwork backups.
- Optional weekly backup download requests.
- Additional backup configuration.
- Additional diagnostic functionality.
#### Settings
#### Added
- Dedicated artwork collection tools.
- Dedicated Sound Analysis settings.
- English version history.
- Expanded technical diagnostics.
#### Installation and compatibility
#### Added
- Guarded native SPA modifications.
- Native bundle checksum validation.
- Automatic backup of modified application files.
- Rollback protection for both plugin and supported native files.
#### Known limitations
- Native Sound integration depended on the installed Cider build.
- Offline analysis required access to readable audio files.
- Advanced character and vocal-analysis metrics were unavailable.
- Complete native Sound integration was not verified.
#### Cider-5.4.0-PowerShell.txt
### v5.4.1 – Batch Offline Sound Analysis
#### Offline analysis
#### Added
- Batch Offline Sound Analysis.
- Analysis of up to 100 readable personal audio files per batch.
- Library scanning for eligible uploads.
- Automatic file-to-song matching.
- Explicit confirmation of matched audio files.
- Batch progress reporting.
- Batch cancellation.
- Persistent analysis results.
#### Supported analysis
#### BPM estimation
Estimated tempo of a readable audio recording.

#### Musical key estimation
Estimated tonal center and musical key.

#### Integrated LUFS
Measurement of integrated audio loudness.

#### Fade analysis
Detection of identifiable audio fades.


#### Improved
- Removed the playback requirement for readable offline files.
- Improved analysis workflow for multiple personal uploads.
- Improved persistence of completed analysis results.
#### Safeguards
- Excluded catalog-linked songs.
- Excluded songs already containing native audio analysis.
- Required explicit file-to-track pairing.
- Required readable original audio files.
#### Technical changes
- Added batch job cancellation when the plugin stops.
- Added source checksum verification for the exact 5.4.0 baseline.
- Added dedicated offline analysis settings.
#### Cider-5.4.1-PowerShell.txt
### v5.4.2 – Sound, Typography & Artwork Refinement
#### Native typography fixes
#### Fixed
- Song title targeting within native ListItem rows.
- Song duration targeting.
- Typography targeting inside RichAlbumGridTrack rows.
- Incorrect treatment of selected album and artist card text.
#### Added
- Independent album and artist card bolding.
- Separate opt-in configuration for card typography.
#### Improved
- Preserved existing font weights equal to or greater than the selected value.
- Reduced unnecessary typography overrides.
- Improved distinction between track text and album card text.
#### Available typography values
Setting	Available values
Font weight	600, 650, 700, 750, 800
Font size	80–130%, in 10% increments
Line height	Native, 100%, 120%, 140%, 160%, 180%
#### Static-only artwork export
#### Added
- Dedicated static-only ZIP export.
- Detection of official animated artwork in the current album edition.
- Detection of animated artwork in reachable alternative catalog editions.
- Additional checks before classifying an album as static-only.
#### Exclusions
- Albums containing local animated artwork.
- Albums with available official animated artwork.
- Albums with incomplete edition searches.
- Albums with unsuccessful edition searches.
- Albums whose motion artwork availability could not be established.
#### Improved
- Accuracy of static-only artwork exports.
- Prevention of incorrectly exporting static artwork for albums with available animations.
#### Sound Analysis
#### Improved
- Personal cloud-upload identity resolution.
- Apple Music library API fallback.
- Playback analyzer selection.
- Native Sound adapter compatibility.
- Detection of eligible uploaded songs.
#### Added
- Personal upload diagnostics.
- Analyzer availability diagnostics.
- Additional troubleshooting information.
#### Version history
#### Added
- Expanded English changelog.
- Detailed individual version descriptions.
- Changelog clipboard export.
#### Installation
#### Improved
- Validation of supported native SPA builds.
- Compatibility with previously installed native Sound adapters.
- Automatic backup of modified files.
- Checksum verification and rollback safeguards.
#### Known limitations
- Native compact song-page Sound integration remained unverified.
- Offline analysis still required readable audio.
- Unsupported character and vocal metrics were not fabricated.
#### Cider-5.4.2-PowerShell.txt
## 5.5.x – Simplification & Core Feature Refinement
### v5.5.0 – Major Cleanup
Release objective: reduce unnecessary complexity and return the plugin to its most useful artwork, lyrics and interface functionality.
#### Removed Sound Analysis functionality
- Removed Uploaded Tracks Sound Analysis.
- Removed Batch Offline Sound Analysis.
- Removed local audio-analysis functionality.
- Removed plugin-generated BPM estimation.
- Removed plugin-generated musical key estimation.
- Removed plugin-generated LUFS measurements.
- Removed plugin-generated fade analysis.
- Removed associated personal-upload diagnostics.
- Removed associated Sound Analysis configuration.
- Removed experimental integration with native Sound properties.
#### Removed advanced functionality
- Removed unnecessary performance management modules.
- Removed unnecessary background task management modules.
- Removed advanced edition comparison functionality.
- Removed lyrics prefetching.
- Removed background lyrics scanning.
- Removed unnecessary advanced diagnostics.
- Removed associated experimental settings.
#### Preserved artwork functionality
- Local animated artwork.
- Official Apple Music motion artwork.
- Local static artwork.
- Album View artwork.
- Immersive View artwork.
- Application-wide Immersive Background.
- MiniPlayer artwork.
- Preview artwork.
- Artwork importing and exporting in the initial cleanup revision.
#### Preserved lyrics functionality
- Custom EDM.
- Immersive Sing Along customization.
- Instrumental Lyrics Countdown.
- Existing countdown appearance configuration.
- Existing lyrics-related settings.
#### Preserved interface functionality
- Ghost Album hiding.
- Centered incomplete album rows.
- Square MiniPlayer artwork fix.
- Meteora Artwork Fix.
- Essential library appearance improvements.
- Applicable AAC audio-quality fallback.
#### Technical cleanup
#### Added
- Restoration of Cider's original native Sound adapter for recognized modified builds.
- SHA-256 verification of the installation package.
- Plugin manifest validation.
- Installation rollback safeguards.
#### Improved
- Separation between the plugin and Cider's native Sound implementation.
- Reduced plugin architecture complexity.
- Removed obsolete configuration and functionality.
#### Data preservation
- Preserved Cider IndexedDB.
- Preserved Cider Local Storage.
- Avoided deleting native application data.
- Preserved existing artwork assets.
#### Compatibility
- Native Sound restoration was restricted to verified source versions.
- Unknown or independently modified application bundles were not automatically overwritten.
#### Install-Cider-5.5.0.txt
### v5.5.0 Artwork Simple – Additional Cleanup
A separate development revision distributed under the same 5.5.0 version number.
#### Removed
- Per-Album Motion configuration.
- Bulk Artwork Manager.
- Bulk Artwork Import.
- Bulk Artwork Export.
- Artwork Variants interface.
- Import Artwork controls.
- Advanced artwork edition selection.
- Associated editions.js module.
- Unnecessary artwork management settings.
#### Retained
- Nine essential artwork settings toggles.
- Core local and official motion artwork functionality.
- Existing local static artwork functionality.
- Album View integration.
- Immersive View integration.
- Immersive Background integration.
- MiniPlayer integration.
- Existing artwork compatibility fixes.
#### Improved
- Simplified Artwork settings.
- Reduced the number of advanced artwork management controls.
- Reduced unnecessary feature overlap.
- Improved separation between essential functionality and removed experimental modules.
#### Technical significance

This revision established the simplified artwork configuration intended to remain unchanged during subsequent lyrics and interface updates.
### v5.5.1 – Lyrics & Interface Refinement
The documented scope of this update consists of five main improvements. Some implementation changes were reported in development, but the complete final source is unavailable.
1. Smart Lyrics Provider Selection
#### Intended functionality
- Automatically select the best available lyrics source.
- Prioritize genuinely word-by-word synchronized lyrics.
- Prefer native Apple Music lyrics over lower-quality fallback results when appropriate.
- Prefer synchronized lyrics over unsynchronized lyrics.
- Prevent delayed, lower-quality provider results from replacing better results.
- Preserve manually selected lyrics providers.
#### Intended automatic priority
1

#### Genuine word-by-word lyrics
#### Highest synchronization granularity

2

#### Apple Music lyrics
#### Native provider preference

3

#### Other synchronized lyrics
#### Alternative synchronized providers

4

#### Unsynchronized lyrics
#### Last available fallback


#### Implementation limitation
- The existing Lyric Sources implementation did not fully match the expected patch location.
- Complete installation of the intended automatic provider-selection behavior could not be independently verified.
2. Lyrics Provider Menu Fix
#### Intended fixes
- Restore the native lyrics provider menu trigger.
- Improve accessibility of the provider selection menu.
- Resolve compatibility issues affecting opening the provider interface.
- Preserve manual lyrics source selection.
3. Independent Bold Text
#### Added or requested
- Independent Bold Text configuration.
- Separation of basic bold text functionality from advanced typography modifications.
- Simplified control over library text weight.
#### Improved
- Reduced dependence on unnecessary font size and line-height modifications.
- More granular control over essential library appearance changes.
4. Accurate Lyrics Countdown
#### Intended improvements
- More accurate instrumental countdown synchronization.
- Improved countdown behavior when seeking within a track.
- Improved pause handling.
- Improved resume handling.
- Improved track-change handling.
- Improved lyrics-provider-change handling.
- Reduced countdown timing inconsistencies.
#### Preserved
- Existing countdown customization.
- Existing countdown display formats.
- Existing font and appearance settings.
5. Native Sound Cleanup
#### Intended changes
- Remove remaining obsolete Sound Analysis integration.
- Restore native Sound behavior.
- Remove remaining dependencies on previously removed audio-analysis modules.
#### Compatibility limitation
- Some native Cider source files differed from the expected patch versions.
- Complete restoration of every independently modified native file could not be confirmed.
#### Preserved functionality
- All nine existing artwork toggles.
- Local animated artwork.
- Official Apple Music motion artwork.
- Local static artwork.
- MiniPlayer artwork.
- Immersive View artwork.
- Immersive Background.
- Custom EDM.
- Essential interface fixes.
#### Excluded functionality
- Remember Lyrics Provider per Track.
- Reintroduction of removed artwork management modules.
- Reintroduction of removed Sound Analysis functionality.
#### Subsequent housekeeping
- Removal of the built-in changelog was requested.
- Removal of historical plugin backups was requested.
The exact final state of these housekeeping operations cannot be independently verified from the surviving source files.