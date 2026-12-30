# Goron Cave and Biggoron

[Optional fusions](OptionalFusions.md) · [Town partners](TownFusions.md) · [Library and Lake Woods Cave](LibraryBooks.md)

## Finding the six partners

Eenie and the five Mysterious Walls draw from the same sequence of blue Kinstone matches. Each partner can help once. The result depends on how many have helped so far. The other farmer, Meenie, has a separate offer for **98**.

Use the Mole Mitts with **N** to enter a dirt wall and dig through soft earth. Face north immediately below the Mysterious Wall. The fusion prompt uses the USA wall hitbox. There is no ordinary Talk prompt on these five actors.

| Partner | Area and room | USA position in pixels |
|---|---|---|
| Eenie, 63 | Eastern Hills 3/4 | 184,232 |
| Wall 102 | Trilby Highlands 19/3 | 232,40 |
| Wall 103 | Eastern Hills 19/0 | 248,56 |
| Wall 104 | Mt. Crenel 20/0 | 328,40 |
| Wall 105 | Lake Woods Cave 12/0 | 776,376 |
| Wall 106 | Northern Lake Hylia 25/1 | 456,200 |

| Match | Blue piece | Result |
|---|---|---|
| 41 | 113 | One worker opens the entrance in southwestern Lon Lon Ranch at 136,852. |
| 37 | 114 | Two workers clear the first wall. |
| 42 | 113 | A third worker joins the group. |
| 38 | 114 | Four workers clear the second wall. The small chest at 120,264 holds 200 Rupees. |
| 43 | 113 | A fifth worker joins. |
| 47 | 114 | Six workers clear the last wall. Cross the narrow bridge and open the large chest at 120,40 for the fourth bottle. |

The worker who offers **51** moves inside the cave after the first opening. At global progress 9 the sixth worker can offer **14**. That wakes Biggoron at the top of Veil Falls.

## The Trilby Fairy Fountain

After the Fortress of Winds, find Candy outside the treasure game in Hyrule Town. Fuse blue half **113** for match **34**. In the Trilby Highlands, face north at **(264,250)** and use the Mole Mitts to enter the newly accessible cave. The west entrance at (88,250) leads to the Mysterious Wall, a separate pair of blue Kinstones and the route to Knuckle. A Moldorm guards each side.

From the eastern entrance, dig north to y=184 and west to x=232. Open the chest at **(232,168)** for red half **111**. Go east on the same row, dig from x=280 through x=360, then turn north. At y=104 turn east to x=424 and walk south to the stairwell at **(424,120)**.

The stairs lead to **area 50 room 18** at (184,40). Touch a fairy to refill all hearts. The ladder at (184,24) returns to (424,104), clear of the stair trigger. Compare the two tunnels, spring and Castor Wilds (`proof/src/droplets-tunnels-comparison.png`). The route test (`proof/src/droplets-excursions-test.cjs`) covers both trips through the stairs, the three fairies, healing, reloading and the return to Trilby.

## Reaching the cave from the ranch

Take the stairs in the south of Lon Lon Ranch and follow the upper path west to the gap between the posts at **408,792**. Walk south or tap the whirlwind below. The first current at **408,856** carries Link to the second at **264,808**. It refills his air and carries him over the west cliff. The flight ends at **136,920**, on the cave side of the boulder. From this side, push the boulder east into its socket to open the shortcut.

Walk north through the opening at **136,852** after fusion **41**. Take the stairs inside to reach the workers. Entering their chamber records the visit for Carlov. Watching the workers during a fusion does not count as a visit.

## Northern Lake Hylia

[Chapter 6 walkthrough](DarkWalkthrough.md) · [Beanstalks](Beanstalks.md)

