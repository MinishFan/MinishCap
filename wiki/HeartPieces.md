# Pieces of Heart

The [Easy ×5 playthrough](Playthrough.md) collected **all 44 Pieces of Heart** on the same adventure. The ledger (`proof/src/run-v20/verification.log`) checks all 41 ground pickups and three event prizes against their saved flags. The game reopened in the bedroom with **19 of 19 hearts**. The earlier combined pickup test (`proof/src/heart-all-test.cjs`) remains available for checking individual approaches.

Visit [Librari’s house](Librari.md) after the castle transforms to earn the twentieth heart on that save. His full Heart Container is separate from the 44 pieces.

The version 19 main run (`proof/src/run-v19-final/ending.json`) collected **4 of 44** and finished with **9 hearts**. Link starts with three, receives five boss Heart Containers and completes one set of four pieces. Each pickup refills health after increasing capacity, if applicable. All 44 pieces add eleven hearts.

## What the main run collected

| Inventory chapter | Location | Game tick | USA item message |
|---|---|---:|---|
| 14 | Deepwood Shrine map room | 44,594 | `5:24` |
| 16 | Deepwood Shrine blue portal room | 53,303 | `5:25` |
| 36 | Cave of Flames west cart room | 115,752 | `5:26` |
| 133 | Palace of Winds cloud jumps | 414,444 | `5:27` |

The audit compares each item message with the last room entry, the saved total and the four local pickup flags. The older version 16 run (`proof/src/run-v16-stage/ending.json`) collected the same four pieces. The table below uses **Passed** when the run entered the room and left the piece there. **Off route** means the run never entered that room. A **Pickup** means there is an implemented handler for that record. Tests that start inside a room do not establish that all prerequisites can be met from a new game.

## All 41 loose items

The first column gives the decimal USA area and room. Coordinates are room pixels. Each hexadecimal offset identifies a 16-byte object record. The final number beside it is the local flag, which can repeat in other areas. Only the two starred records use the upper layer. All appear on the ground except the Lake Hylia dive.

