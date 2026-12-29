# The Minish Road release

> These notes cover the original development workspace. Test tools, builds and visual references under `proof/` are local only. See the [current setup](../README.md#run-locally) and [wiki](README.md) for a fresh clone.

[Wiki](README.md) · [Current local game](../src/index.html) · Previous extracted release (`proof/release/The-Minish-Road/index.html`) · Compare both versions (`proof/src/release-comparison.html`)

## Current status

[Play on GitHub Pages](https://minishfan.github.io/MinishCap/) · [Version 36 completion guide](Completion36.md)

## Version 36 · 29 December 2026

This release restores the Castle Garden and Hyrule Town chest interactions and the Cave of Flames minecart on re-entry. It also corrects Kinstone and Shell limits, keeps questions visible during selection, restores missing replies and lets Link complete the three Pico Bloom requests.

The local offline package is `proof/release/The-Minish-Road-v36.zip`. Extract the ZIP and open `index.html`. The [completed save](Completion36.md#completed-save) is a separate file. Existing saves remain compatible.

## Version 35 · 29 December 2026

Published at 17:03:30 UTC. Reload an open game tab to see the update. For offline play, extract the ZIP and open `index.html`. Version 34 remains available as a ZIP (`proof/release/The-Minish-Road-v34.zip`) and extracted reference (`proof/release/reference-v34/index.html`).

This build includes the [cast and combat animations](CastMotion.md), Easy guidance for the Gregal detour, a walkable school exit (`proof/src/side-quest-school.png`), corrected newsletter delivery and clear reading desks (`proof/src/side-quest-books.png`). The completed save (`proof/release/The-Minish-Road-v35-complete.json`) is a separate download. Back up your game before importing it in Settings. Choosing **Replace save** also replaces the chapter history.

### Version 35 verification

* The [Easy ×5 tour](Completion35Report.md) started in the bedroom and played 161 chapters in order. The [21 postgame trips](Route35.md) finished at home with all 20 hearts, 44 pieces, 100 fusions, 136 figurines and the Mirror Shield. The full verifier (`proof/src/complete-v35.log`) checked 160 earned chapter starts, 121 postgame pickups and matches, 480 distinct rooms and the ending.
* An independent story replay (`proof/src/verified-v35-release.log`) found a guidance target in 418,380 samples. A final decoration change cleared the newsletters. The finished package passed save read-back (`proof/src/save-readback-v35.log`) and Settings import (`proof/src/v35-browser-import.log`) in an isolated Chrome profile. View the inventory (`proof/src/v35-save-import.png`).
* The package check (`proof/src/package-v35.log`) matched 404 game files across staging, the ZIP, the checkout and the deployment archive, plus the Site manifest in the archive. The live check (`proof/src/live-v35.log`) confirmed all 33 changed scripts byte for byte and verified the order of 256 scripts and seven stylesheets. Early responses for animation.js (`proof/src/live-v35-initial.log`) and mazaal.js (`proof/src/live-v35-second.log`) differed during rollout. Both matched at their usual URLs on the final pass.

Source commit `4344e256938410fa5b8547c59b0fa535cbe964b8`. The ZIP is 135,671,645 bytes compressed and 179,672,953 bytes extracted.

| File | SHA-256 |
| --- | --- |
| Version 35 ZIP (`proof/release/The-Minish-Road.zip`) | `63b9603664ec109d2964b1999d97453772eb886879c56b6eddfb34ac47ed0de5` |
| Completed save (`proof/release/The-Minish-Road-v35-complete.json`) | `3873760d541ec404c53f5d64a132af2394de01231ab42c661846084ac818aa55` |
| Site archive (`proof/release/minish-site-v35.tar.gz`) | `7ed53712e758782cd01ac02a6c321f5e392f5a65b5b63dd06ded74d799785a88` |

## Version 34 · 29 December 2026

Published at 14:33:48 UTC. Reload an open game tab to see the new interiors. For offline play, extract the ZIP and open `index.html`. The version 33 ZIP (`proof/release/The-Minish-Road-v33.zip`) and extracted reference (`proof/release/reference-v33/index.html`) are available for comparison.

The [interior update](InteriorDesign.md) gives 118 rooms new lighting, furnishings and floor finishes. Compare 125 paired views (`proof/src/interior-design-comparison.html`), including Smith’s workshop, the town shops, Rem’s workbench, the school, Minish homes and the Wind Tribe Tower. Smith’s tool rack now clears the walking lane. Melari’s workshop, dining area and dormitory furniture fit the original recesses.

### Version 34 verification

* The packaged Easy ×5 replay (`proof/src/verified-v34.log`) followed all 161 chapters in order and visited 370 rooms. The route (`proof/src/walkthrough-v34.log`) returned Link to his bed after the credits. The guidance check (`proof/src/guide-v34.log`) covered 1,131 objectives and 394,354 samples. The final record matched the reviewed local run.
* All 16 packaged checks (`proof/src/staged-v34.log`) passed. The USA cartridge check (`proof/src/indoor-design-rom.log`) covered all 45,153 layer cells in the 118 changed interiors. The version 33 comparison (`proof/src/indoor-design-audit.log`) matched 106,188 movement probes and 199 actor and interaction records.
* The packaged scenes (`proof/src/indoor-design-v34-audit.log`) matched the reviewed build in 539 rooms. The 28 paired Edge views (`proof/src/indoor-design-v34.png`) matched byte for byte (`proof/src/indoor-design-v34.log`).
* The archive check (`proof/src/package-v34.log`) matched the 397 game files across the ZIP, staging folder, checkout and deployment archive. The saved version includes the hosting manifest. The live check (`proof/src/live-v34.log`) confirmed 249 scripts and seven stylesheets in release order. All 18 added or changed scripts (`proof/src/changed-v34.log`) matched the ZIP.

Source commit `498d508802be561db635d74820298b76384da8c4`. The ZIP is 132,999,419 bytes compressed and 175,796,877 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 34 ZIP (`proof/release/The-Minish-Road-v34.zip`) | `93127e649d393fe741e2686a929cd0a7fe64b08151eadbe928d4a55f46ab43fb` |
| Site archive (`proof/release/minish-site-v34.tar.gz`) | `7f011e77e1a48f3fce5ec9c50b6c0f5618107cfe823cfa0c0247274ed1ecd4a3` |

## Version 33 · 29 December 2026

Published at 13:55:29 UTC. Reload an open game tab to pick up the new scenes. For offline play, extract the ZIP and open `index.html`. The version 32 ZIP (`proof/release/The-Minish-Road-v32.zip`) remains available.

The [dungeon and cave update](DungeonDesign.md) adds carved stonework, warmer lamp light, reflections beside lava, frosted paths, clearer water depth and distinct borders on raised walkways. Compare 72 views (`proof/src/dungeon-design-comparison.html`). The [Castor Wilds fix](DungeonDesign.md#returning-after-a-fall-in-battle) returns Link to the last completed one-way landing after death. He can continue south without getting trapped behind the eastern Eyegore.

### Version 33 verification

* The verified packaged replay (`proof/src/verified-v33.log`) started in Link’s bedroom on Easy ×5, visited 370 rooms across all 161 chapters and returned to bed after the credits. The route log (`proof/src/walkthrough-v33.log`) shows the west bank retry at (216, 584). All 399,716 guidance samples (`proof/src/guide-v33.log`) had targets in bounds.
* All 16 packaged checks (`proof/src/staged-v33.log`) passed. They include death, reload, keyboard and tap movement at all three Castor landings. The USA cartridge check (`proof/src/dungeon-design-rom.log`) covered 786 loaded layers in the 399 changed rooms. Using the same enemy wave in Simon’s Simulation removed one false positive from the original count.
* The packaged and reviewed game (`proof/src/dungeon-design-v33.log`) matched in all 539 sampled rooms. The ten paired Edge views (`proof/src/passage-design-v33.png`) also matched the reviewed sheet byte for byte (`proof/src/passage-design-v33.log`).
* The package check (`proof/src/package-v33.log`) matched all 395 files in staging, the ZIP, the Site checkout and the deployment archive. The archive adds the hosting manifest. The live check (`proof/src/live-v33.log`) verified 247 scripts and seven stylesheets in release order and matched all 22 changed scripts (`proof/src/changed-v33.log`) to the ZIP.

Source commit `bb5c7fcb05adbd049d01de309a39429fade48e1c`. The ZIP is 132,792,467 bytes compressed and 175,456,372 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 33 ZIP (`proof/release/The-Minish-Road-v33.zip`) | `631a7b0a97075a6fd5e30d95455e015e4afab2c68565bc2f5e5fb89f68f16c8a` |
| Site archive (`proof/release/minish-site-v33.tar.gz`) | `89feca6fd36c78ebf98b84f32663b8d08c8cdde850dd9eb5e1bbacd69d8ce313` |

## Version 32 · 29 December 2026

Published at 13:13:58 UTC. Reload an open game tab to see the changes. For offline play, extract the ZIP and open `index.html`. The version 31 ZIP (`proof/release/The-Minish-Road-v31.zip`) remains available.

The [world design update](WorldDesign.md) adds distinctive [town signs and roof colours](TownDesign.md), worn trails, regional lighting, [woodland planting](NatureDesign.md), [clearer water depths](ShoreDesign.md) and [layered Mt. Crenel ledges](CrenelDesign.md). In the Trilby Highlands digging cave (`proof/src/trilby-well-comparison.png`), the original recessed steps are visible down to the last tread. The USA transfer remains at (136,148).

### Version 32 verification

The packaged Easy ×5 replay (`proof/src/walkthrough-v32.log`) started in Link’s bedroom and returned there after the credits. The verifier (`proof/src/verified-v32.log`) confirmed 161 ordered chapters and 370 rooms. All 390,520 guidance samples (`proof/src/guide-v32.log`) across 1,130 objectives had targets in bounds. Version 31 and version 32 visited the same set of rooms and showed the same 1,250 dialogue pages in order. The runs differed in elapsed ticks and deaths.

All 12 packaged checks (`proof/src/staged-v32.log`) passed, including 80 stair centres, all six recessed stairwells, digging cave transfers and both water sweeps. Eight packaged Edge views (`proof/src/world-design-v32.png`) matched the reviewed scenes within the pixel comparison tolerance (`proof/src/world-design-v32.log`). The live check (`proof/src/live-v32.log`) confirmed the loading order of 247 scripts and seven stylesheets. All nine updated scripts (`proof/src/changed-v32.log`) matched the ZIP byte for byte.

The package check (`proof/src/package-v32.log`) matched all 395 files across staging, the ZIP, the Site checkout and the deployment archive. The archive adds the hosting manifest. Source commit `973adfb4728e64559ac086f11a02abc090643d30`. The ZIP is 132,779,971 bytes compressed and 175,425,667 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 32 ZIP (`proof/release/The-Minish-Road-v32.zip`) | `9206199b3b853a861e25fbc953b66b2180191d9bc9264930f9dd8796c95b657f` |
| Site archive (`proof/release/minish-site-v32.tar.gz`) | `80468cf30c45a483117807058e9514cc5c460fd8790cc2b20ff14306860a287e` |

## Version 31 · 29 December 2026

Published at 12:37:56 UTC. Reload an open game tab to pick up the fix. For offline play, extract the ZIP and open `index.html`. The version 30 ZIP (`proof/release/The-Minish-Road-v30.zip`) remains available.

The [Easy arrow in the Cave of Flames](FlameEnemies.md#spiny-chuchus-in-easy-mode) appears the moment Link lands below the west ledge. It follows the nearest visible Spiny Chuchu, points to the next arrival between enemies and switches to the Cane chest after victory. See the matching ×5 views (`proof/src/chuchu-guide-comparison.png`).

### Version 31 verification

The packaged Easy ×5 replay (`proof/src/walkthrough-v31.log`) started in Link’s bedroom and returned there after the credits. The verifier (`proof/src/verified-v31.log`) recorded 161 ordered chapters, 370 rooms and 391,961 guidance samples with zero missing targets. All 228 fight samples and 67 chest samples (`proof/src/guide-v31.log`) had targets. The save, events, dialogue and timing matched version 30.

All 12 regression checks (`proof/src/staged-v31.log`) and four browser comparisons (`proof/src/chuchu-guide-review.log`) passed. The enemy persistence test now uses the current bomb fuse, Rupee Like recovery and Octorok damage. The only changed game file (`proof/src/changed-v31.log`) was `guide-early.js`. The live check (`proof/src/live-v31.log`) confirmed the script matched the ZIP byte for byte and verified the loading order of all 247 scripts and seven stylesheets.

All 395 files (`proof/src/package-v31.log`) matched across staging, the ZIP, the Site checkout and the deployment archive. The archive adds the hosting manifest. Source commit `21dc680207f77c8f7a7cb37749c76459e0aad4c2`. The ZIP is 132,693,839 bytes compressed and 175,305,745 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 31 ZIP (`proof/release/The-Minish-Road-v31.zip`) | `d81fe392a7d8cf99ece9ab039841e4442b587f42f9dce24a1e6c04906a0d503c` |
| Site archive (`proof/release/minish-site-v31.tar.gz`) | `cf2be5628d7ce89bf147f311aba59abb664017fc54d99091f7d51c846727c794` |

## Version 30 · 29 December 2026

Published at 12:26:08 UTC. Reload an open game tab to pick up the changes. For offline play, extract the ZIP and open `index.html`. The version 29 ZIP (`proof/release/The-Minish-Road-v29.zip`) remains available.

- **[Fairy capture](BottleCatch.md)** — Equip an Empty Bottle from Inventory or Settings. Face a loose Fairy and press **H** on the keyboard or **X** on the gamepad or touchscreen. Link [swings the bottle](Animations.md#bottle-swing) and keeps the Fairy in the chosen slot. Press the same control to use it. Walking into a loose Fairy still restores all hearts.
- **[Completion Triforce](Ending.md#the-loading-screen-after-a-clear)** — The loading screen shows a gold Triforce in the upper right after either save choice at the end of the credits. A completed save also unlocks the emblem when imported. This marker stays in the browser across new adventures.
- **[Animal collisions](AnimalCollisions.md)** — Dogs, cats, Cuccos, chicks, cows and Epona occupy space on their own floor. The bridge cat stays on its deck. Link can move away from contact in older saves.
- **[Characters and shops](CharacterPlacement.md)** — Counters and furniture leave the attendants room to stand. The rental exits stay open when Gorman is outside. The [shop checks](TownCharacterPlacement.md) cover 72 interiors and 17 interaction points.

### Version 30 verification

All 28 regression checks (`proof/src/staged-v30.log`) and eight browser checks (`proof/src/browser-v30.log`) passed. Browser checks used simulated touch and controller input. The packaged Easy ×5 replay (`proof/src/walkthrough-v30.log`) began in the bedroom, covered 161 ordered chapters in 370 distinct rooms and returned to bed after the credits. All 14 exported saves matched the development run byte for byte. The verifier (`proof/src/verified-v30.log`) recorded one missing guidance target during the Spiny Chuchus fight. The encounter completed. The [geometry audit](CharacterPlacement.md#how-to-verify) describes the separate pose samples and their limits.

All 395 game files (`proof/src/package-v30.log`) matched across staging, the ZIP, the Site checkout and the deployment archive. The saved archive includes the hosting manifest. Source commit `69dd22d274dee21d53d677cfba99c0e5c57785f5`. The live check (`proof/src/live-v30.log`) confirmed the loading order of 247 scripts and seven stylesheets. All 42 changed scripts and both changed stylesheets (`proof/src/changed-v30.log`) matched the release byte for byte.

The ZIP is 132,693,718 bytes compressed and 175,305,496 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 30 ZIP (`proof/release/The-Minish-Road-v30.zip`) | `0ecf0637eaae64b26ca1d07e47ee61269aed44fb35b6eafcb423439e75574dcd` |
| Site archive (`proof/release/minish-site-v30.tar.gz`) | `b54f8821f42679c632c870012ce3e5ae4d52df35263b69338ed2e133f395fc9a` |

## Version 29 · 29 December 2026

Published at 11:44:10 UTC. Reload an open game tab to pick up the changes. For offline play, extract the ZIP and open `index.html`. The version 28 ZIP (`proof/release/The-Minish-Road-v28.zip`) remains available.

- **[Dark Hyrule Castle](DarkWalkthrough.md)** — Solve the Four Sword return switches, follow the Minish fall into the prison and collect both the Map and Compass. The tower paths now include the missing drops, the solo spin solution, the Gust Jar bomb crossing and the supply rooms.
- **[Vaati](VaatiBoss.md) and [the escape](Ending.md)** — Reborn uses eye lasers and a binding spell. Wrath’s arms dive and surface. The bell run includes the three Darknuts and a retry. During Zelda’s escape, walk into a loose Fairy to heal or use the interaction control with an empty bottle to save one for later.
- **[Last hearts](WoodsAndVeilTour.md#final-hearts-before-vaati) and postgame** — Take the Lake Hylia tunnel to [Librari’s house](Librari.md) for a separate full Heart Container. The earlier 44-piece, 100-fusion save can still earn it. The [Mirror Shield](GoronCave.md#the-mirror-shield) reflects projectiles. After all 136 figurines, the [Carlov Medal](OptionalTown.md#carlov-and-herb) appears in Inventory.

### Version 29 verification

All 35 packaged checks (`proof/src/staged-v29.log`) and three Edge checks (`proof/src/browser-v29.log`) passed. The Easy ×5 replay (`proof/src/walkthrough-v29.log`) continued the previous Wind Element save at chapter 141. It covered all 71 connected castle maps, all eight chests and both shortcuts. The final record (`proof/src/verified-v29.log`) matched the development replay byte for byte. The game resumed at Link’s bed after the credits. The [audit](DarkWalkthrough.md#replay-and-limits) explains the separate optional tests, their supplied prerequisites and the buried Like Like in the northern lake tunnel.

All 395 game files (`proof/src/package-v29.log`) matched across staging, the ZIP, the Site checkout and the deployment archive. The Site archive adds the hosting manifest. Source commit `fcacc3c7b7086fc0569800799fe448ba99ff08d7`. The first live check (`proof/src/live-v29-initial.log`) received version 28 of `dojo-rooms.js` and `ezlo.js`. The live recheck (`proof/src/live-v29.log`) confirmed the expected order of 247 scripts and seven stylesheets. All 48 changed scripts (`proof/src/changed-v29.log`) matched version 29 byte for byte.

The ZIP is 132,627,866 bytes compressed and 175,193,744 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 29 ZIP (`proof/release/The-Minish-Road-v29.zip`) | `4d564def56b0e9ad8af348806055dd83eeec5dc16dc9643cd9909a32f1a54bab` |
| Site archive (`proof/release/minish-site-v29.tar.gz`) | `b5cc7fbf41b1907de47845844252abc51b98be0ad6508fc45758b979d736dfe5` |

## Version 28 · 29 December 2026

Published at 11:03:05 UTC. Reload an open game tab to pick up the changes. For offline play, extract the ZIP and open `index.html`. The version 27 ZIP (`proof/release/The-Minish-Road-v27.zip`) remains available.

- **[Royal Valley](RoyalValley.md) and [Royal Crypt](RoyalCrypt.md)** — Recover Rupees dropped after a Takkuri hit, see the ghost fusion scenes and open Gina’s grave. The replay follows the six connected Crypt rooms through Gustaf’s gift. The [henhouse and rooftop Cucco](TownCuccos.md#the-rooftop-cucco) follow the ghost’s departure.
- **[Veil Falls](VeilFalls.md) and [Cloud Tops](CloudTops.md)** — Easy guidance covers the block detour. The Red Wisp curses Link and responds to the Gust Jar. Gale and Hailey accept outdoor fusions. Facing the chest or Gale at the tower selects the intended interaction.
- **[Palace of Winds](PalaceWalkthrough.md) and [Gyorg](GyorgPair.md)** — Death on the upper grate in room 26 now returns Link to the correct floor. Older saves stranded at six entrances recover on load. The lower bridge heart, shutter switches, bomb chain, enemy rewards and exit portal have been corrected. With too few bombs for the cracked wall, Easy mode leads to five bombs under a skull and back.

### Version 28 verification

All 36 packaged checks (`proof/src/staged-v28.log`) and the Edge smoke test (`proof/src/browser-v28.log`) passed. The Easy ×5 replay (`proof/src/walkthrough-v28.log`) continued the previous chapter 102 lake save, visited all 51 Palace rooms, opened 14 dungeon chests, cleared seven Gyorg phases and returned to the Wind Tribe roof with ten full hearts. The save history (`proof/src/verified-v28.log`) matched the development run through chapter 141. The [walkthrough audit](PalaceWalkthrough.md#limits) identifies optional branches tested separately.

All 395 game files matched across staging, the ZIP, the Site checkout and the deployment archive. The archive also includes the hosting manifest. Source commit `544a6f8a91c0681ac749bcc40e8293a0377235b7`. The first live check returned version 27 of `road-items.js`. The live recheck (`proof/src/live-v28.log`) verified 247 scripts and seven stylesheets in release order. All 23 changed scripts (`proof/src/changed-v28.log`) matched the ZIP byte for byte.

The ZIP is 132,545,037 bytes compressed and 175,040,943 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 28 ZIP (`proof/release/The-Minish-Road-v28.zip`) | `c404107a6bbd7b74a9aa53be2a9005759a9c10a07303282fcafaece7847eb4cc` |
| Site archive (`proof/release/minish-site-v28.tar.gz`) | `94e6205e3051e1fed5ccb93a5fee3cb290e2489491c5581d489dcec8e7811e32` |

## Version 27 · 29 December 2026

Published at 10:17:16 UTC. Reload an open game tab to pick up the changes. For offline play, extract the ZIP and open `index.html`. The version 26 ZIP (`proof/release/The-Minish-Road-v26.zip`) remains available.

- **Automatic HUD hiding.** When the browser detects a joystick or gamepad, the D-pad, action buttons and tool tray disappear. The buttons return when the last controller disconnects. Hearts, Rupees, Inventory and the Easy objective stay visible. If the browser needs input to recognize a controller, press and release a button.
- **Mobile multitouch.** Hold Right and tap B with a second finger to roll. Lift B to keep walking, or release the D-pad first to stop after the roll. Steering works independently of held tools and sword charges. See the [control guide](ControlsReference.md#on-screen-controls) and compare the packaged touch (`proof/src/handheld-staged-touch.png`) and controller (`proof/src/handheld-staged-controller.png`) views.

### Version 27 verification

All nine packaged suites (`proof/src/staged-v27.log`) and eleven Edge checks (`proof/src/browser-v27.log`) passed. The browser checks covered both finger release orders, repeated rolls, canceled touches, a connected idle controller, switching controllers, the last disconnect, remapping and the equipped X item. The tests used simulated touch events and gamepad snapshots. Physical devices were not tested.

All 395 game files matched across staging, the ZIP, the Site checkout and the deployment archive. The deployment archive also includes the hosting manifest. Source commit `f7f6cfe67494202f8f6a1dab952ce05557107376`. The first HUD stylesheet response briefly matched version 26. The live recheck (`proof/src/live-v27.log`) verified the order of 247 game scripts and seven stylesheets. The three changed files (`proof/src/changed-v27.log`) matched the ZIP byte for byte.

The ZIP is 132,535,074 bytes compressed and 175,014,237 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 27 ZIP (`proof/release/The-Minish-Road-v27.zip`) | `2ca6e883a3e4891f6b1a5ee97fff41c17e965724a477eb8184196dd3eb509ace` |
| Site archive (`proof/release/minish-site-v27.tar.gz`) | `7dfb83daddb0c5e57f51e0c51e3d80f6b36d3eb9f861f425d96550bc372c5dd4` |

## Version 26 · 29 December 2026

Published at 09:48:58 UTC. Reload an open game tab to pick up the changes. For offline play, extract the ZIP and open `index.html`. The version 25 ZIP (`proof/release/The-Minish-Road-v25.zip`) remains available.

| Area | What changed |
| --- | --- |
| [Lake Hylia and the library](DropletsWalkthrough.md#41-the-flippers) | Follow the book clues, get past the cats and alley dog, knock down the mayor’s four masks and complete the Power Bracelets and Flippers trials. Return with the Lantern for the frozen shell chest. |
| [Optional routes](DropletsWalkthrough.md#42-overworld-extras) | Explore the two Minish Woods ice rooms, Trilby Fairy Fountain and Castor Wilds digging cave. This update also fixes the third town tunnel chest, charm bottles, Magical Boomerang steering, second Kinstone offers and early swimming routes to Veil Falls. |
| [Temple of Droplets](DropletsWalkthrough.md#43-temple-of-droplets) | Take the Compass route before the Lantern and return for both frozen chests on the same lily pad. The right pot drops the green Kinstone and the Lantern chest leaves room to move. The update also corrects the beetles, Pestos, Winders, Big Octorok and green exit. |

### Version 26 verification

The packaged Easy ×5 replay (`proof/src/walkthrough-v26.log`) resumed from the [bedroom run’s own Temple entrance save](RunWater.md). It returned to Lake Hylia at chapter 102 with the Water Element and nine full hearts. The verified history covers all three book returns, 41 Temple rooms, 13 chests, 22 hidden Rupees, the jar Kinstone and both boss rewards. The [overworld checks](DropletsWalkthrough.md#verification-and-limits) used separate starts.

All 28 distinct packaged suites passed across the initial run (`proof/src/staged-v26.log`) and reward recheck (`proof/src/staged-v26-recheck.log`). The first fountain test assumed the jar paid nothing. The corrected test checks the two chest amounts after both an empty jar and a one-Rupee drop. This required no gameplay change.

All 395 game files matched across staging, the ZIP, the Site checkout and the deployment archive. The archive includes the hosting manifest. Source commit `a7f9b3f661352266fc55179dc06722840c51b1cd`. The first live requests for two scripts briefly returned version 25 content. The live recheck (`proof/src/live-v26.log`) confirmed the order of all 247 game scripts and verified all 40 changed scripts (`proof/src/changed-v26.log`) byte for byte.

The ZIP is 132,534,202 bytes compressed and 175,011,729 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 26 ZIP (`proof/release/The-Minish-Road-v26.zip`) | `e5e6ddf0512276a60df26f3bdf8d7b93053c32be12edc5fb7ba37208e191ce2e` |
| Site archive (`proof/release/minish-site-v26.tar.gz`) | `e2a0fe77ddbdeec59f837032b6a15315c1c87dad7fa1e4eccfa78a29c8cc23fd` |

## Version 25 · 28 December 2026

Published at 22:24:21 UTC. Reload an open game tab to pick up the changes. For offline play, extract the ZIP and open `index.html`. The version 24 ZIP (`proof/release/The-Minish-Road-v24.zip`) is available for rollback.

| Area | What changed |
| --- | --- |
| [Town and the mountain approach](CaveOfFlamesWalkthrough.md#second-audit-findings) | Use the Boomerang after buying it. The road and mountain encounters now include the missing Keatons, covered beetles and Peahats that the Gust Jar can bring down. |
| [Mt. Crenel boulder puzzles](Ascent.md#boulder-puzzles) | Push the rocks one tile at a time to fill three sockets across two puzzles. Easy mode guides the pushes. You can save partway through. |
| [Optional mountain routes](CaveOfFlamesWalkthrough.md#optional-mountain-chests) | Both routes to the fifth Kinstone chest work. The pickup shows the actual half, the west vine pays its red Rupee once and the Gust Jar can reach the pots across the mushroom gap. |
| [Cave of Flames](CaveOfFlamesWalkthrough.md#what-version-24-missed) | Includes the dungeon encounter and crossing fixes, the Minish jump in the map chamber, collectible recovery drops before the boss and Gleerok’s final sweep. |

### Version 25 verification

The Easy ×5 playthrough (`proof/src/walkthrough-v25.log`) started in the bedroom without a prepared save or chapter selection. It reached chapter 41, defeated Gleerok, collected the Fire Element and returned through the green warp with 7/7 hearts. The run covered six mountain chests, 13 dungeon chests, ten Kinstone halves, eight Pieces of Heart, four Wind Crests, both shortcuts and three deaths. All 16 packaged test suites (`proof/src/staged-v25.log`) passed. The [walkthrough audit](CaveOfFlamesWalkthrough.md#verification-and-limits) lists the separate room tests and remaining enemy behavior differences.

All 393 game files matched across staging, the ZIP, the Site checkout and the local deployment archive. The archive also includes the hosting manifest. Source commit `87fccb64296ff9bad6f0bb650b059aecfc899e67`. The live check (`proof/src/live-v25.log`) verified all 245 game scripts in order and all 21 changed scripts (`proof/src/changed-v25.log`) byte for byte. The hosted page wraps the game differently from the offline HTML.

The ZIP is 132,477,664 bytes compressed and 174,855,808 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 25 ZIP (`proof/release/The-Minish-Road-v25.zip`) | `d3933817475c7f64b848138a5dc855320fc6c7c8e587f7afc909f5b5ca3b2cad` |
| Site archive (`proof/release/minish-site-v25.tar.gz`) | `83f322d5161aae5f672d8e4ab50ebddf7dc9266b3fcc18145821aa78291a98c3` |

## Version 24 · 28 December 2026

Published at 20:24:59 UTC. Reload an open game tab to see the new controls. For offline play, extract the ZIP and open `index.html`. The previous ZIP (`proof/release/The-Minish-Road-v23.zip`) remains available.

| Change | How to use it |
| --- | --- |
| [X item](ControlsReference.md#equip-an-item-on-x) | Choose a tool in Settings or Inventory. X on the controller and touchscreen uses that tool. The shield is the default. Hold LB to guard while another tool is equipped. Y swings the sword. |
| [Keyboard and gamepad bindings](ControlsReference.md#remap-buttons) | In Settings, choose Keyboard or Gamepad, select an action and press its new key or button. Occupied bindings swap places. H uses the equipped tool on a fresh keyboard layout. Keyboard X still rolls. |
| [Deepwood Shrine](DeepwoodWalkthrough.md) | Includes the festival and castle departure changes, Woods encounters and shrine puzzle fixes. |
| [Fortress of Winds](FortressWalkthrough.md) | Includes the optional detours, rewards and route changes through the Ocarina of Wind. |

### Release checks

The staged controls and Edge tests (`proof/src/browser-v24.log`) used simulated controller and touch input. X reflected the nut during the first shield encounter, including with a later tool saved as the preferred item. The tests also exercised overlapping X and LB holds, selecting tools, drag aiming, remapping, reset and reload. The handheld tests (`proof/src/handheld-v24.log`) checked the existing Roll, movement and sword controls. Compare Settings (`proof/src/quick-item-staged-desktop.png`) · Compare touch controls (`proof/src/quick-item-staged-phoneHud.png`)

All 11 staged gameplay suites (`proof/src/staged-v24.log`) passed. The source route checks (`proof/src/controls-v24-dev.log`) included an Easy ×5 run from the bedroom to the Ocarina of Wind at checkpoint 75 without chapter selection or loaded saves. That run included 10 deaths. Separate test fixtures covered the optional routes and the later boss encounters.

All 392 game files matched across staging, the ZIP, the Site checkout and the deployment archive. The Site archive includes the hosting manifest. Source commit `65cf8edb6aa4cc555e800662d604e135290c3671`. The live check (`proof/src/live-v24.log`) verified the updated controls markup, all 244 external scripts in order and all 80 changed scripts and styles byte for byte.

The ZIP is 132,465,378 bytes compressed and 174,823,141 bytes extracted.

| Package | SHA-256 |
| --- | --- |
| Version 24 ZIP (`proof/release/The-Minish-Road-v24.zip`) | `123ca5efc798dd9588c8158612d05189ef0c26e8fe09130f2102f89b090c88ad` |
| Site archive (`proof/release/minish-site-v24.tar.gz`) | `fd7710b3096e1e147c82e1d10104e9fdd9ee2d9e5b1607788a4f1f6d58692b4c` |

## Version 23 · 28 December 2026

Published at 18:11:06 UTC. Reload any open game tabs to pick up the changes. For offline play, extract the ZIP and open `index.html` with the other files beside it.

| Change | What to expect |
| --- | --- |
| [Water depth](Flippers.md#water-access) | Walk through shallow ponds from the start. Entering deep water without Flippers triggers a fall, costs ¼ heart and returns Link to the bank he came from. Compare the two versions (`proof/src/water-depth-comparison.png`) |
| [Pegasus Boots](Boots.md#clearing-leaves-with-the-boots) | A charged dash clears the low plants and flowers along the path through Castor Wilds. The mud still makes Link sink if he stops. See the swamp crossing (`proof/src/boots-swamp-comparison.png`) |
| [Healing](ItemDrops.md#healing) | A regular heart restores one heart. Fairies, Pieces of Heart and boss Heart Containers refill all hearts. Red Potions and inn stays restore up to five. Compare pickups (`proof/src/healing-comparison.png`) |
| [Roll collisions](ControlsReference.md#on-screen-controls) | Rolls and Roll Attack slides stop at living enemies on Link’s level. Link can roll away, pass a defeated enemy or cross a bridge over one. Compare the Ranch and Cave of Flames (`proof/src/roll-enemy-comparison.png`) |

### Release checks

All 23 staged suites passed. The five water and swamp suites (`proof/src/staged-v23-water.log`) covered 40 outdoor scenarios, 33 interior maps, both layers of 283 dungeon and sky maps and 58 swamp clumps. The 18 other suites (`proof/src/staged-v23.log`) covered roll collisions, pickups, rewards, lessons, boss fights and saves. The 44-piece check used room fixtures and linked exports. The browser checks (`proof/src/browser-v23.log`) passed on desktop (`proof/src/handheld-v23-desktop.png`) and at phone size (`proof/src/handheld-v23-small.png`) in Edge.

The public verification (`proof/src/live-v23.log`) matched all 31 changed scripts byte for byte and confirmed the order of the 241 external scripts on the live page. All 389 game files matched across the ZIP, staged build, Site checkout and deployment archive. The Site archive also contains the hosting manifest. Source commit `3a765890192b8aa91c77144421e27ff3dd405fd0`.

The ZIP is 132,350,817 bytes compressed and 174,608,023 bytes extracted. The version 22 backup (`proof/release/The-Minish-Road-v22.zip`) retains its original checksum.

| Package | SHA-256 |
| --- | --- |
| Version 23 ZIP (`proof/release/The-Minish-Road-v23.zip`) | `81d41d0a19f3778c0dbb21f0cbb4b46037077012bb26222f170c44c0bee1778b` |
| Site archive (`proof/release/minish-site-v23.tar.gz`) | `50c548b4a42024036943e804dfa3695828f56d5740fa7da44137802c66b1ebce` |

## Version 22 · 28 December 2026

Published at 17:22:30 UTC. Reload an existing tab to pick up the changes. Older saves still work. If Link was stranded in water without the Flippers, loading the save moves him to a nearby bank.

### Water and equipment

Link needs the [Flippers](Flippers.md#water-access) to enter open water, including shallow edges. Walking, rolling, dashing and tapping all use the same restriction. Cross on bridges, ice or lily pads. Follow the paved paths (`proof/src/water-crossings-comparison.png`) through Minish Woods, Western Wood, Lake Hylia and Castor Wilds before the library quest. With the Flippers, full-size Link wades through shallows and swims in deep water.

The [B button](ControlsReference.md#on-screen-controls) flashes only for a roll. The [Pegasus Boots](Boots.md#clearing-leaves-with-the-boots) scatter leaves when a charged dash clears grass or shrubs. The [Gust Jar](Mushrooms.md#holding-the-jar-later-in-the-game) stays animated during long holds in later dungeons.

### Verification

The Easy ×5 route (`proof/src/water-route-v22.log`) reached the Water Element and returned to Lake Hylia at chapter 102. The run covered 221 rooms. On retries it resumed from earned exports, with no chapter skips. The 12 staged suites (`proof/src/staged-v22.log`) include the [water audit](Flippers.md#implementation-and-checks), gear, controls and saved games. The public check (`proof/src/live-v22.log`) confirmed the exact contents of all 29 changed scripts and stylesheets, plus the order of all 241 external scripts.

The ZIP contains 389 files, 132,311,620 bytes compressed and 174,516,440 bytes extracted. All 389 matched across the ZIP, staged build, Site checkout and deployment archive. The Site archive also includes the hosting manifest. Source commit `35a09a85922bcedc37536b43078b05a839c1937f`.

| Package | SHA-256 |
| --- | --- |
| Version 22 ZIP (`proof/release/The-Minish-Road-v22.zip`) | `27738035257eeca2c8f38d27563ea3b3c540838c50e7c9bf7f2ae53168e43b1e` |
| Site archive (`proof/release/minish-site-v22.tar.gz`) | `d0f3edd32576e073b85c4870df2c8b6fb7c1e29b32e5ee8770ea52d547590c24` |

## Version 21 · 28 December 2026

Published at 15:10:05 UTC. The first public check still received the older page during rollout. The repeat check (`proof/src/live-v21.log`) matched the four changed game scripts and the new stylesheet byte for byte. It confirmed the updated controls, Easy hint and all 241 external scripts in the packaged order. The hosting service adds an inline script to the page. Reload existing tabs to use the new controls.

[Play on GitHub Pages](https://minishfan.github.io/MinishCap/) · Download the ZIP (`proof/release/The-Minish-Road-v21.zip`) · [Control guide](ControlsReference.md#on-screen-controls) · Previous ZIP (`proof/release/The-Minish-Road-v20.zip`)

### Handheld controls

Use the left D-pad to walk or steer, including diagonals. On the right, **X** raises the shield, **Y** uses the sword, **A** interacts and **B** rolls. Hold Y with one finger while steering with another. The buttons show equipment from the inventory models, including upgraded swords. Context changes the actions while swimming, carrying an object or using a portal. Physical gamepads and keyboard bindings retain their earlier layout.

Choose **Inventory → Settings → Easy** for the current quest and gold direction arrow. Normal hides both, including the quest message in the inventory footer. Interaction prompts, key counts and the Cucco timer remain visible. In portrait view the quest moves out of Link’s way near the bottom of the screen.

Desktop (`proof/src/handheld-staged-desktop.png`) · Easy on a phone (`proof/src/handheld-staged-small.png`) · Normal on a phone (`proof/src/handheld-staged-phone.png`) · Landscape (`proof/src/handheld-staged-wide.png`) · Bedroom (`proof/src/handheld-staged-bedroom.png`)

### Release checks

The five browser checks (`proof/src/handheld-v21.log`) used earned saves and simulated pointers in Edge. They checked the D-pad, simultaneous holds, cancellation, visibility in both modes and button placement. The nine regression suites (`proof/src/staged-v21.log`) covered movement, charge, swimming, minigames, item controls and saves. The version 20 completed save (`proof/src/import-v21.log`) reopened with all 44 pieces, 100 fusions and 136 figurines.

The ZIP contains 389 files. It is 132,307,303 bytes compressed and 174,505,184 bytes extracted. All game files matched across the ZIP, staging directory, Site checkout and deployment archive. The Site also includes its hosting manifest. Source commit `6c6dfa688f48401fcccff10d5d3303318deeaf7d`.

| Package | SHA-256 |
| --- | --- |
| Version 21 ZIP (`proof/release/The-Minish-Road-v21.zip`) | `ea33d8ba9783692419bccaefd26e74ae29ae0033c0afa6628e42b12874d9c9c2` |
| Site archive (`proof/release/minish-site-v21.tar.gz`) | `4520d636ec008bd4bcb77fdf7ba0b8f09d139b284d1abed4e2307c1c470849ef` |

## Version 20 · 28 December 2026

Version 20 went live on 28 December 2026 at 14:33:17 UTC. Reload an open game tab to pick up the changes. Early public responses still served older copies of two scripts. The final public check (`proof/src/live-v20.log`) matched the SHA-256 values of all 18 changed scripts and confirmed all 240 game scripts in the same order. Hosting adds an inline script to the page.

[Complete run](Completion.md) · Verification ledger (`proof/src/run-v20/verification.log`) · Save with all 44 pieces and 100 matches (`proof/release/The-Minish-Road-44-100.json`) · Previous ZIP (`proof/release/The-Minish-Road-v19.zip`)

The [Easy ×5 playthrough](Playthrough.md) earned every Piece of Heart and Kinstone match from the opening, including all ten Cucco rounds, the simulation, all 136 figurines and the music house. To continue from your own credits save, leave the bedroom and travel back to the remaining locations. To try the completed export, back up your own adventure first. Extract the ZIP and open `index.html` for offline play.

### Fixes

* The Cane of Pacci launches Link to [Tingle’s ledge](FuserRooms.md). The [Goron Cave route](GoronCave.md) has both ranch whirlwinds and a visible stair opening.
* The [Woods and Veil Falls route](WoodsAndVeilTour.md) restores Minish fusion offers, narrow passages and access to the changed waterfall tile.
* Picking up the [Cucco next to a guard](TownCuccos.md), clearing the [market dust](TownGames.md) and visiting [late-game town residents](TownInteriors.md) now work on a clear save.
* The [Mt. Crenel](Ascent.md) crack exit stays clear, the mine’s floor prizes can be dug up and the [Wind Ruins](WindRuins.md) grass crossing no longer traps Minish Link.

### Verification

The packaged playthrough (`proof/src/run-v20-release/tour-check.log`) reached all 161 chapters, 44 pieces and 100 matches. The reloaded save (`proof/src/run-v20-release/tour-import.log`) retained 19 full hearts and all 136 figurines. The 23 packaged regression suites (`proof/src/staged-v20.log`) all passed. Those tests isolate individual behaviors and can use fixtures. The two playthroughs start from New Game and use only exports earned in their own run. The import check (`proof/src/run-v20/import.log`) loaded the finished adventure in the packaged game.

The ZIP contains 387 files, 54 music tracks and 85 effects. It occupies 132,300,330 bytes compressed and 174,486,780 bytes extracted. All 387 files matched across staging, the ZIP, the checkout and the packaged Site. The Site adds one hosting manifest. Source commit `6ce3c7ba06ed95348b6406a0326d29e974eeef8c`.

| Package | SHA-256 |
| --- | --- |
| Version 20 ZIP (`proof/release/The-Minish-Road-v20.zip`) | `b85c3d9fa508e725acbc5531d17f92d81e97d1e4b4ed1bc7c7155897eda16aa8` |
| Site archive (`proof/release/minish-site-v20.tar.gz`) | `9891ebbde3fba41545f051d47ad904e2a6d7a1004a0e995082d34601171656e3` |
| Completed game (`proof/release/The-Minish-Road-44-100.json`) | `4f9b86ff6b4d97e10372f097b439ad887b15a770d685c61a9987dae8ebc77422` |

## Version 19 · 28 December 2026

Sites published version 19 at 13:41:50 UTC. Reload an existing tab to pick up the new scripts. For offline play, extract the ZIP and open `index.html`. The version 18 ZIP (`proof/release/The-Minish-Road-v18.zip`) is preserved.

### Heart rooms and Kinstones

* The [eleven heart locations](HeartPieces.md) include four [dojos](DojoRooms.md), three [beanstalk clouds](Beanstalks.md), two caves, the Ranch Minish Path and the east garden fountain. The 41 ground pickups and three event prizes now fill eleven Heart Containers.
* The [48 added fusion matches](OptionalFusions.md) bring coverage to 100 IDs. Choose the Kinstone Bag in Inventory to check progress. After the last match, ask [Tingle or his brothers](FuserRooms.md) to check the count for the trophy.
* Explore the [four-tree puzzle](FusionRewards.md), [Lake Hylia and Woods tunnels](FusionTunnels.md) and [Goron Cave](GoronCave.md). Bring bottles to Syrup’s hut after fusion 20. The [green cap](Portals.md#after-the-credits) keeps shrinking routes available after returning to bed.

### Release checks

The [Easy ×5 playthrough](Playthrough.md) reached all 161 chapters in order. All 168 additional room checks (`proof/src/rooms-v19-final.log`) passed. The first test run (`proof/src/staged-v19.log`) passed 55 of 56 suites. The music test found a missing assignment for the new Woods tunnel. After mapping area 39 to the existing cave track, all ten rechecks (`proof/src/staged-v19-recheck.log`) passed, including music for all 532 room slots. The combined save check (`proof/src/combined-v19.log`) retained 44 pieces, 100 matches and the trophy. It supplied the first 99 fusion flags and prepared the heart approaches.

The [optional guide](Optional.md) distinguishes those tests from a continuous completion run. The new routes use the supplied USA records with local LA and EOW rigs. The regional pages document differences in enemy behavior, ice movement, model substitutions and scene timing. Acquiring the Magical Boomerang currently adds it to Inventory without a steerable throw.

All 387 game files matched across staging, the ZIP, the checkout and the packaged Site. The Site archive adds the hosting manifest. The ZIP is 132,297,022 bytes and expands to 174,477,494 bytes. The source commit is `a260e36ba070d921979577ec684c391ad13693b7`.

The first request after deployment still returned a version 18 script. A fresh public check (`proof/src/live-v19.log`) confirmed all 60 changed JavaScript files against the staged hashes and all 240 external scripts in the same order. The hosting layer adds an inline script to the HTML.

| Package | SHA-256 |
| --- | --- |
| Version 19 ZIP (`proof/release/The-Minish-Road-v19.zip`) | `cbdd5c5380d5209e9ee1916a388f69a7cd52024bf721ac420be3cdd733a1995c` |
| Site archive (`proof/release/minish-site-v19-release.tar.gz`) | `ee709da162f7357b07d076eebc770c2dd123b14af63067c1070c30ae1b42b2f1` |

## Version 18 · 28 December 2026

Sites published version 18 at 12:39:28 UTC. For offline play, extract the version 18 ZIP (`proof/release/The-Minish-Road-v18.zip`) and open `index.html`. The version 17 ZIP (`proof/release/The-Minish-Road-v17.zip`) is preserved.

### Optional routes and rewards

* The [heart guide](HeartPieces.md) lists all 44 USA rewards. Ten pickups returned to existing maps. Two new rooms connect to Western Wood and South Hyrule Field. Use the Cape under the town bell and the Four Sword on the schoolyard panels.
* [Hyrule Town](OptionalTown.md) now checks the correct progression flags for the figurines and phonograph. The underground has bombable rocks, movable blocks and a chest pillar. Simon uses all eight encounter schedules.
* [Royal Valley](OptionalFusions.md) has the swimming butterfly. [Veil Falls](OptionalLate.md) no longer crashes when the green Chuchu jumps in the digging cave. [Castor Wilds](OptionalMiddle.md) has three submerged Kinstone halves, and the [Cave of Flames](OptionalEarly.md) has updated guidance for return trips.
* [Ezlo’s explanation](Reunion.md#links-uncovered-head) now leaves Link’s hair intact while the bonnet is off. See the comparison (`proof/src/ezlo-story.png`).

The [coverage guide](Optional.md#coverage-and-limits) records the remaining gaps. Eleven heart rooms and 48 Kinstone matches are unavailable. Some matches stop at a map reveal and some reward tests start from a prepared save.

### Package verification

The [Easy 5× replay](Playthrough.md) passed all 161 chapters in order, and all 111 additional room checks (`proof/src/rooms-v18-final.log`) passed. The two final test logs contain 16 focused suites (`proof/src/staged-v18-final.log`) and 47 regression suites (`proof/src/staged-v18-regression.log`). They include the corrected underground Keese approach and the Sluggula jump in Simon’s later waves.

All 371 game files matched across staging, the ZIP, the checkout and the packaged Site. The Site archive adds the hosting manifest. The ZIP is 131,742,737 bytes and expands to 173,323,754 bytes. The source commit is `00e7975d5a71f80eded15b16c591b0193197e6ca`.

After publication, all 37 changed JavaScript files at the public URL matched the staged SHA-256 values. The public page loaded the same 224 external scripts in the same order. Cloudflare added an inline script before the closing body tag, so the served HTML has a different file hash.

| Package | SHA-256 |
| --- | --- |
| Version 18 ZIP (`proof/release/The-Minish-Road-v18.zip`) | `c9b3a09e6f7eabd833e6927273efdca45c15e14940ef226c4cc099c3d07b6d18` |
| Site archive (`proof/release/minish-site-v18.tar.gz`) | `09257b7d6c1a56a44ff0b29759ff4060b6bca6ac8614bbdc671139e3b5735d59` |

## Version 17 · 28 December 2026

Sites published version 17 at 11:41:55 UTC. To play this version, extract the version 17 ZIP (`proof/release/The-Minish-Road-v17.zip`) and open `index.html`. The version 16 ZIP (`proof/release/The-Minish-Road-v16.zip`) is preserved.

### Roc’s Cape

Tap **J** to jump in place for half a second at normal speed. Steer with **WASD** or the arrow keys while airborne. A running jump carries your momentum until you turn. Hold **J** for a wider gap. [Inventory](ControlsReference.md) shows the current binding, including remapped keys and **RB + B** on a controller. [Full controls](PalaceMotion.md#using-rocs-cape) · Jump and landing comparison (`proof/src/cape-jump.png`)

### Verification

All 25 staged suites (`proof/src/staged-v17.log`) passed, including jump timing, turns, braking and gap crossings at 1×, 2× and 5×. The browser test (`proof/src/cape-inventory-test.cjs`) checked the instructions at 1280 × 720 and 390 × 844. The [Easy 5× runs](Playthrough.md) through the Palace, Gyorg and the castle towers resumed saves earned in version 16.

Only `inventory.js` and `palace-motion.js` changed. All 369 files matched across staging, the ZIP, the checkout and the packaged Site. The Site archive adds the hosting manifest. The ZIP is 131,716,379 bytes and expands to 173,271,852 bytes. The published commit is `ba03b512cbb11d8dc75b9778f46de3ddfdcd9f0c`.

| Package | SHA-256 |
| --- | --- |
| Version 17 ZIP (`proof/release/The-Minish-Road-v17.zip`) | `9a105e3e17e6c014faace1c5a362859e3823ac173d0f39a28b2dbf3a8a82a836` |
| Site archive (`proof/release/minish-site-v17.tar.gz`) | `e97ac1f2c048f92efabc1e1d9b6ad8e7c0cff64cfc61ebaf731752f086b3a97e` |

## Version 16 · 28 December 2026

Sites published version 16 at 11:22:49 UTC. To play this version, extract the version 16 ZIP (`proof/release/The-Minish-Road-v16.zip`) and open `index.html`. The version 15 ZIP (`proof/release/The-Minish-Road-v15.zip`) is preserved.

### Easy mode and progression

* The [gold arrow](ControlsReference.md#mode-and-speed) tracks the next puzzle step, panel, moving enemy or vulnerable boss part. The Ocarina prompt points to Inventory. Four gameplay views (`proof/src/guide-x5.png`) · Library comparison (`proof/src/guide-library.png`)
* Players who reach the Grip Ring merchant short of Rupees can return to the [purple Rupee chest](Ascent.md). The climb still requires the ring.
* A fully charged sword shows [faded clone previews](Sanctuary.md#clone-previews) as Link steps on the panels. The first lesson at **47 · Two Links** leads directly to the south switches.
* THE END (`proof/src/end-home.png`) appears after the credits and save choice at **161 · The End**. **Continue exploring** starts beside Link’s bed. [Save and replay behavior](Ending.md#the-clear-save)

### Verification

The source and staged [Easy ×5 playthroughs](Playthrough.md) matched across all 161 chapters, 363 rooms, 35 deaths and recoveries, all dialogue entries and the final save. Neither run used chapter selection. All 21 staged regression suites (`proof/src/staged-v16.log`) passed. Separate Chromium checks covered new and legacy clear saves, settings, menus, target placement and returning home. The checks use scripted inputs and do not exhaust optional routes or prove every path is clear of obstacles.

All 369 game files matched across staging, the ZIP, the checkout and the packaged Site. The Site archive adds the hosting manifest. The ZIP is 131,716,082 bytes and expands to 173,271,179 bytes. The published commit is `44205793fc41b75c4e29c6ba1b1d465a9c10f51a`.

| Package | SHA-256 |
| --- | --- |
| Version 16 ZIP (`proof/release/The-Minish-Road-v16.zip`) | `1f0429710f4ce4f9c6af05ff9219fc7e39b4b4dc05b406be9d78bc2044f17104` |
| Site archive (`proof/release/minish-site-v16.tar.gz`) | `847e42af92d99520ca43c65127d9ce3e835cccb922abff27c0fa5c6a006dbe71` |

## Version 15 · 28 December 2026

The Minish Road went live at 00:14:15 UTC. Reload an open tab for the update. For offline play, extract the version 15 ZIP (`proof/release/The-Minish-Road-v15.zip`) and open `index.html` in a WebGL 2 browser. The version 14 ZIP (`proof/release/The-Minish-Road-v14.zip`) is preserved.

### Master Smith’s workshop

In **1 · Link’s home**, collect the sword, then walk north to the [chest beside the firewood](Home.md#workshop-chest). Use **Open chest** to receive **20 Rupees**. Tapping the chest first brings Link into position. Tap again to open it. You can return from the hall before going outside. Existing workshop saves without a chest flag can claim the reward.

### Verification

* The staged game passed the USA chest test (`proof/src/home-chest-test.cjs`), home collision and furniture checks, controls, settings, save transfer and the opening regression covering 284 dialogue pages, 26 rooms and 122 motions. Additional checks passed for the Deepwood route, the castle sequence and three chests (`proof/src/wild-chests-test.cjs`) in Western Wood, the ranch cave and Castor Wilds.
* Chromium played from a new game, collected 20 Rupees, reloaded the page, returned through the hall and left for the field with the same balance. Prompt (`proof/src/home-chest-prompt.png`) · Lid comparison (`proof/src/home-chest-comparison.png`)
* All 368 game files matched across staging, the ZIP, the Sites checkout and the packaged Site. The Site archive adds the hosting manifest. The ZIP is 131,705,288 bytes and expands to 173,243,444 bytes. Four scripts changed from version 14. Sites published commit `032bffc1591e2571e4229b78ee7040f92b906889`.

| Package | SHA-256 |
| --- | --- |
| Version 15 ZIP (`proof/release/The-Minish-Road-v15.zip`) | `a6f26d73734791eb6d10ae039af3562694b6addfc06c5204e1cc93b6c740576a` |
| Site archive (`proof/release/minish-site-v15.tar.gz`) | `da54b2ba17ed4fd3d533b4a092291d9f4920849492bff71e00be1ae034e1c74d` |

## Version 14 · 27 December 2026

The Minish Road was published at 23:56:45 UTC. Reload an open tab to pick up the update. For offline play, extract the version 14 ZIP (`proof/release/The-Minish-Road-v14.zip`) and open `index.html` in a WebGL 2 browser.

### Easy mode and game speed

Open **Inventory → Settings**. **Easy** adds a gold arrow over nearby objectives or at the edge of the screen for distant targets. **Normal** keeps the quest text and interaction prompts without the arrow. The [controls guide](ControlsReference.md#mode-and-speed) shows both settings and explains when guidance appears.

Choose **1×**, **2×** or **5×**. Faster speeds accelerate movement, enemies, puzzle timers and story animations. Dialogue still waits for input. Music and menu navigation keep their normal timing. The default is **Normal at 1×**. Preferences stay in the current browser when you import a save or change chapters.

### Verification

* The [gameplay checks](Progress.md#version-14--27-december-2026) include a 161-chapter Easy playthrough at 1×. The staged build passed timing and stair tests at all three speeds, with simulated 30, 60 and 120 Hz displays.
* Chromium verified that settings survive a reload. It also imported the completed save (`proof/release/The-Minish-Road-Completed.json`), showed all 161 chapters unlocked and confirmed the arrow and movement at **153 · The Bells**. [Export your progress](ControlsReference.md#import-and-export-saves) before replacing it.
* All 368 game files matched across staging, the ZIP, the Sites checkout and the packaged site. Only the site archive adds hosting configuration. The ZIP is 131,704,561 bytes and expands to 173,241,661 bytes, including 54 music tracks and 85 effects. Sites published commit `775918e57476166ef8545410793cd9f767647e64`.

| Package | SHA-256 |
| --- | --- |
| Version 14 ZIP (`proof/release/The-Minish-Road-v14.zip`) | `5a3bd561038f0a587f04ed1cd77c43ab54abe3526279a9ef218477585cbe5936` |
| Site archive (`proof/release/minish-site-v14.tar.gz`) | `a4000799a19de31d14e3608b54422c85349a581108f914fc9f8a755472bf4847` |

## Version 13 · 27 December 2026

The Minish Road was published at 23:29:25 UTC. Reload an open tab to use this version. For offline play, extract the version 13 download (`proof/release/The-Minish-Road-v13.zip`) and open `index.html` in a WebGL 2 browser. [Save transfer](ControlsReference.md#import-and-export-saves) works between the Site and the download. The version 12 archive (`proof/release/The-Minish-Road-v12.zip`) is preserved.

The [bedroom-to-credits playthrough](Playthrough.md) reached every Inventory chapter in order on the staged build. It finished all three Vaati fights, the rescue and escape, ten ending scenes and 25 credit cards. A fresh Chromium profile imported the result and reloaded on the bridge at **153 · The Bells**, with movement available and **161 · The End** unlocked.

### Changes for players

* Saves taken after the Mysterious Wall can be exported and imported even with a fusion offer pending.
* [Palace of Winds](RunPalace.md) has corrected Cane launches, upper ledge landings, the west drop and a Cape jump from the clouds. Checkpoint **132 · The West Passage** is earned on the way back with the falling key. The Map is still in room 28. Existing checkpoint IDs are unchanged.
* The [castle crossings](DarkPuzzles.md) keep the two levels separate. Missing a landing now costs a quarter heart on a damaging fall. Intentional drops between rooms keep their transfer rules.
* [Vaati Transfigured](VaatiBoss.md) leaves breakable patches. A sword, bomb or Light Arrow can uncover the panel and release a heart or five arrows. Reloading with an empty quiver preserves it.

### Build verification

The ZIP is 131,688,196 bytes and expands to 173,200,999 bytes. The release includes 54 music tracks and 85 effects. All 362 runtime files matched across staging, the ZIP, the Sites checkout and the packaged site. The site archive also includes hosting configuration. ChatGPT Sites confirmed publication of commit `362d1607f410cf160dac4f506c9e186cb8d7e360` as version 13.

| Package | SHA-256 |
| --- | --- |
| Version 13 ZIP (`proof/release/The-Minish-Road-v13.zip`) | `eabde88be56c39cfbbe170fd8dcf62604ca1b8ec09c575c68bf0ddf507cd0401` |
| Site archive (`proof/release/minish-site-v13.tar.gz`) | `013cd6367a4b6d7901223f035a21fb8f6a236a4d9f1828774cde861d01e1c922` |

See the [verification log and limits](Playthrough.md#scope) for CPU input coverage, browser checks and USA data comparisons.

## Version 12 · 27 December 2026

The Minish Road was published at 22:23:53 UTC. Reload an open tab to use this build. The version 12 download (`proof/release/The-Minish-Road-v12.zip`) runs from `index.html` in a WebGL 2 browser after extraction. Use [Export save and Import save](ControlsReference.md#import-and-export-saves) to move a save between devices or from the Site to the ZIP.

### From the Wind Element to the credits

Continue from **141 · Four Elements**. Return to Hyrule Castle, take the west garden ladder and reach the sanctuary pedestal. [The finale guide](DarkHyruleCastle.md) covers **142 · Four Sword** through **161 · The End**, with links to the [five castle floors](DarkMaps.md), [puzzle solutions](DarkPuzzles.md), [timed Darknuts](DarkEnemies.md), [Vaati’s three forms](VaatiBoss.md) and [escape and clear save](Ending.md). Saving after the credits records the clear and returns to **153 · The Bells**. The first demo stop at **47 · Two Links** still offers **Continue exploring**.

### Package and checks

The ZIP is 131,685,995 bytes and expands to 173,195,456 bytes. It includes 54 local music files and 85 effects. The version 11 ZIP (`proof/release/The-Minish-Road-v11.zip`) remains available.

| Package | SHA-256 |
| --- | --- |
| Version 12 ZIP (`proof/release/The-Minish-Road-v12.zip`) | `1d9a7545f280805b63dec97c612cd45fa6a3040ced9909fd1017af8616de79a4` |
| Version 12 Site archive (`proof/release/minish-site-v12.tar.gz`) | `24906acb66a017b21dedf128b962b7ed9a8b4e4aaa7132225bf7b6f4f3308148` |

* All 362 game files match across the ZIP, staging directory, Site checkout and deployment archive. The deployment archive adds the hosting manifest. All 215 scripts and six stylesheets resolve. Sites saved commit `0c4b11113cbd45c2ce959c8aa51bd8df9e8749dc` as version 12.
* The browser test (`proof/src/sky-browser-test.cjs`) loaded both late dungeons from local storage and opened each map floor. The story test (`proof/src/dark-story-test.cjs`) used the Ocarina from the tower roof, crossed the west passages, completed the ceremony, freed the castle staff and checked reloads and rewards.
* The [USA data audit](DarkMaps.md) covers 72 rooms and 144 layers. Route tests exercised 332 samples and 40 fall tile centres. Other checks cover the prison, all six locks, ten encounters, the full bell countdown, all three boss forms, the escape and 25 credit cards.
* The tests use separate starting points, selected flags and controlled random sequences. They do not establish an uninterrupted full playthrough or frame-by-frame parity. See [visual comparisons](DarkArt.md), [boss behavior](VaatiBoss.md#fidelity-limits) and [ending differences](Ending.md).

## Version 11 · 27 December 2026

ChatGPT Sites confirmed publication of The Minish Road at 21:46:15 UTC. Reload an open game tab to pick up the update. To move to a new device or from the website to the download, use [Export save and Import save](ControlsReference.md#import-and-export-saves).

### The road to the Wind Element

* From **75 · Ocarina of Wind**, [fly to Lake Hylia](Droplets.md), recover the library books and win the Flippers. Enter the [Temple of Droplets](TempleOfDroplets.md) and defeat the Big Octorok for the Water Element.
* From **101 · Temple Cleared**, return to the sanctuary to gain the third Link. Cross [Royal Valley](RoyalValley.md), the [Royal Crypt](RoyalCrypt.md), [Veil Falls](VeilFalls.md) and [Cloud Tops](CloudTops.md) to the tower. See the [Palace approach guide](PalaceApproach.md) for the fusions and checkpoints.
* From **125 · Palace of Winds**, [win Roc’s Cape, explore all five floors and face the Gyorg Pair](PalaceOfWinds.md). Hold **J**, **RB + B** or **Cape** to cross long gaps. After recovering the Wind Element, take the Heart Container and use the warp to reach **141 · Four Elements**.
* [Hyrule Town](Town.md) also includes the Cucco rounds, dream battle, figurines, music room and additional Kinstone activities.

### Files and checks

Extract the version 11 ZIP (`proof/release/The-Minish-Road-v11.zip`) and open `index.html` in a WebGL 2 browser. Keep the files together. The ZIP is 128,137,225 bytes and expands to 167,329,158 bytes. It includes 53 music files and 84 effects.

| Local file | SHA-256 |
| --- | --- |
| Version 11 ZIP (`proof/release/The-Minish-Road-v11.zip`) | `17040b5aa69b5fad8de0988874f55427b293aff1fdb4dd8d1c2efcb844869b83` |
| Version 11 Site archive (`proof/release/minish-site-v11.tar.gz`) | `17d192b701f2bb61c25883934a907480d5648a39e336a80608f7b87ecd9873b2` |

* All 347 game files match across the ZIP, staging directory, Site checkout and deployment archive. The archive adds a hosting manifest. All 202 script and six stylesheet references resolve. Sites saved commit `67d229573eeae3ab465118d4e5e9819dbddbd6ce` as version 11.
* The staged game passed a Chromium save reload, chapter selection and five-floor map check. The movement checks cover all six cloud staircases, the three-Link platform ride and all 13 marked south ledge lanes. Compare the four ledges (`proof/src/palace-motion-comparison-0.png`).
* [Palace data and passage tests](PalaceMaps.md) cover 52 room records, 103 layers, 112 directed lanes and 197 fall samples. [Puzzle](PalacePuzzles.md), item (`proof/src/palace-test.cjs`) and [encounter](PalaceEnemies.md) tests use staged starts. The [Gyorg run](GyorgPair.md) used normal player inputs and a fixed random sequence from the last stairs to the tower roof. A continuous full dungeon run and frame-by-frame parity remain unverified. See [visual comparisons](PalaceArt.md) and [movement differences](PalaceMotion.md).

## Version 10 · Unpublished draft

The version 10 ZIP (`proof/release/The-Minish-Road-v10.zip`) and Site draft (`proof/release/minish-site-v10.tar.gz`) predate the final ledge arrow height correction. Only `palace-motion.js` changed between these packages and version 11. The public Site went directly from version 9 to version 11.

## Version 9 · 27 December 2026

ChatGPT Sites confirmed publication on the existing public site at 18:35:57 UTC. Reload the page once if you had it open during the update. Reloading keeps your saved checkpoints.

### What changed

* **Adventure menu.** Inventory, Chapters and Settings now share a centered title, gold selection corners and a translucent backdrop. Settings shows the controls for your keyboard or gamepad alongside the game’s equipment. [Desktop and phone controls](ControlsReference.md#adventure-menu).
* **Inventory.** Equipment keeps twelve fixed positions, with four bottle slots underneath. This route provides one reusable bottle. Select a bottle to see its contents. Story items such as Ezlo, the Jabber Nut and the Grip Ring sit opposite the equipment. The four Elements share a panel beside the Pieces of Heart meter. Three pieces fill 3/4 of the heart. The fourth adds a Heart Container and resets the meter. Compare the layout (`proof/src/menu-items.png`) or see it on a phone (`proof/src/menu-inventory-phone.png`).
* **Dungeon maps.** Choose **Dungeon map** under Link to see the Small Key count, Big Key, Map and Compass in four dedicated slots. Each dungeon keeps its own items. You can check visited rooms before finding the Map. Deepwood Shrine (`proof/src/menu-dungeon.png`) · Cave of Flames (`proof/src/menu-dungeon-cave.png`) · Fortress of Winds (`proof/src/menu-dungeon-fort.png`).
* **Save transfers.** Choose **Export save** in Chapters or Settings to keep a JSON copy of the last checkpoint and unlocked chapters. Use **Import save** on the destination device and review the incoming progress before replacing its save. Sound and key settings stay on each device. [Transfer guide](ControlsReference.md#import-and-export-saves) · Confirmation screen (`proof/src/save-confirm.png`).

### Offline play and files

Extract version 9 (`proof/release/The-Minish-Road-v9.zip`) and open `index.html` in a WebGL 2 browser. Keep the same folder and browser to reuse an offline save. To move progress between the website and an offline copy, use the new save controls. The ZIP contains 250 files, 89,254,312 bytes compressed and 122,271,494 bytes unpacked.

| File | SHA-256 |
| --- | --- |
| Version 9 ZIP (`proof/release/The-Minish-Road-v9.zip`) | `21e6942ebe591f37f203292fd2e510229c5089eade792c8fa948bd8516c496e3` |
| Version 9 Site archive (`proof/release/minish-site-v9.tar.gz`) | `66e6419986b7d2ac480307763897dfff62db4639de7f8e2ab3fc4fd70908461a` |

### Release checks

* All 115 checks passed with `PICORI_RELEASE` pointing to the staged build. Some tests also read development files. The [test log](Progress.md#version-9--27-december-2026) covers the menu and save transfers.
* All 250 game files matched byte for byte across the ZIP, staging directory, local HTTP preview, Site checkout and deployment archive. The archive adds the hosting manifest. All 146 scripts and six stylesheets resolved. The 27 music tracks and 69 effects match version 8.
* Sites saved commit `af615682f7224383060ce8318cd690c7379caeba` as version 9. Packaging the ZIP contents and manifest as a sorted, uncompressed tar of 251 files reproduced the saved size of 122,470,400 bytes and SHA-256 `3e6a606b816018d9fa2eee58ccf79101e002e3920206c83fb2f62dc04e5b5d31`. The table above identifies the two local compressed files.
* The packaged game opened at Link’s home. A new game showed the equipment grid, bottles, story items, Elements and a 0/4 heart. Both Chapters and Settings exposed the save controls. The browser reported no errors during these checks.
* The [menu tests](Progress.md#version-9--27-december-2026) cover all three dungeon maps, heart progress through two sets of pieces, the bottle contents and save import and export. The narrow layouts and gamepad controls were simulated.
* On the first public visit after deployment, the controls script could not find the Resume key label. Reloading opened the game without another error. A second tab also loaded cleanly and showed the new Inventory and both save actions in Chapters and Settings. The initial error did not recur in those checks.

## Version 8 · 27 December 2026

ChatGPT Sites confirmed publication at 16:03 UTC on the existing public site from commit `b08b8cf7088c1ae2ac12d9be3a6a2af378acb745`.

### What changed

* **Camera.** The view now looks down at 47° instead of 59.7°. You see more of the fronts of buildings and the sides of trees. Normal and Minish zoom stay at 1× and 1.95×. Map edges, diagonal aiming and the outdoor shrinking sequence use the new angle. Compare six views (`proof/src/camera-tilt.png`).
* **Outdoor lighting and textures.** Sunlight from the upper right casts shadows down and left. The grass and paths blend more naturally, and the trees in both Hyrule fields have layered crowns. Twenty sets of surface maps bring out texture in the light. The top and bottom of the view soften while Link and the interface stay sharp. Interiors keep their previous lighting. Compare five views (`proof/src/lighting.png`) or see the reference alongside gameplay (`proof/src/lighting-preview.png`).
* **Hyrule Town.** After Deepwood Shrine, visit the shops, sleep at the Happy Hearth Inn or explore the well. At Minish size, follow the café rafters and cross the clothesline to Stockwell’s. A save after the Fortress of Winds is the best starting point for the library and rental quests. [Town walkthrough and access conditions](TownInteriors.md).

The [demo ending](Demo.md) remains at **47 · Two Links**. Choose **Continue exploring** to play through **75 · Ocarina of Wind**. Some town activities are incomplete, including Simon’s dream battle, boomerang combat and parts of the underground encounters. See the [full list of limitations](TownInteriors.md#limits-of-this-build).

### Offline play and files

Extract the version 8 ZIP (`proof/release/The-Minish-Road-v8.zip`) and open `index.html` in a WebGL 2 browser. Keep the same folder and browser to reuse local saves. Saves on the public site are separate. The ZIP contains 249 files, 89,245,188 bytes compressed and 122,244,799 bytes unpacked.

| File | SHA-256 |
| --- | --- |
| Version 8 ZIP (`proof/release/The-Minish-Road-v8.zip`) | `b4a7193f9c225824eeb9c2d98a3bcf1c3443ba0fe98964375101f196e3b61b77` |
| Site archive (`proof/release/minish-site-v8.tar.gz`) | `9f79d99e9ab0cb2d42092325018acc524b2ce3c5c43ef400d9e3c1ddcd69859b` |

### Release checks

* All 114 automated checks passed with `PICORI_RELEASE` set to the staging directory. Some checks also read source data directly. The town audit covered 66 room records, 116 collision layers, 657 entity records and 173 transfers. [Test log](Progress.md) · [Town verification](TownInteriors.md).
* The ZIP, staging directory, local HTTP preview and Site archive matched byte for byte on all 249 game files. The archive adds the hosting manifest. All 145 scripts and six stylesheets resolved. The 27 music tracks and 69 sound effects match version 7.
* The five outdoor comparison views rendered in Edge without WebGL errors. The camera checks covered landscape and portrait views at both zoom levels. Mobile frame rate remains unmeasured.

## Version 7 · 26 December 2026

The Minish Road went live at 22:08 UTC from commit `2641db715e518a77fc0b941dae5f1fead62c5b99`. ChatGPT Sites confirmed publication on the existing public address.

[Link’s home](Home.md) · [Hyrule Town](Town.md#houses-shops-and-market-stalls) · [Doorway inventory](TownDoorways.md) · Bedroom and workshop comparisons (`proof/src/home-interiors.png`) · Market and shop comparisons (`proof/src/town-shops.png`) · Street comparisons (`proof/src/town-fronts.png`)

* Both staircases in **Link’s home** use the north opening at (88,24). Link lands at (88,40). The corner crates, beds, dining furniture and workshop fixtures line up with their collision. Link can return upstairs without repeating the wake-up or the delivery.
* The 10 festival and 24 later buildings in **Hyrule Town** follow the blocked ground. One shop stands at Rem’s entrance. The market counters, vendors and milk cart leave the correct lanes open. The rear walkways and Minish gaps remain clear.
* **Rem’s shop and workbench** have solid furniture, a clear pot exit and a usable ladder. The leather, pattern and stitches under the three shoemakers sit at separate heights.
* **Swiftblade’s dojo** has a continuous floor at the exit, separate wall panels and six wall-mounted weapon racks. The training area remains clear.

The town audit covers all playable interiors and both exterior layouts. The remaining USA entrances are listed as data only. This update adds no rooms or story events. The [route through chapter 75](Demo.md) and existing saves continue to work.

### Package

Extract the ZIP (`proof/release/The-Minish-Road-v7.zip`) and open `index.html` in a WebGL 2 browser. Keep the same folder and browser to reuse local saves. The hosted game keeps its own saves. The package has 239 files, 86,814,060 bytes compressed and 118,326,461 bytes unpacked.

| File | SHA-256 |
| --- | --- |
| Version 7 ZIP (`proof/release/The-Minish-Road-v7.zip`) | `28a27353719649c0e52a7ba8b912171d1d13be312771df50fe8858ae5e047541` |
| Site archive (`proof/release/minish-site-v7.tar.gz`) | `24472ccdc30a46b5075bc98dcfc40dcb17b2e519b70e32782ca33637dd23c6e2` |

### Verification

* The staged files, HTTP preview and ZIP matched byte for byte. The Site archive adds the hosting manifest. All 135 script references resolve. Music and effects are unchanged.
* The USA town audit checked 68 room headers and 121 collision grids. Five playable base maps matched their source data. The [town checks](Town.md#verification) cover movement, interaction, save recovery, doorway landings and overlapping surfaces.
* All 22 targeted checks passed on the combined build. These include the home transfers (`proof/src/home-collision-test.cjs`), stair and prop geometry (`proof/src/home-art-test.cjs`), controls, town, bridge, shop, dojo, castle and the opening route. The home checks include held keyboard input, taps, simulated D-pad and analog movement.

## Version 6 · 26 December 2026 · unpublished

Version 6 ZIP (`proof/release/The-Minish-Road-v6.zip`) · Site archive (`proof/release/minish-site-v6.tar.gz`)

All 103 checks passed on this Hyrule Town build. It was saved on Sites while the home fixes were in progress. Version 7 includes both sets of changes.

## Version 5 · 26 December 2026

Download version 5 (`proof/release/The-Minish-Road-v5.zip`)

The Minish Road went live at 21:07 UTC from commit `f369d8e4070b7c85a9ffa69158958a041c8f1d82`. ChatGPT Sites confirmed publication on the existing public address. The audience is unchanged.

**To continue from the Sanctuary**, choose **Continue exploring** on the ending screen at **47 · Two Links**. The first split still triggers this screen. After the gate puzzle, choose **48 · The infused blade** from the chapter list to return to the route.

* The route continues through [Hyrule Town and Lon Lon Ranch](Boots.md), [Castor Wilds](CastorWilds.md) and [Wind Ruins](WindRuins.md) to the [Fortress of Winds](FortressOfWinds.md), Mazaal and **75 · Ocarina of Wind**.
* [Rem](Heights.md) sleeps at his workbench in both views. The [Pegasus Boots](Boots.md#charge-attacks) damage and knock vulnerable enemies sideways after charging.
* [Walking levels](Heights.md) separate raised crossings and lower paths during movement, taps, combat and pickups. Other fixes cover [closed combat rooms](ArenaRetries.md) and [outdoor boundaries](WildBorders.md).
* [Location music](Music.md) now uses 27 supplied tracks. The 69 effects remain separate.

For offline play, extract the ZIP and open `index.html` in a WebGL 2 browser. Keep the browser and folder the same to reuse local saves. The hosted game keeps its own saves. There are 239 files, 86,710,729 bytes compressed and 118,162,915 bytes unpacked. They include the browser runtime, game data and audio. Source archives, keys, extraction scripts, comparisons and tests stay outside the package.

ZIP SHA-256 `c9324e6bb21931ab723c8a14a1702a16fc1644ccd4b2586772006081b52a1157`

### Verification

* The ZIP and HTTP preview matched all 239 staged files. The homepage references 135 scripts. FFmpeg decoded all 27 MP3 tracks and 69 WAV effects.
* The matched views (`proof/src/height-review.png`) show both scales of Rem, the same Castor Wilds path from above and below, the stair landings and dungeon passages.
* All 98 automated checks passed across the staging runs. The standalone shrine combat harness now loads the game’s pickup height check. Rerunning that test and the other 20 targeted suites succeeded.
* The Site archive (`proof/release/minish-site-v5.tar.gz`) contains the hosting manifest and the same 239 game files as the ZIP. Its SHA-256 is `353bcfe5006d3b3c2ec1db5c9bb8b589da96279059fdc9c2b4a6def4287d3f82`.

## Version 4 · 26 December 2026

Download version 4 (`proof/release/The-Minish-Road-v4.zip`)

The [animated title](Demo.md) leads into the same adventure. **THE END** appears after Link first duplicates and Ezlo finishes his explanation in the [Elemental Sanctuary](Sanctuary.md). The game saves **47 · Two Links** before the screen appears. Choose **Continue exploring** to solve the south gate puzzle and unlock **48 · The infused blade**. For a replay, select **46 · Earth and Fire** and complete the first split again.

The chapter list now includes **Eastern Hills** and **The first Minish portal** as replay points. Save IDs stay the same. In particular, stage 47 is Belari’s Bomb Bag and stage 73 is the first split. Older saves can use the two new entries even if they have no snapshots for them.

* The [Cave of Flames](CaveOfFlames.md) has clearer ledges, jump arrows, whirlwinds, switches and animated flames. The [Cane of Pacci](FlamePuzzles.md) can flip jars and launch Link from a charged hole in the direction he faces. Ezlo’s inflated bonnet shows the remaining flight time. Enter another current to refill it.
* Recovery fixes cover a grown Link trapped in the map room’s Minish tunnel and the west ledge landing at the Kinstone chest.
* [Gleerok](Gleerok.md) has a rounded lava rim and flashes orange and red when the sword damages the core. Low gravel marks blocked tiles near [Melari’s passage](CrenelScenery.md).
* [Item drops](ItemDrops.md) use the supplied USA tables for enemies, jars and foliage.

For offline play, extract the ZIP and open `index.html` in a WebGL 2 browser. Keep the same browser and folder to resume a local save. The ZIP contains 192 files, including 69 WAV effects and ten MP3 tracks. It is 55,059,397 bytes compressed and 82,462,991 bytes unpacked. Game archives, keys, extraction tools and tests are excluded.

ZIP SHA-256 `63099c5e1bbb7600c540abfc0aaf3f7e1901fb4f9ae9fd8707a52bf63bf4066f`

### Publication and verification

Version 4 went live at 17:10 UTC from commit `d35fc1693fd0ea97e55fc47358793a3da568eea5` on the existing public Site. The URL and audience are unchanged.

* All 62 automated checks passed with `PICORI_RELEASE` set to the staging directory. The [Sanctuary tests](Sanctuary.md) covered the first split, the saved state, keyboard and simulated gamepad input, continuing through the gate and reloading. The separate USA drop audit matched 122 rooms.
* All 192 game files matched across staging, the ZIP, the local HTTP preview and the Site archive (`proof/release/minish-site-v4.tar.gz`). The archive also contains the hosting manifest.
* The public homepage returned HTTP 200 with all 105 script references. It matched the packaged HTML apart from a script added by the hosting network. The first request for `flame-art.js` returned a different copy. The final check confirmed that all 32 changed scripts and stylesheets matched the ZIP byte for byte.

## Version 3 · 26 December 2026

Download version 3 (`proof/release/The-Minish-Road-v3.zip`)

The public Site and the offline ZIP cover the story through [Melari’s Mines](Ascent.md), [Cave of Flames](CaveOfFlames.md), the Fire Element and the [Elemental Sanctuary](Sanctuary.md). This release includes [gamepad and remapping support](ControlsReference.md), [two-way passage checks and recovery of affected saves](Passages.md).

To play offline, extract the ZIP and open `index.html` in a WebGL 2 browser. Keep the files together. To resume an existing game, use the same browser and address or offline folder.

The deployment succeeded at 13:52 UTC using commit `93da79e8c7ebb86dc1e4acc9a6309a28e2a5c800`. The existing public address and audience are unchanged. The published homepage returned HTTP 200 and referenced all 102 expected scripts. The eight gameplay scripts changed during the passage audit matched the tested copies byte for byte.

The release includes 187 files with 69 WAV effects and ten MP3 tracks, totaling 81,826,553 bytes unpacked and 54,604,654 bytes zipped. The staging folder, offline ZIP and Site package matched byte for byte for all 187 game files. The Site archive adds its hosting manifest. All 187 files returned HTTP 200 on the local preview. Game archives, keys, raw models, extraction tools and tests stay outside the release.

All 54 automated checks passed across the release runs. Interrupted checks were rerun separately. The final tap-routing change was verified with the opening story, village passage, Earth Element return and Deepwood route tests.

## Version 2

Download version 2 (`proof/release/The-Minish-Road-v2.zip`)

Version 2 was published on 25 December 2026. The existing Site was already public when deployment began. Its URL and access settings were preserved. This build covers the Earth Element and return, [Belari, Hyrule Town and the first vine at Mt. Crenel](MountCrenel.md), with the [updated outdoor borders](Maps.md#outdoor-borders).

### Version 2 hosting checks

The Sites deployment succeeded at 22:30 UTC from commit `90f35092aac9fa45000d152ca58dda5ff2d6fbb3`. All 127 game files in the deployment archive matched the tested staging directory and ZIP byte for byte. The archive also includes the required hosting manifest. All 127 files returned HTTP 200 on the local preview. The published homepage contained all 61 expected script references. The live copies of `borders.js`, `road-art.js`, `crenel-town.js` and `game.js` matched the tested files.

The version 2 ZIP is 47,259,515 bytes. The game is 70,398,341 bytes unpacked, including 51 WAV effects and ten existing MP3 music tracks. It excludes game archives, keys, extraction tools and test runners. All 18 checks passed with `PICORI_RELEASE` set to the staging directory.

## Playing the previous release offline

Open `proof/release/The-Minish-Road/index.html` in a WebGL 2 browser. To move this version, copy the entire `The-Minish-Road/` folder including `vendor/` and `audio/`. The first scene starts automatically. Press E to advance dialogue, or use the on-screen controls. The bag icon opens the inventory, chapter selection and sound settings.

Saves, chapter unlocks and volume settings stay in the current browser. The hosted game and an extracted copy have separate storage. Moving the offline copy to another folder can also change where the browser looks for its save.

## Previous package and checks

The preserved copy contains 104 files totaling 65,400,606 bytes. It includes Three.js and its license, Ezlo, the generated model, animation, scene, dialogue and map data, 38 WAV effects and ten music tracks encoded as 160 kbps MP3 from the supplied WAVs. It excludes game archives, keys, raw models, extraction tools, developer comparisons and test runners.

At release time, the opening field comparison (`proof/src/release-comparison.png`) matched. All 104 extracted files matched the original ZIP and the static Site directory byte for byte. All 48 audio files decoded and the seven test suites available at that time passed.

The jar comparison (`proof/src/jars.png`) shows lifting, carrying, throwing, pushing and breaking the small clay jars. See [Deepwood Shrine](Deepwood.md#clay-jars) for controls and checkpoints.

## Rebuild and verify a future release

The release builder (`proof/src/release.py`) follows script and stylesheet references from `src/index.html`. It copies the selected dependencies into `release/staging/`, validates the archive and writes `release/The-Minish-Road.zip`. It leaves the extracted previous release and `sites/minish-road/` alone. It does not publish.

For an archived offline build, run these commands from the local `proof/` directory with Python 3.10 or later, Node and FFmpeg with libmp3lame. When FFmpeg is outside PATH, pass its executable path to `--ffmpeg`.

```powershell
python src/release.py
if ($LASTEXITCODE) { throw 'Local packaging failed' }
$previous = $env:PICORI_RELEASE
try {
    $env:PICORI_RELEASE = (Resolve-Path release/staging).Path
    $tests = @(Get-Item src/check.cjs) + @(Get-ChildItem src -File -Filter '*-test.cjs')
    foreach ($test in $tests) {
        node $test.FullName
        if ($LASTEXITCODE) { throw "Failed $($test.Name)" }
    }
} finally {
    $env:PICORI_RELEASE = $previous
}
```

The test scripts stay in `src/`. With `PICORI_RELEASE` unset they run against the development game. The commands above temporarily point them at the staged game. For a visual check of a new build, open `release/staging/index.html`. The comparison page (`proof/src/release-comparison.html`) shows the development game beside the current staged release. The version 2 ZIP (`proof/release/The-Minish-Road-v2.zip`) is a snapshot. Later local builds may replace the staging directory.
