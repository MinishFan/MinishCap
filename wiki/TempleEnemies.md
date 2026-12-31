# Temple of Droplets encounters

## Getting the Flame Lantern

In room 16, enter through the north shutter and push the lever on the south wall. The light brings down the Big Blue Chuchu.

1. Circle the room while the Chuchu crackles with white-blue electricity. Both touching it and hitting it with a sword cost one heart before any charm protection. When it crouches, move across its path. Watch the shadow below it and expect repeated leaps in the last round.
2. Once the sparks go out, aim the Gust Jar at its foot. Look for [the orange flashes and blue droplets flowing into the jar at 10:28](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=628s). Keep aiming as it lands. Airborne and electrified periods interrupt suction. The uncharged foot can still deal half a heart on contact.
3. When the base empties, the Chuchu reels towards the middle of the room and tips towards Link’s side. Step clear of the head, then swing at it while the gold sparks circle above it. Repeat for three rounds. Open the large chest at (136, 112) for the Flame Lantern.

The lever sets flag 70. The USA type-4 Chuchu record at `0xE4C08` puts its base at (136, 104). Its accompanying Ezlo record selects message `11:6` while the fight is active. The three health thresholds are 7, 9 and 7. The death sequence clears room flag 0 and sets flag 72 to reveal the chest. Opening the chest gives item 15, shows message `5:15` and sets flag 71. A save between victory and pickup retains the unopened chest.

### Blue Chuchu timing and saves

The [combat module](../src/temple-enemies.js) uses the supplied USA cartridge and the routines in `enemy/chuchuBoss.c`, `object/chuchuBossStartParticle.c` and `collision.c`. Times below use 60 game ticks per second.

| USA reference | Encounter behavior |
| --- | --- |
| `0xCC24F`, `sub_08026580`, `sub_08026634` | The weighted movement table picks 2, 4, 6 or 8 plus one pulse. The third round doubles the count, quickens the pulses and can chain four more leaps. Each leap commits to its direction at takeoff. |
| `0x121EA0`, `ChuchuBossStartParticle_Type3` | Charge lasts 600 ticks. The next opening lasts 420 or 300 ticks, including time in the air. |
| `0xB7B74`, rows `0x7C` and `0x7E`, `sub_08017DD4` | A charged sword strike shocks Link. Arrows do not conduct the shock. Contact with the discharged foot costs two quarters. |
| `sub_08027AA4`, `sub_08027064` | Three suction contacts remove one of 16 steps of width. A full drain returns the base towards X 136 at 3/8 pixel per tick before the fall. |
| `0xCC278`, `0xCC2DC` | The head stays open for 150, 180, 210 or 250 ticks unless the current damage threshold is reached first. |

`dungeon.temple.blueFight` records the position, phase, health, charge, suction progress, jump chain and fall timers. A reload continues the active fight. Older saves with just `blueSeen` start the encounter in the first round. Victory clears this temporary record. The 3D client uses its own crouch and landing clip durations, movement bounds and contact radii.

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

`proof/src/temple-enemies.py` reads the supplied retail USA ROM and extracts the LA rolling spike. The project reuses LA rigs and native motions for combat. The Blue Chuchu keeps the Zol rig, weights, textures and jump, landing and damage clips. Its electric bands follow the deforming foot. Three LA Spark meshes mark charge, suction and stun. The sampled model totals 4,144 triangles including the sparks. The Madderpillar uses Hiploop, Tail and DeguTail. Scissors Beetles use the existing Hidy rig with detachable jaws. The map images in the comparison sheet (`proof/src/temple-enemies-comparison.png`) serve as references only.

From the project root, run the local checks against the playable client.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/temple-enemies-test.cjs
node proof/src/blue-chu-test.cjs
node proof/src/blue-chu-play.cjs
```

The temple test checks 121 room enemy and projectile records against ROM bytes, five additional FightManager lists, the blue Chuchu and the rail programs. Gameplay tests cover all five groups, death and reload under each shutter, keyboard and tap movement, timed secrets, swimming under spikes, projectiles, web removal and all three Chuchu phases through the chest and reload. Room 39 sets flag 87 as soon as the ninth torch lights and plays its secret cue 60 frames later.

The Blue Chuchu checks compare the timing tables and collision rows, resume suction, flight, wobble and stun from saves, and exercise both chained and single jumps. Eight targeted runs use direct positioning to verify all three rounds through the lantern award and reload. Five additional runs start inside the room with ten hearts and use movement, aim, Gust Jar and sword inputs to clear the fight. Compare the six paired poses in `proof/src/blue-chu-compare3.png`.

Open `src/test.html?templeEnemies#road` for ten matched camera views. Supply a room number after `templeEnemies=` for a single view, or 116 for the toppled Chuchu.

The Boomerang tests use the supplied USA collision matrix at `0xB7B74`, including column 20 for thrown Boomerangs. The tests exercise actual throws in all three beetle rooms. The fire checks use `CollisionFire`, `LinkFire_Update_Type1` and the burning speed in `player.c`. The Pesto checks cover both groups and the two-quarter hit in `DirtBallProjectile_OnCollision`. The dirt ball uses the local LA Octorok rock with a soil tint. The fire effect shares the existing dungeon flame meshes. These tests use targeted room starts to exercise timing and misses independently of the continuous playthrough.

The combat module adapts AI steering, collision volumes, camera timing, effects and native 3D animation to the browser. The checks verify imported records and gameplay outcomes. They do not establish frame-by-frame equivalence to a hardware playthrough. See [Temple puzzles](TemplePuzzles.md) and [Big Octorok](BigOctorok.md) for the other dungeon systems.
