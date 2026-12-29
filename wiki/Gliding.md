# Gliding with Ezlo

[Play locally](../src/index.html) · [Mt. Crenel](Ascent.md) · [Cave of Flames](CaveOfFlames.md) · [Controls](ControlsReference.md)

Walk into a whirlwind at normal size. Ezlo’s bonnet fills like a balloon and the **AIR** meter appears above Link. In the Cave of Flames, steer with the movement keys, gamepad or a tap on the destination. Aim for the next current or a safe landing.

*Original bonnet and inflated pose in the same view* (`proof/src/glide-side.png`)

## Timing a crossing

* Each updraft gives **2.58 seconds** of air. The display rounds up to tenths, so it starts at **2.6 s**. At the existing speed of 6.6 tiles per second, that covers about 17 tiles in a straight line. Opening the inventory pauses the timer.
* The meter pulses when a current fills the hat. Hovering over one current still drains air. Enter another current, or leave and re-enter the first one, to refill. A current can catch Link even during the short descent.
* Below **0.75 seconds**, the meter turns amber. At zero the bonnet collapses and Link falls for 0.24 seconds. He can land on solid ground or a safe platform. Falling into lava costs one heart and returns him to his last safe footing.
* Mt. Crenel keeps its guided routes. The second whirlwind refills the hat and reaching the shelf ends the glide early. Ordinary jumps and the Gust Jar use their own animations.

Cave of Flames (`proof/src/glide-hud.png`) · Low air on a narrow screen (`proof/src/glide-phone.png`) · Mt. Crenel (`proof/src/glide-mountain.png`)

## Implementation and verification

The [new whirlwind](../src/flame-props.js) spirals upward from a narrow base. The supplied LA and EOW assets had no dedicated tornado model. The effect reshapes the LA ObjLever tube used by `ShrineCord` into two nested, flared surfaces. Light blue and white bands wind around them using the LA Field caustic texture. All currents share one 1,920-triangle mesh and one transparent material. The animation uses the game clock, so opening the inventory freezes it. Compare the old and new effects (`proof/src/flame-drops.png`).

The USA room data supplies all 15 whirlwinds (object `0x5E`). The Cave of Flames has two in `f8`, one each in `f19` and `f20`, and seven in `f23`. The mountain base and ridge each have two. No room coordinates or collision layers changed.

[Ezlo’s animation](../src/ezlo.js) reshapes a copy of the equipped Exelo bonnet mesh, keeping the cuff fitted to Link and the beak and eyes on top. The ordinary and inventory meshes retain their original shapes. Link uses the supplied `float` and `fall_batabata` motions. [Dungeon movement](../src/flames.js) and [mountain travel](../src/ascent.js) share the same air timer.

The reference routines are `src/player.c`, `src/object/whirlwind.c` and `src/object/ezloCapFlying.c` in the supplied tmc-master source. The browser game retains its existing flight speed and range. The elapsed seconds differ from the handheld game's 480-tick glide.

Run `node src/wind-test.cjs` from the local `proof/` directory. The test (`proof/src/wind-test.cjs`) checks all 15 currents, the five-current lava crossing, expiration while hovering, the fall and return to dry ground, both mountain landings, pause, equipment restrictions, chapter reload and restoration of the ordinary bonnet.
