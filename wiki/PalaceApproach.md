# From the Water Element to the Palace of Winds

[Play locally](../src/index.html) · [Temple of Droplets](TempleOfDroplets.md) · [USA map records](SkyMaps.md) · [Scenery comparisons](SkyArt.md) · [Controls](ControlsReference.md) · [Walkthrough audit](PalaceWalkthrough.md)

Continue from **101 · Temple Cleared** in Inventory → Chapters. Step onto the warp at (264,200) in the boss room. These **24 chapter starts** take you to **125 · Palace of Winds**. Continue through [the dungeon](PalaceOfWinds.md) for the Wind Element or return to Veil Falls from the roof.

Coordinates below use USA pixels relative to the current room. North is up. The numbers here match Inventory, including when you import an older save.

## Return to the Elemental Sanctuary

| Chapter | What to do |
| --- | --- |
| 102 · Gustaf’s Call | On the island in Lake Hylia, listen to Ezlo and King Gustaf. Check the mark on the map. Use the Ocarina if you have activated the Hyrule Town crest, or swim back toward town. Leave through the north gate. Cross North Hyrule Field to the castle. |
| 103 · Back to the Sanctuary | Follow the west garden route below. In the cellar, use the central passage at (280,456). Go north across the courtyard and through the hall. Approach the sword pedestal at (232,312) and press **E**. |
| 104 · Three Links | The Water Element joins Earth and Fire. The sword can now make two copies of Link. Go south through the hall and courtyard. Take the west exit from the cellar, retrace the tunnels and leave the garden to the south. |
| 105 · The Western Path | Bomb the cracked stone at (344,264) west of the castle. Take the recessed stairs at (280,244). Form a vertical line on the three panels, push the broad stone west and climb the west ladder. Leave the field at (4,80). |

