# Continuous playthrough · Fortress of Winds to Lake Hylia

Route script (`proof/src/run-fort.js`) · [Fortress puzzles](FortPuzzles.md) · [Mazaal](Mazaal.md) · [Library books](LibraryBooks.md) · [Temple entrance](DropletsEntry.md)

Run `node src/playthrough.cjs fort wild` after the preceding leg has written its Wilds save. The route uses the browser game loop at 60 ticks per second with movement, taps, aiming, equipment actions, conversations and menu choices. It keeps combat, damage, deaths and retries active. The script reads encounter state to time attacks and controls. It does not set inventory, flags, actor positions or chapter numbers.

| Inventory chapters | What the run covers |
| --- | --- |
| 68–72 | Both falling keys, the moving platforms and eyes, Armos, the Darknut, the Mitts and purple Rupee, Wallmasters, four plates, the Minish chamber, Big Key and Map |
| 73–75 | Three Mazaal rounds, the Heart Container, the rooftop tablet and Zeffa’s Ocarina drop |
| 76–83 | Lake Hylia, Jotori, Romio’s fireplace, Julietta’s book, the fountain trial, Power Bracelets, the shelves and the duplicate on Dr. Left’s book |
| 84–89 | The cabin and both lily-pad crossings, the final return, Librari’s trap, the Flippers trial, the swim back to town and the temple launch |

Stockwell replenishes arrows before the trip to the lake cabin. After eight deaths and retries, the verified export resumes in area 96 room 3 at (264,200) on layer 2, before the first ice-lane hint, with 30 arrows and four bombs.

## Save repair

Entering Lake Woods Cave can record an offer for the Mysterious Wall even when Link never fuses with it. Partner 105 was missing from the list checked during save import. The game now registers the supplied wall record and its six USA offers alongside the other partners. `node src/flippers-wall-test.cjs` checks a pending offer, rejects a mismatched offer and verifies the completed fusion after export. `node src/save-files-test.cjs` covers the general save format.

This route checks one mainline path. The Compass detour, alternative chapter starts and optional rewards are outside this run.
