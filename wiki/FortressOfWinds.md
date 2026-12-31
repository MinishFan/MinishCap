# Fortress of Winds

[Walkthrough audit](FortressWalkthrough.md) · Minish routes and spike shelters (`proof/src/fort-detours-comparison.png`) · Combat changes (`proof/src/fort-combat-comparison.png`)

[Combat shutters and Mazaal retries](ArenaRetries.md#fortress-of-winds) · Death and reload checks (`proof/src/fort-retry-test.cjs`)

[Play locally](../src/index.html) · [Wind Ruins](WindRuins.md) · [Puzzle walkthrough](FortPuzzles.md) · [Mazaal](Mazaal.md) · [USA records and Wind Crests](FortMaps.md)

## Where to start

Choose **Inventory → Chapters → 68 · Fortress of Winds** if you have reached the entrance. A save from the previous local build in the hall works too. If you have just made the first duplicate at the Sanctuary, open the [south gate](Sanctuary.md#walkthrough) and follow [the route to Castor Wilds](CastorWilds.md).

Bring the Bow, bombs and the infused White Sword. Pick up or slash the skulls for supplies. **V** fires an arrow, **Space** attacks or charges, **E** operates a lever or moves a block, **Shift + E** pulls a statue and **R** changes size at a portal. Face soft earth and use **N**, **RB + Y** or **Dig** after finding the Mitts. The [control list](ControlsReference.md) covers remapping.

## Easy mode

The arrow follows the next unlit eye. If the first one closes before the second shot lands, the arrow returns to it. When charging the White Sword, follow the marker from the first split tile to its partner. Once the copy appears, the marker shows which switch Link should stand on for that formation.

During the Mazaal fight, shoot the palm eye with the Bow. When the hand falls, the marker follows the exposed bracelet. Once both hands break, shrink at the indicated portal and follow the arrow into Mazaal’s moving mouth. Use the Mole Mitts to reach the marked pillar inside.

## Checkpoints

The numbers in the first column are the ones shown in Chapters. Saves keep the earlier chapter IDs.

| Chapter | Save ID | What to do |
|---|---|---|
| 68 · Fortress of Winds | 94 | Count the five north doors from the left. Start with the second or fourth. |
| 69 · The falling keys | 95 | Follow each key through the pits and claim it downstairs. The first pickup sets this checkpoint. |
| 70 · The divided hall | 96 | Unlock a north door in the central hall. Take the west branch for the Mitts. |
| 71 · Mole Mitts | 97 | Dig into sealed passages. Solve the statues and recover the eastern Small Keys. |
| 72 · The Big Key | 98 | Push the one-way stone west and jump off the west side. Return to the center exterior stairs. |
| 73 · Mazaal | 99 | Fight the guardian, shrink and enter the mask three times. |
| 74 · The rooftop | 100 | Claim the Heart Container after victory. Go north and read the tablet. |
| 75 · Ocarina of Wind | 101 | After returning to Wind Ruins, [equip the Ocarina on X](ControlsReference.md#equip-an-item-on-x). Resume outdoors at full size and press **X** or keyboard **H**. |

## Route through the three floors

1. **West and east keys.** On the west route, shoot the wall eye, clear the Stalfos and ride the moving platforms. Shoot each pair of eyes within 90 frames. The north detour leads to the Compass. Use paired Links to move the large stones. On the east route, use the lower levers, split four tiles apart and enter a dormant Armos as Minish Link. Pull each upper lever and follow the falling key to its ground-floor room.
2. **Central stairway.** The middle entrance leads past the two shortcut pads. Climb the stairs in the main hall to find the Map. Choose **Dungeon map** to check your keys and visited rooms. The Map reveals unexplored rooms on all three floors. The Compass adds unopened chests and the guardian. Open the two branch doors with separate keys.
3. **West branch.** Dodge the blocks on the moving platform and shoot both eyes across the pit. Defeat the Darknut, pass the moving blades, then follow the high path east. Bomb the cracked north wall between the skulls. Take the Mole Mitts from the large chest and dig through the bank. Return along the upper path and break the skulls to reveal the drop arrows.
4. **East branch.** Cross the temporary bridge and clear the Floormasters. In the next room the western corridor leads south. Cover two opposite switches with statues and use two Links on the other diagonal. Collect the key, unlock the south door and continue to the Minish opening. In the chamber beyond it, grow, press the switch, dig to the key, shrink to exit and grow again. The [puzzle guide](FortPuzzles.md) gives exact pushes and alternative approaches.
5. **Big Key.** Dig across the far eastern exterior to the locked third-floor passage. Use the **right shaft** to land on the chest side of the partition. The left shaft leads to the retry path. After opening the chest, push the stone left and walk or tap toward the west chevrons. Cross back to the central stairs and dig through the middle exterior section. The red shortcut and boss door are on the top floor.
6. **[Mazaal](Mazaal.md).** Shoot each palm eye and slash the stunned bracelet. When both hands break, shrink at a corner portal and enter the mouth. Strike the glowing pillar. In the later rounds, dig to reach it. Grow again after ejection. The Heart Container increases maximum health before the refill.
7. **Rooftop.** Approach the tablet from the south and interact. Walk south to collect Zeffa’s drop. Saving between the drop and pickup keeps the instrument on the ground. The USA events use the tablet message `19:36`, item `5:23`, Ezlo `19:37`, the white transition to Wind Ruins at (408, 104), then Ezlo `28:3`. The first Ocarina flight adds Lake Hylia. Five other [destinations](FortMaps.md#rooftop-and-fast-travel) depend on activated crests.

Continue from **75 · Ocarina of Wind** with the [Lake Hylia and library walkthrough](Droplets.md). The first visit to the lake unlocks **76 · Lake Hylia**.

The first and fifth north doors in the entrance hall lead to optional rewards. Small Keys, Map, Compass, Big Key and warp flags belong to this dungeon. A marked ledge never fires on idle or reload. If a Wallmaster catches Link it takes him to the central stair room. Ordinary enemies stay defeated until death. Completed battles, opened chests and the bomb opening remain cleared.

## Reading the attacks

| Enemy | What to watch for |
|---|---|
| Flying Skull | A loose skull shakes for 30 ticks, rises six pixels and picks a direction. Step aside during its ten-tick pause. Some skulls instead stand up as blue Stalfos. Plain skulls still give supplies. |
| Blue Stalfos | Inside 36 pixels it prepares to leap. Move away from its landing spot during the 15-tick pause at the top. The Gust Jar and Cane can still remove its head. |
| Spark | Watch for a gold flash by the wall. A Boomerang destroys the Spark and releases a Fairy after 14 ticks. |
| Wallmaster and Floormaster | The falling hand marks a single spot for 90 ticks. Leave that shadow before it descends. A crawling hand can correct its course every four ticks, so keep moving or stun it. |
| Darknut in room 16 | Face the knight and hold **G** through the sweep. Release the shield and strike as its sword passes. The shield still covers the front while the blade rises. |
| Wind Wizzrobe and Torch Trap | Sidestep as the caster raises its hands. In room 35, shoot when the caster is visible. If a spell hits Link, wait for him to recover before firing again. The four torches fire separately from the spells. Each timer pauses within 32 pixels of its torch. Clearing the fight disables the traps. |
| Moldorm | Give the entire winding body room in the exterior tunnels. The three segments follow the head around bends at eight-tick intervals. |

The [Fortress gameplay reference](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=7381s) shows the contrast between the electric Spark and the pale skulls above the levers. The client keeps the LA actors and their native motion. The timing references are the matching routines in `tmc-master/src/enemy/`, including `wallMaster2.c` for the ground hand and `wizzrobeWind.c` for the casters. Flight paths, visual scale and contact radii are 3D adaptations. The room records, collision grids, shutters and reward flags stay separate from the visuals.

Local checks use `PICORI_RELEASE` set to the absolute path of `src/`. The scripts and images stay under the ignored `proof/src/` folder.

- `fort-rom-test.cjs` compared 33 maps, 66 layers, 376 actors and 23 conditional records with the supplied USA cartridge.
- `fort-enemies-test.cjs` checked the Darknut’s guard, sweep and recovery, then both Wizzrobes. A Bow input during hit recovery spent no arrow. Reloading after the first defeat left one Wizzrobe and a closed shutter. After the second defeat the shutter opened and the chest awarded 80 shells once. Both encounters and south exits also passed in Easy mode at ×5.
- `wind-fort-wave.cjs` checked Wizzrobe damage and the shutter after reloading a fight, a Floormaster carrying Link to the hall, skull variants, the Boomerang Fairy, both ways to disarm Stalfos and defeat records across death.
- `wind-fort-details.cjs` checked Wallmaster targeting and recovery, the Stalfos jump, Moldorm segment delay and a wind spell after Link stepped aside. `wind-fort-review.cjs` renders matched camera views.

## Sources and adaptations

The [map audit](FortMaps.md) covers 33 additional USA rooms, both tile and collision layers, 376 entity records, doors, drop regions, moving paths and travel coordinates. The existing entrance hall is separate. The game uses USA text and script references from the local ROM and `tmc-master`. It renders 3D surfaces over the extracted grids. The GBA room backgrounds appear only in the comparison tools.

Asset conversion (`proof/src/fort_assets.py`) uses the supplied LA models, textures and animations. The Mitts combine the level-two bracelet and shovel meshes. Link uses the shovel and Ocarina clips. The outer rooms use LA stonework and diggable earth. Zeffa uses the orange bird rig. The EOW set in this workspace supplies the returning overworld cast, including the town NPCs. It contains no matching Fortress monsters or guardian. [Mazaal](Mazaal.md#art-and-verification) uses a 7,689-triangle custom model with LA details.

The 3D camera, contact distances, enemy movement, leap arcs, lever pulls and cinematic timing are adaptations. The Ocarina has an animated performance and flight effects without a reproduced melody. The USA data checks cover source records. Exact frame timing and every collision outcome have not been compared against an emulator.

## Comparisons and repeatable checks

The local `proof/src/wind-scene-returns.cjs` checks for `mazaal` and `fort-roof` replayed Mazaal’s defeat, the Heart Container pickup, the tablet scene and the Ocarina transfer to Wind Ruins. Visible models and active enemies matched the same saves after reload. These checks cover individual scenes using battle and roof setups.

West rooms and Mitts (`proof/src/fort-west.png`) · East rooms, Big Key and rooftop (`proof/src/fort-east.png`) · Mazaal and both interiors (`proof/src/mazaal.png`)

Each sheet pairs the local USA view with the Three.js camera centered on the same position. Regenerate the views with west (`proof/src/test.html?fortView=1#road`), east (`proof/src/test.html?fortView=2#road`) and boss (`proof/src/mazaal-review/test.html?reunion=1#road`). The inventory check (`proof/src/test.html?fortBag=1#road`) exercises the three floors, ownership, chapter count and Ocarina selection in a disposable browser session.

| Run from the local `proof/` directory | Checks |
|---|---|
| `node src/fort-rom-test.cjs` | Independent USA record and collision comparison |
| `node src/fort-paths-test.cjs` | Transfers by keyboard and tap, reloads, east stairway, Minish key walk |
| `node src/fort-ledges-test.cjs` | 18 drop markers, 36 jumps and 18 landing reloads |
| `node src/fort-puzzles-test.cjs` | Bow crossings, timed eye targets, split panels and switch pairs, stone pushes, levers, doors, bomb seal and rewards |
| `node src/fort-enemies-test.cjs` | Darknut counters, skulls, Stalfos, Wizzrobes, Floormasters, Sparks, ammo, death and persistence |
| `node src/mazaal-test.cjs` | Three rounds, bracelet and mouth targets, interior routes, attack hits, size changes, saves, healing and exits |
| `node src/fort-roof-test.cjs` | Inscription, pickup after reload, dialogue order, return and chapter replay |
| `node src/fort-fast-test.cjs` | Flight animation, cancellation, confirmations and six landing saves |
| `node src/controls-test.cjs` | Remapping, simulated pad and touch controls including digging |

The Edge check passed at 1100 × 840 and 412 × 866. The checks combine live inputs with room-specific setups. Passage and puzzle tests isolate some enemies and gates. They do not represent a continuous manual playthrough.

### Blade and roller warnings

* **Room 20** — Wait in one of the four holes while the two rollers pass. Watch the warm glint as the rollers reach the end of their 129-pixel run. Both LA meshes spin around the axle. The USA type-3 contact box at `0xFD4D0` extends three pixels across and 32 pixels along the shaft before accounting for Link’s own hitbox.
* **Room 21** — The four blades follow separate rails. Each glows during the last ten ticks of a moving section and clinks at the corner. A pause in a rail program leaves the blade stationary.
* **Room 25** — Step off the row when a blade starts glowing. Both sensor blades charge at two pixels per tick, travel up to 88 pixels horizontally or 16 vertically and return at three quarters of a pixel per tick. The directions and speeds come from `sensorBladeTrap.c` and USA tables `0xCD3D4` and `0xCD3DC`.

The local check `proof/src/blade-route-check.cjs` covers both sensors, all four rail cycles, roller contact and saving in the shelter at (120, 312). The [library cave](TempleEnemies.md#library-cave-blades) uses the same sensor routine with its own limits.
