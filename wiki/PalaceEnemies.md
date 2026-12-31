# Palace of Winds fights and traps

[Palace approach](PalaceApproach.md) · [Walkthrough audit](PalaceWalkthrough.md) · [Controls](ControlsReference.md) · Arena views (`proof/src/palace-art-comparison-0.png`) · Hazard views (`proof/src/palace-art-comparison-6.png`)

## Winning the seven encounters

Room numbers below use USA area 112. Coordinates are in pixels from the top left of each room. A trigger includes its north and west limits and stops short of its south and east limits.

| Room | Start | How to win | Completion |
| --- | --- | --- | --- |
| 44 | Enter the rectangle from (40,216) to (232,248). | Defeat **two, four, then six Wind Wizzrobes**. Step out of the line of fire as the lights appear in each caster’s hands. Shoot or strike it while visible. | The three rosters advance through `0x8001`, `0x8002` and `0x70`. Open the chest at (120,216) for Roc’s Cape. |
| 41 | Enter the rectangle from (96,48) to (144,96). | The Wind Wizzrobe starts on the west side and the Ice Wizzrobe starts on the east. Move off their shared row before the first volley. | `0x6d` reveals the Kinstone chest. |
| 34 | Activate the four switches to set `0x8004`. | Face a charging Spiked Beetle and raise the shield with **G**. Strike its belly while it is upside down. The Cane of Pacci also flips it. Repeat for the second beetle. | `0x67` triggers `0x85` after 60 frames. |
| 28 | Enter from either side. | Three Fire Wizzrobes start in a triangle. Follow the flash where each one reappears. | `0x56` reveals the Dungeon Map chest. |
| 12 | Enter the rectangle from (32,96) to (208,128). | The Darknut at (120,88) blocks arrows and frontal attacks. Sidestep the sword and attack from behind or during recovery. | A Kinstone is possible on drop table 11 (`proof/assets/GBA-assets/tmc-master/src/object/deathFx.c`). Victory sets `0x7e` and targets the camera at (120,72). After 30 frames `0x84` starts the bridge by the blue shortcut. The camera holds for 120 more frames. |
| 8 | Enter the room. | The two Ball and Chain Soldiers start at (88,168) and (152,168). Stay clear of the spinning balls. Step sideways during a throw and close in as the chain retracts. | Each soldier drops 50 Rupees (`proof/assets/GBA-assets/tmc-master/src/enemy/ballChainSoldier.c`) with item ID `0x57`. Victory sets `0x40` and then `0x82` after 60 frames. The Small Key lands at (120,168). Collection uses its own flag `0x41`. |
| 5 | Enter the rectangle from (176,336) to (208,448). | Eliminate the two Spear Moblins in the middle while watching for Ice Wizzrobes at the north and south edges. | `0x3a` triggers `0x81` after 60 frames. |

The fight manager (`proof/assets/GBA-assets/tmc-master/src/manager/fightManager.c`) selects each additional enemy list. The [runtime](../src/palace-enemies.js) reads these lists, trigger rectangles, flag pairs and reveal delays from the [USA room data](../src/palace-rom-data.js). Saves retain each active fighter’s remaining health by ROM address, so later waves can reuse positions without bringing back a defeated fighter. Ordinary kills use the shared defeat history until Link dies. Permanent encounter flags survive death. Re-entering a completed arena does not repeat the waves.

## Reading the next attack

- **Wind, Fire and Ice Wizzrobes** raise two gold lights before firing. Step off the row or column they face. The wind spiral, orange flame and ice shards leave the hands eight ticks before the casting phase ends. The lime robe and paired lights follow the [single caster at 4:56:02](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=17762s) and the [six-caster wave at 4:56:50](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=17810s).
- **Spear Moblins** brace for 32 ticks and charge with the weapon in hand. Sidestep the point. **Bow Moblins** commit to a cardinal direction before releasing an arrow. The orange Stalfos throws a spinning bone that drops after its first second. The green one jumps.
- **Blue Chuchus** in room 19 spark when charged. A close sword strike can shock Link. Use the Boomerang to interrupt the charge, then close in. An overturned **Spiked Beetle** wriggles in the last second of its 150-tick opening.
- **Lakitu** winds up after a second in range. Watch for a yellow bolt. Another windup can start 15 ticks later and take a fresh aim. The final shot leaves 30 ticks of recovery and three seconds of rest. A cloud that has lost sight of Link needs to reacquire him.

## Hazards between rooms

