# Houses, shops and interiors

**[Version 34](Release.md#version-34--29-december-2026)** · Browse 125 paired views (`proof/src/interior-design-comparison.html`) · USA map check (`proof/src/indoor-design-rom.log`) · Room comparison (`proof/src/indoor-design-audit.log`) · Character placement (`proof/src/placement-interiors.log`) · Packaged Easy ×5 replay (`proof/src/verified-v34.log`)

Version 34 has new furnishings, floor finishes and lighting in **118 interiors**. Stockwell’s teal counter cloth separates the goods from his ledger. At the library the lamps frame the books and the green runner leads between the cases. At Melari’s Mines the side rooms now read as a workshop, a dining room and a seven-bed dormitory.

*Stockwell’s shop in version 33 and the local game* (`proof/src/interior-design-preview.png`) · Comparison (`proof/src/interior-design-comparison.html#14`)

## Boundaries and elevation

Look for a shaded foot where furniture meets the floor and a light strip along the edge of a raised walk. Gaps in the trim mark ladders, small passages and other ways through. In the library, the books and the climbing routes change together as Link returns the overdue books.

| Area | What to look for |
| --- | --- |
| [Town shops and homes](../src/town-art.js) | The ends of counters, school desk legs, Simon’s bed rails and Julietta’s table follow the blocked parts of each tile. Low rails flank the school and inn stairwells without extending into the approach. |
| [Library](../src/town-people.js), alcoves and rafters | The artwork and the ladder script select the same book records. A short ladder leaves a spine visible above it. The gold shelf trim breaks at ladder openings. Both halves of the bottom landing lead back to the library. |
| [Rem, Syrup and Lon Lon Ranch](../src/wild-art.js) | Follow the rim of the workbench to the ladder. Look for the feet of the shoe displays, the diagonal corners of Syrup’s counter and the half-width rail at the cow pen. |
| [Country homes](../src/fuser-rooms.js) and [hollow trees](../src/road-art.js) | Cabinet bases and log ends mark the blocked floor. In the [Minish Woods tree](../src/boots-branches.js), the first tread ends before the open approach. The two side posts continue to the edge of their blocked quarters. |
| [Minish Village](../src/village-scenery.js), [fusion homes](../src/fuser-minish.js) and [the mines](../src/ascent-art.js) | Timber and stone follow the curved walls, alcoves and dormitory corners. Belari’s bench stands east of the recess. Low reading tables leave both aisles beside Librari’s seat open. |
| [Smith’s home](../src/interiors.js) and [Hyrule Castle](../src/sanctuary-art.js) | Light falls across the stair landings. Lamps and the guest seat sit back from the walking lanes. Pillar bases, gallery edges and doorway returns follow the opening and return layouts. |
| [Sword schools](../src/dojo-rooms.js) and [Wind Tribe Tower](../src/sky-art.js) | Low banks leave the submerged returns open. Warm stair treads rise, cool treads descend. The reception dresser occupies the blocked floor west of the chests. The wall shelves leave a walking lane below them. |

### Café rafters

The bucket now sits on the low timber brace west of the apples. Its original sprite anchor at (44,248) is on an isolated piece of floor. The USA record marks the bucket as decoration. The mesh previously covered Link there. The 47° camera check now finds no blocked head views in 835 samples, down from 12. The comparison includes that isolated floor.

To speak to the host, follow the main beam north and approach the middle of the counter near (216,81). Previously the prompt appeared only in the recess behind the counter. The new approach adds 126 reachable pixels along the south side. The host stays at (216,48). All six residents can be reached from the café route.

Keyboard and tap checks covered both entrances, the roof crossing, saves and reloads. The host gave the expected dialogue before and after the Flippers. All 253,952 pixel checks across the two layers matched for movement and height. The [room tests](../tests/room-regressions.test.cjs) check the bucket’s final bounds and the host’s prompt. Five paired views are in `proof/src/bucket-review/cafe.jpg`.

### Interior checks

Compared with [6ab35e0](https://github.com/MinishFan/MinishCap/commit/6ab35e063d0d7770ceecedaed9280155991f5c9c), 86 of 118 furnished rooms changed their terrain or static scenery. That count excludes lighting changes such as the ones on Smith’s stairs. The separate workshop flashback kept its scenery. The local gallery at `proof/src/house-levels/index.html` contains 92 matched views at 47°. The checks used restored states and targeted walks.

| Check | Result |
| --- | --- |
| Maps and movement | Checked 45,153 cells on 202 USA layers. All 265,470 samples of passability, directional steps, walking height and water behavior matched. The comparison across 540 playable rooms also matched at all 2,520,060 samples. |
| Blocked edges | The scan checked 7,545 tiles next to open ground. Flat-looking candidates fell from 578 to 198. These flags include exits, ladder holes, the map border and spaces beside moving animals. Adding permanent scenery to those spaces could hide a usable route. |
| Raised paths | Repeated 818,240 samples in 48 town interiors with each size, each active layer and two book and shelf states. The results matched the baseline. Forced size and layer combinations include states outside normal play. |
| Player clearance | At 49,661 walkable positions, intersections with scenery fell from 279 to 111. Obstructed head-to-camera sightlines fell from 707 to 498 in the original pass. The [café follow-up](#café-rafters) cleared 12 more. These counts include usable stairs, ladders, overhangs and floor fragments behind walls. |
| Residents | All 184 distinct positions matched across 626 room states. The USA actor records confirm 173 positions. Four use scripted moves and seven use scene or workbench placements. All 773 posed actors were clear of scenery and each other. |
| Interactions and scenes | All 96,003 proximity checks matched and all 224 targets remained in range. Across 15 story frames, 223 actor placements and 5,575 collision probes matched. Some idle animations started at a different frame because the renderer staggers them by object creation order. |
| Transfers | Checked 179 arrival records and 24 directional seams. The school exit and four Minish openings retain their short arrival adjustments. The Woods digging entrance also settles, at the original pixel. |

The route tests included Smith’s chest, castle visits, both sides of the laundry lines, all three library books, Rem asleep and awake, Percy’s treehouse, Carlov’s collection, Librari’s reward, the submerged schools and the tower chests and warps. The comparison scripts, saves and images stay under `proof/`. Use `house-levels.cjs` for the map comparison, `house-coverage.cjs` for player clearance and `house-cast-check.cjs` for residents and interactions.

Several archived scripts assume earlier controls, waypoints or arrival behavior. The local checks waited for the Ocarina to finish, used the equipped bottle for the fireplaces and checked Grimblade’s current ladder target. The follow-up checks for [Royal Valley’s shoreline](RoyalValley.md#shoreline-check) and [the Veil Falls Red Wisp](VeilFalls.md#red-wisp-and-reloading) now pass.

## Wall visibility

The top of each wall catches more light than the floor. Look for low posts on the near side of a doorway and a break in the trim at a small passage. At Lon Lon Ranch, the gap left of the locked door marks the route for Minish Link. The opening on the east side of the ranch sits to the right of the main door.

| Area | Details to check at 47° |
| --- | --- |
| [Smith’s home](../src/interiors.js) | Pale timber frames the north stairs. The warmer workshop beams have dark metal bindings. The short posts between the hall and forge leave Link visible in both directions. |
| [Hyrule Town](../src/town-art.js) | The inn has warm clay stonework, the library has jade trim and the school has cool stone. The café, shops and homes keep their own wood colours. Follow the upper lanes past the ladders and look for the open drops between rafters. |
| [Ranch, Rem and Syrup](../src/wild-art.js) | Timber runs to the ranch doorposts without extra gaps. Check both small openings at (56,128) and (200,128), the ladder to Rem’s workbench and the counters before and after the Red Potion unlock. |
| [Country homes](../src/fuser-rooms.js) and [Belari’s lab](../src/road-art.js) | Deep oak frames Percy’s books, lighter timber surrounds Stockwell’s lake house and posts meet the curved panels in the lab. |
| [Minish Village](../src/village-scenery.js) and [fusion homes](../src/fuser-minish.js) | Timber follows the curves of the small houses. Blue-green stone frames the abbey crystals and Pot House. The west passage and barrel crates remain accessible. |
| [Sword schools](../src/dojo-rooms.js) | Brass-topped posts frame the mats. Low rails leave the southern exits and submerged approaches in view. Grimblade’s unlit puzzle torches stay distinct. |
| [Wind Tribe and Dampé](../src/sky-art.js) | Pale blue caps and bronze seams mark the tower stairs. Warm ochre marks the hut. Check the narrow passages on the four inhabited floors. |
| [Melari’s quarters](../src/ascent-art.js) and [Ezlo’s memory](../src/reunion.js) | Warm stone edges distinguish the workshop, dining room and dormitory. The cutscene workshop uses the same timber lighting as the houses. |

### Verification

The local gallery (`proof/src/interior-wall-gallery.html`) has 143 paired views of all 118 furnished rooms and the separate workshop flashback. Use the arrow keys to browse. Each pair uses the same viewpoint as [the previous build](https://github.com/MinishFan/MinishCap/commit/1a24daf397c316f5dbbfbb511c91c75ac97aaa16). Scenery changed in 94 rooms and the flashback. The other 24 rooms retain earlier castle, hollow-tree, cave and dungeon treatments or have no wall, as in Librari’s open book.

| Check | Result |
| --- | --- |
| USA maps and movement | 202 layers and 45,153 cells across the furnished rooms. All 265,470 samples of movement, water and height matched. Across the game, all 2,520,060 samples in 540 playable rooms matched. |
| Visibility | At 49,661 sampled floor positions, scenery intersections with the player’s body fell from 291 to 279. Sightlines obstructed between head and camera fell from 775 to 707. No new intersections appeared in this pass. Counts include furniture and overhead floors. |
| Residents | All 184 distinct positions matched across 626 room states. The USA actor records directly confirm 173 positions. Four use scripted moves and seven use scene or workbench placement. No overlaps or blocked head views appeared in 773 posed actor checks. |
| Interactions | 96,003 proximity samples matched. All 224 active targets appeared in range. Checks included all three Oracle leases, sleeping and awake Rem, the shop helpers and Anju’s chicks. |
| Story scenes | 15 paired frames matched for 223 actor placements and 5,575 collision probes. Four miners started the same idle animation at different frames because the renderer uses object creation order to stagger their motion. |

A separate stress test forced Minish size in 40 rooms. The only added obstruction was at (84,124) in Dampé’s hut. The [entrance script](../src/sky.js) restores full size there and the hut has no shrinking portal. At the playable size, its sightlines stayed clear.

The checks used the local `homeframe`, `castframe` and regional review scripts under `proof/src`. Older test scripts needed current save paths, menu actions, movement timing and rendering expectations. A Veil Falls dive test collected 80 Rupees on both builds, then lost 20 to the same enemy on the test route. These checks did not change gameplay or the saved game format.

## Furniture collisions and old saves

In [Percy’s Treehouse](FuserRooms.md#verification), the floor was walkable all the way through the desk. The room stores the desk, seats and lamp bases on its upper layer. The bookcase comes from a separate furniture record. Both sources now contribute to movement checks, even after Percy leaves.

| Area | What to check |
| --- | --- |
| [Percy’s homes and Stockwell’s lake house](FuserRooms.md#routes) | Walk around either side of the treehouse desk. Reach Percy, light both lamps in Western Wood and feed the dog at Lake Hylia. The side opening into the straw pen stays clear. |
| [Hyrule Town](TownInteriors.md#finding-a-way-in) | The carpenter’s cabinet and three crates leave a narrow landing by the ladder. In the west rental, break the jars and move the two bookcases to reach the upper path. |
| [Lon Lon Ranch and Syrup’s hut](RanchShopDesign.md) | Beds, cabinets, milk and feed block their occupied floor space. The second sales counter appears with Red Potion after fusion 20. |
| Minish passages and the fairy tree | Six small rooms have solid furnishings with clear ladder and chest approaches. Four lamps mark the solid bases inside the fairy tree. |
| [Blade Brothers](DojoRooms.md#routes-and-returns) | Permanent lamps occupy their bases in nine rooms. Follow either side of the return ladder on the way to Grimblade. His two puzzle torches still need the Flame Lantern. |
| South Hyrule Field | Once the thorns disappear, enter the hollow tree through the centre. Both roots still block movement. |

[Terrain checks](../src/terrain.js) read the upper layer only in the affected single-floor interiors. Each 16-pixel tile has four 8-pixel quarters. The game adds the occupied quarters from furniture objects and fixed cabinets without changing the underlying floor, diagonals or transitions. Raised paths, roofs and rafters retain their own movement rules.

When an older save places Link inside a restored obstacle, loading moves him to clear floor in the same room before recording the respawn point. A save inside a hollow tree root returns him to the path outside. Valid positions and Link’s size are preserved.

The local comparison (`proof/src/percy-world-diff.cjs`) sampled 112,188 positions across 128 interiors against `9a97f3e`, with one state per interior. It found 605 newly blocked positions in 24 rooms, no new openings and no changes to either stored collision layer. Separate checks covered story changes, movement, interactions and reloads.

The direct USA check (`node proof/src/percy-rom-check.cjs --strict --dojo --town`) read both tile layers and furniture records for the 24 rooms. All 931 required quarters blocked movement. The outdoor check (`proof/src/percy-exterior.cjs`) covered 10,240 positions at 12 tree entrances.

The existing full-game recording ran at ×5 against the updated client in the local simulation (`proof/src/percy-replay-audit.json`). All 2,395 checkpoints matched exactly across 370 rooms. The replay matched 1,500 dialogue pages and 25 credit cards, then returned Link to his bed with the clock at `00:36:05.04`. The targeted tests above cover optional rooms and saved positions beyond that recording.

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
* **Carlov’s stairway** — The floorboards extend under the log walls. A teal runner with the shop’s gold diamonds leads between the handrails to the recessed steps. A carved bird and a Mysterious Shell sit between two lanterns. Easy mode identifies the landing as **Stairs to Carlov**.
* **Fusion trees** — Lamps follow the individual log rings. Each of the five fusion stairways has a different rug with a gold diamond border. The centre stays clear for stairs or a Heart Piece.
* **Business Scrub and Minish homes (`proof/src/interior-design-comparison.html#122`)** — The Scrub’s stock rests on the back rocks, beyond the cuttable grass. Table lamps and small plants occupy the bare side of the three Minish tables. The mesh includes a tea service, so the bare boards are only 56% of its full height.

The local Carlov route check (`proof/src/carlov-tree-route.cjs`) compared 77,312 pixel positions at the tree entrance, on the landing and in the shop against the USA masks and furniture records. Easy mode at ×5 covered 17 transfers and 21 save restores, including walking, tapping and using Interact in both directions. The same-camera comparisons are in `proof/src/carlov-entry-comparison.png` and `proof/src/carlov-entry-near-comparison.png`.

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
