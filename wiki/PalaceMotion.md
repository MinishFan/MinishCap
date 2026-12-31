# Moving through the Palace of Winds

[Play locally](../src/index.html) · [Cloud Tops](CloudTops.md) · [USA maps](PalaceMaps.md) · [Enemies](PalaceEnemies.md) · Cape comparison (`proof/src/palace-art-comparison-5.png`)

Room numbers below refer to area 112. Coordinates are local USA pixels. Chapter numbers follow Inventory.

## Using Roc’s Cape

After the Wizzrobes in **Chapter 127 · Roc’s Cape**, **hold J** and steer with **WASD** or the arrow keys to cross a wide gap. On a gamepad hold **RB + B** and steer with the left stick. On a touchscreen hold **Jump** and tap the landing. Inventory shows your current binding.

You can take off without a run-up. A tap jumps 17 pixels high and lands after 30 simulation ticks on level ground. That takes 0.5 seconds at 1×, 0.25 seconds at 2× and 0.1 seconds at 5×. If you start from rest, press a direction in midair to move immediately, then release it to stop moving sideways. A moving takeoff carries your momentum until you turn. Hold through the top of the jump to open the cape and reach 50 pixels. Release early to descend faster. **Space** swings the sword in midair.

Jump directly into a [whirlwind](Gliding.md) to start the glide. Even a short jump can catch a current on the way down. The giant whirlwind before Gyorg also lifts Link if he jumps into it.

Standing jump and gap crossing (`proof/src/cape-jump.png`) · Render the same view (`proof/src/test.html?capeView#road`)

* **Chapter 125 · Palace of Winds**. In room 46, wait on the south edge for the platforms. Walk north aboard, shift west, then step east in stages to pass the obstructions. Move to the north edge of the group before reaching the west exit. Cross room 45 on the upper grates.
* **Chapter 128 · Above the Grates**. On the cloud at (320,224) in room 33, hold the cape button and aim northeast for (420,204). Approach (440,186) and make two long jumps east via (562,186) and (685,186).
* **Returning from room 34**. Enter the southern grates of room 33. After Ezlo speaks, jump briefly through the hatch at (576,384). Go south to y = 440 and west around the wall. Cut the pots, jump up from (432,396) and walk west to (240,384). Jump down as the moving platform arrives, ride west and jump up through the last grate near (96,396). Follow the stairs north at x = 72. Seven held cape jumps at (128,224) reach room 22.
* **Rotating grates**. Jump briefly on a hinged square to drop through it. Jump from underneath to come back up. In room 25, board the moving platform at (96,256) as it reaches the west end. Come up at (208,256), walk to (304,256), drop onto the same platform and come up at (400,256). The last east exit leads to room 26.
* **Chapter 130 · Riding with Copies**. In room 22, start charging the sword on the western column of panels as the moving platform heads south. Walk down the column to form a vertical line. Board the platform as it returns and move to its west edge before it carries you south past the posts. Step south onto the landing and go west up the stairs. Keep the line south of the pots on the upper deck. Turn north at x = 168, then push the large block west four times.
* **White currents**. In room 36, jump south from (88,132) and let the first current catch Link at (88,208). Steer toward (136,248), (184,120), (248,264), (280,104) and (344,200), then land at (344,64) with **E** or **Space**. Each new current refills Ezlo’s bonnet for eight seconds. Waiting in one current consumes the remaining air.
* **Chapter 133 · Wind Corridor**. Watch the feathers in front of the fans. In room 19, start at (368,264) and jump west as the westward current picks up. Hold west and the cape button to clear the long gap.

## South ledges

Compare all four platforms against the USA reference (`proof/src/palace-motion-comparison-0.png`). The double arrows sit on the upper floor and point to the landing below.

After dropping through the central hole in room 38, collect the key on the upper platform of room 50. Walk south to the double arrow at (360,104), tap the arrow or aim at the floor below. A southward cape jump also works. The landing is (360,152) on the lower floor. The wall blocks the return from below.

The other marked south ledges are in rooms 22, 43 and the east side of room 50. The movement check reads upper tile 937 and collision 24 over two wall tiles of type 916. It requires a full-width clear takeoff and an unobstructed lower floor. The half-width banks in rooms 0, 17 and 19 and the void in room 44 do not receive arrows.

## Cloud staircases

Stand near the center of the base cloud. Hold J through the apex, release after landing and repeat without steering. Each step moves Link 36 pixels up the room. Leaving a step sends him down toward the lower floor. The two paths in room 16 have different landings.

| Start room | Base cloud | Upper room | Landing |
| --- | --- | --- | --- |
| 44 | (320,224) | 33 | (320,224) |
| 33 | (128,224) | 22 | (128,80) |
| 25 | (352,152) | 20 | (112,160) |
| 15 | (640,192) | 2 | (160,80) |
| 16 | (360,256) | 3 | (360,112) |
| 16 | (552,256) | 3 | (560,112) |

## Implementation and checks

[Movement](../src/palace-motion.js) runs at 60 ticks per second. It uses both collision layers, the USA platform rail lists and the cloud staircase managers. Each platform preserves its fractional position and carries Link by the change in whole pixel coordinates. Overlapping platforms move him only once. The active cloud step, rail clock and fan phase survive an in-room save.

**Recovery across grates.** At the east exit of 25, Link enters room 26 upstairs. Jump down at (112,240) and watch for the roller in the lower passage. If Link dies below the grate, he returns to the upper entrance. A save loaded on the lower floor becomes a lower-floor retry point. The [Palace code](../src/palace.js) keeps the retry position and floor together, separate from the last safe footing used after an ordinary fall. Older saves at a scroll entrance inside a wall or over an unmapped pit recover on the clear level at the same coordinates.

The extractor (`proof/src/palace-motion.py`) reads the supplied cartridge matching `tmc.sha1` and the local `tmc-master` collision table. Run `python src/palace-motion.py` after rebuilding the Palace room data. It refreshes the low ceiling tiles, airborne collision lookup, fan passability, eight fan animation lists and rotating hatch timing. The cape uses the supplied EOW minister’s textured cape mesh with an LA feather. Link’s jump, float, sword and landing clips remain independent of collision.

Run `node src/palace-motion-test.cjs` to exercise the pre-cape crossing, eleven platform records, saved rail phase, both sides of the grates, room 25 in one continuous crossing, recovery from a saved moving platform, the full three-Link ride and four pushes in room 22, all six staircase transfers, mid-climb reload, keyboard and touch jumps, an airborne sword stroke, gap recovery, thirteen south ledge lanes, twelve fans, current refills, early landing and air expiry.

The test enters room 26 at (10,254), sets health to three quarters of a heart and takes the lethal roller hit. It checks movement after respawn, then saves below the grate, climbs back up and verifies that a death returns Link downstairs. It also checks a lethal fall in room 45 and six older entrance saves across rooms 24, 25, 26, 33 and 45, including walking away after a second reload.

**Differences from the cartridge**. Tap aiming steers toward a selected point. Keyboard acceleration, cloth motion, fan effects, the transition between cloud steps and the final bonnet deflation are browser adaptations. Fan force currently moves Link. The test does not check projectile drift, every possible collision angle, physical gamepad hardware or frame-by-frame animation parity.
