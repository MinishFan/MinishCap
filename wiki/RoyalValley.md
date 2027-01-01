# Royal Valley and the forest maze

[Play locally](../src/index.html) · [Temple of Droplets](TempleOfDroplets.md) · [Royal Crypt](RoyalCrypt.md) · USA and 3D comparison (`proof/src/sky-art-comparison-0.png`)

Use the numbers shown in **Inventory → Chapters**. Coordinates below are room-local USA pixels. The two cave rooms under North Hyrule Field are separate from the forest maze.

| Chapter | Route |
| --- | --- |
| 105 · The Western Path | After the second infusion, cross to the west of North Hyrule Field. Bomb the seal on the way to the eastern ladder. Descend at (280,244). At (216,72), charge the sword and walk south down the column of three panels. Approach the broad stone from the east and press **E** three times with all three Links in line. Walk around its south side to the west ladder. Climb the stairs in the field and take the west exit. |
| 106 · Royal Valley | Walk west down the raised path, descend the steps, then circle west around the forest to (120,808). Use the Flame Lantern in the dark. Read the signs with **E**. The route is north, west, west, north, east, north. The last crossing lands at (120,632). |
| 107 · The Gravekeeper | Go northeast to Dampé’s house at (416,408). Speak to him, take the Graveyard Key and walk out. Two crows interrupt the return. |
| 108 · The Stolen Key | Look for the key in the branches of the tree at (64,608). Hold **Shift** and a direction until the Pegasus Boots charge, then dash into the trunk. If the bird flies off, look for it at one of the four other trees listed below. Walk onto the fallen key. |
| 109 · The Graveyard Gate | Give the recovered key to Dampé outside at (216,392). The two central columns of the gate open. |
| 110 · The Royal Grave | Push the grave at (232,248) north from below. Lift and throw the eight loose stones in the east. Charge over the upper panel and cross the other two. Keep the three Links in formation. Go west under the row of tombstones, then north through the gaps and east to the three switches. Watch the royal grave slide aside. The stairs at (240,40) lead to the Royal Crypt at (136,120). |

One tested line through the cemetery starts with Link on the rightmost panel at (408,280). Go west to (344,280), north to (344,264), west to (152,264), north to (152,184), east to (264,184), then north to (264,168). The other two Links finish at (216,152) and (232,168). Defeat nearby Ghini before charging so a hit does not break the formation.

Reloading after you receive the Graveyard Key keeps Dampé in his house. You can still hear his follow-up line. The crows' theft moves him outside. After opening the gate, he has one more line there before he returns home on the next visit. The local scene check verified the hut reload, theft, key recovery, gate and both follow-up lines.

## Return to North Hyrule Field

After Gustaf sends Link back to (240,188), go south through the open gate. Enter the woods at (120,652) and take the south exit immediately. Climb the eastern stairs and leave the valley at (479,608). Link arrives in North Hyrule Field at (8,80).

Head south to the double arrows at (88,392). Hold down or tap the ground below the ledge to jump to (88,440). Use **E** at the lever to the west to extend the bridge. Jump south again at (88,488). Link clears the Cane of Pacci hole at (88,536) and lands on dry ground at (88,552). Cross east over the bridge. The saved bridge stays open on both rows. To climb back onto the shelf, charge the hole with the Cane and launch north.

## Side paths

Watch for a **Takkuri** banking above the trees. The bird winds up for 40 ticks and adjusts its dive every eight ticks. Step sideways late or face it with the Gust Jar. After a theft, collect the scattered Rupees while the bird returns to its perch. The Graveyard Key birds still follow the separate story sequence.

A **Ghini** lifts and tilts for half a second before it lunges. Dodge across its line, or keep suction aimed at the ghost until its resistance gives way. The same timing applies to the dark staircase at [Veil Falls](VeilFalls.md).

