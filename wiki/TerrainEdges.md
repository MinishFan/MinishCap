# Terrain edges

[Development](Development.md) · [Outdoor borders](Maps.md#outdoor-borders) · [Shorelines](ShoreDesign.md#shorelines-across-the-game)

Look at the path below Smith’s stairs, the ledges around Lon Lon Ranch and the worn paving in Wind Ruins. Grass follows the outside of each path, including the inside of a turn. Where dirt meets stone, the surfaces blend into one another without a strip of grass between them.

The USA room data still determines where Link can walk, jump, fall and swim. A curved rim does not widen a landing or bridge a diagonal gap. Doorways, stair treads, movable blocks and puzzle markings keep their original alignment.

## How the edges are drawn

| Area | Treatment |
| --- | --- |
| Fields, woods, town and ruins | [Ground](../src/ground.js) samples dirt, earth, paving and stone together. The slope and its side share the same curved edge. A single high corner no longer paints a square of rock at the foot of a hill. |
| Mt. Crenel and caves | [Rock contours](../src/crenel-scenery.js) join ledges around exposed corners and inside bends. Chasms have a narrow lip and a darker wall below it. The [Lake Hylia Minish Cave](../src/fusion-tunnels.js) carries the floor texture and lighting right up to the drop. |
| Minish Village and underground passages | [Village paths and planting beds](../src/village-scenery.js) soften into the meadow. [Passage walls](../src/wind-art.js) leave a narrow band of loose soil at their base. |
| Royal Valley, Royal Crypt, Veil Falls and Cloud Tops | [Sky and valley scenery](../src/sky-art.js) connects the maze trail at exits, rounds exposed stone rims and fits cloud walls to their islands and shafts. |
| Dungeons and the Elemental Sanctuary | [Shared stone trim](../src/shrine-art.js) follows exposed pits and platforms in the Fortress of Winds, Temple of Droplets, Palace of Winds and Dark Hyrule Castle. Existing barrel supports and lava rims keep their own shapes. |
| Houses and Hyrule Castle | Floor rugs keep their full woven pattern. [Castle runners and courtyard paving](../src/sanctuary-art.js) carry their borders around corners. |

Keep foam on the water side of a shoreline. At a junction of hills, paths and water, use the shoreline contour first so the bank, reflections and foam still line up.

## North Hyrule Field

East of the drawbridge, raised grassy banks trace the trees by both pairs of Octoroks. Lighter turf marks the upper terrace and the exposed rock face shows the drop to the lower path. Two pairs of rocks flank the narrow Minish passage. West of the drawbridge, timber rails, river rocks and the bridge lever show where the path ends. The cracked stones replace their section of fence when they appear. Blasting them leaves a clear opening.

Compared eight views at 47° and checked the field before and after Ezlo’s story and on reload. The eastern checks covered 287 raised bank cells, 28 clipped corners and all 160 open pixel centres of the Minish passage. The western checks covered the bridge before and after extension, the Cane launch and the drop back down. All 41,952 eastern movement and height checks and 9,968 western collision checks passed. The local checks are `proof/src/north-east-collision.cjs --banks` and `proof/src/north-west-collision.cjs`.

## Verification

The comparison used [87bee7f](https://github.com/MinishFan/MinishCap/commit/87bee7f07854af10135605dd30a59e47b38b9a66) as the baseline. The automated scan covered 540 playable rooms. It found terrain changes in 251, including 226 with changes to vertex positions or how the faces connect. The unused Deepwood room `d19` received a cartridge check only. Ezlo’s memory scene received a geometry check only.

- Checked 483,747 cells across 1,023 USA layers in 541 room records.
- Compared 2,520,060 samples at tile centres and quarter-tile centres on both gameplay layers. Walking heights, passability, directional steps and water classification matched the baseline.
- All 242 water, reflection and foam batches in 87 rooms matched. No new collapsed triangles or invalid indices appeared.
- Across all rooms combined, terrain gained 11.2% more vertices and 11 draw batches. Painted paths use fewer curve segments than raised banks. Frame rate was not measured.

Matched views at the 47° gameplay angle included the ranch, both town layouts, mountain approaches, village, ice passages, cloud islands and all six dungeons. Movement checks included the Goron routes, the Lake Hylia tunnel in both directions, ice pit recovery, the Temple entry puzzle, the Royal Crypt and the Cloud Tops round trip. The local sky checks allow the boots to charge and each digging animation to finish before the next input.

The archived outdoor test assumed every sign belonged to a static batch, looked for masonry at a waterfall and Carlov’s roots, and sampled a solid root beside the South Hyrule Field entrance. The corrected local test checked the meshes and the USA masks at both tree openings. Both builds passed all 22,767 tile states, including 9,290 solid cells and 461 partial town masks.

Local comparisons and the room report stay under `proof/src/`. See `land-ruins-comparison.png`, `land-farm-comparison.png`, `land-spike-comparison.png` and `land-all-check/report.md`.
