# Optional routes through the Elemental Sanctuary

[Wiki](README.md) · [Passages](Passages.md) · [Bomb caves](Bombs.md) · [Mt. Crenel](Ascent.md) · [Cave of Flames](CaveOfFlames.md)

The earlier continuous Easy ×5 run recorded all 12 Deepwood Shrine chest flags and both Piece of Heart flags (79 and 82). It recorded seven Cave of Flames chests (24, 25, 38, 42, 50, 56 and 57). The separate optional route test (`proof/src/optional-early-test.cjs`) covers the six remaining Cave of Flames chests and repeats 56 to check the Silver Rupee. The [new Cave of Flames run](CaveOfFlamesWalkthrough.md) collects all 13 in one trip.

## What changed

The Easy arrow now points to the pushable block behind the west drop in room 16, the return current from the east shelf in room 20 and the Cane hole on the southwest island in room 23. The Cave of Flames pickup animation uses the Purple and Silver Rupees and the matching Kinstone half from the USA item subtype. Chest contents and save flags are unchanged.

| Room | Chest flag | Reward | Route checked |
| --- | --- | --- | --- |
| 8 | 39 | 50 Rupees | Walk across the filled Rollobite holes and leave north of the chest. |
| 9 | 41 | Kinstone 113 | Drop west of the cart, open the chest and reach the floor switch. |
| 16 | 44 | Kinstone 114 | Drop behind the blocks and push east to get out. |
| 16 | 45 | Kinstone 115 | Fire the Cane into the hole, launch to the shelf and cross east to room 23. |
| 20 | 48 | Kinstone 116 | Glide onto the east shelf and ride the return current to the exit into room 19. |
| 23 | 55 | Kinstone 117 | Chain the currents across the basin, collect the southwest chest and return via the Cane hole to the Big Key chest. |
| 23 | 56 | 100 Rupees | Glide to the southeast shelf and check the Silver Rupee award. |

The same test walks from Minish Village to the east bank, enters the house, speaks to the Forest Minish at (128, 88) and follows both return arrows to the village. It checks actor record 895308, USA message 33:14 and the restored elder objective.