* **Forest chest.** From the southern entrance, go west three times and north three times. Open the chest at (120,72) for 200 Mysterious Shells. Leave north for the cemetery. Entering the maze from the cemetery gives the separate return sign.
* **Spookter.** Speak to the ghost at (136,280) on the west side of the graveyard. His first blue match, fusion 49, unlocks Borlov’s harder chest game in Hyrule Town. Come back after the audience with Gustaf for the other blue match, fusion 40. The second scene shows the town ghost leave.
* **West grave.** Push the northwest gravestone up. In the chamber, form a vertical line from (200,56) to (200,88). Step left one tile, down one, left two and up one. Push the broad seal west twice. The Piece of Heart at (120,36) fills Link’s new maximum health.
* **East grave.** After receiving Gustaf’s Kinstone, fuse the matching blue piece with Dampé in his house. His first offer is fusion 48. Watch the northeast grave slide north. The passage at (392,132) leads to Gina and a chest with 100 Mysterious Shells. Her greeting changes on a subsequent visit. Try both of her green matches, fusions 66 and 58.
* **Great Dragonfly Fairy.** Bomb the wall at (408,680) and walk up to the spring. Correct answers enlarge the quiver. A wrong answer empties the current arrow supply. Return after the reward for healing.
* **North Hyrule Field.** The side stair at (312,152) in the crossing cave leads to the Piece of Heart hallway. The two southern cave entrances in the field are at (264,312) and (312,488).

## Walkthrough audit

