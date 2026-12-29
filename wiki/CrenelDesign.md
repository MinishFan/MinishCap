# Reading the paths on Mt. Crenel

[Mountain route](MountCrenel.md) · [Terrain and Minish lanes](CrenelScenery.md) · [Entrance placement](Entrances.md)

Follow the pale sand between the darker red shelves. A narrow bright rim and a shaded band below it show where the ground rises. The sand brightens at openings, including small passages. Ivy and small rocks sit on solid upper shelves. The staggered rows of lighter stones still mark the climbing wall.

## What informed the changes

The terrace and cave sequence in [Puissance-Zelda’s mountain ascent, section 3](https://www.puissance-zelda.com/4-Links_Awakening/solution/119-La_Montagne_Tartare) and the winding paths of [the return trip](https://www.puissance-zelda.com/4-Links_Awakening/solution/121-La_Montagne_Tartare_suite) make changes of level especially important. [Zelda Dungeon’s Eagle’s Tower approach, section 7.2](https://www.zeldadungeon.net/links-awakening-walkthrough/eagles-tower/) provided a visual reference for the pale lip, darker rock faces and vegetation.

The [scenery code](../src/crenel-scenery.js) uses the supplied LA sand and cliff textures, `ShrineIvy` and `Lively_rock_03`. Each sand corner takes shade from the surrounding solid shelves, reduced at the existing entrance cuts. The added props sit on type 428 tiles with a full collision mask outside reserved approaches. The [base](../src/road-art.js) and [upper rooms](../src/ascent-art.js) pass their existing shelf masks into the material calculation. The game still uses the original USA mountain routes, climbing holds, puzzle positions and maps.

## Version 32 checks

Matched Edge renders (`proof/src/crenel-design-comparison.png`) show version 31 on the left and version 32 on the right. The render script (`proof/src/crenel-design-review.cjs`) uses five fixed camera positions at the gameplay angle. These cover the cave approach, ridge crossing, climbing wall, summit boulders and the ledge above Melari’s Mines. To reproduce the comparisons, extract the version 31 archive (`proof/release/The-Minish-Road-v31.zip`) and set `PICORI_RELEASE` to the directory containing its `index.html`.

- The version comparison (`proof/src/crenel-design-test.cjs`) checked 6,615 cells and 26,460 quarter-tile height samples across the five outdoor rooms. The active collision codes, tile types, door positions, climbing hold transforms and mountain surface vertices and indices matched version 31. The transformed bounds of all 180 ivy and 210 stone accents stayed inside fully blocked tiles. See the comparison log (`proof/src/crenel-design-validation.log`).
- The terrain and passage checks (`proof/src/crenel-design-checks.log`) covered all 2,060 blocked Minish quarters, paired wall seams, the three vine states and entry into Melari’s Mines by keyboard and tap. The wider entrance check passed 47 visible entrances, 13 bomb openings and restores, two stairwells and one exposed crack.

These are targeted art and route checks using restored positions. They cover five outdoor views and selected crossings.
