# Cave of Flames ledges and walls

[Dungeon route](CaveOfFlames.md) · [Wind and gliding](Gliding.md) · [Pillar puzzles](FlamePuzzles.md) · [Play locally](../src/index.html)

**Walk in the direction of the double arrows or tap them to jump.** They mark a usable one-way drop onto a lower floor or into a whirlwind. An arrow on a stone block instead shows its allowed push direction. The floor arrows are navigation aids added to the 3D game.

*Before and after views of three ledges, the entrance puzzle and the ridge* (`proof/src/flame-drops.png`)

## Room 19 and the Cane

1. Climb the stairs on the west side. Follow the high path north along the fence. At the two rocks, use the **east** arrow immediately below them.
2. Walk north to the upper pit. Face west and use **C** to charge it. Stepping into it launches Link onto the ledge above the rocks.
3. Use the **west** arrow there. Ride the whirlwind north, then follow the upper path east.

The earlier jump through the lower west fence bypassed this puzzle. The rock and fence positions are unchanged.

## Room review

The numbers are decimal USA room indices in area 80. The boss uses area 81. A zero in the middle column means there is no marked ledge jump. Stairs, portals, minecart rides, charged pits and the boss pit have separate controls.

| Room | Arrows | Findings |
|---|---:|---|
| 0 | 1 | North from the switch shelf. The far east end over lava stays unmarked. |
| 1 | 1 | West into the Spiny Chuchu arena. The fence separates the walking lane from the chest pillar. |
| 2 | 0 | The exposed rail crosses lava. The bombable south spur has solid sides. |
| 3 · entrance | 0 | The sloped entrance and connecting doorways remain walkable. |
| 4 | 2 | East beside the west stairs. Restored a fence corner and framed the upper stair entrance. The lower route still passes under the rails. |
| 5 | 0 | Restored the missing west-facing block at (7, 7). Move the middle block south first. |
| 6 | 0 | The west and north bomb passages have visible edges around their open lanes. |
| 7 | 0 | Framed the bomb passage and covered the blocked half tile below a rock. Preserved the Minish opening. |
| 8 | 5 | Four drops flank the stairs. The centre arrow leads south into the updraft. Restored a fence corner and two volcanic spires. |
| 9 | 2 | The east opening and the south jump over the Kinstone chest both lead to dry ground. Restored the northwest fence corner. |
| 16 | 4 | An east drop leads from the south entry. The upper shelves have north, east and south drops. Restored a corner and stair framing. |
| 17 | 2 | South on either side of the west steps. The cart still travels below the overhead fence. |
| 18 | 0 | Visible edges frame the boss passage. The central pit still triggers the descent to Gleerok. |
| 19 | 5 | Three east drops, one west drop and one south return from the high path. See the Cane route above. |
| 20 | 2 | South into the updraft and north from the southwest ledge. |
| 21 | 0 | The south bomb passage keeps its wall edges when opened. |
| 22 | 0 | The north breach has solid sides. A small rock covers the blocked half tile. |
| 23 | 7 | South to the first updraft, two north drops and an east drop at the Big Key, east and south from the middle shelf, north from the southeast chest. Restored the boss doorway edges, a wall strip, a corner, a small rock and 37 volcanic spires. |
| 81.0 · Gleerok | 0 | The arena perimeter and changing lava surface use the boss encounter logic. |

## How the checks work

The USA collision table (`proof/assets/GBA-assets/tmc-master/src/collision.c`) maps tiles 936–939 to four directional actions. The player routines (`proof/assets/GBA-assets/tmc-master/src/playerUtils.c`) check the approach and the lower layer. Tile 940 does not give a jump. The [browser implementation](../src/flames.js) pairs usable stretches of lip with landing positions, checking the source tile, blocked quarters, height, obstacles and hazards. A wall edge without a usable approach or a landing is left unmarked. Clearance over the chest, the jump arcs and the arrow placement are specific to the 3D version.

[Terrain assembly](../src/flame-art.js) reads both map layers. For example, a spire can have a base of type 978 and a solid top of type 112. The renderer uses the upper rock even when the lower layer supplies the visible floor. Doorway frames leave the central transfer lanes open. The ROM grids, tile types and collision bytes remain intact.

| Check | Coverage |
|---|---|
| ROM comparison (`proof/src/flame-rom-test.cjs`) | 19 rooms, 38 layers, 19,896 collision cells, 275 actors, 38 tile entities and all transfers. |
| Drops (`proof/src/flame-drops-test.cjs`) | 31 arrows in ten rooms, each by walking, tapping nearby and tapping while standing on it. Checks dry landings, air pickup, blocked approaches, and the west block after a push and reload. Enemy updates are disabled to isolate movement. |
| Fences (`proof/src/flame-fence-test.cjs`) | All 565 occupied quarters across 285 fence tiles, the B1 fight trigger and interaction through the fence. |
| Route (`proof/src/flame-test.cjs`) and passages (`proof/src/flame-passages-test.cjs`) | The Cane launch above the rocks, moving platforms, Big Key, boss entry, and 47 crossings and reloads. |
| Wind (`proof/src/wind-test.cjs`) | All 11 dungeon and four mountain currents, mesh sharing, countdown, recharges, landing and recovery. |

The live comparison (`proof/src/test.html?dropReview=1&pair=1#road`) uses the same camera at five locations. Its left panel is a saved render (`proof/src/flame-drops-reference.png`) from the previous local build.
