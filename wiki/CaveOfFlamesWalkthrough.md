# Cave of Flames walkthrough audit

[Wiki](README.md) · [Town](Town.md) · [Mountain](Ascent.md) · [Dungeon route](CaveOfFlames.md) · [Boss](Gleerok.md) · Release run (`proof/src/walkthrough-v25.log`)

**[Version 25](Release.md#version-25--28-december-2026)** · A new game reached the Fire Element and returned to the entrance with **eight Pieces of Heart, all six mountain chests, all 13 dungeon chests, both shortcuts active and 7/7 hearts**. All 19 dungeon rooms were present. The gaps were in interactions, enemy behavior and the routes covered by earlier tests.

## What was checked

The second audit uses all four sections of [Zelda Dungeon’s Cave of Flames chapter](https://www.zeldadungeon.net/the-minish-cap-walkthrough/cave-of-flames/), including the newly accessible town and mountain instructions. The first audit used [Zelda Central’s ascent guide](https://zeldacentral.com/games/the-minish-cap/walkthrough/ascent-to-mount-crenel/) for those sections. The supplied USA room, interaction and enemy records take precedence for coordinates, flags, damage and rewards.

## Second audit findings

The first run could reach the mine without solving the boulder puzzles. The room grids were present, but the game skipped three socket records and a separate movable rock. There were also missing interactions on routes the first test never took.

| Section | What was missing or incomplete | What changed |
| --- | --- | --- |
| 2.1 · Hyrule Town | Stockwell sold the Boomerang, but Link could use it only in the fortress. | Early throws (`proof/src/crenel-optional-comparison.png`) now return to Link and interact with road enemies and cave Keese. The shop checks the 300-Rupee price. |
| 2.1–2.3 · Enemies | Some beetles lacked cover, two Keatons were absent, and the Gust Jar could not ground Peahats on the return route. Blue Tektites used the red variant’s movement. Falling boulders stopped early on the cliff. | Road and mountain enemies (`proof/src/mountain-enemies-comparison.png`) use their cover, vulnerabilities and movement records. Try lifting the rock above a beetle or removing it with the Gust Jar. |
| 2.2 · Western vine | The red Rupee at (792,356) was stored with the base map. The treasure code read only the later mountain rooms. | The climb (`proof/src/crenel-vine-comparison.png`) now pays 20 Rupees once, including after a save and a second visit. |
| 2.2–2.3 · Kinstones | The five chests already paid the right subtypes. Their pickup animation showed the bag. | The collected half (`proof/src/crenel-treasure-comparison.png`) appears above Link. Both paths to the fifth chest work. The eight buried prizes in the mine still require a later visit with the digging tool. |
| 2.3 · Summit and pillar room | The outdoor crossing, the loose rock by the summit ladder and the indoor pit were bypassed. | Both boulder puzzles (`proof/src/crenel-boulders-comparison.png`) now support one-tile pushes, filled sockets, room resets, mid-puzzle saves and Easy guidance. [Directions](Ascent.md#boulder-puzzles) |
| 2.3 · Mushroom cavern | The Gust Jar could not reach the pots on the opposite bank. | All four pots (`proof/src/ascent-gap-comparison.png`) can be pulled across the gap. A pot that falls into the pit leaves no item in midair. |
| 2.4 · Map chamber | Minish Link could reach the size portal by another path, but the marked ledge rejected the jump from the tunnel. | The eastward jump (`proof/src/flame-guide-comparison.png`) now reaches the lower floor before growing. Keyboard and tap both work. |
| 2.4 · Boss approach and fight | Fixed recovery pots healed immediately when broken. Gleerok skipped a separate turn choice in the last phase. | Four hearts and two Fairies appear as collectible drops (`proof/src/flame-guide-comparison.png`). The last sweep can change direction into a longer arc. |

### Optional mountain chests

The treasure test (`proof/src/crenel-treasure-test.cjs`) starts outside the caves. It checks each reward, the way out and reload behavior. The two blue subtypes recur in separate chests. Each chest pays once.

| Approach | How to reach the reward | Contents |
| --- | --- | --- |
| Dust at the base | Uncover the crack at (344,88), shrink and drop through it. | Red 111 |
| Minish wall entrance | Stay small after leaving the crack and climb at (456,24). | Blue 113 |
| Water cave | Bomb the west block, then the east block. Clear the middle for piece six. | Blue 114 and 50 Rupees in two chests |
| East ridge bridge | Enter the bombed wall and open the chest before climbing the ladder. | Blue 113 |
| Below the pillar | Enter from the upper stair. Push west, north, west. The second push can also go south from above. | Blue 114 |

The town checks (`proof/src/crenel-optional-test.cjs`) cover the shell cave, the three Fairies in the field, dust on the market rug, Beedle’s later stall and Anju’s timed route. The last Cucco round can be offered early. The tested dry detour took too long to finish it. No inventory lock was added. The base and cliff checks (`proof/src/crenel-detours-test.cjs`) include the bottle merchant’s hint, the three blue Rupees at the hidden spring and the Great Fairy’s 30-bomb upgrade.

The dungeon checks (`proof/src/flame-guide-test.cjs`) compare the five dungeon Kinstone subtypes with the USA records, test bomb damage during the Spiny Chuchu encounter and verify the pre-boss pots. The test log (`proof/src/crenel-walkthrough-checks.log`) lists each command.

## What version 24 missed

Each comparison shows the earlier build and the local change from the same camera.

| Area | Earlier behavior | Local change and verification |
| --- | --- | --- |
| Town entrance and west gate (`proof/src/crenel-approach-comparison.png`) | Tapping into town after visiting the hollow tree could immediately send Link south again. A pending spin challenge survived leaving the street. | Taps to the shop, dojo and guard lead into town. An intentional trip south still works. Leaving cancels the challenge, while a passed demonstration keeps the gate open. Test (`proof/src/crenel-approach-test.cjs`) |
| Mt. Crenel blocks (`proof/src/ascent-block-comparison.png`) | A marked block could move again after its first push. The upper stair route to the last side chest was unverified. | A 32-tick push leaves a fixed block. The Easy arrow follows ten pushing positions in the summit cavern. In cave 38.3, push west, south and west for Kinstone 114. The reward and locked positions survive a reload. Test (`proof/src/ascent-side-test.cjs`) |
| Compass and cart rooms (`proof/src/flame-traps-comparison.png`) | Bombs bypassed beetle armor. The false Rupee and bomb chains did not follow their encounter rules. | The first blast flips an armored beetle. Strike the exposed underside or use another blast. The disguised Rupee Like reveals itself on contact, steals Rupees and allows escape. Bob-ombs can ignite one another. Test (`proof/src/flame-enemies-test.cjs`) |
| Minish crossing and lower maze (`proof/src/flame-traps-comparison.png`) | Tiny Link missed the cart-room patrols. Traps could spot him through walls, and fixed blades hit him too far away. | Five Keese and two beetles cover the open passage. Covered tunnels offer shelter. Chasers ignore Minish Link. Blade contact uses the player’s size and the USA pixel offsets. The test checks the boundary and one pixel beyond it. [Tactics](FlameEnemies.md) |
| Floor fire and four-pot crossing (`proof/src/flame-crossing-comparison.png`) | Sword swings passed through the flames. The Gust Jar could not pull pots over the lava. | Sword strikes, spins, bombs and the Gust Jar can clear fixed fire. Clearing uses the USA drop table. Hold the jar on each pot, turn and release. A wall or another floor blocks suction. Test (`proof/src/flame-crossing-test.cjs`) |
| Rollobite lava room and Tompa’s Doom (`proof/src/flame-roller-comparison.png`) | A first sword hit moved the enemy immediately. The Gust Jar could not capture it. | A first hit curls the Rollobite in place for 180 ticks. Hit again to roll it, lift and throw it, or draw it into the jar and fire it into a hole. Both rooms preserve filled holes across reloads. Test (`proof/src/flame-roller-test.cjs`) |
| Gleerok’s arena (`proof/src/gleerok-embers-comparison.png`) | A sweep left no cuttable trail for the player to clear for recovery. | The trail burns until cleared or flooded. Sword, Gust Jar, bomb or falling rock can clear a flame and give a chance of a heart. Flooding gives no pickup. Test (`proof/src/gleerok-embers-test.cjs`) |

## Areas and rewards already present

- **2.1 · Hyrule Town** — Belari’s Bomb Bag, the first Kinstone fusion, the hollow tree’s fifth piece, the dojo, Wind Crest and west gate were reachable. Separate checks cover the 80-Rupee wallet and Anju’s ten rounds.
- **2.2 · Mt. Crenel’s Base** — The Trilby passage, 20-Rupee bottle, first vine, mineral water, mushroom crossing and green bean were playable. The first mountain heart piece is in the water cave.
- **2.3 · Mt. Crenel** — The ridge chest, 40-Rupee Grip Ring, second mountain heart piece, rain passage, bomb switch, miners, broken blade handoff and west exit all passed. Separate checks covered the Great Fairy, three merchants and extra cave exits. Mountain checks (`proof/src/ascent-block-checks.log`)
- **2.4 · Cave of Flames** — The bombable heart spur gives piece eight, raising capacity to six. The eight Spiny Chuchus guard the Cane. Both key pillars, the four-hole bridge, rail switches, currents, locked door, boss pit, three Gleerok rounds, Fire Element, Heart Container and green exit were reachable.

### Chest checklist

All seven optional chests also worked in version 24. The previous main route opened seven of the thirteen chests in total. The new route takes every detour. The separate treasure test (`proof/src/flame-treasure-test.cjs`) starts at six approaches and checks reloads, single payouts and both directions of the blue and red warps.

| Room | Progression chest IDs | Optional chest IDs and rewards |
| --- | --- | --- |
| Compass room, f21 | 50 Compass | — |
| Map chamber, f9 | 42 Dungeon Map | 41 Kinstone 113 |
| Rollobite lava room, f8 | 38 Small Key | 39 Purple Rupee worth 50 |
| Spiny Chuchu arena, f1 | 25 Cane of Pacci, 24 Small Key | — |
| Lower galleries, f16 | — | 44 Kinstone 114, 45 Kinstone 115 |
| Trap room, f20 | — | 48 Kinstone 116 |
| Lava basin, f23 | 57 Big Key | 56 Silver Rupee worth 100, 55 Kinstone 117 |

## Verification and limits

The packaged game (`proof/src/walkthrough-v25.log`) repeated the new game route through the green exit. All 16 release checks (`proof/src/staged-v25.log`) passed, including the two boulder puzzles, optional chests, save recovery and controls. The live scripts (`proof/src/live-v25.log`) match the release.

Run `node src/cave-walkthrough-test.cjs` from the local `proof/` directory. The automated run (`proof/src/crenel-walkthrough.log`) uses the game’s simulation, keyboard and movement targets with repeatable randomness. It starts a new game in Easy mode at ×5, without loading a prepared save or selecting a chapter. It logged 156,961 simulation ticks, 523 dialogue pages and three deaths through chapter 41. The game handled each recovery. The comparisons above are separate browser captures.

The same run activated the four Wind Crests, collected the western Rupee and the Great Fairy’s upgrade, filled all three boulder sockets and pulled both pots from the far bank. Its ten Kinstone chest rewards were five mountain pieces (111, 113, 114, 113, 114) and five dungeon pieces (113–117). These are collectible halves, separate from completed fusions. A second run from a version 20 Earth Element save (`proof/src/crenel-legacy.log`) took the shorter path, solved the puzzles and finished the fight with five full hearts.

- 41 focused checks (`proof/src/crenel-walkthrough-checks.log`) include the USA comparison of 19 dungeon rooms, 38 layers, 19,896 collision cells, 275 actors, 38 tile entities, seven transfers and 34 seams. The mountain extraction checked 33 rooms and 59 layers. Tests include 48 fixed fire tiles, all 21 dungeon holes, the Minish jump, hazards, rewards, weapons, merchant stock and boss timing.
- Boulder timing and save tests (`proof/src/crenel-boulders-final.log`) and final repeat checks (`proof/src/crenel-final-checks.log`) cover the route, reloads, revisiting the west portal and Easy-mode guidance. Some focused tests start at a room or checkpoint to repeat an individual interaction. Those starts are separate from the new game run.
- USA item table check (`proof/src/drop-rom.cjs`) verifies the two flame types against the supplied ROM with `node src/drop-rom.cjs --check`. The pickup tests force a known roll to check recovery. A heart is not guaranteed in play.

Rollobites still shuffle within their starting tiles and use cardinal shots. Patrol turns are deterministic. Falling rocks use the USA movement tables and room boundaries, with simplified deflection against terrain. Trilby Keatons use the existing fox rig and charge attack. Dagger theft is outside this implementation. The checks cover the listed routes and behaviors, without claiming frame-by-frame equivalence.
