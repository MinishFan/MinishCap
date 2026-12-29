# Fortress of Winds puzzles

[Chapter overview](FortressOfWinds.md) · [Map and rewards](FortMaps.md) · [Boss guide](Mazaal.md)

The room IDs below are the ones in [fort-rom-data.js](../src/fort-rom-data.js). A number such as `fort18` identifies an area 88 room in the USA ROM. It is unrelated to the chapter number shown by Inventory. The exterior rooms use area 24.

## A route through the dungeon

The entrance hall has five north doors. The second and fourth lead to the two falling keys. The middle one leads to the main hall. The outermost rooms contain optional rewards.

1. **West key.** Take the second door, then use the stairs in `fort32`. Cross `fort28` toward the northwest. In the lower part of `fort24`, shoot the eye on the west wall. Defeat the Stalfos in `fort23` and take the southern exit. Climb the outer stairs and use the west doorway to reach the three moving platforms in `fort3`.
2. **Moving archery course.** Step west from the entrance onto the first platform when it docks. Transfer to the horizontal platform as they meet. Face north as it moves east and fire at the two eyes in succession for the compass route. Step right onto the third platform when it passes. Face east, shoot the upper eye near the north stop, then the lower eye as you ride south. Each pair allows 90 frames between hits. Disembark east at the central landing.
3. **West lever.** In `fort4`, hold the sword charge on a split tile until the meter fills. Step onto the split tile immediately below it. Walk east with the two Links one above the other. Push the upper large stone **two tiles east**, step south beside the lower stone, then push the lower stone **three tiles east**. Use the narrow opening to turn north, go east around the end of the wall and pull the lever. An extra push can block the lane. Leaving and returning resets an unfinished attempt. Follow the falling key through the pits to `fort32` and pick it up.
4. **East key.** Take the fourth door in the entrance hall. Go upstairs to `fort29`. Pull the left lever to open the south gate. The right lever reveals a second Kinstone chest. Climb the stairs outside and enter the left of the two eastern doors. In `fort2`, cross west and clear the active Armos over the split tiles. Charge on one end tile, step around the intervening tiles and touch the other end, four tiles away. Take both Links south, east along the corridor and north to the two buttons. Shrink at the newly accessible portal. Enter the dormant Armos from below and strike the internal switch. Grow again, clear the lever guard and pull the east lever. To collect Piece #20, shrink again and follow the key down to `fort34`. Enter the east passage, grow in `fort36`, collect the piece and push the block to exit. Return to `fort34` at full size for the key.
5. **Central doors.** Take the middle entrance. In `fort25`, use one Small Key on each of the two north doors. They share unlock flags with the corresponding southern doors in `fort18`. The map chest is on the raised central platform.
6. **West branch and Mole Mitts.** Ride the large platform north. Start on its left, step into the middle to clear the pair of blocks, step left to pass the next single block, then return to the middle. In `fort17`, stand in line with each western eye and shoot across the pit. Cross the completed bridge. The Darknut fight closes both exits until the victory delay ends. Go south into the blade traps, activate the east switch, then follow the upper route east from `fort23`. Bomb the cracked north wall in `fort24` between the skulls. The large chest beyond it contains the Mole Mitts.
7. **East branch and the remaining keys.** Pull the lever at the south end of the right lane in `fort18`. Wait for both rows of bridge panels to reach the bank, then cross before they withdraw. Defeat the Floormasters to expose the portal in `fort19`. The tunnel east of it takes Minish Link. For the grown approach to the statue puzzle, the south door of `fort20` connects to `fort27`. There is another Small Key in `fortOuter4` through the Minish opening in `fort26`. Grow inside, step on the switch, collect the key and shrink to return.
8. **Four plates.** Use a Small Key at the south door of `fort20`. Pull both statues one square toward the middle with Shift + Interact or the Pull button. Push the left statue two squares north and the right one two squares south. Make a diagonal pair by charging on the topmost right split tile and stepping onto the bottommost left tile. Walk both Links through the narrow lane in turn, shifting sideways when the first Link clears it. Occupy the other two corners. The last Small Key appears in the middle.
9. **Big Key.** Use a Small Key at the far eastern locked passage in `fort2`. Drop through the eastern pit onto the upper part of `fort27`. Open the large chest and push the one-way stone west. Use the west chevrons to jump to the lower floor. The left shaft lands on the retry side of the block. The central third-floor doorway leads to the boss side of `fort4`. Pushing the marked stone east reveals the red shortcut. Unlock the north door with the Big Key.

## Ledges and shortcuts

Walk toward a double chevron or tap it to jump. The high lips use USA types 936–939. The west and east galleries in room 25 have breakable skulls on top of the arrows. Clear the skulls, then jump south or inward. Room 26 has stairs back to the high walkway. After taking the Big Key in room 27, jump west, use the lower passage into 26, climb the stairs and go west into 25. Jump into the main hall and follow the south route to the central exterior stairs. The blue shortcut links rooms 33 and 16. The red one links 33 and 4.

## Implementation notes

[fort-puzzles.js](../src/fort-puzzles.js) builds movable props from the extracted LA treasure chest, lever, foot switch, stone block, owl statue, bridge, blade trap, pot and related models. The portal uses the carved LA rock and the shared Ezlo sequence. The wall switches reuse the red and blue LA switch assembly. The USA entity, tile and path records supply positions, switch groups, item types, key managers and platform movement. The collision of a stone follows its footprint as it moves.

| Persistent state | USA flags, in decimal |
|---|---|
| Compass fight, reward | 27, 28 |
| East door, clone gate, lever, key collected | 29, 30, 32, 65 |
| Timed north and east eye pairs | 33, 34 |
| West lever, key collected, red warp, boss door | 36, 63, 37, 38 |
| Darknut victory, blue warp, west bridge | 39, 72, 40 |
| Portal, four plates, south lock, key reveal and pickup | 42, 43, 44, 45, 46 |
| Trap switch, Stalfos cleared, shutters open | 47, 48, 73 |
| West eye and bomb wall | 51, 52 |
| Main locks, map, Big Key | 54, 55, 57, 58 |
| Two levers and Kinstone chests | 59–62 |
| Wizzrobes, shell chest, Piece of Heart | 66, 67, 71 |
| Exterior rewards, Mitts chest | 80–82, 93–94, 96–97 |
| Exterior key switch, pickup and reveal | 99, 100, 101 |

The game stores a separate Fortress key count and equipment in `dungeon.fort`. Pending victory timers, active battles and moved stones survive saves. Openings from bombs use the shared permanent blast record. Flag 26 in the browser implementation latches the two compass-room switches for the encounter. The interaction button performs a complete lever pull. The timed bridge has an eight-second window in this version. Lever animation, cutscene timing and switch visuals are browser adaptations.

## Verification

Run `node src/fort-puzzles-test.cjs` from the workspace. The test runs the browser scripts in the existing CPU harness. It isolates the puzzle rooms from ordinary enemies and incoming damage. Combat checks use the per-life defeat API on each room's actual conditional list. Individual scenarios start at selected room positions and do not constitute a single full-dungeon playthrough.

Coverage includes the three moving platforms with real Bow shots, both split-path crossings, west bridge shots, both large stones, the diagonal clone route, pressure switches, four battle shutters, inventory rewards, the portal, the bomb seal after reload and arrow drops from the arena jars. The separate ROM test (`proof/src/fort-rom-test.cjs`) checks the source grids and records.
