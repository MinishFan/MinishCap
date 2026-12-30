# Woodland and field planting

Version 32 gives the fields around Smith’s workshop spring-green crowns, the ranch coral flowers and warmer leaves, and Minish Woods cooler blue-green clusters. Western Wood and Lake Hylia use fern-green patches. Neighbouring trees vary in height, so a grove has an uneven outline even where the trunks stand in rows.

## What informs the planting

* Puissance-Zelda’s [Enchanted Forest route](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) uses a hollow trunk and a mushroom as landmarks. The Minish Woods ford keeps its mushroom group, the shrinking stump has a clear silhouette, and tall blue flowers sit back from the edges of solid banks.
* Its [Ukuku Prairie route](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) depends on being able to pick out cuttable bushes and grass. The meadow flowers stay low, in the existing decorative plots. The larger leafy shapes still identify cuttable plants.
* The [marsh approach](https://www.puissance-zelda.com/4-Links_Awakening/solution/108-Le_Marais_des_Anemones) and the indexed Goponga Swamp section of [Zelda Dungeon’s Bottle Grotto chapter](https://www.zeldadungeon.net/links-awakening-walkthrough/bottle-grotto/) distinguish plants that affect progress from background growth. Castor Wilds keeps the high walkways, wet ground and interactive vegetation separate from the flower patches.

## Placement and verification

[Nature rendering](../src/nature.js) reuses the supplied `Tree2`, `RiverTree`, `FieldFlower1`, `FieldFlower3`, `LivelyFlowersFl17_01` and `LivelyFlowersFl17_03` models. Five shared leaf tints keep bark, albedo, normal and surface maps intact. Tile coordinates determine patch boundaries and angles. Reloads reproduce the same plants without consuming gameplay randomness.

### Fewer ground flowers

The fields, woodland banks, [path edges](../src/borders.js) and [Fortress of Winds roof](../src/fort-art.js) show fewer decorative flowers. A separate seed selects which existing plots to keep, so the remaining flowers retain their positions, sizes and colours. Tall blue flowers on the banks no longer have a second cluster at their feet. Town planters, puzzle markers and [cuttable swamp plants](Boots.md#clearing-leaves-with-the-boots) keep their original placements.

Across 23 layouts, the ground flower count fell from 538 groups to 260. South Hyrule Field went from 137 to 52, Minish Woods from 103 to 54 and Lon Lon Ranch from 34 to 12. Both town layouts stayed unchanged. The local check (`node proof/src/flower-density-test.cjs --base=13000a6`) compared 74,412 cells across both map layers, walking heights and 1,794 cuttable tiles. The surviving flowers stayed in place on reload. Six matching views are in `proof/src/flower-density-comparison.png`.

### Earlier planting checks

The six matched Edge views (`proof/src/nature-design-comparison.png`) hold version 31’s lighting, camera and game state constant and change only the nature renderer. To reproduce the comparisons, extract the version 31 archive (`proof/release/The-Minish-Road-v31.zip`) and set `PICORI_RELEASE` to the directory containing its `nature.js`. Run `node src/nature-design-review.cjs` to recreate the views.

`node src/nature-design-test.cjs` compared both renderers in 13 outdoor layouts and checked both town layouts as unchanged controls. The room results (`proof/src/nature-design-test.log`) cover trunk positions and widths, flower plot centres, cuttable instance matrices, ground codes, terrain types and stable reloads. Every new tall flower was on a solid bank.

Across the 13 outdoor layouts the total packed scenery changed from 2,268 to 2,233 batches and from 5,709,165 to 5,748,061 triangles. Minish Woods had the largest batch increase, from 447 to 488, and about 4,300 fewer triangles. These are whole-room geometry counts before visibility culling. Device frame rates were not measured.

The existing regression checks (`proof/src/nature-design-checks.log`) passed for woodland banks, 22,767 outdoor tile states, ranch actors and grass, and the 47° camera with daylight surface maps. Both comparison scripts use `release/staging` by default.
