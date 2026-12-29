# White Sword route and Elemental Sanctuary maps

The post-Gleerok visit uses its own room identifiers. The festival escort, the attack in the garden and the prologue guest room retain their own actor lists and checkpoints.

## Descent from Melari’s Mines

Leaving the west passage puts Link outside at USA pixel (188, 312), still Minish-sized. Grow at the stone portal using **R**. With the White Sword, the objective marker guides Link downhill.

| Room | Action | Target in room pixels |
|---|---|---|
| `flameGate` | Grow at the west portal | (56, 264) |
| `flameGate` | Walk south through the gap in the rocks | (40, 334) |
| `flameGate` | Descend the ladders and cross the southern edge | (120, 604) |
| `ridge` | Take the west ledge | (316, 86) |
| `ridge` | Descend the ladder and green vine | (280, 364) |
| `crenel` | Jump from the open southern ledge | (248, 382) |
| `crenel` | Follow the trail east into Trilby Highlands | (1004, 408) |

`descent` in [ascent.js](../src/ascent.js) checks the exposed cliff strips at x 32–47 on the upper shelf and x 224–255 at the base. Both rows of type 428 retain collision 15. Walking south or tapping the edge starts a one-way jump over those cells. Link lands at y 392 or 434 on a checked walkable surface and saves there. Standing on the lip or pushing north from below cannot trigger the jump. The middle ledge uses the existing Grip Ring route. The two vine flags, both Elements and the White Sword carry through the descent. The 3D jump arc and touchdown are adapted to the local terrain heights.

Run `node src/crenel-descent-test.cjs` to follow the objectives from the mine exit through Trilby using the normal game loop. It checks both input paths, reverse collision and resuming from the two landings. `node src/ascent-test.cjs` checks the earlier climb and seven chapter starts. The side-by-side comparison (`proof/src/crenel-descent.png`) uses the live White Sword award and three jumps. Recreate it locally with `src/test.html?descent=1#road`.

## Castle and sanctuary data

`proof/src/sanctuary_rom.py` reads the supplied retail USA ROM and `tmc-master` tables. Run `python src/sanctuary_rom.py` from the workspace to rebuild [sanctuary-rom-data.js](../src/sanctuary-rom-data.js). Room coordinates and transfer boxes below are in GBA pixels. Each room retains its upper and lower metatile IDs, type grids and collision bytes. The PNG in each record is a 2D reference for comparison.

| USA area and room | Local ID | Dimensions | Principal connection |
|---|---|---|---|
| 3.6 | `castleNorth` | 1008 × 800 | North town exit arrives at (504, 792). The castle gate is at (504, 56). |
| 7.0 | `castleGarden` | 1008 × 528 | Enter at (504, 520), then cross (504, 40) to the entrance hall. |
| 128.0 | `castleEntry` | 432 × 592 | Arrive at (216, 520). The west staircase at (72, 216) leads to the cellar. |
| 128.1 | `castleHall` | 496 × 528 | Northern hall between the entrance and throne room. Both upper stairwells lead to the cellar. |
| 128.2 | `castleThrone` | 272 × 352 | King Daltus, Minister Potho and stone Zelda. The east side leads to the guest room. |
| 128.3 | `castleCellar` | 560 × 736 | West staircase arrives at (136, 648). The passage at (280, 456) leads to the courtyard. |
| 128.4 | `castleGuest` | 272 × 240 | Castle Maid at (88, 80). Return west. |
| 129.0 | `sanctuaryGate` | 272 × 432 | Arrive at (136, 384). Approach the doorway at (136, 56). |
| 120.0 | `sanctuaryHall` | 400 × 560 | Arrive at (200, 488). The north seam shifts room coordinates by (+32, +640). |
| 120.1 | `sanctuary` | 464 × 640 | Pedestal at (232, 312), switches at (200, 552) and (264, 552). |
| 120.2 | `stainedGlass` | 304 × 352 | Later visit. The northern transfer remains locked for the two-element sword. |

The importer reads conditional actor lists for the first visit after clearing the Cave of Flames. USA message bank and line numbers are stored alongside each speaker as `dialogue`. The two royal actors also have an `after` branch for the infused blade.

| Speaker | Initial bank and line | After infusion |
|---|---|---|
| Four garden guards | 16 / 63 | Unchanged |
| Entry guards west and east | 19 / 43 and 19 / 44 | Unchanged |
| King Daltus | 19 / 41 | 19 / 46 |
| Minister Potho | 19 / 42 | 19 / 47 |
| Stone Zelda | 16 / 113 | Unchanged |
| Castle Maid | 16 / 97 | Unchanged |

The source for the royal branches is the pair of tables at USA offsets `0x1104F8` and `0x110650`. The guard selection follows `guardWithSpear.c`. The separate `residents` lists for mine rooms 16, 17 and 18 retain their own script pointers and post-forging dialogue.

## Script regions and tile changes

| Event | USA offset | Centre | Horizontal and vertical radii |
|---|---|---|---|
| Courtyard doorway | `0x12D70` | (136, 72) | 48, 48 |
| Sanctuary introduction | `0x13CA6` | (232, 488) | 128, 64 |
| North Hyrule Field reunion | `0x14FCC` | (504, 160) | 64, 32 |

The inner door closes north of y 576 across cells (13–15, 36) using type `0x4022`. The cloning lesson uses the y 208 restriction from `0x14012`. The garden changes four guard cells to `0x4072`. North Hyrule Field has a six-cell west bridge and a two-way seam to Trilby. Its later reunion records include five waves of temporary stones from `roomInit.c`, the Vaati and Ezlo script actors, and two spear enemies at (440, 328) and (568, 328). These records document the USA event data separately from the playable chapter endpoint.

## Independent checks

`node src/sanctuary-rom-test.cjs` selects the local USA cartridge by the repository SHA-1, decompresses the room layers independently and compares them with the exported arrays. It also checks list membership, positions, messages, map connections and changed cells against raw offsets.

The check passed for 11 rooms, 22 layers, 24,804 collision cells, 76 actor records, 27 script pointers, 13 NPC dialogue branches, 16 tile entities, 19 transfers, 10 directional seams, five trigger thresholds and 29 changed cells. Seventeen side exits lead outside this set of rooms and are omitted. These checks cover source data. They do not measure frame timing, 3D appearance or completion of later chapters.
