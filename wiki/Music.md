# Location music

[Wiki](README.md) · Local track list (`proof/assets/LA-Assets/music/Tracks.csv`) · [Music selection](../src/game.js) · [Room transitions](../src/world.js)

The game assigns 32 location and scene cues across 473 registered rooms. The download contains 54 music files in total, including the additional selections for the [town phonograph](TownGames.md#market-and-music-room). The USA area definitions (`proof/assets/GBA-assets/tmc-master/src/data/areaMetadata.c`) and scene scripts determine when the location or music role changes. The audio comes from the supplied Link’s Awakening WAV library. These are LA counterparts for the Minish Cap settings. The names below match the files exactly, including the spelling of `Dangeon`.

## Themes

| Location or event | LA track |
|---|---|
| Opening in Link's home | `04_House_First` |
| First field trip and early north road | `06_Field_First` |
| Hyrule Field, Lon Lon Ranch outside, Lake Hylia and field routes | `10_Field_Normal` |
| Picori Festival | `18_GameShop` |
| Hyrule Town on return | `11_Meve` |
| Hyrule Castle and garden | `38_Dangeon_Castle` |
| Minish Woods and Deepwood approach | `12_StrangeForest` |
| Minish Village and Melari's Mines | `42_AnimalVillage` |
| Houses, Minish homes and ranch house | `19_House` |
| Lon Lon Stable | `43_GoatHouse` |
| Rem's shop and workbench, Syrup's hut | `15_Shop` |
| Great Fairy and fountains | `16_Fairy` |
| Dojo and Grayblade | `PanelShadowLink` |
| Caves, Minish cracks, Armos interiors and the guard scene | `22_Cave` |
| Deepwood Shrine | `23_Dangeon1_TailCave` |
| Mt. Crenel | `50_TaruTaru` |
| Summit rain passage | `RecorderField_TaruTaru` |
| Cave of Flames | `72_Dangeon7_TurtleRock` |
| Elemental Sanctuary approach | `44_DreamShrine_Entrance` |
| Elemental Sanctuary | `46_DreamShrine` |
| Ezlo's memory | `07_Owl` |
| Vaati's appearance and takeover | `77_LastBoss_DemoText` |
| Castor Wilds | `RecorderField_FushigiNoMori` |
| Wind Ruins | `62_Dangeon6_TempleOfFace` |
| Fortress of Winds, its approach and rooftop | `67_Dangeon7_TowerOfEagle` |
| [Temple of Droplets](TempleOfDroplets.md), B1 through B3 | `52_Dangeon4_BasinAngler` |
| Royal Valley and forest maze | `12_StrangeForest` |
| Castle tunnels, graves and Veil Falls caves | `22_Cave` |
| Royal Crypt | `62_Dangeon6_TempleOfFace` |
| Veil Falls and summit | `50_TaruTaru` |
| Cloud Tops and tower roof | `44_DreamShrine_Entrance` |
| King Gustaf’s apparition, Wind Tribe Tower and the Wind Element ceremony | `46_DreamShrine` |
| Palace of Winds | `67_Dangeon7_TowerOfEagle` |
| Dark Hyrule Castle, towers and bridge | `38_Dangeon_Castle` |
| Vaati Reborn, Transfigured and the two arm rooms | `26_Dangeon_Boss` |
| Escape with Zelda | `77_LastBoss_DemoText` |
| Vaati’s Wrath | `LastBossFinal` |
| Victory, the wish and the staff roll | `79_LastBossWin`, `80_Demo_AfterLastBoss`, `82_Ending` |
| Minibosses and scripted ambushes | `25_Dangeon_BossMiddle` |
| Bosses, including the Gyorg Pair and both rooms inside Mazaal | `26_Dangeon_Boss` |

## Transitions and checks

Rooms with the same theme keep the current playback position. Changing location while muted selects the new theme for unmute. The intro plays once and the loop starts at the sample listed in the local catalog. Boss and ambush saves use the active encounter flags. Defeating a guardian returns to the location theme. Scripted silences take priority during the reunion.

Run `node src/music-test.cjs` to check the file paths and loop samples, every room mapping, area changes, mute, volume, restored encounters and victories. The Node test simulates the audio player. Check the WAVs in the browser (`proof/src/test.html?musicCheck=1#road`) to load each file up to playable data without playing it. The tab title changes to **PASS** on success.

The packaging script (`proof/src/release.py`) recognizes both named scene cues and names with loop samples. The local music test checks 28 named cues without creating a release.
