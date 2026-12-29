# Mt. Crenel terrain

[Mountain route](MountCrenel.md) · [Cave and Minish entrances](Entrances.md) · [Other outdoor borders](RoundedBorders.md) · [Gust Jar crossings](Mushrooms.md)

The mountain has a continuous sandstone rim. A pale rolled lip catches the light above darker bands. The low ridges use small groups of the supplied rocks, and the climbing wall has staggered handholds. The sandy paths stay clear. Pale ash still responds to the Gust Jar, loose stones can be lifted, and cracks mark bombable walls.

## Minish route to Melari

After collecting the Fire Element, head east along the clear sand below the Wind Crest while small. From **(177, 309)** on the Cave of Flames approach, press **Right** or tap the lower tunnel at **(192, 312)**. Link enters Melari’s Mines at **(128, 296)**. The low gravel edges to his north and west show where the path narrows. Grown Link can step over them.

The base, ridge, cliffs, summit and Cave of Flames approach use USA collision codes 81–95 for these obstacles. Each 8 × 8 pixel quarter of a tile gets a raised edge only where the Minish mask blocks passage. The ridges use the local sand and cliff textures with uniformly scaled LA `Lively_rock_03` pebbles. The walking heights and transfer coordinates are unchanged.

Compare the same position in the last row (`proof/src/flame-arena.png`) · Local comparison (`proof/src/test.html?arena=1&pair=1#road`)

## Comparisons

The left panels show static USA tiles. The right panels show the playable terrain, including actors and current game state.

| Area | Render | Local comparison |
|---|---|---|
| Mineral terrace, first stairwell, western passage and vine | Mountain base (`proof/src/crenel-terraces.png`) | Open (`proof/src/test.html?sheet=8#road`) |
| Western bends, spring shore, summit stairwell and cave approach | Close views (`proof/src/crenel-ledges.png`) | Open (`proof/src/test.html?sheet=0&ledges=1#road`) |
| Portal, mushroom cave, ridge and climbing wall | Climb (`proof/src/crenel-climb.png`) | Open (`proof/src/test.html?sheet=0&ascent=1#road`) |

The previous mountain base (`proof/src/borders-crenel.png`) uses the same camera positions as the first sheet.

## Source and verification

[crenel-scenery.js](../src/crenel-scenery.js) follows the solid cells selected by the mountain room builders. Exposed bends use six segments per quarter circle. Inside bends use four. Each contour has a rounded foot and a bevel below its upper surface. The two sides of each material join share lighting normals. The pool uses the same outline for its shore, underwater bank and foam. Doorway samples follow the exit cuts. A separate narrow channel leads through the three tiles at the bean cave.

The original walking heights in [road-art.js](../src/road-art.js) and [ascent-art.js](../src/ascent-art.js) still drive character movement. Both timber stairwells occupy the type 413 recess. The camera, NPC coordinates, collision masks, ladders, vine changes and destination triggers retain their existing room data.

`proof/src/crenel_scenery.py` reads the supplied LA region_common directory. It exports Field.bntx sand_a_01 and the native Lively_rock_01, 02 and 03 meshes with 442, 331 and 270 triangles respectively. The cliff reuses wall_y_01. [crenel-scenery-data.js](../src/crenel-scenery-data.js) contains the browser assets. The three rock types use uniform scale. Their placement follows continuous runs of low ridge tiles or the handhold grid.

- Scenery checks (`proof/src/crenel-scenery-test.cjs`) inspect all five mountain exteriors. They verify the rounded faces, paired wall seams, finite positions and normals, native scale ratios and clear approaches after instancing. All 2,060 blocked quarters match the Minish mask, including 451 on the Cave of Flames approach.
- Mine passage checks (`proof/src/mine-passage-test.cjs`) exercise both keyboard and pointer input from (177, 309), then check the arrival and idle position. The mountain route audit (`proof/src/mountain-passages-test.cjs`) covers 96 crossings and 96 arrival reloads.
- Base checks (`proof/src/crenel-borders-test.cjs`) compare all 1,890 cells with the original layers in three vine states, including 105 removable ash piles and the dry shelf.
- Entrance checks (`proof/src/entrances-test.cjs`) test visibility from the gameplay camera, the two recessed stairwells and the open state after bombing and reloading.
