# Implementation and test log

> These notes cover the original development workspace. Test tools, builds and visual references under `proof/` are local only. See the [current setup](../README.md#run-locally) and [wiki](README.md) for a fresh clone.

## The Wish and illustrated credits

Compared the [ending](Ending.md#the-wish-and-farewell) with the video and the supplied USA scripts. Corrected Link’s starting position, both cap sequences, Zelda’s prayer, the castle staff’s reactions and Ezlo’s departure. Replaced the text roll with nine pictures. The local browser checks covered both save choices, chapter replay, a skip, continuing and reloading beside the bed with Ezlo and the Boomerang. A separate ×5 recording from chapter 160 reached the same bedroom with its finish time preserved.

## Linting and regression checks

The [local and pull request checks](Development.md#lint-coverage) passed on a clean local install. After the JavaScript and CSS cleanup, the full ×5 replay matched all 2,395 checkpoints across 370 rooms, 1,500 dialogue pages and 25 credit cards. It returned to the bedroom at `00:36:05.04` with no position differences. The local report is `proof/src/lint-replay-audit.json`.

## Version 36 · 29 December 2026

The [optional chest and dialogue audit](Completion36.md) continued the previous save through all 111 outstanding permanent chests. It also checked 213 dialogue answers in separate branches. The fixes cover inaccessible boxes, the return minecart, Kinstone displays, inventory limits, missing replies, the bedroom rest and three Pico Bloom handoffs.

## Version 35 · 29 December 2026

The Easy ×5 run started at New Game and reached every chapter before continuing through 21 postgame trips. The [ledger](Route35.md) records all 44 pieces, six full Heart Containers, 100 fusions and 136 figurines. Link returned to bed at (94,70) with 20/20 health, the Mirror Shield, Tingle Trophy and Carlov Medal. The completed save (`proof/release/The-Minish-Road-v35-complete.json`) passed read-back (`proof/src/save-readback-v35.log`) and Chrome import (`proof/src/v35-browser-import.log`).

Fixed the missing Easy targets on Gregal’s route, a repeated path search beside the school teacher and the scroll check that blocked newsletter delivery. The school comparison (`proof/src/side-quest-school.png`) and post office comparison (`proof/src/side-quest-news.png`) show the same views in both builds. The [field quests](FieldQuestTour.md), [town quests](SideQuestTour.md), [Mirror Shield](MirrorTour.md) and [figurine ledger](FigurineTour.md) give the route and results.

### Characters, enemies and bosses

The [cast review](CastMotion.md) covers the story and festival cast, residents and animals, enemies, minibosses and all six dungeon bosses plus Vaati. The gallery (`proof/src/cast-motion-comparison.html`) includes 131 pairs and three synchronized motion clips. The browser checks (`proof/src/cast-gallery.log`) exercised all views and 96 paired frame selections.

The rig checks (`proof/src/cast-motion-test.log`) sampled 486 clips across 99 non-player rigs. Room comparisons (`proof/src/cast-design-audit.log`) matched version 34 at 760 actor and interaction records, 1,198 rigged scene roots and 1,006,936 movement samples. The separate USA data check (`proof/src/cast-design-rom.log`) verified 540 registered rooms. The fresh Easy ×5 replay (`proof/src/verified-cast-final.log`) completed 161 chapters in order and returned to bed. The replay driver used a wider sidestep in the Temple of Droplets. See [the verification notes](CastMotion.md#verification) for the initial timeout and coverage limits.

## Version 34 · 29 December 2026

The [interior review](InteriorDesign.md) covers 118 rooms in 125 pairs of views (`proof/src/interior-design-comparison.html`). Smith’s tool rack now clears the walking lane. Melari’s side rooms fit the original workshop, dining and sleeping layouts. The USA cartridge check (`proof/src/indoor-design-rom.log`) verified 45,153 layer cells in the changed rooms. All 106,188 movement checks and 199 actor and interaction records (`proof/src/indoor-design-audit.log`) matched version 33.

All 13 local checks (`proof/src/indoor-design-tests.log`) and 16 packaged checks (`proof/src/staged-v34.log`) passed. [Published version 34](Release.md#version-34--29-december-2026) completed a fresh Easy ×5 replay (`proof/src/verified-v34.log`) through 161 chapters and 370 rooms. All 18 live script hashes (`proof/src/live-v34.log`) matched the ZIP.

## Version 33 · 29 December 2026

The [dungeon and cave review](DungeonDesign.md) includes [72 pairs of views](DungeonDesign.md#before-and-after), a direct USA map check (`proof/src/dungeon-design-rom.log`) and a runtime comparison (`proof/src/dungeon-design-audit.log`). Scenery changed in 399 rooms. The original source layers, movement grids and walking heights matched in 539 room states. In Castor Wilds, [completed jumps now set the retry position](DungeonDesign.md#returning-after-a-fall-in-battle) so a revived Eyegore cannot trap Link behind the northern cave.

[Published version 33](Release.md#version-33--29-december-2026) completed a fresh packaged Easy ×5 replay (`proof/src/verified-v33.log`) through 161 chapters. All 16 packaged checks (`proof/src/staged-v33.log`) passed and 22 live scripts (`proof/src/live-v33.log`) matched the ZIP.

## Version 32 · 29 December 2026

[Published version 32](Release.md#version-32--29-december-2026) completed a fresh Easy ×5 replay (`proof/src/verified-v32.log`) through 161 chapters and 370 rooms. All nine updated scripts (`proof/src/live-v32.log`) matched the ZIP on the live site.

The [walkthrough review and paired views](WorldDesign.md) cover worn field paths, regional lighting, town signs, woodland planting, water depth and mountain ledges. The Trilby Highlands digging cave now shows its original recessed steps without a second model across the bottom. Outdoor geometry (`proof/src/world-design-layouts.log`) matched version 31 in 15 layouts. See the regression checks (`proof/src/world-design-tests.log`) and character scan (`proof/src/placement-world.log`).

## Version 31 · 29 December 2026

The [Spiny Chuchus guide](FlameEnemies.md#spiny-chuchus-in-easy-mode) now shows the first arrival on landing and follows visible survivors. The [published build](Release.md#version-31--29-december-2026) completed a fresh Easy ×5 replay (`proof/src/verified-v31.log`) with no missing targets across 391,961 samples.

## Version 30 · 29 December 2026

Equip an [empty bottle](BottleCatch.md) on X to catch a loose Fairy with the [native swing](Animations.md#bottle-swing). The loading screen shows a [gold Triforce](Ending.md#the-loading-screen-after-a-clear) after a completed adventure. [Animal collisions](AnimalCollisions.md) and [character placement](CharacterPlacement.md) now account for the occupied floor, moving residents, shop counters and doorway arrivals. The [published build](Release.md#version-30--29-december-2026) passed a fresh Easy ×5 replay (`proof/src/verified-v30.log`) through all 161 chapters and the return to bed.

## Version 29 · 29 December 2026

The [chapter 6 audit](DarkWalkthrough.md) covers the last seven Pieces of Heart, Librari’s full container, the Four Sword return switches, castle puzzles, Vaati and the postgame rewards. The packaged Easy ×5 replay (`proof/src/verified-v29.log`) continued the previous Wind Element save through all 71 connected castle maps and eight chests. The optional checks (`proof/src/dark-optional-checks.log`) use separate saves or supplied prerequisites. The [published release](Release.md#version-29--29-december-2026) passed 35 packaged checks (`proof/src/staged-v29.log`) and three Edge checks (`proof/src/browser-v29.log`).

## Version 28 · 29 December 2026

[All seven sections](PalaceWalkthrough.md) are checked against the supplied USA records and Zelda Dungeon. The expanded Easy ×5 replay (`proof/src/palace-audit-final.log`) continued the previous lake save, recovered from a grate death in room 26, visited all 51 dungeon rooms, opened 14 chests, cleared Gyorg and returned to the Wind Tribe roof. The save chain (`proof/src/palace-walkthrough-verified.log`) reached chapter 141. Optional town, Valley, Veil and Cloud branches have separate checks (`proof/src/palace-walkthrough-regressions.log`). The [published release](Release.md#version-28--29-december-2026) passed 36 packaged checks (`proof/src/staged-v28.log`) and the packaged replay (`proof/src/verified-v28.log`) reproduced the same save history.

## Version 27 · 29 December 2026

The [touch controls](ControlsReference.md#on-screen-controls) support walking and rolling with separate fingers. The D-pad, action buttons and tool tray hide while a controller is connected and return after the last disconnect. Compare the phone views (`proof/src/handheld-controller.png`).

The eight local input suites (`proof/src/multitouch-tests.log`) passed. Two older tests also failed on the unchanged version 26 build. The Boots test now checks the blue Mulldozer loses one of its eight health units. The Gust Jar test starts clear of the Sluggula and checks that no hit interrupts the animation. Both updated tests passed against version 26 as well. [Version 27](Release.md#version-27--29-december-2026) passed all nine packaged suites (`proof/src/staged-v27.log`) and eleven Edge checks (`proof/src/browser-v27.log`). The tests used simulated touch and gamepad input.

## Version 26 · 29 December 2026

The [chapter audit](DropletsWalkthrough.md) lists the missing events and covers all three walkthrough sections. It includes the three library books, both Minish trials, 14 optional heart routes and the return to Lake Hylia. New areas include [two ice rooms in Minish Woods](DropletsEntry.md#north-ice-cave), the [Trilby Fairy Fountain](GoronCave.md#the-trilby-fairy-fountain) and the [Castor Wilds digging cave](CastorWilds.md#returning-with-the-mole-mitts-and-flippers). The fixes also cover the town digging tunnel, charm bottles, Kinstone offers, Temple encounters, lily pad crossings and the Lantern chest.

The [expanded Easy ×5 run](RunWater.md) reached chapter 102 with nine full hearts. The saved history (`proof/src/droplets-treasure-verified.log`) confirms all 41 Temple rooms, all 13 chests, 22 hidden Rupees, the jar Kinstone and both boss rewards. The [68 focused suites](DropletsWalkthrough.md#verification-and-limits) include separate tests for the overworld detours. The [version 26 release](Release.md#version-26--29-december-2026) passed the packaged Temple replay (`proof/src/walkthrough-v26.log`) and live script verification (`proof/src/live-v26.log`).

## Version 25 · 28 December 2026

The [full walkthrough audit](CaveOfFlamesWalkthrough.md) covers all four sections, including both [Mt. Crenel boulder puzzles](Ascent.md#boulder-puzzles), six mountain chests, the red Rupee on the west vine and the optional Kinstone routes. [Version 25](Release.md#version-25--28-december-2026) also fixes early Boomerang use, missing enemies, Gust Jar pulls, the Minish map-room drop, pre-boss pickups and Gleerok’s last sweep.

The new game run (`proof/src/walkthrough-v25.log`) reached the green exit in Easy mode at ×5 with 19 chests across the mountain and dungeon, ten Kinstone halves, eight Pieces of Heart, all four Wind Crests, both shortcut switches and seven full hearts. The game recovered from three deaths. The 41 focused checks (`proof/src/crenel-walkthrough-checks.log`) and older save replay (`proof/src/crenel-legacy.log`) also passed. All 16 release checks (`proof/src/staged-v25.log`) passed. The live game (`proof/src/live-v25.log`) loads all 245 game scripts in order. All 21 updated scripts match the ZIP byte for byte.

## Version 24 · 28 December 2026

[Button remapping and X equipment](ControlsReference.md#equip-an-item-on-x) are in the [published release](Release.md#version-24--28-december-2026). X defaults to the shield, Y to the sword and LB to a second guard control. Selecting a tool in Settings or Inventory changes X. Keyboard H uses that tool by default. Per-browser preferences survive a page reload and leave chapter data intact.

The browser tests (`proof/src/browser-v24.log`) covered the shield lesson, held buttons, keyboard and controller swaps, reloads and touch aiming. The gameplay checks (`proof/src/staged-v24.log`) covered saves, optional trips, combat and bosses. The route tests (`proof/src/controls-v24-dev.log`) repeated the bedroom starts through Deepwood and the Ocarina of Wind.

### Fortress of Winds walkthrough

The [six-section comparison](FortressWalkthrough.md) lists the missing paths and events from the White Sword through Mazaal and the Ocarina of Wind. The Easy ×5 run (`proof/src/fortress-walkthrough.log`) reached checkpoint 75 from the bedroom with no skips or loaded saves. Separate trips (`proof/src/fortress-excursions.log`) verified Pieces #12–17, the early Wind Tribe Tower chests, seven fusions, the return to Smith’s workshop, the Eastern Hills bottle and wallet limits.

[Wiki](README.md) · [Assets](Assets.md) · [Map coverage](Maps.md)

### Deepwood Shrine walkthrough

The [Deepwood walkthrough audit](DeepwoodWalkthrough.md) lists the gaps in the festival, castle departure, route through Lon Lon Ranch, Woods encounters and shrine puzzles. It links the supplied records, comparison renders and uninterrupted Easy ×5 run (`proof/src/deepwood-walkthrough.log`). The route reached the green exit with all 12 shrine chests, the first four Pieces of Heart and five full hearts. A Normal ×1 run also cleared the shrine after exploring the southern hills.

The opening checks (`proof/src/deepwood-opening-checks.log`) and dungeon checks (`proof/src/deepwood-dungeon-checks.log`) cover controls, dialogue, encounters, saving and return trips. Both walkthrough updates shipped in version 24.

## Version 23 · 28 December 2026

* [Ordinary hearts](ItemDrops.md#healing) restore one heart and keep fractional health. Fairies, each Piece of Heart and boss Heart Containers refill all hearts. The inn and Red Potion restore up to five. Compare pickups (`proof/src/healing-comparison.png`) · Healing checks (`proof/src/healing-local.log`)
* Link’s [roll](ControlsReference.md#on-screen-controls) and Roll Attack slide stop at a living enemy on his path. Link can roll away from an overlap or across a bridge over an enemy. The sword can still hit from the near side. Compare two collisions (`proof/src/roll-enemy-comparison.png`) · Movement and combat checks (`proof/src/roll-contacts-checks.log`)
* [Shallow ponds and deep water](Flippers.md#water-access) now have separate movement rules. Link can wade before obtaining the Flippers. Falling into deep water costs a quarter heart and returns him to the last bank. See the North Hyrule Field comparison (`proof/src/water-depth-comparison.png`)
* [Pegasus Boots](Boots.md#clearing-leaves-with-the-boots) scatter the leaves and flowers along a charged dash through Castor Wilds. Clearing a plant leaves the swamp underneath. Compare the first dash (`proof/src/boots-swamp-comparison.png`)

The Easy ×5 playthrough (`proof/src/water-run-depth.log`) reached the Earth Element and exited Deepwood Shrine from a new game. The movement and equipment checks (`proof/src/water-depth-checks.log`) include the library route, the Lake Hylia shore, both levels of the town bridge, controls, items and saves. The water and swamp checks (`proof/src/water-depth-final.log`) cover both banks of the river, deep-water recovery, the original shallow tiles, dungeon crossing puzzles and the cleared swamp.

[Version 23](Release.md#version-23--28-december-2026) passed all 23 staged suites and both browser layouts. The live checks (`proof/src/live-v23.log`) matched the 31 changed files and the order of all 241 external scripts.

## Version 22 · 28 December 2026

* [Water access](Flippers.md#water-access) now requires the Flippers. Bridges, ice, occupied lily pads and marked paths still support Link. Old saves stranded in open water move to dry ground. Compare the river (`proof/src/water-shore-comparison.png`)
* [Roll feedback](ControlsReference.md#on-screen-controls) follows Link’s roll. Holding a sword or shield no longer makes B flash. Compare the buttons (`proof/src/roll-button-comparison.png`)
* [Pegasus Boots](Boots.md#clearing-leaves-with-the-boots) clear grass and shrubs in full-size Link’s path after charging, even before he learns Dash Attack. Each plant scatters leaves and gets one drop check. Compare the two dashes (`proof/src/boots-foliage-comparison.png`)
* [Gust Jar](Mushrooms.md#holding-the-jar-later-in-the-game) suction and Link’s grip stay animated during long holds. A lit lantern moves to his hip until he releases the jar. Compare four late-game locations (`proof/src/gust-comparison.png`)

The controls and item fixes passed 34 local test suites (`proof/src/action-feedback-tests.log`) and five browser layouts (`proof/src/handheld-review.cjs`). Touch and gamepad inputs were simulated. The [water audit](Flippers.md#implementation-and-checks) included both player sizes, shorelines, cave entrances and both dungeon layers. The Easy ×5 playthrough (`proof/src/water-route-v22.log`) reached chapter 102 from the bedroom with no skipped chapters, using earned exports for retries.

All 12 staged checks (`proof/src/staged-v22.log`) passed. The live checks (`proof/src/live-v22.log`) matched 29 changed files and the order of 241 game scripts. [Release notes and downloads](Release.md#version-22--28-december-2026)

## Version 21 · 28 December 2026

The [on-screen D-pad and action buttons](ControlsReference.md#on-screen-controls) support simultaneous movement and item use. The primary buttons follow the X, Y, A, B diamond and show their available actions. The [quest panel](ControlsReference.md#mode-and-speed) and menu quest message appear only in Easy. The Cucco timer, dungeon key count and interaction prompts remain available in Normal.

The browser checks (`proof/src/handheld-review.cjs`) use earned arrivals and synthetic pointer events to check changes of direction, diagonal steering, separate sword and movement holds, cancellation, mode changes and layout. The controls regression results (`proof/src/handheld-tests.log`) cover existing inputs, swimming, sword charging, Cuccos, cape flight and dashing.

All five packaged browser layouts (`proof/src/handheld-v21.log`) and nine regression suites (`proof/src/staged-v21.log`) passed. The completed version 20 adventure (`proof/src/import-v21.log`) retained 19 full hearts and all collection totals after import. [Release details](Release.md#version-21--28-december-2026)

## Version 20 · 28 December 2026

Packaged game checks (`proof/src/staged-v20.log`)

From New Game, the Easy ×5 run reached all 161 chapters, collected 44 Pieces of Heart and made all 100 matches. The verification ledger (`proof/src/run-v20/verification.log`) links 14 story exports to 22 postgame exports. The team used separate branches to investigate problems. No flags, money, equipment or rewards were copied between them.

* Restored the Cane launch below Tingle (`proof/src/tour-field-comparison.png`), the [ranch whirlwinds and cave entrance](GoronCave.md) and the [Veil Falls water passage](WoodsAndVeilTour.md).
* Corrected the [school and inn visitors](TownInteriors.md), [Cucco pickup beside a guard](TownCuccos.md) and [market dust](TownGames.md).
* Fixed Minish home fusion prompts, the garden and North Field approaches, [Mt. Crenel crack exit and mine prizes](Ascent.md) and [Wind Ruins grass recovery](WindRuins.md).

The packaged replay (`proof/src/run-v20-release/tour-check.log`) independently confirmed all 161 chapters, 44 pieces, 100 fusions and the Tingle Trophy. It visited 444 rooms. The reload check (`proof/src/run-v20-release/tour-import.log`) confirmed 136 unique figurines and the Carlov Medal as well.

## Version 19 · 28 December 2026

The [optional route guide](Optional.md) now covers all 44 USA Pieces of Heart and 100 Kinstone IDs. The eleven new heart locations include four dojos, three clouds, two caves, the Ranch Minish Path and the east garden fountain. The 48 additional matches include five later Goron matches. The [treasure guide](FusionRewards.md) and [tunnel guide](FusionTunnels.md) show how to use the revealed paths. The [green cap](Portals.md#after-the-credits) allows shrinking from an existing clear save.

The game now registers 532 room slots, up from 475. The additional room checks (`proof/src/rooms-v19-final.log`) passed for all 168 playable rooms outside the recorded story. The joint export check (`proof/src/combined-v19.log`) used prepared approaches and prior matches. It verifies both totals and the Tingle Trophy on reload. A continuous journey earning both totals remains unverified.

## Version 18 · 28 December 2026

The [published build](Release.md#version-18--28-december-2026) passed 63 suites and a [new Easy 5× story replay](Playthrough.md). Link completed all 161 chapters and returned to his bed. The separate input and reload checks passed in 111 additional rooms.

The [optional route guide](Optional.md) records the rooms, chests and side quests missed in the main run. Separate checks cover the schoolyard, both directions through the new Western Wood and South Hyrule Field rooms, the Cape bell reward, the three-rock puzzle under town, the Veil Falls digging cave and the Palace Wizzrobes. The [heart list](HeartPieces.md) identifies 33 implemented rewards and 11 missing rooms. The [fusion list](OptionalFusions.md) distinguishes 52 matching interactions from the 48 incomplete or missing matches.

[Ezlo’s story in North Hyrule Field](Reunion.md#links-uncovered-head) now shows Link’s complete hair during the conversation and the return jump. The comparison (`proof/src/ezlo-story.png`) includes the supplied screenshot, a rear view, the jump and the landing. The reunion test (`proof/src/reunion-test.cjs`) checked 31 airborne frames and verified the return to the worn bonnet.

## Version 17 · 28 December 2026

The [release](Release.md#version-17--28-december-2026) includes the standing jump, midair steering and updated Inventory instructions. All 25 staged suites (`proof/src/staged-v17.log`) passed. The [staged Palace, Gyorg and tower runs](Playthrough.md) produced the same exports as the local game.

[Roc’s Cape](PalaceMotion.md#using-rocs-cape) now identifies the active binding in Inventory. The movement test (`proof/src/palace-motion-test.cjs`) covers a stationary half-second tap, turning, braking and the long gap from (440,186) at all three game speeds. The Inventory test (`proof/src/cape-inventory-test.cjs`) checked the default, remapped and simulated pad controls at 1280 × 720 and 390 × 844. The Palace, Gyorg and castle tower routes also passed at Easy 5× using the saves earned in the version 16 run.

## Version 16 · 28 December 2026

The [Easy ×5 run](Playthrough.md) started a new game, earned all 161 chapters in order and returned to [Link’s bedroom](Home.md) after the credits. The original THE END artwork (`proof/src/end-home.png`) now appears at **161 · The End**. **47 · Two Links** continues directly to the switches. Replaying the credits stays separate from resuming the saved adventure.

The team reproduced the [low-funds trap at Mt. Crenel](Ascent.md) and verified the trip down to the purple Rupee chest and back. [Guidance](ControlsReference.md#mode-and-speed) now follows changing puzzle targets, moving actors, active enemies, boss weak points and the Inventory button for flights.

[Clone previews](Sanctuary.md#clone-previews) appear on selected panels after the sword reaches full duplication charge. The [formation code](../src/sanctuary.js) keeps each copy on its tile with the native charging pose and animated Ezlo. It restores the same model’s solid materials when the formation completes. [Sword release and cancellation](../src/road-items.js) clear unfinished copies.

The preview checks (`proof/src/clone-preview-test.cjs`) and controller lesson (`proof/src/sanctuary-pad-test.cjs`) passed. Browser comparisons cover two Links (`proof/src/clone-panels.png`) and four Links (`proof/src/clone-review-small.png`). Regression tests covered the ranch cave, Fortress of Winds, library rafters, Temple of Droplets, Royal Valley, Royal Crypt, Veil Falls, Palace of Winds, Gyorg, Dark Hyrule Castle and Vaati. The previews ship with [version 16](Release.md#version-16--28-december-2026). The staged route (`proof/src/run-v16-stage.log`) and source route (`proof/src/run-v16.log`) matched through all 541,360 updates. Chromium verified the guide (`proof/src/guide-x5.png`), the return home, all 161 chapter unlocks and the import of an older completed save.

## Version 15 · 28 December 2026

The [workshop chest](Home.md#workshop-chest) now opens from the south after the sword delivery. The LA lid animates, Link receives 20 Rupees and the open state survives a return from the hall or a save export and reload. The new-game test (`proof/src/home-chest-test.cjs`) checks the USA approach and reward. The optional chest can also be skipped on the route to Deepwood Shrine. [Version 15](Release.md#version-15--28-december-2026) includes this fix on the public Site and in the offline ZIP. The staged build passed a full page reload and re-entry in Chromium.

## Version 14 · 27 December 2026

[Inventory → Settings](ControlsReference.md#mode-and-speed) now offers Normal or Easy and 1×, 2× or 5×. Normal at 1× is the default for new and existing players. The [release notes](Release.md#version-14--27-december-2026) cover the public Site and offline ZIP.

* The [arrow](../src/guide.js) reads the live quest or a room-specific target for [Deepwood and the Palace](../src/guide-shrine-palace.js), [the library quest](../src/guide-library.js), [Temple of Droplets](../src/guide-temple.js), [Royal Valley to Cloud Tops](../src/guide-sky.js) and [Dark Hyrule Castle](../src/guide-castle.js). It does not change story triggers or movement.
* The timing tests (`proof/src/options-test.cjs`) checked all three speeds at 30, 60 and 120 Hz, held movement through the bedroom stairs, pause and hidden-tab behavior, tap travel and single-page dialogue confirmation. Accelerated play uses 60 Hz simulation steps. Input polling and rendering stay at the display rate.
* Chromium checks (`proof/src/sky-browser-test.cjs`) covered settings and sound persistence, the Palace introduction, Normal and Easy after reload, and the arrow at **153 · The Bells** after importing the completed game. The desktop (`proof/src/options-desktop.png`) and phone (`proof/src/options-phone.png`) comparisons used keyboard and simulated gamepad navigation.
* The full Easy run (`proof/src/run-easy.log`) used 1× and the same recorded inputs as the [release playthrough](Playthrough.md). All 161 chapters appeared in order. Room events, dialogue IDs, deaths and the final save matched the release run over 526,780 updates. This checks that guidance leaves the main route playable. It does not grade the direction of every arrow or every optional route.

To repeat the gameplay checks in PowerShell, run from the local `proof/` directory with `PICORI_RELEASE` unset.

```powershell
node src/options-test.cjs
$env:PLAY_EASY = '1'
$env:RUN_DIR = 'run-easy'
node src/playthrough.cjs
node src/verify-playthrough.cjs
node src/sky-browser-test.cjs
Remove-Item Env:RUN_DIR, Env:PLAY_EASY
node src/sky-browser-test.cjs
```

## Version 13 · 27 December 2026

The [main-story playthrough](Playthrough.md) completed all 161 chapters in order, from the bedroom through Vaati and the credits. The staged run visited 363 room IDs and recovered from 35 deaths in 526,780 updates. Each leg continued the preceding export. The final save restored **153 · The Bells** in Chromium with the full chapter list accessible.

The run caught a [fusion save failure](RunFort.md#save-repair), [Palace movement and checkpoint issues](RunPalace.md), wind crossing issues in the [castle](DarkPuzzles.md), incorrect fall damage and a missing source of arrows in the [second Vaati fight](VaatiBoss.md). All 17 USA ROM suites passed. [Published build and checksums](Release.md#version-13--27-december-2026).

## Version 12 · 27 December 2026

[Four Sword through the ending](DarkHyruleCastle.md) adds **142 · Four Sword** through **161 · The End**. The [castle data and route checks](DarkMaps.md) cover 72 rooms, 144 layers, 332 movement samples and 40 fall tile centres. The story checks (`proof/src/dark-story-test.cjs`) cover the ceremony, stained glass, charged beams, King Daltus, the alternate garden entrance and eight castle chests.

The [puzzle tests](DarkPuzzles.md) include a two-way trip through the Minish tunnel and both floors of the grate room. The [encounter tests](DarkEnemies.md) include all ten fights, shutter recovery, all eight tower approaches and the full third-bell timer. The [boss tests](VaatiBoss.md) and [escape and ending tests](Ending.md) cover the three forms, both arms, the rescue, the route with Zelda and the credit choices. See the [render comparisons](DarkArt.md) and [release verification](Release.md#version-12--27-december-2026).

## Version 11 · 27 December 2026

[Palace of Winds](PalaceOfWinds.md) continues from **125 · Palace of Winds** through **141 · Four Elements**. The [map audit](PalaceMaps.md) covers 103 layers, 112 directed crossings and 197 samples of falls. Separate tests exercise the [platforms and cape](PalaceMotion.md), [puzzles](PalacePuzzles.md), [seven encounters](PalaceEnemies.md), treasure and warps (`proof/src/palace-test.cjs`), [Gyorg Pair and Wind Element](GyorgPair.md). See the [render comparisons](PalaceArt.md) and [release verification](Release.md#version-11--27-december-2026).

## Through chapter 125

[From the Water Element to the Palace of Winds](PalaceApproach.md) adds 24 chapter starts. The second infusion unlocks three-Link formations in the new puzzles. The route crosses Royal Valley, the Royal Crypt, Veil Falls and Cloud Tops to the first Palace room. The rooftop return is open. [Continue through the Palace](PalaceOfWinds.md).

[Cartridge checks](SkyMaps.md) cover 41 additional room records, 82 layers, 56,940 collision cells, 456 entity records, 50 tile entities and 881 message entries in the selected banks. The lake and altar script check (`proof/src/sky-story-rom-test.cjs`) verifies 16 command streams. See the [walkthrough and test list](PalaceApproach.md#verification) for the routes played, [six comparison sheets](SkyArt.md) for the 3D views, and the individual area pages for limitations.

## Local story update through chapter 101

[Temple of Droplets](TempleOfDroplets.md) continues from chapter 89 through twelve new checkpoints. It includes the [ice keys, leaf crossings, clone panels and light shutters](TemplePuzzles.md), [Big Blue Chuchu and Flame Lantern](TempleEnemies.md), the [Big Octorok, Water Element and Heart Container](BigOctorok.md), and the return to Lake Hylia.

The ROM check (`proof/src/temple-rom-test.cjs`) compared 41 rooms, 82 layers and 29,392 layer cells with the supplied USA cartridge. It also checked 437 entity records, 65 tile records, 29 transitions, five falls, 70 adjoining screen edges and 24 USA text entries. The passage test (`proof/src/temple-route-test.cjs`) reported 99 checks with no displaced landings or immediate return triggers. The item test (`proof/src/temple-items-test.cjs`) covers both shortcuts, both bomb walls using live bag bombs, the two lower tunnels, repeated two-Link pushes, jumps from both balconies, saved inventory and Lantern replay.

All 29 selected local suites passed. These include the [dungeon checks](TempleOfDroplets.md#verification), earlier Lake Hylia and Fortress routes, town maps, input, sound, save transfer, combat, bombs and the game startup check. The room comparisons (`proof/src/temple-comparison.png`) show the final 3D views beside the static USA maps. The tests cover separate sections and controlled battle inputs. A continuous full-dungeon playthrough and exact frame timing remain unverified.

## Local story update through chapter 89

The [Lake Hylia route](Droplets.md) adds fourteen checkpoints after the Ocarina of Wind. It reaches the playable entrance of the Temple of Droplets.

* [Library](LibraryBooks.md) covers the Forest Minish, Jotori, three borrowers, two fireplaces, movable furniture, the rafters and Sturgeon’s shelving scene. The carpenter’s house and red-roofed house connect the fountain route in both directions.
* [Power Bracelets and cave fixtures](DropletsEntry.md) covers the Cane landing, two moving blades, twenty jars, the Piece of Heart and the submerged Rupee. The two fight managers activate four Mulldozers and two Scissors Beetles in separate rooms. Each room restores its own gate and chest.
* [Flippers](Flippers.md) covers both Gust Jar lily pads, swimming, diving and the three flooded transfers back to town. [Temple entry](DropletsEntry.md#temple-landing) covers the lake portal, two-level entrance, ice blocks, Ezlo hints and return pad.

The town ROM audit (`proof/src/town-rooms-test.cjs`) checks 36,345 cells across 116 layers, 657 actors, 42 tile records, 173 transfers and 24 seams. The Lake Woods Cave audit (`proof/src/flippers-cave-rom-test.cjs`) covers another 7,938 layer cells, eight actors, three tile records and six transfers. The approach test (`proof/src/flippers-approach-test.cjs`) follows the ranch shortcut, both digging walls, 22 excavations, the ladder and the Pegasus Boots tree. The Temple ROM check (`proof/src/droplets-entry-rom-test.cjs`) checks 1,716 layer cells, 16 entities, the floor record and portal transitions. The quest test (`proof/src/droplets-quest-test.cjs`) exercises the passage, battle reloads, chest rewards and island entry. [Route comparisons and scope](Droplets.md#source-and-verification) describe where the browser adaptation differs.

All 40 selected local suites passed. They include a comparison of 62 USA message entries, a tap route from the crest’s north drop to the ice island, and chapter replay from the Temple back to Librari’s passage and forward again. The music check (`proof/src/music-test.cjs`) covers the 28 local cues across 269 registered rooms, including the Lake Woods Cave and Temple tracks.

## Local Hyrule Town update after version 9

Version 11 includes these Hyrule Town activities.

| Activity | Implemented and checked |
| --- | --- |
| [Simon](TownDream.md) | Two available formations, payment, defeat, reload, rewards, healing and the hop off the bed. The independent ROM check covers 570 layer entries, 199 enemy records, both transfers, eight schedules and the prize tables. |
| [Anju](TownCuccos.md) | Ten sets of spawn points, masks, timers, prizes, touch movement, throws and mid-round saves. The first round was completed through normal tap movement. Later prize tests used staged returns. |
| [Carlov and Borlov](TownGames.md) | All 136 figurine records, stake adjustment, lever, collection viewer, duplicates and medal. Both chest-game difficulties, payouts, restarts and cash-out. The phonograph checks cover 52 supplied local tracks. |
| [Kinstones](TownFusions.md) | 109 actor records across 60 partner IDs, including the ranch Goron. Verified both actor formats, pending offers, cancellation, both piece stores, dialogue, reward records and save transfer. Tested lily pads, golden enemies and Joy Butterflies on the connected maps. |

The tests use later flags to exercise content beyond the current route. The source of fusion 49 is in the graveyard. The current town ghost cannot unlock Level 2. See the [limits of the town build](TownInteriors.md#limits-of-this-build) and [fusion destinations](TownFusions.md#data-and-coverage).

USA arena and 3D battle (`proof/src/town-dream-comparison.png`) · Cuccos (`proof/src/town-cucco-comparison.png`) · Market and games (`proof/src/town-fusion-comparison.png`) · Figurine dialogue (`proof/src/town-figurines-dialog.png`) · Outdoor results (`proof/src/town-fusion-rewards.png`)

## Version 9 · 27 December 2026

Download version 9 (`proof/release/The-Minish-Road-v9.zip`) · [Release notes and files](Release.md#version-9--27-december-2026) · [Adventure menu guide](ControlsReference.md#adventure-menu)

The public game updated at 18:35:57 UTC. All 115 release checks passed. The staged game, ZIP, local HTTP preview and deployment archive matched on all 250 game files. The first visit immediately after publication showed a missing Resume key label error. A reload and a second visit both started successfully. The live Inventory, Chapters and Settings checks passed.

### Inventory and dungeon maps

[Guide](ControlsReference.md#inventory-and-dungeon-maps) · Supplied references and Inventory (`proof/src/menu-items.png`) · Desktop (`proof/src/menu-inventory.png`) · Phone (`proof/src/menu-inventory-phone.png`)

Inventory follows the equipment grid (`proof/assets/References/equipment-grid.png`) and quest status (`proof/assets/References/quest-status.png`) references. The twelve tool positions stay fixed as equipment changes. Four bottle outlines sit below them. The current route awards one reusable bottle. Empty, water and mineral water portraits follow the saved contents. Milk shows the remaining servings. Selecting a drink still uses the original gameplay action.

Story items have their own group, with Ezlo, the Jabber Nut and the Grip Ring first when acquired. The four Element slots sit together. Earth and Fire are obtainable on the current route. The heart shows the remainder of the lifetime piece count after complete sets of four, even at 0/4. The save format and healing rules are unchanged.

Deepwood Shrine (`proof/src/menu-dungeon.png`) · Cave of Flames (`proof/src/menu-dungeon-cave.png`) · Fortress of Winds (`proof/src/menu-dungeon-fort.png`)

The button under Link opens the world or dungeon map. Only the dungeon chart shows Small Keys, the Big Key, the Map and the Compass. The browser checks (`proof/src/inventory-review.js`) use different saves for each dungeon. Deepwood has two keys and all three items. The Cave has zero keys and only the Compass. The Fortress has one key, the Big Key and Map. The checks cover every floor. The inventory check (`proof/src/test.html?bag&check#controls`) also covers zero through seven pieces, bottle changes, drinking milk, arrow navigation and returning from the world map.

Edge passed the three floor lists and the close and reopen checks. The comparison uses an 800 × 450 game view. The other views measure 1100 × 680 and 390 × 844. The phone layout was simulated in a browser frame. Ten Node checks passed across heart pickups, bottles, towns, dungeon puzzles, controls and save transfers.

### Save transfers

[Import and export instructions](ControlsReference.md#import-and-export-saves) · Chapters (`proof/src/menu-chapters.png`) · Settings (`proof/src/settings-comparison.png`) · Confirmation (`proof/src/save-confirm.png`)

**Import save** and **Export save** share the footer in Chapters and Settings. The [JSON file](../src/save-files.js) carries the last checkpoint and the full chapter archive together. Export leaves the autosave where it was. Import starts on Cancel, shows the incoming chapter and any later progress, and reloads only after the player selects **Replace save**. The device keeps its own audio and input preferences.

An isolated Edge profile exported a replay of **21 · The Bomb Bag** with **58 · Across the swamp** unlocked. After changing a key and the music level and returning to the opening, the test imported the exported bytes through the file input and confirmed replacement. After the real page reload, the checkpoint, later unlock, Rupees, opened route, remapped key and volume were all present. The test supplied the file programmatically. It did not use a player's save.

The round-trip test (`proof/src/save-files-test.cjs`) also checks the opening with no active checkpoint, fractional coordinates, defeated enemies, portal history, malformed files and rollback when the second storage write fails. The menu checks (`proof/src/controls-review.js`) exercise both tabs, file validation, keyboard focus, Esc and gamepad cancellation. The confirmation preview (`proof/src/test.html?savePreview#controls`) runs without writing player saves.

### Settings

[Settings and controls](ControlsReference.md) · Reference and Settings (`proof/src/settings-comparison.png`) · Reference and Inventory (`proof/src/menu-items.png`) · Keyboard and gamepad (`proof/src/controls.png`) · Phone (`proof/src/controls-phone.png`)

The menu fills the screen over the blurred game. Gold dividers frame the active page. Settings uses the supplied ocarina and equipment models for the sound controls and action legend. The shared header keeps the hearts and Rupees visible in Inventory, Chapters and Settings. Inventory uses rounded squares for equipment and bottles, round slots for story items, and gold corners around the selection.

Edge rendered the reference comparisons at 800 × 450 per view, both input layouts at 1100 × 680, 844 × 390, 390 × 844 and 320 × 568, and the chapter list at 800 × 450. The first pass cut off the lower hint and part of the equipment row. The revised spacing fits both hint lines and all 14 slots in that test save at 800 × 450. At 320 × 568 the middle of Settings scrolls to the remaining bindings while the header and Resume stay visible.

The browser checks (`proof/src/controls-review.js`) exercised tab changes, 18 keyboard bindings, 13 gamepad entries, a key swap, cancel, reset, sound, both volume sliders, restart confirmation and return to play. The Fortress inventory test (`proof/src/test.html?fortBag#road`) covered the three map floors, the 75-chapter count and the Ocarina. Seven Node checks passed for controls, the opening route, restart and enemy persistence, music, the title screen, fast travel and daylight. Gamepad input and phone dimensions were simulated.

## Version 8 published · 27 December 2026

Download version 8 (`proof/release/The-Minish-Road-v8.zip`) · [Changes, comparisons and hashes](Release.md#version-8--27-december-2026)

Version 8 went live at 16:03 UTC with the 47° camera, outdoor lighting and texture improvements, and Hyrule Town interiors and Minish routes. All 114 checks passed. The local HTTP preview and Site archive matched the ZIP on all 249 game files. The version 7 ZIP (`proof/release/The-Minish-Road-v7.zip`) remains available.

## Outdoor lighting and textures

[Play locally](../src/index.html) · Reference and gameplay (`proof/src/lighting-preview.png`) · Five matched views (`proof/src/lighting.png`) · Render the comparison (`proof/src/test.html?lightingView#road`)

The 47° camera and zoom are unchanged. Sunlight from the upper right casts shadows down and left on outdoor terrain. A cooler fill light keeps shaded surfaces readable. A screen pass softens the top and bottom of the view and protects the band around Link. The interface stays sharp. Indoor rooms and the portal chamber keep their previous lighting and skip the screen pass.

The two Hyrule fields use the supplied tiered Tree2 model at the existing grove positions. The hollow tree keeps its separate crown and passage. The grass and dirt blend uses the Field edge texture and a filtered copy of the road mask. It leaves movement, collisions, heights, cuttable plants and actor positions unchanged. Shared models use their new surface maps wherever they appear.

The surface exporter (`proof/src/daylight.py`) reads 20 sets of normal, occlusion and smoothness data from the supplied Field and model files. [Daylight](../src/daylight.js) pairs the linear detail maps with the existing sRGB color maps. The comparison uses saved frames (`proof/src/lighting-before.png`) from the previous lighting, with the same positions and camera. It shows three South Hyrule Field views, Minish Woods and the south Hyrule Town bridge.

All five comparison views rendered in headless Edge without WebGL errors. Twelve Node checks passed, including the daylight and resize test (`proof/src/daylight-test.cjs`), the story route, outdoor boundaries, both bridge levels, portal transitions and controls. The portrait check verifies buffer dimensions and reuse. Mobile frame rate has not been measured.

## Local gameplay camera at 47°

[Play locally](../src/index.html) · Reference and gameplay (`proof/src/camera-preview.png`) · Six before-and-after views (`proof/src/camera-tilt.png`) · Run the comparison (`proof/src/test.html?cameraView#road`)

The orthographic camera looks down at 47° from the horizontal. Normal and Minish zoom remain at 1× and 1.95×. The projected ground depth now sets the map limits, and diagonal taps and drags account for the shorter on-screen distance between north and south tiles. The outdoor portal sequence shares the gameplay angle. The falling scene inside the portal retains its own framing.

All 15 regression checks passed, including the two Hyrule Town bridge layouts, outdoor stairs, portal sequences, touch aiming, castle tracking and Gleerok. A separate camera check covered the centre and opposite edges of South Hyrule Field at both zoom levels at 800 × 450, 1920 × 1080, 390 × 844 and 844 × 390. The comparison holds the focus, animation and zoom fixed while switching between 59.7° and 47°.

## Hyrule Town interiors and Minish routes

[Interiors, side-by-side views and verification](TownInteriors.md) · [Door coordinates](TownDoorways.md)

Added the regular town’s houses, shops, inn, library, conditional rentals, ladders, small passages and adjoining underground rooms. The local ROM audit compares 66 room records, 116 collision layers, 657 entity records and 173 transfers. The landing test checks for movement and immediate return loops. Separate gameplay tests exercise shrinking, the clothesline, the Cane, shelf access, books, one-way blocks, shopping and reloading. See [remaining activities](TownInteriors.md#limits-of-this-build).

The lake cabin route also uses the tree’s Pegasus Boots trigger. After the dash, the game applies the 5 × 4 entrance tiles and restores the revealed stump on reload. The local verification run passed 30 different Node checks across the town, linked routes and existing game regressions. All seven comparison sheets rendered successfully. The arrival test (`proof/src/town-landings-test.cjs`) records the five cases that finish a short step away from the destination pixel.

## Version 7 published · 26 December 2026

[Play](https://minishfan.github.io/MinishCap/) · Download version 7 (`proof/release/The-Minish-Road-v7.zip`) · [Verification and hashes](Release.md)

The combined release went live at 22:08 UTC. All 22 targeted checks passed after the home changes. The earlier town build passed 103 checks and was saved as version 6 without publishing it separately. The preview, ZIP and deployment archive matched on all 239 game files.

## Link’s home · 26 December 2026

[Bedroom, hall and workshop](Home.md) · Before (`proof/src/home-before.png`) · After (`proof/src/home-interiors.png`)

Moved both stair flights and triggers to the north wall at (88,24). Both land at (88,40). The earlier targets were storage crates. Restored furniture collision on the upper layer and added the room’s object masks. Checked both directions, the locked and open front door, held input and old saves. The south exit lands at (656,412). The roll test now walks clear of the doorstep before measuring maximum travel.

## Hyrule Town houses and shops · 26 December 2026

[Playable buildings](Town.md#houses-shops-and-market-stalls) · [USA doorway inventory](TownDoorways.md) · 11 interior and market comparisons (`proof/src/town-shops.png`) · 22 street comparisons (`proof/src/town-fronts.png`)

Checked both town layouts. Removed the second overlapping shop at Rem’s entrance, fitted the buildings to the walkable paths, aligned the market counters and cleared Swiftblade’s training floor. The original actor positions, dialogue, base collision grids and Minish routes are unchanged. The inventory separates the 68 source room headers from the five playable maps. Unimplemented interiors have no rendered surfaces to inspect.

## Rem’s shop and the Minish workbench · 26 December 2026

[Counter and workbench](Boots.md#shop-counter-and-workbench) · Matched views (`proof/src/rem-counter.png`) · Regression test (`proof/src/rem-collision-test.cjs`)

Restored the six desk collision tiles from the USA furniture script, aligned the shelves, and kept the small passage beside the pot open. The ladder works in both directions. The three helpers remain reachable when the shoes change after the Boots handoff. Older saves inside solid furniture return to walkable floor.

Separated the pattern sheet, trim and stitches from the base mat. The regression test compares the actual floor geometry for overlapping faces at the same height. Included in the version 6 staging build and carried into version 7.

## Version 5 published · 26 December 2026

[Play](https://minishfan.github.io/MinishCap/) · Download version 5 (`proof/release/The-Minish-Road-v5.zip`) · [Verification and hashes](Release.md)

Version 5 went live at 21:07 UTC. The ZIP, preview and Site archive agree on all 239 game files. All 98 automated checks passed across the staging runs. The version 4 ZIP is preserved separately (`proof/release/The-Minish-Road-v4.zip`). Use **Continue exploring** after the first split to reach the new chapters through the Ocarina of Wind.

## Rem and movement between levels · 26 December 2026

[Sleeping pose and height checks](Heights.md) · Matched ROM views (`proof/src/height-review.png`) · [Release history](Release.md)

Rem now rests his head on his hands at the counter. He uses the same sleep motion for normal and Minish views, including after loading a save. Checks cover 480 pose samples and the scripted wake-up.

The movement and tap checks now use the starting level at each step. A fast frame could previously skip the parapet in both Hyrule Town layouts. Castor Wilds also let Minish Link step up a support from below. The regression cases include the saved layers, six walks, ramps, vines, rolls, charged dashes, pickups and enemies sharing horizontal coordinates with the player. The [terrain review](Heights.md) covers the ranch, lake, stairs and dungeon crossings.

## Outdoor borders, location music and Pegasus Boots · 26 December 2026

[Lon Lon Ranch, Castor Wilds, Lake Hylia and Wind Ruins](WildBorders.md) now show missing rails, log barriers, bridge supports, bank edges and Minish lanes. The comparison sheet (`proof/src/wild-borders.png`) includes active dash impacts. The USA movement masks, room exits and upper bridge layer are unchanged.

[Pegasus Boots](Boots.md#charge-attacks) deal damage on contact after the charge finishes. The enemy moves sideways where the floor permits. [Location music](Music.md) maps the 200 rooms and scripted events to 27 supplied LA cues. The packaging script now recognizes cue names with loop samples. The release and site are unchanged.

All 23 targeted Node checks passed. Edge loaded all 27 WAVs to playable data without sound output and rendered 16 comparison views. The local packaging scanner found the same 27 files.

## Combat doors, bosses and minibosses · 26 December 2026

The [arena audit](ArenaRetries.md) covers 19 USA fight managers in 17 rooms, the North Hyrule Field ambush, Mazaal and its two interiors. Combat retries now use the fighting side of the door. Loading an old save checks the active barriers, including walkable floor cut off from the fight. Reachable positions and cleared exits remain usable. This also fixes Madderpillar’s old walk into a pillar and retries below the Cane and Gleerok drops.

All 89 local `*-test.cjs` scripts and `check.cjs` passed across the full run and targeted reruns. The Wind Ruins chest test now defeats the Armos and walks through the opened gate before checking the rewards. The checks cover deaths, reloads, keyboard and tap movement, partial waves, both Fortress decks and all three Mazaal health phases. Compare the shrine, volcano and field rooms (`proof/src/arena-retries.png`) and the Fortress and Mazaal (`proof/src/fort-retries.png`) against the USA backgrounds. The release and published site are unchanged.

## Castor Wilds Darknut respawn · 26 December 2026

The original entrance placed Link behind the south shutter when he died without reloading after the ambush. Starting the fight now sets the retry point from `PlayerAtDarknutFight` at (136, 144). Loading an active fight moves Link only if the shutter blocks his saved position. The room grids, normal arrival, encounter dialogue, victory and return route are unchanged.

Respawn comparison (`proof/src/darknut-retry.png`) · [Combat and test notes](WindCombat.md). The local checks passed in `wind-fusion-test.cjs`, `wind-combat-test.cjs`, `fort-enemies-test.cjs` and `enemy-persistence-test.cjs`. Edge also ran the entrance, ambush, lethal swing and respawn.

## Fortress of Winds and Ocarina of Wind · 26 December 2026

[Chapter 68 to 75](FortressOfWinds.md) · [USA data](FortMaps.md) · [Puzzles](FortPuzzles.md) · [Mazaal](Mazaal.md)

The local adventure continues through all three floors, the Mole Mitts, the Big Key, Mazaal and Zeffa’s rooftop drop. The Ocarina returns Link to Wind Ruins and opens travel to Lake Hylia and activated Wind Crests. The checkpoint 47 demo ending and version 4 release remain unchanged.

Compared 33 new room records, 66 layers, 21,796 collision cells and 376 actors against the supplied USA ROM. Verified transfers with keyboard and tap input, 18 ledge landings after reload, the three boss phases, full healing, the rooftop message order, replay and six flight destinations. The room tests start from multiple saves. 3D combat, camera motion, timed interactions and effects remain adaptations. See the [verification table](FortressOfWinds.md#comparisons-and-repeatable-checks).

## Local continuation to the Fortress of Winds · 26 December 2026

[Route and saves](WindRuins.md) · [USA audit](WindMaps.md) · [Statues and Darknut](WindFusion.md) · [Combat](WindCombat.md)

The local adventure continues from checkpoint 58 to **68 · Fortress of Winds**. This adds the Gust Jar water passage, the Bow, all three golden Kinstone fusions, Armos switches and the six outdoor rooms of Wind Ruins. The entrance hall is playable. The [dungeon continuation](FortressOfWinds.md) starts at this save. The checkpoint 47 demo ending, version 4 ZIP and public Site are unchanged.

The independent ROM audit compared 33 additional room records, 65 layers, 16,514 cells, 144 actor records, 31 tile records, 55 transfers, 14 seams and 105 conditional tile writes. Combat and travel were checked separately. The ruins round trip took 40 walks with 36 reloads. The control test covers firing after a keyboard remap, on simulated L3 and with the on-screen button. The first run exposed a stale animation call. After the fix, the seven affected checks passed on rerun. All 77 project test scripts and `node src/check.cjs` passed across these runs. The paired scenes (`proof/src/wind-ruins.png`) use reference images only in the left column.

## Local continuation to Castor Wilds · 26 December 2026

[Walkthrough and saves](CastorWilds.md) · [Map audit](WildMaps.md) · [Quest dialogue](Boots.md) · [Combat](WildEnemies.md)

The local adventure continues from the south switches through [Vaati’s ambush and Ezlo’s story](Reunion.md), Hyrule Town, Western Wood, Lon Lon Ranch, Lake Hylia and Syrup’s hut. The first successful Pegasus Boots crossing saves **58 · Across the swamp**. **THE END** still appears at checkpoint 47. Choose **Continue exploring** to play onward. Version 4 and its public Site are unchanged.

The independent ROM check verified 24,580 collision cells across the twelve new route rooms. The continuous travel test passed both visits to the swamp, the ranch key, [Cane launch](RanchCane.md), both glides, purchase and boots handoff. A separate test passed the ranch cave puzzle and all six raised walks in both directions. The tests caught a patrolling guard blocking tap routes, the stair lip above the ranch cave and a return trigger on the Lake Hylia arrival. These now have regression coverage. The comparison sheet (`proof/src/wild-route.png`) pairs USA backgrounds with matching local game views. All 70 test scripts and `node src/check.cjs` passed across the development runs. The dash input test crossed the swamp using a remapped key, simulated gamepad and touch input.

## Version 4 published · 26 December 2026

[Play](https://minishfan.github.io/MinishCap/) · Download version 4 (`proof/release/The-Minish-Road-v4.zip`) · [Release details](Release.md)

The public Site and the ZIP include the changes below through the west ledge fix. The ending follows the first duplication lesson at checkpoint 47. The gate puzzle remains playable afterward. All 62 automated checks passed with the release staging directory selected. The USA drop data matched all 122 rooms in the audit.

## Animated demo title and ending

The [title screen](Demo.md) animates the White Sword, Earth and Fire Elements and Ezlo’s bonnet over a forest scene rendered from the supplied models. The opening waits for the game assets. A tap or confirm input skips the extra title time. The screen also respects reduced motion.

The game saves **47 · Two Links** after the first successful split and Ezlo’s explanation in the [Elemental Sanctuary](Sanctuary.md#story-and-checkpoints), then shows **THE END**. **Continue exploring** resumes at the upper panels. Opening the south gate unlocks checkpoint 48. Neither the gate nor a reload repeats the ending.

The chapter list now includes **Eastern Hills** and **The first Minish portal** for replay. Save IDs stay unchanged, including stage 73 for Two Links. Compare the desktop screens (`proof/src/demo-screen.png`) or view the phone layout (`proof/src/demo-mobile.png`).

## Gleerok and the west passage to Melari

The [Gleerok arena](Gleerok.md#lava-rim-and-damage-feedback) has a rounded molten edge over a continuous floor. The north strip is gone. Sword damage flashes the head, neck and body orange and red over the existing cooldown. The encounter checks cover 11 hits, two floods, the drain, the Fire Element and the exit.

On [Mt. Crenel](CrenelScenery.md#minish-route-to-melari), visible gravel follows the Minish collision mask in five areas. Walking right and tapping the tunnel from (177, 309) both reach Melari’s Mines. The USA grids, trigger coordinates and grown Link’s route are unchanged.

Before and after in four matched views (`proof/src/flame-arena.png`) · Local comparison (`proof/src/test.html?arena=1&pair=1#road`)

## Cave of Flames landings and item drops

The [hole audit](FlamePuzzles.md#small-holes-and-the-cane-of-pacci) covers 21 holes across eight rooms. Six lead to upper ledges, three feed whirlwinds and 12 give same-level jumps. This corrects the earlier two-way description of room 16. The north parapet blocks the second jump, so aim west. The eastern lava-basin flight now clears the wall to chest 56. The western route uses the refill current to reach Big Key chest 57.

Movement checks (`proof/src/flame-hole-audit-test.cjs`) exercise every ordinary exit and charged launch with enemy AI paused. Saves during all three flights restore the dry approach. Both failed lava flights recover without another launch. A save already on a grounded current allows Link to walk away. The original room grids and collision bytes are unchanged.

[Item drop rates](ItemDrops.md) now follow the USA tables for enemies, random jars and cut foliage. The ROM check (`proof/src/drop-rom.cjs`) covers 122 rooms. The pickup checks (`proof/src/drops-test.cjs`) cover weighted outcomes, full healing, shell eligibility, fixed rewards and reloads. Compare the pickups, chest approach and failed glide (`proof/src/flame-rewards.png`).

## Cane of Pacci aim and orbit

The [charged jump](FlamePuzzles.md#small-holes-and-the-cane-of-pacci) follows Link’s facing at takeoff. The original Cane shot circles the rim with its five trailing segments. Four matched browser views (`proof/src/flame-pacci.png`) show half a turn, a left input after entering northwards and the landing on the west shelf.

Mechanics checks (`proof/src/flame-mechanics-test.cjs`) track the same projectile from flight into orbit, pause it in the inventory and replace it on a second cast. The room 16 ledge test checks an early and a late turn, a quick Left press with Up held, a tap, a simulated D-pad and a diagonal stick. Input after takeoff leaves the landing unchanged.

## Cave of Flames switches, holes, floor fire and jars

The [puzzle guide](FlamePuzzles.md#small-holes-and-the-cane-of-pacci) lists the charged jump routes. The four pressure plates and three strike switches now show red O and blue I states. Link can drop into an empty hole, hop out with a key or tap, or launch from a hole charged with the Cane. Both directions through the south doorway in `f2` resume the tapped path. Floor fires flicker and shed sparks until a gust puts them out. The Cane flips small jars and releases their normal contents on landing.

Nine matched browser views (`proof/src/flame-mechanics.png`) show the local changes. The mechanics test (`proof/src/flame-mechanics-test.cjs`) passed for 21 holes, 10 launches and 48 floor fires, including simulated gamepad and pointer input. The ROM audit verified all 19 rooms and 19,896 collision cells. The route, pillar, passage, ledge, enemy, jar, wind and Gleerok checks passed through the Fire Element and exit warp.

## Cave of Flames ledges and whirlwinds

Reviewed [all 19 rooms](FlameDrops.md) and marked 31 one-way drops in ten rooms. The west-facing push block, five missing fence corners, bomb passage edges, volcanic spires and boss doorway now show their collision boundaries. The upper route uses the Cane to cross the rocks in room 19. All 15 [whirlwinds](Gliding.md) use the new funnel effect. Compare the five fixed views (`proof/src/flame-drops.png`).

Verified 38 layers and 19,896 collision cells against the USA ROM. Walked and tapped every marked drop, tested 47 crossings and reloads, and completed the dungeon route and Gleerok checks.

## Cave of Flames fences and west drop

The [B1 cart fence](CaveOfFlames.md#b1-cart-fence-and-west-drop) now follows the blocked side of each tile. The arrows mark the jump into the Spiny Chuchu arena. The hint and ambush wait for Link to land. Checked 560 post positions across nine rooms, both ends of the opening, tap controls, the upper-floor save and the cart-side pillar puzzle. Compare the reported and corrected views (`proof/src/flame-fence.png`).

## Ezlo’s gliding animation and air meter

Ezlo’s bonnet [inflates during flight](Gliding.md). Entering a whirlwind refills the air meter. Staying in one place lets it run down until Link drops. Verified all 15 currents, the Cave of Flames lava crossing, both Mt. Crenel routes, pause, landing and reload. Compare the two hat poses (`proof/src/glide-side.png`).

## Cave of Flames west ledge

Fixed the [landing at the Kinstone chest](CaveOfFlames.md#west-ledge-and-kinstone-chest) and recovery of older saves from the wall behind it. Missed jumps and failed glides no longer use lava as their recovery point. Compare the reported view and the corrected drop (`proof/src/flame-landing.png`).

## Version 3 published · 26 December 2026

[Play](https://minishfan.github.io/MinishCap/) · Download version 3 (`proof/release/The-Minish-Road-v3.zip`) · [Release details](Release.md)

The Site and ZIP now include the journey to the White Sword and Elemental Sanctuary. The new release includes the passage and revival corrections below.

## Two-way passages and Cave of Flames recovery

The [passage audit](Passages.md) covers the west mine exit, ordinary caves, the Minish routes, the castle cellar and both dungeons. The tests walk through the entrances, let Link stand still, restore the serialized save and exercise the reverse path. They found missed taps near boundaries, a missing eastern village connection and a blocked immediate return through several Deepwood doorways. Comparison views (`proof/src/passage-audit.png`) include the B1 map room after a lethal hit.

Growing in the Cave of Flames now changes the death and lava recovery points. Existing saves with a grown Link trapped in the north tunnel load next to the room’s portal. The map chest remains available.

## Melari’s Mines west exit

Fixed the [automatic return through the west passage](Entrances.md#melaris-mines-west-passage) and the same issue at the summit rain passage. The original boundary pixel now lets Link stand still on arrival. Compare the live crossings with the USA maps (`proof/src/mine-passage.png`).

## Local gameplay and scenery update

- [Gust Jar crossings](Mushrooms.md) now launch Link when the mushroom reaches the nozzle. Early release retracts the stalk. Compare the pull in two rooms (`proof/src/mushroom-pull.png`).
- [Ordinary enemy defeats](EnemyPersistence.md) persist across rooms, saves and chapter selection until death. Existing saves begin recording new kills. Completed waves and bosses retain their story flags. Link steps clear if the Cane chest materializes where he is standing. Compare defeated enemies (`proof/src/enemy-persistence.png`).
- [Entrance checks](Entrances.md) verify sightlines to 38 arches and the persistence of 13 bombable walls. The cleared dust crack, timber stairwells and paired Minish tunnels have distinct entrances.
- [Five mountain exteriors](CrenelScenery.md) use rounded ledges and native stone proportions. [Outdoor banks and walls](RoundedBorders.md) follow the original collision edges on the connecting route. Compare the mountain (`proof/src/crenel-ledges.png`).

All 46 local `*-test.cjs` suites and `node src/check.cjs` passed. The main game, mushroom and mountain scenery checks also passed against the script list from [index.html](../src/index.html). The scenery test checked 912 stone instances across the five exteriors. The mushroom test exercised twelve crossings, two frame rates and the case where Link is blinking from damage on the launch frame.

The public Site and release ZIP remain unchanged.

## Local update through the first infusion

[Chapters 68–74](Sanctuary.md) cover Melari’s White Sword, the shortcut to Trilby Highlands, the castle cellar, both Elements entering the sword and the lesson at the glowing panels. The inventory restores the sword and room state for the selected chapter. The later Vaati event is outside this endpoint.

The [gamepad and keyboard settings](ControlsReference.md) support a standard controller and 16 keyboard assignments. Desktop and mobile menu comparisons use simulated controller input. A physical controller remains untested.

The [USA comparison](SanctuaryMaps.md) checks 24,804 collision cells and 76 actor records. The route test (`proof/src/sanctuary-test.cjs`) starts at the Cave of Flames exit warp and follows the same save through the reopened sanctuary door. The side-room test (`proof/src/sanctuary-side-test.cjs`) covers both upper cellar routes and all ten castle NPCs before and after the infusion. The controller test (`proof/src/sanctuary-pad-test.cjs`) exercises charge time, wrong spacing, expiration and both switches. [Art comparisons](SanctuaryArt.md) pair the supplied USA map views with the 3D scenes.

All 41 local scripts ending in `-test.cjs` and the general regression check (`proof/src/check.cjs`) passed. The general check covered 284 dialogue pages, 26 rooms and 122 motions. The 3D flight, sprite timing and camera interpolations are documented in [the chapter notes](Sanctuary.md#verification-and-scope).

The ZIP and ChatGPT Site remain at version 2.

## Local update through the Fire Element

The [Cave of Flames](CaveOfFlames.md) now connects all 19 rooms across four floors. The route includes three cart slots, four Minish portals, two Small Keys, the Cane of Pacci, a Big Key, the [Rollobite puzzles](FlamePuzzles.md), [enemy waves](FlameEnemies.md), [Gleerok](Gleerok.md) and the Fire Element. The exit warp leads back to the entrance. Chapters 61–67 and the separate four-floor chart are available from the bag.

The [south Hyrule Town bridge](Town.md#south-entrance-bridge) supports the road underneath and both approaches to the upper deck, including the Postman's routes. [Blasted passages](Bombs.md#what-stays-open) remain open across travel, reloads and chapter replay. Starting a new game resets the record.

All 34 local test scripts ending in `-test.cjs` and the general check (`proof/src/check.cjs`) passed. The full run caught a Shift + E regression in jar pushing. The input handler now retains a held Shift key when an event omits modifier state. The jar, dungeon, enemy, pillar, boss input, bridge and bomb checks passed again after the fix.

The route test (`proof/src/flame-test.cjs`) traverses the whole dungeon from a single entrance save, including the ride over the lava in the Rollobite room, the upper rail, the optional Piece of Heart, all four sockets in the lever room, the moving platforms, the gliding route and the boss pit. Combat wave completion is simulated in this test. The encounter tests (`proof/src/flame-enemies-test.cjs`) exercise real damage and wave logic. The keyboard fight (`proof/src/gleerok-input-test.cjs`) starts separately on the boss floor and finishes with the scripted Fire Element pickup, full health, the warp and chapter replay. The 3D adaptations and limits of the ROM comparison are recorded in [the verification notes](CaveOfFlames.md#data-and-verification).

Entrance and rail overpass (`proof/src/flame-art-0.png`) · Boss room and upper gallery (`proof/src/flame-art-1.png`) · Cart and reward comparisons (`proof/src/flame-scenes-0.png`) · Bridge comparison (`proof/src/town-bridge.png`)

The ZIP and ChatGPT Site remain at version 2.

## Local update to Minish portals

The [ten portal sites](Portals.md) now have cracked surfaces and visible side openings. Ezlo casts the spell before Link falls inside. The stump (`proof/src/portal-view-0.png`) and stone (`proof/src/portal-view-1.png`) interiors have different platforms. The portal test (`proof/src/portal-test.cjs`) verifies both complete sequences, the growth animation at every site and switching chapters during the cutscene. The exterior comparison (`proof/src/portal-sites.png`) includes both Mt. Crenel’s Base portals. The public release stays at version 2.

## Local update through the Cave of Flames entrance

The [new route](Ascent.md) starts at the first vine. It adds seven chapter starts, the green bean, Grip Ring, [combat and rain](AscentEnemies.md), [Melari’s workshop](MineCast.md), the miner’s exit scene and the Cave of Flames entrance. Independent ROM checks cover 33 additional rooms and 28,182 cells. The continuous route test reaches the cave, restores the seven chapters and returns outdoors.

The [bomb audit](Bombs.md) found all 14 wall records on this route, including Central Path in Eastern Hills. Five more records are in the Cave of Flames, leaving 18 in later areas. [Wind Crests and the first fusion](Town.md#wind-crests-and-the-hollow-tree) now leave visible changes after reloading. The stair and occlusion checks (`proof/src/outdoor-stairs-test.cjs`) cover the town mill, stairwells, terrain placement and collision. View stairs (`proof/src/outdoor-stairs-0.png`) · View the mill (`proof/src/outdoor-stairs-1.png`).

All 27 local checks passed, including the 26 files ending in `-test.cjs` and `proof/src/check.cjs`. The side-room checks (`proof/src/ascent-side-test.cjs`) verify all 39 cuttable bushes across the three merchant rooms. The side-by-side views (`proof/src/ascent-views-3.png`) show the cleared space around the Minish chest, the merchant’s bushes and the Great Fairy’s stone pool. View the Grip Ring in the inventory (`proof/src/ascent-inventory.png`).

These changes are local. Version 2 remains the public release.

## Version 2 published · 25 December 2026

[Play](https://minishfan.github.io/MinishCap/) · Download the version 2 ZIP (`proof/release/The-Minish-Road-v2.zip`) · [Release details](Release.md)

Version 2 reached the first vine at Mt. Crenel and included the outdoor borders. All 18 checks passed against the packaged game. The Site archive and offline ZIP contain the same 127 game files. The address and audience are unchanged.

## Outdoor border checks

[Area guide and all twenty views](Maps.md#outdoor-borders) · Terrain and props (`proof/src/outdoor-borders-test.cjs`) · Mountain (`proof/src/crenel-borders-test.cjs`) · West gate (`proof/src/crenel-town-test.cjs`)

The local game now shows the edges in the three Eastern Hills rooms, South Hyrule Field, festival and ordinary Hyrule Town, Trilby Highlands and Mt. Crenel’s Base. These local changes shipped in version 2.

- The outdoor test compared 22,767 tile states across thirteen room visits with the supplied USA grids and the expected chapter changes. It looked for raised terrain or a matching scenery placement on 9,285 solid cells and checked 465 partial town curbs against their exact quadrant masks. It compared 91,068 walking heights with border rendering enabled and disabled.
- The mountain test checked the 1,890 tile states in each of the dry and grown saves, including 1,047 raised centers per save, five stair treads, ladder rails and rungs, and the vine opening.
- The west gate test measured the closed barrier, watched it retract, crossed the exit and checked the open state on reload. The cartridge and route tests passed through the first vine.
- All 17 local test files ending in `-test.cjs` and `proof/src/check.cjs` passed. The comparisons cover selected camera positions. The tests check placements, masks and routes, and do not determine visibility from every possible player position.

Run the focused checks from the workspace root with Node.

```powershell
node src/outdoor-borders-test.cjs
node src/crenel-borders-test.cjs
node src/crenel-town-test.cjs
node src/crenel-rom-test.cjs
node src/crenel-route-test.cjs
```

## Minish Woods borders · local build

Before and after (`proof/src/woods-banks.png`) · Other woods views (`proof/src/woods-rims.png`) · [Map details](Maps.md#minish-woods-borders)

Raised forest banks now mark the six blocked cells by the southwest bridge and follow the same terrain type elsewhere in the woods. The four bridge ends line up with their partial collision masks. Reloading a cleared path keeps the blasted rocks out of the scene. The new test (`proof/src/woods-banks-test.cjs`) checks the rendered ground and bridge post positions against the room data.

## Gentari to Mt. Crenel · local build

[Walkthrough](MountCrenel.md) · [Town script coverage](Town.md) · [Room records](Maps.md#road-to-mt-crenel) · Belari (`proof/src/road-belari.png`) · Town and Trilby (`proof/src/road-town.png`) · Cave and mountain (`proof/src/road-mountain.png`)

The west exit leads to Belari. The Bomb Bag, Kinstone Bag, Tiger Scroll, bottle, road obstacles and first vine persist in chapter saves. The local game has 25 chapter starts. The release and ChatGPT Site are unchanged.

All 15 Node checks passed. The cartridge check (`proof/src/crenel-rom-test.cjs`) covered seven new rooms, 9,010 collision cells and 40 masks. The route test (`proof/src/crenel-route-test.cjs`) uses movement, dialogue and combat input from Gentari’s opened curtain to the first mountain ledge. It verifies eight chapter starts, replay and resume, a refill, the optional tree reward, declined and failed purchases, successful payment and the four vine tiles. Town (`proof/src/crenel-town-test.cjs`) and item (`proof/src/road-items-test.cjs`) tests cover alternate dialogue, spins, bomb handling and enemy attacks. The earlier checks cover the opening, castle, village return and shrine. The current text importer includes 231 scripts.

The three comparison sheets show 12 matched views rendered in Edge. [Remaining differences](MountCrenel.md#remaining-differences) include optional NPC encounters, enemy routines, movement and scene timing.

## Earth Element and return to Minish Village · previous local build

[Return walkthrough](Village.md#return-to-minish-village) · Comparison (`proof/src/earth-return.png`) · Automated journey (`proof/src/earth-return-test.cjs`)

The exit warp now points south through the woods and abbey. Festari, Gentari and the village residents use the post-shrine messages from the USA data. Gentari walks to the west wall, draws the leaves aside and speaks with Ezlo. His passage opens into the western part of the village. The inventory keeps separate checkpoints before and after the second audience.

The return test follows the quest markers twice. It checks the optional Heart Container, warp, village roster and dialogue, curtain collision, passage in both directions, chamber re-entry, replay and saved rewards. The separate combat test plays through all three phases of Big Green Chuchu.

All 11 local suites passed after the move. The opening route covered 284 dialogue pages, 26 rooms and 119 motions. Rebuilding the 103 scripts from the local decompilation produced an identical text file. Edge rendered the opening and the return comparison directly from disk. These runs cover individual sections of the adventure.

### Project layout

[Launch the current game](https://minishfan.github.io/MinishCap/) with the sibling `assets/` folder in place. The missing Blender files were copied into the project. Local runtime references resolve for 54 scripts and stylesheets, ten music tracks and 38 effects. The [previous extracted release](Release.md) remains in `release/`. The ZIP is absent. Nothing was rebuilt for distribution or published.

### Deepwood Shrine floors, gates and blocks

Floor comparison (`proof/src/shrine-floor.png`) · Doors (`proof/src/shrine-gates.png`) · Side doors (`proof/src/shrine-sides.png`) · Puzzle tests (`proof/src/shrine-door-test.cjs`)

The carved stone now covers all 19 stone floors, seven shutters, four Small Key doors and two boss doors. Nine moving blocks and 33 fixed blocks carry distinct markings. All gate and block assemblies stay within 2,000 triangles and three materials. The collision and walking heights matched the existing 221,568 samples. The moving barrel kept its wooden surface.

## Deepwood Shrine interiors · local build

[Carved stone](Deepwood.md#carved-stone) · Pillars and stair exits (`proof/src/shrine-stone.png`) · Side stairs and river landing (`proof/src/shrine-gallery.png`) · Gameplay comparison (`proof/src/shrine-play.png`)

Rebuilt the walls, pillar caps and stairs from the local LA assets. Removed the post covering the river gate stair and the duplicate posts at all six stairs between floors. The gallery and in-game views use the same hall model. The packaged build and published Site are unchanged.

The interior regression test (`proof/src/shrine-stone-test.cjs`) matched the previous build across 20 playable rooms, 6,924 tiles and 425 fixtures. It compared 221,568 four-pixel samples of collision and walking height on the two layers. A separate mesh check found all 40 treads clear at the centre and on both sides, plus all six stair exits clear of scenery. The entrance webs remain interactive.

## Deepwood Shrine entrance · local build

Reference and new entrance (`proof/src/shrine-stairs.png`) · Abbey before and after (`proof/src/abbey-posts.png`) · Map comparison (`proof/src/village-design.png`)

The two open posts beside the entrance have been replaced with sloped stone borders. The three steps use the same carved and weathered stone as the shrine. Link follows the height of each tread and the doorway landing. The [shared pillar](Assets.md) now has a closed, beveled top wherever it appears. Only `StonePillar` changed in the 21 exported interior resources.

Run the stair test (`proof/src/shrine-stairs-test.cjs`) with `node src/shrine-stairs-test.cjs`. It passed 36 collision checks and compared 22 walkable positions against the visible stone or mortar. All seven existing test suites passed, including the route through the shrine and back. The standalone ZIP and ChatGPT Site remain at the last release.

## Clay jars and standalone release

[Play](https://minishfan.github.io/MinishCap/) · [Release and tests](Release.md) · Jar comparison (`proof/src/jars.png`)

All 54 small clay jars in Deepwood Shrine can be pushed, carried, thrown or cut with the sword. Throwing keeps the jar intact until landing. The six fragments share the original jar texture. Large push pots stay intact. The interaction priority at the river gate keeps the large pot accessible when a small jar is beside it.

All seven suites passed in the workspace and against the extracted release. The jar test includes touch controls, collision, a wall stop at 66 ms per frame, landing height, full healing, saved jar positions and fragment cleanup. The browser comparison matched the original opening scene. The private Site deployment succeeded and the live URL reached the sign-in page.

## Business Scrub and full healing

Business Scrub poses (`proof/src/business-scrub.png`) · [Road encounter](Castle.md#business-scrub) · [Heart refill](Deepwood.md#heart-pickups)

The Business Scrub now uses Deku010 and six motions from the Echoes of Wisdom Deku rig. The [attack](Animations.md#business-scrub) uses two parts of the snout puff in `drink`. The castle test checked (584,491), all six motions, the shield return, a reload with Zelda’s optional hint, a missed block and a successful retry. The opening route now checks shield contact with a Woods Octorok separately.

Enemy hearts, pot hearts, Pieces of Heart and the boss Heart Container refill health to the current maximum. Both shrine pieces were collected from one heart. A checkpoint with three pieces and the boss container verified a refill to five hearts on collecting the fourth piece.

All six suites passed. The opening route (`proof/src/deepwood.png`) covered 284 pages, 26 rooms and 119 motions. The castle run (`proof/src/castle-test.cjs`) covered 4,715 frames plus checkpoint tests. The other four suites cover the [shrine route, river and combat](Deepwood.md#rebuilding-and-tests).

## Castle Maid and Master Smith

Previous and current models (`proof/src/maid-smith.png`) · [Scene positions and dialogue](Castle.md#castle-maid-and-master-smith) · [Clip assignments](Animations.md#hyrule-castle)

The maid and Smith use two more Hylians from the supplied Echoes of Wisdom archive. Neither costume appears in the festival crowd. The same models load in the workshop, guest room and assembly when replaying a chapter. The game keeps the original USA lines and movement marks. Smith’s sword handoff now uses a single EOW gesture in place of Tarin’s two-part clip.

The opening route and castle tests passed. They check the speaking actors, their dialogue IDs, original coordinates and checkpoint restoration. The new rigs passed a separate check of 846 frames across nine clips, including endpoints, with finite joint matrices and populated eye and mouth textures.

## Castle guard knockback

Before and after (`proof/src/castle-knockback.png`) · [Clearance checks](Castle.md#guard-clearance)

The previous knockback left a soldier on Vaati’s second casting mark. The four guards now fall outward by four tiles, keeping the path to Zelda clear. The new mesh clearance check reproduced the overlap before the fix and passed afterward. It covers the walk, both spells, the dialogue pause and Vaati’s departure.

## Hyrule Castle continuity

[Route notes](Castle.md) · Ten USA and Three.js comparisons (`proof/src/castle-road.png`) · Regression test (`proof/src/castle-test.cjs`)

Zelda resumes following after the Scrub’s apology. Saves retain her position and route. The castle road, garden and guest room now stage their actors during the fade. Vaati enters on foot through the south gate, casts at the sealed chest, then moves to face Zelda. She reacts once and listens during his lines. The maid is present before Link wakes and greets him automatically.

The castle test passed 4,715 frames including a three-second pause in Vaati’s speech. It checks actor movement, the camera, both spell impacts, the guest room, older checkpoints and rolling across a trigger. The opening route and all four shrine suites also passed.

## 2026-12-25 — Script-based opening

The first prototype combined several scenes into conversations and sent the player east from home. This revision replaces that route with scripted camera movement, walking sequences, separate home rooms, festival stops, a northern castle approach and a return through town toward the woods.

The importer (`proof/src/text.cjs`) reads `proof/assets/GBA-assets/tmc-master/translations/USA.json`, 103 script files and matching position records from the supplied source. It writes [text.js](../src/text.js). Rebuild it from the workspace root with `node src/text.cjs`. The current import includes 67 actor placement records. The scene code uses a subset of those records. It does not interpret every game engine opcode.

[Chapter logic](../src/chapter.js) coordinates actions, camera targets and messages. [Game controls](../src/game.js) handle movement, collision, saves and interactions. [Combat](../src/combat.js) handles shield reflection, enemy shots and sword attacks. Dialogue groups 5, 11, 16, 17, 28, 31, 33, 34 and 37 supply item messages, prologue, Ezlo, portal and festival text. The renderer substitutes Link for the player token, preserves line breaks, displays color spans and follows the selected message continuations. The wake-up message is deferred across the room transition.

| Checkpoint | Playable sequence | Script source |
| --- | --- | --- |
| 0–4 | Zelda’s arrival, conversation with Smith, wake-up, delivery sword and exit | Intro (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/intro`) |
| 5–7 | Zelda calls Link through South Hyrule Field | Outside the house (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/intro/script_ZeldaOutsideLinksHouse.inc`) |
| 8–12 | Three proximity stops, direct interaction at Pina, three prizes, shield demonstration and early-exit branch | Town (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introTown`) |
| 13–15 | Zelda leads, the player reflects the nut and Zelda follows through the garden gate | Business Scrub (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introBusinessScrub`) |
| 15–16 | Handoff to Potho, award ceremony, Vaati breaks the blade, monsters escape, Zelda turns to stone, Link wakes | Castle entry (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introTown/script_Npc4EIntroCastle.inc`) and ceremony (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introCeremony`) |
| 18–22 | Council and item handoffs, route map, return through town and Eastern Hills | Assembly (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introAssembly`) |
| 23–26 | Two rescue triggers, Octorok combat, automatic conversation and three separation events | Ezlo (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/ezlo`) |
| 27–28 | First portal explanation, shrinking, Minish perspective and return to normal size | Woods (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods`) |
| 28–30 | Hollow log, moving lily pads, Minish trail and arrival | [Path and village](Village.md) |
| 31–35 | Five arrivals, Festari, Jabber Nut, Gentari and the shrine passage | Village scripts (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/minishVillage`) |
| 36 | Shrine entrance and Ezlo’s first warning | Dungeon entry (`proof/src/shrine-in.png`) |
| 37 | Rolling barrel, twin statues, map, east wing and Madderpillar | [Puzzles and switches](../src/shrine-puzzles.js) |
| 39–41 | Gust Jar, river gate, Compass, Big Key and red warp | [Shrine route](Deepwood.md) |
| 42–44 | Big Green Chuchu, Earth Element, Heart Container and exit | [Combat](../src/shrine-fight.js) and [event sequences](../src/shrine.js) |
| 44–45 | Return through the abbey, second audience, west passage and village | Gentari’s script (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_Gentari.inc`) and return test (`proof/src/earth-return-test.cjs`) |
| 46–47 | West Woods, Belari, Bomb Bag and the return through Eastern Hills | [Road controller](../src/road.js) and [bombs](../src/road-items.js) |
| 48–50 | First Kinstone fusion, Swiftblade’s lesson and the west gate | [Hyrule Town](Town.md) and town test (`proof/src/crenel-town-test.cjs`) |
| 51–53 | Trilby Highlands, bottle merchant, Mt. Crenel water and first vine | [Walkthrough](MountCrenel.md) and route test (`proof/src/crenel-route-test.cjs`) |

## Deepwood Shrine

The [dungeon chapter](Deepwood.md) adds 19 rooms beyond the existing entrance, six chapter starts and the three-floor map. The original arrays provide both collision layers, room edges, trigger regions, enemy records and treasure. The game now handles combat door entry, directional jumps from elevated paths, suction and release, pressure plates, rotating hatch coordinates, the waterfall and the post-boss return. The room comparison (`proof/src/shrine-comparison.png`) and combat comparison (`proof/src/shrine-fight-game-test.png`) show the source and 3D views.

The [regression commands](Deepwood.md#rebuilding-and-tests) passed. The updated opening route reports 284 pages, 26 rooms and 119 motions. The dungeon route check exercised all four shell chests, both Pieces of Heart, 20 Rupees, raised crossings, both portal colors and chapter reloads. Separate runs exercised the live river and combat controls including revival while aboard, ashore and in the boss room. The gameplay and timing limitations are recorded under [data and fidelity](Deepwood.md#data-and-fidelity).

## Village and inventory

[The village route](Village.md) reaches the entrance. The six initial item slots expand for dungeon equipment, and the 16 chapter starts include six in the shrine chapter. Replaying a chapter preserves the furthest checkpoint. The inventory check (`proof/src/inventory-check.png`) exercised keyboard input, tabs, mute, volume adjustments, chapter replay and resume. See the map (`proof/src/inventory-map.png`) and item screen (`proof/src/inventory.png`).

## 3D scenery

The original 28 rooms use 3D ground surfaces, buildings, plants, furnishings and props. GBA room images are references for the comparison harness (`proof/src/test.js`). The inventory uses a separate map graphic. The room grids, NPC records, interaction triggers and navigation rules are unchanged. Link's sleeping poses were aligned with the two bed models. The transformation animation targets the stump center at (920, 944) while the existing trigger stays at (896, 944). The camera follows Link through the long assembly hall.

Outdoor comparison sheet (`proof/src/outside.png`) · Indoor and hills comparison sheet (`proof/src/rooms.png`) · [Model sources and conversion](Assets.md)

## Character animation

The motion viewer (`proof/src/motions.html`) compares the original bind pose with 186 actor and motion combinations across 49 models, including 82 from Link’s Awakening, 91 from Echoes of Wisdom and 13 for Vaati and the Minish. Link walks and runs with and without equipment, performs the sword swing, raises and lowers the shield, blocks while moving and reacts to a hit. G keeps the shield available after the sword handoff. NPCs use their own talking, movement and reaction clips. Story cues cover both wake-ups, item presentations, the drawing, the ambush, the ceremony and the woods. See [animation sources, test coverage and limitations](Animations.md).

Pose comparisons (`proof/src/poses.png`) · Bed (`proof/src/awake.png`) · Shield handoff (`proof/src/shield-award.png`)

## Ezlo and enemy attacks

The costume comparison (`proof/src/companions.html`) shows the original Link next to the duplicate that wears Ezlo. The rescue uses the supplied animation on the ground, during the last hop and in the inventory. See the outfit (`proof/src/ezlo-inventory.png`) and [animation details](Animations.md#ezlo-and-the-octoroks).

The Business Scrub and both rescue Octoroks now use animated shots. First shot (`proof/src/test.html#attack-compare`) and second shot (`proof/src/test.html#volley-compare`) freeze two frames of the rescue while the player guards. The test (`proof/src/test.js`) checks the original enemy positions, wind-up, release, simultaneous projectiles, frontal block and rear damage. It also checks Ezlo’s hit response, neck movement, speech, costume geometry, attachment, interruption during chapter replay and the return to a later save.

## Height, props and destruction

Compare the action frames (`proof/src/actions.png`) · Outdoor terrain (`proof/src/outside.png`) · Indoor rooms and hills (`proof/src/rooms.png`) · Village and shrine (`proof/src/village-design.png`)

The 3D ground now includes terraces, grass-edged cliffs, steps, bridge decks and fallen logs. The home, workshop, assembly hall, market, barrel and shrine use detailed LA timber, masonry, tables, produce, carved pillars and fittings. [Heights and collision](Maps.md#terrain-height) explains the distinction between ROM positions and visual elevations.

The interaction checks (`proof/src/test.js`) cover the 23 loose rock placements, separate rock and foliage registrations, the lift socket, walking with a rock, its release, collision changes, visible leaf and fragment movement, the enemy burst and effect cleanup. A separate simulation checked the throw and pause at 15, 30, 60 and 120 Hz, and verified that Link and his shadow descend together on the home staircase.

## Zelda and Ezlo’s fit

The Zelda comparison (`proof/src/zelda.html`) shows the former Marin stand-in beside Zelda in her royal outfit from the supplied Echoes of Wisdom game. The chapter and checkpoint loader use the same princess model. Her native motions cover movement, dialogue, the prize drawing, the Scrub’s shot and Vaati’s attack. The statue holds frame 12 of `fear_lp`. The test checks the 78-joint skeleton, nine weighted meshes, two facial texture slots, all eight motions in play and the stationary pose in the assembly. It reloads that pose and rewinds to the living princess in South Hyrule Field. An additional check sampled all 669 source frames including the clip endpoints. The skeleton matrices were finite and both face textures were present at every sample. See [motion assignments](Animations.md#zelda) and the comparison sheet (`proof/src/zelda.png`).

The Ezlo comparison (`proof/src/ezlo-fit.png`) captures the previous and fitted models from the same camera in six poses. The bonnet sits 8.4% smaller on Link, with a narrower body and neck in the woods, during travel and in the inventory. The source clip and head attachment remain in use.

## Hyrule Castle cast

The castle comparison (`proof/src/castle-cast.html`) pairs the previous Ulrira, Dr. Write and Richard models with the new king, minister and soldiers. The comparison sheet (`proof/src/castle-cast.png`) shows two poses for each role. The new soldiers appear at the festival, castle entrance, ceremony and assembly. The festival cast uses separate Hylian models for Percy, both travelers and the storyteller. See [the motion list](Animations.md#hyrule-castle) and [rebuild instructions](Assets.md#rebuilding).

The assembly script (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introAssembly/script_Npc4EIntroAssembly.inc`) dispatches the six soldiers (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introAssembly/script_GuardAtAssembly.inc`) after prologue message 87. Restoring the stage 18 checkpoint brings back the king and minister after the soldiers have left. Speaking to the king (`proof/assets/GBA-assets/tmc-master/src/npc/kingDaltus.c`) or minister (`proof/assets/GBA-assets/tmc-master/src/npc/ministerPotho.c`) at that point uses prologue messages 88 and 90 respectively.

The [garden sequence](Castle.md) now uses the matching USA room. The earlier cast comparison (`proof/src/castle-scenes.png`) and guard knockdown (`proof/src/castle-guards.png`) show the previous bridge staging.

The route test played all 36 castle clips. An additional check sampled 2,873 frames including endpoints and verified finite joint matrices and all assigned face textures.

For in-game views, open the ceremony (`proof/src/test.html#16:58`), the guards after Vaati’s attack (`proof/src/test.html#16:68`), Potho’s reaction (`proof/src/test.html#16:83`) or the end of the assembly (`proof/src/test.html#18`). Reload the page after changing the test hash.

## Festival cast, Picori Blade and forward roll

Festival cast (`proof/src/festival-cast.html`) · Cast sheet (`proof/src/festival-cast.png`) · Festival scenes (`proof/src/festival-scenes.png`) · Broken sword (`proof/src/picori-blade.png`) · Forward roll (`proof/src/roll-poses.html`)

- The festival crowd uses 23 Hylian models and the existing castle guard from Echoes of Wisdom. The 26 ROM records include two pairs of positions for the children who move after the drawing. The identity of the selected speaker travels with each page, so nearby children and townspeople can share labels without taking one another’s speaking motions. Pina still changes from festival message 18 to 31 after the shield. [Cast, positions and message IDs](Assets.md#picori-festival)
- [The sealed chest](Animations.md#picori-blade) now has a sword through its lid. Vaati’s strike sends the hilt east and leaves the point inside. The same broken piece becomes inventory item 53 at the assembly, separate from Smith’s Sword. Replaying a checkpoint before the handoff hides the broken blade. Returning to stage 18 or later restores it.
- **X** or **Roll** plays a grounded version of Link’s native somersault. The roll uses the regular collision checks and adapts to Link’s size and costume. Shift still runs. Compare the two hats and three poses (`proof/src/roll-poses.png`)

## Vaati and the Minish

Compare the four characters with their USA sprites (`proof/src/sprite-cast.html`) · [Editable GLBs](Assets.md#vaati-and-the-minish) · [Clip list](Animations.md#vaati-and-the-minish)

Vaati now wears a jeweled cap and purple cape at the ceremony. The five greeters and village residents share the upright Forest Minish design. Festari and Gentari have separate robes, headwear and facial hair. The original script still controls each entrance, dialogue branch and story flag.

The route test checks that Vaati stays hidden until the gate opens and enters with his cap attached to the skeleton. It checks village models against the named roles and verifies the four characters’ 13 motion assignments, single materials, triangle limits and skin bindings. Open Vaati’s entrance (`proof/src/test.html#16:67`), the village greeting (`proof/src/test.html#17:38`), Festari (`proof/src/test.html#31:22`) or Gentari (`proof/src/test.html#17:48`) to see them in context.

## Verification

For [Vaati and the Minish](Assets.md#vaati-and-the-minish), all 2,039 sampled frames across 13 clips produced finite joint matrices. The GLB round trip matched the in-game vertices within 0.000001 m at five points per clip. The browser adds blinks during play and moves the mouths of Vaati and the Forest Minish during their lines. Those live facial responses are separate from the skeletal clips in the GLBs.

The automated route (`proof/src/test.html`) advanced 284 dialogue pages through 26 rooms and observed 119 distinct model and clip combinations. It verified all 26 festival records before and after the drawing, the broken hilt across an award and a chapter reload, and the roll distance and wall stop. It exercised the town exit, Beedle, Pina, festival guard, castle maid, reflected nut, guard knockdowns and departure, restored conversations with Daltus and Potho, council items, hills detour, Octorok fight, Ezlo joining Link, shrinking in both directions and the hollow log. Final screenshot in Edge at 1280 × 760 (`proof/src/deepwood.png`).

The village pass exercised the lily crossing, five arrivals, Gentari before the nut, Festari’s three branches, crate push, nut, five optional houses, marked map, north passage, shrine hint and re-entry. It replayed the stump, barrel house, South Hyrule Field and Minish Village checkpoints before resuming the shrine. It also checked the tiny tunnel mask, selected spawn lists, independent skeletons and all 233 combinations including the shrine variants at three frames.

The original route checks the collision buffers, 26 delayed festival records and 556 indexed obstacles. The extended route checks actor coordinates and initial collision bytes except the trail, whose live buffer receives object tile changes. The same logic runs without rendering or audio via `node src/check.cjs`. The Edge harness also supports intro (`proof/src/test.html#17:38-compare`), barrel (`proof/src/test.html#31:31-compare`) and shrine (`proof/src/test.html#11:18-compare`) snapshots.

Open indoor views (`proof/src/test.html#rooms`) or outdoor views (`proof/src/test.html#outside`) at 1920 × 1280 for the two scenery sheets. For a live checkpoint with actors, use stage 5 (`proof/src/test.html#5-compare`), stage 11 (`proof/src/test.html#11-compare`) or the castle handoff (`proof/src/test.html#16:56-compare`) at 1280 × 760. Reload after changing a test hash. Use the regular [game](../src/index.html) for play.

The test uses accelerated simulation ticks, disables audio and bypasses local saves. It does not establish exact frame timing or full script parity. Browser input, save restoration and sound still need manual testing across devices.

## USA cartridge integration

The importer (`proof/src/extract_gba.py`) decoded 28 rooms and 45 map layers. The first section has 65 actor and object records and 21 townsperson message references. The new route adds 131 entity records, 38 transitions and two lily paths. See [map evidence and rebuild steps](Maps.md). The browser now uses separate festival and ordinary town maps. The Edge route cuts the field shrubs, verifies that a sword strike leaves the Eastern Hills rock intact, then lifts, carries and throws it. The route also traverses the detour through all three Eastern Hills rooms.

Compare the festival (`proof/src/animatedTown.png`) or open the comparison test (`proof/src/test.html#11-compare`). The left panel is a projection of the decoded background. Earlier prototype screenshots show obsolete scenery.

## Fidelity limits

- Collision uses the ground layer and a point for Link. The browser handles interactive tiles separately. The 3D models and material assignments are visual approximations. The water surface moves, and most scenery is static. Full room scripts, scheduled spawns and layer changes remain incomplete.
- Some native calls, flags, camera speeds, text timing, effects, animation timing, player macros and sound codes are approximated or omitted. Scripted events use a browser sequence runner. No full frame or line comparison against a running original was performed.
- Original LA meshes are used for several different Minish Cap roles. Zelda, the festival crowd, the king, the minister and guards use Echoes of Wisdom costumes and rigs. The supplied Blender model provides Ezlo. See the [cast list](Assets.md). The current route ends on the first ledge at [Mt. Crenel’s Base](MountCrenel.md).
