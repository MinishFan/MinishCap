# Gyorg Pair and the Wind Element

[Play locally](../src/index.html) · [Palace maps](PalaceMaps.md) · [Roc’s Cape](PalaceMotion.md) · [Art comparisons](PalaceArt.md)

## Walkthrough

These are the chapter numbers shown in Inventory.

| Chapter | What to do |
| --- | --- |
| 139 · Gyorg Pair | In room 0 climb both flights of stairs. The large whirlwind carries Link into the battle. |
| 140 · Wind Element | After the last set of eyes closes, Link returns to the top of the stairs. The Wind Element descends automatically. On the landing below, collect the Heart Container on the right before taking the green warp on the left. If you leave first, the container stays available for your next visit. |
| 141 · Four Elements | The warp returns Link to the roof of the Wind Tribe tower. Listen to Ezlo. |

### Red Gyorg

Look at the three open eyes. The four green panels on the back line up with the four possible eye positions. Hold **Space** until the split meter fills. Walk through the three matching panels while holding it. When two copies appear, release **Space**. Walk the formation three tiles toward the eyes and face forward. Strike with **Space** so each blade hits one open eye. The shell pushes Link back if only one or two connect.

Keep striking while all eight eyes are open. At most twelve hits count per opening. The second and third red rounds each require at least two openings. Face incoming fireballs with the sword held out while charging. Watch the returning small green Gyorg (`proof/src/palace-art-comparison-6.png`). If one touches a copy, the formation disappears. Clear them with the sword or the Gust Jar (**F**), then split and strike before the next group returns.

### Blue Gyorg

Board the smaller blue Gyorg as it passes. Stay near the centre of its back and watch the tail. A single eye opens briefly. Face it and strike three times. If it closes early, wait for the next one.

When the blue Gyorg turns back, move to the edge nearest the larger red one. Hold the movement keys toward it and press **J**. Hold **J** through the top of the jump to open Roc’s Cape. On the last blue pass, fight while the platform moves.

| Round | Red Gyorg health | Next blue Gyorg health |
| --- | --- | --- |
| 1 | 8 | 12 |
| 2 | 24 | 12 |
| 3 | 24 | 12 |
| 4 | 12 | Victory |

## Implementation and verification

The USA extractor (`proof/src/gyorg-rom.cjs`) reads the four special map pairs at `0xd1a94`. Each has a 32 × 32 support mask with eight-pixel cells and a 64 × 63 top map. The mask starts at (384,400). The [fight](../src/gyorg.js) selects the active top map and collision codes when the red Gyorg turns. The blue Gyorg has a moving 32-pixel support radius. A fall or an invalid save returns Link to the active mount or to the centre of the red Gyorg.

The four eye patterns come from `0xd1af8`, the 32 red eye coordinates from `0xd1f90` and the blue eye offsets from `0xd2300`. The USA eye check allows four ticks to strike all three. Other data includes mouth hitboxes, tail angles, steering targets, eight enemy formations, projectile speed and hitbox, and the 72-byte `script_PlayerGetElement` at `0xa0b4`.

The entrance is at (472,200). The USA transition enters area 113 at (512,768). After the last round, local flag `0x7b` records victory. The exit at `0x13abd0` lands at (472,216). The Wind Element uses item message `5:67`. The Heart Container at (504,264) uses flag `0x7d` and message `5:98`. It raises the maximum before healing Link. The warp at (440,264) sends Link to (120,120) on the roof. The first return plays Ezlo’s `28:5` message.

The mesh importer (`proof/src/gyorg-art.py`) adapts the supplied LA EnemyTail shell, EnemyMinigler eye and EnemyAngler tooth geometry and textures. The larger body uses 7,440 triangles including eyes, tail and fins. Comparison 0 (`proof/src/palace-art-comparison-0.png`) shows its four panels and open eyes. Comparison 4 (`proof/src/palace-art-comparison-4.png`) shows both Gyorg, the whirlwind and the Wind Element. The GBA images are comparison references.

Run `node src/gyorg-rom.cjs --check` and `node src/gyorg-test.cjs` from the workspace root. The input test (`proof/src/gyorg-test.cjs`) starts below the two flights of stairs with eleven hearts and a fixed random sequence. It uses movement, sword and cape controls through all seven combat phases and tap routes for the rewards. It checks all four orientations against all four eye patterns, all 4,096 support samples, failed strikes, projectile reloads, falls, death, recovery on a moving platform, a stale arena save after victory, full healing and a second roof visit.

The [walkthrough audit](PalaceWalkthrough.md) also checks that the returning green wave can be hit and a destroyed projectile cannot hurt Link on its final tick. The last eye hit ends the blue tail swing. The green return warp (`proof/src/palace-art-comparison-5.png`) uses the type 2 exit palette from WarpPoint_Init (`proof/assets/GBA-assets/tmc-master/src/object/warpPoint.c`). The test takes that warp before the Heart Container and verifies that a later visit can still collect it.

The 3D flight curves, carrying motion, sword contact area, some attack timing and explosion effects are adaptations of the supplied actor code. The tests verify the imported records and playable outcomes. They do not establish frame-by-frame parity with handheld play.
