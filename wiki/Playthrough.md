# From Link’s bedroom to the ending

> These notes cover the original development workspace. Test tools, builds and visual references under `proof/` are local only. See the [current setup](../README.md#run-locally) and [wiki](README.md) for a fresh clone.

[Wiki](README.md) · [Play on GitHub Pages](https://minishfan.github.io/MinishCap/) · [Release history](Release.md) · Test runner (`proof/src/playthrough.cjs`) · Save checks (`proof/src/verify-playthrough.cjs`)

## All 44 pieces and 100 matches · Version 20

[Follow the complete route](Completion.md) · Check the ledger (`proof/src/run-v20/verification.log`) · Download the finished adventure (`proof/release/The-Minish-Road-44-100.json`)

The New Game run used Easy at 5× and reached chapters 1 through 161 in order. The story (`proof/src/run-v20/story-verification.log`) ends with four pieces and ten matches. The 22 postgame legs add 40 pieces and 90 matches. The last two rewards were the Carlov Medal and music-house Piece of Heart. Link returned to his bedroom with 19 full hearts. The game’s own import code checked the export (`proof/src/run-v20/import.log`) in the packaged game.

The packaged story check (`proof/src/run-v20-release/verification.log`) also began with New Game. Its controls needed two corrections. On Mt. Crenel the runner now walks back to the mushroom before repeating an interrupted pull. In the Fortress it approaches the lock again after a death. Each retry loaded the previous leg of that run. See the opening log (`proof/src/run-v20-release.log`), mountain retry (`proof/src/run-v20-release-mountain.log`) and Fortress through credits (`proof/src/run-v20-release-fort.log`).

The packaged postgame (`proof/src/run-v20-release/tour-check.log`) finished at 1,394,988 ticks with 35 total deaths. The second import (`proof/src/run-v20-release/tour-import.log`) confirmed the same 44 pieces, 100 matches, 136 figurines and both awards. Both runs logged 126 samples without an Easy target. See the [limitations](Completion.md#what-the-checks-prove).

## Hearts and fusions at Easy 5× · Version 19

The release replay started at the opening and used the exports from that same journey. The save verifier (`proof/src/run-v19-release/verification.log`) checked 161 ordered chapters, 160 earned starts, 363 rooms, 552,724 simulation ticks and 44 deaths. The ending record (`proof/src/run-v19-release/ending.json`) contains four Pieces of Heart and nine full hearts. After Vaati, ten ending scenes and 25 credit cards, the game returned Link to bed at (93,72).

The runner log (`proof/src/run-v19-release.log`) includes a failed attempt at the Temple of Droplets. After a death the leaf remained ahead of Link. The runner now swims back to it before using the Gust Jar. It resumed from the preceding Fortress export. In the Palace of Winds the runner breaks the entrance pot for a recovery heart and avoids both Bombarossas. The runner used no chapter selection. A subsequent change assigned cave music to the optional Woods crack, which is outside the story route.

There were 126 samples without guidance targets among 379,377 checks. They occurred during eleven objectives, mostly in Dark Hyrule Castle. The [room coverage checks](Optional.md) use the earlier version 19 clear (`proof/src/run-v19-final/ending.json`) for the 363-room baseline. The combined reward test (`proof/src/combined-v19.log`) is separate. Its prepared approaches and prior fusion flags verify persistence, with no claim of an uninterrupted 100% run.

## Optional routes and a new clear at Easy 5× · Version 18

The staged run (`proof/src/run-v18-final.log`) began in Link’s bedroom and reached all **161 chapters in order**. It continued from its own exported saves between legs. The save verifier (`proof/src/run-v18-final/verification.log`) checked the links between exports, 160 earned chapter starts, all 363 visited rooms and 31 deaths with recovery. The run lasted 539,190 simulation ticks. It reached Vaati, completed ten ending scenes and 25 credit cards, then returned Link to his bed at (93,72) with nine hearts.

The Fortress replay now checks which side of the room boundary Link reached before tapping again. It breaks both skulls on the west gallery and takes the marked south drop. The final replay began again at the opening. It used no chapter selection or prepared reward states. Of 366,998 guidance samples, 110 lacked an active target during the same tile and combat waits recorded in version 16.

The final save record (`proof/src/run-v18-final/ending.json`) contains the same four [heart pickups](HeartPieces.md) and room set as version 16. The [optional checks](Optional.md) use separate saves. They cover local movement in the other playable rooms, individual reward flags, puzzle controls and return routes. The optional rewards are absent from this main story save.

## Roc’s Cape at 5× · Version 17

The staged game resumed two saves earned in the version 16 run. From Cloud Tops it crossed the Palace of Winds and defeated Gyorg (`proof/src/run-v17-cape/palace.log`), reaching **141 · Four Elements**. From the throne room it climbed the castle towers (`proof/src/run-v17-cape/castle.log`) through chapter 154. Both runs used Easy mode at 5×. The Palace, Gyorg and tower exports matched the updated local game byte for byte.

The movement tests (`proof/src/palace-motion-test.cjs`) also checked standing takeoff, braking, midair turns and the long jump in room 33 at 1×, 2× and 5×. See the jump and landing (`proof/src/cape-jump.png`).

## Easy mode at 5× · Version 16

A new game reached **161 · The End** in Inventory order without chapter selection. The route log (`proof/src/run-v16-stage.log`) covers **363 rooms**, 35 deaths and recoveries, all three Vaati fights, 25 staff cards and the return to Link’s bedroom. **Continue exploring** and a cold reload both put Link beside the bed with nine hearts and his final equipment. The [ending](Ending.md) has its own replay entry.

The runner sends keyboard, tap, aim and dialogue inputs through the game scripts. At 5× it uses the production `advanceGame` clock, grouping five simulation ticks per 60 Hz frame for held input and timed waits. It also supplies shorter frames for precise actions. The verifier checks the clock against elapsed simulated time for every leg. The run is automated and uses controlled random choices. Chromium separately tested controls, save imports, reloads and four live arrow placements (`proof/src/guide-x5.png`).

The staged run (`proof/src/run-v16-stage/ending.json`) took 541,360 simulation ticks. The source run (`proof/src/run-v16/ending.json`) produced the same chapter and room transitions, dialogue log, deaths, target history and final save. All 14 exports passed validation. The last staged record has SHA-256 `567a7e87b8122aabbd8b1956c3af77978e508baccaaba688b6b1e6416cc61cbd`.

All 21 staged regression suites (`proof/src/staged-v16.log`) passed, including live arrow checks for early puzzles and combat (`proof/src/guide-early-test.cjs`), Castor Wilds (`proof/src/guide-wild-test.cjs`), the Temple through Gyorg (`proof/src/guide-late-test.cjs`) and the castle through Vaati (`proof/src/guide-castle-test.cjs`).

The guide recorded 368,978 samples across **1,073 combinations of chapter, room and objective**. Five samples directed the player to Inventory. In 110 samples the guide had no active target. These occurred during two tile-board waits (64), castle encounter transitions (45) and the Spiny Chuchu encounter (1). The longest single wait was 32 simulation ticks, about 0.11 seconds at 5×. The guide hides while it waits for the next target. Separate checks verify specific puzzles, enemy positions and vulnerable body parts. The route uses scripted inputs, so coverage does not establish that every optional detour can be completed by walking directly toward the marker.

* A player short of Rupees at the Grip Ring merchant can [return to the purple Rupee chest](Ascent.md). Climbing still requires the ring.
* The replay now stops targeting defeated enemies after a restart, goes around the spikes at the Palace bomb switch, aims at Gyorg’s moving eye and retries Vaati’s active phase after a death.
* The [chapter 47 lesson](Sanctuary.md), the [library rafters](Droplets.md), the [Palace](PalaceOfWinds.md) and [Dark Hyrule Castle](DarkHyruleCastle.md) have separate checks for selecting clone panels.

### Reproduce the release run

Use an empty output directory under `src/`. From the workspace root in PowerShell, run the following commands.

```powershell
$env:PICORI_RELEASE = (Resolve-Path release/staging).Path
$env:RUN_DIR = 'run-easy-review'
$env:PLAY_EASY = '1'
$env:PLAY_SPEED = '5'
node src/playthrough.cjs ending
node src/verify-playthrough.cjs
node src/sky-browser-test.cjs
node src/guide-browser-test.cjs
```

## Release 13 result

**Passed on 27 December 2026.** All **161 chapters** appeared in Inventory order during a single new-game campaign on the staged build. The run covered **363 distinct room IDs** in **526,780 updates**, with **35 deaths and recoveries**. The first chapter is available at New Game. The other 160 all have an earned start. All 17 `*-rom-test.cjs` suites passed alongside the focused movement, save, boss and ending tests.

After the second bell, Link defeated the three Darknuts with 9,656 ticks to spare. Link reached the rooftop with five hearts and 23 arrows, died once in the Reborn fight and continued through Transfigured, the rescue, escape and Wrath. The ending checked ten scenes, thirteen dialogue entries including the save prompt, and all 25 staff cards. **161 · The End** appeared at update 514,288. That build returned to **153 · The Bells** after the credits. The last row records that earlier behavior.

| Leg | Saved chapter | Room ID | Total updates | Leg updates | Deaths | Hearts | Bombs | Arrows | Rupees |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| opening | 12 | shrine | 16275 | 16275 | 0 | 1 | 0 | – | 0 |
| earth | 18 | shrineEntry | 42175 | 25900 | 3 | 4 | 0 | – | 21 |
| mountain | 34 | flames | 86199 | 44024 | 3 | 2 | 5 | – | 11 |
| fire | 41 | flames | 120535 | 34336 | 1 | 5 | 6 | – | 119 |
| wild | 68 | fortress | 182676 | 62141 | 3 | 5 | 5 | 23 | 62 |
| fort | 89 | h96_3 | 269481 | 86805 | 8 | 2 | 4 | 30 | 94 |
| water | 102 | lake | 335366 | 65885 | 13 | 7 | 2 | 30 | 130 |
| clouds | 125 | h112_49 | 378529 | 43163 | 1 | 5 | 8 | 24 | 102 |
| palace | 139 | h113_0 | 429652 | 51123 | 0 | 8 | 3 | 30 | 129 |
| gyorg | 141 | h49_0 | 438705 | 9053 | 0 | 9 | 3 | 30 | 129 |
| castle | 147 | h136_0 | 457630 | 18925 | 0 | 4 | 9 | 30 | 99 |
| throne | 150 | h136_23 | 469624 | 11994 | 0 | 4 | 8 | 29 | 179 |
| towers | 154 | h137_0 | 496082 | 26458 | 2 | 5 | 7 | 23 | 191 |
| ending | 153 | h141_0 | 526780 | 30698 | 1 | 6 | 7 | 23 | 186 |

The source and release runs recorded the same room and chapter transitions, dialogue log and final save. One Wind Ruins death occurred one update later in the staged run. Both runs recovered in the same room.

The release test log (`proof/src/run-release.log`) lists chapter transitions and the final test record (`proof/src/run-release/ending.json`) contains the exports and route history. The record is a test artifact, separate from the game download. Its SHA-256 is `0ae830daa8aaa493a04a923ef107d38cba95251538d9962c898aa51cd0445e7e`.

## How the run works

The automated test starts a new game, watches the approach to Smith’s house and plays from Link’s bedroom. It uses the opening portion of the existing story test (`proof/src/test.js`) up to the shrine. The remaining routes use keyboard actions, tap targets, facing and dialogue choices (`proof/src/run-inputs.js`). Chapter selection throws an error. At **47 · Two Links**, the test finishes Ezlo’s explanation and immediately solves the south switches.

Each of the 14 legs ends by saving and round-tripping the game’s export through its import validator. The next process restores that exact current save, including health, equipment, defeats and unlocked chapters. A SHA-256 digest links each record to its predecessor. The verifier checks the accumulated event and death logs, the order in which the chapters first appeared, the earned chapter starts and the clear save. Deaths are part of the run. The totals count damage that took health from positive to zero during a game update.

The test runs the game scripts on the CPU with rendering and audio disabled. It controls randomness, reads live positions to aim attacks and sometimes calls the same action that an Inventory button invokes. Most routes tick at 60 Hz. The opening test also advances time in longer steps. Counts below are game updates, not elapsed seconds. The Chromium test (`proof/src/sky-browser-test.cjs`) separately exercises the production UI, local storage reloads, floor maps and the fractional heart display.

## Route

| Inventory chapters | What the run checks |
| --- | --- |
| 1–12 | Bedroom, sword delivery, festival, castle attack, Minish Woods, Ezlo, the village and the approach to the shrine. |
| 12–18 | [Deepwood Shrine](RunEarth.md), including the barrel, Gust Jar, Big Green Chuchu, first Element and exit warp. |
| 18–34 | [Mt. Crenel](RunMountain.md), the first fusion, crest, bottles, beans and Melari’s Mines. |
| 34–41 | [Cave of Flames](RunFire.md), Cane, carts, Gleerok, Fire Element and recovery. |
| 41–68 | [Two Links, Rem and Castor Wilds](RunWild.md), including the boots, Bow, three statue fusions and Wind Ruins. |
| 68–89 | [Fortress of Winds, Mazaal and the library](RunFort.md), the Mysterious Wall, Flippers and temple entrance. |
| 89–102 | [Temple of Droplets](RunWater.md), both ice puzzles, Lantern, Big Octorok, Water Element and Gustaf. |
| 102–125 | Royal Valley to Cloud Tops (`proof/src/run-clouds.js`), including Stockwell’s bombs, garden patrols, hidden ladder, third blade, cemetery switches, Royal Crypt, Veil Falls, five fusions and the tower. |
| 125–139 | [Palace of Winds](RunPalace.md), the Cape, moving platforms, three-Link puzzles, falling key, Wind Corridor, Darknut, Compass, Map and ascent to the Gyorgs. |
| 139–141 | [Gyorg Pair](RunGyorg.md), Wind Element, Heart Container and the return to the tower. |
| 141–147 | Third sanctuary visit (`proof/src/run-castle.js`), Four Sword, stained glass, staff, prison, King Daltus and the King’s Key. |
| 147–150 | Throne room and balconies (`proof/src/run-throne.js`), courtyards, wind crossings and bridges. |
| 150–154 | [Towers and bells](RunTowers.md), four tower keys, Big Key and three Darknuts. |
| 154–161 | [Vaati](VaatiBoss.md), Zelda’s rescue, escape, both arms, reflected volley, [restoration and credits](Ending.md). The ending inputs (`proof/src/run-ending.js`) check the room sequence, dialogue IDs, staff cards and Save choice. |

## Fixes found during the run

* **Export after the Mysterious Wall.** The library route could finish while its own export failed validation. The fusion registry now includes the wall and checks the offer and event together. The wall regression (`proof/src/flippers-wall-test.cjs`) covers both pending and completed states.
* **Pits.** The USA player code takes two of eight health units per heart and grants 32 frames of protection on a damaging fall. A fall that leads to another room has its own transfer. The fall tests (`proof/src/fall-cost-test.cjs`) check these separately, including lethal falls and reloads. Fractional health is visible on the HUD.
* **Palace of Winds.** The motion tests (`proof/src/palace-motion-test.cjs`) cover the west ledge, Cane landing and Cape flight near the clouds. A fence separates the arrow switch in 32 from the route to the Map. **132 · The West Passage** now starts when Link returns with the falling key through 23 or 26. The puzzle test (`proof/src/palace-puzzles-test.cjs`) checks the reload and later Map visit. The internal save ID is unchanged.
* **Castle wind crossings.** The balcony tests (`proof/src/dark-flight-test.cjs`) check both directions, upper landings and an early descent.
* **Vaati Transfigured.** The boss tests (`proof/src/vaati-boss-test.cjs`) cover the rock and floor attacks, blocked pads, item drops and an empty quiver. Break the patches with the sword, a bomb or a Light Arrow. The Gust Jar still removes dark coverings in the earlier Reborn fight.

## Repeat the route

Run from the workspace in PowerShell. The runner writes its own test records under `src` and leaves browser saves alone.

```powershell
$env:PICORI_RELEASE = (Resolve-Path release/staging).Path
$env:RUN_DIR = 'run-release'
node src/playthrough.cjs
node src/verify-playthrough.cjs
node src/sky-browser-test.cjs
Remove-Item Env:RUN_DIR
node src/sky-browser-test.cjs
```

The first browser check imports the completed test save into a disposable browser profile. It reloads, checks the active chapter and all chapter buttons, then walks north on the bridge. The second runs the independent UI and health checks.

Omit `PICORI_RELEASE` to test the source scripts. For a shorter diagnostic after an earlier run, `node src/playthrough.cjs palace clouds` reads the earned Cloud Tops export and plays through the Palace. Rerun the subsequent legs before verifying the complete chain.

## Scope

This is a deterministic main-story test. The separate ROM audits compare extracted data and specific mechanics. The run does not cover every optional quest, every drop or random pattern, physical controllers on every platform, or frame-by-frame visual and dialogue parity with the cartridge.
