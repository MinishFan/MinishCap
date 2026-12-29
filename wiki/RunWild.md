# Cave of Flames exit to the Fortress of Winds

The input script (`proof/src/run-wild.js`) starts after the Gleerok warp, with Link in the Cave of Flames entrance hall at (136,152). It follows the [Sanctuary](Sanctuary.md), [boots quest](CastorWilds.md) and [Wind Ruins](WindRuins.md) routes. It uses movement, item controls, tap destinations, aiming and dialogue choices. Enemy damage, deaths and retries stay enabled.

In [version 33](DungeonDesign.md#returning-after-a-fall-in-battle), dying on the southern approach after the west drop returns Link to the bank at (216, 584). Dash southeast and head back to the southern Eyegore. Each of the three Castor landings (`proof/src/wind-landing.log`) was checked after death and reload.

Run `node src/playthrough.cjs wild` from the local `proof/` directory to play from the opening. To continue from the preceding leg’s own save, run `node src/playthrough.cjs wild fire`.

At **47 · Two Links**, the current script checks that Ezlo’s lesson finishes with gameplay active. It forms a second pair for the south gate and continues to **48 · The infused blade**. The [ending screen](Ending.md#the-clear-save) appears at chapter 161.

The Easy ×5 replay from the Fire Element save passed all 27 chapter transitions from **42** to **68** in 62,292 simulation ticks. Link fought the Spear Moblins, visited the swamp before Rem’s shop, recovered the ranch key, bought the wake-up mushroom for 60 Rupees and crossed the swamp with the boots.

The second visit included both lily pad crossings, the Bow fight, the Darknut, the golden pieces from all three caves and all three statue fusions. In the ruins Link switched on two Armos and switched off the west runner. The Tektite, Armos and beetle gates opened. He entered **68 · Fortress of Winds** at (472,176) with one heart, 28 arrows and five bombs. The replay recorded two deaths in Western Wood and two in Wind Ruins. Each time the game returned Link to play without chapter selection. When Link respawns beside a stump, walk away before pressing Space to attack so Link does not shrink again.

## Easy guidance

The replay logged 31,120 arrow checks across 127 combinations of chapter, room and objective from **49** through **67**. Every check found a target. Run `node src/guide-wild-test.cjs` to check the destinations themselves. These include Talon as he searches, the Rupee chest for players short of the mushroom price, the west lane between the lily pad passage’s islands, live enemies holding gates shut and the narrow entrances on all three required Armos.

This checks the playable route and shared save in the CPU game harness. It does not compare the rendered scenes or every dialogue frame against the handheld version.
