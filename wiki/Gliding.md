# Gliding with Ezlo

[Play locally](../src/index.html) · [Mt. Crenel](Ascent.md) · [Cave of Flames](CaveOfFlames.md) · [Controls](ControlsReference.md)

At normal size, jump toward a whirlwind with [Roc’s Cape](PalaceMotion.md#using-rocs-cape). The current catches Link as soon as he reaches it, even on the way down. You can jump in place and steer into the funnel, or hold the Cape button to reach farther. Ezlo’s bonnet inflates as the glide begins.

In the Cave of Flames, you can still walk into a current. At a cliff, line up with the arrows and jump south. Steer with the movement keys, gamepad or a tap on the destination. Mt. Crenel, Lon Lon Ranch and Castor Wilds have guided crossings. Aim for the funnel from the lip and Ezlo takes you to the landing.

*Original bonnet and inflated pose in the same view* (`proof/src/glide-side.png`)

## Timing a crossing

* In the Cave of Flames, each updraft gives **2.58 seconds** of air. The display rounds up to tenths, so it starts at **2.6 s**. At 6.6 tiles per second, that covers about 17 tiles in a straight line. Opening the inventory pauses the timer.
* White currents in [Cloud Tops](CloudTops.md), the Palace of Winds and Dark Hyrule Castle give **eight seconds** of air. Red and giant currents carry Link to the next area.
* The meter pulses when a current fills the hat. Hovering over one current still drains air. Enter another current, or leave and re-enter the first one, to refill. A current can catch Link even during the short descent.
* Below **0.75 seconds**, the meter turns amber. At zero the bonnet collapses and Link falls for 0.24 seconds. He can land on solid ground or a safe platform. Falling into lava costs one heart and returns him to his last safe footing.
* Mt. Crenel keeps its guided routes. The second whirlwind refills the hat and reaching the shelf ends the glide early. Ordinary jumps and the Gust Jar use their own animations.

Cave of Flames (`proof/src/glide-hud.png`) · Low air on a narrow screen (`proof/src/glide-phone.png`) · Mt. Crenel (`proof/src/glide-mountain.png`)

## Implementation and verification

The [new whirlwind](../src/flame-props.js) spirals upward from a narrow base. The supplied LA and EOW assets had no dedicated tornado model. The effect reshapes the LA ObjLever tube used by `ShrineCord` into two nested, flared surfaces. Light blue and white bands wind around them using the LA Field caustic texture. All currents share one 1,920-triangle mesh and one transparent material. The animation uses the game clock, so opening the inventory freezes it. Compare the old and new effects (`proof/src/flame-drops.png`).

The USA room data supplies 15 whirlwinds (object `0x5E`) across the Cave of Flames and Mt. Crenel. The cave has two in `f8`, one each in `f19` and `f20`, and seven in `f23`. The mountain base and ridge each have two. No room coordinates or collision layers changed.

[Ezlo’s animation](../src/ezlo.js) reshapes a copy of the equipped Exelo bonnet mesh, keeping the cuff fitted to Link and the beak and eyes on top. The ordinary and inventory meshes retain their original shapes. Link uses the supplied `float` and `fall_batabata` motions. [Dungeon movement](../src/flames.js) and [mountain travel](../src/ascent.js) share the same air timer.

The reference routines are `src/player.c`, `src/object/whirlwind.c` and `src/object/ezloCapFlying.c` in the supplied tmc-master source. The browser game retains its existing flight speed and range. The elapsed seconds differ from the handheld game's 480-tick glide.

Run `node src/wind-test.cjs` from the local `proof/` directory. The test (`proof/src/wind-test.cjs`) checks all 15 currents, the five-current lava crossing, expiration while hovering, the fall and return to dry ground, both mountain landings, pause, equipment restrictions, chapter reload and restoration of the ordinary bonnet.

The local gameplay tests in `proof/src/` also passed these Cape checks.

* `cape-tornado-test.cjs` covered 24 cases, including Veil Falls, Cloud Tops, the Wind Tribe roof, the lift to Gyorg, both castle rooms, a touch jump at ×5, missed jumps and midair saves.
* `cape-field-west.cjs` checked all ten outdoor currents on the mountain, ranch and marsh routes, including relay currents and jumps away from the cliff.
* `flame-cape-check.cjs` checked the four marked Cave of Flames approaches with keyboard and tap input, blocked approaches, re-entry and dry ground after reload.
