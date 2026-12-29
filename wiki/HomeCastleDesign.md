# Smith’s house and Hyrule Castle

Compare 13 views (`proof/src/home-castle-design.png`) · Home furniture checks (`proof/src/home-castle-design-furniture.log`) · Castle and Sanctuary tests (`proof/src/home-castle-design-tests.log`)

## What to look for

* **Link’s bedroom and downstairs hall.** The candles at either side of the stair recess light the boards and rug. An open book and candle sit on the bedroom table beside the original tea set. Downstairs, apples, two books and a potted plant distinguish the dining area.
* **Smith’s workshop.** Embers sit inside the hearth and warm the boards by the firewood. Smith still stands at (184, 96) after the handoff. His tool rack now fits the half-width corner of the workshop bench. The mat marks the working area. Approach the chest at (88, 40) from the south.
* **Castle guest room and throne.** The guest bed has a blue quilt and the table holds an open ledger. Two banners flank the royal seat and the crystal columns cast cool light across the blue carpet. The later visits to these rooms share the same furnishings.
* **Entrance, gallery and cellar.** Brass lamps on the existing capitals mark the processional aisle and cast light onto the edges of the red carpet. The cellar has cooler stone. The original stair closures, guards and patrols still depend on story progress.

## Walkthrough references

[Puissance-Zelda’s opening](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) and [Zelda Dungeon’s first village visit, section 1.1](https://www.zeldadungeon.net/links-awakening-walkthrough/tail-cave/) lead from the bed to a conversation and then to the door. Keeping tabletop details at the edges leaves that sightline open. The bedroom and hall retain the north stairs at (88, 24) and their landings at (88, 40).

The castle section of [La Plaine](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) uses a carpet to guide the route through several rooms and up the stairs. The visit to Richard’s villa and the castle in [Key Cavern](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) also rewards recognising an earlier passage. Hyrule Castle keeps its own carpet colours, with pool lighting repeated along the principal aisle.

## Assets and rendering

The [cottage and ceremonial rooms](../src/interiors.js) use the supplied LA furniture (`proof/src/interiors.py`), book, candlestick and plant (`proof/src/town_art.py`) and the original Marin and Tarin house carpet mesh. Their floor and rug quads share a small cached lighting texture per layout. This lets the falloff continue across the seams without changing walking heights. The [castle galleries](../src/sanctuary-art.js) use vertex colours on the existing stone and carpet. The lantern export (`proof/src/temple_rom.py`) combines the LA stand lamp and a brass loop adapted from the EOW MinisterLeft frame. All candles and embers use the existing quartz flame effect. Decorations have no triggers.

## Verification

The version 33 furniture test (`proof/src/home-castle-design-furniture-v33.log`) caught the tool rack across the open corner starting at (200, 112). Moving the rack west keeps all 56 affected pixels clear. The final furniture check (`proof/src/home-castle-design-furniture.log`) passed for the bedroom, hall with the front door open and closed, and workshop, including 260 blocked quarter-tile samples. The home checks (`proof/src/home-castle-design-final.log`) cover the chest, both stairs, backtracking and reloads.

The castle test log (`proof/src/home-castle-design-tests.log`) includes the initial workshop failure before that correction. All six castle and Sanctuary suites passed. They cover the first departure, both guard patrols, the restored rooms and the ten later castle NPC positions and dialogue assignments. The Sanctuary ROM check retains its previously documented 17 off-route exits outside the game.

The Edge capture (`proof/src/home-castle-design-review.cjs`) covers ten rooms across thirteen paired camera views. The left column uses version 33. To repeat after another release, set `PICORI_RELEASE` to an extracted version 33 game folder containing `index.html`. The right column uses the working copy. These images check selected states and viewpoints. Physical mobile frame rates were not measured.

*Matching views at home, in the workshop and in Hyrule Castle* (`proof/src/home-castle-design.png`)
