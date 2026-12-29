# Hyrule Town homes, inn, library and school

Public buildings and inn (`proof/src/town-home-design-public.png`) · Homes and lake cabin (`proof/src/town-home-design-residential.png`) · [Entrances and routes](TownInteriors.md) · [Residents](TownCharacterPlacement.md)

## What to look for

| Area | Landmarks |
| --- | --- |
| Mayor’s house and post office | The mayor’s dark red carpet ends beneath paired brass lamps. Cool blue tiles distinguish the post office, where a ledger and a stack of letters sit on the sorting table. |
| Library | The two floors share honey-coloured stone. Lamps frame the central aisle. Upstairs, the green runner leads between the bookcases, leaving both stairs, the ladder and the Minish opening visible. |
| Happy Hearth Inn | The lobby and guest wings use warm terracotta shades. Gold edging marks the lobby runner. A candle and an apple sit on the clear side of a dining table. Each room still uses its own scripted chest and stay conditions. |
| School | Blue carpet marks the way across the entrance hall and the place where the teacher stands in the classroom. An apple and a candlestick flank the ledger on the teacher’s desk. |
| Houses | A writing desk with open pages, a closed book and a reading lamp distinguishes the stranger’s home. Dr. Left has darker floorboards, while Julietta has a violet rug. Feed rests on a crate above the Cuccos. The lake cabin uses cooler planks next to the inlet. |

## Walkthrough references

The optional stop at the library in [Puissance-Zelda’s opening route](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) and the out-of-reach book in [Zelda Dungeon’s Angler’s Tunnel chapter](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/) suggested framing the bookcases without cluttering their upper edges. The three-book quest, ladder, portals and shrinking routes continue to follow the Minish Cap room scripts.

The exchanges between the family house, kennel and beach house in [La Plaine](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) suggested using different household objects to identify a room on a return visit. This review used the Puissance-Zelda subsections directly and the indexed Zelda Dungeon walkthrough text.

## Construction and checks

The [town renderer](../src/town-art.js) reads the existing wall and doorway boundaries to colour the outer course of the floor. The narrow carpet inlays are decorative faces, separate from the walking height calculation. Both wicks on the LA shop sconces carry a flame. The [room lighting](../src/room-light.js) samples the existing candle and lamp positions.

The LA interior selection (`proof/src/town_art.py`) includes the open book from Dr. Wright’s house, the shop plant and the candlestick from Christine’s house. The home furniture (`proof/src/interiors.py`) keeps the dishes on the large table. The brass lantern (`proof/src/temple_rom.py`) combines the LA dungeon lamp with the existing loop adapted from the EOW MinisterLeft frame.

* The version 33 comparison (`proof/src/town-home-design-test.cjs`) covers all 13 rooms in area 33, the 11 area 34 layouts numbered 0–4, 6–7 and 9–12, and the mayor’s lake cabin at 40/5. It compares both map layers, exits, active masks, terrain types, actor positions and four walking heights per cell. The layout log (`proof/src/town-home-design-layout.log`) covers 4,691 cells and 18,764 sampled heights, plus three additional states for the library and Julietta’s movable shelf.
* Four oracle-house layouts (34/2, 34/3, 34/10 and 34/11) were checked through the room loader. The existing tenant callbacks use 34/1 and 34/9. No new doors or tenants were added.
* The route and ROM tests (`proof/src/town-home-design-checks.log`) include the town’s 116 cartridge layers and 657 actor records, six tenant pairs, 17 interactions and 460 poses. The final checks (`proof/src/town-home-design-final.log`) repeat the scene, actor fit and art checks.
* The Edge capture script (`proof/src/town-home-design-review.cjs`) restores the same positions and camera in each client. Run with `--public` for the 13 public and inn scenes. The second sheet contains the 11 residences, a closer view of the library landing and the mayor’s cabin. Both use `release/staging` for the reference unless `PICORI_RELEASE` points to an extracted version 33 build.

*Public buildings and inn rooms, version 33 on the left and updated game on the right* (`proof/src/town-home-design-public.png`)

*Hyrule Town homes, library landing and lake cabin, version 33 on the left and updated game on the right* (`proof/src/town-home-design-residential.png`)
