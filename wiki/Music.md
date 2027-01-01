# Location music

[Wiki](README.md) · [Local recordings and playback](../src/music.js) · [Room and story selection](../src/game.js) · [Room transitions](../src/world.js)

**Music** in Settings controls background themes and the [town phonograph](TownGames.md#market-and-music-room). **Effects** controls the Ocarina call. Increasing game speed to ×2 or ×5 leaves music at its recorded tempo and pitch.

For sample-accurate looping, use GitHub Pages or [serve the game locally over HTTP](../README.md#run-locally). Opening `src/index.html` directly uses the browser’s media player. It can pause briefly while seeking past an intro at a loop boundary.

## Sources

### USA cartridge extraction

The local `proof/src/extract_gba_music.cjs` tool verifies the supplied USA ROM against `tmc-master/tmc.sha1`, then extracts the 60 USA `bgm` entries identified in `assets/sounds.json`. Run `node proof/src/extract_gba_music.cjs` from the repository root. Output stays in the ignored `proof/assets/GBA-assets/Minish-Cap-USA-music/` directory: `native/` has the original sequenced song bytes, `midi/` has standard MIDI conversions with loop markers, `samples/` has the 276 shared raw instrument samples, and `catalog.json` records ROM offsets and hashes. The MIDI files use generic playback instruments unless a GBA sound bank is supplied; this extraction does not render WAV or MP3 recordings.

### Playable soundtrack

The 58 MP3s under [audio/music](../src/audio/music/) are byte-for-byte copies from the supplied `proof/assets/The Legend of Zelda - The Minish Cap OST/` folder. Filenames start with `TMC_` and the album number. The game loads the copies under `src/` and never reads the source folder. The area headers and scripts use a separate numbering system. For example, USA `BGM_STORY` (15) plays album track 03. The [registry](../src/music.js) maps those IDs to recordings.

Two of the supplied tracks end before the duration listed in their MP3 headers. Track 57 has a complete loop before the cut. Track 58 contains about 2:30 of audio for a 3:28 staff roll. During [The End](Ending.md#the-clear-save), the browser repeats the recording from the beginning when it reaches the actual end of the audio. Finishing or skipping the credits stops the music at the save choice. The town phonograph still plays track 58 once.

## Themes

The table uses **album numbers**. The town phonograph keeps the USA selection order, including the two unused title and castle cues. An active fight or scripted scene can override a room’s usual theme.

| Location or event | Minish Cap OST |
| --- | --- |
| [Chapter 00](Demo.md#chapter-00) | 03 Introduction |
| Zelda’s walk, the bedroom, hall and workshop before leaving home | 04 Princess Zelda |
| First trip across South Hyrule Field and the festival in town | 05 Festival Outskirts, then 06 Picori Festival |
| North road and castle garden during the escort | 44 Into the Skies, the USA `BGM_BEANSTALK` cue |
| Ceremony, Vaati’s entrance and attack on the chest | 07 King Daltus, 08 Vaati’s Theme, 09 Vaati Attacks |
| Castle assembly and departure, later castle visits | 11 Hyrule Castle, then 10 Hyrule Castle with intro on return |
| Hyrule Field, Lake Hylia, Lon Lon Ranch outside and Veil Falls | 12 Hyrule Field |
| Minish Woods, Ezlo’s appearance, the Octorok attack and joining Link | 13 Minish Woods, 14 The Minish Cap, 15 Danger, 16 The Journey Begins |
| Minish Village and Melari’s Mines | 17 Minish Village |
| Houses, shops, stable, café and Minish homes | 18 Inside the House |
| Hyrule Town after the festival and the Cucco game | 25 Hyrule Town, 26 Cucco Chase |
| Dojos and scroll awards | 27 Training, 28 Training Complete |
| Syrup’s hut | 40 Syrup the Witch |
| Fairy springs and Great Fairies | 24 Fairy Fountain, 31 Great Fairy Fountain |
| Regular caves, digging caves and the secret castle passage | 30 Cave, 37 Royal Orders, 46 Secret Tunnel |
| Mt. Crenel and its storm passage | 29 Mt. Crenel, 32 Mt. Crenel Summit |
| Elemental Sanctuary and Ezlo’s memory | 35 Elemental Sanctuary, 36 Flashback |
| Castor Wilds and Wind Ruins | 38 Castor Wilds, 41 Wind Ruins |
| Royal Valley, Royal Crypt and Cloud Tops | 47 Royal Valley, 48 Royal Crypt, 49 Cloud Tops |
| Dungeons | 19 Deepwood Shrine, 33 Cave of Flames, 42 Fortress of Winds, 45 Temple of Droplets, 50 Palace of Winds, 52 Dark Hyrule Castle |
| Minibosses and dungeon guardians | 20 Mini-Boss, 21 Boss |
| Element descent and pickup | 22 Element Appears, 23 Element Received |
| Vaati Reborn, Transfigured and Wrath | 09 Vaati Attacks, 53 Vaati Battle, 54 Vaati’s Wrath |
| Zelda’s rescue and castle escape | 55 Zelda Awakens, 51 Hurry! |
| Victory, wish and credits | 56 The Journey Ends, 57 A Kingdom Restored, 58 Credits |

## Ocarina of Wind

The [Ocarina](FortMaps.md#rooftop-and-fast-travel) plays **43 Ocarina of Wind** once per performance at the effects volume. The room theme keeps its position while Link plays. Taking a hit or leaving the room interrupts the performance.

## Transitions and checks

The game keeps one active recording across adjoining rooms with the same theme. Changing rooms while muted selects the new theme for unmute. Each phonograph Play starts the selected recording from the beginning. One-shots return the control to Play when the recording ends.

The MP3s have no embedded loop points. For 50 looping tracks, the player uses repeat points measured from matching passages in the decoded recordings, before the album fade. The registry stores the first and exclusive last sample of the repeat in a 48 kHz clock. Web Audio blends the final 4 ms into the repeat and schedules it independently of game speed. Direct-file playback seeks using the media clock. The eight remaining recordings stream in full, with repeat enabled only during the staff roll. The player applies a constant gain per track based on integrated loudness, with a maximum boost of 6 dB for quiet scenes.

### Local verification

| Check | Result |
| --- | --- |
| `proof/src/ost-credits.cjs` | Chrome sought to 2:28 and played across the end of track 58 into the next pass. The full 207.67 seconds of scripted holds and a skip after a muted reload both ended with playback paused at the save choice. The phonograph kept repeat off. |
| `proof/src/ost-assets-test.cjs` and the Pages dependency check | All 58 runtime files matched their supplied MP3s. All 50 repeat ranges fit the decoded audio. Simulated direct-file seeks and one-shot callbacks passed. |
| `proof/src/ost-roles-test.cjs` | 514 rooms matched USA area defaults and 27 used explicit overrides. Restored saves selected the sanctuary, Vaati, escape and credits cues. |
| `proof/src/ost-live-audit.cjs` | Chrome measured output on both sides of the Fairy Fountain loop at 28.61 → 4.50 seconds. Adjacent rooms, volume, mute, ×5 timing, delayed loads, cutscene silence and phonograph controls passed. |
| `proof/src/intro/ost-browser.cjs --touch --button` and `ost-finish.cjs` | One tap enabled blocked playback at 320 pixels. Pause, resume, skip and the uninterrupted transition from track 03 to 04 passed. |
| [Room regressions](../tests/room-regressions.test.cjs) | Checked the OST assignments, all registered rooms and 52 distinct phonograph selections. |

## Action effects in the working game

The ranch key scene now uses LA door-open and door-close samples rather than the Rupee chime. Melari's mine opening uses the rock-slide sample. Goron digging, work impacts and the falling wall use the supplied digging, rock-slide and rock-crash samples; Biggoron's shield bite uses the Dodongo eating sample. The Goron Cave chests use the native treasure-box opening sound. These names are mapped in `src/game.js`, and the WAVs live under `src/audio/effects/`. Playback continues through the shared effects volume and mute controls. The seven added or reused WAVs were checked for RIFF/WAVE headers; the affected JavaScript files passed `node --check`.
