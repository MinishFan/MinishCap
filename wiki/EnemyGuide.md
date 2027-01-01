# Enemy guide

[Wiki](README.md) · [Controls and saves](Controls.md) · [Boss fights](BossFights.md) · [Development](Development.md)

## Reading an attack

Watch the enemy’s feet and weapon. A Moblin with a lowered spear has committed to a lane. An archer can move before taking aim. A flying enemy’s shadow shows where it will come down. The controls below use item names so that the advice also works with remapped buttons.

Throw either [Boomerang](Controls.md#walking-while-using-items) to interrupt an exposed enemy. Most stuns last three seconds of game time. Moblins recover after two. You can strike immediately, but the enemy still blocks your roll. Watch for shields and special reactions. A Spark releases a Fairy, and a Rupee Like’s bait never adds money to your wallet.

| Where | Warning | How to respond |
| --- | --- | --- |
| [Castle approach and Minish Woods](Animations.md) | The Scrub rises to spit. The two Octoroks turn away from Ezlo and face south. | Face the seed with your shield. Approach the Octoroks from the side and watch the survivor after the first falls. |
| [Deepwood Shrine](Deepwood.md) | A mark appears below a falling Sluggula. A Mulldozer braces and its shell flashes. A Puffstool still has a red cap. | Leave the landing spot, step across the beetle’s charge, or pull dust off the mushroom with the Gust Jar until the cap turns gold. |
| [Mt. Crenel](AscentEnemies.md) | A Helmasaur points its mask down the lane. A Tektite tucks its legs. | Guard the charge or pull the mask off. Follow the jumping enemy’s shadow to avoid its landing. |
| [Cave of Flames](FlameEnemies.md) and [side caves](Bombs.md) | A Bob-omb flashes faster. The red Chaser accelerates in a straight line. Keese dive out of their resting spots. | Leave space for the blast, bait the Chaser from a recess, and face the dive with your shield. |
| [Western Wood and the ranch](WildEnemies.md) | A Keaton crouches with its dagger out. A Spear Moblin lowers its point. A Bow Moblin draws. | Guard the dagger to keep your money. Sidestep the spear once the charge starts. Change lanes when the archer aims. |
| [Castor Wilds and Wind Ruins](WindCombat.md) | The Eyegore’s pupil lights up. Dirt moves under Link. | Wake the statue with an arrow, then hit its eye three more times. Step clear of a surfacing Like Like or tap controls to escape its grip. |
| [Fortress of Winds](FortressOfWinds.md) | A loose skull shakes before it flies. An orange Spark follows the wall. | Move after the skull takes aim. Throw the Boomerang at the Spark to release a Fairy. |
| [Simon’s Simulations](TownDream.md) and [golden enemies](FusionRewards.md) | A clinging Beetle slows Link. A Golden Tektite flashes before a high jump. | Tap repeatedly to shake the Beetle off. Move away from the jumping enemy’s shadow and attack during its brief landing. |
| [Temple of Droplets](TempleEnemies.md) | A struck Madderpillar turns red from head to tail. A Winder’s tail follows the head around bends. | Attack the exposed core at the gold tail. Wait for the last segment of a Winder to clear your path. |
| [Royal Valley](RoyalValley.md) and [Royal Crypt](RoyalCrypt.md) | A bird banks before diving. A Gibdo reaches forward. A false door tips toward Link. | Dodge the dive late, burn the bandages with the Lantern, and move out of the doorway’s falling arc. |
| [Veil Falls](VeilFalls.md) and [Cloud Tops](CloudTops.md) | A red Wisp changes lanes. A moving shadow crosses the cloud. A rider gathers lightning. | Aim ahead of the Wisp. Strike a Cloud Piranha in the air. Sidestep each bolt separately, then pull away the rider’s cloud. |
| [Palace of Winds](PalaceEnemies.md) | Two lights appear in a Wizzrobe’s hands. | Move off its row or column. Watch the hands of each caster in the later waves. |
| [Dark Hyrule Castle](DarkEnemies.md) | A moving pot rises, a chain swings or a false door leans forward. | Dodge across the pot’s flight, wait for the chain to pass, and approach the doorway from the side. |

## Comparing the original game

The video links show the cues used for the 3D encounters. The project uses the supplied USA records for placements, directions, collision dimensions and timing where documented in the regional guides.

| Gameplay | Detail to compare |
| --- | --- |
| Video Game Galaxy at [19:30](https://www.youtube.com/watch?v=btT_2gRbe88&t=1170s) and [19:45](https://www.youtube.com/watch?v=btT_2gRbe88&t=1185s) | The two Octoroks face Ezlo during dialogue, then turn south and move independently. |
| BeardBear at [22:47](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=1367s) | The Mulldozers have bright bands, dark prongs and small movement puffs. |
| BeardBear at [57:05](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=3425s) and [57:36](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=3456s) | Compare the short fuse on the dark bomb and the pale mask beside the cart. |
| BeardBear at [2:03:01](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=7381s) | The orange Spark has a bright outer ring beside the pale skulls. |
| BeardBear at [3:49:43](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=13783s) | The curved Madderpillar on ice has a red reaction wave and gold tips. |
| BeardBear at [4:56:02](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=17762s) and [4:56:50](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=17810s) | Look for the lime robe, contrasting trim and paired lights before a volley. |

## Implementation and checks

The [early](EarlyEnemyMotion.md) and [late](LateEnemyMotion.md) motion notes describe the supplied Link’s Awakening and Echoes of Wisdom models, equipment and clips. The combat scripts control damage and movement independently of animated bones. Some roles use adapted rigs, including the Octorok on Lakitu’s cloud, the fox carrying Keaton’s dagger and the Spark with the Chaser’s eye. The 3D windups, trajectories and contact heights remain approximations. The Veil Falls Rupee Like charges one theft per successful bite.

The local checks include all 40 ordinary Deepwood placements, 121 Temple enemy and trap records, 237 Palace placements and 140 Castle placements. The Palace and Castle totals include their existing special fighters. The checks cover all seven Palace fights and ten Castle encounters. The regional pages give the room counts, separate USA comparisons and results for the remaining areas. The two disconnected Royal Crypt rooms were tested directly.

Use the local development archive for the following checks. From the repository root in PowerShell, point the harness at the working client. The private ROM, comparison images and harnesses stay under `proof/`.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/field-cast-check.cjs
node proof/src/sky-moving-tool-test.cjs actors
node proof/src/sky-moving-tool-test.cjs veil-walkthrough
node proof/src/sky-moving-tool-test.cjs cloud
node proof/src/sky-valley-moving-test.cjs
node proof/src/enemy-persistence-test.cjs
node proof/src/roll-enemy-test.cjs
```

The field checks cover projectile speed, hits and sidesteps at both Lakitu, the Rock Chuchu’s eight protected ticks, a single Fairy after 14 ticks, the Wisp’s return warning, Beetle escape input and the Golden Tektite’s landing. The route checks wait for walking item actions to finish. The local sheets `proof/src/enemy-encounters.png` and `proof/src/field-cast-pairs.png` compare the previous client and the current one. These are targeted room and route checks. A continuous playthrough of the entire game remains unverified for this pass.

### Remaining verification gaps

The combined run passed 32 focused suites and lint. Some older, broader scripts still stop outside the tested encounters.

* The seeded opening run got through the rescue and stopped at a Vaati geometry budget check at stage 36. The separate rescue checks cover the reflected shot, a lethal hit, reloading with one survivor and finishing the fight.
* The older Crenel script uses Talk to pour water. The current X-button check passed. The mobile Boots check allows for movement during charging.
* Older Fortress and digging scripts stop at prompts, a key pickup, digging taps or a Darknut expectation. Those stops also occurred with the earlier affected modules. The focused Fortress sweep passed 40 keyboard and tap routes with 40 reloads in rooms 20, 21 and 25.