**Garden route.** Go southwest around the patrols, then north through the hedges. Cut the centre bush of the group of nine at (104,104). Use the ladder at (104,116), follow the passage north and go east. Step onto the switch at (168,72) to open the shutter. The [patrol and tunnel notes](SkyMaps.md#the-second-visit-to-castle-garden) describe capture and re-entry.

**Making three Links.** In the field cave, charge the sword with **Space** at (216,72). Keep holding it while walking south across all three panels to (216,104). With the copies lined up, step west and press **E** three times against the block. Go around the south end of the stone to the west stairs. The earlier two-Link puzzles keep their original formations.

## The road to the Palace

| Chapters | Walkthrough |
| --- | --- |
| 106–110 | [Royal Valley](RoyalValley.md) covers the forest signs, Dampé’s house, the stolen Graveyard Key, the gate and the three grave switches. The main maze route is north, west, west, north, east, north. |
| 111–114 | [Royal Crypt](RoyalCrypt.md) covers the Gibdos, the mushroom pit, two three-Link puzzles and the tomb audience. King Gustaf gives Link a gold Kinstone and sends him back to the cemetery. |
| 115–118 | [Veil Falls](VeilFalls.md) covers the Source of the Flow, dark caves, climbing walls, Wind Crest and summit current. See the [ascent detours](VeilFalls.md#optional-paths-on-the-ascent) for the shell chests, block puzzle, buried Rupees and waterfall passages. |
| 119–121 | [Cloud Tops](CloudTops.md#a-route-through-all-five-clouds) gives a circuit through the cloud banks, five matching Kinstones and two Piranha battles. Dig with **N**. Tap a nearby white current to launch, then tap a destination to steer. **E** or **Space** ends the glide early. |
| 122–125 | [Wind Tribe Tower](CloudTops.md#reaching-the-palace) covers Siroc, Hailey, the rooftop current and the first Palace room. Drop back through (616,88) to return to the tower. |

**Crossing the field on the return trip.** Take the forest path south from the cemetery and leave the valley to the east. Follow the west ridge south and drop at (88,400). Pull the lever at (56,456) if the bridge is retracted. Drop again at (88,496) and cross east. Bomb the rocks at (888,168) and (904,168) on the far side of the field. The east edge near (1000,104) leads to Veil Falls at (8,632).

**Optional trips.** The area guides include the other graves, the fairy spring, Veil Falls digging passages and the early Wind Tribe visit for Gregal’s rescue. The Wind Crests at Veil Falls and on the upper cloud island unlock separate Ocarina destinations.

## Verification

Run the following checks from the workspace root with Node. The movement tests load the game scripts, exercise input and inspect checkpoints. Several tests begin at recorded intermediate states so they can isolate a particular puzzle or replay condition.

| Check | Coverage |
| --- | --- |
| sky-rom-test (`proof/src/sky-rom-test.cjs`) | 41 rooms, both tile and collision layers, actors, tile entities, exits, scrolls, falls and selected USA text banks. The 881 bank entries include unused branches. |
| sky-story-rom-test (`proof/src/sky-story-rom-test.cjs`) | 3 scene actors, 16 tracks, 283 commands and 5 text references. The extractor (`proof/src/sky-story-rom.cjs`) follows the scripts for the lake, pedestal, sword, player and floating Water Element. |
| sky-story-test (`proof/src/sky-story-test.cjs`) and sky-garden-test (`proof/src/sky-garden-test.cjs`) | Temple exit, old island save, vision, patrols, capture, tunnels, second infusion, cellar return, field stairways, crests and chapter replay. |
| sky-valley-test (`proof/src/sky-valley-test.cjs`) and sky-crypt-test (`proof/src/sky-crypt-test.cjs`) | Both maze routes, crow and grave events, six linked crypt rooms, sealed combat recovery, the tomb reward and the west field drops. |
| sky-veil-test (`proof/src/sky-veil-test.cjs`) and sky-cloud-test (`proof/src/sky-cloud-test.cjs`) | 36 directed Veil Falls passages, summit lift, five fusions, tower dialogue, Palace landing, return to the summit and Gregal’s alternate branch. |
| sky-veil-walkthrough-test (`proof/src/sky-veil-walkthrough-test.cjs`) | Red Wisp, Gust Jar, Blue Leevers, two bomb walls, both three-Link pushes, four-stone return, buried treasure, two paths to the 100 Rupees, Gale’s waterfall and Splitblade’s entrance. |
| sky-actors-test (`proof/src/sky-actors-test.cjs`) | Nine rigged enemy types, damage from melee and projectiles, defeat and revival, chest persistence and three kinds of jar. |
| sky-browser-test (`proof/src/sky-browser-test.cjs`) | Runs the playable page in an isolated Chromium profile. Checks the lake map pin and Inventory’s chapter 102, then saves a Palace checkpoint, reloads the page and checks chapter 125. |
| sky-art-test (`proof/src/sky-art-test.cjs`) and [comparison sheets](SkyArt.md) | Scenery and rig checks across the 41 room records, plus 23 paired views. |

For example, run `node src/sky-story-test.cjs` to check the temple exit and sword ceremony. Run `node src/sky-cloud-test.cjs` for the continuous summit, tower and Palace round trip.

## Fidelity and remaining work

For the script data behind the five cloud fusions and the tower, see the 20 Cloud Tops command lists (`proof/src/sky-cloud-scripts.cjs`). The valley test (`proof/src/sky-valley-test.cjs`) reads the cartridge for the crow scene and all five key landings.

The map importer (`proof/src/sky_rom.py`) reads the supplied retail USA ROM and checks its identity against the project’s tmc-master files. The browser uses the USA grids, masks, actor records and message identifiers. The game places LA and EOW models above those grids. The comparison PNGs stay outside gameplay.

Cartridge data checks and scripted route tests do not establish frame-by-frame equivalence of 3D combat, flying, patrol sight, camera movement, motion or cutscene timing. The guard expulsion includes a one-pixel recovery step. The northeast ranch transfer moves Link 16 pixels into water after the recorded arrival. Both leave the collision grids intact.

Three disconnected Crypt layouts have no playable link. The [Biggoron and Mirror Shield quest](GoronCave.md), [Splitblade’s dojo](DojoRooms.md) and [waterfall behind fusion 19](VeilFalls.md#returning-after-a-fusion) have separate routes. The [next chapter guide](PalaceOfWinds.md) begins in the entrance room.
