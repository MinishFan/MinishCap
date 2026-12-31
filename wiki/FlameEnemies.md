# Cave of Flames encounters

[Play locally](../src/index.html) · Sprite comparisons (`proof/src/flame-enemies.png`) · Render the comparison sheet (`proof/src/flame-enemies.html`)

## Spiny Chuchus in Easy mode

Jump west from the B1 cart ledge. The arrow points to the first arrival at (128,72) as soon as Link lands. It pauses for Ezlo’s hint and follows the nearest visible survivor when control returns. Between appearances, the arrow points to the next surviving enemy’s spawn. A partial reload skips defeated enemies. The last defeat changes the target to the Cane of Pacci chest at (128,120).

The before (`proof/src/chuchu-before.log`) and after (`proof/src/chuchu-after.log`) traces use the same earned Cave entrance save at ×5. At simulation tick 123754, the objective had already changed to combat but the game had yet to create the eight actors. The [guide](../src/guide-early.js) now reads the ordered USA encounter records while waiting for the first visible actor. The spawn delays, combat, hint, chest and save logic are unchanged.

The frame comparison (`proof/src/chuchu-guide-comparison.png`) shows the landing and the first visible Chuchu. The Edge test (`proof/src/chuchu-guide-review.cjs`) starts both views from the same ledge and checks arrow position, direction and visibility. The gameplay test (`proof/src/guide-early-test.cjs`) also checks the hint, a partial reload, the chest and Normal mode.

### Reading the Spiny Chuchus

The [Cane ambush at 3:33](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=213s) shows silver Chuchus switching between a bounce and a ball of spikes. In the B1 fight, watch each creature separately. The gold eyes and purple markings stay on the supplied Zol rig as it squashes. When silver spines spread out, back away or deflect them with a sword strike and swing again. A bomb can hit through the spines.

Each Chuchu tracks its own recovery. Within 40 USA pixels it can raise its spines. From farther away, a Chuchu within 64 pixels can crouch for 14 ticks and leap along its chosen heading. Sidestep the jump and strike as it lands. Two or more can attack together. Defeating all eight reveals the Cane of Pacci chest.

The [ambush code](../src/flame-enemies.js) uses the USA `spinyChuchu.c` jump speed, height, gravity and 90/120-tick initial and repeat jump delays. Animation 2 at `0xCBAE5` gives a 24-tick warning. In animation 3 at `0xCBAFD`, the extended attack lasts 68 ticks, then retracts over eight. The next recovery uses the four values at `0xCBA60`. The client retains the existing staggered arena arrivals and uses its own ground movement, contact radius and sword reach. Outdoor Chuchus keep their own behaviour.

The local comparison in `proof/src/spiny-review-pass3.png` shows the entrance, approach and overlapping spikes. From the project root, set `$env:PICORI_RELEASE = (Resolve-Path src).Path` and run the checks below with the local cartridge and tools.

| Check | Coverage |
| --- | --- |
| `node proof/src/spiny-attack-test.cjs` | USA attack cells, keyboard drop, Easy ×5 landing, Ezlo’s hint, eight defeats and collecting the Cane |
| `node proof/src/flame-guide-test.cjs` | Timed bomb against raised spines, wave completion flag and chest |
| `node proof/src/guide-early-test.cjs` | Arrow before the first arrival, staggered wave, partial reload and Normal mode |
| `node proof/src/flame-enemies-test.cjs` | All three ambushes and the original spawn positions |

## Combat

| Room | Encounter | Action |
| --- | --- | --- |
| f1 | Eight Spiny Chuchus | Jump down into the western arena. Their entrances are staggered by eight frames. Strike between spine attacks or deflect the spines and cut again. Clearing the room reveals the Cane chest. |
| f7 | Four Helmasaurs | Strike from behind or aim the Gust Jar at a mask for one second. The unmasked Helmasaur stays stunned for 90 frames before running. |
| f21 | Two Spiked Beetles | Face a charge with the shield raised. Two ordinary hits with the first sword defeat an exposed beetle. The Cane or a bomb can also flip one. A blast against intact armor only flips it. A second blast can finish it after the first eight ticks. |
| f4, f6, f22 | Bob-ombs | The first slash lights the 200-frame fuse. A second slash stops the running Bob-omb. Press **B** beside it to lift it, then **B** or **E** to throw. Its fuse keeps burning. This uses no Bomb Bag ammunition. |
| f6 | Tiny passage | Five Keese circle their home areas. Two beetles patrol the open section. Wait inside a covered passage for an opening. |
| f2, f16 | Sensor blades and Chasers | Use a corner for cover. Chasers ignore Minish Link. Once grown, step into a lane and duck back into the recess to let the Chaser pass. Moving blades can still hit Minish Link. |
| f5 | Rupee Like | Touch or strike the false green Rupee to reveal the enemy. If caught, press buttons repeatedly to escape. It takes one Rupee every 65 ticks. |

Red Chuchus jump at Link. Keese dive across the tracks and the pit where the USA game places them. Bomb blasts can trigger other bombs, hit nearby enemies and break cracked walls. The two sides of each passage share their wall flag. The five wall records in f2, f6, f7 and f22 use three flags, 26, 31 and 52. Replaying a chapter keeps those passages open while restoring that chapter's ammunition.

