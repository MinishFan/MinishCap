# Deepwood Shrine

[Walkthrough audit and local fixes](DeepwoodWalkthrough.md) · Continuous new-game test (`proof/src/deepwood-walkthrough-test.cjs`) · Puzzle comparison (`proof/src/shrine-puzzle-comparison.png`)

[Combat doors and retry positions](ArenaRetries.md#deepwood-shrine) · Death and reload checks (`proof/src/shrine-retry-test.cjs`)

[Play](https://minishfan.github.io/MinishCap/) · [Wiki](README.md) · [Entrance from Minish Village](Village.md) · Room comparisons (`proof/src/shrine-comparison.png`) · Enemies (`proof/src/shrine-fight.png`) · Boss comparisons (`proof/src/shrine-fight-game-test.png`)

The dungeon starts at the entrance statue. After the boss, the exit warp starts the [return to Minish Village](Village.md#return-to-minish-village) and Gentari’s second meeting. An existing entrance save works. In **Inventory → Chapters**, **Deepwood Shrine** starts at the approach. **Rolling barrel**, **The Gust Jar**, **Underground river**, **The Big Key**, **Big Green Chuchu**, **Earth Element** and **Gentari’s passage** unlock as you reach them.

*Four original tile layers beside the playable scenes* (`proof/src/shrine-play.png`)

## Carved stone

Entrance hall, Mushroom Crossing, Compass chamber and sanctum (`proof/src/shrine-stone.png`) · Webbed stairs, west gallery, river gate and boss chamber (`proof/src/shrine-gallery.png`) · All 20 rooms beside the USA maps (`proof/src/shrine-comparison.png`)

The pillar caps carry the same four-leaf carving as the [outdoor steps](Village.md#shrine-approach). A woven band runs along the inner edges of the walls, including the diagonal corners. Low borders follow each raised stairway. The waterfall stays open for the lily pad, and the barrel keeps its wooden interior.

| Location | What to look for |
| --- | --- |
| Entrance hall, sanctum approach, east gallery and Compass chamber | A single pair of carved pillars frames each of the six stairs between floors. The entrance webs still cover their original openings. |
| Rolling barrel, Mushroom Crossing, west gallery and river gate | Five climbs have eight separate stone treads each. The west gallery stair rises east. The river landing has a clear path to the water. |
| Upper and lower passages | The stairs follow the original continuous walking slope. The deck, passage below it and collision masks on both layers are unchanged. |

Open the local first comparison (`proof/src/shrine-comparison.html#stone`) or second comparison (`proof/src/shrine-comparison.html#stone2`) to render the current build alongside the saved views. The village overview (`proof/src/village-design.png`) now uses the same entrance hall and puzzle objects as the game.

### Floors, doors and blocks

Floor and block comparison (`proof/src/shrine-floor.png`) · Gate comparison (`proof/src/shrine-gates.png`) · Side doors against the USA maps (`proof/src/shrine-sides.png`)

The 19 stone rooms use beveled flagstones and fine mortar lines. A woven gold border follows connected areas of carved flooring. Look for the leaf crest in the entrance and the worn markings in the boss room. The upper walkways use the same stone at their original heights. The rotating barrel keeps its wooden floor.

| Marking | Meaning |
| --- | --- |
| Stone frame with brass edge | A shutter opens when its room condition is met. The trim moves with the gate. |
| Small keyhole or boss seal | Spend a Small Key or the Big Key at the matching door. Side doors also show the lock from above. |
| Gold-edged leaf | Push the block into an open cell. |
| Paired arrows | Push along the marked axis. |
| Dark diamond | The block is fixed. |

The [art code](../src/shrine-art.js) uses the Link’s Awakening stone atlas and the supplied ObjClosedDoor, ObjLockDoor, ObjBossDoor and ObjSquareBlock meshes. The [puzzle code](../src/shrine-puzzles.js) still decides where each block can move, when to consume keys and which gates are solid. Render the floors (`proof/src/shrine-comparison.html#floor`), gates (`proof/src/shrine-comparison.html#gates`) or side doors (`proof/src/shrine-comparison.html#sides`) to compare the current game.

## Controls

| Action | How to play |
| --- | --- |
| Walk, run and roll | Use WASD or arrows, hold Shift to run and press X to roll. Click or tap the floor to walk. |
| Use an object | Stand beside it and press E or Enter. The prompt shows what Link can do. Press E again for each tile of a push. |
| Pull a statue or large pot | Stand where you want the object to go, with space behind Link. Hold Shift and press E, or tap Pull. A blocked push can also turn into a pull. |
| Spring across water | Use E on a mushroom. In the west gallery, Shift + E or Long jump reaches the upper bank. |
| Use the Gust Jar | Hold F and aim with movement keys. Release to fire. With a pointer, hold the Gust Jar button and drag to aim. The jar becomes available in the shrine when collected. |
| Ride a lily pad | Pull it closer with the jar. Use E to board and to step ashore. Release a gust facing **away** from your destination. Short puffs help with turns. |
| Read the map | Open Inventory with I, J or Escape and choose **Dungeon map**. Check the Small Key count, Big Key, Map and Compass below the floor buttons. Switch between 1F, B1 and B2. The Map reveals unexplored rooms. The Compass marks unopened treasure and the boss. |
| Get advice | Press Q for the room hint. Defend with G and swing the sword with Space. |

Inventory (`proof/src/menu-inventory.png`) · Three-floor map (`proof/src/menu-dungeon.png`)

## Clay jars

Compare the eight action frames (`proof/src/jars.png`) · Render the sequence (`proof/src/test.html#jars`)

Stand beside either clay jar on the west side of the entrance hall. Face the direction you want to move it.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Push one tile | Shift + E | Push |
| Lift and carry | E | Tap the jar or Lift |
| Throw in the direction Link faces | E or Space | Throw |
| Break with the sword | Space with empty hands | Slash |

A push needs a free tile on the same level. A wall stops a thrown jar’s forward motion. It falls and breaks when it lands. Sword strikes break jars at blade contact. A heart jar restores one heart when it breaks. The current room checkpoint keeps moved and broken jars. They reset on a fresh visit.

The [fixture code](../src/shrine-puzzles.js) uses 54 distinct small jar positions from 57 records across 11 rooms. Seventeen positions contain a heart. The large pots used for pressure switches retain their push and pull controls. In tight spaces, E favors the puzzle object. Tapping the small jar selects it directly. Loose rocks still resist sword strikes.

## Heart pickups

Before and after the first piece (`proof/src/heart-refill.png`) · Run the comparison (`proof/src/test.html#heart-refill`)

A heart from an enemy or pot restores **one heart**. A Fairy, a Piece of Heart or a boss Heart Container refills all hearts. The fourth piece and the boss Heart Container raise Link’s maximum before the refill, so the new heart is full immediately. Compare all four pickups (`proof/src/healing-comparison.png`)

The route test (`proof/src/shrine-route-test.cjs`) collects the pieces at (200,68) in `d5` and (232,52) in `d1` with one heart remaining. The combat test (`proof/src/shrine-fight-test.cjs`) checks an enemy drop. The gameplay test (`proof/src/shrine-fight-game-test.cjs`) checks a pot and the boss reward. It also starts a checkpoint with three pieces to verify the fourth piece, the on-screen hearts and the pickup flag after a reload.

## Route and puzzles

1. **Entrance and torches.** Move the middle statue sideways. Go north, step on all four switches, open the chest between the torches and unlock the north door. Pull the lever at the northeast wall. Cross the new bridge and stand east of the island mushroom. Face west and use it to land on the west bank. Continue north.
2. **Barrel.** Go up the east stairs and step on the switch. Enter the southeast hatch, cross to the northwest hatch and go up the west stairs. Move the statue left onto one plate and stand on the other to burn the second vine. Re-enter the barrel. Walk north or south along the middle to turn it. Move sideways toward the open hatch when it lines up. Leave through the southwest hatch and take the west exit.
3. **Map and second key.** Make a long mushroom jump to the north bank, climb the steps, open the Dungeon Map chest and drop off the south end of the upper walkway. Make a short jump to the middle bank and go west. Push the large pot east onto the switch to extend a bridge. In the next room, push both statues inward. Once the chest appears, pull one statue back twice to reach it. Collect the key and backtrack across the mushroom gap.
4. **East wing.** Enter the southwest hatch, roll the barrel and leave through the northeast hatch. Unlock the east door. Spring south to the islands, press the west switch, then spring south again and leave east. Pull the right statue east three squares, past the switch. Go around the divider and push the left statue east five squares onto the switch. Leave it there to hold the door open. Defeat all three Mulldozers. Wait for the Small Key to land, collect it and leave west.
5. **Madderpillar and Gust Jar.** Climb the middle stairs, go north and drop from the raised path. Go west and press the southeast switch in the dusty room to open the south shortcut. Unlock the west door. Strike Madderpillar’s head, reach its exposed tail during the stun and attack. Avoid its rush and repeat. Open the large chest for the Gust Jar.
6. **Optional treasure.** Vacuum the south web for a Piece of Heart. Clear the east web to return to the dust hall. Uncover the switches under the dust for two chests and a blue warp. The warp at the entrance leads to the second Piece of Heart. Two more shell chests are in the east gallery and northwest corner of the barrel hall. The four shell chests hold 50 shells in total.
7. **Waterfall.** Return to the barrel through the south shortcut. Roll until the central web lines up, let go of movement, face it and hold F for two seconds. Drop through the opening. Pull the lily pad toward Link from the water’s edge. Board it, move west to line up with the falls, then south, east, north and east into the next room.
8. **River gate and Compass.** Land at the stairs on the northwest island. Pull the large pot south, move above it and push south once more, then push east twice onto the switch. Ride north through the gate. At the next landing, push the right block north and the left one east for the Compass. Push the large pot west onto the switch. Board the lily again, steer to the southwest landing and open the Small Key chest from the south. Return south and west on the lily pad. Go around the upper river to the northwest bank and unlock the north door.
9. **Big Key.** Spring north and aim the Gust Jar east across each gap. [Hold until the cap reaches the nozzle](Mushrooms.md) and Link launches. From the east side aim west to reach the middle island. Collect the Big Key and walk southeast to activate the red warp. Step into it to return to the entrance hall.
10. **Sanctum.** Use the blue warp at the entrance for the fourth Piece of Heart and return through it. Vacuum the web over the left stairs. Push the movable block right and open the chest from the south for 20 Rupees. Go back upstairs, clear the right web and take the east stairs. Aim the Gust Jar west across the pool. After landing, walk around to the shallow south bank and pull the same mushroom from below. Open the boss door with the Big Key.
11. **[Big Green Chuchu](BigGreenChuchu.md).** Aim the Gust Jar at the base. Orange flashes show the foot shrinking. Move sideways once the Chuchu takes off. When it wobbles, release the jar, dodge the falling head and slash it on the ground. In the last round, watch for consecutive jumps. Take the Earth Element and Heart Container, then use the exit warp. The container adds one heart and fully heals Link. After Ezlo speaks, walk south through the woods and abbey, then [report to Gentari](Village.md#return-to-minish-village).

## Shrine enemies

The shrine has 40 ordinary enemies across 12 rooms. Watch the floor for shadows and dust, especially when approaching the east wing.

| Enemy | What to watch for | How to fight |
| --- | --- | --- |
| Sluggula (20) | Seven start on the ground. The other 13 drop when Link comes within two tiles. The shadow gives between 8 and 60 ticks of warning, depending on the room record. | Step out from under the shadow. Allow space for the short slide south on landing, then slash. The fading yellow trail is harmless. |
| Pesto (5) | Its eyes brighten just before it dives. After its first straight pass it banks, then makes another pass if Link stays close. | Sidestep the dive and slash when the Pesto flies low. Or hold the [Gust Jar](Mushrooms.md#catching-and-firing-enemies) until the Pesto sticks headfirst in the nozzle. Aim and release to shoot it across the river. The lily pad moves in the opposite direction. |
| Puffstool (9) | Four hide under dust. Exposed mushrooms seek open ground and hop twice before dusting up to four tiles. | Vacuum the red cap until it shrinks and turns gold. A fully charged blast also strips it. Slash during the 11-second opening. The cap flashes just before the armour returns. |
| Mulldozer (6) | Watch for the [bright shell and white puffs](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=1367s) and [yellow tips](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=1392s). It tracks Link while bracing, then charges in a zigzag. | Step away from its line as the shell flashes. Strike during recovery. In the east wing the Small Key falls after all three are defeated. |

[Shrine combat](../src/shrine-fight.js) advances at 60 ticks per game second. The USA routines in `sluggula.c`, `pesto.c`, `puffstool.c` and `mulldozer.c` guide the timing. A Sluggula drops 128 pixels and slides 1, 2 and 6 pixels at the three landing cues. A Pesto takes 10 ticks to aim, then flies at 0.75 pixels per tick for its first 64-tick pass. A Puffstool loses 3 of 240 armour points per suction tick or 40, 120 or 240 per blast. A Mulldozer aims for 48 ticks, turns after eight ticks of charging and changes direction every 16 ticks thereafter. The 3D flight arcs, wall reflections, floor targeting and steering are adaptations.

The shrine uses the supplied Link’s Awakening Zol, Creepee and Hidy meshes and motions. The markings, shrinking cap and raised antennae are local to the shrine. The comparison in `proof/src/canopy-pass3.png` shows two states for each species from the same camera angle before and after the change.

For local verification, run `node proof/src/canopy-combat.cjs` with the supplied USA cartridge. It checks all 40 placement records, the landing offsets at `0xCBDF4`, Puffstool tables at `0xCBFE8`, `0xCBFF8`, `0xCC000` and `0xCC020`, and the Mulldozer patrol table at `0xCEA50`. Battle checks cover contact damage, the Gust Jar, dust placement, recovery, partial room clears and reloads. With `PICORI_RELEASE` set to the absolute path of `src`, `proof/src/shrine-fight-game-test.cjs` and `proof/src/shrine-retry-test.cjs` also exercise the three locked encounters, rewards and retries.

## Madderpillar

Hit the [dark head with the red nose](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=8s) once. Run to the gold tail as the cyan segments turn red one by one. Wait for the shell to spread, then slash the exposed core. [An orange flash across the entire body](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=22s) confirms a hit. Back away as the shell closes. Avoid the [red rush](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=13s) until the body turns cyan again.

The [shrine combat script](../src/shrine-fight.js) follows the USA `madderpillar.c` routine. The five segments change colour at ticks 36, 48, 58, 65 and 69 after the head strike (`0xCCDA0`). The tail starts to open at tick 71. Its opening and closing animations take 16 and eight ticks respectively (`0xCCF24` and `0xCCF98`). Only the 120 ticks in between allow damage. The subsequent rush lasts 360 ticks. Both speeds use the cartridge’s direction choices at `0xCCDC8` and favour turns that avoid repeating the same bend. The 3D assembly uses distance along the trail to keep the pieces connected at both speeds.

The LA Hiploop, Tail and Degu Tail rigs retain their native motions. The shrine encounter uses the feet and shell from each Tail mesh, with gold markings in place of its raised trim. The seven parts together use 7,220 triangles. This change leaves the shared meshes used in the Temple of Droplets intact. The paired local review (`proof/src/madder-pass2.png`) covers patrol, the travelling colour change, the open core, a sword hit and the rush.

The [shrine combat checks](BigGreenChuchu.md#local-verification) compare the cartridge timings, test hits before, during and after the opening, and verify that the Gust Jar chest becomes available after the fight.

## Data and fidelity

USA room atlas (`proof/src/shrine-reference.png`) · Live comparison (`proof/src/shrine-comparison.html`) · Extraction (`proof/src/shrine_rom.py`) · [Movement and transitions](../src/shrine.js) · [Puzzles](../src/shrine-puzzles.js) · [Combat](../src/shrine-fight.js) · [Floor map](../src/shrine-map.js)

The USA ROM supplies the two map layers, tile types and collision grids, actor positions, item records, triggers, exits and floor-map pixels. The room export has 7,128 cells per layer across 21 decoded rooms. Twenty rooms are reachable. [Room 19](#room-d19-in-the-usa-rom) is unused and slot 22 only has dimensions. The barrel interior uses its parent room on the map.

| Floor | Area and decimal room numbers |
| --- | --- |
| B1 | 0x48 rooms 0–10, 11 (entrance), 16 (torches), 32 (inside barrel) |
| B2 | 0x48 rooms 17 (Big Key), 18 (Compass), 20 and 21 (river) |
| 1F | 0x48 room 23 and 0x49 room 0 (boss) |

The extraction contains 251 entity records, 33 tile entities including 12 chests, 13 explicit exits, 52 directed edge crossings, five portal objects and four angle-dependent hatch exits. The 42 enemy records include conditional spawns. The original arrays remain separate from moved props, bridges and other puzzle state.

The USA translation (`proof/assets/GBA-assets/tmc-master/translations/USA.json`) supplies item messages in group 5, hints in group 11 and the exit conversation in group 28. The hint manager (`proof/assets/GBA-assets/tmc-master/src/manager/ezloHintManager.c`) supplies the hint regions and conditions. The barrel manager (`proof/assets/GBA-assets/tmc-master/src/manager/rollingBarrelManager.c`), bridge manager (`proof/assets/GBA-assets/tmc-master/src/manager/bridgeManager.c`), boss code (`proof/assets/GBA-assets/tmc-master/src/enemy/chuchuBoss.c`) and element sequence (`proof/assets/GBA-assets/tmc-master/src/object/fourElements.c`) guide the 3D events.

The original messages retain GBA button references. The desktop controls use E, Shift + E and F. Link uses a point sample of the ROM collision masks with additional rules for objects, water, ramps and ledge jumps. Pull distances, launch targets, pressure-switch retention, barrel alignment assistance, enemy AI, damage, camera movement, particle effects and cutscene timing are Three.js adaptations. The comparison images place the original tile layers beside 3D scenes that also include objects. The playable scenes use 3D meshes. Frame-for-frame parity with the cartridge has not been established.

## Room d19 in the USA ROM

**Room 19 is unreachable in normal play.** Clearing the web in the rolling barrel drops Link into the underground river (`d20`) at (232, 200) on layer 2. There is no hidden detour or extra chest to find in `d19`.

The USA room ID is area `0x48`, slot `0x13` (decimal 19). Its header at file offset `0x11D57C` places a 272 × 192 pixel room at (0, 0), apart from the rest of the shrine. Follow the slot’s map pointer to `0x10553C`. The numbered map labels in `tmc-master/data/map/map_headers.s` use a different sequence from the room IDs.

| Route checked | USA cartridge result |
| --- | --- |
| North and east doors | The doorway tiles at (5, 0) and (16, 4) have no adjoining rooms. Applying the scrolling checks in `playerUtils.c` at each pixel along all four sides of every nonempty area header gave 24,544 probes. None led into or out of `d19`. |
| Explicit exits | The slot points to the empty list at `0x133FC8`. Across 732 distinct entries from `gExitLists` and 10 alternate transitions, only rooms 2, 11, 18, 23 and 32 are destinations in area `0x48`. |
| Special transfers | The four barrel hatches return to room 6. The barrel drop is the only one of 61 hole records that lands in the shrine. The blue and red portals link rooms 1 and 17 to the entrance hall. The boss warp leads outside. The Wallmaster fallback points to room 11. |
| Room events and map | The room has a door at (232, 72) and a pullable mushroom at (120, 104), with no enemies, warp object or scripted transfer. Its map graphic is unused on all three floors. The barrel interior also lacks its own floor entry, so the map alone cannot establish access. |

Both layers in [the room data](../src/shrine-rom-data.js) match the supplied USA image across 408 cells, including tile IDs, types and collision codes. A two-tile-wide water channel runs through columns 9–10 and rows 3–8, counting from zero (type 57, collision 48). The [playable shrine](../src/shrine.js) keeps the original connections. The [seed quest](TODO.md#unused-rooms-and-trials) remains a postgame proposal.

### Verification

* Run `node --run test` to check the [room connections](../tests/room-regressions.test.cjs) in both directions. The test starts with all 21 records, treats every gate as open and checks which rooms have a route from the entrance and back. Only `d19` is isolated.
* The local check `node proof/src/shrine-d19-rom.cjs` verifies the supplied image against `tmc.sha1` before reading the room headers, transitions and both layers.
* With `PICORI_RELEASE` set to the absolute path of `src/`, `node proof/src/deepwood-walkthrough-test.cjs` passed on Easy ×5. The run started a new game, visited all 20 playable rooms, opened all 12 chests, collected the Earth Element and took the exit warp.

## Rebuilding and tests

Run the importers from the workspace root with the project's Python environment and local source files. The game loads their generated JavaScript directly over file URLs.

```powershell
python src/shrine_rom.py
python src/shrine-art.py
python src/shrine_items.py
python src/shrine-fight.py
node src/text.cjs
```

| Command | Coverage |
| --- | --- |
| `node src/deepwood-walkthrough-test.cjs` | New game through the Earth Element and green exit warp in Easy ×5, including both outdoor hearts, all 20 reachable shrine rooms and all 12 chests. |
| `node src/shrine-key-test.cjs` | Falling Small Key, landing, re-entry and one-time award. |
| `node src/shrine-door-test.cjs` | Check 19 stone floors, the wooden barrel, all 13 gate assemblies and 42 block markings, key consumption, allowed pushes, collisions and checkpoint restoration. |
| `node src/earth-return-test.cjs` | Collect both rewards, warp, return through the woods and abbey, verify the villagers and second meeting, use the passage both ways and replay checkpoints 44 and 45. |
| `node src/shrine-stone-test.cjs` | Match both tile layers, fixtures, exit data, collision and walking heights against the local build before the stonework change. Check each tread at three points and each stair exit at its centre. |
| `node src/shrine-stairs-test.cjs` | Check the outside approach, seven walkable columns and doorway height. |
| `node src/jar-test.cjs` | Push collision, throw arc, wall stop, landing, sword contact, ceramic shards, healing, room reload and touch controls. |
| `node src/check.cjs` | Opening through shrine entry, exit, re-entry and replay. |
| `node src/shrine-route-test.cjs` | Four-pixel routing on loaded grids, puzzles, optional treasure, both Pieces of Heart, portal travel, boss entry and chapter restore. Combat events and the intervening river leg are supplied separately. |
| `node src/shrine-river-test.cjs` | Live keys, Gust Jar, boarding, falls, river gate, Compass, key, return and revival both ashore and aboard. |
| `node src/shrine-fight-test.cjs` | Enemy rigs, attacks, capture, dust, defeat, Madderpillar and Chuchu phases. |
| `node src/shrine-fight-game-test.cjs` | In-game movement and attacks, encounter triggers, revival, item pickups and the exit warp from individual room starts. |

The walkthrough run (`proof/src/deepwood-walkthrough.log`) covers the whole chapter. The shorter tests isolate individual encounters, room transitions and reloads. Gameplay comparison (`proof/src/test.html#shrines`) · Inventory preview (`proof/src/test.html#shrinebag`) · Map preview (`proof/src/test.html#shrinemap`)

### Return from the Chuchu cutaway

The arena shutter and surviving pots are in place before the woods shot fades back into the shrine. Link faces into the room from the first frame. The Big Green Chuchu and its shadow still wait for the landing cue.

The local check `node proof/src/cutscene-cave.cjs shrine` inspects the first returning frame and compares play with reload after the Small Key, Gust Jar, boss introduction, victory, Earth Element and warp. The room fixtures, visible cast and enemy records matched. Loose pickup effects are transient. See the paired browser views in `proof/src/cutscene-shrine-review-pass1.png`.
