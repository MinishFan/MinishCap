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

Run these checks from the workspace root.

| Command | Result |
| --- | --- |
| `node src/rounded-borders-test.cjs` | 31,848 water and light triangles had positive projected area. Checked 1,316 arc midpoint samples, an isolated curb, a straight seam and a three-way join. |
| `node src/woods-banks-test.cjs` | Checked 2,053 raised centres, the six blocked approach cells, the open path, bridge masks, passage and cleared rocks. |
| `node src/outdoor-borders-test.cjs` | Checked 22,767 tile states including 9,285 solid cells and 465 partial town curbs, plus ladders, decks, worksites and the hollow tree. |
