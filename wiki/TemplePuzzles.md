# Temple of Droplets puzzles

The [puzzle controller](../src/temple-puzzles.js) uses the USA area 96 entities in [temple-rom-data.js](../src/temple-rom-data.js). `proof/src/temple-puzzles.py` extracts the five sunlight rectangles directly from the room property pointers used by `sub_0809963C`. The collision overlays use 16 pixels per world unit. The entrance's eight blocks are still managed by [droplets-entry.js](../src/droplets-entry.js).

## Ice, keys and shutters

Push a small ice block from its side with a direction, an interaction or a tap. It accelerates over the first 22 frames and slides until an obstacle. A switch can support a block. The slide and heater checks use the block's final position, independent of the presentation. Leaving and re-entering the room restores uncollected ice. A same-room reload retains the slide positions and loose keys.

| USA room | What to do | Result |
| --- | --- | --- |
| 33 | Push the key block south, then east. Push the lever west from (232, 88). | The shaft is lit by `0x51` and `0xa3`. Pick up the Small Key at (152, 104). |
| 32 | Keep the west shutter open. Move the other blocks to create stops and slide the Big Key into the three-by-three patch of sunlight. | The shaft uses `0x4e` and `0xa2`. Collecting the Big Key sets `0x4f`. |
| 46 and 17 | Drop through the open shaft. Close the lower shutter, return by the stairs, cross the cover and turn the lever to open the upper shutter. Return downstairs and open the lower shutter. | The upper lever sets `0x6c`. Both shutters together set `0x4a`, then the secret manager sets `0x49` after 20 frames. The frozen Small Key chest becomes accessible. |
| 16 | Push the lever west from (168, 168). | The sunlight activates the Big Blue Chuchu encounter. |
| 8 | Charge the sword and use two adjacent split panels. Keep the two Links one tile apart along the north-south axis. Push each arm west, first at x = 456 on the east balcony and later at x = 104 on the west balcony. | The eastern light releases the ice at (352, 288). The western light starts the frozen Water Element and Octorok scene. |
| 40 | Use the sliding ice to keep weight on (152, 392). | The southwest row of bollards lowers. After reaching the northeast trigger, the additional block starts on the switch on re-entry. |

The large ice blocks are immovable. Broad stone blocks in 35 and 36 require two Links. Heat from the Flame Lantern also releases ice, including the chests in 17, 40, 45 and 50. A hidden chest still has its own pickup flag. Melting the shell does not collect the contents.

## Lanterns and water

- Room 39 has nine lights on the upper layer. Light them within 12 seconds to open the west door. The winning set stays lit. Room 43 has four individually persistent lights and room 51 has four five-second lights.
- A large leaf carries Link within a 24-pixel circle. Face away from the destination and release the Gust Jar. It can also pull an unoccupied pad. The three source records are in rooms 12, 40 and 49. Taking a leaf over the falls in 13 enables the lower spawn in 49.
- In deep water a swimmer needs a shallow bank or a leaf to get back onto ice or raised floor. The USA swimmer branch in `asm/src/player.s`, `sub_080086D8`, rejects collision codes below 16 except on `SURFACE_SHALLOW_WATER`. This preserves the need to bring a leaf to the middle B2 island and its eastward crossing. The room 40 inlet on the west side of room 50 ends at a fence. Approach the Compass from 53. The stairs from 15 reach the frozen silver Rupee on the other side.
- The upper and lower channels use the active floor. The puzzle controller manages 31 bollards, including the reversed encounter gate in 16. The boss controller owns the other three in room 14. The waterfall carries Link south. The Octorok's frozen shallow pool gains the ice movement response only while frozen.

## Walkthrough corrections and optional rewards

