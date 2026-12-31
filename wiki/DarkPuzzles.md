# Dark Hyrule Castle puzzles

[Play locally](../src/index.html) · [Puzzle logic](../src/dark-puzzles.js) · [Room records](../src/dark-rom-data.js) · Route tests (`proof/src/dark-route-test.cjs`)

Chapter numbers follow Inventory. Positions are local USA pixels in area 136 unless specified. Hold **Space** until the Four Sword is fully charged. Touch four split panels and release once three copies appear. Use **E** to push. Hold **Shift** to run.

## 145–147 · The prison and the King’s Key

For a refill before the prison, take the south exit of room 28 at x = 136. This leads to the lower alcove in room 55. Swing east from (440,72) and west from (376,72), then step into each group of broken jars. The two bomb jars and two arrow jars give up to ten of each. Return north at x = 408. The upper stairs later in this room lead to a separate walkway.

On the upper walkway in room 51, form a square on (56,168), (72,168), (72,184) and (56,184). Push the two-wide stone south twice to open the lane beside the rotating fire bars.

Bomb the east wall of room 48 at (232,136). In room 49 shrink at (72,72) and walk west again. Two paths lead into the prison.

* **Fire bar drop.** Return south to 51. Walk east along the north edge to (136,72) and step south into the pit. The fall preserves Minish size and the horizontal coordinate, landing 32 pixels farther north in B2 room 58. Dodge the Spark and take the north passage at x = 72 to room 56. The comparison (`proof/src/dark-art-comparison-11.png`) shows the walkway above and the landing below.
* **Stairs.** From room 48 use the steps at (88,40) to enter 56 directly.

From 56 follow the small tunnel east at y = 88. In room 57 grow at (136,56), then step on (168,40). The camera moves to the cells and the centre bars lift in both gates. Walk south through x = 128 and north through x = 320 to reach Daltus. The southern corridor also leads back to room 56 at full size.

After unlocking the south door in 53, follow the upper path into 55. Walk past the west stairs, down to the centre, then north and open the **Dungeon Map** chest from (408,168). The north ledge (`proof/src/dark-art-comparison-10.png`) behind it drops to the supply alcove. Step north at (376,136) to land at (376,88). A jar on the landing blocks the jump until cleared. For the main route, return to the west stairs at (264,216).

| Small Key source | Collected flag | Use | Open flag |
| --- | --- | --- | --- |
| King Daltus in 57 | 0x71 | South door in 53 at (88,168) | 0x6a |
| Four buttons in 39 | 0x65 | East stairs in 0 at (552,216) | 0x3d |
| Four tower chests in 1–4 | 0x3e–0x41 | Four blocks along x = 104 in 9 | 0x44–0x47 |

All six keys share the castle counter. Each lock takes one. The table gives a route through the castle, and the four tower keys can be spent in any order. The west bomb passage between 48 and 49 shares flag 0x66. The east passage between 49 and 50 shares 0x67.

## 148 · The throne and the first-floor loop

* **Room 38.** Charge at (104,168), between the first two cannon lanes. After a volley passes, walk west to (88,168), then east to (200,168). Face north and hold **G**. The four shields send the next volley back together. The posts drop after the camera moves.
* **Room 36.** On the upper floor start at (120,136). Step on each blue tile once. Use the first route below. The button at (72,120) resets a failed attempt.
* **Room 39.** Stand at (56,56) and start charging near the end of the Blade Trap’s pause at (88,168). Walk east across the panels to (168,56). Take one more step east to (184,56) before turning south. In Easy mode the arrow follows the gaps between the stones. Keep the two pairs in line through (184,104), (168,104), (168,136), (200,136), (200,168) and (168,168). Walk south to (168,200). All four buttons reveal the Small Key chest at (120,216).
* **Room 52.** Clear the flying skulls. Charge on (152,264) and move north to (152,216) for a vertical line. After a volley passes move to (144,104). Swing east at the nearer shots and turn west during the cut to send back the other pair. Alternatively, start at (104,216). Walk west to x = 88, south to y = 248, east to x = 136, north to y = 232, east to x = 168, south to y = 264 and west to x = 152. Charge another spin. Just after a volley fires, walk north to (152,152). Release the spin as the next shots approach from both sides. All four statues must be stunned together.
* **Room 31.** The throne shakes for 32 ticks when the Darknut falls. For the **Compass**, go east to 32 and open the chest from (80,64). Return to 31 and stand beside the throne at (104,72) or (168,72). Press **E** to push or **Shift + E** to pull toward Link. The stairs at (136,72) lead to room 45. The direction the throne moved persists in flags 0x6f and 0x70.

