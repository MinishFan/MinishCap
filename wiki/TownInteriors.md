# Hyrule Town interiors and Minish passages

[Play locally](../src/index.html) · [Town walkthrough](Town.md) · [Shops and residents](TownCharacterPlacement.md) · [Every doorway and landing](TownDoorways.md) · [Test log](Progress.md)

[Version 8](Release.md) introduced the town routes. The local build adds [Simon’s battle](TownDream.md), [Anju’s challenge](TownCuccos.md), [Carlov and Borlov’s games](TownGames.md) and [more Kinstone fusions](TownFusions.md). Use the regular town after Deepwood Shrine. The opening Picori Festival has a different street map and a different exit list. For the library and rental visits, start from a save after the Fortress of Winds.

## Finding a way in

Walk up to an entrance or tap its sill. Use **Interact** at a recessed stair, a ladder or a wall opening. At Minish size, face a crack and walk into it. A tap on an adjacent opening also works. If an NPC is guarding a door, speak to them. Several businesses open only after a story event.

| Destination | What to look for |
|---|---|
| Mayor, post office and school | The mayor has a south and an east entrance. The post office is northwest. Late in the story, enter the west school door at (712,152), then walk east through the hall at (238,88). The east classroom opens onto the enclosed yard and has two Minish cracks. |
| Library | Speak to the Forest Minish at Lake Hylia to start the library visit. The west rooftop entrance is separate from the ground floor. The two flights inside connect at (104,24) and (120,24). |
| Happy Hearth Inn | Enter the lobby at (904,600). Emma charges 50 Rupees for a green Kinstone piece, 200 for blue or 400 for red. Open the gift chest after waking up. The color is guaranteed and the shape varies. Use the lobby stairs at (280,56) to reach the east wing, then cross west at (2,72) to reach the oracles. |
| Market shops | At Stockwell’s or the bakery, select goods and take them to the seller. Prices, available stock and the reply depend on the product and current equipment. |
| Simon | After the Fortress, enter the shop at (376,592). An attempt costs 10 Rupees. Clear the dream arena and open its chest to get the first Piece of Heart. |
| Marcy | [Fuse with the Postman](TownFusions.md) to bring her to the post office. Order an issue, learn a sword skill and visit again. |
| Carlov and Borlov | Enter the hollow tree at (80,888) between the seashell sign and the lantern. Follow the teal runner to the stairs at (120,72) to [trade shells and inspect figurines](TownGames.md). Borlov’s separate shop at (664,600) opens after the Fortress. His game uses the rail from the lobby. |
| Residential streets | The carpenter, stranger, Romio, Julietta, Dr. Left and the Cucco house have separate rooms. Dr. Left’s front door responds to the librarian’s second request. Look for low wall cracks and upper chimney openings. |
| Oracle houses | Fuse with Din, Nayru or Farore in the west wing for event 27. Talk to Gorman by the east house, then invite a tenant at the inn. Fuse with the carpenter at (128,136) for event 11. Leave and return to the street twice to finish construction. Speak to Gorman by the west house and invite a different tenant. |
| Town well and digging passage | Push south into the well from (760,620). The northern ladder brings Link back above the opening. Use the Mole Mitts once at the alley wall at (728,387). Walk north into the [Digging Cave](OptionalTown.md#underground). Walk south over the two arrows or tap them to leave. |

On the **first return** after the carpenter fusion, look for a timber frame on the raised street in western Hyrule Town. Leave the street and return again to see the finished purple-roofed cottage. Reloading on the street keeps the current stage. The Minish entrance is just right of the steps. Occupied rentals show a red doormat for Din, blue for Nayru and green for Farore.

The third guest stays at the inn until [DLC 01 · A Home for the Last Oracle](DLC.md). After defeating Vaati and filling both rentals, speak to **Gorman south of the library**. Choose **Build it** to move the remaining Oracle into the garden cottage. Visit her through the opening on the east side of the garden.

In the **west rental**, break both jars against the back wall at normal size. Return through the street crack as Minish Link with the Power Bracelets. Stand between the bookcases, push the left one all the way left, then push the right one left until the ladder is clear. The shelves keep their positions across saves. At the **carpenter’s house**, use the narrow gap just right of the cabinet to reach the ladder.

The [furniture checks](InteriorDesign.md#furniture-collisions-and-old-saves) include both rooms. The local route test (`proof/src/percy-rom-town-check.cjs`) checked all three tenants, the four carpenters, both upper paths, nine pushes and saves inside the original and shifted shelf positions.

## Late guests and fusion partners

The USA room callbacks (`proof/assets/GBA-assets/tmc-master/src/roomInit.c`) select the inn, school, Simon's shop and the two pet owners' visitors by story progress. In the late game, look for the child in the inn lobby at (232,104) for event 34. The child upstairs at (72,152) offers 75, 87 and 62 in order. The teacher at (232,88) in the east classroom offers 94. If the fusion bubble is absent, leave by the classroom's south exit and return from the yard. Other children appear in Simon's shop and at Romio's and Julietta's houses.

The town input route (`proof/src/tour-town.js`) and inn purchases (`proof/src/tour-inn.js`) use the [postgame runner](TourTesting.md). Separate Easy ×5 probes from earned saves checked all three room prices, the lobby and east-wing events, the teacher after revisiting, both leases, the four oracle fusions, the postman's delivery to Marcy and the return trip to Librari. The children at Simon's, Romio's, Julietta's and the inn lobby played message IDs `61:19`, `78:45`, `78:46` and `69:33`, respectively.

The six-room comparison (`proof/src/town-earned-comparison.png`) puts each USA background beside the 3D room and its active visitors. The reference backgrounds omit sprites. The capture script (`proof/src/town-earned-review.cjs`) walks from the earned ending through the six rooms and checks each saved arrival against the previous one before rendering.

A separate postgame branch ran the whole town circuit in one Easy ×5 session. The matching pieces came from gameplay, including Anju's Cucco rewards and paid stays at the inn. All 15 fixed events and all 18 shared events completed in 34,328 simulation ticks. The fusion count rose from 12 to 45. Link returned to the Wind Crest at (632,88) at full size.

## Playing as Minish Link

Use the **Cane of Pacci** on an overturned portal pot. A standing pot has leaves and a glint. Use **Shrink** or **Grow** nearby. Each pot remembers its own orientation. A room can contain both a ground path and an elevated route.

* **Café and Stockwell’s shop.** Climb from the café to its north beam, follow it west, and enter the wall opening at (72,40). The rafters lead east onto a line above the street. Cross to the shop’s rafters and descend into Stockwell’s. The street below is a separate route.
* **Romio and Julietta.** Equip a bottle of water on X and use it at Romio’s right fireplace. Shrink, climb the chimney and follow the line east into Julietta’s house for [A Hyrulean Bestiary](LibraryBooks.md). The stone rims mark the openings. The sloped timbers below them anchor the line to the roofs.
* **Bakery, mayor, carpenter and western houses.** Climb the rungs to reach the openings above floor level. The bakery has two separate rafter openings. The mayor, carpenter, café, Dr. Left and the completed west Oracle house have smaller Minish rooms.
* **Power Bracelets.** The small opening at (372,402) leads underground. Use the east passage and fire the Cane into the socket at (136,104). Enter facing north to reach the upper ledge. Continue north to the large chest. Returning through the south passage lets Link drop back to the lower floor.
* **Lake cabin.** The Lake Minish house is at (200,408), north of the stump at (184,496). On the southeast path, dash into the tree at (680,720) with the Pegasus Boots. Its hidden stump stays exposed. Shrink and walk south to (680,798) to reach the cabin through the Minish path. Grown Link can use the south door at (672,888).
* **Overdue books.** After speaking to the Lake Minish, climb into the upstairs stacks as Minish Link and talk to Jotori. Speak with the librarian downstairs. Then visit Julietta’s via the chimney line from Romio’s. Use the west ladder near (60,65) to reach and push the first book off. The Power Bracelets come later, on the second book trip. Grow to pick it up. In Dr. Left’s rafters clear the dust with the Gust Jar, charge the infused sword and put both Links on the book. Look for the last book on the shelf in the mayor’s lake cabin. Return each book to the librarian. The inventory shows the one being carried. See [Library books](LibraryBooks.md) for all three puzzles.
* **Librari.** Upstairs, use the Minish opening at (72,52). The books determine which ladders are present. After the three returns, reach the book house and speak to Librari. In the passage below, push the first movable block west and the next south. Pull the mushroom with the Gust Jar to cross the water, then head west and north. Defeat the two Scissors Beetles for the [Flippers](Flippers.md). The flooded exit leads back to town. Grow on the roof and [return to Lake Hylia](Droplets.md).

## Data and rendering

The room importer (`proof/src/town_rooms.py`) reads the supplied USA cartridge. The actor importer (`proof/src/town_people.py`) resolves room lists, script parameters, text references and merchandise. [Town routing](../src/town-route.js) registers the maps, applies furniture and state-dependent collision, handles the upper paths and saves the room, active layer and local flags in `dungeon.town`. The [street and rental scripts](../src/town-rent.js) select the story roster. [Indoor scripts](../src/town-people.js) handle the conversations and counters.

The import adds **66 room and passage records**, including unused variants and three Lake Hylia connections. The 116 collision layers contain 36,345 cells. The audit also covers 657 entity records, 42 tile entities, 173 transfers and 24 directed room edges. Entity records include managers, props and conditional lists. The count is larger than the number of people visible in a visit. Area 45 room 5 has no identified entrance. The unused Oracle variants do not acquire extra street doors.

The asset importer (`proof/src/town_art.py`) adds 17 LA components, including the books, cabinetry, ladder, bracelets and Flippers. [3D scenery](../src/town-art.js) uses those components with existing LA scenery and the existing LA and EOW character rigs. The ROM backgrounds appear on the reference side of the test panels only. Furniture decoration, colors and individual character likenesses are adaptations. Gorman and the carpenter, for example, use the existing Tarin and festival rigs.

| Side-by-side views | Coverage |
|---|---|
| Public buildings (`proof/src/town-inside-1.png`) | Mayor, post office, library, inn and school |
| Homes (`proof/src/town-inside-2.png`) | Residential layouts, rental variants, carpenter and cabin |
| Shops (`proof/src/town-inside-3.png`) | Counters, games, figurines, tree stairs and Minish houses |
| Small passages (`proof/src/town-inside-4.png`) | Schoolyard and lake paths, wall rooms, library stacks and rafters |
| Underground (`proof/src/town-inside-5.png`) | Soil, well, waterfall and both Minish cave groups |
| Street connections (`proof/src/town-inside-6.png`) | Roof lines, chimneys, well and entrances |
| Rooftop comparison (`proof/src/town-roof-compare.png`) | Both crossings, Stockwell’s landing at Minish size and a side view of Romio’s chimneys |
| Oracle rentals (`proof/src/town-rent-compare.png`) | Both facades, all three tenants’ doormats, the original west lot, the construction frame and the locked east house |
| Lake Hylia (`proof/src/town-inside-7.png`) | Minish house, hidden stump before and after the dash, cabin |

## Verification

Run the following from the workspace root with Node. The comparison pages use `src/test.html?townInside=1#road` through `townInside=7`.

| Test | What it checks |
|---|---|
| `node src/town-rooms-test.cjs` and `node src/town-doorways-test.cjs` | Re-read the ROM, compare records and verify the coordinate tables |
| `node src/town-landings-test.cjs` | Check every decoded transfer destination for a valid standing position, a way to move and no instant return. Check all 24 directed seams. This groups arrivals by destination and size, independently of quest progression. |
| `node src/town-travel-test.cjs` | Walk and tap through selected doors in both directions. Reload at the stairs, on the line, after using the Cane, at the well and after moving the shelf. Dash into the lake tree, reload, shrink and enter the cabin path from the bank. |
| `node proof/src/town-roof-transfers.cjs` and `node proof/src/town-roof-seats.cjs` | Check both laundry lines in both directions with keyboard and tap input, reload on the lines and walk beneath them at both sizes. Verify that all ten braces meet the four roofs and that the chimney smoke and entrance follow the fireplace state. |
| `node proof/src/town-rent-facades.cjs` and `node proof/src/town-rent-transfers.cjs` | All six tenant pairings passed the rental placement checks. Across nine street states, 56,141 wall samples cleared the walking lanes. Both doors and the west Minish crack passed keyboard and tap round trips with reloads. |
| `node proof/src/town-rent-active.cjs` | Both fusions, construction timing during cutaways and reloads, all six tenant choices and all three charms passed with the playable scripts. |
| `node src/town-people-test.cjs` | Check NPC records and opening messages, counter transactions, inn, games, shelf access, dual-Link path and ladder changes |
| `node src/town-street-test.cjs` and `node src/town-rent-test.cjs` | Check town rosters, gate conditions, fusion scenes, the six tenant pairs, bottled charms and reloads |
| `node src/town-art-test.cjs` and `node src/town-ice-test.cjs` | Build the 66 town records and Simon’s arena, check mesh transforms, stairs, ladders, soil and both one-way block pushes |

## Limits of this build

The USA source and landing coordinates are preserved. When the destination pixel is obstructed, the game finishes the arrival on nearby open floor. The landing test found five such cases. In the three western house variants and the carpenter’s passage, the east landing (200,88) finishes at (199,88). At the west school exit the teacher stands at (712,172), so the return from (712,168) finishes at (712,164) while she is present. The geometry and transfer checks do not establish that every story branch can be completed in a single playthrough.

The [earlier town coverage](TownFusions.md#data-and-coverage) checked the story through global progress 5. The late interior checks above use progress 9. The street still uses the progress 5 base roster, so the teacher and children can also appear outside after the corresponding interior visitors have arrived. Partners share their pending offers and completed matches across locations.

Simon’s two available formations are playable. His later multi-wave tables are imported only. Borlov’s second level, the collector and the phonograph keep their original later conditions. The wallet limit, boomerang combat and some underground encounters, puzzle gates and cutscenes are still outside the verified coverage.