1. Shrink at the southeast stump (680,736). Visit the Lake Minish at (728,264) to make match **35**. Return to the stump and grow. Collect Piece of Heart **39** at (528,236).
2. Enter the north digging passage at (488,106). Dig north, west and south from the entrance. The two southernmost chests have Kinstone pieces 110 and 114. The chest farther north holds 50 shells. Continue west and north past the Moldorm to Wall **106** at (456,200). With five previous matches this calls the sixth Goron.
3. Return to the entrance junction and dig east for piece 111. Take the eastern ladder up, the middle one back down and the western one up to [the beanstalk](Beanstalks.md). Collect Piece of Heart **41** and open both chests. Retrace the three ladders.
4. Dig west. The two long parallel galleries connect at the far west end. Turn north there and continue east for pieces 113 and 112 and 50 more shells. Return west and leave at (136,302) for Piece of Heart **40** on the ranch island at (536,116).
5. Fly to town and walk east to approach the ranch from the other side. Take the two southern currents to the Goron Cave entrance for 200 Rupees and the fourth bottle.

The tunnel has four buried Like Likes and a segmented Moldorm. A Like Like can swallow Link and take either shield. Defeat that thief to recover the same shield. The USA enemy list places three of the four at solid cells. These can only surface on an open adjoining edge. At (328,184) all four neighboring cells are solid, so that record stays buried. The test checks the theft at (600,168) on open floor.

## Central Lake Hylia

Fuse green Kinstone half **115** with Mama in the Hyrule Town café for match **52**. Swim north to the newly exposed island in the middle of the lake. Stand at **(488,504)**, face north and use **N** or **Dig**. This entrance leads to a separate [Digging Cave](DiggingCaves.md).

Inside, dig north from (136,120), walk up to the next row and dig west from (120,104). Open the chest at **(104,88)** for **50 Rupees**. Return east and walk south over the arrows or tap them. An older completed save with fusion 52 can visit the island and collect this reward once.

## The Mirror Shield

After clearing the game, talk to Biggoron at the north rim and confirm twice to hand over the shield. Link loses the shield while Biggoron eats. The USA timer runs for **36,000 game frames** outside Veil Falls Top, or ten minutes at normal speed. It pauses on the summit. Return and speak to Biggoron again to get the Mirror Shield. The exchange, timer and received item survive reloading.

Face an Octorok and hold the shield as its shot arrives. The small shield blocks it. The Mirror Shield also sends a damaging beam back along the incoming path. The return travels four pixels per game frame for up to 60 frames. A successful reflection has a 14-frame cooldown. Melee contact does not create a beam. The held shield uses the supplied LA Playerlink skin and sphere map. The reward and equipment icons use the LA ItemMirrorShield mesh.

## Data and verification

The Easy ×5 route (`proof/src/tour-east.js`) uses earned stops after the credits. Separate input checks covered the two southern currents, the shortcut, the entrance and stairs, worker **51**, and the return to the ranch. The side-by-side comparison (`proof/src/tour-east-comparison.png`) shows takeoff, the second lift and landing. The capture script (`proof/src/tour-east-review.cjs`) starts from an earned stop on the upper path and holds the south control. The route uses a tap for the same flight. The landing and flight between currents are scripted, as on the other ranch crossings.

The USA importer (`proof/src/goron-rooms.py`) covers seven maps and 23 transfers. It reads the supplied grids, tile types, masks, entity lists, chest records, transfers, farmers and dialogue selectors. The [room code](../src/goron-rooms.js) applies the three wall replacements from Goron Cave room initialization (`proof/assets/GBA-assets/tmc-master/src/roomInit.c`) and the entrance manager (`proof/assets/GBA-assets/tmc-master/src/manager/diggingCaveEntranceManager.c`). Trilby has one upper word 2077 beyond its DMA lookup. The exporter keeps that word and reads the unused entry as empty. A shared northern Lake Hylia chest record at 824,664 falls outside the 1008 × 432 room and is skipped there.

Run `node proof/src/goron-rooms-test.cjs` and `node proof/src/flippers-wall-test.cjs` from the workspace. Set `PICORI_RELEASE` to the absolute `src/` path to test the current playable client. The keyboard checks enter the five digging mouths, reload and leave, walk the three new wall routes, test the Trilby stairs, use all three northern lake ladders and return through both Goron Cave rooms. Separate fixtures place Link at each partner, supply a matching half and run the choice, cutaway and save logic. Other fixtures check the six rosters, the two chest gates, single collection, both shield refusals, the timer and the shield after reload. These checks cover individual visits and interactions.

