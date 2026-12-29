# Town shops and residents

[Town interiors](TownInteriors.md) · [Doorways and landings](TownDoorways.md) · [Town walkthrough](Town.md)

Approach a counter from the south and face its attendant. Link can talk across the counter. He stops at the furniture or the resident, including where a shopkeeper stands in an opening. A resident who remains visible when Link shrinks still occupies floor space even when the conversation prompt disappears.

## What changed

The room records still set actor positions, floor levels, doors, collision masks and quest flags. The changes fit the supplied models to the available space. Character collision follows the actor's feet independently of the animation.

| Area | Adjustment |
| --- | --- |
| Stockwell, Pita and Wheaton | Recessed the sections in front of the shopkeepers. Stockwell has room for his hands beside the till. The bakery ladder stays accessible. |
| Rem | Fitted the worktable beneath his sleeping pose and kept it clear of his standing pose. The pot, shoe states and two ladder transfers still work. |
| Café and inn | Cleared the server's route between the shelf and counter. Moved the café seating and inn furniture away from the guest models. |
| Carlov, Borlov and Simon | Cleared the space between the rails, machine and attendants. Link can still use the lever and speak to the attendants. |
| Mayor, post office, library and inn reception | Fitted desks, drawers and ledgers around both early and late occupants. Hagen uses the indoor version of his model without the travelling pack against the chair. |
| School and homes | Tucked stools away at occupied desks, narrowed the wall trim, and cleared the table edges beside Dr. Left and Julietta. The mill workers remain solid for Minish Link. |
| Minish passages | Recessed the rafter boards, cleared Jotori's books and adjusted the chair near the lake resident. The four-pixel Minish near the north crack has a two-pixel collision radius, leaving the landing at (120,36) clear. |
| Cucco pen | Split the end posts around the open passage so the visible fence leaves the walking lane clear. |

## Checks

The placement test (`proof/src/town-fit-test.cjs`) loaded 72 rooms at six story states. The 38 rooms with visible residents supplied 1,314 collision checks at character centres and 460 sampled poses. These include ten seconds of movement for the three inn children and the café server. Link also had a clear Minish arrival and could stand, stop and get the correct prompt at all 17 tested approaches.

The test compares transformed character vertices, including skinning, with the bounds of individual props before scenery batching. The bounds have a half-pixel inset to allow edge contact. The ten town regression suites also passed, including 179 transfers and 24 directional seams.

These are repeatable room fixtures. The geometry test samples poses and movement, so it cannot rule out every possible contact during animation. See the placement results (`proof/src/town-fit-final.log`) and town regression results (`proof/src/town-fit-regression.log`).

## Visual comparisons

The review tool (`proof/src/town-fit-review.cjs`) pairs each USA room background with the local 3D view. The original background is a placement reference. The live view includes the moving characters.

- Stockwell, bakery, Carlov, café and Rem asleep and awake (`proof/src/town-fit-1.png`)
- Mayor, post office, library, inn reception, Dr. Left and Julietta (`proof/src/town-fit-2.png`)
- School rosters, inn, Cucco pen, Borlov and mill (`proof/src/town-fit-3.png`)
- Minish home, Jotori, café and study rafters, Simon and Borlov (`proof/src/town-fit-4.png`)
