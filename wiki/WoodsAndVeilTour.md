# Minish Woods, Royal Valley and Veil Falls after the credits

[Heart checklist](HeartPieces.md) · [Kinstone partners](OptionalFusions.md) · [Royal Valley and the sky](OptionalLate.md)

The two routes use ordinary movement, the Ocarina, item controls and the fusion prompt after the ending. The travelling prerequisites are the completed story, fusion **39** for the Woods shop, fusion **24** for the garden fountain, a bomb for North Hyrule Field and the partners’ matching Kinstones.

## Minish Woods

1. Travel through Lon Lon Ranch and Lake Hylia. Enter the Woods from the north and take the heart near the witch at (200,308). Enter the hollow tree at (528,456), go downstairs, face north and reflect the Business Scrub's nut with the shield. Complete **61** and **91**. Leave the shop and collect the heart by Deepwood Shrine at (408,692).
2. Cross Eastern Hills to the southwest entrance. Shrink at (296,880) and swim to the three cave mouths. The middle, east and west paths give pieces **113**, **114** and **112**, respectively. The west path also reaches the heart at (584,116).
3. Visit Belari for **10**, then walk east through the log to Gentari’s back door for **28**. Leave through the front door and head east through the village. Take the heart at (112,108) on the east bank before entering the house. The Forest Minish there offers a shared match if one remains, then **31** and **18**. Return through Gentari’s house, grow at the west stump and read the Wind Crest.

The game uses a full-sized rig inside these three Minish homes. Fusion eligibility now recognizes the homes even when the outdoor shrinking flag is clear. Existing saves keep their pending offers and completed matches.

## The castle grounds and Royal Valley

* **North Hyrule Field.** Dash north into the tree at (808,512). Cut the brush and break the cracked stone at (968,392) with a bomb before shrinking. Cross the narrow path, complete **100** and leave by the ladder. Move left before heading back to the stump.
* **Castle garden.** Cut the shrubs above the southeast stairs. Collect the dojo heart, light both torches and fuse **29** with Grimblade. Dash into the garden tree at (840,224), shrink and cross the eastern hedge for **76**. Grow again before entering the fountain at (776,72) for the other heart. Both narrow passages now check the USA Minish collision masks at the smaller size.
* **Underground and Royal Valley.** Enter the field stair at (312,488), collect the underground heart and make a vertical line of three Links to push the barrier west. In the maze go north, west, west, north, east and north. Push the grave at (88,152) and use another line of three Links to reach the tomb heart. Fuse **49** and **40** with Spookter, **48** and **65** with Dampé, then **66** and **58** with Gina in the opened tomb.

## Wind Tribe and Veil Falls

* Use the Veil Falls crest and ascend through the summit and the two whirlwinds. Starting on the ground floor, complete **19**, **97**, **73** and **72**, then **74**, **92** and **93** upstairs.
* Return to Veil Falls. Follow the northwest cave stairs to the water and swim into the waterfall at (56,40). After **19** the USA entrance changes from tile 60 to 141. The new tile accepts swimming with the Flippers. Collect the heart and swim south to leave.
* Take the southern cave route to the lower ledge heart at (152,604). Dig north from (232,648) for the heart in the vertical tunnel. For the last pool heart, travel to Lon Lon Ranch, launch north from the western Cane of Pacci pit at (88,120) and enter Veil Falls from the south. The piece at (408,948) is on dry ground.

## Verification

The continuous Easy 5× run reached both routes after the credits. The Woods trip (`proof/src/tour-woods.js`) raised the Piece of Heart total from 17 to 21 and the fusion count from 59 to 65. All three cave chests opened. The shared pool was already exhausted. A separate visit with shared matches still available confirmed the east bank Minish offered a shared match first.

The castle and sky trip (`proof/src/tour-sky.js`) raised the piece total from 29 to 37 and the fusion count from 82 to 98. It covered both Minish passages, the garden fountain, Grimblade’s heart, two three-Link puzzles, the Royal Valley and tower partners and all four Veil Falls hearts. Link finished on dry ground by the southern pool. Both routes used player inputs without chapter selection or item grants.

Side-by-side USA tiles and gameplay at six earned stops (`proof/src/woods-sky-comparison.png`) · Comparison script (`proof/src/woods-sky-review.cjs`)

## Final hearts before Vaati

The [chapter 6 audit](DarkWalkthrough.md) numbers these pieces **43** and **44** in walkthrough order. Both are available with the Four Sword before clearing the game.

1. **Schoolyard, piece 43.** Leave the castle, fly to Hyrule Town, enter the west school door and go east through the hall. Flip the classroom pot with the Cane of Pacci, shrink and take the small south exit at (264,144). Cross the yard to (920,96). Dodge the Scissors Beetle’s flying jaws or stun it with the Boomerang and use the sword. The USA room records (`proof/assets/GBA-assets/tmc-master/data/map/entity_headers.s`) place one beetle at (128,496) in area 17 room 2. Charge the Four Sword across all four panels in a horizontal line, move north and push together twice. Take the heart on the left. The three chests hold red Kinstone halves 111, 112 and 111. Return south and grow at the same classroom pot.
2. **The pink house.** Shrink at the western Woods stump, go through the log and leave Gentari’s house by its front door. Swim east through the village to (1004,122), then enter the house at (312,104). Return to the same Forest Minish after each match. He offers a shared match if one remains, then **31** with half 112 and **18** with half 110. Watch the bank rise at Veil Falls and the small hole open beside the Lake Hylia crest at (152,520). Both views return Link to the house. Go back through Gentari’s house to grow at the stump.
3. **Veil Falls, piece 44.** Fly to the crest and walk south to the west-facing arrows at (184,536). Hold left or tap the water just beyond the ledge. Swim south to the new shore, face north at (232,648) and use the Mole Mitts. Dig north to (224,292) for the heart. Continue north to (232,88), then east for 50 Mysterious Shells at (440,72). Retrace the tunnel and walk south out of the entrance.

Run `node src/dark-hearts-test.cjs` (`proof/src/dark-hearts-test.cjs`) from the local `proof/` directory for this separate pre-clear check. It uses a saved castle visit with the Woods crest, Boomerang and matching halves supplied. It checks jaw damage, stun, defeat, the block, both hearts and the chests, plays the three matches, and tries the ledge by keyboard and tap. It reloads after the fight, rewards and matches. The test stops at the return to Veil Falls.

Eight side-by-side USA and gameplay views (`proof/src/dark-hearts-comparison.png`) · Comparison script (`proof/src/dark-hearts-review.cjs`)
