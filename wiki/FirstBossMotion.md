# Deepwood Shrine, Gleerok and Mazaal

> These comparisons record the first motion update. The attack timings have since changed. See [Boss fights](BossFights.md) for the current openings and checks.

Compare 18 poses with version 34 (`proof/src/first-boss-motion.png`). Each pair shows version 34 on the left and the local client on the right, with the same game tick, camera angle and framing. The close-ups use the game's 47° camera and a tighter crop for inspection. The gameplay camera is unchanged.

## What to watch for

| Encounter | Visible motion | Existing game cue |
| --- | --- | --- |
| Sluggula and Pesto | The slug stretches as it drops, with a matching shadow. Pesto pitches up, banks and dips, with a change in eye color as it dives. | Fall, windup and dive timers |
| Mulldozer and Puffstool | The beetle braces before a rush. The mushroom cap swells before releasing spores and changes color as the Gust Jar pulls dust away. | Rush, spores, dust removal |
| Madderpillar | A compression travels along the blue segments. The tail petals spread around a pulsing red core. | Pursuit and the existing opening after a sword hit |
| Big Green Chuchu | Light catches the translucent-looking edge of the gel. The eyes and pupils narrow together on crouch, impact and collapse. | Jump, landing and Gust Jar recovery |
| Gleerok | The neck plates expand in sequence and the jaws heat up ahead of a shot. The cool shell frames the red heart. Its double pulse quickens toward the end of the opening. | Fire, sweep and Cane states. The hit flash still covers the body, neck and head together. |
| Mazaal | Fingers close in sequence before the slam and open during a sweep. Each wrist lights independently. The mask lights on the firing side, and the exposed inner crystal pulses. | Hand, arrow, beam and pillar states |

## Source art and motion

The Shrine character export (`proof/src/shrine-fight.py`) uses the supplied Link’s Awakening Zol, Creepee, Hidy, Hiploop, Tail and DeguTail parts. The [Shrine animation code](../src/shrine-fight.js) keeps the native skeletons and clip playback. New eye shapes are relative offsets on the existing skinned vertices. Material highlights and changes in scale and tilt are confined to visual parts.

[Gleerok](../src/gleerok.js) retains the Turtle Rock head and armor, DeguTail heart and DeguFlame fire (`proof/src/gleerok.py`), including the skinned head motion. [Mazaal](../src/mazaal.js) uses the project's existing articulated mask and hands (`proof/src/mazaal.py`) and the Link’s Awakening Blue Quartz crystals. This is a custom rig, with no matching native Mazaal clip in the supplied sets. This group uses existing Link’s Awakening donors. No Echoes of Wisdom model was substituted for them.

The design references were the boss sections of Puissance-Zelda’s [Cave Flagello](https://www.puissance-zelda.com/4-Links_Awakening/solution/107-La_Cave_Flagello) for separating the final segment from its vulnerable jewel, [Grotte du Génie](https://www.puissance-zelda.com/4-Links_Awakening/solution/109-La_Grotte_du_Genie) for making a grab or volley readable before release, and [Roc de la Tortue](https://www.puissance-zelda.com/4-Links_Awakening/solution/122-Le_Roc_de_la_Tortue) for distinguishing a hot outer shell from an exposed target. Attack timing and collision still come from this project's USA encounter code.

## Reproduce the checks

The local checks (`proof/src/first-boss-motion-checks.log`) matched the v34 baseline (`proof/src/first-boss-motion-v34.log`) for all 1,428 simulated ticks in 18 scenes. The two Shrine suites, three Gleerok suites and Mazaal suite passed. These include the Gust Jar acquisition, the Earth Element and warp, all 11 Gleerok hit flashes and Fire Element, and Mazaal’s hands, six possible digs, reloads and three exits.

From the local `proof/` directory in PowerShell, with the v34 run's `src/run-v34-release/ending.json` available, run the following. The image review needs Chrome or a Chromium browser selected through `SKY_BROWSER`.

```powershell
node src/first-boss-motion-test.cjs
node src/shrine-fight-test.cjs
node src/shrine-fight-game-test.cjs
node src/gleerok-test.cjs
node src/gleerok-input-test.cjs
node src/gleerok-embers-test.cjs
node src/mazaal-test.cjs
node src/first-boss-motion-review.cjs
```

The trace check (`proof/src/first-boss-motion-test.cjs`) reads the recorded v34 values (`proof/src/first-boss-motion-v34.json`). To regenerate those values, set `PICORI_RELEASE` to the absolute path of the original v34 staging directory for that command only. The scene setup (`proof/src/first-boss-motion-scenes.cjs`) restores selected rooms, controls the worm's initial turn and seeds random movement. It uses real encounter updates, with the sword, arrow, Cane and held jar set up for specific frames. The image check (`proof/src/first-boss-motion-review.cjs`) also fails on shader compilation errors.

The comparison covers sampled actor coordinates, phases, timers, health, active terrain masks and selected collision queries at the encounter level. This is a regression check against the shipped game. It does not independently replay the ROM or exhaust every possible movement path.