Each arrow below is a single tile after stepping onto the starting square. Spaces separate groups of four moves. The puzzle test (`proof/src/dark-puzzles-test.cjs`) checks both routes below, the two additional paths in the [walkthrough](DarkWalkthrough.md) and both reset switches.

| Room | Start | Route | Count |
| --- | --- | --- | --- |
| 36 | (120,136) | `→↑↑→ ↓↓→↑ ↑↑←↑ ←↓←↑ ↑→→→ ↓→` | 23 |
| 22 | (56,88) | `↓→→→ ↓→↓← ←↑←← ↓↓↓→ ↑→→↓ →→→↑ ←↑↑↑ →↓↓→` | 33 |

## 149–151 · The outside bridges and four towers

Outside room 13, stand near (136,236). Hold south and **J** to catch the current over the south edge. Fly past the cannon mouths on their east side. Turn west at y = 468 and land on the upper walkway at (104,568) with **E**. Take the upper doorway west into room 18. After moving the block, leave by the lower doorway.

On the southeast balcony, jump south from (120,32). Turn east above the first island at y = 116 and fly south near x = 200. Catch the last current at (200,536), pass the north edge of the ledge and land near (200,600). Walk west to the south balcony.

On the south balcony in area 137, room 6, hit (552,216) and (264,216) to extend the east and west bridges. They change the upper walkway only.

In **room 23** select (120,248), (152,248), (168,296) and (104,296) in order. To avoid lighting extra panels, step around the rectangle along y = 232, x = 184, y = 312 and x = 88. Walk north to (104,152), then swing north. Wait for the camera to show the gate.

In **room 18**, charge the sword on the left panel at **(168,56)**. Keep it charged until the fire bar points just to the right of straight up. Hold **Shift** and run east across the panels to **(216,56)**. Release the sword when all four Links appear.

1. Keep running south to **(216,102)**. Turn west toward **(84,102)**, then south toward **(84,172)**. Cutting diagonally toward the stone puts the leftmost copy into the wall.
2. With tap-to-walk, wait at that outside corner if the flames are sweeping across the bottom. In Easy mode the arrow stays there until the sweep passes. If a hit breaks the formation, return to the panels and charge again.
3. Walk east to **(152,168)**. Line up the four Links across the north face and push south twice. Follow the open lane east along **y = 200**, then take the lower doorway at **(240,236)**.

The coordinates follow the rightmost Link. If you finish on a different panel, the Easy arrow shifts each turn to match the Link you control.

| Tower | Puzzle |
| --- | --- |
| Northwest | Shoot north in room 8 from y = 104 at x = 88, 120, 152 and 184 before the eyes reopen. In room 7 push the top and middle stones west and the bottom one south. Drop into 30 and return by the stairs at (104,56). The button at (88,120) opens the southern door to the recovery jars in area 137, room 2. |
| Northeast | In room 12 light all eight lamps with **L** before the first goes out. Follow one side down, cross the south end and come up the other side. |
| Southwest | Follow the 33-tile route above in room 22. Step on (56,56) to reset. In room 25 use the east stairs for the six supply jars in room 43. The west stairs lead to the key. |
| Southeast | In room 24, stand at (136,296) and release a fully charged spin. For a four-Link solution, choose the middle tile of each side of the left square, finishing on its south side. Pass the bars at x = 120, turn west at y = 222 and go south at x = 88. Near y = 262, step slightly southwest, then approach diagonally southeast between the north and west crystals to (136,312) and spin. The four corners also work with the last Link at (120,312). |

In the southeast tower step on (184,328) to open the stairs at (104,264) to the key. The eastern stairs at (168,264) and the hole south of (136,296) both reach room 44. The steps at (104,56) lead back from the Gibdos.

The three cracked stones at (120,168), (136,168) and (152,168) in room 17 break with bombs. From the upper grate, shoot north at x = 64 and x = 208. The lower wall stops arrows fired from below. The north door checks both switch flags 0x4e and 0x4f.

## 152–154 · The Castle Big Key and the bells

