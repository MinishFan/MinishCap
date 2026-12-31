# Vaati and the rescue of Zelda

The battle starts after the timed Darknut fight. Reach the statue platform while the bell timer is running. On success the timer stops at the room transfer. The failed timer scene uses a separate actor list and does not start the battle.

## Route and controls

The chapter numbers below are the ones shown in Inventory. Coordinates are USA room pixels, with north at the top.

| Chapter | Area | What to do |
| --- | --- | --- |
| 155 | Vaati Reborn, `h136_6` | Cut down the orbiting eyes and strike the exposed central eye. In the last round, aim the Gust Jar at each dark covering first. |
| 156 | Vaati Transfigured, `h140_0` | Reveal the outer eyes with arrows. Dodge falling rocks and cut dark patches with the sword to find more arrows. Match the four red eyes with four Links on the split tiles. Approach in formation, swing together, then attack the exposed core. |
| 157 | Return to `h136_6`, then `h137_0` | Head north. After Ezlo speaks, stand in line with the statue and release a charged spin. One of the four rays must touch Zelda. |
| 158 | Castle escape | Follow the escape route with Zelda. The encounter in the garden leads to the final battle. |
| 159 | Vaati’s Wrath, `h139_0` | Flip a hand with the Cane of Pacci. Shrink at the top-left stone and enter the [glowing ring in the palm](#wraths-arms). Hit the red eye, leave to the south and grow at the stone. Repeat for the other hand. Use the Flame Lantern in the second arm. |
| 159 | Final volleys | Grow again. Form a horizontal line of four Links on the south panels. Face north and return all four shots together. Strike the exposed eye. Complete this sequence three times. |
| 160 | Castle garden, `h137_1` | The falling cap leads into the ending sequence. |

The default keys are Space for the sword, F for the Gust Jar, V for the bow, C for the Cane of Pacci, R for the portal and L for the lantern. Hold the sword button through a full charge and walk across the four matching panels. After the copies form, release the button and use a fresh sword press to attack together.

### Reborn’s guards, lasers and purple spell

Watch for [the fire volley and warp at 3:38](https://www.youtube.com/watch?v=q5i4WTt7rH0&t=218s). Step across the line of fire once Vaati aims. Wait for him to reappear before swinging. Clear both guards in the first round and four in each later round. His mantle opens to reveal the central eye for up to 192 ticks. The first hit starts a 72-tick window for follow-up strikes.

When the orbiting eyes flash gold, step clear of the thin red lines. These are warnings. The broad, bright beams that follow deal damage. Cutting down a guard interrupts its beam. In the last round, [hold the Gust Jar on a covered eye](https://www.youtube.com/watch?v=q5i4WTt7rH0&t=283s) until the darkness lifts, then use a separate sword strike. The jar can also draw in the purple spell before it reaches Link. In Easy mode the arrow follows the incoming spell.

If the spell grabs Link, repeatedly press directions or attack, or tap the playfield. Holding a direction counts only once. The USA spell (`proof/assets/GBA-assets/tmc-master/src/projectile/v1DarkMagicProjectile.c`) lasts up to 300 frames including flight. Each fresh input frame adds one or two points toward the 49 needed to escape. Link loses half a heart after 60 frames of restraint and every 30 frames thereafter. Saving preserves elapsed time and escape progress.

### Transfigured’s four targets

Shoot the [eight gold-rimmed eyes](https://www.youtube.com/watch?v=q5i4WTt7rH0&t=352s) until you find the four red pupils. Dark blue eyes are still sealed. Cyan eyes with a closed seam are decoys. Once all four targets are visible, new electric shots travel at half speed. Watch for staggered shots and, in the last round, rocks before each barrage.

Choose the split panels that match the red eyes. For a [side attack like the one at 6:42](https://www.youtube.com/watch?v=q5i4WTt7rH0&t=402s), line the copies up vertically. Connect with all four targets within 16 ticks. When the check succeeds, Vaati stops moving, airborne attacks disappear and the core stays exposed for 192 ticks. Dark patches already on the floor remain dangerous.

### Wrath’s arms

The **shrinking stone is in the top-left corner of the platform** at (48,40). It is visible from the start of the fight.

1. **Flip a hand** with the Cane of Pacci (**C** by default). If the arm dives, step away from the orange mark and wait for it to surface. The stone and the overturned palm both glow after a successful hit.
2. **Shrink** at the stone. Walk up from below or tap the stone to approach it, then press **R** or use the on-screen **Shrink** button. The stone stays in the arena.
3. **Enter the palm** while small. Walk into the centre of the glowing ring inside the gold cuff, or tap the ring. Entry is automatic. If the hand turns back over, grow at the stone and hit the hand again.
4. **Strike [the moving red eye](https://www.youtube.com/watch?v=q5i4WTt7rH0&t=681s)** with the sword. In the second arm, light the Flame Lantern (**L**) first. Either hand can be the first one.
5. **Leave through the south passage** and grow at the same stone. Repeat for the other hand. After the second arm, grow again and head to the four southern panels.

The hand stays overturned for 15 seconds of gameplay. The shrinking sequence pauses that timer. The time inside is 30 seconds minus the whole seconds left on the overturned arm when Link enters. Easy mode updates the objective and arrow for each step. The glow and tap controls also work in Normal mode.

### Wrath’s three knockdowns

After both arms fall, dodge the electric sweep and wait for Vaati to return to the centre. The four eyes flash cyan for 120 ticks before [the simultaneous volley at 13:17](https://www.youtube.com/watch?v=q5i4WTt7rH0&t=797s). Swing as the blue-white shots reach the line of Links. Each blade can return one shot. The gold trails show which shots are travelling back. A missed return lets the eyes reopen, so regroup on the south panels for another attempt.

With all four eyes down, run north and hit the core within 240 ticks. A normal hit is enough for one knockdown. Watch [Vaati recover at 13:29](https://www.youtube.com/watch?v=q5i4WTt7rH0&t=809s). Each successful knockdown counts once, even with a spin attack. The third ends the fight.

## Data and state

[The battle module](../src/vaati-boss.js) uses the supplied USA map layers, entity lists and transitions in [dark-rom-data.js](../src/dark-rom-data.js). The late story exporter (`proof/src/dark-ending-rom.cjs`) provides the DHC script commands, message indices and waits. Actor motion, camera movement, effects and combat run in the browser.

| Event | USA reference | Result |
| --- | --- | --- |
| Statue platform | `0xEAD68`, `CutsceneOrchestratorVaatiWithZelda` | The statue stands at (120,104) and Vaati at (120,150). The trap opens at (120,312). |
| Forced fall | `gHoleTransitions[0x37]` at `0x108BB0` | Link lands at (168,136), layer 1. Vaati appears at (168,88). |
| Reborn | `0xD04AC`, `0xD04D0` | Five teleport points and health comparison values 232, 216 and 208. |
| Transfigured | `0x13AC0C`, `0xD0ABC`, `0xD0B74`, `0xD18B4` | Arrival at (176,216), layer 2. Health comparison values 240, 208 and 192. Eight eye offsets, four vulnerable eyes and a 16-tick simultaneous-hit window. |
| Transfigured projectiles | `0x13269C`, `0xABCC4`, `0xABD70`, `0xABE04`, `0xABE88` | Three speeds, flight duration, rock coordinates, starting height, velocity, gravity and upper-layer tile substitutions. |
| Victory and rescue | `0x13AC20`, `0xEBAF4`, `0xEADB8`, `0xEAE00` | Return to (168,120), scripted walk to (168,44) and the original north transfer. The barrier across tile row 13 closes after the rescue hint and lifts on purification. |
| Wrath | `0x13AC34`, `Vaati3StartManager_Type1_Init` | Link arrives at (176,136). Vaati starts at (176,72). |
| Shrinking stone | Object `0xEAB50`, manager `0xEAB60` | The USA records both specify (176,40). The 3D version moves the stone eight tiles west to (48,40) so it stays visible. Shrink and Grow both land at (48,59). |
| Arm interiors | `0xD13EC`, `0x13AC48`, `sub_StateChange_Vaati3_Main` | Both rooms start Link at (152,184) with eight eyes at (152,104). Each real eye has 32 health. The first and second rooms follow the order of entry. Exit places Link eight pixels south of the arm. |
| Defeat | `vaatiWrath.c`, `0xD1D98`, `Npc4EV3Defeated`, `0x13AC5C` | Three separate openings of eight health each. After the cap falls, the garden transfer lands at (168,136), facing west. |

`dungeon.dark.vaati` stores phase, health, guards, revealed eyes, attacks, arm state, timers, doors and rescue progress separately from the rendered actors. Sealed-room retries use an interior spawn. A valid loaded position is retained. The final defeat sets the boss flag before the garden transfer.

The arm routine (`proof/assets/GBA-assets/tmc-master/src/enemy/vaatiArm.c`) uses four offsets at `0xD12F8` to choose a spot one tile west, north, east or south of Link. The protected area around the portal moves with the stone. An arm targeting that area surfaces at (48,64). Older saves with Link inside the stone resume on its south side. A trapped open palm moves clear with its timer intact.

### Finding arrows during Transfigured

The first volley scatters dark patches. In the last round, five ticks before the rock barrage ends, Vaati switches to patches or electricity. Rocks and patches fire at eight-tick intervals. The supplied LA `ObjFallingRock` starts 160 pixels above its target. The USA landing handler `sub_080ABE88` shatters it without rolling an item.

The patches replace upper tiles 19 and 789 with 109 and 110. A covered split panel stays unusable across reloads. Ground contact costs a quarter heart and gives 24 frames of protection. Walking over a patch or aiming the Gust Jar at it leaves it in place. Cut it with the sword, use a bomb or fire a charged Light Arrow to restore the floor. Pick up any loose arrows by walking over them or using the Gust Jar. Reloading an empty quiver leaves it empty.

| USA reference | Behavior |
| --- | --- |
| `playerItemDefinitions.c`, `playerItemBow.c`, `vaatiTransfiguredEye.c` | The ordinary arrow has contact type `0x15`. A charged Light Arrow uses `0x0E`. Either can reveal the eye. |
| `0x46A4`, `0x47F6`, `DoTileInteraction` | Keys 109 and 110 select entries 53 and 54. Mask `0x800B` permits sword, charged Light Arrow and bomb actions. Contact action 7 and Gust Jar actions 14 and 5 leave the tile intact. |
| `0x11F960`, `0x191C` | Special effect `0x53` uses selector 24. The usual weights are 78 empty, 2 heart and 20 five-arrow bundles. Low health or an active message shifts eight empty outcomes to hearts. The usual resource bonuses still apply, including three extra arrow outcomes with an empty quiver. |

## Art review

Reborn uses the [humanoid Vaati](Animations.md) with a split crimson mantle, gold horns and an eye behind the front panels. For the later forms, `proof/src/vaati-boss-art.py` and `proof/src/vaati-boss-reduce.py` adapt the supplied LA Shadow DethI body, eye and articulated arms. The rounder shell retains the BC5 surface normals. The wings keep the Keese flight motion. The orbiting eyes use Gyorg’s LA Minigler mesh. The EOW princess retains her rig, stone pose, expressions and reaction clips. Collision and script coordinates stay independent of animation.

The local comparison in `proof/src/vaati-fight-review/pass3/` pairs 15 states at the same camera angle and actor positions. See `summary.png` for the forms, `extras.png` for attack cues and `index.png` for every pair. All eight Transfigured eyes were visible in the sealed and revealed poses. The largest sampled assemblies were 7,468 triangles for Reborn including the charging spell, 4,514 for Transfigured and 6,854 for Wrath with one hand flipped.

Reviewed the 47° views against the supplied USA backgrounds in the boss and statue comparison (`proof/src/dark-art-comparison-0.png`), the arm room comparison (`proof/src/dark-art-comparison-1.png`) and the eye lasers, purple spell and emerging arm (`proof/src/dark-art-comparison-9.png`). The reference backgrounds do not show moving actors or effects.

## Verification

Run these checks from the workspace root with the local `proof/` tools and supplied cartridge.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/vaati-boss-rom.cjs --check
node proof/src/vaati-boss-test.cjs
node proof/src/vaati-reborn-combat.cjs
node proof/src/vaati-transfigured-test.cjs
node proof/src/vaati-wrath-volley-test.cjs
node proof/src/wrath-entrance-test.cjs
node proof/src/wrath-portal-bounds.cjs
node proof/src/wrath-stone-save.cjs
node proof/src/boomerang-vaati-replay-test.cjs
node proof/src/boomerang-vaati-replay-test.cjs --decline
node proof/src/vaati-art-ending.cjs
node proof/src/dark-art-test.cjs
node --run lint
```

These checks passed. The ROM check compares the cartridge identity, regenerated tables, barrier and two special transfers. The CPU test uses fixed randomness, direct aiming and movement and equipment inputs from the statue platform through Reborn, Transfigured, Zelda’s rescue and the first escape room. It resumes at the Wrath arrival and completes both arms and all three knockdowns through the first garden dialogue. It also checks death recovery, keyboard and tap movement and reload in the three arenas and first arm. Isolated tests check all four armor masks against a solo sword strike, the unlit second arm against a spin and the timed arm exit.

The individual combat tests cover saving during a warp, interrupting a barrage, restoring older battle saves, reloading partway through a volley, rejecting a second return from the same sword and recovering after a miss. Completed-save tests replay the final fight with both credits choices and check the return home with earned equipment intact.

The entrance tests start at checkpoint 159. They tap the raised left palm at ×1 and the right palm next to the stone at ×5, defeat both eyes and tap the south exit at (152,211). They also check the Easy prompts, the right arm first in Normal mode and a hand closing and reopening. Eight save checks cover both sizes inside and outside the stone, including the former portal position. The local comparison in `proof/src/wrath-upper-left-comparison.png` shows the placement and both openings at the 47° camera angle.

The USA check in `vaatiArm.c` uses a three-pixel tolerance on each axis around (hand X, hand Y + 2). A tap on the raised ring now sends Link to that point. On the way in, his feet and shadow follow the palm. The south exit still requires Y ≥ 211. A tap at the threshold routes through it because the closest pathfinding cell can end at Y = 210.

The dialogue checks cover group 22 entries 45, 46, 47, 50, 52, 57, 56, 72, 67, 69, 70, 71, 81 and 89 in sequence. The escort between the two runs and the remainder of the ending are handled by [dark-ending.js](../src/dark-ending.js).

The combat results (`proof/src/vaati-walkthrough.log`) include the eye pause, laser contact and interruption, removal of a dark covering, spell interception, an escape by pressing controls, timeout, save and reload, lethal damage and recovery. These checks place the attacks directly for repeatable timing. The Wrath route also tests the Cane while an arm is buried and again after it emerges.

Additional projectile checks verify the first tick of a rock at (248,200), landing damage, projectile removal and unchanged arrow stock. Two controlled impacts check both upper tile substitutions, loss of a split panel, repeated ground damage, reload, sword and bomb clearing, and a single roll per restored tile. Firing ordinary and charged Light Arrows along the same path verifies that only the charged shot clears the panel. The test starts each round with an empty quiver and waits for a patch. A controlled five-arrow drop verifies collection with the Gust Jar. Run `node proof/src/drop-rom.cjs --check` to compare the exported action and item data with the supplied USA cartridge. Run `node proof/src/drops-test.cjs` to check every outcome for the normal and low-health weights.

## Fidelity limits

The browser uses a 36 by 28 pixel orbit radius for Reborn so the guards stay within sword reach. At the extreme north edge, the top five pixels of the rear guard clipped in the 47° camera test. Its pupil remained visible. Transfigured steers towards an accessible attack position and Wrath lines up with the south panels before each volley. Attack scheduling, trajectories, contact ranges and animation timing can differ from the cartridge. These targeted tests cover selected attack combinations and saves.
