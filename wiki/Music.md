# Location music

[Wiki](README.md) · [Local recordings and playback](../src/music.js) · [Room and story selection](../src/game.js) · [Room transitions](../src/world.js)

**Music** in Settings controls background themes and the [town phonograph](TownGames.md#market-and-music-room). **Effects** controls the Ocarina call. Increasing game speed to ×2 or ×5 leaves music at its recorded tempo and pitch.

For sample-accurate looping, use GitHub Pages or [serve the game locally over HTTP](../README.md#run-locally). Opening `src/index.html` directly uses the browser’s media player. It can pause briefly while seeking past an intro at a loop boundary.

## Sources

The USA game determines which music role to request. The area headers, sound IDs and script cues come from the supplied `proof/assets/GBA-assets/tmc-master/` tree, especially `src/data/areaMetadata.c`, `include/sound.h`, `src/roomInit.c` and `data/scripts/`. The available recordings are Link’s Awakening counterparts. The GBA source and recovered EOW and LA folders contained no ready-to-play background tracks.

The 57 MP3s under [audio/music](../src/audio/music/) come from the supplied `proof/assets/LA-Assets/music/WAV/` library. The source catalog is `Tracks.csv`. The two additions are `09_Field_Normal_Intro` for the award ceremony and `15_Shop_Fast` for Borlov’s rooms. Both use the project’s 160 kb/s stereo MP3 conversion at 48 kHz. The game loads music from the playable folder only.

## Themes

The table uses the source filenames, including the original spelling of `Dangeon`. The [registry](../src/music.js) also supplies the 52 phonograph selections. A scene or an active fight can override a room’s usual theme.

| Location or event | LA recording |
| --- | --- |
| Opening camera and Zelda’s walk | `03_NameInput` |
| Link’s home before leaving for the festival | `04_House_First` |
| First trip across South Hyrule Field | `06_Field_First` |
| North road and garden during Zelda’s escort | `65_ResuscitationOfChiken` |
| Award ceremony | `09_Field_Normal_Intro` |
| Hyrule Field, Lon Lon Ranch outside, Lake Hylia, Veil Falls and summit | `10_Field_Normal` |
| Picori Festival and Simon’s lobby | `18_GameShop` |
| Hyrule Town on return | `11_Meve` |
| Shops, café, Rem’s workbench and Syrup’s hut | `15_Shop` |
| Borlov’s lobby and game | `15_Shop_Fast` |
| Cucco minigame | `66_ChikenHut` |
| Houses, Minish homes and cracks, Wind Tribe Tower | `19_House` |
| Lon Lon Stable | `43_GoatHouse` |
| Great Fairies and Fairy springs | `16_Fairy` |
| Dojos and Grayblade | `PanelShadowLink` |
| Regular caves, graves, underground passages and Armos interiors | `34_Dangeon2_PotCave` |
| Digging caves and the imprisoned guards | `22_Cave` |
| Hyrule Castle, garden and sanctuary courtyard | `38_Dangeon_Castle` |
| Secret castle passage | `44_DreamShrine_Entrance` |
| Elemental Sanctuary | `ShellHouse` |
| Element presentations and Wind Tribe roof | `46_DreamShrine` |
| Minish Woods and Deepwood approach | `12_StrangeForest` |
| Ezlo’s rescue and his later memory | `07_Owl` and `07_OwlLast` |
| Minish Village and Melari’s Mines | `42_AnimalVillage` |
| Deepwood Shrine | `23_Dangeon1_TailCave` |
| Mt. Crenel and its storm passage | `50_TaruTaru` and `RecorderField_TaruTaru` |
| Cave of Flames | `72_Dangeon7_TurtleRock` |
| Castor Wilds | `RecorderField_FushigiNoMori` |
| Wind Ruins | `62_Dangeon6_TempleOfFace` |
| Fortress of Winds, its approach and rooftop | `67_Dangeon7_TowerOfEagle` |
| [Temple of Droplets](TempleOfDroplets.md) | `52_Dangeon4_BasinAngler` |
| Royal Valley and forest maze | `55_GhostHouse` |
| Royal Crypt | `24_Dangeon_2DCave` |
| Cloud Tops and beanstalk clouds | `50_TaruTaru_AfterRescue` |
| Palace of Winds | `57_Dangeon5_CatFish` |
| Minibosses and the alternate ambush cue | `25_Dangeon_BossMiddle` and `71_Dangeon7_EntranceBattle` |
| Dungeon guardians, including both rooms inside Mazaal | `26_Dangeon_Boss` |
| Dark Hyrule Castle, towers and bridge | `76_Dangeon_HolyEgg` |
| Vaati’s appearance and takeover | `77_LastBoss_DemoText` |
| Vaati Reborn and Vaati Transfigured | `69_Dangeon7_Boss_event` and `78_LastBoss_Appear-Battle` |
| Zelda’s rescue | `20_MarineSing` |
| Sanctuary after the revelation and the castle escape | `58_DefeatLoop` |
| Vaati’s Wrath, including both arms | `LastBossFinal` |
| Victory, wish and credits | `79_LastBossWin`, `80_Demo_AfterLastBoss` and `82_Ending` |

## Ocarina of Wind

The [Ocarina](FortMaps.md#rooftop-and-fast-travel) plays `Ocarina_Sakana` once per performance. The tune responds to mute and uses the effects volume. The room theme keeps its position while Link plays. Taking a hit or leaving the room cuts the tune short. The local `walk-items-legacy.cjs v37-ocarina-test` check in `proof/src/` uses a friendly Business Scrub so Link can finish playing. It covers repeated use, mute, effects volume, indoor position and heading, outdoor travel and cancellation across all three game speeds.

## Transitions and checks

The game keeps one active recording across adjoining rooms with the same theme. Scripted pauses take priority over encounter updates. Changing rooms while muted selects the correct theme for unmute. Each phonograph Play starts the selected recording from the beginning.

For looping music the browser schedules the original sample range in Web Audio. The first pass starts at zero. After the last source frame, playback returns directly to the recorded loop start. An empty loop field means play once. A numeric zero means loop from the beginning. Four MP3s decode with 11–18 extra frames, so the player uses the source end instead of the compressed file duration.

The registry stores measured integrated loudness from FFmpeg’s EBU R128 analysis. Each track keeps a constant gain during playback. Recordings between −17 and −13 LUFS retain their original relative level. Louder recordings receive up to 4 dB of attenuation and quieter recordings receive up to 6 dB of lift. The Ocarina uses the separate effects player.

### Local verification

The tools below live under the ignored `proof/src/` folder. For the gameplay checks set `PICORI_RELEASE` to the absolute path of `src/`.

| Check | Result |
| --- | --- |
| `music-roles-test.cjs` | 540 registered rooms checked against the USA source. 503 use the area default and 37 have explicit scene, room or local theme overrides. Save checks cover the sanctuary revelation, Vaati’s forms, the rescue pause, the escape and the credits. |
| `music-la-audit.cjs --decode` | Compared the catalog, BFSTM headers and WAVs for 117 source pairs. Chrome decoded all 57 shipped recordings. The sample comparison at each of the 51 loop boundaries passed, including 44 tracks with intros and seven that loop from zero. The remaining six play once. |
| `music-live-audit.cjs` | The Fairy theme crossed from the end at frame 541642 to frame 157696 on one live source. The browser measured audio on both sides. Also checked delayed loads, mute, volume, ×5 timing, adjacent rooms, cutscene silence and phonograph controls. |
| `music-test.cjs`, `town-games-test.cjs` | Verified playback fallback, file paths, battle saves, victories, music selection and all 52 phonograph entries, including the five one-shots. |

The [Pages workflow](../.github/workflows/pages.yml) collects the named recordings from the registry. Source WAVs, test tools and comparison files stay outside the published client.

## Action effects in the working game

The ranch key scene now uses LA door-open and door-close samples rather than the Rupee chime. Melari's mine opening uses the rock-slide sample. Goron digging, work impacts and the falling wall use the supplied digging, rock-slide and rock-crash samples; Biggoron's shield bite uses the Dodongo eating sample. The Goron Cave chests use the native treasure-box opening sound. These names are mapped in `src/game.js`, and the WAVs live under `src/audio/effects/`. Playback continues through the shared effects volume and mute controls. The seven added or reused WAVs were checked for RIFF/WAVE headers; the affected JavaScript files passed `node --check`.
