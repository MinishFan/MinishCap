# Optional Kinstones and reward checks

[Town partners](TownFusions.md) · [Rental houses](TownInteriors.md) · [Mysterious Wall](LibraryBooks.md#optional-mysterious-wall-in-lake-woods-cave) · [Castor Wilds statues](WindFusion.md) · [Cloud Tops](CloudTops.md)

The [Easy ×5 route](Playthrough.md) earned **100 distinct USA fusion IDs** from New Game. It reached 10 by the credits and matched the other 90 after returning to the bedroom. Number 23 in the Wind Ruins crack was the last match. The trophy stop (`proof/src/run-v20/trophy.json`) records the return to Tingle. Revealed destinations and collected rewards have separate flags. The individual tests below check specific conditions.

The independent census (`proof/src/town-fusion-census-test.cjs`) counted 52 matching IDs in versions 17 and 18. The new partner scripts add 43 ordinary IDs and five further Goron matches. The census compares the 119 partner rows with the supplied USA image, including shared offers and the nine separate gold IDs. Version 17 (`proof/release/The-Minish-Road-v17.zip`) lacked the destination for **25** and used a horizontal offset of 0 for **93**. The current offsets and destination match the USA records.

## Joy Butterfly in Royal Valley

After the first rental match **27**, look for Nayru at the inn or her new home from global progress 7 onward. Match her **red piece 111** for fusion **25**. Enter the graveyard and look for the butterfly at the western flower bed **(56,216)**. Approach it as full-size Link or use the Gust Jar. Swimming improves only after the catch and the USA item message **5/114**.

The old event record still had no destination after Royal Valley was added. It now points to USA area 9, room 0. The game uses the existing LA butterfly and animation. Compare the flower bed and actor (`proof/src/town-dream-comparison-25.png`).

| Swimming speed at 60 Hz | Before the catch | After the catch |
|---|---:|---:|
| Ordinary | 0.75 pixels per tick | 1 pixel per tick |
| First stroke tick | 1.5 pixels | 1.75 pixels |

The stroke loses 4/256 of a pixel per tick until ordinary speed returns. Diving still lasts 120 ticks. The source constants are in PlayerSwimming and PlayerUpdateSwimming (`proof/assets/GBA-assets/tmc-master/src/playerUtils.c`). Bow butterfly **32** accelerates recovery fivefold after release. At 60 Hz the current browser Bow releases at tick 8 and finishes the action at tick 20 normally or tick 11 with the butterfly. These measured times supersede the older 19 and 10 figures.

## Match coverage

Each ID appears once in this table. The test scripts use prepared story progress and inventory. Some supply a willing partner or choose a starting index in the shared list. Separate suites test destinations.

| Match path | IDs in decimal | Test |
|---|---|---|
| Gold | 1–5, 6–8, 9 | Cloud Tops (`proof/src/sky-cloud-test.cjs`), Castor Wilds (`proof/src/wind-fusion-test.cjs`), Source of the Flow (`proof/src/sky-veil-test.cjs`) |
| Tutorial and rentals | 50, 27, 11 | Hurdy-Gurdy Man (`proof/src/crenel-town-test.cjs`), Oracle and carpenter (`proof/src/town-rent-test.cjs`) |
| Town and Royal Valley | 15, 16, 17, 25, 30, 32, 34, 40, 44, 48, 49, 51, 52, 58, 62, 65, 66, 75, 84, 87, 94 | Named partners (`proof/src/town-fusion-coverage-test.cjs`) |
| Shared pool | 24, 45, 53, 54, 55, 57, 60, 68, 70, 71, 78, 80, 83, 85, 86, 88, 95, 96 | All 18 random starts (`proof/src/town-fusion-coverage-test.cjs`) |
| Minish and Scrubs | 10, 18, 20, 23, 26, 31, 35, 36, 39, 46, 56, 59, 61, 63, 67, 76, 79, 91, 99, 100 | 19 partners, including two shared draws (`proof/src/fuser-minish-test.cjs`) |
| [Other named partners](FuserRooms.md) | 13, 19, 22, 28, 33, 64, 69, 72, 73, 74, 77, 81, 82, 89, 90, 92, 93, 97 | Keyboard interactions (`proof/src/fuser-rooms-test.cjs`) |
| [Goron Cave and farmers](GoronCave.md) | 41, 37, 42, 38, 43, 47, 14, 98 | Six single-use partners, Biggoron and Meenie (`proof/src/goron-rooms-test.cjs`) |
| [Blade Brothers](DojoRooms.md) | 12, 21, 29 | Grayblade, Waveblade and Grimblade (`proof/src/dojo-rooms-test.cjs`) |

## Minish and Scrub routes

Use **←** or **Fuse** beside the willing actor. The Minish require small size. Reflect each Business Scrub's nut at full size first. Compare the nine new interiors against the USA backgrounds (`proof/src/fuser-minish-comparison.png`).

| Area | Entrance in USA pixels or actor | Match |
|---|---|---|
| Minish Village | Side house at global progress 9 | Shared draw, then 31 and 18 |
| Melari’s Mines | Melari, the side room and the main cavern miners | 26, 59, 67, 56, 79 |
| Western Wood, South Hyrule Field, Trilby Highlands, Eastern Hills | Cottages at (184,40), (72,456), (40,82), (56,40) | 36, 20, 63, 46 |
| Minish Woods | Belari | 10 |
| Lake Hylia, Hyrule Castle Garden | Cracks at (728,264) and (936,72) | 35, 76 |
| Mt. Crenel, Wind Ruins | Rock crack and ruins crack | 99, 23 |
| North Hyrule Field | Bomb the split stone at (968,392) before shrinking | 100 |
| Castor Wilds, Minish Woods | Fuse with the north Scrub, then enter the tree at (528,456) in the Woods and take the stairs | 39, then 61 and 91 |

Dash into the trees at **(808,512)** in North Hyrule Field and **(840,224)** in the castle garden with the Pegasus Boots. Each reveals a stump that remains usable after reloading. The house exits are south. The cracks use the northern ladder.

The 91 ordinary IDs use pieces 110 through 117 in quantities **9, 7, 8, 9, 9, 17, 16 and 16** respectively, including the tutorial pair. The Woods shop behind match 39 charges **200 Rupees** per random piece. The shop test checked all eight possible results, cancellation, insufficient funds, repeat purchases and reload with a replenished test wallet. Random drops and the town merchant also provide pieces.

## Rewards and verification limits

The [treasure guide](FusionRewards.md) covers the four-tree puzzle, new caves, chests and golden enemies. The [Minish tunnel guide](FusionTunnels.md) lists the entrances for 18 and 78. A combined export test (`proof/src/combined-v19.log`) started with all 44 heart pickups and a fixture for the preceding 99 fusions. It used the real prompt to complete the last match with partner 93 and then obtained the trophy from Tingle. Both totals and the trophy persisted on reload.

For **83** approach the chest from the southeast at **(792,376)** to avoid the shrubs. For **54** enter the schoolyard path at Minish size. The nine chest fixtures **54, 57, 68, 70, 71, 83, 94, 95, 96** check the interaction, payment and persistent open lid. The two Royal Valley chests **92, 93** at (56,88) and (424,88) give pieces 112 and 111 once. Both matches belong to partner 52. The horizontal camera offset for **93** is 240.

The remote rewards (`proof/src/fusion-rewards-test.cjs`), bean routes (`proof/src/bean-rooms-test.cjs`), golden enemies (`proof/src/town-golden-test.cjs`), lily pads (`proof/src/town-lilies-test.cjs`) and butterflies (`proof/src/town-butterfly-test.cjs`) have separate checks. Some events use the common map reveal. Exact timing of every original remote scene remains unverified. The [Tingle Trophy](FuserRooms.md) check supplies prior completion flags and tests the final count and award.

## Reproduce the checks

Run from the workspace. The coverage test (`proof/src/town-fusion-coverage-test.cjs`) reads the supplied image matching `tmc.sha1` and checks the USA ID range (`proof/assets/GBA-assets/tmc-master/include/kinstone.h`), partner and dialogue pointers at `0x1DCC` and `0x1A7C`, shapes at `0xC9CBC`, events at `0xFE320` and chest records at `0xFEAC8`. The town ROM test (`proof/src/town-fusion-rom-test.cjs`) additionally checks actor identities at `0x2348` and the shared list at `0xCA11C`. The tests use the game scripts with rendering stubbed. The visual comparison uses the browser.

The ordinary match fixtures provide the matching half, the required progress and size, open houses and grave as needed, and a willing partner. They invoke the match sequence, cancel once, retry, check the debit and reveal, and validate the exported save through the importer. The separate partner test (`proof/src/town-partners-test.cjs`) instantiates 64 fuser IDs across 30 locations, including the wall and three Royal Valley residents.

To compare a staged build with the working census, run `$env:PICORI_RELEASE='release/staging'` and `node src/town-fusion-census-test.cjs` in a separate PowerShell session. The census examines all 119 USA partner rows, expands the 18 shared draws and adds the nine scripted gold IDs.

```powershell
node src/town-fusion-census-test.cjs
node src/town-fusion-coverage-test.cjs
node src/town-fusion-rom-test.cjs
node src/town-partners-test.cjs
node src/fuser-minish-test.cjs
node src/fuser-rooms-test.cjs
node src/fuser-rooms-rom-test.cjs
node src/goron-rooms-test.cjs
node src/dojo-rooms-test.cjs
node src/bean-rooms-test.cjs
node src/fusion-rewards-test.cjs
node src/town-fusion-test.cjs
node src/town-rent-test.cjs
node src/crenel-town-test.cjs
node src/flippers-wall-test.cjs
node src/wind-fusion-test.cjs
node src/sky-rom-test.cjs
node src/sky-crypt-test.cjs
node src/sky-veil-test.cjs
node src/sky-cloud-test.cjs
node src/sky-valley-test.cjs
node src/town-butterfly-test.cjs
node src/flippers-test.cjs
node src/flippers-approach-test.cjs
node src/town-golden-test.cjs
node src/town-lilies-test.cjs
node src/town-games-test.cjs
node src/save-files-test.cjs
```
