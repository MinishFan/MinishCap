# Optional chest routes in the first three dungeons

[Wiki](README.md) · [Version 35 run](Completion35Report.md) · [Deepwood Shrine](DeepwoodWalkthrough.md) · [Cave of Flames](CaveOfFlamesWalkthrough.md) · [Fortress of Winds](FortPuzzles.md)

The version 35 completion save had **23 of 39** chests open in these dungeons. The 16 remaining rewards include the Fortress Compass, 13 Kinstone pieces, 80 Mysterious Shells and 50 Rupees. A chest counts once, even when two room tables describe it. A full wallet or bag can limit what Link keeps.

| Dungeon | Open in version 35 | Missed | Total |
|---|---:|---:|---:|
| Deepwood Shrine | 12 | 0 | 12 |
| Cave of Flames | 7 | 6 | 13 |
| Fortress of Winds, including its entrance hall | 4 | 10 | 14 |

The [completed version 36 save](Completion36.md#completed-save) has **39 of 39 open**. The saved flags cover each of the 16 entries below.

Coordinates below are local USA pixels. Flag numbers are local to the dungeon. Numbers after “Kinstone” identify the piece shape in the USA item data.

## Cave of Flames

**If the minecart is missing**, leave the cave through the south doorway and re-enter from Mt. Crenel. This restores all three carts to their starting positions. The switches and opened chests retain their state. The blue warp takes Link to the first basement. Take the north stairs and shrink at the eastern portal. Cross the low passage, grow at the western portal and get past the two sliding traps. Use the Cane to turn the upside-down cart upright at (248,120). With the rail switch already set, this ride goes straight south into the pillar room. Take the west stairs back up for the two Kinstones on the ledge.

| Room | Flag | Chest | Reward | How to reach it |
|---|---:|---|---|---|
| `f8` | 39 | (136,248) | 50 Rupees | Throw two curled Rollobites east to fill the holes on the approach. |
| `f9` | 41 | (88,248) | Kinstone 113 | Drop south from the west edge of the map room. The floor switch is farther south. |
| `f16` | 44 | (456,280) | Kinstone 114 | From the west stairs, turn east before dropping to the basin. |
| `f16` | 45 | (488,344) | Kinstone 115 | Push the nearby block east, then launch west from the charged hole. Drop east to continue. |
| `f20` | 48 | (264,104) | Kinstone 116 | Jump east in the preceding chamber, follow the lower lane past the traps, and approach from the south. |
| `f23` | 55 | (72,424) | Kinstone 117 | Take the lower route around the lava basin to its southwest corner. Reach this chest from the north, then launch north toward the Big Key. |

The red shortcut is optional. Its absence in the earlier save made the missing cart particularly easy to notice. A save made inside the cave keeps its cart positions. Easy mode now directs a stranded player back to the stairs and points to the west cart after it is flipped.

## Fortress of Winds

Bring the Mole Mitts and arrows. Use the same [entrance hall doors](FortPuzzles.md#a-route-through-the-dungeon) as on the original climb. The two exterior levels are divided into separate sections. Return to the entrance hall to switch staircases.

| Room | Flag | Chest | Reward | How to reach it |
|---|---:|---|---|---|
| `fortress` | 79 | (40,56) | Kinstone 114 | Dig west from the second doorway, then turn north at the west wall. |
| `fort35` | 67 | (120,104) | 80 shells | Enter the westernmost doorway. Strike both Wizzrobes while they are visible. |
| `fort29` | 62 | (200,56) | Kinstone 114 | Take the fourth doorway and climb upstairs. Pull the right lever to reveal the chest. |
| `fort29` | 61 | (72,56) | Kinstone 113 | Follow the west lane in the same room and clear any Flying Skulls. |
| `fortOuter1` | 82 | (584,232) | Kinstone 112 | Leave the lever room south. Dig west and step around to the south side. |
| `fortOuter2` | 94 | (584,72) | Kinstone 110 | Take the nearby exterior stairs up and dig through the west strip of dirt. |
| `fortOuter1` | 81 | (424,168) | Kinstone 113 | Use the middle entrance. Dig south toward the statue, pull it north once, then dig around its left side and push it north four times onto the plate. |
| `fortOuter1` | 80 | (200,56) | Kinstone 112 | Climb via the second entrance, pass through the Stalfos room and dig east beside the outer doorway. |
| `fortOuter2` | 93 | (88,88) | Kinstone 111 | Climb the west exterior stairs and dig north to the floor switch at (168,88). |
| `fort0` | 28 | (128,104) | Compass | Ride the moving platform east. Shoot both north eyes within 90 game frames. Cross north, form a pair four tiles apart, walk south onto both plates and shoot both Eyegores. |

## Verification

The raw cartridge check reads the USA room property pointers and compares the address and all fields of each small and large chest, including the packed tile or pixel coordinates, reward, quantity and flag. The entrance hall also appears in the Wind Ruins table. It uses `road.caveChests[1001584]` in the save. All other Fortress chests use `fort.flags`. The shrine uses `flags` and the cave uses `flame.chests`, all under `dungeon`.

* A fresh Easy ×5 playthrough from the bedroom through the Fire Element and exit warp took 157,065 simulation ticks and three deaths. The shrine and cave tests verified all 12 and 13 chests respectively. The separate cave treasure test opened each optional chest, reloaded and attempted a second collection.
* A postgame Easy ×5 circuit from the earned version 35 completion save reached all ten missed Fortress chests and returned to Wind Ruins in 16,724 ticks. Separate circuits collected six Castor Wilds chests and five Wind Ruins chests. These are independent tests. Their tick counts do not measure the combined save route.
* The [entrance fix](../src/ascent.js) follows the supplied USA `gameUtils.c` routines `sub_0805329C` and `sub_080530B0`. The test matched the three eight-byte cart slots, took the blue warp, flipped the cart, reloaded before and after the ride, and reached the west ledge in 3,806 ticks.
* Separate boundary tests used staged inventory counts to isolate the USA limits. The [shell reward](../src/shrine-puzzles.js) stopped at 999 when receiving 80 at 990. The [Fortress](../src/fort-puzzles.js) and [Cave](../src/flames.js) Kinstone chests displayed the correct half and kept each shape at 99 when starting at 98 or 99 across both storage lists. The claimed flags persisted on reload.
* The local side-by-side Chrome capture (`proof/src/v36-early-comparison.png`) shows the blue Kinstone replacing the generic bag above Link and the flipped cart at the west stop on a return visit.

Local test files in `proof/src/` include `v36-early-rom.cjs`, `v36-early-regression.cjs`, `deepwood-walkthrough-test.cjs`, `cave-walkthrough-test.cjs`, `flame-treasure-test.cjs`, `fort-puzzles-test.cjs` and the three `v36-early-*-route.js` circuits. Set `PICORI_RELEASE` to the absolute path of the playable `src/` directory. The ROM audit accepts a save path and uses the version 35 completion file by default.
