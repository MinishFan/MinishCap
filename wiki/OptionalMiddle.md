# Optional rewards from Lon Lon Ranch to the Temple of Droplets

[Wiki](README.md) · [Playthrough](Playthrough.md) · Reward checks (`proof/src/wind-optional-test.cjs`) · USA and browser views (`proof/src/wind-optional.png`) · Render the same views (`proof/src/test.html?windView=optional#road`)

## What changed

* **Castor Wilds.** After getting the Flippers, swim into the narrow channel at the east edge of the large southeastern pool. Stay at full size. Dive with **Space** or **B** and swim along the channel. The three Kinstone halves now go into the bag individually. Each one flashes above Link for 14 simulation frames. Surface swimming and diving at Minish size leave the pieces in place.
* **Fortress of Winds.** Return to the entrance hall with the Mole Mitts. From the fifth north doorway, face east and use **N** to dig, stepping forward between digs. A purple Rupee worth **50** now sits at the east end. This reward has its own save flag, separate from the Kinstone chest in the west.
* **100 Rupees.** The extra chest in the Mole Mitts room and the chest west of the Temple Compass now show the silver Rupee. The 50-Rupee reward still uses the purple model.

The [Wilds records](../src/wild-rom-data.js) place the three submerged objects at (984,616), (984,648) and (984,680). The low byte of each subtype word selects half 110, 111 or 112. The local flags are 32, 33 and 34. The game follows the full-size dive condition in ItemOnGround_Sunken_Action2 (`proof/assets/GBA-assets/tmc-master/src/object/itemOnGround.c`). The [Fortress object list](../src/fort-rom-data.js) places item 87 at (904,56) on layer 1 with flag 78. The entrance hall shares its terrain with the Wind Ruins route, so it loads the loose item independently of the chest.

## Additional routes checked

| Area | Route and reward |
| --- | --- |
| [Western Wood and Lon Lon Ranch](CastorWilds.md) | The chest in Western Wood gives 100 shells. In the ranch cave, duplicate Link on adjacent panels and push the big block north to reach the 50-Rupee chest. |
| [Castor Wilds](WindMaps.md) | The high island chest gives half 113. Push both outside blocks of each row north in the second Minish cave, then the lower middle block right and the upper middle block left. The Piece of Heart sits at (120,52). |
| [Wind Ruins](WindFusion.md) | The Armos passage contains 50 Rupees and 50 shells. The Minish tunnel has a loose Piece of Heart at (328,52). The overlapping unused tile record does not grant another reward. |
| [Fortress of Winds](FortPuzzles.md) | Drop through the eastern key room’s pit at Minish size. Follow the east tunnel to the portal and grow. Collect the Piece of Heart on the left. Walk south to the movable block, push it south and follow the passage to the fifth doorway. The west Wizzrobe room gives 80 shells. The archery course leads to the Compass. |
| [Lake Hylia](Droplets.md) | Both lake drops, the swim from the crest, the submerged cave reward and the two locked trials have separate fixture checks. |

### Temple of Droplets

The numbers below are area 96 room IDs. They are separate from the chapter numbers in Inventory.

| Room | Optional reward | How to collect it |
| --- | --- | --- |
| 6, 49 | Six blue Rupees per pool, 60 Rupees in total | Dive and swim across both rows. |
| 9, 10 | Kinstone halves 113 and 114 | Open the small chests. |
| 40 | 100 shells and 50 Rupees | Thaw the chest at (360,312) with the Lantern. The chest at (248,168) opens directly. |
| 43 | Kinstone halves 110, 111 and 112 | Open the three chests in the lantern maze. |
| 45 | Kinstone half 112 | Thaw the chest at (216,152). |
| 50 | 100 Rupees | Thaw the chest at (104,152). |

## Verification scope

Run `node src/wind-optional-test.cjs` from the workspace. The test restores a starting state for each scenario and leaves damage enabled. It uses movement keys, tap destinations, the item controls and the normal save and reload code. It digs from the fifth door, leaves and returns, follows the Minish route from the upper pit to the hall, swims in from the southeast pool, reloads after two Kinstones and dives back through the cleared channel. It also checks the Minish restriction. In the Temple it swims both sets of Rupees and starts by each of the nine small chests to check the Lantern, item messages, amounts and claim flags across reloads.

The independent USA checks are `wild-rom-test.cjs`, `wind-rom-test.cjs`, `fort-rom-test.cjs` and `temple-rom-test.cjs` under `src/`. Separate tests cover overworld chests (`proof/src/wild-chests-test.cjs`), the ranch launch (`proof/src/ranch-cane-test.cjs`), side caves (`proof/src/wind-side-test.cjs`), Fortress puzzles (`proof/src/fort-puzzles-test.cjs`), lake drops (`proof/src/droplets-ledges-test.cjs`), cave traps (`proof/src/droplets-traps-test.cjs`) and Temple equipment (`proof/src/temple-items-test.cjs`). Several use direct placement, isolated enemies or pre-cleared gates. The Compass encounter and some side cave checks use controlled combat states. The checks do not establish an uninterrupted all-rewards route or cover every optional fusion, buried dig spot or approach to the Temple chests.
