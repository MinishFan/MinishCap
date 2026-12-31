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

Look for three yellow eyes with black pupils. Closed eyes are dark red slits. The four panels on the back line up with the four possible eye positions. Hold **Space** until the split meter fills. Walk through the three matching panels while holding it. Their red crystals turn green as Link selects them. When two copies appear, release **Space**. Walk the formation three tiles toward the eyes and face forward. Strike with **Space** so each blade hits one open eye. If only one or two connect, those eyes blink shut and the shell pushes Link back for ten ticks.

Keep striking while all eight eyes are open. At most twelve hits count per opening. The second and third red rounds each require at least two openings. Face incoming fireballs with the sword held out while charging. Watch the returning small green Gyorg (`proof/src/palace-art-comparison-6.png`). If one touches a copy, the formation disappears. Clear them with the sword or the Gust Jar (**F**), then split and strike before the next group returns.

### Blue Gyorg

Board the smaller blue Gyorg as it passes. The three tail beads turn orange for a second before the tip swings across the deck. Move to the front of the blue shell or jump over the tail with Roc’s Cape. Watch for a single yellow eye. Face it and strike three times. It stays open for 45 ticks. If it closes early, wait for the next one.

When the blue Gyorg turns back, move to the edge nearest the larger red one. On the first return, the beads burst one by one while the shell shudders. Hold the movement keys toward the red Gyorg and press **J**. Hold **J** through the top of the jump to open Roc’s Cape. On the last blue pass, fight while the platform moves.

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

### Appearance and timing

The [blue Gyorg at 15:19](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=919s) guided the pale cyan deck, dark hooked fins and three luminous beads behind the rider. The [red Gyorg at 15:38](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=938s) guided the inward-facing horns, salmon spirals, dark scalloped wing edges and recessed lids. The mesh importer (`proof/src/gyorg-art.py`) adapts the supplied LA EnemyTail shell, EnemyMinigler eye and EnemyAngler tooth geometry and textures. The larger body uses 7,440 triangles including eyes, tail and fins. The split panels stay on the USA tiles when the wing tips flex.

The USA routines in `proof/assets/GBA-assets/tmc-master/src/` separate combat from the visual poses.

* `projectile/gyorgTail.c` holds the blue tail’s pivot 32 pixels behind the rider. The next links are 16 and 15 pixels long, with a further 16 pixels to the tip. During the 86-tick sweep the tip turns three angle units per tick. The middle link follows within eight units. Contact uses the same positions once per simulation tick, including at higher game speeds. Simply drawing a restored save cannot damage Link.
* `enemy/gyorgFemale.c` gives the small green Gyorg their own spawn timer. The first wave leaves after 60 ticks and later waves follow every 360 ticks. Opening the red eyes changes the eye timer without rescheduling the next wave. The same file provides the ten-tick recoil after a partial strike.
* `enemy/gyorgMale.c` removes the first returning blue Gyorg’s beads at 30, 60 and 90 ticks. The platform stays solid through the warning, then dives at 120 ticks. The shudder only changes the model’s position.

### Local verification

Run the local checks from the workspace root.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/gyorg-rom.cjs --check
node proof/src/gyorg-test.cjs
node proof/src/gyorg-flight-test.cjs
node proof/src/gyorg-flight-review.cjs
```

The ROM check passed for all four maps, eight waves and the 72-byte Element script. The checked table matched `src/gyorg-data.js` byte for byte. The input test starts below the two flights of stairs with eleven hearts and a fixed random sequence. It uses movement, sword and cape controls through all seven combat phases and tap routes for the rewards. It passed all four orientations against all four eye patterns, all 4,096 support samples, failed strikes, projectile reloads, falls, death, recovery on a moving platform, a stale arena save after victory, full healing and a second roof visit.

The tail test covered both sweep directions at eight headings, Cape evasion, loading during contact, recoil after a save and the separate brood timer. The local comparison (`proof/src/gyorg-flight-compare.png`) uses matched camera views of the earlier and updated fights at 47°.

The [walkthrough audit](PalaceWalkthrough.md) also checks that the returning green wave can be hit and a destroyed projectile cannot hurt Link on its final tick. The last eye hit ends the blue tail swing. The green return warp (`proof/src/palace-art-comparison-5.png`) uses the type 2 exit palette from WarpPoint_Init (`proof/assets/GBA-assets/tmc-master/src/object/warpPoint.c`). The test takes that warp before the Heart Container and verifies that a later visit can still collect it.

The 3D flight curves, carrying motion, sword contact area, some attack timing and explosion effects are adaptations of the supplied actor code. The tests verify the imported records and playable outcomes. They do not establish frame-by-frame parity with handheld play.
