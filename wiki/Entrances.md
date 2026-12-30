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
| Trilby Highlands | Keese Cave, the Fairy Fountain and both Digging Cave openings |
| Fields, ranch and woods | North and South Hyrule Field, Eastern Hills, Lon Lon Ranch, Goron Cave, Lake Hylia and Minish Woods |
| Castor Wilds and Wind Ruins | Full-size and Minish cave mouths, including the small opening by the pond |
| Royal Valley, Veil Falls and Hyrule Town | Royal Valley’s Fairy Fountain, sloping caves, digging entrances and hidden waterfall routes |

## Waterfall entrances

Look for a dark stone arch between two streams. With the Flippers, swim north through the middle. If water still covers the entire opening, complete the corresponding Kinstone fusion. Each opening stays visible on return and after loading a save.

| Waterfall | Fusion partner | USA entrance in pixels | Destination |
|---|---|---|---|
| Hyrule Town | Gina, 66 | (240,392) | [Waterfall Cave](ChestWorld36.md) and 200 Mysterious Shells |
| Castor Wilds | Grayblade, 12 | (920,56) | [Scarblade](DojoRooms.md#waterfall-upgrades) |
| North Hyrule Field | Waveblade, 21 | (200,488) | [Greatblade](DojoRooms.md#waterfall-upgrades) |
| Veil Falls, upper pool | Gale, 19 | (56,40) | [Piece of Heart](VeilFalls.md) |
| Veil Falls, lower pool | Grimblade, 29 | (248,840) | [Splitblade](DojoRooms.md#waterfall-upgrades) |

The long waterfall between the two pools at Veil Falls marks the cliff. For the upper pool, use the nearby cave at (168,194). See [waterfall artwork and checks](ShoreDesign.md#waterfalls).

## Trilby Highlands

The two bombable walls and the two digging sites share a stone arch. A cracked boulder calls for a bomb. Use the Mole Mitts on the flatter soil panel. Clearing either type exposes a dark path between the stones. The two digging entrances track their own state, including when Link opens one from inside.

| Entrance | USA centre in pixels | Detail |
|---|---|---|
| Keese Cave | (136, 546) | The boulder sits in the arch at the edge of the bank. |
| Fairy Fountain | (408, 690) | The entrance follows the slope down to the southern path. |
| Digging Cave, west | (88, 227) | The arch stays in place after the soil clears. |
| Digging Cave, east | (264, 227) | The exposed passage stays visible beside the water. |

The stairs at (136, 148), (152, 644) and (280, 644) still lead down through the ground. They keep their recessed stairwells.

## Art and state

The [shared arch](../src/entrances.js) uses the supplied LA `ObjCaveRock` mesh with its original UVs, a recessed back and a floor that fades into shadow. Seven staggered `ObjRock` stones form the rim. Stone colour and ivy vary by region. Side and rear entrances have lower roofs so the path remains visible at the 47° gameplay angle. The paired mountain passages share a central `Lively_rock_01` cap. The Woods and Lake Hylia waterways keep their hollow logs. The Cave of Flames gate, Source of the Flow tablets, floor cracks and ladders retain their own designs.

The [13 digging entrances](DiggingCaves.md) use a separate soil panel. One use of the Mole Mitts opens both sides of that doorway. On the six outdoor routes managed by [the Goron rooms](../src/goron-rooms.js), tile 618 shows the soil and tile 624 shows the open arch. The ranch tunnel starts open. The Woods and Veil Falls remember each opening separately, including on reload. Fusions 31, 34 and 52 expose the west Veil Falls bank, the east Trilby bank and the central Lake Hylia island respectively.

Bombable entrances keep their `ObjSplitCaveRock` seal until the blast manager opens the relevant tile pair. The seal is removed immediately. The existing permanent route state restores the opening on return. The crack at USA pixel (344, 88) becomes visible when the Gust Jar removes the dust and stays visible on reload. It is separate from the shrinking stone at (280, 200).

## Melari’s Mines west passage

After the miner steps aside, leave through the west arch. Link arrives at **(188, 312)** on Mt. Crenel at Minish size. He can stand there indefinitely, head west to the resizing stone or walk east to return to the mine. A save at that landing works without moving Link or starting a new chapter.

The special warp manager (`proof/assets/GBA-assets/tmc-master/src/manager/specialWarpManager.c`) uses CheckPlayerInRegion (`proof/assets/GBA-assets/tmc-master/asm/src/code_08001A7C.s`). It checks whole pixels and excludes the west and north limits. The mine entrance accepts X 189 through 196 and Y 305 through 320, subject to the collision layer. The landing at X 188 lies outside. The west end of the summit rain passage uses the same rule at X 716.

The [transition check](../src/road.js) applies that rule to special mountain warps. A tap can target the same four-pixel navigation cell that contains the landing. In that case [pathfinding](../src/terrain.js) takes the short step to the walkable centre if it crosses into the requested opening. No timer, collision edit or change to the original coordinates is needed.

West passage comparison (`proof/src/mine-passage.png`) · Run the comparison (`proof/src/test.html?westPassage#road`)

## Local checks

The local tools live under `proof/src/`. In PowerShell, set `$env:PICORI_RELEASE = (Resolve-Path src).Path` before running them.

- `node proof/src/cave-frame-count.cjs` counted 78 distinct stone openings on 20 maps with their routes unlocked.
- `node proof/src/cave-exterior-check.cjs` compared both USA layers on 23 maps, including 120 exterior transfer records. Across 39 saved states, 217,224 movement and height probes matched the build at `7543d82`.
- `node proof/src/cave-entrances-camera.cjs` checks 47 thresholds from the gameplay camera, 13 bombable walls before and after a blast and reload, both mountain stairwells and the live Gust Jar reveal. `cave-special-arches.cjs` checks 52 more views of gated and regional entrances.
- `node proof/src/dig-door-design-test.cjs` checks the twelve directed digging records in the Goron rooms, reloads and the independent Trilby seals. `node proof/src/dig-all-rom.cjs` checks all nine [Digging Cave rooms](DiggingCaves.md#verification) against the USA image.
- `node proof/src/mine-passage-test.cjs` crosses the west exit, waits without input, resumes the save, revives Link, returns by keyboard and tap, walks to the resizing stone and checks the summit rain passage in both directions.
- `node proof/src/crenel-borders-test.cjs` checks the ROM grids, vine states and height of each carved doorway against the remaining cliff cells.
- `node proof/src/cave-entry-review.cjs trilby` renders matching before and after views in `proof/src/cave-entry-trilby.png`. Other comparison sets are `mountain`, `minish`, `sides`, `field`, `east`, `falls`, `gate` and `concealed`.
- Open the comparison page (`proof/src/test.html?entrances#road`) or the captured sheet (`proof/src/entrances.png`). The USA panels show static tiles, so live dust, actors, newly opened walls and other event changes appear only in the Three.js panels.
