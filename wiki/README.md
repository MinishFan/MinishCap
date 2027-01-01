# MinishCap wiki

[Play](https://minishfan.github.io/MinishCap/) · [Repository overview](../README.md)

## Playing

* [Controls and saves](Controls.md) covers equipment, gamepads, touch input, difficulty, speed and moving a save between devices.
* [Install the game and play offline](OfflinePlay.md) explains the optional download, updates and how to keep your save.
* [Enemy guide](EnemyGuide.md) explains attack warnings, dodges, item counters and what to do when an enemy grabs Link.
* [Boss fights](BossFights.md) shows when to dodge, which item to use and where to strike, with links to gameplay clips.
* [Illustrated walkthrough](https://minishfan.github.io/walkthrough/) follows all 161 story chapters and the postgame.
* [Postgame DLC events](DLC.md) lists optional stories after Vaati, starting with Gorman’s third Oracle rental.
* [Digging Caves](DiggingCaves.md) lists all 13 entrances, chest locations, fusion requirements and help for stranded saves.
* [Version 36 chest and dialogue guide](Completion36.md) covers 212 permanent chests, 213 answer choices, Pico Bloom research and the completed save.
* [Version 35 route ledger](Route35.md) lists the story and postgame trips, Kinstone IDs and all 50 heart rewards in collection order.

## Development

* [Returning to play after cutscenes](CutsceneReturns.md) covers restored scenery, NPCs, enemies, interactions and the checks for each region.

[Find a task in the contributor checklist](TODO.md). Each item includes a starting point and a way to check the result.

Start with [how to contribute](../README.md#contribute), the [project license](../LICENSE) and the [contributor instructions](../AGENTS.md). The [development index](Development.md) collects the detailed guides and work completed through version 35.

| Topic | Guides |
|---|---|
| Controls and movement | [Input reference](ControlsReference.md) · [Heights and crossings](Heights.md) · [Entrances](Entrances.md) · [Arena retries](ArenaRetries.md) |
| World and art | [Map coverage](Maps.md) · [Overworld](WorldDesign.md) · [Dungeons](DungeonDesign.md) · [Interiors](InteriorDesign.md) · [Assets](Assets.md) · [Character animation](CastMotion.md) |
| Dungeon walkthroughs | [Deepwood Shrine](DeepwoodWalkthrough.md) · [Cave of Flames](CaveOfFlamesWalkthrough.md) · [Fortress of Winds](FortressWalkthrough.md) · [Temple of Droplets](DropletsWalkthrough.md) · [Palace of Winds](PalaceWalkthrough.md) · [Dark Hyrule Castle](DarkWalkthrough.md) |
| Optional content | [Side quests](Optional.md) · [Heart pieces](HeartPieces.md) · [Fusion rewards](FusionRewards.md) · [Figurines](FigurineTour.md) · [Mirror Shield](MirrorTour.md) |
| Verification | [Main playthrough](Playthrough.md) · [Route tests](TourTesting.md) · [Progress log](Progress.md) · [Release history](Release.md) |

Historical reports describe the full development workspace. Paths beginning with `proof/` identify local files such as screenshots, comparison pages and test logs. These files are excluded from Git. Use the [current setup](../README.md#run-locally) to run the game from a fresh clone.

## Project layout

| Location | Purpose |
|---|---|
| [src/index.html](../src/index.html) | The playable entry point. Its scripts load in a defined order. |
| [src/game.js](../src/game.js) | Game loop, input, camera, audio routing and checkpoint handling |
| [src/terrain.js](../src/terrain.js) | Walking, movement masks and tap paths |
| [src/guide.js](../src/guide.js) | Easy mode guidance |
| [src/inventory.js](../src/inventory.js) and [src/save-files.js](../src/save-files.js) | Equipment, menus and save transfer |
| [src/vendor](../src/vendor) and [src/audio](../src/audio) | Renderer, model data, license, music and sound effects |

Use the [local launch instructions](../README.md#run-locally) after editing. Keep runtime references relative to `index.html` and match the case of each filename.

Check the title screen, start the game, open Settings and try a save export. Saves stay in the player's browser. Test imports in a disposable browser profile.
