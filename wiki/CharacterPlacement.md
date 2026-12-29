# Character placement and collision checks

[Shop interiors](TownCharacterPlacement.md) · [Street and festival](StreetPlacement.md) · [Animals](AnimalCollisions.md) · [Ranch](RanchPlacement.md) · Eight matching views (`proof/src/character-placement.png`)

Link stops at a resident on the same floor. The contact area follows the character’s position independently of idle movement, clothing and held items. An older save can leave Link inside a newly solid character. In that case he can walk away from contact. Characters on the other bridge level, airborne actors and a following Zelda leave the route open.

## What changed

| Location | Adjustment |
| --- | --- |
| Town shops, inns and homes | Counters, chairs, ledgers, shelving, rails and rafters leave room for their occupants. The shopkeeper and the solid parts of the counter both stop Link. Stand on the customer side to talk. |
| Festival and town | The two children change positions after the raffle. The bridge cat stays on its deck. A guard gives the ninth-round Cucco room. The ghost floats over the Cucco House exit. |
| Oracle houses | The original landings at (696,884) and (64,460) are four pixels from Gorman. He steps one tile aside on arrival and returns when Link clears the doorway. His patrol waits for Link. With the Town Minish visible at (312,266), he turns 12 pixels before the west endpoint at (312,264). |
| Smith’s workshop and Melari’s Mines | A shorter workbench, a clear gap by the stone and a narrower forge leave the smiths and miners space to stand and hammer. |
| Castle and North Hyrule Field | The maid, council, garden sentries and Business Scrub occupy their standing positions. The hedge ends clear the guards. The assembly and escort still use the scripted movements. |
| Royal Valley, Percy’s house and the Wind Tribe | Spookter hovers clear of the stonework. Grass no longer covers the visitor at Percy’s. Gregal lies on the mattress while ill. His contact and conversation remain at the bed. |
| Lon Lon Ranch | The grass, entrance stones, stump and Goron cave barrier fit around the guard, cattle, Malon, Ankle and the worker. |

## How to verify

The geometry check (`proof/src/character-placement.cjs`) reads an earned chapter archive and adds independent visits to other rooms. The optional visits use the existing completion save and additional fixtures for the rental houses. Run `node --max-old-space-size=5096 src/character-placement.cjs . --detail` from the workspace. Set `RUN_DIR=run-v29-release` to repeat the earlier archive check (`proof/src/placement-final.log`).

Both archives covered **539 rooms and 345 distinct named placements**. The new replay scan (`proof/src/placement-replay.log`) covered 964 room states and 1,049 sampled poses. The earlier archive produced 966 states and 1,050 poses. Neither scan found a central body intersecting a scenery triangle or another sampled body.

The check fails for any of those intersections, unexpected walkable centres or loading errors. The room log labels intentional exceptions as `OPEN`. They include cutscene and escort actors, the two combat Octoroks, the road under the roof Cucco and the ghost over the exit. Ezlo’s flashback runs inside the reunion test (`proof/src/reunion-test.cjs`) because it has no playable arrival.

The scan samples a central volume at the character’s feet from 14% to 84% of the posed height. It excludes the support plane and outer accessories. The shop checks (`proof/src/town-fit-final.log`) sample additional motion and conversation approaches. These checks cannot rule out every brief contact during an animation.

The resident tests (`proof/src/resident-checks.log`) cover both rental landings after a save round trip, tap and keyboard movement, conversation, both patrols, all six tenant pairs, 179 transfer records and street contacts. The combined checks (`proof/src/character-final-checks.log`) include the castle, home, ranch, bottle, loading screen and town interiors. The comparison tool (`proof/src/character-placement-review.cjs`) renders the same eight views against version 29.

## Easy ×5 replay

The verified playthrough (`proof/src/character-verified-ending.log`) followed 161 chapters in order, through 370 distinct rooms and 28 deaths. It ended at Link’s bed at (93,72) after the credits. The run started fresh. After the test driver missed a revived Armos, the Fortress inputs (`proof/src/run-fort.js`) were updated to fight surviving guards. The run resumed from its own earned Fortress entrance save. The verifier checks the continuity of all fourteen exports. The placement fixtures were separate from this run.

The guide recorded a single missing target during the Spiny Chuchus encounter in the Cave of Flames, out of 391,961 samples. The encounter and the Cane reward completed.