- **Spiked rollers** move along the signed distances and speeds in the five projectile records. **Winders** have a head and four trailing flames. Each segment follows eight positions behind the previous one. Wait for the tail to pass.
- **Bombarossas** drift at two heights. The moving ones use the USA direction, travel time, speed and loop commands. An arrow sets one off and the blast can ignite nearby mines.
- **Skulls** can be loose, ready to dive or hiding a Stalfos. A fall from room 38 can land on the loose skull at (424,40) in room 50. Lift it or walk south or east. The skull blocks the way back once Link steps clear.
- **Floormasters** can carry Link back to the Palace entrance. **Rupee Likes** disguise themselves as red Rupees and take up to ten Rupees on a successful bite. A Lantern hit reveals the Stalfos inside a Gibdo.

## Optional actions and rewards

| Room | Action and result |
| --- | --- |
| 7 | The Spark (`proof/assets/GBA-assets/tmc-master/src/enemy/spark.c`) starts north from (88,56), then turns west. Throw either Boomerang from (120,56) toward it to release a Fairy after the 14-tick death effect. |
| 9 | Avoid the mines if you want to go north. An arrow north from (56,136) starts a five-mine chain. The last blast (`proof/assets/GBA-assets/tmc-master/src/object/smokeParticle.c`) reaches the crystal at (120,88) and closes the north door. Leave south and return to reset the local shutter. |
| 16 | Face east from (232,200) and swing. The skulls at (248,200) and (248,216) each hold one heart. The skull at (264,200) holds a Fairy. |
| 17 | The three Lakitu (`proof/assets/GBA-assets/tmc-master/src/enemy/lakitu.c`) hover over empty space. Knock one down with the Boomerang between attacks, or aim the Gust Jar continuously for 60 ticks. Stand at (72,168) facing west or (136,184) facing east to avoid the cracked tiles. |
| 21 | Save a bomb by firing east from (312,248) as the moving Bombarossa turns south at (392,232). The arrow reaches the mine between the two cracked blocks at (408,248) and (408,264). Both openings persist after reload. |

The [walkthrough comparison](PalaceWalkthrough.md) found that the Boomerang was unavailable, ground mines could miss nearby switches and cracked stones, and the soldiers used random drops. The existing maze skulls already had their fixed contents. Hold the Boomerang button to steer the Magical Boomerang. Neither version is available during the [Gyorg Pair](GyorgPair.md) fight.

## Models and fidelity

The enemy exporter (`proof/src/palace-enemies.py`) reads the USA enemy definition table at file offset `0xd2c58`, following alternate form pointers when present. It adds the LA Ball and Chain Soldier and orange Stalfos meshes, skeletons, weights and motions, plus Wizzrobe clips, to the existing model library. The soldiers use the LA iron ball and eight separate links. The monster positions and contact tests run independently of the animated bones.

Several roles use the closest supplied LA rig. The room 12 Darknut uses Master Stalfon with a red armor tint based on USA palette `0x176` at file offset `0x5a3d80`. Both Moblins use the spear Moblin with their own weapons, the Spiked Beetle uses Togezo, and Lakitu uses an Octorok on a cloud. The three Wizzrobes share one rig with different colors. Bombarossas use the bomb model. Enemy steering, targeting, attack windows, weapon reach and damage reactions are browser adaptations. Movement and animation clocks restart on reload. These behaviors have not been verified frame by frame against the handheld game.

## Verification

With the local proof tools available, set `$env:PICORI_RELEASE = (Resolve-Path src).Path` and run `node proof/src/foe-palace-rom.cjs` from the workspace root. The test extends `palace-enemies-test.cjs` with the USA half-widths and half-heights for the 20 non-Darknut enemy types. See [enemy timing](LateEnemyMotion.md) for the attack checks and comparison views.

- Checked **211 ordinary placements** and **26 fight placements** across 21 enemy types. Checked skin weights, skeletons and native clips on 17 animated models.
- Exercised all seven encounters and nine waves. Checked actual damage and death, movement by keyboard and tap after recovery, restored positions, active health, victory flags and reward visibility. Automated damage calls finish the fights after checking defense and recovery.
- Checked both side entrances to room 28, three open approaches to room 8, the skull landing in room 50, rail looping, ordinary defeat persistence, roller reversals and contact, and the Winder tail delay.
- Used keyboard inputs for the Spark, both Lakitu tools, both arrow shots in rooms 9 and 21 and the skulls in room 16. Checked both fixed soldier drops and selected a valid Kinstone roll for the Darknut. The tests restore individual rooms for these cases.
