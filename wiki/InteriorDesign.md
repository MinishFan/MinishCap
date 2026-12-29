# Houses, shops and interiors

**[Version 34](Release.md#version-34--29-december-2026)** · Browse 125 paired views (`proof/src/interior-design-comparison.html`) · USA map check (`proof/src/indoor-design-rom.log`) · Room comparison (`proof/src/indoor-design-audit.log`) · Character placement (`proof/src/placement-interiors.log`) · Packaged Easy ×5 replay (`proof/src/verified-v34.log`)

Version 34 has new furnishings, floor finishes and lighting in **118 interiors**. Stockwell’s teal counter cloth separates the goods from his ledger. At the library the lamps frame the books and the green runner leads between the cases. At Melari’s Mines the side rooms now read as a workshop, a dining room and a seven-bed dormitory.

*Stockwell’s shop in version 33 and the local game* (`proof/src/interior-design-preview.png`) · Comparison (`proof/src/interior-design-comparison.html#14`)

## Before and after

Open the comparison viewer (`proof/src/interior-design-comparison.html`) and choose a room or press ← and →. Each pair uses a matching camera and player position. Version 33 appears first. The images stack on narrow screens. All 125 pairs were checked in Edge at widths of 1,234 and 492 CSS pixels.

| Route | Rooms | What to look for | Full sheet |
| --- | ---: | --- | --- |
| [Smith’s home and Hyrule Castle](HomeCastleDesign.md) | 10 | Lit stairs, forge, guest bed, column lamps and cool stone in the cellar | 13 pairs (`proof/src/home-castle-design.png`) |
| [Town shops and games](ShopDesign.md) | 9 | Sales counters, bakery, café, Simon’s chamber, figurine displays and both chest games | 10 pairs (`proof/src/shop-design.png`) |
| [Rem, Syrup and country homes](RanchShopDesign.md) | 8 | Rem asleep and awake, the workbench at Minish scale, the ranch, potion ingredients, the lake house and Percy’s desks | 9 pairs (`proof/src/ranch-shop-design.png`) |
| [Civic buildings and Happy Hearth Inn](TownHomeDesign.md) | 13 | Library, post office, school, guest rooms and the mayor’s residence | 13 pairs (`proof/src/town-home-design-public.png`) |
| [Town houses and lake cabin](TownHomeDesign.md) | 12 | Writing desks, oracle homes, Cucco feed, the cabin and an extra view of the library landing | 13 pairs (`proof/src/town-home-design-residential.png`) |
| [Minish homes and mine quarters](MinishHomeDesign.md) | 21 | Abbey, village, coloured rugs, Belari’s lab, fusion houses and Melari’s lodgings | 21 pairs (`proof/src/minish-home-design.png`) |
| [Alcoves, rafters and tower](RafterTowerDesign.md) | 17 | Bookshelf routes, ladders, drop edges, Dampé’s house and the four inhabited Wind Tribe floors | 18 pairs (`proof/src/rafter-tower-design.png`) |
| [Carpenter, swordsmen and forest homes](#workshop-dojos-and-hollow-trees) | 28 | Workbench, eight schools, four approaches, eleven tree interiors, three Minish rooms and a Scrub shop | 28 pairs (`proof/src/indoor-design.png`) |

This covers the furnished rooms in the current game, including alternate layouts reachable through the room loader. The [dungeons and caves](DungeonDesign.md) pass covers the main forge cavern, underground passages and Elemental Sanctuary. Castle gardens and the Wind Tribe roof are outdoors.

## Workshop, dojos and hollow trees

* **Carpenter’s House (`proof/src/interior-design-comparison.html#98`)** — A book, lamp and carved bird sit along the back of the workbench. The little door, ladder, tools and sword stay in view. At Smith’s workshop the old tool rack crossed 56 open pixels. It now fits the blocked part of the bench.
* **Blade Brothers (`proof/src/interior-design-comparison.html#99`)** — Banners frame the shields and pick up the training mats’ colours. The approaches have pools of light around their existing flames. Grimblade has only his two playable torches.
* **Carlov’s stairway (`proof/src/interior-design-comparison.html#111`)** — A carved bird above the steps reappears in the figurine rooms. Elsewhere lamps follow the individual log rings. Each of the five fusion stairways has a different rug with a gold diamond border. The centre stays clear for stairs or a Heart Piece.
* **Business Scrub and Minish homes (`proof/src/interior-design-comparison.html#122`)** — The Scrub’s stock rests on the back rocks, beyond the cuttable grass. Table lamps and small plants occupy the bare side of the three Minish tables. The mesh includes a tea service, so the bare boards are only 56% of its full height.

## Walkthrough references

The walkthroughs informed the choice of furnishings and how to light them. The supplied USA game data determines the rooms and interactions.

* [Puissance-Zelda’s opening route](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) and [Zelda Dungeon’s Tail Cave, sections 1.1–1.3](https://www.zeldadungeon.net/links-awakening-walkthrough/tail-cave/) show the bedroom, village, library and witch’s hut. The clear route from a bed to a speaker and the grouping of pots beside a fire informed the opening and Syrup’s hut.
* [La prairie Oukoukou](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) and [Key Cavern, sections 3.1 and 3.3](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) cover the village shop, trading stops and villa. The warm counter, paired wall lamps, writing table and clear approach to the clerk informed the town interiors.
* [Angler’s Tunnel, sections 4.1–4.3](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/) shows the Dream Shrine, Animal Village and the library. Those visits suggested lighting the raised bed, keeping plates and kitchenware by the table and giving books distinct bindings.
* The writer’s house in [Le Marais des Anémones](https://www.puissance-zelda.com/4-Links_Awakening/solution/108-Le_Marais_des_Anemones) and the return to a familiar house in [La Baie de Martha](https://www.puissance-zelda.com/4-Links_Awakening/solution/115-La_Baie_de_Martha) suggested small details that distinguish similar homes on repeat visits.

The illustrated Zelda Dungeon sections above were inspected directly. Some individual room reports also use indexed excerpts. IGN’s requested walkthrough was inaccessible and supplied no design evidence.

## Assets and checks

The shop exporter (`proof/src/shop-design-export.py`) reads seven supplied Link’s Awakening props from the shop and crane game. The lamp uses an LA stand and an Echoes of Wisdom brass fitting (`proof/src/temple_rom.py`). The [room lighting](../src/room-light.js) samples the actual fixtures and doorways when the room loads. The [tree and shop fittings](../src/wind-art.js) sit on existing timbers, tables or rocks. The capture script (`proof/src/indoor-design-review.cjs`) uses the version 33 game in `release/staging` or the unpacked folder named by `PICORI_RELEASE`.

| Check | Result |
| --- | --- |
| Direct USA cartridge comparison (`proof/src/indoor-design-rom.log`) | All 118 changed rooms matched across 202 stored layers and 45,153 layer cells. This checks origins, dimensions, tile grids, terrain types and collision bytes, including direct screen maps. |
| Runtime comparison to version 33 (`proof/src/indoor-design-audit.log`) | Across 539 room states, the source layers, exits, active grids and 1,006,936 sampled heights matched. In the 118 interiors, 106,188 movement probes and 199 actor and interaction records matched, including coordinates and visibility. |
| Standing character audit (`proof/src/placement-interiors.log`) | In 964 states the check covered 345 distinct placements and 1,049 posed actors. It found no central intersections with scenery or overlapping actor pairs. |
| Surface contact (`proof/src/indoor-fittings-test.cjs`) | Vertical rays checked 34 new ornaments against the actual triangle surfaces beneath them. The largest offset was 0.004 tile into a support. The test also covers banners and Grimblade’s lights. |
| 13 local test suites (`proof/src/indoor-design-tests.log`) | All passed. These include the USA dojo and fusion records, the Scrub shop, the original coordinates of 60 town NPCs in 38 rooms, 17 interactions and 460 poses in the town furniture test. |
| Automated Easy ×5 replay (`proof/src/verified-interiors-final.log`) | The final run (`proof/src/walkthrough-interiors-final.log`) progressed from the bedroom through all 161 chapters in order, visiting 370 rooms. Each segment continued from the preceding segment’s save. After the credits the clear save opened beside Link’s bed. The route and the first run (`proof/src/verified-interiors.log`) produced identical final save hashes. |

The cartridge comparison reads the supplied image directly. Position and movement comparisons use matching saved states in the two clients. The individual reports cover additional quest states and scripted interactions. These checks do not sample every frame of every animation or measure performance on physical phones.

## Repeating the checks

Run the following from the workspace root in PowerShell. Use the archived version 33 game (`proof/release/reference-v33/index.html`) as the reference for the comparison and capture scripts. The first run reads version 33, the next reads the working game and the final one checks the packaged game against that working copy. These commands refresh only the local comparison records.

```powershell
$env:PICORI_RELEASE = (Resolve-Path 'release/reference-v33').Path
node src/dungeon-design-audit.cjs --interiors
Remove-Item Env:PICORI_RELEASE
node src/dungeon-design-audit.cjs --interiors
node src/dungeon-design-audit.cjs --interiors --compare
node src/dungeon-design-rom-test.cjs --interiors
node src/indoor-fittings-test.cjs
$env:PICORI_RELEASE = (Resolve-Path 'release/staging').Path
node src/dungeon-design-audit.cjs --interiors --verify-release
Remove-Item Env:PICORI_RELEASE
```
