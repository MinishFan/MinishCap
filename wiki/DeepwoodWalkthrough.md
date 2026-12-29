# Deepwood Shrine walkthrough audit

[Wiki](README.md) · [Dungeon rooms and controls](Deepwood.md) · [Minish Village](Village.md) · [Published version 24](Release.md#version-24--28-december-2026)

The comparison starts at Link’s bed and ends at the green exit warp. The [Zelda Dungeon chapter](https://www.zeldadungeon.net/the-minish-cap-walkthrough/deepwood-shrine/) supplies the route for section 1.4. The [archived chapter](https://es.scribd.com/document/362261265/The-Minish-Cap-Walkthrough-Deepwood-Shrine-Zelda-Dungeon) covers the earlier sections. The [heart locations](https://www.zeldadungeon.net/wiki/The_Minish_Cap_Heart_Pieces) give a second check on the four optional pickups. When two routes differ, the supplied USA records determine the positions and conditions.

## What version 23 missed

| Section | Area | Finding |
| --- | --- | --- |
| 1.1 | Picori Festival | The raffle announcement lacked Pina’s handbell and Link’s reaction. The two unchosen prizes stayed on display. |
| 1.1 | Castle delivery | Smith’s delivery sword disappeared from the inventory after the Scrub encounter, before the handoff to Potho. |
| 1.2 | Hyrule Castle | Leaving the council chamber skipped the hall, entrance and return through the garden. |
| 1.2 | North Hyrule Field | The town road stayed open. The repair crew, guards and the eastern route through the small trees were missing on this visit. |
| 1.2 | Lon Lon Ranch and Eastern Hills | The route through town bypassed the ranch and arrived at the hills from the west. It missed the early field and ranch encounters. |
| 1.2 | Minish Woods | The first Piece of Heart was unavailable during the search for Ezlo. His two attackers were present, but the normal Woods encounters were missing. |
| 1.4 | Drawbridge | The island mushroom sent Link north even when approached from the east. |
| 1.4 | Statue passage | Pulling one statue across the switch left the gate open without seating the second statue. |
| 1.4 | Twin statues and Mulldozers | The twin plates could register at different times. The ambush key appeared immediately, skipping its descent and bounce. |
| 1.4 | Compass chamber | The Small Key chest could be opened from behind. The lily pad lacked a landing for the intended approach. |
| 1.4 | Sanctum approach | The west chest could be opened without moving the block. The east entrance skipped the westward Gust Jar crossing before the jump north. |
| 1.4 | Combat | The starting sword killed several enemies too quickly, including both bosses. Contact damage also exceeded the USA values. |

## Already present

The workshop chest, festival stops, raffle, shield reflection, sword handoff, Vaati encounter and assembly are present. Minish Village already has its east walkway, the second Piece of Heart, the language barrier, Festari, the barrel puzzle, the Jabber Nut, Gentari’s map and the abbey route.

All 20 playable shrine rooms are in the project. The room list includes the barrel interior and the boss arena. The four shell chests, both shrine Pieces of Heart, the two return warps, the outdoor Chuchu entrance, the Earth Element, the Heart Container and the exit warp already have game records. The checks below distinguish entering a room from completing its puzzle and collecting its reward.

## What changed locally

The [version 24 release](Release.md#version-24--28-december-2026) includes these changes online and in the offline ZIP.

1. **Festival and castle.** Pina’s animated right hand carries the supplied LA bell during the announcement. The delivery sword stays in Inventory until Potho takes it. After the council, walk south through the gallery, entrance and garden. The guest room remains accessible. The cellar stairs stay sealed. See the raffle and castle rooms (`proof/src/castle-departure-comparison.png`)
2. **The closed town road.** The USA event (`proof/assets/GBA-assets/tmc-master/src/roomInit.c#L5765`) selects the repair crew before the Gust Jar. The importer (`proof/src/sanctuary_rom.py`) reads nine temporary collision changes and two NPC lists at `0xF7CF0` and `0xF7830`. The guards, Mutoh and four carpenters use their own USA dialogue entries. Their appearances reuse the project’s EOW guards and the existing carpenter cast. Compare the road and guards (`proof/src/early-town-comparison.png`) · Road debris tile reference (`proof/src/early-town-tiles.png`)
3. **The detour.** Cut through the trees near (952,632). Head east into Lon Lon Ranch and south through the Acro-Bandits. Descend the eastern steps in the hills and cross the bridge. The trees stay cleared after saving. Older saves already across the closure can finish the previous route. Compare the outdoor route (`proof/src/first-road-comparison.png`)
4. **Minish Woods and Village.** Seven Octoroks and eight Green Chuchus occupy the Woods before the call for help. They leave during the rescue. Link can reach the heart at (408,692) before he shrinks. The two attackers have separate health and temporary combat boundaries. Their hits and rocks cost ¼ heart. Take the east walkway after the village greeting for the second piece at (112,108). Compare the Woods (`proof/src/woods-opening-comparison.png`)
5. **Shrine puzzles.** The [room guide](Deepwood.md#route-and-puzzles) follows both new westward launches, the two statue puzzles, the falling key, the southwest lily landing and the two separate staircases. Small chests open from the south. Easy guidance follows the south web to the third heart, the blue warp to the fourth and the east stairs after the west treasure. Compare the puzzles (`proof/src/shrine-puzzle-comparison.png`)
6. **Combat.** The starting sword needs two hits against a Sluggula or Pesto, three against a red Mulldozer, sixteen on Madderpillar’s exposed tail and four, five and four on Chuchu’s head across its three phases. The [combat code](../src/shrine-fight.js) uses the USA damage table at `0xB7B74`. Ordinary contact costs ¼ heart and the falling Chuchu head costs ½. Compare sword hits (`proof/src/shrine-combat-comparison.png`)

## Verification

| Run | Result |
| --- | --- |
| Easy ×5 walkthrough (`proof/src/deepwood-walkthrough-test.cjs`) · log (`proof/src/deepwood-walkthrough.log`) | One continuous new game from the bedroom through the green exit. No chapter selection or prepared saves. Opened Smith’s chest and all 12 shrine chests. Visited all 20 reachable shrine rooms, spent four Small Keys, used both staircases and all three warp colors. Recovered the Earth Element with four Pieces of Heart, the boss Heart Container and five full hearts. |
| Normal ×1 route (`proof/src/playthrough.cjs`) · log (`proof/src/deepwood-normal.log`) | Reached the same exit via the optional central and southern hills. Collected the two dungeon pieces and finished with four full hearts. |
| Roadside checks (`proof/src/early-town-test.cjs`) | Checked nine NPC records and message IDs against the local USA ROM, approached each actor, finished each conversation and reloaded. Verified the nine blocked cells and their later removal. |
| Small Key (`proof/src/shrine-key-test.cjs`) · river (`proof/src/shrine-river-test.cjs`) | Checked key descent and landing, return before collection, single award, lily disembarkation, pickup, reload and return trip. |
| Opening checks (`proof/src/deepwood-opening-checks.log`) · dungeon checks (`proof/src/deepwood-dungeon-checks.log`) | All 18 focused runs passed. They include the workshop chest, castle guards, route guidance, older checkpoints, death recovery, fights and the return to Gentari. |
| Masonry and sight lines (`proof/src/shrine-stone-test.cjs`) | Lowered the divider in the statue passage so Link and the switch remain visible. Checked the camera sight lines, 40 treads, six stair exits and 221,568 movement and height samples. The two river baselines in this older test were stale. Both were measured against the staged v23 game before checking the local build. |

The route tests drive the gameplay scripts with simulated inputs. The paired images are separate Edge renders. Where version 23 skipped a location, the old room is shown from a test start or the USA map is shown as a reference. The comparisons verify these events and paths. Animation timing, camera motion and the short and long mushroom controls remain browser adaptations.
