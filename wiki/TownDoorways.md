# Hyrule Town doorways and Minish passages

[Playable buildings and tests](Town.md#houses-shops-and-market-stalls) · [Town walkthrough](Town.md) · [Route to Rem](Boots.md) · Offline inventory test (`proof/src/town-doorways-test.cjs`)

The local [interiors and Minish routes](TownInteriors.md) use the supplied USA records below. A recorded door can still be closed by a guard, a quest flag, the direction of approach or Link’s size. Inactive rental variants stay inactive. See [current limits](TownInteriors.md#limits-of-this-build) before using these tables as a walkthrough.

Coordinates are room-local pixels, measured from the top left. Room IDs are decimal area/room. Town is `2/0` (`returnTown`). Festival Town `21/0` (`town`) has only a north field exit in its own list. Its street positions differ.

## Ordinary town exits

The USA transition list (`proof/assets/GBA-assets/tmc-master/src/data/transitions.c`) defines 31 coordinate triggers and four field borders. These are 29 distinct indoor or underground destinations. A second entrance can use a different landing in the same room.

| Town x,y | Room | Landing x,y | Destination |
|---|---|---|---|
| 712,312 | 33/0 | 104,152 | Mayor’s house, south |
| 776,288 | 33/0 | 232,112 | Mayor’s house, east |
| 72,168 | 33/1 | 120,144 | Post office |
| 312,72 | 33/2 | 120,136 | Library 2F |
| 360,168 | 33/3 | 232,216 | Library 1F |
| 904,600 | 33/4 | 104,120 | Inn 1F |
| 872,440 | 33/8 | 104,120 | Inn 2F west |
| 936,536 | 33/9 | 72,424 | Inn 2F east |
| 712,152 | 33/11 | 120,200 | School west |
| 808,104 | 33/12 | 216,136 | School east |
| 600,744 | 35/0 | 120,168 | Stockwell’s shop |
| 408,744 | 35/1 | 120,168 | Café |
| 376,528 | 35/2 | 200,96 | **Rem’s Shoe Shop, playable after reunion** |
| 632,496 | 35/3 | 40,144 | Bakery |
| 376,592 | 35/4 | 200,112 | Simon’s simulation |
| 376,656 | 35/5 | 200,96 | Figurine house, east |
| 312,656 | 35/5 | 40,96 | Figurine house, west |
| 664,600 | 35/6 | 120,136 | Borlov’s entrance |
| 144,712 | 40/0 | 120,152 | Carpenter’s house |
| 152,360 | 34/0 | 120,120 | Stranger’s house |
| 56,584 | 34/4 | 120,152 | Dr. Left’s house |
| 744,752 | 34/6 | 120,120 | Romio’s house |
| 840,760 | 34/7 | 120,152 | Julietta’s house |
| 952,856 | 34/12 | 120,120 | Cucco house |
| 312,904 | 40/1 | 120,152 | **Swiftblade’s dojo, playable** |
| 56,424 | 32/37 | 120,120 | Town Minish house |
| 80,888 | 36/16 | 120,120 | Tree stairs to Carlov |
| 240,392 | 50/11 | 120,120 | Waterfall cave |
| 64,440 | 34/1 | 120,152 | West Oracle house |
| 696,864 | 34/9 | 120,120 | East Oracle house |
| 824,308 | 65/0 | 648,280 | Town underground |

The four border routes lead to North Hyrule Field, Trilby Highlands, Lon Lon Ranch and South Hyrule Field. [Road routing](../src/road.js) and [Wilds routing](../src/wild-route.js) select the active transfers. The dojo returns to (312,924). Rem’s side door returns to (392,528).

## Outdoor Minish routes

On the regular town map, shrink at an upright portal pot. Approach a crack facing its opening, or tap the entrance. The upper routes require the corresponding beam or line. Room properties (`proof/assets/GBA-assets/tmc-master/data/map/entity_headers.s`) under `Room_HyruleTown_0` point to two separate lists.

### Special warps

SpecialWarpManager (`proof/assets/GBA-assets/tmc-master/src/manager/specialWarpManager.c`) reads property 13. All 15 require grounded Minish Link. The first nine use layer 1 and the last six use layer 2.

| Town x,y | Room | Landing x,y | Destination |
|---|---|---|---|
| 224,82 | 98/21 | 96,296 | Minish caves, second entrance |
| 156,302 | 34/0 | 120,36 | Stranger’s house |
| 140,670 | 40/0 | 104,68 | Carpenter’s house |
| 372,402 | 98/0 | 264,240 | Minish caves, first entrance |
| 706,492 | 35/3 | 200,120 | Bakery |
| 940,382 | 33/10 | 152,36 | Inn heart-piece room |
| 910,820 | 34/12 | 40,96 | Cucco house |
| 920,96 | 17/2 | 128,792 | Schoolyard path |
| 42,525 | 34/4 | 72,86 | Dr. Left’s house |
| 434,692 | 46/0 | 456,192 | Café rafters |
| 578,692 | 46/1 | 40,192 | Stockwell’s rafters |
| 730,700 | 34/6 | 72,54 | Romio’s west opening |
| 762,700 | 34/6 | 152,54 | Romio’s east opening |
| 850,700 | 34/7 | 184,86 | Julietta’s house |
| 938,796 | 34/12 | 88,54 | Cucco house |

### Directional cracks

The entrance manager (`proof/assets/GBA-assets/tmc-master/src/manager/minishSizedEntranceManager.c`) reads property 14. It can spawn seven ordinary cracks and one conditional crack. The entrance object (`proof/assets/GBA-assets/tmc-master/src/object/minishSizedEntrance.c`) also checks size, ground contact and held direction. The three west Oracle records share a coordinate.

| Town x,y | Room | Landing x,y | Destination |
|---|---|---|---|
| 292,80 | 33/2 | 72,142 | Library 2F |
| 760,112 | 33/12 | 56,142 | School east, west crack |
| 124,360 | 34/0 | 64,126 | Stranger’s house |
| 86,448 | 34/1 | 184,158 | West Oracle, requires TATEKAKE_HOUSE |
| 86,448 | 34/2 | 184,158 | West Oracle variant, disabled by manager |
| 86,448 | 34/3 | 184,158 | West Oracle variant, disabled by manager |
| 84,584 | 34/4 | 176,158 | Dr. Left’s house |
| 384,752 | 35/1 | 56,172 | Café |
| 720,760 | 34/6 | 56,126 | Romio’s house |
| 836,112 | 33/12 | 264,142 | School east, east crack |

Neither list references property 19 (Rem at 36,88) or properties 41–43 (East Oracle variants 34/9–11 at 184,126). No outdoor trigger is inferred from those destinations.

## Interior connections and other entrances

[Version 8](Release.md) connects these rooms subject to the story conditions and the exceptions above. Coordinates before the arrow belong to the named source room.

| Source | Destination and conditions |
|---|---|
| **Rem’s shop** | **Minish ladder (116,88) → workbench 45/18 (280,271)**. The return tile begins at y=272 and leads back to (116,100). |
| Mayor, West Oracle, Dr. Left, carpenter, café | Minish holes 45/0–4 respectively. Sources are (56,40), (8,56), (168,64), (8,104) and (208,72). No entrance identified for 45/5. |
| Café, Stockwell, Dr. Left, bakery | Rafters 46/0–3 respectively. Sources are (72,40), (172,40), (136,40) and the two bakery openings (72,40) and (136,40). |
| Library | 1F (104,24) links to 2F (120,40). Upstairs (72,52) leads to bookshelf 45/16. Its (256,200) and (242,200) records lead to Librari’s book house 45/17. Librari’s trap (`proof/assets/GBA-assets/tmc-master/data/scripts/hyruleTown/script_PlayerStepOnTrap.inc`) at (120,128) drops into 98/17 at (200,56). |
| Inn 1F | (120,24), (184,24) and (248,24) lead to guest rooms 33/5–7. (280,56) leads to 33/9. |
| Figurine and game rooms | The tree’s (120,72) leads to Carlov 35/7. Borlov’s lobby has a border exit to 35/8. |
| School west | (120,72) leads to underground 65/0 at (360,40). Its (72,248) connects to dig cave 15/0, and (312,568) leads to well 65/1. |
| School east | Flip the classroom pot, shrink and take the small exit at (264,144). The yard entrance at (920,96) leads to the [Scissors Beetle and four-Link block](WoodsAndVeilTour.md#final-hearts-before-vaati) in 17/2. Return to the classroom through (836,112). |
| Town well and dig entrance | Push south from (760,620) onto the well at (760,632). The fall manager (`proof/assets/GBA-assets/tmc-master/src/manager/holeManager.c`) checks a 3×3 tile region starting at tile (47,39) and lands at (120,80) in 65/1. Digging manager (`proof/assets/GBA-assets/tmc-master/src/manager/diggingCaveEntranceManager.c`) links town tile (45,24) with 15/0 tile (45,40). |
| Town Minish caves | 98/0–4 cover the first entrance, north room, Pacci jump, Mulldozer fight and west chest. 98/16–21 cover the Flippers, Librari, frozen chest, intersection, southeast corner and second entrance. |

## Collision and display checks

- Keep the front and back of each building aligned with its own landing. Side doors such as Rem’s use a 12×28 trigger. The carpenter, tree, waterfall and west Oracle entrances use 28×12. A single square footprint would miss part of the approach.
- The furniture initializer (`proof/assets/GBA-assets/tmc-master/src/object/furniture.c`) can change collision after the room loads. The workbench shoes (`proof/assets/GBA-assets/tmc-master/src/object/macroShoe.c`) add static hitboxes, and room state (`proof/assets/GBA-assets/tmc-master/src/roomInit.c`) selects the shoes and helpers. Protect ladder and size-change landings independently of the furniture.
- Do not merge upper and lower masks. The café crack lands in the open lower half of a code 12 tile. Upper rafters need their own entrances. In the dojo, the six weapon racks sit along walls. Freestanding decoration in the open training area would need a separate collision review.
- When layering rugs, patterns and books on a floor, separate their visible surfaces in height. Coincident surfaces underneath the helpers can flicker.

Run `node src/town-doorways-test.cjs` from the local `proof/` directory. Add `--list` to print the three entrance tables in ROM order. The test reads the local USA image matching `tmc.sha1`, checks each coordinate above in those tables, follows the map descriptors (`proof/assets/GBA-assets/tmc-master/data/map/map_headers.s`) and compares the two street maps, dojo, shoe shop and workbench with their raw collision data. The inventory includes 68 room headers, 121 grids and 46,705 collision entries, including inactive variants. The [additional ROM and travel checks](TownInteriors.md#verification) cover the newer maps. This table check is a data audit. It does not test rendered surfaces, script conditions or movement through closed destinations.
