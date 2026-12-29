# Rem’s workbench and paths above ground

[Wiki](README.md) · [Pegasus Boots](Boots.md) · USA and Three.js comparisons (`proof/src/height-review.png`) · Open the comparison in a browser (`proof/src/test.html?heightView=1#road`)

## Sleeping at the counter

The seated Echoes of Wisdom motion `sleep_lp02` supplies the 240-frame breathing and head movement. Rem leans into his hands, his eyes close, and three small sleep marks drift up beside him. The wake-up script clears the marks and restores the normal eye textures before he speaks. The smaller shop and the Minish workbench use the same motion, each with its own bench height. The USA actor positions remain (104, 65) and (160, 54).

Current shop and workbench comparisons (`proof/src/rem-counter.png`) show the counter, pot landing, helpers and ladder. The version 5 Boots comparisons (`proof/src/boots-quest.png`) show the shop, the Minish view and the reward scene. The pose test (`proof/src/rem-sleep-test.cjs`) samples the head and hands at both scales, checks the sleeping save and follows Rem through the mushroom, work and reward states. The shop conversation target and reward flags stay independent of the animated mesh.

## Walking and tapping

The movement check now receives both the start and end of each step. The tap path checks the level of each point along the route. Rolls and dashes update the active layer at each accepted step. The level at the player’s feet also determines which targets can be reached.

| Location | What to check |
| --- | --- |
| Hyrule Town, both layouts | Enter from the south and walk underneath. Turn into a side railing at speed. Link stays below. Enter from the outer end of either ramp and cross on top. |
| Castor Wilds | Climb a vine, enter the walk from the bank and cross. A support cannot be climbed from below even at Minish size. The upper and lower paths at tile (32.5, 39.5) both survive reload. The deck clears Ezlo’s hat. |
| Lon Lon Ranch | The high pasture follows the cave spur and the two gullies. The southern road stays low between the two separate bluffs. The eastern steps still lead up. |
| Lake Hylia | The boardwalk meets both banks on one level. The eastern shore is below the upper road until Link takes the stairs. |
| Wind Ruins, Minish Woods, Trilby Highlands and Mt. Crenel | The west stair approach, forest path, northern road and trail beside the bean shelf no longer cross a sudden rise in open ground. |
| Cave of Flames | The north path in the main cart room passes underneath the rail. The paired passage tiles in the adjacent room share the same upper floor. |
| Fortress of Winds | The portal room’s upper path stays level along its full length. The Big Key block uses the upper copy of its floor. Levers, enemies and pickups respect the floor they occupy. |

The supplied ROM grids and collision masks remain the source data. The game checks transitions between the walkable portions of those grids. Scripted jumps, lifts, cart rides and the Cane retain their own movement rules.

## Regression checks

Run these commands from the local `proof/` directory. With `PICORI_RELEASE` set to the absolute path of `release/staging`, the test harness loads the packaged game scripts.

- `node src/rem-sleep-test.cjs` and `node src/boots-quest-test.cjs` cover sleep, waking and the Boots quest.
- `node src/town-bridge-test.cjs` checks both layouts, including a fast frame at 66 ms.
- `node src/wild-height-test.cjs` checks 24 high approaches, 24 supports, 96 saved quarter-tile positions and 480 plank or open-corner samples. It also walks the same crossing on both floors and uses tap, roll and charged dash controls.
- `node src/height-interactions-test.cjs` checks the same horizontal position at different heights for combat, pickups and the Gust Jar, as well as Fortress levers and arrows.
- `node src/terrace-test.cjs` checks the ranch, lake, ruins, the rail underpass, the double passage and the upper path in the Fortress.