| Area/room | Location | X, Y | USA offset / flag | Browser | Main run |
|---|---|---|---|---|---|
| 0/0 | Minish Woods, near the witch | 200, 308 | `0F4D20` / 60 | Pickup | Passed |
| 0/0 | Minish Woods, near Deepwood Shrine | 408, 692 | `0F4D30` / 61 | Pickup | Passed |
| 1/1 | Minish Village, side house | 112, 108 | `0DC588` / 194 | Pickup | Off route |
| 3/5 | Lon Lon Ranch, outdoors | 536, 116 | `0F7730` / 126 | Pickup | Passed |
| 10/0 | Veil Falls, west | 152, 604 | `0F9274` / 161 | Pickup | Passed |
| 10/0 | Veil Falls, south | 408, 948 | `0F9284` / 171 | Pickup | Passed |
| 11/0 | Lake Hylia, north | 528, 236 | `0F3C04` / 8 | Pickup | Passed |
| 11/0 | Lake Hylia, dive as full-size Link | 232, 40 | `0F3C14` / 9 | Pickup | Passed |
| 11/0 | Lake Hylia, south | 424, 788 | `0F3C24` / 10 | Pickup | Passed |
| 13/0 | Mt. Crenel beanstalk | 168, 84 | `0F67DC` / 131 | Pickup | Off route |
| 13/1 | Lake Hylia beanstalk | 192, 68 | `0F691C` / 132 | Pickup | Off route |
| 13/3 | Eastern Hills beanstalk | 200, 84 | `0F6AB4` / 136 | Pickup | Off route |
| 17/2 | Hyrule Town, schoolyard Minish path | 88, 68 | `0D5DF8` / 126 | Pickup | Off route |
| 17/3 | Lon Lon Ranch, Minish path | 120, 84 | `0D5F90` / 186 | Pickup | Off route |
| 20/0 | Mt. Crenel digging cave | 120, 164 | `0F4580` / 69 | Pickup | Off route |
| 22/0 | Veil Falls digging cave | 224, 292 | `0F47B0` / 77 | Pickup | Off route |
| 33/10 | Hyrule Town inn, Minish back room | 88, 52 | `0D6F78` / 184 | Pickup | Off route |
| 35/5 | Figurine House, collector’s room | 120, 116 | `0F5E48` / 180 | Pickup | Off route |
| 36/18 | South Hyrule Field, first fusion tree | 120, 68 | `0FA658` / 151 | Pickup | Off route |
| 36/25 | Western Wood, hollow tree | 120, 68 | `0FA8D0` / 152 | Pickup | Off route |
| 37/0 | Grayblade’s dojo | 40, 132 | `0D7DCC` / 128 | Pickup | Off route |
| 37/4 | Swiftblade the First’s dojo | 40, 132 | `0D816C` / 127 | Pickup | Off route |
| 37/5 | Grimblade’s dojo | 40, 132 | `0D825C` / 131 | Pickup | Off route |
| 37/6 | Waveblade’s dojo | 40, 132 | `0D83A4` / 130 | Pickup | Off route |
| 38/5 | Mt. Crenel, fairy fountain | 120, 68 | `0FBB74` / 125 | Pickup | Off route |
| 38/8 | Mt. Crenel, water cave | 120, 68 | `0FBDE4` / 64 | Pickup | Passed |
| 42/4 | Castor Wilds, heart cave | 120, 36 | `0DA1B8` / 56 | Pickup | Off route |
| 50/21 | North Hyrule Field, underground hallway | 120, 132 | `0F90EC` / 123 | Pickup | Off route |
| 51/9 | Veil Falls, behind the waterfall | 120, 36 | `0F9B20` / 92 | Pickup after fusion 19 | Off route |
| 52/0 | Royal Valley, western grave | 120, 36 | `0D9388` / 93 | Pickup | Off route |
| 53/2 | Castor Wilds, southeast Minish water cave | 120, 52 | `0DBCB8` / 132 | Pickup | Off route |
| 53/3 | Wind Ruins, Minish cave | 328, 52 | `0DBD80` / 126 | Pickup | Off route |
| 53/4 | South Hyrule Field, Minish cave | 120, 52 | `0DBE20` / 129 | Pickup | Off route |
| 53/9 | Southwest Minish Woods cave | 584, 116 | `0DC180` / 122 | Pickup | Off route |
| 66/0 | Hyrule Castle Garden, east fountain | 120, 36 | `0DA4DC` / 148 | Pickup | Off route |
| 72/1 | Deepwood Shrine, blue portal | 232, 52 | `0DE6C4` / 79 * | Pickup | Collected |
| 72/5 | Deepwood Shrine, map | 200, 68 | `0DEAB8` / 82 | Pickup | Collected |
| 80/6 | Cave of Flames, west cart room | 600, 76 | `0E0580` / 60 * | Pickup | Collected |
| 88/36 | Fortress of Winds, heart room | 88, 68 | `0E36D8` / 71 | Pickup | Off route |
| 98/0 | Hyrule Town, Minish cave entrance | 88, 136 | `0EFD70` / 195 | Pickup | Passed |
| 112/15 | Palace of Winds, cloud jumps | 424, 276 | `0E80A8` / 128 | Pickup | Collected |

## Three event rewards

The main run entered Hyrule Town but earned none of these prizes.

| Activity | USA record | How to earn it | Browser |
|---|---|---|---|
| Simon’s simulation, 68/0 | Chest `0F0E8C`, flag 1 | Win and open the first prize chest at (152,136). | Implemented (`proof/src/town-dream-test.cjs`) |
| Anju’s Cuccos, 2/0 | Round 10 prize `124EC4`, `ANJU_HEART` | Return three birds in 55 seconds on the tenth round. | Implemented (`proof/src/town-cucco-test.cjs`) |
| Hyrule Town bell, 2/0 | Manager `0EEABC`, item table `123FD0`, flag 208 | Hold Roc’s Cape to reach the bell at (504,320). A short hop misses. Wait for the piece to fall. | Implemented (`proof/src/town-bell-test.cjs`) |

## Optional paths and limitations

Compare both rooms, their entrances and the uncovered stump (`proof/src/heart-rooms.png`). The left column shows the static USA tiles, including the marker cells underneath the tree. The right column shows the gameplay camera with the live actors after the corresponding events.

