# Gleerok and the Cave of Flames map

## Playing the encounter

Break the corner pots before entering the pit. Walk over the loose hearts and Fairies to recover. The four fixed hearts restore one heart each and the two Fairies refill health. A jar thrown into the shaft loses its contents.

Drop through the pit on B2. Watch the yellow glow in the centre of Gleerok’s orange shell. When it dies away and the spikes turn grey, aim just past the neck and use the Cane of Pacci (**C** by default). From the south rim, stand one tile right of the centre line and face north when Gleerok looks south. A head-on shot can bounce off the first joint.

Gleerok aims each shot separately. Watch the glow travel up the neck, sidestep once the jaws stop following you, then move again for the second shot. After each of the first two successful rounds, the next attack is a [sweeping stream of fire](https://www.youtube.com/watch?v=ifZOB3ipric&t=167s). The white-hot balls can still hurt Link as they roll along the ground.

Run along the [fallen neck](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=262s) and face the glowing heart. Press **Space** to strike. When the heart beats faster and the plates start shaking, retreat along the neck. Watch for [growing shadows on the shore](https://www.youtube.com/watch?v=ifZOB3ipric&t=185s) under the falling stones. A missed opening leads to a short quake. Breaking the heart’s first two damage thresholds also makes the lava expand.

Gleerok’s sweep leaves burning tiles on the rim. **Swing the sword** as you retreat, or aim the Gust Jar along the trail. Bomb blasts and falling rocks can clear it too. Clearing a flame can release a heart that restores one heart. Flooding removes flames without rolling for pickups. Compare the sweep and recovery with version 24 (`proof/src/gleerok-embers-comparison.png`).

The last phase chooses an arc at windup and can make another choice when the head turns back. Keep moving even after a short turn. The return sweep can reach 270°. Compare the pickups and the longer sweep (`proof/src/flame-guide-comparison.png`) · Test the three phases (`proof/src/flame-guide-test.cjs`)

**Watch for the orange flash.** A sword hit on the exposed heart lights the torso, five neck sections and head together. The color changes to red, then fades over the rest of the 18-tick damage cooldown. Blocked hits and bombs leave the normal colors in place. The heart pulses and the native head damage motion plays. The final hit also fades during the defeat scene.

After the basin drains, Link automatically approaches and takes the Fire Element. The USA event (`proof/assets/GBA-assets/tmc-master/data/scripts/sanctuary/script_PlayerGetElement.inc`) waits 120 ticks, moves him to (192, 168), waits eight ticks and starts the 184-tick descent. After a further 60 ticks he walks north for 48 ticks to (192, 144). Take the Heart Container on the north side and use the warp beside it to return to the [Cave of Flames entrance](CaveOfFlames.md).

## What comes from the cartridge

The USA room is area 81, room 0. The entry is at (192, 248) on layer 2 and enemy 36 is at (192, 152). The arena, damage windows and post-battle pickups use local ROM pixels, with 16 pixels per world tile. The comparison images use the background as a reference only.

| Event | Implementation |
| --- | --- |
| Arrival | Link glances left, right and north. Frame 90 starts the 45-tick exclamation at (+12, −24). The camera moves to the basin for the rumble, rise and 11 neck gestures. |
| Opening | The shell cools over 352 ticks. The Cane tests the first joint and the 18 × 16 half-extents of the shell centred eight pixels above the boss origin. |
| Aimed fire | In `sub_0802DCE0` the head tracks Link before the charge. The browser turns by 1/8 of a direction unit per tick, then holds the heading for the 34-tick charge and repeats for the second shot. |
| Return from the lava | `sub_0802E4C0` sets the attack counter to eight. Missing the first opening gives a short sweep on return. Later rounds force the rolling stream by resetting the previous sweep and repeat counter. |
| Sweep contact | The short sweep uses the distance to Link with a random offset of 0–511 sixteenths of a pixel. The long sweep gives each projectile 24 ticks in the air and 15 ticks rolling along the floor. A direct hit consumes that shot. The trail remains until cleared. |
| Crossing | The fallen neck supplies temporary ground heights and a safe route over lava. A 360-tick timer counts through zero. The final 120 ticks warn Link to retreat. |
| Damage | Three health thresholds of 240, 240 and 245 start from 255 each round. The current sword deals four points per hit, requiring four, four and three hits respectively. Bombs do not damage the heart. |
| Quake | A missed opening gives 240 ticks of falling rocks. After a successful round, the lava waits 207 ticks, advances for 601 ticks, holds and retracts. |
| Defeat | The flash masks the scripted relocation to (152, 216). The death animation, sinking neck and shrinking pool finish before the element descends at (192, 144). The heart and warp are at (168, 56) and (192, 56). |

The exporter (`proof/src/gleerok.py`) reads the supplied BZME cartridge, including the intro table at `0xCD7F8`, death gestures at `0xCD774`, thresholds at `0xCD844`, palette durations at `0xCD884`, hitboxes at `0xFD2D0` and rock offsets at `0x129978`. It also reads animation durations and the exclamation frames from the sprite tables. Run it with the same Python environment as the other asset exporters.

The [encounter](../src/gleerok.js) follows `proof/assets/GBA-assets/tmc-master/src/enemy/gleerok.c`, `proof/assets/GBA-assets/tmc-master/src/object/gleerokParticle.c`, `proof/assets/GBA-assets/tmc-master/src/projectile/gleerokProjectile.c` and `proof/assets/GBA-assets/tmc-master/src/object/thoughtBubble.c`. The engine advances combat at 60 ticks per second. The Three.js neck curve, shell trajectory, steering, projectile contacts, 18-tick repeat-hit protection and camera effects are adaptations. Frame-for-frame equivalence to a cartridge recording remains unverified.

The intro completion flag is `dungeon.flame.gleerokIntro`. Rebuilding the room mid-battle restarts the fight. Once `dungeon.flame.boss` is set, the pool stays drained. The Fire Element and container use separate flags, so a save can preserve an uncollected reward.

## Models and visual checks

The supplied LA `EnemyTurtleRock` provides the skinned jaw, eyes, head and neck plates. The 22-bone export keeps eight native motions for idle, wind-up, stun, damage and defeat. The shell uses the existing cave rock meshes and thorn pieces. `EnemyDeguTail` provides the exposed core and `EnemyDeguFlame` the fireball. The red brow, ivory mask and gold barbs distinguish the head from the walkable plates. The exclamation is the original thought-bubble animation from graphics bank 119.

The local Blender script `proof/src/gleerok-reduce.py` joins the eight ridges of the original Turtle Rock plate into one continuous scale and simplifies the repeated scales, thorns and core. The assembled boss uses 7,872 triangles, down from 16,668, excluding projectiles and terrain. The head retains the original mesh, weights and clips. The comparison sheet `proof/src/gleerok-review-pass3.png` pairs nine views at the 47° camera angle. These staged poses show the two shell states, attack cues, Cane impact, exposed heart, retreat warning and quake.

Open the model study (`proof/src/gleerok.html`). The left column in the study assembles the USA sprites. The other columns show the same poses in the game camera and from the side.

*Armoured and fallen Gleerok beside the USA sprites* (`proof/src/gleerok.png`)

Earlier arena study with the USA tile reference (`proof/src/gleerok-scene.png`)

### Lava rim and damage feedback

The [arena surface](../src/flame-art.js) uses the supplied Turtle Rock lava texture. The moving lava meets a glowing seam and a rounded crust. All three expand together and recede to reveal one continuous floor. Removing the recessed rectangular wall eliminates the dark strip along the north edge.

The 64 lava cells in the upper USA layer still span tiles 8–15 east and 5–12 south. The rounded edge is visual. The original hazard footprint, flood timing and route across the neck still apply. The outer crust marks the transition, so give the corners space during a surge.

In the supplied GBA code (`proof/assets/GBA-assets/tmc-master/src/enemy/gleerok.c`), `sub_0802D86C` shares the hit timer with the visible body parts. The [browser encounter](../src/gleerok.js) applies a single orange-to-red pulse to private copies of their materials. The colors return to normal without tinting Link, thrown rocks or the room.

Before and after, including the sword hit and full surge (`proof/src/flame-arena.png`) · Local comparison (`proof/src/test.html?arena=1&pair=1#road`)

## Map and inventory

[The dungeon chart](../src/shrine-map.js) decodes the original two-bit room masks using their individual row strides and origins. The 19 rooms span 1F, B1, B2 and B3. Visited rooms appear before Link finds the map. The map reveals unexplored rooms, and the compass marks unopened chests and the undefeated boss. Small chest coordinates come from the 64-column tile buffer. Big chests use their own pixel positions.

The [dungeon map](ControlsReference.md#inventory-and-dungeon-maps) shows the Cave of Flames Small Key count, Big Key, Map and Compass independently of Deepwood Shrine. The Cane of Pacci and Fire Element remain available outside the cave. The Kinstone Bag reports pieces found here.

The following captures use inventory fixtures to show the equipment and floor controls together. They combine items that a normal route may collect and spend at different times.

*Cane of Pacci, keys and elements in inventory* (`proof/src/gleerok-bag.png`)

*Cave of Flames B1 chart with current room, visited rooms, Link and unopened chests* (`proof/src/gleerok-map.png`)

## Local checks

Run from the project root with the local `proof/` folder present. These focused checks use the playable scripts under `src/`.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/gleerok-attack-test.cjs
node proof/src/gleerok-test.cjs
node proof/src/gleerok-input-test.cjs
node proof/src/gleerok-embers-test.cjs
node proof/src/flame-guide-test.cjs
```

The attack test compares the timing, threshold, angle, hitbox and rock tables with the supplied USA cartridge. It checks the Cane opening, separate aiming for each shot, the return sweep in all three rounds, rolling contact and projectile cleanup. The embers and guide tests cover clearing fire and supplies on the rim.

- `gleerok-test.cjs` checks all 19 masks, 13 chest coordinates, the opening, shielded hits, the missed opening, both floods, damage thresholds and the handoff to the reward scene. It also checks the continuous floor, rim geometry, all 11 flashes, the return to normal colors and the drained basin. A damage recorder keeps the stationary test character alive during the long timing checks.
- `gleerok-input-test.cjs` starts with a five-heart checkpoint at the landing. It drives movement, **C**, **Space** and **E** through the game’s keyboard handlers with live damage. It checks all three openings, the Fire Element, full healing after the Heart Container and the exit back to the entrance at stage 67.
- The local browser checks rendered the reference comparisons, selected the Cane and opened each of the four map floors.
