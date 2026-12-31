# Torches and fireplaces

The [green torches in Dark Hyrule Castle](PalaceCastleDesign.md) set the pattern for the other lamps. Each flame has a bright core, a moving outer layer and a soft glow. Ordinary fires burn amber, magical lamps keep their blue light and the castle retains its green flames.

## What to look for

| Place | How the light behaves |
| --- | --- |
| Smith’s workshop and Hyrule Town | Three flames flicker behind the grate. In [the library quest](LibraryBooks.md#find-the-three-books), water puts out the entire cluster and its glow. Each fireplace remembers its own state. |
| Houses, shops, dojos and mines | Each wall bracket has a flame on each of its two wicks. Grimblade’s lamps wait for the Lantern. |
| Magic Boomerang cave | Each pressure plate lights its own lamp. All four stay lit when the central chest appears. |
| Fortress of Winds | The four trap fires go dark when the fight ends, including on a return visit. |
| Temple of Droplets | Each trap has one visible flame. In the nine-torch room, the flame and its glow blink together as the timer runs down. |
| Dark Hyrule Castle | The green lights remain landmarks. Light all eight puzzle torches before they expire to open the route onward. |

## Implementation and verification

[The shared flame renderer](../src/shrine-art.js) uses the supplied LA quartz mesh and texture for both layers. The [brass fitting](../src/palace-art.js) comes from the EOW loop on the Flame Lantern. The vertex shader bends the tip while the base stays on the wick. The position of each fixture offsets its flicker, so lamps can share a clock and stay animated when the game draws them in batches. The puzzle or fireplace controls the visibility of the entire effect.

The local tools and comparison pages below stay under `proof/src/`.

* `fire-review/comparison.html` compares the same camera views before and after the change. The browser check held the camera still and advanced only the flame clock to verify motion on both fixed scenery and puzzle torches.
* `hearth-test.cjs` checked both library fireplaces at ×1 and ×5, including using water and reloading. The placement checks covered 306 wicks in 73 layouts and 105 fixtures in 42 early route rooms.
* `fire-dark-verify.cjs` checked the eight castle torches, their 420-tick timers, retrying after expiry and reloading before and after solving the puzzle.
* `fire-room-parity.cjs` compared 206 rooms and 81,927 map cells against `4bb4844`. The shrine, fortress, crypt, sky, palace and castle checks found no changes to the tested map layers, movement masks or walking heights.
