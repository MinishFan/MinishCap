# Dark Hyrule Castle fights and the three bells

[Castle maps](DarkMaps.md) · [Controls](ControlsReference.md) · Bridge and Keatons (`proof/src/dark-art-comparison-1.png`) · Three Darknuts and soldiers (`proof/src/dark-art-comparison-6.png`) · Blue warp, ghosts and false doors (`proof/src/dark-art-comparison-7.png`)

## Reaching the roof

**153 · The Bells.** From the room with the red warp, use the Big Key at the north door. Walk up the bridge. Vaati announces the three chimes and Ezlo urges Link to hurry. Watch the soldier wind up, step sideways when the ball extends and approach during the pullback. Go north into the Keaton hall. The first chime sounds near the entrance. Dodge the charging Keatons, make a horizontal line of four Links and stand on all four switches at the north end.

**154 · Three Darknuts.** Walk north from the south door. Ezlo reacts to the second chime. **The 10,800-frame countdown begins at this point**, giving about three minutes at 60 frames per second. The camera moves to the three Darknuts at (136,88), (168,88) and (200,88). Their shields block arrows and frontal hits. The black guard in the middle has 26 HP. The red guards on either side have 20 HP each.

Watch each knight’s shield and sword separately. The shield brightens while the knight guards. A flash along the raised blade warns of the cut. Step around the swing or use Roc’s Cape to jump over it. Turn on landing and strike its back. The front also opens during the second half of the cut and recovery. You can detonate a Remote Bomb beside its shield. Move in quickly, especially against the black Darknut. The red guards are stunned for 45 frames and the black guard for eight. A normal bomb explosion has the same effect.

After the last guard falls, go through the north door at (168,40). **Entering the rooftop platform stops the timer.** Defeating the guards alone leaves it running. The handoff puts Link at (120,360) in area 137, room 0.

If the third chime sounds first, the scene cuts to Zelda at (120,104) and Vaati at (120,152). Ezlo reacts and Game Over appears. Continue returns Link to the bridge entrance at (136,280) with full health. The retry clears the ritual and bell flags and resets the three Darknuts. Earlier unlocked doors, cleared tower fights and key items remain intact. Returning directly to the bridge is a browser retry choice. The original save and quit menus are outside this sequence.

### Script checks

The extractor (`proof/src/dark-enemies.py`) reads the script operands and auxiliary actor lists from the local USA image. The source scripts (`proof/assets/GBA-assets/tmc-master/data/scripts/dhc`), timer callbacks (`proof/assets/GBA-assets/tmc-master/src/gameUtils.c`), room initialization (`proof/assets/GBA-assets/tmc-master/src/roomInit.c`) and auxiliary scenes (`proof/assets/GBA-assets/tmc-master/src/cutscene.c`) determine their order.

| Scene | File offset | Trigger centre and radii in USA pixels | Message IDs | Flag |
| --- | --- | --- | --- | --- |
| Bridge announcement | `0xe4a4` | (136,248) ± (32,8) | `160c`, `160d`, `160e` | `0x7c` |
| Keaton hall, first chime | `0xe504` | (168,376) ± (128,16) | `1617` | `0x7d` |
| Three Darknuts, second chime | `0xe544` | (168,192) ± (128,8) | `1622` | `0x7e` |
| Rooftop failure | `0xe58c` | Timer expiry | `1625` | Clear `0x77` through `0x7f` |

The three region checks use whole pixels. The west and north limits are exclusive. The east and south limits are inclusive. Messages come from the supplied USA translation table. The clock uses the literal at `0x534a8`. Saving mid-fight keeps the remaining time and the HP of individual guards. The inventory pauses gameplay.

## Castle encounters

Room numbers refer to area 136. The [encounter controller](../src/dark-enemies.js) uses the USA fight lists, including their door, delay and camera records. A room flag starts with `0x8000`. Other flags here belong to the castle save.

