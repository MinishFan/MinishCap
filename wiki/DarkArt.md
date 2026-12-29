# Dark Hyrule Castle scenery and story art

[USA rooms](DarkMaps.md) · [Puzzles](DarkPuzzles.md) · [Enemies](DarkEnemies.md) · [Ending](Ending.md) · [Elemental Sanctuary](SanctuaryArt.md)

The [renderer](../src/dark-art.js) reads both USA tile planes, their collision codes and the decorative tile numbers. One world unit spans 16 USA pixels. The two planes meet at the stair flights and separate at crossings. The grate in room 17 spans both a lower path and an open pit. The Palace movement controller animates its two hatches and the third hatch in room 18.

The renderer fits stonework to the wall runs, diagonal corners, short curbs and recessed stairwells. Gate and stair transfers remain in room coordinates. The prison passage between rooms 56 and 57 has a quartz marker at each mouth. The puzzle controller owns the jail gates, movable throne, breakable floors, bomb seals, opening bridges and pressure panels. The boss maps use separate backdrops for the altar, each arm, the two red seals and the suspended last arena.

## Local sources and adaptations

The exporter (`proof/src/dark_art.py`) writes [local art data](../src/dark-art-data.js). Link’s Awakening supplies the Color Dungeon and Face Shrine surfaces, with their normal, occlusion and smoothness channels. The side walls reuse Kanalet Castle masonry. The outside towers use the Eagle’s Tower shell, and the bell above Zelda uses the Sea Lily’s Bell mesh. The cast includes the supplied Echoes of Wisdom princess, king and castle staff.

| Model | Construction | Triangles |
| --- | --- | ---: |
| Four Sword | The supplied sword collection ends at level two. The Four Sword retains its five original parts and UVs, adds a green grip, brighter blade and four faceted Rupee inlays at the guard. | 1,470 |
| Minish Ezlo | The elder’s local Minish model uses the LA Owl skeleton and native speaking and waiting clips. A new beard, bent cap and orange robes distinguish Ezlo. His walking motion uses Marin’s hip travel on the same skeleton. | 1,502 |
| Wishing cap | The purple and gold crown from the apprentice scene is a separate prop for Zelda’s wish. | 330 |
| Tower | Original Eagle’s Tower outer wall shape with separate pedestal and quartz roof fittings. | 1,681 |
| Bell | Original instrument mesh with nearby bevel vertices merged to meet the prop budget. | 1,866 |

The gallery depicts all four Elements behind a diamond grille. It uses the project’s existing Element meshes and LA stone and metalwork. Its imagery, the arena seals and the castle finishes are 3D interpretations. The USA background PNGs only enter the comparison tool.

## Visual inspection

Each pair uses a common world origin and horizontal scale. The left panel shows USA background layers. The right panel shows the playable room with actors, live objects and a 47° camera. Scripted actors and effects appear only on the right.

| Comparison | Scenes |
| --- | --- |
| Vaati (`proof/src/dark-art-comparison-0.png`) | Reborn, the altar, Transfigured and Wrath |
| Arm chambers and bridge (`proof/src/dark-art-comparison-1.png`) | Both arms, the lamplit crossing and Keaton Hall |
| Ending (`proof/src/dark-art-comparison-2.png`) | Ezlo restored, the Minish Door, escape debris and the petrified garden guards |
| Prison and throne (`proof/src/dark-art-comparison-3.png`) | B1 entrance, prison gates, the route to the cells and throne room |
| Interior levels (`proof/src/dark-art-comparison-4.png`) | Entrance, map balcony, loop stairs and split panels |
| Upper routes (`proof/src/dark-art-comparison-5.png`) | Grate hatches, Big Key room, northwest tower and south rampart |
| Sanctuary and final doors (`proof/src/dark-art-comparison-6.png`) | Four beams, gallery, triple Darknuts and boss door |
| Enemy placement (`proof/src/dark-art-comparison-7.png`) | Darknut, Ghini and door mimics |
| Story close-ups (`proof/src/dark-art-comparison-8.png`) | Four Sword, Daltus, Vaati and the floating wishing cap |
| Late combat (`proof/src/dark-art-comparison-9.png`) | Castle enemies and Vaati’s attacks |
| Drops and ledges (`proof/src/dark-art-comparison-10.png`) | The four restored one-way drops |
| Prison and switches (`proof/src/dark-art-comparison-11.png`) | Fire bars, Spark, throne and southeast crystals |
| Detours (`proof/src/dark-art-comparison-12.png`) | Supply alcove, Compass and the lower rooms under two towers |
| Four Sword return (`proof/src/dark-art-comparison-13.png`) | The gallery return, four-Link formation and south door |

The four ledges include both drops in the Map room, the west drop in 54 and the east drop in 18. Room 51 now renders all 153 upper floor cells above an empty lower map while keeping the central hole open.

## Verification

`node src/dark-art-test.cjs` restored 72 room records. It checked 400 terrain batches and 7,008 scenery instances for finite data. It checked 11,077 floor cells for one surface at the expected height, 4,265 pit cells for absent floors, 26 stair cells for correct elevation, all three hatches and the five exported model budgets. It also checked the elder’s skin and motion bindings.

`node src/dark-art-review.cjs` runs the local review scenes (`proof/src/dark-art-review.js`) in Edge. Append sheet numbers to select individual captures. Set `SKY_BROWSER` to an alternate Chromium executable when needed. These are selected live frames and terrain checks. They do not verify every dialogue branch, a complete playthrough or frame-by-frame visual parity.
