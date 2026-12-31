# Dark Hyrule Castle scenery and story art

[USA rooms](DarkMaps.md) · [Puzzles](DarkPuzzles.md) · [Enemies](DarkEnemies.md) · [Ending](Ending.md) · [Elemental Sanctuary](SanctuaryArt.md)

The [renderer](../src/dark-art.js) reads both USA tile planes, their collision codes and the decorative tile numbers. One world unit spans 16 USA pixels. The two planes meet at the stair flights and separate at crossings. The grate in room 17 spans both a lower path and an open pit. The Palace movement controller animates its two hatches and the third hatch in room 18.

The renderer fits stonework to the wall runs, diagonal corners, short curbs and recessed stairwells. Gate and stair transfers remain in room coordinates. The prison passage between rooms 56 and 57 has a quartz marker at each mouth. The puzzle controller owns the jail gates, movable throne, breakable floors, bomb seals, opening bridges and pressure panels. The boss maps use separate backdrops for the altar, each arm, the two red seals and the suspended last arena.

## Wall visibility

The blue-violet capstones mark the tops of walls. The square floor pattern stays on the walking surfaces. A recessed base closes the joints between stone blocks, and the eye frieze runs along the exposed tall walls. The crystals, green flames and purple shadows keep their original colours.

At the 47° gameplay angle, a tall wall south of a path can hide the path behind it. The renderer lowers those sections over the B1 cross stairs in rooms 53 and 55 and along the Minish passage between rooms 56 and 57. The second row also steps down behind the passage so the near edge stays visible. Slim rails follow the solid parts of the grates, and tapered blocks follow the four diagonal masks.

The bridge landing has low posts in place of the overhead beam. The exterior tower doors sit on stone sills, with the jambs clear of the upper walkway. At the north end of the sanctuary approach, the USA exit at (136, 56) uses wall type 916. The renderer leaves that one tile open beneath the eagle. The game still uses the original exit record, story conditions and collision masks.

## Local sources and adaptations

The exporter (`proof/src/dark_art.py`) writes [local art data](../src/dark-art-data.js). Link’s Awakening supplies the Color Dungeon and Face Shrine surfaces, with their normal, occlusion and smoothness channels. The walls reuse the bevelled dungeon slab and the Armos Shrine stone textures. Separate materials keep the dark finish local to the castle. The outside towers use the Eagle’s Tower shell, and the bell above Zelda uses the Sea Lily’s Bell mesh. The cast includes the supplied Echoes of Wisdom princess, king and castle staff.

| Model | Construction | Triangles |
| --- | --- | ---: |
| Four Sword | The supplied sword collection ends at level two. The Four Sword retains its five original parts and UVs, adds a green grip, brighter blade and four faceted Rupee inlays at the guard. | 1,470 |
| Minish Ezlo | The elder’s local Minish model uses the LA Owl skeleton and native speaking and waiting clips. A new beard, bent cap and orange robes distinguish Ezlo. His walking motion uses Marin’s hip travel on the same skeleton. | 1,502 |
| Wishing cap | The purple and gold crown from the apprentice scene is a separate prop for Zelda’s wish. | 330 |
| Tower | Original Eagle’s Tower outer wall shape with separate pedestal and quartz roof fittings. | 1,681 |
| Bell | Original instrument mesh with nearby bevel vertices merged to meet the prop budget. | 1,866 |

The gallery depicts all four Elements behind a diamond grille. It uses the project’s existing Element meshes and LA stone and metalwork. Its imagery, the arena seals and the castle finishes are 3D interpretations. The USA background PNGs only enter the comparison tool.

## Visual inspection

The wall review saved 32 pairs of matched 47° views under `proof/src/gloom-keep-*-comparison.png`. The left panel shows the previous build (`accede1`) and the right panel shows the new stonework. Compare `b1` and `west` for the exposed stairs, `mini` for the prison passage, `arch` for the eyes above the green flames, and `eagleexit` for the sanctuary transfer.

The earlier comparison sheets below use a common world origin and horizontal scale. The left panel shows USA background layers. The right panel shows the playable room with actors, live objects and a 47° camera. Scripted actors and effects appear only on the right.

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

The local checks use `src/` as the playable client. The scripts and captures live in the untracked `proof/src/` folder.

- `dark-rom-test.cjs` checked 49,846 cells on 144 USA layers across 68 castle rooms and four Vaati rooms. `gloom-check-layers.cjs` compared initial and opened room states with `accede1`. All 398,768 quarter-tile checks matched, including walking height, active layer, pits and passability.
- `dark-art-test.cjs` checked 329 terrain batches and 18,735 scenery instances for finite data. It checked 11,077 floor cells for one surface at the expected height, 4,265 pit cells for absent floors, 26 stair cells for correct elevation, all three hatches and the five exported model budgets. It also checked the elder’s skin and motion bindings.
- `dark-route-test.cjs` checked 332 route samples and 40 falls. The puzzle, flight and enemy checks covered the two prison crossings, upper landings, shutters, bridge, fire bars and combat. The separate Easy ×5 fight test completed all three Vaati forms.

The visibility checks sampled opaque scenery across the 68 castle rooms at the gameplay camera angle. A body intersection means scenery crossed the vertical space occupied by Link. A head intersection means scenery crossed the line from his head to the camera. Neither test changes how movement works.

| Sample set | Body intersections before → after | Head intersections before → after | Newly obstructed samples |
| --- | ---: | ---: | ---: |
| 56,355 floor positions across both layers | 1,002 → 755 | 581 → 251 | 0 |
| 1,998 arrivals, exits and room boundaries | 114 → 82 | 85 → 49 | 0 |

These counts include props and positions tested by forcing each layer. The 325 remaining body intersections with the wall runs were above solid lower walls. A four-pixel route search from transfers, stairs and hatches found no walking route to those positions. The sanctuary transfer is clear in both checks.

Across the 68 rooms, terrain and static scenery dropped from 3,769,163 to 1,834,770 triangles. Separate stone finishes increased render batches from 1,394 to 1,816. These totals combine rooms loaded individually and do not measure a frame rate.

`node proof/src/dark-art-review.cjs` runs the earlier review scenes (`proof/src/dark-art-review.js`) in Edge. Append sheet numbers to select individual captures. Set `SKY_BROWSER` to an alternate Chromium executable when needed. These are selected live frames and terrain checks. They do not verify every dialogue branch, a complete playthrough or frame-by-frame visual parity.