| Room | Encounter | Completion and result |
| --- | --- | --- |
| 31 | Darknut guarding the throne | `0x5e` → `0x8e` opens the exit. |
| 20 | Two Ball and Chain Soldiers | `0x54` → `0x8b` opens both side doors and activates the red warp. The Big Key door is separate. |
| 10 | Darknut by the blue warp | `0x48` → `0x86` activates the warp and shows the four tower fights. |
| 14 | Northwest Darknut | `0x4c` → `0x88` opens the north gate. |
| 16 | Northeast pair | `0x4d` → `0x89` opens the north gate. |
| 19 | Southwest pair | `0x53` → `0x8a` opens the south gate. |
| 21 | Southeast Darknut | `0x56` → `0x8c` opens the south gate. |
| 11 | Northeast Ghini and three decoys | `0x49` → `0x87` opens the east exit. |
| 26 | Southwest Ghini and three decoys | `0x5b` → `0x8d` opens the south exit. |
| 6 | Three Darknuts on the way to Vaati | The approach sets `0x8000`, the first camera cue sets `0x8001`, victory sets `0x8002` and the north door opens at `0x8003`. |

The four tower encounters become active only after the blue warp fight. The preview loads each room in turn, shows its guards after 60 frames and holds for 120 more. It restores Link to the original room without marking the towers explored. Each Ghini room chooses the real ghost and its three decoys from the four coordinates in property 9. Defeating the real ghost removes its decoys.

On entry to a guarded tower room, Link walks through the door at 1.25 pixels per frame and takes six further steps. The engine retains the fractional landing coordinate. From the east, Link stops at x = 215.75. This places him inside the northwest trigger, whose eastern limit is x = 216. Reloading a valid position keeps it. A save stranded behind a sealed door returns Link to floor inside the arena.

### Reading a Darknut’s attack

The [Castor Wilds and Fortress](../src/wind-combat.js), [Palace](../src/palace-enemies.js) and castle encounters share the LA Master Stalfon rig. The [silver knight at 6:40](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=400s) informed the Fortress knight’s silver armour and burgundy trim. The [black knight at 18:07](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=1087s) informed the charcoal plates, gold shield and bright yellow visor. The shield and blade cues follow each knight’s own guard and swing clips, including when all three attack at different times.

The USA `DarkNutSwordSlash_UpdateType0` table at `0x1293e0` has four directions with six successive hitboxes each. The browser maps the six short half-widths of the south-facing set to the left and right sword animations. The attack sweeps across the direction the knight faced on guard. The opposite side stays clear until the blade reaches it. The fourth sample opens the front of the armour, following the change to hit type `0x51` in `darkNut.c`. Arrows still bounce. This adapts the directional footprints to continuous 3D facing and keeps the existing lunge distances and clip timing.

### Crossing the pit in room 17

Stand south of a Bob-omb in either side lane. Hold the Gust Jar toward it until it sits at the nozzle. Keep holding the jar, walk to the middle of the south bank, face the cracked stones and release. A central hit clears all three, even with an empty Bomb Bag. Releasing early interrupts the pull. A live Bob-omb can explode in Link’s hands.

The USA Bob-omb code (`proof/assets/GBA-assets/tmc-master/src/enemy/bobomb.c`) supplies the pull resistance of 60 and the 120-frame fuse. The browser samples the flight from Link through the nozzle and over the pit, then invokes the usual bomb blast at the obstruction. The three stones retain separate flags `0x50`–`0x52`.

The Darknut collision handler (`proof/assets/GBA-assets/tmc-master/src/enemy/darkNut.c`) selects action 11 for bomb smoke (`0x16`). File offset `0xCAB10` gives 90, 90, 45 and eight frames for types 0 through 3. The USA collision matrix at `0xB7B74` gives zero damage against the shield and four during exposure. The browser uses its attack recovery state for the exposed window.

## Dodging the castle enemies

