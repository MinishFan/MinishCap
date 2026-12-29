# Side quests after the credits

[Optional routes](Optional.md) · [Running the tour](TourTesting.md) · Town errands (`proof/src/tour-town-extras.js`) · Route order (`proof/src/tour-all.cjs`)

The 44 Pieces of Heart and 100 Kinstone fusions leave several errands unfinished. For example, fusing with Stockwell’s dog does not feed it. Fusing with a Blade Brother opens a waterfall, but Link still has to take the lesson. This checklist follows the first game clear on Easy at ×5.

## What the original route already visits

* Anju and Simon (`proof/src/tour-games.js`) award separate Pieces of Heart. Win all ten Cucco rounds and complete Simon’s first dream. The bell, schoolyard, inn and town cave have their own heart pickups.
* The wallet trip (`proof/src/tour-bank.js`) buys Stockwell’s first wallet and visits the Great Fairy in Minish Woods. Emma’s three room rates give access to different Kinstone prizes.
* The town conversations (`proof/src/tour-town.js`) cover the school, inn, two leases, library, Postman and local fusions. Din moves east and Nayru moves west. The first meeting with Marcy declines the offer, so no subscription has been paid yet.
* The eastern trip (`proof/src/tour-east.js`) activates the four trees, collects the Magical Boomerang, revisits Tingle and David Jr., visits the dog and completes the digging-wall chain. The Tingle Trophy (`proof/src/tour-finish.js`) requires a final conversation after all 100 matches.
* Carlov’s collection, the medal and Herb’s music house have a separate route (`proof/src/tour-figurines.js`). The [Goron trip](MirrorTour.md) collects the ranch wallet, Goron Cave bottle and Mirror Shield, and visits the merchant.

### Leaving the school

The front door places Link at (712,164). Rounding that position to a four-pixel route cell put his first step inside the teacher’s collision. The [route search](../src/terrain.js) now preserves the open lane by the door. If another actor blocks a later step, [movement](../src/game.js) searches once more from that position. The teacher and the door stay in place.

Run `node src/tour-town-extras-review.cjs school` with the earned `supplies` export. The comparison (`proof/src/tour-town-extras-review.cjs`) enters the school in both clients, leaves through the front door and taps the inn once. At tick 10, version 34 still has Link at (712,164). The updated game has walked him west to (699,164). A separate check followed that tap into the inn in 583 ticks.

*Link passing the teacher ten ticks after tapping the inn* (`proof/src/side-quest-school.png`)

## Town errands

| Stop | Route and expected result |
|---|---|
| Stockwell’s bottle | Enter the café at (408,744), move the shelf left and shrink at the pot. Climb the north ladder, walk west along the beam and enter the crack. Cross the café rafters, the line above the street and Stockwell’s rafters. Climb down, use the pot behind the counter and accept the bottle at (144,64). Return the same way. Fly to Lake Hylia, visit the house at (288,56) and fill the dish at (152,88). The empty bottle stays with Link. |
| Henhouse | After fusion 40, shrink at Romio’s pot. Enter the street crack at (910,820), pass the chicks and climb the chimney at (88,42). Talk to the Cucco from the roof. Return to the pen and leave through the low crack. Grow again at Romio’s. |
| Borlov | Enter (664,600). Pay 10 Rupees per game. Fusion 49 adds the three-chest level. Choose a chest on each difficulty without inspecting the hidden row. A loss spends the entry fee. Pay again to retry and bank the first win on each table for 20 or 30 Rupees. |
| Bakery | Take the croissant to Pita, on the west side of the counter. The first pastry includes a Kinstone. Later pastries can have different prizes. |
| Tenants | Revisit Nayru and Din after moving them in. Ask for each charm with an empty bottle. Nayru reduces incoming damage to a quarter. Din doubles attack power. Drinking a second charm replaces the first. |
| Simon | Replay the simulation for an ordinary prize after earning the original heart. The heart total must stay fixed. |
| Stockwell | With the 999-Rupee wallet, the Magical Boomerang and the Bow, take the Bomb Bag and Quiver to the counter separately. Each costs 600 Rupees. |
| Beedle | After cleaning the rug with the Gust Jar, return to the market. Buy Red Picolyte from the west side for 200 Rupees. Drinking it increases the heart drop weight for 900 simulation ticks. The Carlov Medal and Tingle Trophy retire random shell and Kinstone drops. |

