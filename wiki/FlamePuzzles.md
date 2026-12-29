# Cave of Flames terrain and pillar puzzles

## Controls and route

Stand on a side of the pillar. **E** pushes one tile away from Link. **Shift + E** or the **Pull** button moves the pillar one tile toward him while he steps back. A blocked push leaves both characters in place. Each move lasts 32 frames at 60 Hz. A pillar can cross a pit only after a Rollobite fills it, except for the socket where the pillar drops its chest or lever.

Strike a walking Rollobite once to curl it in place. A second strike rolls it one tile. **E** also nudges a walking one. While it is curled, use **E** to lift it, face a hole and press **E** or **Space** to throw. A filled hole supports both Link and the pillar. The game saves each filled hole against its room, tile and Rollobite record.

You can also **hold the Gust Jar** on a curled Rollobite. Keep aiming until it reaches the nozzle. Turn toward an empty hole, then release to fire. Letting go early or turning away before capture leaves the Rollobite on the ground. Easy mode points to the next hole while the jar holds one. See the comparison with version 24 (`proof/src/flame-roller-comparison.png`).

The coordinates below use room-local tile centres. Multiply by 16 for the source pixel coordinates.

| Room | Steps | Result |
|---|---|---|
| Spiny Chu, `f1` | [Jump west](CaveOfFlames.md#b1-cart-fence-and-west-drop) to get the Cane, then return by cart. On the rail side of the fence, push the pillar at (17.5, 9.5) six tiles north and one west. | Flag 23 exposes Small Key chest 24 at (16.5, 3.5). Link must stand on the same side of the fence as the pillar. |
| Rollobite Lava Room, `f8` | Fill (6.5, 12.5) and break the jars to reach the west stairs. On the east landing, push the marked block at (15.5, 4.5) north. Move the pillar at (17.5, 4.5) nine tiles west. | Flag 37 exposes Small Key chest 38 at (8.5, 4.5). The switch at (19.5, 3.5) opens the north exit. The key unlocks the paired gates in Main Cart, flag 29. |
| Tompa’s Doom, `f17` | Throw four curled Rollobites east along row 10.5 from (33.5, 10.5). Cross to the pillar and pull six tiles west. Push north six tiles, then west three tiles. | Flag 47 seats the lever at (29.5, 4.5). Strike the lever to toggle flag 46 and lower the three barriers to the west stairs. |

The marked blocks use the direction table in `tmc-master/src/beanstalkSubtask.c`, function `sub_0801A9F0`. Values 865, 866, 867 and 868 mean north, south, west and east. A completed push leaves a fixed block as in `src/object/blockPushed.c`. Pillar positions, layers, targets and flags come from object 109 and `src/object/objectOnPillar.c`. The 180-frame curl and ability to carry a stunned enemy follow `src/enemy/rollobite.c`.

Rollobites shuffle within their starting tile and hurt on contact. Their idle movement is more limited than on the cartridge. Gust Jar shots follow a cardinal direction and throws use grid destinations. Tompa’s patterned socket stays available for the pillar so a misplaced Rollobite cannot permanently consume it.

## Small holes and the Cane of Pacci

Walk, roll or tap into a small hole. Normal-sized Link drops in and waits. Press a gameplay key, move the stick or tap outside to jump back out. Hold a direction through the fall to hop immediately. Tapping the hole itself leaves Link inside. A tap beyond the hole resumes walking after the hop. The patterned hole at the south door of `f2` fills the doorway, so a path through that door includes a hop in either direction. Minish Link falls through and takes pit damage.

**For a high jump, charge the empty hole first.** Face it and use the Cane of Pacci with **C** on the keyboard or **RB + X** on a standard gamepad. Enter within eight seconds while the fired projectile circles the rim. The trail curves behind it and rises around Link during the wind-up.

**Aim before takeoff.** As Link sinks and during the 40-frame wind-up, press a direction, move the stick or tap toward a landing. A quick press is enough. For example, enter facing north, then press **Left** to jump west. Without a turn, Link keeps his entry direction. Steering ends at takeoff. If a solid wall blocks the jump and there is no reachable ledge, Link falls back into the uncharged hole and can hop out normally.

Compare the circling shot, left turn and landing (`proof/src/flame-pacci.png`) · Local comparison page (`proof/src/test.html?pacci=1&pair=1#road`)

| Room | Hole centre | Face at takeoff | Landing |
|---|---|---|---|
| Blue warp, `f0` | (8.5, 9.5) | South | (8.5, 12.5) |
| Lower mine, `f16` | (33.5, 23.5) | West | (30.5, 23.5) |
| Lower mine, `f16` | (28.5, 26.5) | West | (25.5, 26.5). The north parapet blocks the jump. |
| Rock ledges, `f19` | (12.5, 7.5) or (12.5, 9.5) | West | (9.5, 7.5) or (9.5, 9.5) on the same row |
| Rock ledges, `f19` | (4.5, 10.5) | North | Whirlwind at (4.5, 9.5) |
| Lava basin, `f23` | (30.5, 18.5) | West | (27.5, 18.5). Clear the approach with the Gust Jar first. |
| Lava basin, `f23` | (4.5, 23.5) | North | Whirlwind at (4.5, 22.5) |
| Lava basin, `f23` | (37.5, 21.5) | West | Whirlwind at (36.5, 21.5) |

**From the updrafts**

* From the room 19 updraft, glide north to (4.5, 2.5) and continue east.
* From the eastern hole in room 23, launch west, then turn southeast in the air. Cross the south wall to (38.5, 25.5) for chest 56. This wall is passable only in flight.
* From the western hole in room 23, launch north, then glide to the current at (10.5, 20.5) to refill the bonnet. Head for (14, 12) beside the Big Key chest, number 57.

The other 12 holes give same-level jumps. They include the sockets in rooms 1, 8 and 17, the south doorway in room 2, four Rollobite holes in room 8 and four in room 17. Approach the next hole in the row over the previous Rollobite plugs. A plug or a seated pillar removes the hole from play.

The USA ledge check (`proof/assets/GBA-assets/tmc-master/src/playerUtils.c`) in `sub_0807A2F8` tests the top collision byte. Room 16's north tile 969 has mask 3, so Link cannot skip it to land one tile beyond. In the lava basin, the previous dry approach remains the recovery point through a whirlwind handoff. Restoring an older save on a grounded current leaves Link standing until he exits and deliberately re-enters it.

Compare the chest route and lava recovery (`proof/src/flame-rewards.png`) · [See the item drop rates](ItemDrops.md)

Both floor types 113 and 114 use the small-hole action in the supplied `tmc-master/src/collision.c` and `src/player.c`. The timing follows `src/playerItem/playerItemPacciCaneProjectile.c` and the player action. The browser lets you turn until takeoff and accepts a quick key or tap for the ordinary hop. It checks the lip, landing height and occupancy on the original layers. A short hop cannot raise a pillar or fill a pit. A Rollobite plug becomes walkable and a seated pillar uses its chest or switch. Neither accepts a Cane charge. Loading inside an empty hole keeps a separate recovery point on the bank.

## Switches, fire and small jars

The four pressure plates and three strike switches share a raised red **O** for off and a lowered blue **I** for on. The moving rails in `f4` and `f16` rotate and change color with their switches. The orb on the `f17` pillar becomes usable when the pillar seats. Its flag 46 controls the barriers independently of the pillar's flag 47. The LA switch caps keep their textures and carry the markings on the moving mesh.

The 48 floor fires use animated LA quartz meshes, rising sparks and pulsing ground light. Hold **F** and aim at the fire to extinguish it. The entire effect disappears with the hazard, leaving dark stones. Fire pauses with the inventory and returns on room entry.

Aim the Cane at a small clay jar on the same level. It flips in place, lands upside down and shatters. The existing jar handler awards its contents once. Lifting, pushing, throwing and sword strikes still work. Large puzzle pots keep their own rules.

Compare nine views before and after the changes (`proof/src/flame-mechanics.png`) · Local comparison page (`proof/src/test.html?mechanics=1&pair=1#road`)

## Map and art sources

`proof/src/flame_rom.py` reads the supplied retail USA ROM and local `tmc-master` room headers for areas 80 and 81. It exports both map layers, type and collision grids, actors, conditional waves, room doors, exits, motion records, minimaps and the two boss pit transfers. The retail entrance omits the demo mask. Three unused Rock Chuchu records appear separately from the active entrance list.

`proof/src/flame_stone.py` exports the LA `Lv08TurtleRock` floor, sand, wall, marked stone and lava textures, the `ObjHolesDug` dungeon texture and the `ObjDungeonCollapseTileLv08` mesh. [Terrain assembly](../src/flame-art.js) uses those resources with the existing board, fence and rock meshes for raised decks, timber bracing, rails, steps, pits and mineral edges. The moving lava uses the extracted albedo. Its separate mesh in Gleerok’s room follows the boss flood cycle. The USA background appears only in the comparison views.

The third visual pass produced entrance, cart, Rollobite room and Minish passage (`proof/src/flame-art-0.png`) and lava islands, arena floor, rail bridge and boss pit (`proof/src/flame-art-1.png`). The left view contains the USA tile layers. The right view includes live actors and objects, so the two sides can differ in chest, enemy and portal visibility.

## Verification

Run these checks from the workspace.

```powershell
node src/flame-rom-test.cjs
node src/flame-hole-audit-test.cjs
node src/flame-mechanics-test.cjs
node src/flame-test.cjs
node src/flame-pillar-test.cjs
node src/bomb-caves-test.cjs
node src/jar-test.cjs
```

The ROM check independently compares 19 rooms and 38 layers, 19,896 tile collision cells, 275 actor records, 38 tile entities, 7 explicit transfers, 34 directed seams and both boss pit states. It also checks 19 minimaps, 21 lava platforms, 58 motion steps, 3 carts and 40 collision masks.

The hole audit (`proof/src/flame-hole-audit-test.cjs`) discovers the 21 holes on both layers in eight rooms and compares them with the tested routes. It exercises ordinary exits and charged launches at each one, the six ledges, three whirlwinds, both chests, blocked jumps, failed flights, idle time and reloads. Enemy AI is disabled during these movement checks. The mechanics test adds keyboard, simulated gamepad and pointer exits, both directions through the south doorway, charge expiry, pillar seating, plate and rail changes, fire motion, inventory pause, gust clearing, the jar trajectory and healing. The dungeon route test follows the playable path through the boss door.

The pillar regression checks reachability of each stance on the live collision grid, then runs the interaction, pull, sword, carry, throw, reward and save handlers. It tests the two sides of the Rollobite lava room from separate starting points. It does not simulate crossing between those landings in the air. It verifies both Small Keys, the Main Cart lock, a restored four-hole bridge, the lever and the reopened path after reload. [Bombed passages](Bombs.md) use the separate campaign archive so they survive chapter replay.
