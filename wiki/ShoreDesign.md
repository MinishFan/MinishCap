# Reading the shoreline

Follow the pale turquoise strip around the Lake Hylia cabin to stay in shallow water. The blue channel beside it needs the Flippers. In Castor Wilds, the olive surface identifies sinking ground. Bridges, ice, rocks and occupied lily pads still use their own movement rules.

Compare six matching shoreline views, version 31 on the left and version 32 on the right (`proof/src/shore-design-comparison.png`)

## Walkthrough observations

The Flippers change which routes can be crossed in [L’Abîme du Poisson](https://www.puissance-zelda.com/4-Links_Awakening/solution/114-LAbime_du_Poisson) and [Angler’s Tunnel](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/). That distinction informed the contrast between wading lanes and deep channels. The directions in [La Baie de Martha](https://www.puissance-zelda.com/4-Links_Awakening/solution/115-La_Baie_de_Martha) use shore steps and a pocket of rocks as landmarks. A thin broken reflection follows the banks to make those shapes easier to read. The separate marsh route in [Le Marais des Anémones](https://www.puissance-zelda.com/4-Links_Awakening/solution/108-Le_Marais_des_Anemones) prompted the quieter surface in Castor Wilds.

## Drawing the surface

[Outdoor terrain](../src/ground.js) reuses the Field textures `MI_f_grass_b_01c_alb` and `MI_f_caustic_b_01_alb` exported by `proof/src/ground.py`. Two samples of the same light pattern drift in opposite directions. The weight at each reflection vertex describes how close it is to land. The foam uses that weight, the waterfall clock and the supplied Field foam texture. Its pattern continues around bends and pauses with the game.

At a shallow and deep boundary, the adjoining tiles share a colour at the edge. Centres keep their original depth classification, even in a one-tile lane. This applies to the shared outdoor renderer's wading types 56 and 58. Castor type 62 gets a muted reflection. The ravines in Minish Woods and Eastern Hills remain unlit by this effect.

## Veil Falls and pool edges

At [Veil Falls](VeilFalls.md), look at the bank below the long cascade and the little inlet outside the digging cave. The turquoise water marks the shallows. Foam follows the land, so a change from turquoise to blue stays clear. The pool continues through the gap between the streams after fusion 19.

[Veil Falls terrain](../src/sky-art.js) uses [Mt. Crenel’s rounded sandstone edges](../src/crenel-scenery.js) at the height of each pool. The sand, submerged rock face and thin strip of foam follow the same curve. Caves and dungeons use the same contour with local stone, marble or earth. The walls, swimming depths, transfers and collision masks stay in their original positions.

The shared pool renderer blends neighbouring bed colours only where the depth tint changes. The centre of each tile keeps its own colour. A pool on another floor has its own shoreline.

The local check in `proof/src/shore-bank-regression.cjs` matched all 633,540 movement, height and water samples against `ad18572`. Its `geometry` pass checked 55 terrain meshes in 21 fixtures. The 47° browser comparisons in `proof/src/surf-review.cjs` covered the Veil Falls basin, waterfall entrances, the Minish Woods ford, Hyrule Town, North Hyrule Field and the Temple of Droplets. Compare `proof/src/surf-bank-comparison.png` and `proof/src/surf-towncave-comparison.png`.

## Shorelines across the game

The thin line of foam marks contact with land. A change in water colour marks a change in depth. In particular, Link can wade across a turquoise shelf and reach the blue channel without crossing a strip of foam. At the 47° camera angle the near bank hides part of the water, so the wave breaks a little farther from that bank. Room lighting can tint the water without changing the shape of the wave.

| Area | What to look for |
|---|---|
| Fields, woods, Lake Hylia and Castor Wilds | Rounded bends leave the narrow fords visible. Diagonal corners no longer fill with a solid patch of foam. The sinking marsh keeps its muted reflection. Dry ravines have no foam. |
| [Deepwood Shrine](../src/shrine-art.js) and [Temple of Droplets](../src/temple-art.js) | The shallow shelves and swim lanes meet at one waterline on each floor. The waterfall channels, lily pads, ice and upper crossings retain their own surfaces. |
| [Mt. Crenel](../src/ascent-art.js), Great Fairy pools and the rain passage | The mineral spring continues under the partially submerged rocks. The wash follows both rocky banks of the rain passage and leaves its ends open. |
| Royal Valley, Royal Crypt, caves, dojos and the Lake Hylia cabin | The rim follows each pool, including long strips of water drawn together. There is no seam between adjacent strips. |
| [Hyrule Town and Castle Garden](../src/architecture.js) | The original fountain mesh carries moving water under the lilies. Foam follows the circular Town Well and stops at both ladders. |
| Minish Village, Barrel House and beanstalks | The Barrel House pools follow the sloping timber walls. A narrower wash follows the distant river in all five beanstalk views. |

### Changes after Kinstone fusions

| Fusion | Location | Water state |
|---|---|---|
| 34 and 52 | Trilby Highlands and Lake Hylia | The six tiles in front of each digging cave show water until the landing rises. Foam then follows the edge of the landing. |
| 30, 63 and 88 | Lon Lon Ranch, Trilby Highlands and South Hyrule Field | Draining each pond clears the water, reflections and foam from the new staircase. |
| 24 and 53 | Castle Garden | Each fountain clears independently when its stairs open. |

### Coverage and verification

The audit compared 79 water records with the supplied USA cartridge across 154 layers and 133,316 layer cells. All 78 playable rooms had shoreline geometry and no missing water at reachable sample points. The remaining record is [Deepwood Shrine room `d19`](Deepwood.md#room-d19-in-the-usa-rom). Its 12 water tiles match the cartridge. No original route reaches the room, so the shoreline review covers its data only.

Across the water rooms, 13 alternate states and the additional scenery found in the other 462 room records, 1,942,060 gameplay samples matched `c34034a`. The checks covered tile centres and quarter points on both floors, with and without Flippers. They compared walkability, water depth, swimming and ground height independently of the visible banks.

The movement tests covered 32 held-input and tap approaches, including 16 falls and recoveries. The waterfall tests covered 17 connected surfaces, 12 routes and 24 reloads. Paired 47° browser views included all nine wet Deepwood rooms, the Temple crossing, the mountain pools, the Town Well and both states of the three drained ponds. The local room table is in `proof/src/shore-all-c34034a/report.md`. The comparison captures stay under `proof/src/`.

## Waterfalls

The [five hidden entrances](Entrances.md#waterfall-entrances) appear as a single flow before their Kinstone matches. Once a passage opens, two smaller streams fall beside the stone arch. A recessed floor and a break in the foam leave the swimming lane visible at the 47° camera angle.

The [waterfall renderer](../src/waterfalls.js) groups 215 type 60 cells into 17 connected surfaces across 15 maps, counting both visits to North Hyrule Field. It reads the original lower layer because a fusion can replace the last tile of a fall. It uses the active fusion and exit records to place the opening. The upper tiles in Deepwood Shrine and the Temple of Droplets share the same water surface as the lower tiles.

The top face of LA’s `ObjAnglersWaterfall` follows the channel from crest to pool. The [Field wave, foam and normal maps](../src/waterfall-data.js) move down the slope. The foot spreads into ripples, with small arcs of spray from the same quartz mesh used for rain. The town canal feeds the falls from the raised terrace. The long Veil Falls cascade follows the cliff grade, while the dungeon currents follow the water level beneath Link and the lily pad.

### Waterfall checks

These are targeted checks against the supplied USA image and the playable build at `a06abb6`. The scripts and comparison images live under `proof/src/`.

| Local check | What it covers |
|---|---|
| `waterfalls-travel.cjs` | Both USA layers, 38,560 cells and 12 directed transfers. Keyboard and tap at ×5 covered the five gated caves and the Veil Falls approach in both directions, with 24 reloads. |
| `waterfalls-terrain.cjs` | 7,648 quarter-tile checks around the 17 falls and their banks. Walking heights, depth and movement matched the previous build. The largest surface has 1,840 triangles. |
| `waterfalls-arches.cjs`, `waterfalls-dojos.cjs` | Camera visibility with all five entrances sealed and open, plus all three Blade Brother upgrades |
| `waterfalls-review.cjs --motion` | 24 paired views at 47°. The motion check advances just the waterfall for 13 frames. Compare the gate states in `waterfalls-entrances.png` and the old and new artwork in `waterfalls-open-sheet-after.png`. |
| `waterfalls-extended.cjs dojo`, `waterfalls-extended.cjs arches` | Both older suites passed with updated test setups. The Grimblade route follows the lane at x = 104 around the lamps. The open eastern Trilby entrance requires fusion 34. The original assertions are unchanged. |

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
