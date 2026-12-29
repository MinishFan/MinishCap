# Palace of Winds walkthrough audit

The route follows [Zelda Dungeon, chapter 5](https://www.zeldadungeon.net/the-minish-cap-walkthrough/palace-of-winds/). The supplied USA data determines rooms, placements, messages and rewards. The guide's numbers 35–37 identify its order of collection.

## Initial list of missed events and areas

The first Easy ×5 replay continued the [Temple of Droplets](DropletsWalkthrough.md) run at the lake. It reached chapter 139 and ran out of health during the final red Gyorg phase. The old route visited 46 of 51 dungeon rooms. The table records the initial gaps in the game and in test coverage. The results below distinguish the two.

| Section | Gaps and checks before the fixes |
| --- | --- |
| 5.1 | Check the map mark, garden patrols, hidden ladders, Rope tunnel, sanctuary and return. The main run bypassed Grimblade's lesson and the Gentari and Belari detour for remote bombs and the Wind Ruins bag. |
| 5.2 | The lower return ledge had competing landing handlers. Check Valley enemies, the fountain, maze mistakes, key theft, Spookter, heart 35 and the tomb switches. |
| 5.3 | Check both ways of fighting Gibdos, the mushroom, false doors, both key trials, the torch fight and Gustaf's gift and return. |
| 5.4 | Trace both ghost rewards, Dampé and Gina, the henhouse, three Joy Butterflies and the Grimblade to Splitblade route, including the effects after collecting them. |
| 5.5 | The optional shell ledge lacked a complete test of the block approach and return. Check the hidden walls, buried Rupee, Rupee Likes, alternate stairs, crest and summit. |
| 5.6 | Check the hidden stones, shell chests, enemy rewards, five propellers, Gale's waterfall and heart 36, Gregal's earlier rescue and the tower chests and roof. |
| 5.7 | The old run missed Palace rooms 4, 18, 31, 39 and 41, five Kinstone chests, the 200 Rupees and the red warp. Check the optional Wizzrobes, heart 37, battle drops, all seven Gyorg phases, the Wind Element, container and return. |

## What changed

### 5.1 · Sanctuary and Minish Woods

The [garden and sanctuary](PalaceApproach.md) already had the Gustaf map pin, guard patrols, concealed stairs, four Ropes across the two tunnel rooms, switch, pedestal and return route. The replay now visits the southeast dojo first. It checks Grimblade’s refusal in the dark, takes the heart, lights both torches, performs Sword Beam and earns the scroll. The skill tests (`proof/src/sword-skills-test.cjs`) check health requirements outside practice.

The [Minish Woods detour](OptionalTown.md#palace-of-winds-detours) has separate checks for Gentari’s invention, swapping bombs in both directions, detonation after placing the last bomb, and Belari’s Wind Ruins upgrade from 50 to 99. Bridge tests (`proof/src/palace-puzzles-test.cjs`) cover regular and remote bombs. The guide’s suggestion to exchange spare shells for figurines is optional and has no Palace gate.

### 5.2–5.3 · Royal Valley and Royal Crypt

* [Royal Valley](RoyalValley.md) now scatters recoverable Rupees on Takkuri contact. A distinct bird steals the key. Tests cover a slow approach, dashing, all five tree destinations, maze resets, the Fairy quiz, the graveyard gate, the northwest grave’s three-Link block and **heart 35**. The North Hyrule Field return now uses one ledge handler and lands below the Cane pit.
* The three restored scenes (`proof/src/sky-art-comparison-9.png`) show Borlov’s shop change, the town ghost leave and Gina’s grave slide open. Check both Spookter matches and Dampé’s blue match. The northeast chamber has 100 shells and two Gina matches.
* The six connected [Royal Crypt](RoyalCrypt.md) rooms passed in order. Separate checks cover sword and Lantern attacks on Gibdos, the five bombs and key, both mushroom approaches and Door Mimics, platform and spike trials, two key blocks, Ropes, four torches, the second Gibdo fight, Gustaf and the return. The three disconnected records have no supplied entrance.

### 5.4 · Return to town

The lower entrance to [Anju’s henhouse](TownCuccos.md#the-rooftop-cucco) now respects the ghost’s departure. Ten chicks move and can damage Minish Link. The chimney reaches the Cucco on the roof at the correct height, with the fusion and subsequent dialogue available. Compare the town views (`proof/src/town-palace-comparison.png`).

The town checks (`proof/src/palace-extras.log`) cover all six rental arrangements. Farore’s butterfly speeds digging in Castor Wilds, Nayru’s speeds swimming after the Royal Valley pickup and Din’s shortens Bow recovery after the Wind Ruins pickup. The upgrades persist outside those areas. Grimblade’s match opens the [Splitblade route](DojoRooms.md#waterfall-upgrades) from the ranch. The lesson doubles the split gauge rate.

### 5.5 · Veil Falls

The gold match at the Source, two climbing walls, crest, summit and whirlwind passed on the main route. The Veil Falls test (`proof/src/sky-veil-walkthrough-test.cjs`) follows the first bomb passage, 50 shells, four Blue Leevers, south block push, 100-shell ledge, four arrow blocks and return push. It also checks the buried 50 Rupees, second bomb wall, second 50-shell chest, northwest pool, both approaches to the 100 Rupees, summit and dojo access.

The Red Wisp now curses Link on contact and responds to the Gust Jar. Ghini can also be pulled in. The Blue Leevers recover from a hit and use the correct health. The buried reward uses the large green model. Easy guidance follows the block detour in both directions. [Route and exceptions](VeilFalls.md) · Comparison (`proof/src/sky-art-comparison-8.png`)

### 5.6 · Cloud Tops and tower

Gale and Hailey now accept outdoor fusions. The tower uses the same progress so the same reward cannot be earned twice. Gregal’s healthy actor offers his shared matches. Cloud Piranhas are vulnerable on jumps. Lakitu can be stunned with the Boomerang or pulled off his cloud. At the tower entrance, turn north to open the chest and south to speak to Gale when both are in reach.

The summit round trip (`proof/src/sky-cloud-test.cjs`) digs up seven colored halves, collects four chests of 50 shells, earns all five gold pieces, powers the five propellers, pays for both travelers’ matches and visits **heart 36** behind Gale’s waterfall. It opens all eight tower chests, speaks with Siroc and Hailey and reaches the Palace. The earlier Gregal rescue and the missed-rescue branch are tested separately. Light Arrows still require the early rescue. [Cloud guide](CloudTops.md) · Clouds (`proof/src/sky-art-comparison-7.png`) · All four tower floors (`proof/src/sky-art-comparison-10.png`)

### 5.7 · Palace and Gyorg

| Missed route or defect | Result |
| --- | --- |
| First grate and high bridge | Return to 45 after earning the Cape. Flip the hatch to open the red chest. The upper grate in 15 leads to a blue chest. The heart stays on the lower layer. |
| Grate death in 26 | The longer route exposed a respawn inside a wall. Death now restores the entry floor. Six older invalid arrivals in rooms 24, 25, 26, 33 and 45 recover without moving valid lower saves. The replay died in 26 and continued by keyboard and tap. |
| Optional rooms 39, 31 and 41 | Spin at both crystals in 39. From the stairs in 32 go west to 31 and fall into 41. Approach the chest site and defeat both Wizzrobes for a red Kinstone. |
| Lower route through 18 | After the Map, jump across the west gap in 21. Go through 18 to 15 for **heart 37**. Return through the west pit, 27 and 30. |
| Red warp and treasury | Shoot the passing mine beside the cracked stones. Light both torches. A thrown bomb or Magical Boomerang reaches the shutter switch. Backtrack for 200 Rupees, subject to wallet capacity. |
| Low bomb supply in 13 | Easy guidance used to point at a wall even with an empty bag. It now leads north into the separate south pocket of 11. Break the east skull for five bombs, then return to 13. The refill check (`proof/src/palace-refill.log`) follows the route on foot and checks the count after reload. |
| Bombarossa path in 9 | Explosions can set off adjacent mines and close the shutter. Put away the Lantern and jump over the row. Leaving south and re-entering resets a tripped shutter. |
| Block maze and island 4 | Push the block below the room 16 chest east. Face north for the blue Kinstone. The chest takes priority over a block behind Link. Use the east cloud column for the red chest in 4, then drop back and use the middle column for the boss door. |
| Combat and drops | Boomerangs operate switches and hit the Spark. The soldiers each drop 50 Rupees. The Darknut wears red armor. The maze skulls supply two hearts and a Fairy. Green Gyorgs can be cut. The cleared landing shows the container on the right and a green exit on the left. |

[Detailed puzzle routes](PalacePuzzles.md) · [Grate recovery](PalaceMotion.md) · [Combat](PalaceEnemies.md) · [Gyorg](GyorgPair.md) · Upper and lower views (`proof/src/palace-art-comparison-7.png`) · Return landing (`proof/src/palace-art-comparison-5.png`)

## Verification

The expanded replay (`proof/src/palace-audit-final.log`) continued the previous run’s own chapter 102 lake save. The verification log (`proof/src/palace-walkthrough-verified.log`) checks the chain of exports from the bedroom, the ordered first visits to chapters 1–141 and all 140 earned starts. This pass replayed the last three legs, with no chapter selection or invented gear. The shorter route (`proof/src/palace-direct-verified.log`) also reached the roof.

| Easy ×5 leg | Simulation ticks | Deaths | Result |
| --- | ---: | ---: | --- |
| Lake to Palace | 49,401 | 0 | Grimblade, three Links, all six Crypt rooms, five propellers, both crests, Gale’s waterfall and all eight tower chests |
| Palace | 61,548 | 2 | All 51 rooms, 14 chests, both shortcuts, lower bridge heart and entry to the separate arena. Deaths in 26 and 12. |
| Gyorg | 8,978 | 0 | All seven phases, Wind Element, Heart Container and Ezlo’s roof message at (120,120) with ten full hearts |

The 28 initial suites (`proof/src/palace-walkthrough-checks.log`) and 17 follow-up suites (`proof/src/palace-walkthrough-regressions.log`) passed. The batches overlap. Data checks cover 56,940 approach cells and 49,152 Palace cells. Transfer tests cover 112 directed Palace lanes and 197 fall samples. Edge (`proof/src/sky-browser-test.cjs`) checked the Crypt pin, tower prompts, inventory, floor maps and cold reloads. The replay sampled 92,432 Easy targets across 203 new objectives with no missing or out-of-bounds destination. The historical prefix contains one missing sample in the Cave of Flames.

### Repeating the expanded route

The local folder already contains the earlier run’s exports through `water.json`. Use the same folder for both commands.

```powershell
$env:RUN_DIR='run-palace-walkthrough'
$env:PLAY_EASY='1'
$env:PLAY_SPEED='5'
$env:PLAY_PALACE_EXTRAS='1'
node src/playthrough.cjs gyorg water
node src/verify-playthrough.cjs gyorg
```

### Limits

The chapter replay uses fixed randomness. It includes the waterfall and Palace hearts. Heart 35, the early Gregal rescue, alternate fusion partners, bomb trades and equipment variants also have focused tests with staged starts or supplied halves. The Cucco draws from a shared pool and the Darknut uses a drop table, so neither result is guaranteed. The tests cover progression and selected dialogue, combat, movement and save behavior. They do not prove frame-by-frame agreement with the handheld game or a single 100% file.
