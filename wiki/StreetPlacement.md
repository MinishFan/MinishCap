# Hyrule Town street and festival collisions

[Wiki](README.md) · Street checks (`proof/src/street-placement-test.cjs`) · Comparison (`proof/src/street-placement-comparison.png`)

## What changed

* **Picori Festival.** Link stops before the customers, children, visitors, guards and stationary Zelda. The two children who move after the raffle transfer their collision to the new positions when they appear. Zelda lets Link pass when she starts following him. The three staffed counters still allow conversation from the customer side.
* **Later visits.** The schoolyard group, Postman and four Town Minish now occupy space. A pupil stops short of an occupied destination and can turn away at the next scripted movement choice. The Postman uses his current deck and clears Link during his jump. The ghost at (904,824) remains passable so the Cucco House exit can still land at (904,820). His scripted gate still prevents entry through the street crack before match 40.
* **South bridge.** The cat at (456,846) is assigned to layer 2 in the USA record. The previous actor stood at street height inside the planter and the north pier. A matching LA stone support now reaches the north rail under its feet. Stand on the bridge at (456,872) to talk. Link can still travel below on the road.
* **Anju.** The ninth round puts a Cucco at (282,583), two pixels east and one pixel north of the patrolling guard’s home. The guard steps aside inside the original one-tile patrol square, leaving the bird on the USA mark. Reloading a live round checks the same clearance. Patrol movement checks the corners of each guard’s stance against the lower map and avoids Link and other characters.

## Verification

The placement test (`proof/src/street-placement.log`) checks 21 combinations of story state, layout and size. Its 631 visible character samples cover 90 distinct combinations of role and position. The test compares the central standing volume against transformed scenery triangles and checks character centres and overlaps. It looks for a legal approach to each ordinary speaking character at normal size. The animal and Minish interactions have separate checks. The sweep samples the active cast on entry. It does not test the entire volume swept by every animation or accessory.

The same test walks Link into the customer in front of Brocco and away again. It checks the layer-2 cat, the lower road, the round-nine bird, 420 guard steps and a save round trip. The counter test (`proof/src/town-market-test.cjs`) checks the original half-tile masks independently of the customer and checks the combined obstruction with the customer present. The bridge test (`proof/src/town-bridge-test.cjs`) covers both layers in each layout and four Postman crossings.

The Easy ×5 opening run (`proof/src/street-opening.log`) began in Link’s bedroom, followed Zelda through the festival and passed the raffle, Scrub and castle events. It reached Deepwood Shrine in 34,466 simulation ticks with 279 pages. The ten related checks (`proof/src/street-verified.log`) cover both town layouts, the Kinstone tutorial, guard and merchant conversations, house entrances, fusion records and all ten Cucco rounds.

Run `node src/street-placement-review.cjs` to capture matching 47° views of the earlier staged version and the current game. Set `PICORI_RELEASE` to the extracted version 29 game to repeat that comparison after a newer release.