In **room 9**, unlock the four stones in the west column. Cross the south side. Break the jars over the eastern split panels. Form a vertical line from (216,40) to (216,88), then walk south to (216,152) and west to (184,152). Push together three times to the west. Go north at x = 136 and open the chest. The Big Key opens the north gate in room 20.

In area 141, the bridge shutter starts open under Link at (136,280). It closes behind him when he moves north past y = 272. In room 5 form a line from (120,360) to (216,360). Move north to y = 72. Once all four switches are pressed, the gate stays open as Link leaves the row and moves to x = 168.

## Verification and limits

The room 18 check previously started after a fixed delay. The fire bar hit Link on the westward run, costing a heart and breaking the formation. A separate Easy mode check found that the old arrow aimed directly at the block, breaking the row against the wall even at full health. Only the guidance changed. The fire bar, collision masks and block rules stayed intact.

The [local regression checks](Development.md#progression-regression-checks) cover both doors, all three game speeds, a retry after taking a hit, both pushes and a saved reload. The tap check follows the floor targets from both panel directions and waits out the sweep.

Room 39 had the same problem. Going straight south from the last panel broke the formation at the first row of stones. Keyboard movement and tap destinations now reach the four switches and Small Key at ×1, ×2 and ×5. Chrome comparisons of both rooms are stored locally in `proof/src/castle-fire-guide-review.png`.

Run `node src/dark-flight-test.cjs` to test the two exterior flights in both directions. It also checks that walking stops at the wall and dropping out of the air over the rim costs a heart and returns Link to the upper walkway. These two rooms keep the player on the second layer in a current. Flight can cross tile types 936 and 937 while collision 24 still blocks walking.

The throne route (`proof/src/run-throne.js`) continues from the west stairs after spending Daltus’s key. It uses player controls through the throne room, both flights, room 18 and the two south bridges. To resume this part of the playthrough (`proof/src/playthrough.cjs`) from its prison save, run `node src/playthrough.cjs throne castle`.

The replay from the opening reached the west stairs at chapter 147 with four hearts. The throne route took 11,994 ticks and reached chapter 150 in room 23 at (136,368) with four hearts, eight bombs and 29 arrows. It spent one bomb on the west wall in room 50 and one arrow on the east bridge. This leg had no deaths or chapter selections.

Run `node src/dark-puzzles-test.cjs`. The test (`proof/src/dark-puzzles-test.cjs`) uses keyboard movement, tap routes, save reloads, real charges, swings, arrows, lamps, portals and item interactions. It includes a round trip through both sizes in the prison, all six key costs, both blue boards and both cannon formations. It stages room starts, directly applies some bomb and arrow impacts, clears the flying skulls before the spin and removes Keatons for the latch check. These are room checks and short routes.

The tile puzzle manager (`proof/assets/GBA-assets/tmc-master/src/manager/tilePuzzleManager.c`) selects the layer and target count. The statue manager (`proof/assets/GBA-assets/tmc-master/src/manager/angryStatueManager.c`) sets a 60-tick first volley and 180-tick repeats. The cannonballs (`proof/assets/GBA-assets/tmc-master/src/projectile/cannonballProjectile.c`) travel two pixels per tick and return at two and a half. The eye switches (`proof/assets/GBA-assets/tmc-master/src/object/eyeSwitch.c`) use a 340-tick timer. The lamps (`proof/assets/GBA-assets/tmc-master/src/manager/lightLevelSetManager.c`) use seven seconds. Reloading preserves a partial board, moving blocks, timer state and the direction of the throne. Leaving a room resets its temporary puzzle state. Opened passages, paid locks and completed objectives use separate persistent flags.

The USA throne object (`proof/assets/GBA-assets/tmc-master/src/object/objectBlockingStairs.c`) moves its sprite one pixel to either side during the shake. Only the seat mesh moves in the browser. The castle art check (`proof/src/dark-art-test.cjs`) now includes the 153 raised floor cells in 51 that have an empty lower record. The castle comparisons (`proof/src/dark-art-comparison-10.png`) show the four additional jump markers in 18, 54 and 55.

The 3D controls use lane checks for reflected projectiles. Only the charged spin in 24 reaches all four crystals from the centre without copies. The supplied LA owl statue, iron ball, quartz, gate, chair and dungeon props stand in for the castle sprites. Shot animation cues, exact collision edges during a swing and gate movement have not been compared frame by frame.
