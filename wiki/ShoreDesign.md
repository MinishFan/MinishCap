# Reading the shoreline

Follow the pale turquoise strip around the Lake Hylia cabin to stay in shallow water. The blue channel beside it needs the Flippers. In Castor Wilds, the olive surface identifies sinking ground. Bridges, ice, rocks and occupied lily pads still use their own movement rules.

Compare six matching shoreline views, version 31 on the left and version 32 on the right (`proof/src/shore-design-comparison.png`)

## Walkthrough observations

The Flippers change which routes can be crossed in [L’Abîme du Poisson](https://www.puissance-zelda.com/4-Links_Awakening/solution/114-LAbime_du_Poisson) and [Angler’s Tunnel](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/). That distinction informed the contrast between wading lanes and deep channels. The directions in [La Baie de Martha](https://www.puissance-zelda.com/4-Links_Awakening/solution/115-La_Baie_de_Martha) use shore steps and a pocket of rocks as landmarks. A thin broken reflection follows the banks to make those shapes easier to read. The separate marsh route in [Le Marais des Anémones](https://www.puissance-zelda.com/4-Links_Awakening/solution/108-Le_Marais_des_Anemones) prompted the quieter surface in Castor Wilds.

## Drawing the surface

[Outdoor terrain](../src/ground.js) reuses the Field textures `MI_f_grass_b_01c_alb` and `MI_f_caustic_b_01_alb` exported by `proof/src/ground.py`. Two samples of the same light pattern drift in opposite directions. A single weight on each light vertex makes the glints follow the existing curved shore. The two water meshes keep the same triangles and use one extra texture sample per lit water fragment.

At a shallow and deep boundary, the adjoining tiles share a colour at the edge. Centres keep their original depth classification, even in a one-tile lane. This applies to the shared outdoor renderer's wading types 56 and 58. Castor type 62 gets a muted reflection. The ravines in Minish Woods and Eastern Hills remain unlit by this effect. Independent indoor and dungeon surfaces keep their existing materials.

## Minish Woods ford

The northeast ford is walkable before Link gets the Flippers. Two tiles at **(54, 12) and (55, 12)** used to look like a raised rectangle with a dark line along its south edge. These are room tile coordinates. Their centres are (872, 200) and (888, 200) in USA pixels.

The USA map places two type 56 tiles between type 58 shallows to the north and south. Both types are shallow. [The terrain renderer](../src/ground.js) and [swimming effects](../src/flippers.js) now share the surrounding water level here. The reflections, Minish swimming pose and ripples follow the same surface. Separate ponds retain their original levels.

The [shoreline checks](RoundedBorders.md#local-checks) cover both ROM layers and crossings in both directions. The local comparison in `proof/src/shore-comparison.png` shows the same camera view and water animation frame before and after the change.

## Verification

| Check | Result |
| --- | --- |
| Same-view Edge captures (`proof/src/shore-design-review.cjs`) | Six paired views cover North Hyrule Field, Western Wood, two parts of Lake Hylia, Castor Wilds and Minish Woods. The camera, elapsed water time and room state match in each pair. |
| Geometry comparison (`proof/src/shore-design-test.cjs`) | All six restored fixtures matched the version 31 tile types, movement masks, tile-centre heights and indexed water geometry. Checked finite bank weights, intermediate bends, both scrolling axes and one mesh for each surface. |
| Outdoor water sweep (`proof/src/outdoor-water-test.cjs`) with `--quick` | 83,712 quarter-tile samples across 40 fixtures passed, including wading, falls, swimming and crossings at both heights. |
| Water recovery (`proof/src/water-guard-test.cjs`) | Walking, rolling, dashing, taps, quarter-heart loss and recovery passed at 1×, 2× and 5×. Save restoration and the dry bridge also passed. |

CPU test log (`proof/src/shore-design-tests.log`) · Edge capture log (`proof/src/shore-design-review.log`)

To reproduce the comparisons, extract the version 31 archive (`proof/release/The-Minish-Road-v31.zip`) and set `PICORI_RELEASE` to the directory containing its `index.html`. The comparisons restore existing saves independently. The renders sample six viewpoints. The sweep samples tile quarters and the checks do not measure performance on physical phones.