The CPU route uses the [Inventory actions](../src/inventory.js) for the occupied bottle slot. The same [charm](../src/town-rent.js) and [potion](../src/boots-quest.js) handlers consume the actual contents. A successful use empties that slot. The route checks the resulting timer and effect. These calls exercise the item behavior without driving the visible Inventory panel.

## Swordsman Newsletter

After fusion 44, enter the post office at (72,168). Order from Marcy for 200 Rupees, walk out and return. She delivers one issue per paid order, up to the number of earned Tiger Scrolls. Read the four pages of each issue. Issues 1–4 are along the north table at y=64. Issues 5–8 are at y=104. The books in each row start at x=136 and are 16 pixels apart.

The USA post office table (`proof/src/town-fusion.py`) lists the eight scroll item IDs 72–79. The dojo lesson table (`proof/src/dojo-rooms.py`) awards them in the order 72, 75, 74, 78, 73, 76, 79, 77. The old delivery check used the item number as a saved lesson index, so only Spin Attack counted on a regular playthrough. The [post office](../src/town-people.js) now matches the acquired lesson to its award. It also recognizes earlier direct item keys and counts each scroll once. Practice and the three waterfall upgrades add no issues.

Run `node src/tour-town-extras-review.cjs news` with the earned `fieldExtras` export. Both clients arrive in town with eight scrolls, one issue and 849 Rupees. Link pays 200 Rupees for issue 2 and walks out and back in. Version 34 still has one readable book and a pending order. The updated game has two readable books and clears the order.

*The second volume appears on the post office’s north table* (`proof/src/side-quest-news.png`)

### The two reading tables

The [post office furniture](../src/town-art.js) leaves both rows free for the eight books. The ledger sits between the clerks, the plant stands at the end of the counter and the letters lie flat along the near edges of the tables. The desks, interaction points, clerks, palette and collision masks are unchanged.

Run `node src/tour-town-extras-review.cjs books` with the earned `newsletter` export. This comparison opens a collection already earned on the corrected client. It walks to all eight books and reads each one again. The bounding boxes of six books intersected decorative props in version 34. None intersects a prop now. Stamp and Marcy are also clear of the relocated props.

*Both tables with the full set of eight newsletters* (`proof/src/side-quest-books.png`)

## Verification

The runner (`proof/src/tour.cjs`) uses each preceding export from the same New Game. The three town commands are `townExtrasTour()`, `townExtrasShopping()` and `townExtrasNews()`. The final command follows the field lessons. Earn the payments through the game, including Anju’s repeat round and the Western Wood pickups. The route never chooses a chapter or supplies inventory.

In the Easy ×5 run, `townMatches` added 32 matches, from 15 to 47. Both leases and the first conversation with each tenant were recorded. After the trophy and medal, `townExtras` delivered the dog food, reached the rooftop Cucco, collected a Kinstone from the first croissant and drank both charms. Simon’s second simulation left Link at 44 Pieces of Heart. Both first attempts at Borlov’s game lost the 10-Rupee entry fee.

The `shopping` leg paid 600 Rupees apiece for the Bomb Bag and Quiver, bought and drank Red Picolyte, then paid for and read issue 1. Link left town with 93 Rupees. After training, `newsletter` paid for and read issues 2–8. The eight orders cost 1,600 Rupees in total. The run saw all 32 pages, through message 3:40.

Each return to Borlov’s counter paid the normal fee. Across both visits, the first two-chest win came on attempt 5 and the first three-chest win on attempt 3. The eight games cost 80 Rupees and awarded 20 and 30 Rupees. Link left with 99 Rupees, 44 Pieces of Heart and all 100 matches.

This route follows one legal choice of tenants and one representative Picolyte. Other tenant pairings, repeated purchases of the same item, all possible outcomes of a random game and every ordinary treasure chest are outside that check. See [fusion treasures](FusionRewards.md) and [other optional finds](OptionalTown.md) for individual locations.
