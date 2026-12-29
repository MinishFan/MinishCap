# Temple of Droplets encounters

## Getting the Flame Lantern

In room 16, enter through the north shutter and push the lever on the south wall. The light brings down the Big Blue Chuchu. Wait for the sparks to go out, aim at its base and hold the Gust Jar. Keep out of the landing area during its jumps. When it topples, hit the exposed head with the sword. Repeat for all three phases, then open the large chest at (136, 112) for the Flame Lantern.

The lever sets flag 70. The USA type-4 Chuchu record at `0xE4C08` puts its base at (136, 104). Its accompanying Ezlo record selects message `11:6` while the fight is active. The three health thresholds are 7, 9 and 7. The death sequence clears room flag 0 and sets flag 72 to reveal the chest. Opening the chest gives item 15, shows message `5:15` and sets flag 71. A save between victory and pickup retains the unopened chest.

## Other encounters

The table uses decimal USA room numbers and flag IDs. The five enemy lists come from room property 8, reached through each FightManager record. Their permanent completion flags are separate from the delayed flags that control exits and rewards.

| Room | Encounter | Start | Completion | After 60 frames |
| --- | --- | --- | --- | --- |
| 5 | Three Scissors Beetles | Room flag 0 | 46 | 156 |
| 44 | Two Madderpillars | On entry | 102 | 158 |
| 47 | Six Mulldozers | On entry | 109 | 110 |
| 51 | Three Scissors Beetles | Room flag 5 | 120 | 159 |
| 53 | One Madderpillar | On entry | 123 | 124 |

- Scissors Beetles throw their mandibles. Room 38 also has four ordinary Scissors Beetles. The fights in rooms 5 and 51 use Ezlo message `11:15`. On dry ground, hit a beetle with the Boomerang to stun it for three seconds. Attack while it cannot guard. Watch for jaws already in flight.
- Hit a Madderpillar's head to open its own tail. Damage the exposed tail before the caterpillar turns red. The two in room 44 keep independent body trails, timers and health.
- Use the Gust Jar or light the Lantern to clear a web. The south web in room 44 has its own persistent flag 103.
- Dive under rolling spikes. The blades in room 10 follow all 13 USA rail programs. Flying pots shake, rise and charge, and can be broken. Torches fire at Link, and both the head and trailing flames of a Winder hurt on contact.
- Ordinary enemy deaths persist until Link dies. Completed encounters remain clear. During a sealed fight, a saved arena position keeps death and reload on the playable side of the shutter. A valid position within the arena is preserved.

## Walkthrough corrections

| Area | Earlier behavior | Updated behavior |
| --- | --- | --- |
| Rooms 5, 38 and 51 | The Boomerang could not be thrown in the temple. | Both Boomerangs can reach the beetles. A hit stops the beetle for 180 ticks without removing health. The ambush remains sealed until all three beetles are defeated. |
| Rooms 1, 44 and 53 | The temple enemies could not react to a Boomerang. | A flying pot shatters in the air. A moving Madderpillar recoils from a head hit and opens its tail. Use a damaging weapon on the exposed tail. |
| Rooms 40 and 48 | All Pestos used the low dive. | Five high Pestos (`proof/src/temple-pesto-comparison.png`) each start with a dirt ball. Step away from the shadow when one falls. A hit costs half a heart. After dropping the ball, the Pesto descends into range. Each Boomerang hit removes two of its four health units. |
| Rooms 42 and 54 | A Winder hit only removed health. | The head and all four trailing flames (`proof/src/temple-winder-comparison.png`) can set Link on fire. He runs forward after the initial knockback. Steer to stay on safe ground. The flames go out after four seconds of game time or 31 new inputs. Further hits during the burn do not restart its timer. |
| Room 14 | The blue boss exit looked like the first shortcut. Later reflected hits caused no recoil. | The [green exit](BigOctorok.md) leads to the foyer. Returned stones knock the red shell back after the first thaw. A wall charge rebounds before debris falls. |

## Sources and checks

`proof/src/temple-enemies.py` reads the supplied retail USA ROM and extracts the LA rolling spike. The project reuses LA rigs and native motions for combat. The Blue Chuchu uses the existing recolored Zol rig with Spark effects. The Madderpillar uses Hiploop, Tail and DeguTail. Scissors Beetles use the existing Hidy rig with detachable jaws. The map images in the comparison sheet (`proof/src/temple-enemies-comparison.png`) serve as references only.

Run `node src/temple-enemies-test.cjs` from the workspace. The test checks 121 room enemy and projectile records against ROM bytes, five additional FightManager lists, the blue Chuchu and the rail programs. Gameplay tests cover all five groups, death and reload under each shutter, keyboard and tap movement, timed secrets, swimming under spikes, projectiles, web removal and all three Chuchu phases through the chest and reload. Room 39 sets flag 87 as soon as the ninth torch lights and plays its secret cue 60 frames later.

Open `src/test.html?templeEnemies#road` for ten matched camera views. Supply a room number after `templeEnemies=` for a single view, or 116 for the toppled Chuchu.

The Boomerang tests use the supplied USA collision matrix at `0xB7B74`, including column 20 for thrown Boomerangs. The tests exercise actual throws in all three beetle rooms. The fire checks use `CollisionFire`, `LinkFire_Update_Type1` and the burning speed in `player.c`. The Pesto checks cover both groups and the two-quarter hit in `DirtBallProjectile_OnCollision`. The dirt ball uses the local LA Octorok rock with a soil tint. The fire effect shares the existing dungeon flame meshes. These tests use targeted room starts to exercise timing and misses independently of the continuous playthrough.

The combat module adapts AI steering, collision volumes, camera timing, effects and native 3D animation to the browser. The checks verify imported records and gameplay outcomes. They do not establish frame-by-frame equivalence to a hardware playthrough. See [Temple puzzles](TemplePuzzles.md) and [Big Octorok](BigOctorok.md) for the other dungeon systems.
