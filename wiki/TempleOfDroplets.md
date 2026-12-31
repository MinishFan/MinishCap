# Temple of Droplets

[Play locally](../src/index.html) · [Getting to the island](Droplets.md) · [Ice and water puzzles](TemplePuzzles.md) · [Enemies and traps](TempleEnemies.md) · [Big Octorok](BigOctorok.md) · [Walkthrough checklist](DropletsWalkthrough.md#43-temple-of-droplets)

Resume **89 · Temple of Droplets** in Inventory → Chapters to start at the Lake Hylia entrance. At **101 · Temple Cleared**, take the exit warp to begin [the journey to the Palace of Winds](PalaceApproach.md). The chapters below use the numbers displayed in Inventory. Room numbers refer to USA area 96.

## Route through the three floors

| Chapter | Route |
| --- | --- |
| 89 · Temple of Droplets | Leave the raised pad to the south. Go around either side of the ice ring, shift a block and enter the north passage. Take the east branch of the split room. |
| 90 · A Frozen Key | Go down the eastern stair. In room 33, push the key block south and east and turn the lever to let in sunlight. Pick up the Small Key, push the return stone and go back upstairs. Unlock the west passage in room 1. |
| 91 · The Big Key | In room 32, use the other ice blocks as stops to bring the Big Key into the light. Collect it and return to the entrance hall. Unlock the three-cell door at the south end. |
| 92 · The Frozen Element | In room 8, take the lower west exit. From room 7, follow the lower south tunnel to the Dungeon Map. For the waterfall, go west through the water, take the steps in room 6 and follow the upper route back east and south. Pull the mushroom across the channel with the Gust Jar and step on the switch. |
| 93 · The Waterfall | Descend the falls into room 49. Use the southwest switch, swim east into room 52 and dive at (152,152) for the Small Key. Return to the ladder in 49 and push the one-way stone north at the top. Use the key between 7 and 6. Reach the leaf and its switch in 12. Steer the leaf through 6, 7 and 13 and down the falls. Use it to reach the island switch in 52 and the channels leading north. Before going north, you can ride east to the Madderpillar, then go north for the Compass. Return to the same pad. |
| 94 · Eastern Shutter | Slide the top block south, east, south, west and north onto the switch in 40. Reboard the pad and follow the western channel around to the northeast exit. Follow the east passage through 41 and the stairs in 37. Clear the Scissors Beetles in 5. The blue warp now connects to the foyer. Go south into 9 and west to the east balcony of 8. Use a vertical pair of Links to turn the arm west. Jump through the gap in the inner railing. The eastern ice has melted. |
| 95 · Big Blue Chuchu | Follow the eastern loop through the blade traps. Check the right-side pot at (200,520) for a green Kinstone. Take the passage from 15 into 11 to reach 46 and the B3 chamber. Use [both shutters](TemplePuzzles.md#ice-keys-and-shutters) to thaw the Small Key chest. Unlock the south door in 15. Turn the lever in 16 and [defeat the Chuchu](TempleEnemies.md#getting-the-flame-lantern). |
| 96 · Flame Lantern | Open the large chest at (136,112). Return to 15 and melt the ice by the stairs. In 50, thaw the chest for 100 Rupees. You can also get the Compass here if you missed it earlier. Head east through 51 into the lantern maze. Light its four wicks and bomb the west wall at (24,312). Defeat the Mulldozers in 47 and collect the falling key. Unlock the northwest door in 43. Follow 42 and 41 to the other south entrance of 37. Take the low tunnel under the deck and follow the Rupees west to 35. |
| 97 · Two on Ice | Push the broad stones in 35 with two Links. In 34, slide a block onto the bottom button. Form a pair three rows apart to cover the other two buttons. Go south into 54, push the marked stone north, and enter the lower level of 36. Melt the ice on the split panels, move the broad stone and take the west stairs. Light all nine torches in 39 within twelve seconds. |
| 98 · Sunlight | Go through 38 to 48. The switch activates the red warp. Bomb the north wall at (120,40), clear the web and defeat both Madderpillars in 44. Go east to 45. Follow the upper ice bridge through 36, 4 and 7 to the west balcony of 8. Turn the second arm with two Links. After the thaw and theft, jump east through the railing gap and follow the Octorok south. For the two remaining frozen chests, take the blue warp from the foyer first and [bring the lily pad back west](DropletsWalkthrough.md#43-temple-of-droplets). |
| 99 · Big Octorok | [Return the rocks with the sword](BigOctorok.md#winning-the-fight). Light the tail with the Lantern during each frozen phase. The last three reflected shots end the battle. |
| 100 · Water Element | Take the Water Element. Collect the Heart Container north of the warp to increase maximum health and refill it. |
| 101 · Temple Cleared | The green warp returns to the foyer at (264,232). Step onto the middle pad at (264,200) to leave for Lake Hylia. |

### Returning to Lake Hylia

After the Water Element and the island vision, play the Ocarina outdoors at full size. The Octoroks south of Link can interrupt the tune. Step sideways as a rock approaches, then step back to dodge the next one. You can keep playing as you move.

The local `proof/src/temple-cast-ocarina.cjs` check used these steps to reach the Hyrule Town crest, confirmed the Water Element infusion and checked later flights to Veil Falls and Cloud Tops. Reloading the island checkpoint did not replay the vision.

## Controls and saves

* Press **L**, **RB + L3** or the Lantern touch button to toggle the flame. You can also [equip the Lantern on X](ControlsReference.md#equip-an-item-on-x) in Inventory or Settings, resume play and press **X** or keyboard **H**. Face a wick, a web, ice or the frozen tail. The light follows Link in dark rooms.
* Hold **F** to use the Gust Jar. To steer a leaf, point away from the destination and release. In deep water, use **Space** or **B** to dive or surface.
* Hold **Space** on a glowing panel until the sword charges. Walk across another panel to create the double. Line up along a broad stone and press **E** once per push. The face must fit both Links. A lone Link can push the smaller marked stones once.
* Use **Dungeon map** to switch between B1, B2 and B3. Small Keys, the Big Key, Map, Compass, visited rooms, opened chests and boss progress belong to this temple. The Lantern and Water Element appear in Inventory.
* [Save export](ControlsReference.md#import-and-export-saves) includes the dungeon. The two bombed passages stay open on chapter replay. Equipment comes from the chosen checkpoint. Both shortcut warps wait for Link to step away before a return trip. A mid-fight Big Octorok reload starts the fight again from phase one. Completed rewards persist.

## USA data and 3D presentation

The importer (`proof/src/temple_rom.py`) reads the supplied retail USA cartridge and the matching local source tree. It exports both tile and collision layers, room headers, entity lists, exits, falls, floor charts and referenced USA messages. The [runtime](../src/temple.js) uses 16 pixels per world unit and tracks the active floor separately from the visible model. The falling paths and record-based exits are separate from screen-edge crossings, which are paired by their adjoining map origins. Gates, pushed stones, frozen chests, posts and bomb seals change passability at runtime.

The room comparison (`proof/src/temple-comparison.png`) shows the USA background on the left and the 47° game camera on the right. Static backgrounds omit runtime entities. The browser builds the scenery from the supplied LA stonework, quartz, stairs, ice and lamp meshes. The handheld Lantern adds a carry loop from the EOW MinisterLeft spectacle frame to the LA dungeon lamp. The enemy comparisons (`proof/src/temple-enemies-comparison.png`) and [boss views](BigOctorok.md#verification) show the adaptations of the supplied rigs and clips. The comparison images are separate from gameplay.

## Verification

Run the following checks with Node from the workspace root.

| Check | Coverage |
| --- | --- |
| `proof/src/temple-rom-test.cjs` | 41 rooms, 82 layers, 29,392 layer cells with collision data, 437 entity records, 65 tile records, 29 transition records, five fall records, 70 directed screen edges and 24 USA messages. |
| `proof/src/temple-route-test.cjs` | 99 passage checks with gates cleared. Checks target coordinates, walkability and immediate return triggers. |
| `proof/src/temple-items-test.cjs` | Both key types, submerged and falling keys, sign text, chest rewards, save export and replay, paired pushes, two-way bomb holes, both shortcuts, upper and lower paths, balcony jumps, and Rupee pickups during held movement. |
| `proof/src/temple-puzzles-test.cjs` and `proof/src/temple-puzzles-route-test.cjs` | Ice slides, light beams, covers, switches, leaf steering, mushroom flight, timed torches, clone placement and movement between rooms. |
| `proof/src/temple-treasure-test.cjs` | Optional chests, the Compass detour, two dive routes, the green pot half and the lily pad return through the blue warp. |
| `proof/src/temple-enemies-test.cjs` | Enemy and trap records, five managed groups, three Chuchu phases, death, shutter recovery, Lantern pickup and reload. |
| `proof/src/octo-rom-test.cjs` and `proof/src/octo-test.cjs` | Boss data, the chase, all five phases, damage and recovery, the Water Element, full healing, saved chapters and exit to Lake Hylia. |
| `proof/src/controls-test.cjs` | Rebinding the Lantern, touch controls and the gamepad chord without firing the Bow. |

The [continuous playtest](RunWater.md) reached Lake Hylia from the bedroom through all 41 Temple rooms. Its expanded route collected the Compass before the Lantern and opened every chest on the same save. Frame-by-frame agreement with the cartridge remains unverified. Movement smoothing, 3D hit volumes, enemy steering, animation timing, camera moves, light and particle effects are browser adaptations.

To regenerate the data locally, run `python src/temple_rom.py`, `python src/temple-puzzles.py`, `python src/temple-enemies.py` and `python src/octo-import.py` in the project’s configured Python environment. Open `src/test.html?templeSheet=3,8,34,36,37,43,48,54#road` for the room comparisons.
