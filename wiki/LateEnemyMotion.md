# Late enemy movement and attack timing

The comparison sheet (`proof/src/late-enemy-motion.png`) shows version 34 on the left and the local build on the right. The paired frames use the same scene, target, camera angle, zoom and number of gameplay ticks. The labels follow the encounter list (`proof/src/late-enemy-scenes.cjs`). The three Darknut rows show one sword swing at ticks 75, 82 and 90 of the same encounter.

## Walkthrough observations

In [Puissance Zelda’s Eagle’s Tower chapter](https://www.puissance-zelda.com/4-Links_Awakening/solution/120-La_Tour_du_Vautour), the Grim Creeper flock and the Hinox encounter both reward reading the moment an enemy commits to an attack. The Veil Falls and Cloud Tops flyers now lean back before a dive and bank on the way in. Rock Chuchus separate crouch from leap. The Cloud Piranha pitches up at launch and down on descent.

The [Face Shrine west side](https://www.zeldadungeon.net/links-awakening-walkthrough/face-shrine/) describes the short exposure of a Wizzrobe. Wind, Fire and Ice Wizzrobes now gather light in their hands, hold the firing pose as the projectile launches and relax before disappearing. I could review indexed excerpts of Zelda Dungeon’s [Eagle’s Tower](https://www.zeldadungeon.net/links-awakening-walkthrough/eagles-tower/) and Face Shrine sections. IGN denied crawler access. These references informed the animation cues. USA encounter scripts still determine movement, visibility and damage.

## What to watch for

| Encounter | Visible cue |
|---|---|
| Temple of Droplets | A ripple moves down the Madderpillar after a strike on its head. Only the exposed tail core pulses. The Blue Chuchu’s sparks keep moving across slide, crouch, jump and landing. Its eyes narrow on compression and impact. |
| Royal Crypt, Veil Falls and Cloud Tops | Ghini emerges during the windup. A Bomb Peahat resumes its rotor loop at release. Lakitu recoils as its rock leaves, then settles when pulled off the cloud. |
| Palace of Winds | The Darknut’s blade crosses the target during the existing 0.21–0.52 second damage interval. Moblins and Stalfos finish winding up at the existing projectile launch. The Spiked Beetle notices Link, charges and brakes. |
| Dark Hyrule Castle | Bob-ombs run faster as the fuse winds down and show the supplied countdown faces. A Wallmaster’s shadow tightens and spreads on approach. The ball and chain follows its soldier’s animated grip and the existing ball endpoint. |
| Simon’s Simulations | The shared combat actors use the same timed clips. A latched beetle twists while Link struggles. |

[The motion controller](../src/late-enemy-motion.js) reads combat phase and game seconds. It samples the supplied weighted models and their native clips. Existing donor assignments remain, including the Octorok rig for Lakitu and Master Stalfon with the Iron Ball Soldier helmet for the Darknut. This pass introduces no new models, random calls in the game loop, dialogue, room edits, enemy records or collision rules.

The Darknut also exposed a rendering issue in the version 34 reference. In Chrome, after visiting the earlier rooms, its chest and legs disappeared while its helmet and weapons remained visible. A separate capture in the same room with a fresh renderer showed the entire fighter. Refreshing the shared body texture once on the first visible draw restores both parts. Its shadow can catch up on the next draw.

## Verification

The room tests place Link near the encounter using temporary test saves. The comparison holds off incoming damage so the same fight can be sampled twice, fixes optional AI turn choices and triggers one Boomerang contact on the Madderpillar. Link can blink out during the temporary invulnerability. The Veil Falls cave starts with the Flame Lantern lit. The separate combat suites exercise actual incoming damage, defeat, retries and rewards. These checks cover selected combat states and encounter definitions. They do not constitute a complete playthrough or an independent extraction of the USA ROM.

- Combat parity (`proof/src/late-enemy-motion-comparison.log`) compares 20 timed scenes and 62 actor observations with version 34. Checks include room, player position and HP, actor position, heading, HP, timer, phase, visibility, chain ball or shot positions when present, room ground codes and nine walkability and terrain-height probes per actor.
- Five combat suites (`proof/src/late-enemy-motion.log`) cover 121 Droplets records and five scripted waves, 237 Palace placements and seven battles, 140 castle placements and ten encounters, the nine sky rigs and all eight Simon schedules. The local (`proof/src/late-enemy-motion-local.log`) and version 34 (`proof/src/late-enemy-motion-reference.log`) logs record the clip and frame used in each scene.
- Headless Chrome capture (`proof/src/late-enemy-motion-review.log`) renders the 20 live encounter frames on each build and checks shader diagnostics.

Run from the local `proof/` directory in PowerShell with a version 34 reference directory. The working client defaults to `src`. Set `SKY_BROWSER` if Chrome is elsewhere.

```powershell
$env:PICORI_RELEASE = (Resolve-Path release/staging).Path
node src/late-enemy-motion-test.cjs
node src/late-enemy-motion-review.cjs
Remove-Item Env:PICORI_RELEASE
node src/late-enemy-motion-test.cjs
node src/late-enemy-motion-test.cjs --compare
foreach ($suite in 'temple-enemies','sky-actors','palace-enemies','dark-enemies','town-dream') {
    node "src/$suite-test.cjs"
}
```