The [Palace of Winds walkthrough](https://www.zeldadungeon.net/the-minish-cap-walkthrough/palace-of-winds/) prompted the following checks on the route to the crypt. The supplied USA scripts and cartridge records determine the event positions and rewards.

| What was missing or conflicting | Current behavior |
| --- | --- |
| Ordinary Takkuri could hit Link without scattering his Rupees. | A hit spills up to five green Rupees below 100, five blue Rupees from 100 through 499, or five red Rupees from 500 onward. Collect them before they disappear. The two birds that steal the Graveyard Key use separate scripts. |
| Spookter’s two matches changed the town without showing either cutscene. | Borlov reacts in his shop. The other match shows the ghost in town speak and fade. Both scenes return Link to Spookter and show the fusion map. |
| The northeast stair worked after fusion 48, but the grave and its opening scene were missing. | The grave covers the stair before the match. The cutscene slides it from (392,136) to (392,120) in 64 ticks. It remains at the raised position after a reload. |
| Two different ledge handlers claimed the lower jump in North Hyrule Field. | The [outdoor Cane logic](../src/ranch-cane.js) owns this jump and marks it once. Tapping the hole or walking down lands Link beyond it. |

The main signed maze, alternate shell route, Fairy quiz, stolen key, west grave, cemetery puzzle and six connected crypt rooms were already present. A wrong signed turn can leave a room without a sign. After the counters reset, the next scroll restores the first sign. The [Royal Crypt checks](RoyalCrypt.md#walkthrough-audit) cover the remaining route to Gustaf.

## Shoreline check

East of Dampé’s hut, the rock bank ends the walking lane. The nine water tiles beyond it are separated from the path even after Link gets the Flippers. Checks before and after the Crypt covered all eight entry routes, walking to the bank, reloading and walking back. All 20,480 water and rock samples matched. The maze, five key drops, graveyard gate, graves, Crypt and return warp also passed.

The old art test required a standard bitmap on every terrain mesh. The [shoreline renderer](../src/ground.js) samples the Field foam texture through its own shader. The [room test](../tests/room-regressions.test.cjs) checks the fade across the waterline, the wave clock and the foam sampler. The local WebGL comparison confirmed that the foam is visible and moves at 47°. The art scan passed across 41 rooms and 144 terrain batches. The Valley’s map and collision data are unchanged.

## Data and verification

The USA importer (`proof/src/sky_rom.py`) exports both layers, both collision grids, actor addresses, tile entities, exits, message groups and the raw maze and Takkuri tables. The [runtime](../src/sky-valley.js) uses areas 9, 34 room 18, 41 room 0, 50 rooms 1 and 21 and 52 rooms 0 and 1. The maze uses the counters in `proof/assets/GBA-assets/tmc-master/src/roomInit.c`, including the alternate route, and the sign records at 0x080D9348. The scene and dialogue branches follow the supplied graveyard scripts (`proof/assets/GBA-assets/tmc-master/data/scripts/graveyard`), Dampé logic (`proof/assets/GBA-assets/tmc-master/src/npc/dampe.c`), Takkuri logic (`proof/assets/GBA-assets/tmc-master/src/object/keyStealingTakkuri.c`) and moving graves (`proof/assets/GBA-assets/tmc-master/src/object/pushableGrave.c`).

| Tree centre | Tested dash toward trunk |
| --- | --- |
| (64,336) | North from (56,392) |
| (64,608) | West from (176,608) |
| (208,512) | South from (208,456) |
| (416,496) | East from (344,472) |
| (384,352) | North from (352,408) |

With the local archives available, set `PICORI_RELEASE` to the absolute path of `src` and run `node proof/src/sky-valley-moving-test.cjs` from the repository root. This version allows a run-up while the Boots charge. The route test covers both routes through the maze, tapping the approaches, keyboard sword charge and dash, all five key landings, the slow approach escape, all three switches, both graves, Dampé’s fusion, Gina’s two visits, the Fairy quiz and saves at intermediate stages. It also follows the return from Gustaf’s warp by tap, checks both south jumps by keyboard and verifies all six bridge tiles after reloading. Some checks place Link at a scripted interaction or sample the path in four-pixel steps. These checks do not constitute an uninterrupted playthrough.

The regression test also reads the USA cartridge directly. It follows the crow and player script pointers, checks Dampé’s two dialogue tables and compares the recovery and theft messages, waits, speeds and jump parameters. Link moves four pixels west for four ticks to (400,428). His recovery hop lasts 33 ticks. The five final key coordinates are checked independently using the ROM sine table at 0x080C9160, the GraveyardKey records (`proof/assets/GBA-assets/tmc-master/src/object/graveyardKey.c`) at 0x08123FB0 and both bounces. The birds leave on the original 240 × 160 scroll bounds plus the 63-pixel margin.

The Valley tests (`proof/src/sky-valley-test.cjs`) also read the two grave records at `0x080FEE48` and `0x080FEE58` and follow the script pointers for the town ghost (`proof/assets/GBA-assets/tmc-master/src/worldEvent/worldEvent14.c`) and Borlov (`proof/assets/GBA-assets/tmc-master/src/worldEvent/worldEvent21.c`). They check the three scenes, including the moving grave (`proof/assets/GBA-assets/tmc-master/src/worldEvent/worldEvent15.c`), the return positions, saved matches, Gina’s two green offers, missed maze turns, the Takkuri wallet tiers (`proof/assets/GBA-assets/tmc-master/src/enemy/takkuri.c`), recovery of scattered Rupees and their expiry. For the chest game itself run `node src/town-games-test.cjs`. The two green matches were checked at Gina’s end. Their distant destinations were outside this route test.

The cemetery comparison (`proof/src/sky-art-comparison-0.png`), maze and house approach (`proof/src/sky-art-comparison-4.png`) and event views (`proof/src/sky-art-comparison-9.png`) show the USA background and 47° camera side by side. Rebuild them with `node src/sky-art-review.cjs 0 4 9` on a machine with Edge. The original backgrounds omit entities. The browser uses supplied meshes and motions, including LA’s NpcDanpei, EnemyCrowly, NpcGhost and NpcGreatFairy. Gina and Spookter share the ghost rig. The 3D camera, effect timing, crowding around trees and enemy movement are adaptations. The crow flights interpolate between script targets and approximate the handheld scroll position from Link’s position.
