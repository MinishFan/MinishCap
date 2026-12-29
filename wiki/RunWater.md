# Continuous Temple of Droplets playtest

[Dungeon guide](TempleOfDroplets.md) · Input script (`proof/src/run-water.js`) · Playthrough runner (`proof/src/playthrough.cjs`)

The [walkthrough audit](DropletsWalkthrough.md) covers the lake, town, optional stops and dungeon. The runner uses the browser game’s scripts, game clock, keys, aiming and tap movement in a local simulation. It keeps damage and death enabled. Each leg loads its predecessor’s own export. The verifier (`proof/src/verify-playthrough.cjs`) checks the saved history, hashes, first visits, game settings and earned chapter starts.

## What the two routes cover

Both runs start with the same six legs from the bedroom. During development the Temple leg was retried from that route’s earned chapter 89 save. The expanded run adds the optional dungeon stops. Neither route uses chapter selection, manual positioning or inventory edits.

* **75–88** — Fly to the lake, meet the Forest Minish, recover the three books and complete the two Minish trials. Check the dog, fires, masks, cabin, Jotori’s reward, Power Bracelets and Flippers. Return to the ice island.

* **89–94** — Start in the foyer at (264,200). Recover both frozen keys, open the Big Key door, collect the Dungeon Map and dive for the underwater key. Steer the leaf over the falls. On the expanded route, dive for twelve blue Rupees, read the stone and take the east detour through 53 for the Compass before getting the Lantern. After the western pressure switch, get back on the same leaf in 40 and steer around the channels to 41.
* **95–98** — Collect both blue halves and the green half on the expanded route. Drain Big Blue Chuchu with the Gust Jar, open the Lantern chest and take the Compass if still needed. Pick up the loose bombs in 43. Bomb the maze wall and the seal by the red warp. Finish the clone puzzles, nine timed torches, twin Madderpillars and both shutters. On the expanded route collect the silver Rupee and the three red maze halves, then return through the blue warp for the chests in 40 and 45.
* **99–102** — Reflect Big Octorok’s rocks and light its frozen tail twice. Take the Water Element and Heart Container, check full health, then use both warps. Finish King Gustaf’s scene at Lake Hylia (296,424).

| Route | Temple ticks | Temple deaths | Big Octorok deaths | Distinct rooms from the bedroom | Final health |
| --- | ---: | ---: | ---: | ---: | ---: |
| Story route (`proof/src/droplets-walkthrough.log`) · Verification (`proof/src/droplets-verified.log`) | 76,497 | 15 | 2 | 229 | 9/9 |
| All Temple chests (`proof/src/droplets-treasure.log`) · Verification (`proof/src/droplets-treasure-verified.log`) | 92,016 | 16 | 3 | 230 | 9/9 |

The expanded route visited every Temple room. It opened all 13 chests before the fight. The final save also contains the 12 dive flags, ten tunnel Rupee flags and the jar reward. The wallet reached its 100-Rupee limit, so separate pickup checks (`proof/src/temple-treasure-test.cjs`) with more wallet space verify the full amounts. Both routes retained eight bombs and 30 arrows. The [overworld detours](DropletsWalkthrough.md#42-overworld-extras) have their own tests.

## Repeat the expanded run

From the workspace root in PowerShell, choose a fresh output directory under `src`. These commands play from the bedroom and verify the resulting exports.

```powershell
$env:RUN_DIR = 'run-droplets-repeat'
$env:PLAY_EASY = '1'
$env:PLAY_SPEED = '5'
$env:PLAY_DROPLETS_EXTRAS = '1'
node src/playthrough.cjs water
node src/verify-playthrough.cjs water
```

Set `PLAY_DROPLETS_EXTRAS` to `0` for the shorter story route. With the same settings, `node src/playthrough.cjs water fort` repeats the Temple from the preceding export. These simulations do not measure graphics performance, every control device or cartridge animation timing.
