# Cave of Flames encounters

[Play locally](../src/index.html) · Sprite comparisons (`proof/src/flame-enemies.png`) · Render the comparison sheet (`proof/src/flame-enemies.html`)

## Spiny Chuchus in Easy mode

Jump west from the B1 cart ledge. The arrow points to the first arrival at (128,72) as soon as Link lands. It pauses for Ezlo’s hint and follows the nearest visible survivor when control returns. Between appearances, the arrow points to the next surviving enemy’s spawn. A partial reload skips defeated enemies. The last defeat changes the target to the Cane of Pacci chest at (128,120).

The before (`proof/src/chuchu-before.log`) and after (`proof/src/chuchu-after.log`) traces use the same earned Cave entrance save at ×5. At simulation tick 123754, the objective had already changed to combat but the game had yet to create the eight actors. The [guide](../src/guide-early.js) now reads the ordered USA encounter records while waiting for the first visible actor. The spawn delays, combat, hint, chest and save logic are unchanged.

The frame comparison (`proof/src/chuchu-guide-comparison.png`) shows the landing and the first visible Chuchu. The Edge test (`proof/src/chuchu-guide-review.cjs`) starts both views from the same ledge and checks arrow position, direction and visibility. The gameplay test (`proof/src/guide-early-test.cjs`) also checks the hint, a partial reload, the chest and Normal mode.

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

## Source and verification

The USA room extraction (`proof/src/flame_rom.py`) supplies spawn positions, wave lists and blade travel limits. The [dungeon encounters](../src/flame-enemies.js) and [shared attacks](../src/road-enemies.js) use the local enemy sources (`proof/assets/GBA-assets/tmc-master/src/enemy`), including the timers in `proof/assets/GBA-assets/tmc-master/src/enemy/spikedBeetle.c`, `proof/assets/GBA-assets/tmc-master/src/enemy/bobomb.c` and `proof/assets/GBA-assets/tmc-master/src/enemy/rupeeLike.c`. Fixed blade paths, Rollobite puzzles and Gleerok are handled separately.

The asset converter (`proof/src/flame_enemies.py`) exports the supplied Link’s Awakening meshes, skeletons, weights and native clips for EnemyTogezo, EnemyBomberGreen, EnemyLikeLike, EnemySpark and ObjBladeTrap. The mask and spines reuse the Crenel rigs (`proof/src/ascent_enemies.py`). The cartridge sprites on the comparison sheet serve as visual references only.

The 3D encounters use the Spark model for the Chaser. Patrol turns are deterministic. Movement and hit detection use floor heights independently of the animation tracks. Blade contacts use the supplied integer pixel hitboxes. Their combined reach on each axis is six pixels for Minish Link and ten for normal Link, with the player centre shifted one and three pixels up respectively. Compare the encounter changes with version 24 (`proof/src/flame-traps-comparison.png`).

Run `node src/flame-enemies-test.cjs` to check 58 USA spawn records in eleven rooms, the three waves and their completion flags, attack and defense states, bomb throwing and all five cracked-wall records through checkpoint restore and chapter replay.
