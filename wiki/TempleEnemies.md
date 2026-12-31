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
- Hit a moving Madderpillar on its dark head. Watch the red wave travel down its blue back. Attack the gold tail when its red core opens. Step clear when the tail folds, as the caterpillar speeds up for six seconds. The pair in room 44 keep independent trails, timers and health. See [the single Madderpillar between the ice and the web at 3:49:43](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=13783s) for the turning pattern and colors.
- Aim the Gust Jar straight at a web from the room side. Hold until the silk comes away or light it with the Lantern. The south web in room 44 has its own persistent flag 103.
- Dive under the rolling spikes in room 38. Their warm glint marks a reversal. The blades in room 10 flash and clink at a turn. Wait for the gap in the line.
- In rooms 1 and 8, watch for a pot that shivers and glows. Sidestep once it rises and tilts back. You can also shatter it with an arrow or catch it in the Gust Jar. In the first room, the torch flames swell before firing along the line they aimed at the start of the charge.
- Ordinary enemy deaths persist until Link dies. Completed encounters remain clear. During a sealed fight, a saved arena position keeps death and reload on the playable side of the shutter. A valid position within the arena is preserved.

### Attack timing

| USA routine or table | What happens in the Temple |
| --- | --- |
| `flyingPot.c`, actions 2–5 | The pot shakes for 30 ticks, rises six pixels over six ticks and takes aim for ten more. It flies two pixels per tick. Releasing suction after it has left the floor breaks it. |
| `torchTrap.c` at `0xD0458` and `torchTrapProjectile.c` | Each of the four torches pauses its countdown when Link comes within 32 pixels. A shot locks one of 32 directions and waits 30 ticks before moving. |
| `winder.c` and `0xB4488` | The head checks the neighboring collision byte for railings from `0x20` to `0x3F`. Four trailing flames follow its path in eight-tick steps. Each can burn Link. |
| `madderpillar.c` at `0xCCDA0`, `0xCCDC8` and `0xCCDD4` | Body segments change color at ticks 36, 48, 58, 65 and 69. The tail opens at 71 for 120 ticks. The closing clip takes eight ticks. During the 360-tick rush the head still chooses among available exits at tile centers. |
| `spiderWeb.c` | The Jar must face the direction in the web record. Releasing it early lets the silk spring back. A Lantern burn takes 90 ticks. |

The moving flames use the LA Degu Flame mesh and texture. The blade and roller warnings affect only their own materials. The Madderpillar rematches share the Deepwood Shrine shell and eye details. Combat tests use the positions on the USA grid independently of the posing, silk stretch and flickering flame tips.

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
node proof/src/temple-cast-check.cjs
node proof/src/blue-chu-test.cjs
node proof/src/blue-chu-play.cjs
```

The temple test checks 121 room enemy and projectile records against ROM bytes, five additional FightManager lists, the blue Chuchu and the rail programs. Gameplay tests cover all five groups, death and reload under each shutter, keyboard and tap movement, timed secrets, swimming under spikes, projectiles, web removal and all three Chuchu phases through the chest and reload. Room 39 sets flag 87 as soon as the ninth torch lights and plays its secret cue 60 frames later.

The ordinary encounter checks match all 121 records to live actors by address. The rooms contain 25 Mulldozers, 11 Sluggulas, 21 Pestos, four Scissors Beetles, 14 flying pots, four torch traps, 13 blades, six rollers, four Winders and 19 webs. The five FightManager groups above are counted separately.

The checks read the turn, palette, timing and railing tables from the supplied cartridge. They test the pot’s flight and early release, torch aim after Link moves, web direction and persistence, Pesto misses, Winder tail spacing and the Madderpillar’s full cycle. The paired local review uses `proof/src/temple-cast-review.cjs` with the same camera angle in the previous and current clients.

The Blue Chuchu checks compare the timing tables and collision rows, resume suction, flight, wobble and stun from saves, and exercise both chained and single jumps. Eight targeted runs use direct positioning to verify all three rounds through the lantern award and reload. Five additional runs start inside the room with ten hearts and use movement, aim, Gust Jar and sword inputs to clear the fight. Compare the six paired poses in `proof/src/blue-chu-compare3.png`.

Open `src/test.html?templeEnemies#road` for ten matched camera views. Supply a room number after `templeEnemies=` for a single view, or 116 for the toppled Chuchu.

The Boomerang tests use the supplied USA collision matrix at `0xB7B74`, including column 20 for thrown Boomerangs. The tests exercise actual throws in all three beetle rooms. The fire checks use `CollisionFire`, `LinkFire_Update_Type1` and the burning speed in `player.c`. The Pesto checks cover both groups and the two-quarter hit in `DirtBallProjectile_OnCollision`. The dirt ball uses the local LA Octorok rock with a soil tint. The fire effect shares the existing dungeon flame meshes. These tests use targeted room starts to exercise timing and misses independently of the continuous playthrough.

The combat module adapts AI steering, collision volumes, camera timing, effects and native 3D animation to the browser. The checks verify imported records and gameplay outcomes. They do not establish frame-by-frame equivalence to a hardware playthrough. See [Temple puzzles](TemplePuzzles.md) and [Big Octorok](BigOctorok.md) for the other dungeon systems.

### Library cave blades

In the [fountain passage to the Power Bracelets](DropletsEntry.md), the blades at (56, 104) and (216, 104) glow when they charge. Move out of their row. A clink marks the turn after 72 pixels. The two blades return at three quarters of a pixel per tick, giving you time to reach the Cane socket. The same sensor routine handles [Fortress room 25](FortressOfWinds.md#blade-and-roller-warnings).

Inside the Temple, the roller meshes in rooms 7, 38 and 49 now turn around their axles. Their USA type-2 and type-8 half-extents at `0xFD4C8` and `0xFD4F8` are 3 × 24 and 24 × 3 pixels. The library cave test in `proof/src/droplets-traps-test.cjs` covers the opposing sensors, contact damage, the Cane launch and the return route. The Temple test covers the diving route.

## Returning from the Big Blue Chuchu scenes

The three sparks and electric bands appear as soon as the introduction ends. A save at that moment keeps the first movement course. In room 16, the Lantern chest rises before the victory checkpoint. If Link is standing on its footprint, he faces the lid from (136,128) on both the live return and a reload.

The local `proof/src/temple-cast-rng.cjs` test compared 450 frames with and without a reload using the same seed. The course, positions, state and random draw counts agreed on every frame. The Temple combat test also cleared all three rounds and reopened the room after collecting the Lantern.