The earlier cave comparison (`proof/src/goron-compare.png`) and summit comparison (`proof/src/goron-summit.png`) are available through `test.html?goronView#road` and `test.html?goronView=big#road`. The left panels show base USA backgrounds before actor placement and scripted tile changes. The right panels show the playable scenes. The six workers now use EOW Gorons, as does Biggoron; the farmers use EOW villagers. The Eastern Hills tunnel has the Beetle at (168,72) and a Rupee Like at (232,120) beside the real red Rupee at (216,120). The digging test (`proof/src/droplets-digging-test.cjs`) covers both Rupee Like outcomes, saved defeats and both Moldorms. The wake scene still follows its scripted staging.

### EOW Biggoron source and check

Biggoron uses `Goron000.bfres` for the six skinned meshes and embedded BNTX albedo textures, plus `_RetargetingGoron.bfres` for the native wait, walk, talk, happy, satisfied and surprise motions. Both originals are under `proof/assets/EOW-Assets/region_common/actor/`. The [playable bundle](../src/biggoron-data.js) retains 42 bones, skin weights, eye and mouth variants and six motions. The model has 6,500 triangles. The EOW head and shoulders replace the Tarin and rock assembly at the USA body record; both USA hand records and the dialogue point remain in the room data. Biggoron talks through the separate dialogue point and plays native reactions during the shield exchange.

The supplied hactool unpacked the local EOW NSP and identified its program NCA. Its RomFS reader could not traverse this game's filesystem, so the EOW compatible [NSTool fork](https://github.com/dragonflylee/nstool/releases) was used to read the actor folder temporarily; only the two Goron BFRES originals were retained. `proof/src/biggoron.py` rebuilds the runtime bundle with the existing `eow.py` exporter. `node proof/src/biggoron-review.cjs` renders the matched summit view at `proof/src/biggoron-eow-comparison.png` beside the USA background and checks that the body, two hand records, dialogue point, native talk and wait motions load. The comparison is a base map view, so the USA side does not show the GBA actor sprites. This check covers the summon and visible pose; the older route tests cover the shield timer and reward.

### EOW Goron Cave workers

The six workers use `Goron001.bfres` through `Goron006.bfres` in USA actor type order 0 through 5. Their original meshes, textures, skeletons and weights are in `proof/assets/EOW-Assets/region_common/actor/`; the shared `_RetargetingGoron.bfres` supplies the native wait, walk, talk, angry and happy motions. The [worker bundle](../src/goron-worker-data.js) is rebuilt by `proof/src/goron-workers.py`. The ranch seal uses Goron001 and the fusion merchant cameo uses Goron002. The original actor positions, talk lines, fusion assignments, room roster and collision are unchanged. The reveal cutscene uses the native angry arm gesture as its work pose.

Run `node proof/src/goron-workers-review.cjs` for a matched cave and ranch view at `proof/src/goron-workers-eow-comparison.png`. Set `GORON_POSE=work` for the work-pose view at `proof/src/goron-workers-work-comparison.png`. The checks confirm all six USA actor types, the ranch worker and the native talk and work clips. With `PICORI_RELEASE` set to the absolute `src/` path, `goron-rooms-test.cjs`, `town-fusion-test.cjs` and `dark-lake-test.cjs` passed against this update, including the six fusions, merchant cutaway, cave rewards and ranch return. The USA panels show base backgrounds without actor sprites.

Run `node proof/src/dark-lake-test.cjs` for the northern route. It starts at the lake with late-game gear, an empty upgraded wallet and the five prior matches. It uses movement, digging and interactions through both ranch rewards, with saves and reloads along the way. Separate fixtures compare all five enemy records with the USA image, check shield theft and recovery, and fire an Octorok shot at each shield after reloading. See results (`proof/src/dark-lake.log`) and side-by-side views (`proof/src/dark-lake-comparison.png`). The views use static USA backgrounds on the left. The combat checks exercise one thief and one shooter. The regression log (`proof/src/dark-lake-tests.log`) covers the related rooms, controls, combat and Biggoron exchange.