The [Temple of Droplets walkthrough](https://www.zeldadungeon.net/the-minish-cap-walkthrough/temple-of-droplets/) and movement tests exposed five issues in the existing USA rooms.

- **Compass and return leaf.** After lowering the island posts in 52, pilot the leaf east into 53. Land, beat the Madderpillar and take the north door into 50. Open the Compass chest from the south. The leaf now stays in 53 during this trip, including after a save in 50. Return south and board it again.
- **Lake crossing.** Head west into 52, then north to 40. Hit the eastern button. In the six-block group slide the block at (200, 328) down. Slide the one at (232, 392) left, down, left and up onto the plate. Return to the leaf. The Easy arrow follows the southern channel, around the west side and through the bends to the northeast exit into 41. Continue north through the dark passage to 37 and the blue warp in 5.
- **Kinstones and supplies.** The right jar at (200, 520) in the blade-trap room now drops the green half. Collecting it sets flag 57. Saving before pickup preserves the loose piece. Re-entering restores the jar, with an empty jar after collection. Fixed bombs and hearts also land on the floor for pickup. Each Kinstone chest shows and awards its own half.
- **Lantern chest.** Finishing the Big Blue Chuchu battle on the chest's future footprint could trap Link. When the chest rises, it now moves an overlapping Link to the opening side at (136, 128). Other positions remain unchanged.
- **Lantern backtrack.** From the foyer, take the blue warp to 5, use the stairs to 37 and head through 41 to the parked leaf in 40. Melt the shell chest, then steer west into 45 for the frozen red half. The leaf now crosses the lower inlet in both directions. The raised walkway above it still leads north to 36. Return by the leaf and the blue warp before the boss.

| USA room | Reward and location in pixels | Flag |
| --- | --- | --- |
| 13 | Five green Rupees below the map approach, from (184, 56) to (184, 184) | 133–137 |
| 6, 49 | Dive for six blue Rupees per cluster, starting at (88, 72) and (104, 136) | 149–154, 143–148 |
| 50 via 53 | Compass at (224, 136), available before the Lantern | 119 |
| 40 | 50 Rupees at (248, 168) and 100 Mysterious Shells at (360, 312) | 91, 90 |
| 9, 10 | Blue halves 113 at (168, 88) and 114 at (104, 264) | 56, 58 |
| 10 | Green half 115 under the right jar at (200, 520) | 57 |
| 50 via 15 | 100 Rupees under ice at (104, 152) | 118 |
| 43 | Red halves 112 at (104, 456), 111 at (56, 136) and 110 at (200, 56) | 95, 94, 93 |
| 37 | Five green Rupees under the dark bridge. Enter by the southeast passage, follow x = 216 north, then turn west at y = 56. | 138–142 |
| 45 | Red half 112 under ice at (216, 152) | 126 |

Read the stone in 49 from (56, 360) to see USA message `6:87` before diving for the Small Key at (152, 152) in 52. The bomb jar at (72, 344) in 43 supplies five bombs. Pick them up before opening the west wall to 47 and the north wall in 48.

## Assets and checks

The supplied LA assets provide `ObjIceBlock`, `ObjLever`, `ObjHookBridge`, `LotusLeaf`, `StonePillar`, `ObjDungeonStandLamp`, `ItemSmallKey` and `ItemNightmareKey`, plus the map-object lever, melting and lamp sounds. The spotlight and steam are effects. The GBA comparison pictures never enter gameplay.

Run `node src/temple-puzzles-test.cjs` to check the Small Key and Big Key slide solutions, reloading partway through, the six-block switch, lower shutter round trip, secret delay, Chu lever, both clone levers, lantern timeouts, room 39 door, room 43 persistence, gate control and the leaf crossings. Water tests begin just before each seam and exercise the real transition and landing. They do not simulate an uninterrupted playthrough. Movement smoothing and projected light are browser adaptations.

Run `node src/temple-puzzles-route-test.cjs` for the additional movement checks. The test starts each section with full health and uses the game's tap paths, movement checks, simulation ticks, switches, split panels and transitions. It covers the following routes.

- Use the stair and hole in 2 to collect the Small Key, push the return block and climb out. Reach the Big Key from the west staircase and return through it.
- Climb from 49 to 13, push the one-way stone and pull the mushroom from (88, 152) for the crossing to (184, 152). Unlock the upper channel from 7, cross 6 to 12 and lower the first row of bollards. Steer through 6 → 7 → 13 and over the waterfall into 49.
- Walk to the first B2 water switch, then steer the leaf through 49 → 52 → 53 → 52 → 40 → 52 → 49. The test also checks the inaccessible approaches without the leaf.
- In 40, land beside the eastern button, lower the four eastern posts and solve the western ice plate. Check the Easy arrow at every bend on the original leaf to 41. Re-enter 40 to check the other block placement and the west exit.
- In 34, slide one block onto the bottom button and clear the path with the other. Reach the two split panels three rows apart by walking around the intermediate panels. Thread the two Links between the obstructions and open the exit to 54.
- Use the shaft in 46 and both shutters to thaw the Small Key chest in 17. Return through 46 to 11.
- Approach 39 from 36, light all nine torches before they expire and pass through the door into 38.
- Walk through the stairs from 15, melt the ice in 50 and claim the Compass. Approach each of the two room 8 levers from its own entrance and turn it with a real split.

Run `node src/temple-treasure-test.cjs` to check the rewards in the table. These focused tests start individual routes with their prerequisites, including the cleared encounter in 53. They check pickup totals, the displayed Kinstone halves, saves before and after the jar reward, each chest after reload, the rising Lantern chest and the blue warp round trip. Together with the Map and B3 Small Key checks, the flags cover all 13 USA chest records.

Open `src/test.html?templePuzzles=32#road` or substitute 39, 10 or 45 to repeat the USA and Three.js comparisons. The GBA backgrounds omit runtime actors such as the lever, blocks, doors and flames.

*Big Key room comparison* (`proof/src/temple-puzzles-32.png`)

*Lantern room comparison* (`proof/src/temple-puzzles-39.png`)

*Blade-trap room and the green half* (`proof/src/temple-jar-comparison.png`)

*Lily pad at the lower ice chest* (`proof/src/temple-leaf-comparison.png`)