- **Western Wood.** Complete fusion 17, then approach the hollow tree at (160,488) from the south. The entrance lands at (120,120). Collect the piece and walk out of the south edge to return at (160,504). The [fusion checks](OptionalFusions.md) cover the match. The room test (`proof/src/heart-rooms-test.cjs`) starts with the completed bit and also checks the closed tree.
- **South Hyrule Field.** Use the Pegasus Boots to dash north from (88,638) into the tree. The impact reveals a stump at (88,544). Shrink there with **R** and use the Flippers to reach the opening at (376,216). Swim north from (120,184) to the piece. Exit south, return from (376,232) to the stump and grow again. This cave and the first fusion tree have separate records.
- **Hyrule Town.** Use four Links to move the schoolyard block. Approach the inn’s back room while small. On the complete route, collect all 136 figurines after the credits, then speak to the collector to open the music house. The path test (`proof/src/heart-paths-test.cjs`) starts with that entrance unlocked.
- **Veil Falls.** The waterfall cave opens after [fusion 19](OptionalFusions.md). The combined test starts with that match completed.
- **Beanstalks.** The [climb routes](Beanstalks.md) to Mt. Crenel, Lake Hylia and Eastern Hills use rooms 13/16, 13/17 and 13/19. The beanstalk checks (`proof/src/bean-rooms-test.cjs`) include keyboard and tap movement with the corresponding fusions prepared.
- **Dojos.** The dojo checks (`proof/src/dojo-rooms-test.cjs`) cover Grayblade through Crenel cave 38/16, Swiftblade the First under the Castor Wilds grave, Grimblade through 37/10 and Waveblade through 36/19. Each dojo has its own pickup at (40,132).

## Four side trips

Compare the USA tiles and the live camera at nine locations (`proof/src/heart-branches.png`). The route test (`proof/src/heart-branches-test.cjs`) starts outside each destination, checks equipment or event gates and uses the actual entrances and return trips. It reloads at each landing, verifies enemy records against the extracted actors and checks that the fourth piece increases capacity, heals Link and stays collected.

- **Lon Lon Ranch.** Dash north with the Pegasus Boots from (312,413) to uncover the stump at (312,368). Press **R**, then enter the Minish opening at (480,367). Follow the long path north from (128,792) past the five enemies. Leave through the south end to return at (480,372). The special warp excludes the west and north boundary pixels.
- **Southwest Minish Woods.** Shrink at the stump at (296,880). With the Flippers, reach the openings at (72,536), (104,536) and (136,536). The middle and east passages lead to chests at (312,152) and (488,104). Take the **west opening** for the upper path to the third chest at (568,40) and the heart at (584,116). Each passage has its own south exit. The test visits all three chests, collects Kinstones 113, 114 and 112, and checks their flags on reload.
- **Mt. Crenel.** Face north at (56,104) and use the Mole Mitts with **N**. Inside, follow the west branch. Dig north near x=72, turn left at y=244 and continue north near x=40. Turn east above the heart chamber and approach the piece from the north. Walk south to return to the cliffs. The entrance and excavated soil stay open on a second trip. A separate path east through the soil reaches the Mysterious Wall at the far end of the cave.
- **Hyrule Castle Garden.** Complete fusion **24** to drain the east fountain. Approach its stairs at (776,72) from the south. The return stairs in the heart chamber lead back to (776,88), clear of the trigger. Fusion **53** drains the west fountain independently.

The scenery uses local meshes over the extracted floor and collision grids. The Ranch worms use a segmented chase. The Woods slugs share movement logic with jumping enemies. The Woods ice uses regular walking movement and the pit rims block movement. These behaviors still differ from the original enemy and terrain routines.

## Verification

Run these checks from the workspace root.

```sh
node src/heart-catalog.cjs src/run-v18-final/ending.json
node src/heart-catalog.cjs --json
node src/heart-catalog-test.cjs
node src/optional-hearts-test.cjs
node src/heart-paths-test.cjs
node src/heart-rooms-test.cjs
node src/heart-branches-test.cjs
node src/dojo-rooms-test.cjs
node src/bean-rooms-test.cjs
node src/heart-all-test.cjs
```

The catalog (`proof/src/heart-catalog.cjs`) matches the supplied game to `tmc.sha1`, walks the USA room and entity lists and independently scans the entity region for object 0, item 99. The JSON includes each list address, tile layer, type, pointer and flag. The room exporter (`proof/src/heart-rooms.py`) reads both map layers, entity data, transfers, chest records and stump tiles.

The combined pickup test starts with the version 18 castle checkpoint (`proof/src/run-v18-main/castle.json`), keeping the five earned boss hearts and equipment. It resets the four pieces from the main route once and prepares the puzzle and fusion gates. It carries the exported checkpoint from one approach to the next, uses movement for the final step and dives at Lake Hylia. For the event prizes it prepares Anju’s last three birds, jumps to the bell and uses direct bomb hits during Simon’s fight. It checks every quarter message and refill before saving.

The first pickup suite isolates 18 existing handlers on their recorded floor positions. The second covers ten field and town approaches, including the underwater item. The path suite checks four doorways and the schoolyard puzzle. The two-room suite exercises the tree impact, first and repeated transformations, keyboard and tap movement, gate conditions, both directions, checkpoint reloads, fourth-quarter healing and duplicate prevention. These are targeted fixtures, separate from the main playthrough.
