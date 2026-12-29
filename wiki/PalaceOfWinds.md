# Palace of Winds

[Wiki](README.md) · [Play on GitHub Pages](https://minishfan.github.io/MinishCap/) · [Local game](../src/index.html) · [Approach from the Temple of Droplets](PalaceApproach.md) · [USA maps](PalaceMaps.md) · [32 comparison views](PalaceArt.md) · [Walkthrough audit](PalaceWalkthrough.md)

Start at **125 · Palace of Winds** in Inventory → Chapters if you have reached the entrance. Otherwise, ride the current from the Wind Tribe roof. The opening at (616,88) goes back to the roof. Head west to enter the dungeon. Room numbers below use USA area 112, with pixel coordinates measured from the top left. Chapters use the names and numbers in Inventory. Unlocks depend on the rooms and rewards you reach.

## Route to the Wind Element

| Chapter | What to do |
| --- | --- |
| 125 · Palace of Winds | In room 48, change the bridges with the crystals and use three Links to push the broad stone north. Wait for the platforms in 46. Take the upper grates through 45. [Bridge sequence](PalacePuzzles.md) |
| 126 · The Wizzrobes | In 44, leave a bomb beside the switch and run across before the blast changes the bridges. Defeat the waves of two, four and six. |
| 127 · Roc’s Cape | Open the large chest at (120,216). Use **J**, **RB + B** or the touchscreen **Cape** button. Hold to spread the cape. Jump up the clouds at (320,224). |
| 128 · Above the Grates | Cross the gaps eastward. A short jump on a rotating grate switches levels. Return from the Spiny fight along the lower route. [Jump distances and hatches](PalaceMotion.md) |
| 129 · Four Crystals | Push the blocks in 34. With two copies, swing at the four crystals together. After the fight, work back to the west clouds at (128,224) in 33. |
| 130 · Riding with Copies | Keep the three Links in a column on the moving platform in 22. Climb the stairs and push the broad stone west four times. Cross 24 and the four rotating grates in 25. |
| 131 · The Arrow Switch | In 26, use a three-Link spin to enable the stone, shrink and [push the jars](PalacePuzzles.md). Go north at x = 88. Grow in 29 and return to 32 to shoot the switch. Pick up the falling key. |
| 132 · The West Passage | Take the falling key back through 23. Drop west in 26 and unlock the way to 25. |
| 133 · Wind Corridor | Climb the clouds at (352,152) in 25. Ride the west fan in 19. Take the upper grate in 15 for the blue Kinstone. Come back from 18 later to collect the heart below. |
| 134 · Ball and Chain | Defeat both soldiers in 8 and collect the key at (120,168). Go west. In 6, push a jar onto one button and hold the other three down with the formation. |
| 135 · The Big Key | Search room 7 for a Small Key and open the north door. The Big Key in 1 opens **both** the south door in 8 and the final door in 3. |
| 136 · The Descent | Follow Ezlo’s hint and drop from 10 into 12. |
| 137 · The Darknut | Strike from behind or after its swing. Wait for the camera to show the bridge. Use the blue shortcut or continue north through 47. Look for the Compass and the two upper keys below. |
| 138 · The Last Door | Get the west key in 3. Drop from room 11 to the enclosed north door in 21. Climb from 16 to the central approach in 3. Use the Big Key and ascend the two stair flights in 0. |
| 139 · Gyorg Pair | Ride the large whirlwind. Form three Links to match the eyes on the red Gyorg. Use the cape to board the blue one and strike its open eye. [Seven phases and recovery](GyorgPair.md) |
| 140 · Wind Element | Watch the Element descend. Pick up the Heart Container to the right of the stairs before entering the green warp on the left. |
| 141 · Four Elements | Listen to Ezlo on the tower roof. You can revisit the Palace. Return to the [Elemental Sanctuary for the Four Sword](DarkHyruleCastle.md). |

## Finding the last keys

* **Compass Hall.** In 50, collect the Compass at (536,152). To reach the Small Key on the separate upper platform, fall through the central opening of 38 at (120,72). After collecting the key, go south over the lip and land at (360,152).
* **Spike bar and currents.** Look for the chest in 43. The lock between 35 and 36 costs one key in either direction. Follow the [six currents](PalaceMotion.md) and watch the air gauge. From 42, climb to 32. Use the west lane at x = 136 into 29. Fight the Fire Wizzrobes for the Palace Map in 28 and pull the lever in 27 to reach 30. For a red Kinstone on the way, step west into 31 from the upper stair in 32 and fall into 41. Approach the chest site, defeat the pair of Wizzrobes, open the chest and leave east through 42.
* **Lower bridge.** In room 21 go west, push the block into the gap, jump east across the opening and head north through 18. Collect the Piece of Heart in room 15. Return south and fall through the west gap into 27. Come back up through 30.
* **Red warp hall.** In 21 shoot the moving Bombarossa as it approaches the cracked stones, or throw a bomb east from (312,248). Jump across. Light both torches near (648,72) for the red shortcut. From (440,120), throw a bomb north or steer the Magical Boomerang to the switch. Cross back west and take the newly opened passage to the 200 Rupees. Return east and unlock (536,216) first. In 13, take the north exit for five bombs under the east skull if needed. Return south and bomb the east wall. Cross 14 and bomb the northwest wall to reach the other side of 11, then continue to 9.
* **West side of the final room.** In 9 put away the Lantern and jump over the mines. If the shutter closes, leave south and re-enter to reset the crystal. Push the stone at (72,56) north, stand where it was and push the stone at (56,56) west. Collect the last key from the west side of 3. Backtrack to 11 and break through the floor at (56,72). The fall puts Link inside the enclosed lane in 21 at (536,72). Unlock (536,24) and enter 16. The center clouds lead to the boss door. The east clouds lead to the last Kinstone in 4. [All five Palace Kinstones](PalacePuzzles.md).

## What was verified

The [map checks](PalaceMaps.md) compare 51 dungeon rooms and a separate boss arena with the supplied USA data. The route test (`proof/src/palace-route-test.cjs`) checks 112 directed lanes, 19 fall records and 197 samples. It starts near openings with the required flags. The item test (`proof/src/palace-test.cjs`) checks 14 chests, encounter rewards, two falling keys, Heart Piece healing and shortcut saves. The browser test (`proof/src/sky-browser-test.cjs`) opens all five floors after a saved chapter reload.

The [expanded Palace run](RunPalace.md) visits all 51 dungeon rooms, opens all 14 chests, activates both shortcuts and reaches the separate Gyorg arena. The [Gyorg run](RunGyorg.md) takes the Wind Element and Heart Container and returns to the roof. See the [walkthrough audit](PalaceWalkthrough.md) for the input logs, additional branch tests and limitations.

Separate tests cover [moving platforms](PalaceMotion.md), [gates and switches](PalacePuzzles.md), [enemies and traps](PalaceEnemies.md) and [the boss and ending](GyorgPair.md).

The game uses the USA records for map layers, actor placements, text and scene cues. [LA and EOW scenery and characters](PalaceArt.md), the Gyorg models, camera moves, attack reach, movement and some animation timings are 3D adaptations. The comparison sheets use the handheld backgrounds only for reference. Exact frame-by-frame parity remains unverified.
