# Rounded outdoor borders

The USA room tiles still determine where water, earth banks and walls meet. At a bend, the old terrain displaced individual corners and left small points along the shore. The renderer now rounds the bend between the same straight runs. Walking heights, collision layers, tile changes and entry coordinates stay unchanged.

## Terrain and masonry

- [ground.js](../src/ground.js) checks the four tiles meeting at a corner. One or three wet tiles form an outer or inner bend with a radius of 0.47 tiles. Exposed soil banks use a radius of 0.43 tiles. Eight segments describe each quarter circle. The largest shoreline offset on either axis is 0.138 tiles, about 2.2 USA pixels. The straight edges meet at the existing half-tile marks.
- Water, reflected light, vertical edges and the adjoining dry ground share the same curved samples. The forest bank shoulders blend into the flat approach at either end. The mesh leaves tile centres in place.
- [borders.js](../src/borders.js) rounds the exposed ends of low curbs and taller masonry walls. Each course follows a concentric four-segment bend with a base radius of 0.174 or 0.189 tiles. Straight seams continue through adjacent half tiles. At an inside corner the three filled quadrants share one inset point to close the join.
- The materials still come from the supplied LA `Field` and `MarinTarinHouse_01A` textures selected in `proof/src/ground.py`. No additional assets are required.

## Visual comparisons

Each sheet pairs the USA map reference on the left with the same location in Three.js on the right. The links in the last column open the existing local comparison views.

| Area | Inspect | Render |
| --- | --- | --- |
| Minish Woods (`proof/src/rounded-woods.png`) | Southwest bridge approach, forest edges and paths | Sheet 3 (`proof/src/test.html?sheet=3#road`) |
| Eastern Hills (`proof/src/rounded-hills.png`) | Bank ends around the ladders and southern ravine | Sheet 4 (`proof/src/test.html?sheet=4#road`) |
| South Hyrule Field (`proof/src/rounded-field.png`) | Upper terrace, home stairs, northern wall and hollow tree | Sheet 5 (`proof/src/test.html?sheet=5#road`) |
| Hyrule Town (`proof/src/rounded-town.png`) | Masonry joins and curb ends in both layouts | Sheet 6 (`proof/src/test.html?sheet=6#road`) |
| Trilby Highlands (`proof/src/rounded-trilby.png`) | Bridge approach and river bends | Sheet 7 (`proof/src/test.html?sheet=7#road`) |

## Local checks

Run these checks from the workspace root with the local tools in `proof/`. In PowerShell, set `$env:PICORI_RELEASE = (Resolve-Path src).Path` to test the playable client.

At the [Minish Woods ford](ShoreDesign.md#minish-woods-ford), the previous test flagged a vertical face at (54, 12) because it projected to a line from above. The updated test requires a continuous water surface and reflected light across both ford tiles. Elsewhere, it checks that genuine vertical steps have positive 3D area, paired triangles and edges that meet both water levels.

| Command | Result |
| --- | --- |
| `node proof/src/woods-shore-collision.cjs` | Both 63 × 63 layers matched the USA ROM for tile IDs, types and collisions. All 40 player masks and both size lookups matched. Compared with `b71841f`, 50,176 movement and ground-height samples and eight tap routes were unchanged. Only the two ford tiles changed water level. |
| `node proof/src/woods-shore-crossing.cjs` | Crossed in both directions at ×1 and ×5, at both sizes, with and without Flippers. Checked the swimming pose and ripple heights for Minish Link. |
| `node proof/src/shore-review.cjs` | Rendered the ford and a close-up before and after the fix in `proof/src/shore-comparison.png`. The dark line is gone. |
| `node proof/src/rounded-borders-test.cjs` | Across nine rooms, 31,888 water and light triangles faced up and 300 vertical triangles joined their surfaces. Checked 1,314 arc midpoint samples, an isolated curb, a straight seam and a three-way join. |
| `node proof/src/woods-banks-test.cjs` | Checked 2,049 raised centres, the six blocked approach cells, the open path, bridge masks, passage and cleared rocks. |
| `node proof/src/outdoor-borders-test.cjs` | Checked 22,767 tile states including 9,290 solid cells and 461 partial town curbs, plus ladders, decks, worksites and the hollow tree. |
| `node proof/src/outdoor-water-test.cjs` | All 5,357,568 pixel samples across 40 scenarios passed, including wading, swimming, deep-water falls and bridge crossings. |
| `node proof/src/water-guard-test.cjs` | Checked walking, rolling, dashing, tap movement, quarter-heart loss and recovery at ×1, ×2 and ×5. |
