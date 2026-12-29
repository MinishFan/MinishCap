# Continuous playtest · Deepwood Shrine

Playthrough harness (`proof/src/playthrough.cjs`) · Shrine inputs (`proof/src/run-earth.js`) · [Wiki](README.md)

Run `node src/playthrough.cjs earth` from the workspace. The CPU test plays the opening, resumes its save at the shrine and continues with taps, keyboard controls, aiming and dialogue acknowledgements. For a faster retry from the preceding save use `node src/playthrough.cjs earth opening`. Set `$env:PLAY_UNINTERRUPTED='1'` in PowerShell before the first command to keep both legs in the same process.

The continuous run reached all 20 playable shrine rooms and returned to the outdoor entrance at (120,120), **Chapter 18**. It passed the rolling barrel, twin statues, Mulldozers, Madderpillar, Gust Jar web, lily pad and gate, both return warps and the Big Key mushroom jumps. It watched the forest cutaway, toppled Big Green Chuchu three times and collected the Earth Element and Heart Container before the last warp and Ezlo’s message.

The return save held four full hearts, two Pieces of Heart, 50 Mysterious Shells, the map and Compass. The resumed test reached 42,175 ticks and 329 dialogue pages from the opening. Link revived after deaths in rooms 6, 8 and 18 and finished with 21 Rupees. The uninterrupted run yielded 20 Rupees in 42,474 ticks and 319 dialogue pages. Loose drops can differ when resuming the entrance save. This checks game state and controls. Rendering and audio are disabled in this harness.
