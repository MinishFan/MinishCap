# Temple of Droplets entrance and Minish cave route

## Leaving the Lake Hylia Wind Crest

The Ocarina lands at **(168,440)** on the high terrace. The engraved crest is always visible here. Shrink at the nearby stump (184,496) to visit the lakeside Minish, then grow again at the same stump. The ground, stump, spell and landing use the same terrace elevation.

If the Hyrule Town crest is still locked, cut the western bushes, hold left against the double arrows or tap the lip and walk west. The drop crosses the blocked face at x=120 and lands at x=104. Following y=440 west takes Link to Lon Lon Ranch at (712,440). Enter the stable at (392,632), cross west into the house, leave through the south door and return to town through the previously bombed western gate. The other drop crosses the northern lip at y=392 and lands at y=376 on the boardwalk road.

The two one-way drops follow `playerUtils.c` function `sub_08079550`. USA tile 431 maps to westward action tile 45, and tile 429 to northward action tile 43. The browser checks the leading edge, waits six frames for held movement and starts immediately for a dash or a tap. It uses the original collision bytes and checks the landing before each jump. Loading on a cut bush keeps that cell clear around Link's feet.

## The cabin and optional blue Kinstone

Follow [the lake cabin route](Flippers.md#the-mayors-cabin) to return the third book. At the first fork in Lake Woods Cave, dig **four tiles west from (504,664)**. Open the chest at **(440,648)** from below to get blue Kinstone half **113**. Retrace the tunnel and turn east at the fork to continue toward the ladder. The wall in the northeast at (776,376) is a separate [Goron fusion](GoronCave.md). Returning to the library does not require either detour.

## North ice cave

After getting the Flippers, shrink at the stump **above the mayor’s cabin**. Follow the shallows southwest to the base of the steps, then swim south through the opening at **(536,952)**. The narrow waterway continues into Minish Woods at **(776,36)**. Follow its bends, swim east across the pond and enter the north bank at **(952,56)**. Easy mode points to the cave on this detour and back to the lake after the chest opens.

1. In the first room, follow the ice north, then west. Take the upper tunnel at y=72.
2. Cross the winding ice in the west room. Look for shadows before the Sluggulas fall. Leave through the lower tunnel at y=248.
3. Walk up the ledge to the chest at **(88,136)**. It holds red Kinstone half **112**. Go back through the lower tunnel, retrace the ice to the upper tunnel and leave by the south exit of the first room.
4. Swim back to the channel at **(776,24)**. The north exit lands below the steps at Lake Hylia. Return to the stump to grow.

The previous build omitted both cave rooms and rejected the Minish crossing at the lake border. The importer (`proof/src/woods-ice.py`) reads area 53, rooms 5 and 6. The [route](../src/woods-ice.js) joins matching openings in the two grids. It reuses the temple’s ice texture and local cave meshes. A tap follows safe ground. Directional input carries momentum on ice. Falling costs a quarter heart and returns Link to the last safe footing. The slide and recovery animations use the browser game’s timing.

Compare both entrances and the ice rooms (`proof/src/woods-ice-comparison.png`) · Eight route and data checks (`proof/src/woods-ice-checks.log`)

The separate northern Lake Hylia water cave at (696,88), area 53 room 7, remains outside this walkthrough. Its entrance and current managers are still unimplemented.

## Reaching the Power Bracelets

Enter the fountain opening at **(372,402)** as Minish Link. From the landing at (264,240), walk north to the east passage at y=184. In the next chamber, go between the two western pillars at y=168 and face north from (136,132). Fire the Cane of Pacci into the opening, then walk into it facing north. The landing at **(136,56)** leads to the upper passage and the Power Bracelets encounter. The double arrows mark the return drop.

The four dark marks between the pillars are engravings on ordinary floor, USA type 11. Only **(136,104)** has a type 113 socket. The two sensor blades at (56,104) and (216,104) attack across that row when Link lines up with them. Each travels up to 72 pixels at 2 pixels per frame before returning at 0.75 pixels per frame. The browser uses the supplied blade trap rig, its attack motions and the game's shared contact damage.

| USA area 98 room | Interactions |
|---|---|
| 0 | Eight clay jars surround a Piece of Heart at (88,136) across the water. Completing a set of four adds the heart before refilling health. |
| 2 | Six jars, the two moving blades and the Cane opening. |
| 16 | Dive at (96,40) after getting the Flippers for a hidden purple Rupee worth 50. Swimming on the surface leaves it in place. |
| 19 | Six jars on the return route. |
| 20 | The ROM lists a mushroom and enemies here, with no ordinary clay jars. |

Pushing, lifting, throwing, cutting and using the Cane share the existing clay-jar controls. Fixed hearts become pickups and the fairy moves near its release point. Ordinary contents use the shared drop tables. The save records moved and broken jars, the Piece of Heart and the submerged prize separately.

## Temple landing

The Lake Hylia portal at **(296,392)** sends Link to area 96, room 3. The USA transition at `0x13AB58` drops him onto the raised pad at **(264,200)** on layer 2. The entrance saves after landing. Step off the pad and back onto it to leave. Loading on the pad cannot trigger a return. The manager's return transition at `0x13AD88` takes Link back to the lake, where he emerges and lands at (296,424).

Walking south triggers Ezlo's USA message `11:23` at the (264,232) region. Descend the central steps to layer 1. Approaching either ice lane at (168,344) or (360,344) shows `11:62`. Both sides share flag `0x7f`, so the second lane does not repeat the message. The first message uses flag `0x2b`. Both survive reload.

Eight ice blocks start at their actor coordinates. Use **Push ice** beside a block to slide it until it meets another block or the end of the ice. Keyboard movement coasts briefly on ice. Tap paths stop at the selected point. These movement curves, the launch animation, fairy flight and blade contact radius are browser adaptations. The ice uses the supplied LA `ObjIceBlock` mesh and its color texture. The walls, stairs, lamps, sealed door, portal and flower use existing extracted scene assets. The cartridge background is used only for review.

Continue north to the [Temple of Droplets key puzzles](TempleOfDroplets.md). The Big Key opens the southern door. The blue and red shortcuts connect the raised floor to rooms 5 and 48 once activated. Each shortcut waits until Link steps off its arrival point before it can return him.

## Verification

Run from the workspace root.

- `node src/woods-ice-rom-test.cjs` compares the two ice rooms with the supplied USA image, including all 1,200 tile and collision entries across four layers, the seven Sluggulas, both passages and the red chest.
- `node src/woods-ice-test.cjs` starts beside the exposed cabin stump with the Flippers. It checks shrinking, walking and swimming to the cave, eight transfers with save reloads, both tunnels in both directions, the single chest reward and growing back at the stump. Additional fixtures check held movement, momentum, enemy drops from the ceiling and pit recovery.
- `node src/flippers-approach-test.cjs` follows the pre-Flippers digging route, including the optional blue chest, the way back from the cabin and the Mysterious Wall. Enemy updates are disabled in this movement test.
- `node src/entrances-test.cjs` checks 47 visible thresholds by raycasting the scenery, including both ends of the Minish waterway and the north cave. `node src/wild-borders-test.cjs` checks the lake banks and walking lanes.
- `node src/droplets-entry-rom-test.cjs` compares 1,716 tile and collision entries across two layers, 16 entities, the floor record, the lake portal and the transitions with the supplied USA ROM.
- `node src/droplets-entry-test.cjs` checks the landing, a stationary reload, both Ezlo messages, stair descent, the sealed door, a sliding block and its saved position, the return warp and lake reload.
- `node src/droplets-ledges-test.cjs` checks the Lake Hylia stump in both directions, north and west jumps, blocked reverse movement, saving on cut grass, tap movement and the ranch route to town. It starts with the stable and western bomb gate open, the town crest locked and no Flippers, and checks that Link keeps his equipment.
- `node src/droplets-traps-test.cjs` checks all 20 jar records, moving and breaking jars, fixed contents, healing, the diving requirement, blade movement and damage, a charged jump, upper reload and tap drop. It also walks the pre-Flippers route from the town fountain to the northern room using the game loop.
- `node src/town-art-test.cjs` and `node src/town-travel-test.cjs` cover shared scenery and return transfers.

Open `src/test.html?droplets=3#road` for the ice cave, `?temple=0#road` for the temple entrance, `?temple=1#road` for the raised pad, `?temple=5#road` for the crest and ledges, `?temple=10#road` for the Piece of Heart and `?temple=12#road` for the Cane chamber. The left panels show static background layers without entity sprites. Regenerate the two sets of room data with `python src/woods-ice.py` and `python src/droplets-entry.py` in the same Python environment used for the town importer.
