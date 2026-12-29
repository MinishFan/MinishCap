# Animal collisions

[Hyrule Town](TownInteriors.md) · [The café and the dog](LibraryBooks.md#the-cafe-and-the-dog) · [Anju and the Cuccos](TownCuccos.md) · Eight matching views (`proof/src/animal-collision-comparison.png`)

Link stops at dogs, cats, Cuccos, chicks, cows and Epona. Approach an animal to talk or pick it up where its script allows. Walking, rolling, dashing and tapping use the same positions. If a wandering animal crosses a tap route, Link can look for another way around it. A save already inside an animal's footprint allows Link to move out.

## What to check in town

| Place | Expected behavior |
|---|---|
| East street | The dog at (920,712) stops both sizes of Link. He can talk to it and walk away. |
| West alley | The dog at (120,544) guards the stairs. Shrink at the café, approach from the south and talk. It moves to (136,544). The stair tile at (120,536) stays open after reloading. Clear the alley before trying the dry route to Anju's western bird in round 10. |
| Library route | The two garden cats and Julietta's cat can still swipe at Minish Link on their own floor. The cat at (456,846) sits above the north rail on the south bridge. Its body and interaction belong to the deck. |
| Milk stand | Epona stands between Malon and the milk cart after the ranch opens. Link can reach the stand without walking through the horse. |
| Houses | Romio's dog and Julietta's cat stay solid indoors. Stockwell's dog waits for Link to move, then finishes crossing to its dish. |
| Cucco House | Ten chicks move around Link and can hurt him when small. The rooftop Cucco at (960,796) is reachable on the upper route. It leaves the street below open. |
| Anju's game | Grounded birds block movement. A bird can be lifted from beside it and thrown over the birds already in the pen. If its landing is occupied, it settles on the nearest clear patch in the pen. |
| Lon Lon Ranch | Four cows in the main pasture and one in the east use their current positions and facing. A walking cow stops when Link is in its path. |

## Geometry and source records

The [collision code](../src/wild-town.js) follows the actor's position on the active floor. An elliptical footprint ignores animated tails, legs and idle hops. The normal player (`proof/assets/GBA-assets/tmc-master/src/playerHitbox.c`) and Minish player (`proof/assets/GBA-assets/tmc-master/src/player.c`) contribute six and two pixels respectively. The resting cat (`proof/assets/GBA-assets/tmc-master/src/npc/cat.c`) contributes five pixels across and four along the ground from its centre. For the other animals the following half sizes fit the 3D models. These dimensions are gameplay choices.

| Animal | Half width in pixels | Half depth in pixels |
|---|---:|---:|
| Dog | 5 | 6 |
| Cucco | 6 | 6 |
| Chick | 3 | 2 |
| Epona facing west | 11 | 4 |
| Cow facing north or south | 9 | 12 |

The USA street list at `0xEF0B0` already contains both dogs and three cats on the first return. The dog script (`proof/assets/GBA-assets/tmc-master/src/npc/dog.c`) sets a separate tile eight pixels north of the type 2 dog until `MACHI_02_DOG`. The collision check keeps this tile independent of the dog's body.

## Verification

* The contact test (`proof/src/animal-collision-test.cjs`) checks the anchors against the supplied USA cartridge. It loads several story states, exercises movement and interaction near the eastern dog, reloads overlapping and ordinary saves, checks both levels and tests a moving dog and chick damage.
* The dry detour (`proof/src/crenel-optional-test.cjs`) checks the locked alley on the first return, runs the small Link conversation on a later visit and checks the open passage on reload. It verifies the round times out without an early prize.
* The Cucco tests (`proof/src/town-cucco-test.cjs`) use a continuous tap route for the first round and separate approach fixtures for ten rounds of pickup, flight, scoring and rewards. The focused results (`proof/src/animal-verified.log`) also cover market and street interactions.
* The related room tests (`proof/src/animal-related.log`) exercise the library quests, ranch, indoor fusers, henhouse and roof route, town bridge, shops and early town events. These are targeted checks with separately loaded rooms.
* The visual comparison script (`proof/src/animal-collision-review.cjs`) puts the USA background beside each 3D view. The actor records and movement tests verify position and contact independently of the backgrounds.
