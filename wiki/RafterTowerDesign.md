# Minish alcoves, rafters and the Wind Tribe's home

Compare 18 views (`proof/src/rafter-tower-design.png`) · [Library books](LibraryBooks.md) · [Royal Valley](RoyalValley.md) · [Cloud Tops](CloudTops.md)

Layout results (`proof/src/rafter-tower-design-validation.log`) · Room and route tests (`proof/src/rafter-tower-design-checks.log`) · Edge capture log (`proof/src/rafter-tower-design-review.log`)

## What to look for

| Rooms | Details |
| --- | --- |
| Town wall alcoves `h45_0`–`h45_5` | Candlelight picks out the books, pennants and carpenter’s tools above the furniture. The rugs have coloured woven borders. The original south and side openings stay clear. |
| Library shelves `h45_16` | Different leather colours separate the books. A gold line marks the lip of each shelf. The movable books and ladders retain their original placements. |
| Librari’s book house `h45_17` | A small candle lights the open ledger on the desk. A narrow green runner marks the centre of the much larger book. |
| Café, Stockwell’s, Dr. Left’s and bakery rafters `h46_0`–`h46_3` | A narrow woven strip follows the wood at each open drop. Lanterns flank the stair openings. The floor stops at the original holes and the planks stay flush with the walking surface. |
| Dampé’s house `h34_18` | A wall shelf holds tools and a plant above the table. A brass lantern sits beside the book on the dresser. |
| Wind Tribe Tower `h48_0`–`h48_3` | Each floor repeats its carpet colour in the stair hall. Pinwheels and ivy run along the walls. Pennants frame the audience chamber and cool lamps mark the staircase to the roof. |

## Walkthrough references

* The first library visit in [Puissance-Zelda’s introduction](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) and the return to a particular book in [Zelda Dungeon’s The Awakening](https://www.zeldadungeon.net/links-awakening-walkthrough/the-awakening/) show how books can serve as recognisable landmarks. In the Minish library, coloured spines mark the shelf rows and the candle draws attention to Librari’s desk.
* The routes between floors in [La Tour du Vautour](https://www.puissance-zelda.com/4-Links_Awakening/solution/120-La_Tour_du_Vautour) and [Eagle’s Tower](https://www.zeldadungeon.net/links-awakening-walkthrough/eagles-tower/) revisit stairs and platforms from several directions. The Wind Tribe’s carpet colours let players identify a floor as soon as they leave the stairs.

The Puissance-Zelda sections were available directly. The Zelda Dungeon observations used indexed passages from the linked chapters.

## Assets and checks

[Town art](../src/town-art.js) uses the supplied LA bookshelves, ledger, books, candles and plants (`proof/src/town_art.py`). [Tower and hut art](../src/sky-art.js) reuses the supplied furnishings, vane feathers and Kanalet pennants. The existing FlameLantern export (`proof/src/temple_rom.py`) combines an LA dungeon stand lamp with a brass loop adapted from the EOW `MinisterLeft` frame. The trim on the rafters and shelves uses the LA stone atlas and adds no walking height.

The room comparison (`proof/src/rafter-tower-design-test.cjs`) loads version 33 and the working game separately. It checks both available map layers, stored exits, active terrain types and collision grids, actor positions and four walking heights per tile. The 17 rooms contain 5,107 tile positions and 20,428 height samples. The two library rooms and four tower floors are checked at a second point in the story.

The town fit test (`proof/src/town-fit-test.cjs`) sampled 460 poses and checked 17 interaction points, including moving residents. The library route (`proof/src/library-books-test.cjs`) returned all three books. The tower route (`proof/src/sky-cloud-test.cjs`) collected all eight chests. The final geometry checks cover 68 town rooms, 11 stairs, 11 ladder pairs, 27 cracks and 41 sky route rooms.

The Edge capture (`proof/src/rafter-tower-design-review.cjs`) uses matching restored states and cameras. The final row shows the approach to the roof within the fourth floor. The outdoor roof is unchanged. Set `PICORI_RELEASE` to an extracted version 33 game if `release/staging` contains a later release.

*Version 33 on the left and the updated Minish alcoves, library, rafters, Dampé’s house and tower on the right* (`proof/src/rafter-tower-design.png`)
