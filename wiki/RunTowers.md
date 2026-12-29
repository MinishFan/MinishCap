# Four Towers to the rooftop

[Castle guide](DarkHyruleCastle.md) · Input route (`proof/src/run-towers.js`) · [Bells](DarkEnemies.md) · [Puzzles](DarkPuzzles.md)

The [chapter 6 replay](DarkWalkthrough.md) also visits the northwest exterior with the heart jars and both lower rooms beneath the southern towers. Enable `PLAY_CASTLE_EXTRAS=1` for these visits. The figures below describe the earlier, shorter run.

The route starts at **150 · The Upper Floor** in room 23 at (136,368). It ends at the ritual platform in area 137, room 0 at (120,360) after **154 · Three Darknuts**. To replay from the previous leg’s save, use `node src/playthrough.cjs towers throne`.

1. Match the four crystals, defeat the soldiers and avoid the red warp. Throw a bomb north from the centre lane in room 17. Ride the moving slab west. Jump through the grate and shoot the two switches. Use the other hatch to return to the slab. The blue warp Darknut activates the four tower fights.
2. Visit the towers in northwest, northeast, southeast and southwest order. The route uses the four eye switches, the drop to room 30, the eight torches, the square formation between rotating flames and all 33 tiles of the blue floor. The two arrow puzzles together require six shots. If supplies run low, break the arrow jars in rooms 17 and 8.
3. Use the red and blue warps to reach room 9. Spend the four keys, split into a vertical line and push the broad stone three times. Take the Big Key back to the red warp room.
4. Jump over the bridge soldier with Roc’s Cape. Clear the Keatons before forming the row of four. Hold the north switches, then pass the second bell. Keep the shield facing north as the Darknuts close in. Swing as they recover, then walk through the north door before time runs out.

The CPU runner (`proof/src/playthrough.cjs`) resumed the preceding throne save with four hearts, eight bombs, 29 arrows and a lit Lantern. The route took 26,458 ticks. Link died twice, once against the northwest Darknut and once on the south balcony. Both retries used the game’s normal recovery.

The bridge warning used message IDs `22:12`, `22:13` and `22:14`. The first and second chimes used `22:23` and `22:34`. The north gate opened with 9,656 ticks left. Entering the rooftop stopped the timer. The next leg inherited five hearts, seven bombs and 23 arrows. Separate fall checks (`proof/src/fall-cost-test.cjs`) covered a missed castle glide, the room 7 drop and save reloads.

This route does not exercise the [third-bell failure](DarkEnemies.md) or compare rendered frames.