A separate Easy ×5 input check reached the Kinstone chests in the rock crack, bean cave and ChuChu pot cave. In the water cave it used bombs to reach both side chests and the Piece of Heart, then returned to the ridge. In cave 38.3, the upper stair route (`proof/src/ascent-side-test.cjs`) now reaches the chest with three pushes west, south and west. The test reloaded with the reward, checked that it could only be collected once and returned to the mines path. The [full mountain checklist](CaveOfFlamesWalkthrough.md#optional-mountain-chests) also confirms the west, north, west route and the five Kinstone subtypes.

## Verification

Run `node src/optional-early-test.cjs` from the workspace. The test drives the game's Easy ×5 clock, movement destinations, interaction and Cane inputs. It starts from room fixtures with the required equipment and earlier puzzle state, including the filled holes in room 8. Each chest check reads its USA record, verifies the pickup message, display type and inventory change, serializes and restores the save, then checks that interacting again gives no duplicate. These are separate headless excursions. The test leaves the continuous run and its saves alone.

The following checks also passed. Run each name with `node src/<name>-test.cjs`. Some start beside an interaction, isolate a room with earlier puzzles solved or disable enemy encounters to check movement. The ROM tests read the supplied USA records directly.

| Area | Tests | Coverage |
| --- | --- | --- |
| Woods, Village, South Hyrule Field and Eastern Hills | `village-passages`, `lowland-passages`, `portal`, `bomb-caves` | 89 village and 32 lowland crossings, size changes, cracked rocks, Central Path shell chest, fountains and permanent bomb openings. |
| Deepwood Shrine | `shrine-passages`, `shrine-river`, `shrine-route`, `shrine-door` | 47 indoor crossings and restores, lily route, stairs, doors, blocks and warps. |
| Mt. Crenel and Melari’s Mines | `ascent-side`, `ascent-rom`, `crenel-rom`, `mountain-passages`, `mine-passage`, `guide-early` | 96 crossings and restores, ladders, both Minish side passages, merchants, fountain answers, Grip Ring funding and mine exit. The bomb suite also checks the six mountain chest awards from nearby positions. |
| Cave of Flames | `flame-rom`, `flame-hole-audit`, `flame-landing`, `flame-pillar`, `flame-mechanics`, `flame-passages`, `flame-drops` | 19 rooms and 38 collision layers, 21 holes, 31 marked jumps, 47 crossings, west ledge, switches, pillars, currents and failed landings. |
| Castle and Sanctuary | `sanctuary-rom`, `sanctuary-side`, `cellar-passages` | 11 rooms and 22 layers, cellar stairs, throne room, guest room and 10 castle NPC positions and dialogue before and after the infusion. |

## Later visits and limits

- **Grayblade** requires the infused sword. Return to Crenel Caves 38.16 to cover both switches simultaneously. See [Blade Brothers](DojoRooms.md) for the clone route, Piece of Heart, two 50-Rupee rewards and Roll Attack lesson.
- The [summit beanstalk](Beanstalks.md) and the additional exits excluded by the Sanctuary ROM check were outside these early routes. The two Castle Garden chest records at (40, 488) and (168, 488) could not be reached from the tested story approach. No access through closed terrain was added.
- After obtaining the Mole Mitts, face a patch of diggable ground in Melari’s Mines and press the Mitts button. Walk onto the uncovered prize to collect it. The [post-credits circuit](#post-credits-circuit) verified all eight locations.

## Post-credits circuit

The later Easy ×5 check used stops earned from the bedroom through the ending. It left the earlier fixture tests separate. The commands below run optional branches from those earned stops. They do not select a chapter or supply inventory.

| Route in `src/tour-mount.js` | What the inputs reached |
| --- | --- |
| `tourMountSmith();tourMineTreasure()` | Walked home from the field crest and matched Smith’s 22 and 82. In Trilby, collected Smith’s chest, bombed the cache and dug into the east tunnel. At Crenel’s base, collected the crack and bean cave chests and matched 99 for the 200-Rupee chest. The wallet capped at 999. |
| `tourMountTrilby();tourMountBase()` | Visited Percy, dug through Trilby’s west tunnel to Knuckle and shrank for the Forest Minish. Reflected the Scrub’s nut, uncovered the crack with the Gust Jar and matched its resident. Collected the Pieces of Heart in caves 8 and 5. |
| `tourMountCliffs();tourMountCross()` | Entered the hermit’s ledge from the summit, talked to him and dug through cave 20.0 for a third Piece of Heart. Pulled the summit mushroom, crossed the rain passage, pushed the upper cave blocks and entered Melari’s Mines. |
| `tourMountMine();tourMountGrayblade();tourMountCloud()` | Excavated eight items, matched the five miners, read the crest and used two Links to reach Grayblade. Collected his Piece of Heart and matched 12. Returned to the summit for the fifth Piece of Heart above Melari’s beanstalk. |

The continuous `tourMount()` branch from `townFullStock` to `em-full` took 35,850 simulation ticks and matched 33, 77, 63, 85, 99, 79, 67, 59, 26, 56 and 12. The friendly Scrub draws from the remaining shared pool, so 85 can change with earlier matches. Smith and the chest detour were checked separately from `round10`. The two branches overlap on 99. The [Goron wall](GoronCave.md) has its own route.

### Returning to Crenel

At the rock crack, the exit places tiny Link at (344, 84). A tap toward the portal at (280, 200) used to send him straight back through the opening. The tap route now avoids that return trigger unless it is the target. An earned arrival save was loaded, left idle for 45 ticks and used to enter deliberately, exit and tap back to the portal.

The rock crack and three mine interiors use a full-size player model inside Minish spaces. The Forest Minish and miners now recognize Link there. This lets Melari open the [summit beanstalk](Beanstalks.md) with fusion 26.

### Buried items in Melari’s Mines

The USA Mitts interaction uses the front offsets at `08007DF4` and filter 13. Soil types 9 and 10 point to entries 36 and 40 at `080047F6`, which change the struck tile to 26 or 27. ItemOnGround mode 7 then reveals the item. These changes apply to the mine floor. Cracked blocks, the three-tile tunnel dig and the earlier story route retain their own rules.

| Prize | USA room coordinates in pixels |
| --- | --- |
| Red Kinstone 110 | (328, 328) |
| Blue Kinstones 113 and 114 | (232, 232) and (216, 72) |
| Green Kinstone 116 | (408, 504) |
| Four 20-Rupee prizes | (504, 72), (648, 120), (616, 520), (168, 488) |

Approach (616, 520) from the north because of the south wall. All eight pickups were earned by digging and walking. Reloading after collecting them and digging again at the red Kinstone did not award another piece.

Run `node src/mountain-tour-review.cjs` with the local earned stops to regenerate the comparison sheet (`proof/src/mountain-tour-comparison.png`). The left column uses static USA backgrounds. The right column shows the live crossing, Minish partners and the mine floor before and after digging. Room decorations differ from the handheld backgrounds.