### Reading the lower rooms

* **Compass room.** A Spiked Beetle stops for half a second before it charges. It can turn slightly during the rush. Hold the shield toward it or use the Cane. After it lands upside down, the exposed belly lasts 2½ seconds. The shell rocks in the last second, then the beetle hops upright. A slash against the blue shell can stop the charge but deals no damage.
* **Bomb walls.** The [lower room at 57:05](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=3425s) shows the dark body, red feet and short fuse. Watch both the running direction and the countdown. A live Bob-omb rebounds off walls and kicks up grit. Its face and back flash together, including after Link picks it up. A second hit stops it with a short bounce. It still explodes on the original deadline.
* **Treasure room.** Watch the green Rupee on the hooked stalk. When Link is trapped, each fall of the Rupee toward the mouth warns of a withdrawal. After one second, 46 distinct button presses or an empty wallet force it to spit Link out. Face a clear patch of floor to land away from it. Link gets 90 ticks of protection.
* **Maze.** The red Chaser has a single eye. It speeds up until it hits a wall, compresses on impact and pauses. The blue blades travel up to 72 pixels horizontally or 40 vertically before returning to their starting points. Both can hurt Link on contact. In the Minish passage, look for the Keese to fold their wings between flights. A resting Keese can still hit Link at ground level.

## Source and verification

The USA room extraction (`proof/src/flame_rom.py`) supplies spawn positions, wave lists and blade travel limits. The [dungeon encounters](../src/flame-enemies.js) and [shared attacks](../src/road-enemies.js) use the local enemy sources (`proof/assets/GBA-assets/tmc-master/src/enemy`), including the timers in `proof/assets/GBA-assets/tmc-master/src/enemy/spikedBeetle.c`, `proof/assets/GBA-assets/tmc-master/src/enemy/bobomb.c` and `proof/assets/GBA-assets/tmc-master/src/enemy/rupeeLike.c`. Fixed blade paths, Rollobite puzzles and Gleerok are handled separately.

The asset converter (`proof/src/flame_enemies.py`) exports the supplied Link’s Awakening meshes, skeletons, weights and native clips for EnemyTogezo, EnemyBomberGreen, EnemyLikeLike, EnemySpark and ObjBladeTrap. The mask and spines reuse the Crenel rigs (`proof/src/ascent_enemies.py`). The cartridge sprites on the comparison sheet serve as visual references only.

The 3D encounters use the Spark model for the Chaser. Patrol turns are deterministic. Movement and hit detection use floor heights independently of the animation tracks. Blade contacts use the supplied integer pixel hitboxes. Their combined reach on each axis is six pixels for Minish Link and ten for normal Link, with the player centre shifted one and three pixels up respectively. Compare the encounter changes with version 24 (`proof/src/flame-traps-comparison.png`).

The [encounter controller](../src/flame-enemies.js) uses these USA records for 26 placements in seven rooms. Timings use 60 game ticks per second. The browser keeps its own terrain checks, short ejection path and native 3D animations.

| Enemy | USA evidence | In-game check |
| --- | --- | --- |
| Four Spiked Beetles | `spikedBeetle.c`, patrol and shake tables at `0xCD314` and `0xCD318` | Course corrections every 16 ticks during a rush, guarded turnover and upright recovery |
| Nine Bob-ombs | `bobomb.c`, `sub_0802C91C`, `sub_0802CB68` and `sub_0802CC18` | 200-tick fuse, diagonal rebounds and 28-tick sound interval |
| One Rupee Like | `rupeeLike.c`, actions 3–5 | Eight-tick pursuit corrections, escape threshold, theft and protected ejection |
| Three Chasers | `chaser.c` and animation 2 at `0xCD2BD` | Movement before acceleration, ten-tick impact and 30-tick pause |
| Four sensor blades | `sensorBladeTrap.c`, speed and probe tables at `0xCD3D4` and `0xCD3DC` | Twelve-pixel collision probe, travel limits on both axes and return |
| Five Minish-route Keese | `keese.c`, flight and rest tables at `0xCB6D6` and `0xCB6F6` | Flights and rests inside the original home rectangles, safe covered passage |

The [footage beside the minecart](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=3456s) also shows the Helmasaur’s pale mask and red crest. That enemy uses the shared road controller. The six encounters above keep the supplied LA skins and motions. The red Chaser uses the eye pattern on the Spark skin. The Rupee Like’s hook uses the lever cord and its own green lure. The before and after sheet at `proof/src/flame-foes-review-pass3.png` compares ten views at the same camera angle.

With the local test tools, run `node proof/src/flame-foes-test.cjs` for the cartridge comparison and focused combat checks. The keyboard check raised the shield, advanced Ezlo’s hint `11:39`, defeated one Spiked Beetle and restored the encounter with one survivor. Defeating the second set flag 49 and the Compass chest stayed visible on reload.

Run `node proof/src/flame-enemies-test.cjs` to check all 58 USA spawn records in eleven rooms, the three waves and their completion flags, attack and defense states, bomb throwing and all five cracked-wall records through checkpoint restore and chapter replay.
