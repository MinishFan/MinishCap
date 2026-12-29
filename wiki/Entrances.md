# Cave and Minish entrances

[Two-way passage checks, reloads and Cave of Flames save recovery](Passages.md) · Comparison views (`proof/src/passage-audit.png`)

The renderer reads exit coordinates, direction and target from the USA room records. `src/entrances.js` reserves each threshold before scenery is placed. Terrain samples the rounded cut along both sides of each shared edge. The floor, tile IDs, collision masks, trigger sizes and story requirements still come from the room and its saved changes.

| Area | Visible routes |
|---|---|
| Mt. Crenel’s Base | Two open caves, four bombable walls, a recessed stairwell, the green bean and mineral water Minish paths, the narrow groove to the bean cave and the dust-covered crack |
| Ridge and cliffs | The four ridge entrances, the cliff cave and the Great Fairy wall |
| Summit | Both mouths of the rain passage and the recessed stairwell |
| Cave of Flames approach | Six open cave mouths, the bombable merchant wall, the dungeon gate, the short Minish passage to the mines and the mine entrance |
| Melari’s Mines | The Minish passage, west exit and three side-room doorways |
| Other areas | Minish Woods village log, the Central Path wall in Eastern Hills, South Hyrule Field’s fountain and both Trilby Highlands walls |

## Art and state

The stone entrance uses a carved copy of the supplied LA `ObjCaveRock` mesh with the original UVs, recessed edges and a shaded floor. The stone cap uses `Lively_rock_01`. The Woods tunnel uses the LA wooden post mesh and end-grain texture. The smaller side passages in the Cave of Flames share the hollow stone variant. No ROM background is used in the scene.

Bombable entrances keep their `ObjSplitCaveRock` seal until the blast manager opens the relevant tile pair. The seal is removed immediately. The existing permanent route state restores the opening on return. The crack at USA pixel (344, 88) becomes visible when the Gust Jar removes the dust and stays visible on reload. It is separate from the shrinking stone at (280, 200).

## Melari’s Mines west passage

After the miner steps aside, leave through the west arch. Link arrives at **(188, 312)** on Mt. Crenel at Minish size. He can stand there indefinitely, head west to the resizing stone or walk east to return to the mine. A save at that landing works without moving Link or starting a new chapter.

The special warp manager (`proof/assets/GBA-assets/tmc-master/src/manager/specialWarpManager.c`) uses CheckPlayerInRegion (`proof/assets/GBA-assets/tmc-master/asm/src/code_08001A7C.s`). It checks whole pixels and excludes the west and north limits. The mine entrance accepts X 189 through 196 and Y 305 through 320, subject to the collision layer. The landing at X 188 lies outside. The west end of the summit rain passage uses the same rule at X 716.

The [transition check](../src/road.js) applies that rule to special mountain warps. A tap can target the same four-pixel navigation cell that contains the landing. In that case [pathfinding](../src/terrain.js) takes the short step to the walkable centre if it crosses into the requested opening. No timer, collision edit or change to the original coordinates is needed.

West passage comparison (`proof/src/mine-passage.png`) · Run the comparison (`proof/src/test.html?westPassage#road`)

## Local checks

- `node src/mine-passage-test.cjs` crosses the west exit, waits without input, resumes the save, revives Link, returns by keyboard and tap, walks to the resizing stone and checks the summit rain passage in both directions.

- `node src/entrances-test.cjs` checks the camera sightline to 38 arch interiors, 13 bombable walls before and after a blast and reload, both mountain stairwells, and the live Gust Jar reveal.
- `node src/crenel-borders-test.cjs` checks the ROM grids, vine states and height of each carved doorway against the remaining cliff cells.
- Open the comparison page (`proof/src/test.html?entrances#road`) or the captured sheet (`proof/src/entrances.png`). The USA panels show static tiles, so live dust, actors, newly opened walls and other event changes appear only in the Three.js panels.
