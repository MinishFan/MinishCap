# The overdue library books

[Town interiors](TownInteriors.md) · [Door coordinates](TownDoorways.md) · Library and houses (`proof/src/library-books-comparison.png`) · Masks, cats and alley dog (`proof/src/library-route-comparison.png`)

## Start at the library

After meeting the Forest Minish at Lake Hylia, visit the library at (360,168) in Hyrule Town. Take the north stairs to the second floor and walk south to the roof. Flip the pot at (368,62) with the Cane of Pacci, then shrink. Enter through the small opening at (292,80), walk to the north bookcase, and speak to Jotori in the stacks.

Return to the roof, grow and speak to the **left librarian** downstairs. After each of the first two returns, speak to her again for the next borrower’s name. The second request opens Dr. Left’s front door, and the third changes Mayor Hagen’s conversation.

## Find the three books

For either fireplace, fill a bottle with **Interact** at the river and [equip it on X](ControlsReference.md#equip-an-item-on-x). Stand just south of the fire and press **H** on the keyboard or **X** on the controller or touchscreen. Only the equipped bottle empties.

Watch the [flames behind the grate](Torches.md) shrink and go out. That chimney stays open after reloading. You can refill the same bottle for the second fireplace.

| Title | Route |
| --- | --- |
| **A Hyrulean Bestiary** | Fill an empty bottle at the river. Enter Julietta’s house at (840,760). Walk toward the bookcase for Ezlo’s clue and read the note at the east table. Talk to Julietta next door at Romio’s (744,752). Douse his right fireplace, flip the pot and shrink. Climb through the chimney and cross the laundry line. Avoid the cat’s swipe on the way to the west ladder at (60,65). Push the book at (108,54) south. Return to Romio’s pot, grow and enter Julietta’s front door for the book. |
| **Legend of the Picori** | Refill the bottle and [open the west alley](#the-cafe-and-the-dog). Visit Dr. Left at (56,584) and put out his fire. Shrink at the carpenter’s house at (144,712) and use the north crack. Enter Dr. Left’s through the opening at (84,584). A Minish in the small room at (168,64) gives a clue. Take the fireplace route to the house at (124,360). Leave by its north crack and get past two cats on the approach to the fountain at (372,402). Retrieve the Power Bracelets underground and follow the same route back. |
| **A History of Masks** | Speak to Mayor Hagen at (712,312) and [clear the masks](#the-four-masks). Shrink at his pot, climb the east ladder and cross the beam to the west opening. Either Minish can mark the cabin on the map. At Lake Hylia, dash into the tree above the cabin and shrink at the hidden stump. Follow the small passage to the cabin pool. Push the case at (76,72) one step east, climb the west ladder and push the book at (120,54) south. Retrace the small route and grow to enter the front door at (672,888). |

### The cafe and the dog

Enter the café at (408,744). Use the Cane on the pot at (192,142) and shrink. Exit through the small opening at (56,176) and walk west, then north to the dog at (120,544). **Talk as Minish Link** to open the stairs. The dog steps aside and the route stays open. Return through the opening at (384,752), grow at the same pot, leave through the front door and use the now accessible stairs to reach Dr. Left.

The dog blocks the tile centered at (120,536). Only the Minish conversation clears it. Older saves with grown Link inside that tile recover on the stairs at (120,522). Two cats in the garden and the cat in Julietta’s house watch small Link and can strike for three quarters of a heart on the same level. Stay behind them or back away when they turn. Grown Link and a Minish on a higher beam are safe.

**In Dr. Left’s house**, enter the narrow gap between the two tall cases. Push the west case one step left, then push the east case twice to the left. Climb the ladder and follow the joined tops to the opening at (136,40). In the rafters, clear the dust with the Gust Jar. Charge the infused sword and make a vertical pair of Links. Keep both Links on the left edge of the large book until it drops. Return to the carpenter’s pot through Dr. Left’s south crack, grow and collect the fallen volume in his house.

### The four masks

Before shrinking, charge the Pegasus Boots and dash north against the wall between each pair of masks. Try standing at (72,86) and then (200,86). Each impact can dislodge two masks. Their four beam tiles must be clear. If you shrank early, climb down and use the pot to grow again. Saves keep partially cleared masks. The west mask over the opening stays down permanently. The other three can return on a fresh entrance from town.

### Returning the books

When Sturgeon leaves with the third book, the desk copies and his temporary character leave the ground floor together. Both librarians, the visitor and the note remain available. The [cutscene check](CutsceneReturns.md) compares them with a fresh visit.

Only normal-sized Link can pick up a fallen book. Walk into it or interact with it. For the two shelf books, either push south in two stages or use Interact close to the book. The staircase scene plays after the third return. Sturgeon collects the books from left to right and carries them upstairs. Shrink again and speak to **Jotori before getting the Flippers** for a one-time 50 Rupees. Use the restored ladders to visit Elder Librari.

## Optional Mysterious Wall in Lake Woods Cave

Dig out the soil immediately south of the wall at (776,376). Stand at (776,394), face north and choose **Fuse**. The wall has no spoken dialogue. A Kinstone Bag is the only inventory gate for the offer. Completing this fusion is optional for the library quest.

The USA actor at `0x0F41E0` is NPC4E type 9, fuser 105. Its north-facing interaction uses the player offsets and the sixth custom rectangle. Normal-sized Link can activate it from x 770–781 and y 390–397, inclusive. The wall offers the first unfinished Goron event in the sequence 41, 37, 42, 38, 43, 47. The two blue halves alternate, starting with 113. A successful match uses one piece and marks this wall complete across reloads. Cancellation leaves the offer available.

The browser shows the event’s map pin and saves the fusion. The later Goron Cave scenes and their remaining wall partners are outside this segment. Run `node src/flippers-wall-test.cjs` to check the buried spot, approach limits, facing, bag gate, missing piece, cancellation, both blue shapes and the single-use flag.

## Source and verification

The [walkthrough](https://www.zeldadungeon.net/the-minish-cap-walkthrough/temple-of-droplets/) exposed three gaps in version 25. Ezlo’s room hints did not fire, the dog and cats could be bypassed without their interactions, and the mayor’s beam had no masks. The note, the two fireplaces, all three desk handoffs, the staircase scene and Jotori’s reward were already present.

* The [book room code](../src/library-books.js) uses the USA hint rectangles and stores their flags separately from the later caves. The four mask records start at `0x0D6210`. Their 48-pixel trigger width, local flags and table 3 drops follow `mask.c`. The masks reuse the supplied LA Hiploop mask mesh. They tip forward from the beam before breaking.
* The [animal code](../src/wild-town.js) uses the existing LA Fox rigs and the native listening and attack motions. The four swipe boxes per direction come from `0x111154`, the five active frames from animation 6 at `0x111204` and damage from the player collision entry at `0x0C8734`. Idle and patrol timing and the dog's short step to the side are browser adaptations. Open `test.html?books=route#road` for the matched views (`proof/src/library-route-comparison.png`).
* The Easy ×5 playthrough (`proof/src/library-fort.log`) continued from the preceding leg’s own save. It read the note, visited Julietta, opened the dog passage, spoke to the wall Minish, won the bracelets, cleared all four masks in two dashes, saw the cabin marker, collected Jotori’s reward and earned the Flippers. It reached chapter 89 without selecting a chapter. The route script (`proof/src/run-fort.js`) uses taps and game controls. A repeat with the USA swipe damage (`proof/src/library-fort-state.log`) reproduced the room sequence, dialogue and final inventory. Eighteen pending Kinstone offers varied. The six focused suites (`proof/src/library-route-checks.log`) also passed.

* The importer (`proof/src/town_people.py`) reads the supplied USA records for the two smoking chimneys, the pushable furniture lists at `0x0F22B8`, `0x0F26BC` and `0x0F3B64`, and the four carrying offsets at `0x123D94`. Sturgeon’s route comes from `script_SturgeonAllBooksCollected.inc`. The two fireplaces change the lower special tile from 97 to 98 and the upper tile from 779 to 780.
* [Room interactions](../src/library-books.js) keep the floor masks separate from the elevated paths. Each case moves in eight-pixel steps. The move takes 32 frames for Minish Link. The completed case positions, fireplace states and fallen books persist. The [actor scripts](../src/town-people.js) use the USA item messages 5/57–59, librarian messages 73/1–4 and 73/6–8, and the closing sequence 73/12, 73/13 and 73/19.
* Run `node src/library-books-test.cjs` to check the route from the first library visit through Jotori, all three handoffs and the reopened stacks. It checks the chimney and fountain routes in both directions, the shelf masks, the clone puzzle, cabin marker, linked entrances, contact pickups and quest progression. It supplies the bracelet reward at the fountain trial boundary and enters the cabin at its inlet. Long outdoor walks between the individual destinations are skipped.
* Run `node src/town-people-test.cjs` for the Lake Minish dialogue, the blocked and restored ladder paths, Jotori’s one-time reward and the resident positions. `node src/town-rooms-test.cjs` and `node src/town-doorways-test.cjs` compare the underlying map and transfer records with the ROM.
* Open `test.html?books#road` for nine side-by-side views. The left panels use the USA background as a reference. The right panels use the supplied 3D assets, including both shelf positions, the visible fire, the restored ladders and the book stack. Sturgeon uses the LA Grandpa Ulrira model, whose supplied rig has idle and talking clips. His movement and the lift are scripted. The matching book covers and character likenesses are adaptations. The quest follows the librarian’s order and stores one carried volume at a time.
