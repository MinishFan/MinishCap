# Deepwood Shrine and Fortress of Winds

[Shrine walkthrough](DeepwoodWalkthrough.md) · [Fortress walkthrough](FortressWalkthrough.md) · Before and after (`proof/src/shrine-fort-design.png`)

## What to look for

In [Deepwood Shrine](Deepwood.md), the entrance leaf and the stones around the stairs catch cool blue light. The doorposts carry paired brass lamps around their original crystals. Warm light falls across the floor near the standing torches. The low wall in the statue room still leaves the switch and both statues in view. Inside the barrel, the warmer planks move between fixed steel ends.

In the [Fortress of Winds](FortressOfWinds.md), green stone marks the lower galleries. Upper paths are honey-coloured. The woven gold trim follows the tops of the permanent walls. Turquoise caps mark individual piers. The brighter sand and the loose clods remain distinct on the way to the Mole Mitts passages. Lamps frame the stair arches and roof inscription.

## Walkthrough references

* The passage between blocks and the stairs in [Puissance-Zelda’s Caverne Flagello](https://www.puissance-zelda.com/4-Links_Awakening/solution/107-La_Cave_Flagello) suggested making exits and the floor beneath them recognisable even in a room full of repeating stone.
* The statue passages and raised blocks in [Le Temple du Masque](https://www.puissance-zelda.com/4-Links_Awakening/solution/118-Le_Temple_du_Masque) and [Zelda Dungeon’s Face Shrine](https://www.zeldadungeon.net/links-awakening-walkthrough/face-shrine/) informed the contrast between the floor, movable objects and wall tops.
* [La Tour du Vautour](https://www.puissance-zelda.com/4-Links_Awakening/solution/120-La_Tour_du_Vautour) uses pillars, drops and changes in elevation as landmarks. The fortress pairs a change in stone colour with its existing two heights and leaves the original drop arrows in view.

## Assets and scope

The [shrine renderer](../src/shrine-art.js) shades the existing terrain vertices from the fixed walls, doors and lamps at room load. The [fortress renderer](../src/fort-art.js) also fits the supplied LA Tail Cave stone mesh and Armos Shrine relief atlas to existing wall and pillar caps. The lamp export (`proof/src/temple_rom.py`) combines LA’s `ObjDungeonStandLamp` and an EOW brass loop adapted from `MinisterLeft`. All light and trim here are visual. The game still uses its existing USA door coordinates, puzzle and interaction records.

This comparison covers 20 Deepwood interiors including the barrel and boss room, plus 31 fortress rooms including four outer sections, both Mazaal interiors and the roof. The outdoor shrine approach, the fortress entrance hall and the two Armos interiors use other renderers.

## Verification

* The comparison test (`proof/src/shrine-fort-design-test.cjs`) found identical ground geometry, active masks, room records and walking heights (`proof/src/shrine-fort-design-layouts.log`) in all 51 rooms against version 32. It sampled 17,522 cells and 97,784 quarter-tile heights including both Deepwood layers.
* The gameplay checks (`proof/src/shrine-fort-design-checks.log`) cover 221,568 Deepwood movement and height samples, 425 fixtures, 40 treads, six stair exits and 47 passage checks. The fortress ROM test checks 66 layers, including the two Armos rooms, against the USA cartridge. The route and retry checks include 200 crossings, 203 reloads, 18 ledge markers and 36 keyboard and tap jumps.
* The final checks (`proof/src/shrine-fort-design-final.log`) repeated the floor, statue, door, roof and ledge tests after adjusting the lamp height and the width of the trim.
* The Edge comparison (`proof/src/shrine-fort-design-review.cjs`) restores the same positions and camera in each client across ten views (`proof/src/shrine-fort-design-thumb.png`). The left column uses version 32. The right column uses the working copy.

To repeat the geometry or Edge comparison, extract the version 32 ZIP (`proof/release/The-Minish-Road-v32.zip`) into a separate folder. Set `PICORI_RELEASE` to the absolute path of the folder containing its `index.html`. Otherwise the scripts use the latest build in `release/staging`. Leave `SHRINE_REUSE` unset to render the left column again.

The total number of packed scenery batches across the 20 shrine rooms changed from 615 to 668. Across the 31 fortress rooms it changed from 385 to 539. These totals count all rooms before visibility culling. Frame rates on physical mobile devices were not measured.

*Matched views of the shrine interior, barrel, statue puzzle, water, fortress galleries, sand, stairs and roof* (`proof/src/shrine-fort-design.png`)
