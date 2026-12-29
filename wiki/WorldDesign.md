# Finding your way through the overworld

Version 32 uses shop signs, changes in light, water colour and cliff edges to help players recognise a route on a return visit. The supplied USA maps still determine where Link can walk, swim, climb and change rooms. The game uses the project's LA assets. The guides supplied visual references and route examples.

**Eight paired views (`proof/src/world-design.png`)** · [Hyrule Town](TownDesign.md) · [Trees and flowers](NatureDesign.md) · [Water](ShoreDesign.md) · [Mt. Crenel](CrenelDesign.md)

## What changed

| Where to look | What to look for |
| --- | --- |
| South Hyrule Field and Lon Lon Ranch | Pale, worn dirt in the middle of the road gives way to scattered gravel and grass around the bends. The pasture catches warmer light. |
| Hyrule Town | An open book marks the library, a sealed letter marks the post office, and bells tie the school wings together. Rem’s boot appears above the eaves after the reunion. Shop signs (`proof/src/town-design-1.png`) and civic buildings (`proof/src/town-design-2.png`) show both layouts. |
| Minish Woods | Cool light, blue flowers, gaps between the tree crowns and a little distant haze separate the shaded forest from the bright field. Haze stays outside the focused play area. Compare the planting (`proof/src/nature-design-comparison.png`). |
| Lake Hylia and Castor Wilds | A pale turquoise bed marks shallows. Deeper channels are blue, with moving glints near the bank. Sinking ground has a quieter olive surface. Compare the shores (`proof/src/shore-design-comparison.png`). |
| Mt. Crenel | Lighter sand, a bright lip above shadowed rock, and small patches of ivy help separate the walking lane from the higher shelf. Compare five locations (`proof/src/crenel-design-comparison.png`). |
| Trilby Highlands | A duplicate stair model covered the lowest tread of the digging cave. The recessed staircase (`proof/src/trilby-well-comparison.png`) is now visible all the way down. The transfer still sits at (136,148), just south of the steps. Stair measurements (`proof/src/nature-design-well.log`) and round trip (`proof/src/nature-design-stairs.log`). |

## Walkthrough review

The review followed outdoor subsections across all nine Zelda Dungeon chapters and selected Puissance-Zelda routes. Access to the [IGN walkthrough](https://www.ign.com/wikis/the-legend-of-zelda-links-awakening-switch/The_Legend_of_Zelda:_Link%27s_Awakening_Walkthrough) was blocked, so no findings are attributed to IGN.

| Design question | Sections reviewed and what they suggested |
| --- | --- |
| Can players name a landmark when giving directions? | [Puissance-Zelda’s opening route](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) uses the library exterior. [Tail Cave, sections 1.1 and 1.2](https://www.zeldadungeon.net/links-awakening-walkthrough/tail-cave/) moves from village lanes into a cooler forest. The return to familiar places in [The Awakening](https://www.zeldadungeon.net/links-awakening-walkthrough/the-awakening/) made a good case for signs that remain visible throughout the story. |
| Which vegetation matters? | The approach to [Bottle Grotto](https://www.zeldadungeon.net/links-awakening-walkthrough/bottle-grotto/) and [the marsh](https://www.puissance-zelda.com/4-Links_Awakening/solution/108-Le_Marais_des_Anemones) use flowers as obstacles. Decorative plots in the fields stay low, with larger flowers on solid banks. |
| How can a junction or a closed route be memorable? | [Key Cavern](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/), [Ukuku Prairie](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) and the cave detour in [Face Shrine](https://www.zeldadungeon.net/links-awakening-walkthrough/face-shrine/) informed the contrast between worn paths, banks and cave mouths. |
| Where can the player cross? | The changing terrain in [Angler’s Tunnel](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/), the swimming route in [Catfish’s Maw](https://www.zeldadungeon.net/links-awakening-walkthrough/catfishs-maw/) and the shore approach in [Martha’s Bay](https://www.puissance-zelda.com/4-Links_Awakening/solution/115-La_Baie_de_Martha) informed the difference between fords and deep water. |
| Which shelf leads to the next entrance? | [Eagle’s Tower, section 7.2](https://www.zeldadungeon.net/links-awakening-walkthrough/eagles-tower/), [Turtle Rock’s western approach](https://www.zeldadungeon.net/links-awakening-walkthrough/turtle-rock/) and [the mountain return](https://www.puissance-zelda.com/4-Links_Awakening/solution/121-La_Montagne_Tartare_suite) show why a clear upper rim, a shaded face and an unobstructed cave opening matter together. |

## Rendering and checks

[Ground rendering](../src/ground.js) measures the dirt mask one tile to either side of each trail vertex. The original ground mesh carries the result. The material blends the supplied Field gravel texture `MI_f_grass_b_01a_alb` into the native dirt and grass fringe. [Lighting](../src/daylight.js) selects the region on outdoor transitions, retains the lower-left shadows and 47° camera, and clears outdoor effects indoors.

* The layout comparison (`proof/src/world-design-test.cjs`) matched 15 layouts (`proof/src/world-design-layouts.log`) against version 31. It checked 30,048 tile records, 120,192 quarter-tile walking heights, active collision masks, ground vertices, indices and trail coverage. The mountain comparison (`proof/src/crenel-design-validation.log`) checked another 6,615 cells in five rooms.
* The regression log (`proof/src/world-design-tests.log`) includes five lighting profiles, portrait resizing, stairs, water, woodland and town routes, contact with residents and animals, and Easy guidance at ×5. The full water sweep sampled 5,357,568 positions across 40 fixtures. The patrol test (`proof/src/resident-contact-test.cjs`) restores the random state at each version 31 patrol start so changes in Three.js object allocation cannot change the route under test.
* The placement scan (`proof/src/placement-world.log`) checked 964 states across 539 rooms and 1,049 posed actors. It found no central intersections or overlapping actor pairs.
* The Edge review (`proof/src/world-design-review.cjs`) renders both clients from the same saved states and camera positions with the daylight pass enabled. To reproduce the comparisons, extract the version 31 archive (`proof/release/The-Minish-Road-v31.zip`) and set `PICORI_RELEASE` to the directory containing its `index.html`. Both scripts otherwise read `release/staging`. Run `node src/world-design-review.cjs` to recreate the sheet.

The images use restored scenes. The separate packaged campaign replay (`proof/src/verified-v32.log`) reached the ending from New Game in Easy mode at ×5, through 161 chapters and 370 rooms. The [release checks](Release.md#version-32--29-december-2026) include a second comparison of all eight views from the packaged build. Physical phone frame rates remain untested.

*Version 31 on the left and version 32 on the right, with matching camera and actors* (`proof/src/world-design.png`)
