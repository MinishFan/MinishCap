# Palace of Winds scenery

[Approach](PalaceApproach.md) · [Room records](PalaceMaps.md) · [Movement](PalaceMotion.md) · [Enemies](PalaceEnemies.md)

The [renderer](../src/palace-art.js) reads both USA tile planes. It builds raised stone, stairs, partial borders, suspended walkways and open sky at 16 pixels per world unit. The moving platforms, fan rotors and turning hatches have separate roots so the movement scripts can update them without rebuilding the room. The player’s current layer controls which surface supports Link.

The Minish passages in rooms 26 and 32 share the same horizontal coordinate of 88 USA pixels. Room 50 places the Lantern’s pool around Link and additional light around the mounted flames. Room 0 has two flights of stairs, an intermediate landing and a raised altar. Area 113 has a scrolling sky beneath the moving pair. The Gyorg controller places the actors and the battle’s temporary upper layer.

## Local art sources

The exporter (`proof/src/palace_art.py`) assembles [the art data](../src/palace-art-data.js) from the supplied Link’s Awakening files. Eagle’s Tower supplies the sky, four cloud layers, floor finishes and stone textures. The exporter includes normal, occlusion and smoothness data for the finishes that supply them. The wall hangings use folded fabric from Kanalet Castle.

Several props adapt existing meshes. The diagonal lattice uses the Crane Fence bars and original UVs. Four lattice sections and an outer frame form a turning hatch. The moving platforms combine the KataKata floor, pedestal and flying tile. A Blade Trap rotor sits in a pedestal housing. The [Wind Element](Assets.md#four-elements) forms a violet cyclone around an LA ItemRupeePurple crystal. The cape in the gameplay comparisons uses the Echoes of Wisdom minister’s cape mesh.

## Side-by-side inspection

The comparison tool displays the extracted USA background on the left. The right view includes gameplay objects, the current story state and a 47° camera. Each pair uses a common tile origin and horizontal scale. The Gyorg reference is a 16-by-16-tile patch at tile (24, 25). It omits the blue actor and animated effects. The game never loads the reference images.

| Comparison | Visible features |
| --- | --- |
| Fights (`proof/src/palace-art-comparison-0.png`) | Wizzrobes, Darknut, the two Ball and Chain soldiers and the red Gyorg’s split panels. |
| Entry and Roc’s Cape (`proof/src/palace-art-comparison-1.png`) | The blue runner, moving platform, hatch, chest and cape handoff. |
| Upper and lower paths (`proof/src/palace-art-comparison-2.png`) | Elevated grating, both Minish entrances and the Red Warp Hall. |
| Bridge and dark hall (`proof/src/palace-art-comparison-3.png`) | Room 47, the central arch, the upper chest and the fan bridge. |
| Gyorg and the Wind Element (`proof/src/palace-art-comparison-4.png`) | The boss door, both flights of stairs, whirlwind, two Gyorgs and the descending Element. |
| Cape and return (`proof/src/palace-art-comparison-5.png`) | An eastward jump after 31 held frames, the Spiny room, cracked floor and the green warp and Heart Container above the lowered foreground stonework. |
| Walkthrough encounters (`proof/src/palace-art-comparison-6.png`) | The Spark’s Fairy, a Gust Jar pull over a gap, room 9’s chain reaction and a green Gyorg wave. |
| Grates and treasure (`proof/src/palace-art-comparison-7.png`) | Room 15’s upper chest and lower heart route, the room 26 respawn and the maze blocks in 16. |

## Verification

Run `node src/palace-art-test.cjs` to restore all 52 room records. The local run checked 396 terrain batches and 4,812 static instances for finite data. It found exactly one flagstone or runner at the expected height for each of 6,174 sampled floor cells, matched all 11 hatches and checked the fan records. Eleven prop checks covered the four platform sizes, four fan orientations, hatch, hanging and Wind Element. Each stayed within 2,000 triangles and three materials.

Run `node src/palace-art-review.cjs` to capture all eight local sheets. Append sheet numbers to redraw only those views. The harness uses Microsoft Edge by default and accepts a Chromium executable via `SKY_BROWSER`. The review scenes (`proof/src/palace-art-review.js`) restore chosen positions and story flags. These checks cover model loading, placement and selected animation frames. They do not establish end-to-end progression or frame-by-frame sprite parity. The 3D adaptations differ in silhouette, perspective, surface patterns and lighting.
