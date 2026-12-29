# From the Fortress of Winds to the Temple of Droplets

[Chapter 4 walkthrough audit](DropletsWalkthrough.md) · [Three library books](LibraryBooks.md) · [Optional routes](DropletsWalkthrough.md#42-overworld-extras)

[Play locally](../src/index.html) · [Fortress of Winds](FortressOfWinds.md) · [Library books](LibraryBooks.md) · [Swimming and diving](Flippers.md) · [Cave mechanisms and Temple foyer](DropletsEntry.md) · [Inside the Temple](TempleOfDroplets.md)

Start at **75 · Ocarina of Wind** in Inventory → Chapters if you have reached the rooftop. [Equip the Ocarina on X](ControlsReference.md#equip-an-item-on-x) in Inventory or Settings. Resume at full size in Wind Ruins, press **X** on the controller or touchscreen (**H** on the keyboard) and choose **Lake Hylia**. The lake destination becomes available on the first flight. Other destinations depend on activated Wind Crests.

## Easy mode

After you get a borrower’s name, the arrow leads out of the library. It points to the water before each fireplace if Link has an empty bottle. In the houses it follows the route up the ladder and across the shelf. When a book falls, grow back to full size to collect it from the floor.

In Dr. Left’s rafters (`proof/src/guide-library.png`), clear the dust over the marked panels with the Gust Jar. Charge the sword, step onto the first panel and follow the arrow to its partner. Move both Links onto the book’s left edge, then leave by the north opening. In the two sealed trials, the arrow follows a living enemy and switches to the reward chest after the fight.

The book checks (`proof/src/library-books-test.cjs`) cover the town crest, library roof, water, ladders, rafter panels, exit and cabin book. The trial checks (`proof/src/droplets-quest-test.cjs`) cover the mushroom crossing, guardians, chests and return door. Run `node src/guide-library-review.cjs` to compare Normal and Easy at 5× in an isolated browser profile.

## Walkthrough

| Chapters in Inventory | What to do |
| --- | --- |
| 76 · Lake Hylia | Zeffa drops Link at (168,440). Go south to the stump at (184,496), shrink with **R**, then go north to the crack at (200,408). |
| 77 · The Lost Elder | Speak to the Forest Minish to open the library. You can also offer red half 110 to reveal the Western Wood tree. Grow at the same stump and go back to town. Fly if the town crest is active. Otherwise cut the bushes at the west edge of the landing, jump down and cross the ranch via the stable. Enter the library at (360,168). On the roof, turn over the jar with the Cane of Pacci, shrink, go back inside through the rooftop entrance and enter the gap at (72,52). Speak to Jotori, then return to the ground-floor librarian at full size. |
| 78 · Overdue Books and 79 · A Hyrulean Bestiary | Look for Ezlo’s clue and the note at Julietta’s. Speak to her next door. Put out Romio’s fireplace with bottled water. Use the Minish route through the chimney and across the washing line. Avoid the cat and climb the west ladder at Julietta’s and push the book off. Grow to pick it up. Return the volume and ask the librarian about the next borrower. |
| 80 · Dr. Left and 81 · Power Bracelets | Shrink at the café, cross the narrow plank and [talk to the dog](LibraryBooks.md#the-cafe-and-the-dog). Grow again. Visit Dr. Left and put out his fireplace. Shrink at the carpenter’s house. Cross Dr. Left’s house and the house with the red roof to reach the fountain at (372,402). Use the [Cane opening](DropletsEntry.md#reaching-the-power-bracelets) and defeat the four Mulldozers in the north chamber. Open the chest at (136,104). Use the west door, jump down past the two rock columns and take the south passage back to the fountain. |
| 82 · Legend of the Picori | Return to Dr. Left’s house. Move the shelves to reach the rafters, clear the dust with the Gust Jar, charge the infused sword and put both Links on the book. Retrieve the fallen book at full size. Return it and ask for the last clue. |
| 83 · Mayor Hagen and 84 · A History of Masks | Visit the mayor. Dash into the north wall to knock down [the four masks](LibraryBooks.md#the-four-masks). Turn the jar with the Cane, shrink, then speak to the Minish for the map marker. Take the southeast ranch shortcut to the southwest shore, then continue south into Minish Woods. Use the Mole Mitts at (504,243). Dig north, east and north again to reach the ladder at (584,392). Climb out at Lake Hylia (328,856). Follow the shore east and use the steps near (536,888). Dash into the tree at (680,720), shrink and enter the passage at (680,798). Use the Gust Jar to [ride the lily pads](Flippers.md). Shift the case in the cabin, knock the book down and collect it at full size. |
| 85 · The Bookshelf | Return the third volume. Watch Sturgeon restore the books. Shrink on the library roof, talk to Jotori for 50 Rupees, climb the completed shelf path and enter the book house. |
| 86 · Librari’s Test | Speak to Librari. After the trap drops Link into the passage, push the first movable block west and the second south. Take the south passage. Face west from the east bank at (152,88) and hold **F** until the mushroom pulls Link across. Go west, then north and defeat both Scissors Beetles. Stun them with the Boomerang or attack from the side or after they throw their claws. |
| 87 · Flippers | Open the chest at (216,40). Swim south through the west channel. The waterway returns Link to town at (226,88). Swim east, grow at the library jar and play the Ocarina. |
| 88 · The Lake Shrine | Cut through the bushes at the north edge of the Ocarina landing and jump down. Head for the water and swim to the ice island at (296,392). Step into the shallow ring and press **R**. Ezlo’s spell sends Link through the opening directly into the Temple. |
| 89 · Temple of Droplets | Land at (264,200) on the upper floor. Descend the central stairs and try the sliding ice. To leave, step off the entry pad and walk back onto it. The lake return lands at (296,424). |

Each numbered chapter records the first checkpoint at that stage. Replaying a chapter uses the book, furniture, equipment and active fight from that save. **Resume furthest progress** returns to the latest saved point in the furthest chapter.

## Source and verification

The town import (`proof/src/town_rooms.py`) and Temple import (`proof/src/droplets-entry.py`) use the supplied USA cartridge. Dialogue is addressed by group and message number. The lake introduction starts at `72:1`. Librari’s `74:34`, `74:36`, `74:37` and `74:38` surround the scripted move to (120,128), left and right looks, and trap reveal. The two short turns last 20 frames each. The south-facing pause lasts 60 frames. The reveal holds for 240 frames before Librari’s last message. Ezlo’s passage and Flippers messages use `11:22` and `11:109`.

In Lake Woods Cave (`proof/src/flippers-cave.py`), four buried Like Likes and a Rupee Like occupy their original positions. Use repeated inputs to break free before a Like Like takes the shield. Defeating the thief returns the shield. The theft and recovery use `5:120` and `5:121`. The [Mysterious Wall](LibraryBooks.md) at (776,376) is optional.

The [two encounters](../src/droplets-caves.js) use the USA trigger rectangles, enemy records, door positions and chest records. The west door of the bracelet chamber opens after victory. Both fights restore the closed gate and living enemies on reload. Death restores the party and places Link inside the chamber. Opening one chest leaves the other trial independent.

The 3D scenes reuse local LA and EOW meshes, materials, rigs and clips. The lake island uses the carved LA rock and ice-block material. The Scissors Beetles adapt the LA Hidy rig with the project’s detachable Scissors Jaw meshes, and the Sluggulas use the red Zol rig. These enemy motions, damage windows, camera framing and transitions are browser adaptations. The comparisons below check the rooms against the supplied USA images. They do not establish frame-by-frame emulator parity.

* Lake crest ledges (`proof/src/droplets-ledges.png`) · Lake Minish and Librari (`proof/src/droplets-route-0.png`) · Library rooms, puzzles and shelving scene (`proof/src/library-books-comparison.png`)
* Guardians and mushroom (`proof/src/droplets-route-1.png`) · Swimming and lily pads (`proof/src/flippers-comparison.png`)
* Island, cabin and ice blocks (`proof/src/droplets-route-2.png`) · Temple entrance (`proof/src/droplets-temple.png`) · Landing pad (`proof/src/droplets-centre.png`)

**Local checks.** All 40 selected regression suites passed, including Ocarina travel (`proof/src/fort-fast-test.cjs`), both lake drops and the swim from the crest (`proof/src/droplets-ledges-test.cjs`), the book quest (`proof/src/library-books-test.cjs`), the cave approach (`proof/src/flippers-approach-test.cjs`), the trials and chapter replay (`proof/src/droplets-quest-test.cjs`) and the Temple landing (`proof/src/droplets-entry-test.cjs`). The quest test compares 62 message entries with the supplied USA translation, including control codes. The tests use linked sections and saved starting states. The long cabin approach isolates movement from combat. Separate checks cover real sword contact, enemy damage, shield theft and recovery, death inside each locked chamber, and the west ledge landing at (264,136).

Continue from the entrance through [the Temple of Droplets](TempleOfDroplets.md) to the Flame Lantern, Big Octorok and Water Element. After **101 · Temple Cleared**, follow the [route to the Palace](PalaceApproach.md) and [recover the Wind Element](PalaceOfWinds.md).
