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
| 159 | Vaati’s Wrath, `h139_0` | Hit an arm with the Cane of Pacci. Shrink at the north portal, walk into the overturned end and attack the red eye inside. Leave by the south passage, grow at the same portal and repeat for the other arm. Use the Flame Lantern in the second arm. |
| 159 | Final volley | Grow again. Form a horizontal line of four Links on the south panels. Face north and strike as all four shots approach. Hit the stunned body before it recovers. |
| 160 | Castle garden, `h137_1` | The falling cap leads into the ending sequence. |

The default keys are Space for the sword, F for the Gust Jar, V for the bow, C for the Cane of Pacci, R for the portal and L for the lantern. Hold the sword button through a full charge and walk across the four matching panels. After the copies form, release the button and use a fresh sword press to attack together.

### Reborn’s eye lasers and purple spell

When the eyes stop and flash, move sideways out of the columns beneath them. Destroying an eye stops its beam. In the last round, hold the Gust Jar on a covered eye until the darkness lifts, then use a separate sword strike. Aim the jar at the incoming purple spell to draw it away before contact.

If the spell grabs Link, repeatedly press directions or attack, or tap the playfield. Holding a direction counts only once. The USA spell (`proof/assets/GBA-assets/tmc-master/src/projectile/v1DarkMagicProjectile.c`) lasts up to 300 frames including flight. Each fresh input frame adds one or two points toward the 49 needed to escape. Link loses a quarter heart after 60 frames of restraint and every 30 frames thereafter. Saving preserves elapsed time and escape progress.

### Wrath’s arms

An arm can dive beneath the arena. Watch for the orange mark, step away from it and fire the Cane when the hand surfaces. A buried hand cannot be flipped and does not obstruct a roll. The arm routine (`proof/assets/GBA-assets/tmc-master/src/enemy/vaatiArm.c`) uses the four offsets at `0xD12F8` to choose a spot one tile west, north, east or south of Link. A strike near the shrinking portal instead surfaces at (176,64).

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
| Wrath | `0x13AC34`, `Vaati3StartManager_Type1_Init` | Link arrives at (176,136). Vaati starts at (176,72). The portal manager is at (176,40). |
| Arm interiors | `0xD13EC`, `0x13AC48`, `sub_StateChange_Vaati3_Main` | Both rooms start Link at (152,184) with eight eyes at (152,104). Each real eye has 32 health. The first and second rooms follow the order of entry. Exit places Link eight pixels south of the arm. |
| Defeat | `0xD1D98`, `Npc4EV3Defeated`, `0x13AC5C` | Four reflected shots expose the body for 240 ticks with eight health. After the cap falls, the garden transfer lands at (168,136), facing west. |

`dungeon.dark.vaati` stores phase, health, guards, revealed eyes, attacks, arm state, timers, doors and rescue progress separately from the rendered actors. Sealed-room retries use an interior spawn. A valid loaded position is retained. The final defeat sets the boss flag before the garden transfer.

### Finding arrows during Transfigured

The first volley scatters dark patches. In the last round the rock barrage switches to patches when five ticks remain. Each volley fires at eight-tick intervals. The supplied LA `ObjFallingRock` starts 160 pixels above its target. The USA landing handler `sub_080ABE88` shatters it without rolling an item.

The patches replace upper tiles 19 and 789 with 109 and 110. A covered split panel stays unusable across reloads. Ground contact costs a quarter heart and gives 24 frames of protection. Walking over a patch or aiming the Gust Jar at it leaves it in place. Cut it with the sword, use a bomb or fire a charged Light Arrow to restore the floor. Pick up any loose arrows by walking over them or using the Gust Jar. Reloading an empty quiver leaves it empty.

| USA reference | Behavior |
| --- | --- |
| `playerItemDefinitions.c`, `playerItemBow.c`, `vaatiTransfiguredEye.c` | The ordinary arrow has contact type `0x15`. A charged Light Arrow uses `0x0E`. Either can reveal the eye. |
| `0x46A4`, `0x47F6`, `DoTileInteraction` | Keys 109 and 110 select entries 53 and 54. Mask `0x800B` permits sword, charged Light Arrow and bomb actions. Contact action 7 and Gust Jar actions 14 and 5 leave the tile intact. |
| `0x11F960`, `0x191C` | Special effect `0x53` uses selector 24. The usual weights are 78 empty, 2 heart and 20 five-arrow bundles. Low health or an active message shifts eight empty outcomes to hearts. The usual resource bonuses still apply, including three extra arrow outcomes with an empty quiver. |

## Art review

The mesh exporter (`proof/src/vaati-boss-art.py`) adapts the supplied LA Shadow DethI body, BC5 normal map, eye and segmented arms, plus Keese wings. The satellites use the LA Minigler eye already extracted for Gyorg. Wrath uses 7,664 triangles across those parts. The existing Vaati character provides the wizard, robes and falling cap. The EOW princess retains her supplied rig, stone pose, expressions and reaction clips. Collision and script coordinates stay independent of animation.

Reviewed the 47° views against the supplied USA backgrounds in the boss and statue comparison (`proof/src/dark-art-comparison-0.png`), the arm room comparison (`proof/src/dark-art-comparison-1.png`) and the eye lasers, purple spell and emerging arm (`proof/src/dark-art-comparison-9.png`). The reference backgrounds do not show moving actors or effects.

## Verification

Run the following from the local `proof/` directory.

```powershell
node src/vaati-boss-rom.cjs --check
node src/vaati-boss-test.cjs
```

Both passed. The first checks the cartridge identity, regenerated tables, barrier and two special transfers. The second runs the game scripts in the local CPU test harness with fixed randomness and direct character aiming. It uses movement and equipment inputs from the statue platform through Reborn, Transfigured, Zelda’s rescue and the first escape room. It resumes at the Wrath arrival and completes both arms and the final volley through the first garden dialogue. It also checks death recovery, keyboard and tap movement and reload in the three arenas and first arm. Isolated tests check all four armor masks against a solo sword strike, the unlit second arm against a spin and the timed arm exit.

The dialogue checks cover group 22 entries 45, 46, 47, 50, 52, 57, 56, 72, 67, 69, 70, 71, 81 and 89 in sequence. The escort between the two runs and the remainder of the ending are handled by [dark-ending.js](../src/dark-ending.js).

The combat results (`proof/src/vaati-walkthrough.log`) include the eye pause, laser contact and interruption, removal of a dark covering, spell interception, an escape by pressing controls, timeout, save and reload, lethal damage and recovery. These checks place the attacks directly for repeatable timing. The Wrath route also tests the Cane while an arm is buried and again after it emerges.

Additional projectile checks verify the first tick of a rock at (248,200), landing damage, projectile removal and unchanged arrow stock. Two controlled impacts check both upper tile substitutions, loss of a split panel, repeated ground damage, reload, sword and bomb clearing, and a single roll per restored tile. Firing ordinary and charged Light Arrows along the same path verifies that only the charged shot clears the panel. The test starts each round with an empty quiver and waits for a patch. A controlled five-arrow drop verifies collection with the Gust Jar. Run `node src/drop-rom.cjs --check` to compare the exported action and item data with the supplied USA cartridge. Run `node src/drops-test.cjs` to check every outcome for the normal and low-health weights.

## Fidelity limits

The attack logic adapts the supplied enemy code. Movement, random attack scheduling, projectile trajectories, contact ranges, camera travel, transitions, flashes and mesh animation timing differ. Reborn’s orbit and laser warning, Transfigured’s patch flight and Wrath’s arm sweeps and dives use browser timing. The fixed-randomness run does not cover every mask order or attack combination.