- When a **Keaton** stops to listen, sidestep its line. It holds that direction when it bursts forward after 30 ticks. The **bridge soldier** also commits to a line before throwing the ball.
- Watch the hinge of a **Door Mimic**. Its 18-tick rattle leads into a slam on the opening side. The floor behind the door is safe. A **Flying Pot** only shakes when Link approaches on its floor.
- A **Wallmaster** marks one landing point, then falls three pixels per tick. Step away from the shadow. A missed grab gives Link time to pass as the hand rises at two pixels per tick.
- Give **Moldorm** room to turn. Each segment follows the path taken by the head six game ticks after its predecessor. Let the smallest segment pass before crossing.
- **Sensor blades** flare during a charge. Rail blades cool during a stop. The fire bar flames lean against the sweep and follow the local floor under each flame.

The [shared combat notes](LateEnemyMotion.md) describe the checks for all 22 non-Darknut castle types, including recurring Palace enemies. The local `proof/src/foe-dark-rom.cjs` suite checks the cartridge's hitbox dimensions alongside the castle encounters, timers, gates, retries and reloads.

## Traps and models

The 17 spinning fire bars place their flames at 14 pixels from the pivot, then at 12-pixel intervals. Room 39’s blade trap follows the direction, duration, pause and loop commands of property 8. Four sensor blades in room 47 charge when Link lines up with them. Two Winders in room 49 trail four flames behind each head. Wisps in room 48 impose a 600-frame item restriction. Watch for Door Mimics in rooms 48 and 53, and for falling hands in room 8.

The LA Degu Ghini and closed door use their original meshes, skin weights and native motions. The [shared combat code](../src/palace-enemies.js) also supplies the iron-ball soldier, Stalfos, Wizzrobes and other recurring foes. The Darknuts adapt the LA Master Stalfon rig with distinct colors. Keatons use the fox rig and Wisps use Spark. The bell cue uses the local LA tower effect. Enemy steering, collision windows, attack animations, camera fades and held-item effects are browser adaptations. Their timing has not been verified frame by frame on handheld hardware. Enemy movement and animation clocks restart when a room is rebuilt.

## Verification

Run these checks from the workspace root with the local proof tools. The castle test verifies the USA image by SHA-1 and independently reads definitions and placement bytes.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/wind-combat-test.cjs
node proof/src/palace-enemies-test.cjs
node proof/src/dark-enemies-test.cjs
node proof/src/darknut-arc-test.cjs
node proof/src/darknut-armour-review.cjs
```

The directional test checked all 24 USA slash pointers, the six half-widths, 96 facing and timing samples, a frontal block during the draw and a successful counter on the follow-through. The local comparison (`proof/src/darknut-armour-pairs.png`) shows eight matched poses with Link hidden for visibility.

- Checked 125 ordinary and 15 encounter records across 23 enemy types, along with 16 animated models. The two static prop meshes and the separate Vaati boss encounters have their own behavior.
- Exercised all ten fights with damaging attacks, deaths, repaired saves, valid reloads, keyboard movement, tap routes, restored HP, completion flags and gate reveals. Checked all eight scripted tower approaches and ten saves stranded at closed doors. The test uses direct combat calls to finish encounters after the live damage checks.
- Checked the four preview rooms and guard lists, Ghini positions, fire bar revolution and contact, sensor blade alignment, rail travel, Wisp duration and ordinary defeat persistence.
- Ran the entire 10,800-frame countdown, including a save and reload. Checked the failure scene actors, dialogue and bridge retry. Separately walked through the open north door and confirmed that the timer stopped before the rooftop scene.
- Combat checks (`proof/src/dark-combat-walkthrough.log`) cover a Remote Bomb and follow-up hit, the red, black and red roster, a keyboard Cape jump and back strike, an interrupted Gust Jar pull and a live fuse. The empty-bag Bob-omb test starts at (72,270), carries the bomb to the centre, launches it across the gap and reloads all three cleared stones.
- Room 17, the three guards and Vaati (`proof/src/dark-art-comparison-9.png`) show the 47° gameplay views beside the USA backgrounds. Moving actors and effects appear only on the gameplay side.
