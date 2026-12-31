# Mt. Crenel enemies and rainfall

[Wiki](README.md) · [Maps](Maps.md) · [Mountain route](MountCrenel.md) · [Bomb caves](Bombs.md)

## Combat

On the way back to town, clear the beetle’s cover before attacking. On the ridge, lift the rock or aim the Gust Jar at it. A Red Peahat can dodge the sword while airborne. Pull its rotor with the jar or hit it with the Boomerang first. Watch for both Keatons in Trilby Highlands and a three-jump attack from the blue Tektites on the summit.

Keep moving on the cliff. Boulders now continue below the first ledge. Their initial speed, angle and gravity come from the supplied data. The game uses a repeatable random sequence per boulder and checks room edges for deflection. The cartridge also uses individual terrain tiles. Side-by-side encounters (`proof/src/mountain-enemies-comparison.png`) · Combat and climbing checks (`proof/src/mountain-enemies-test.cjs`)

Face a Helmasaur and hold the Gust Jar for one second to pull off its mask. It staggers for a second and a half before running away. Strike during that opening, circle behind the mask, or face a charge with the shield. An armored Helmasaur bounces back from a shield or wall for 24 ticks. For a Spiny Chuchu, wait for the spikes to retract or knock them down with one slash and follow up with another. A long jump leaves a two-second opening.

In the **Mt. Crenel Digging Cave**, follow the gold arcs around the Spark. A sword, bomb, arrow or Pegasus Boots hit leaves it alive. Throw the Boomerang to turn it into a Fairy after 14 ticks. One Spark gives one Fairy even when a returning Boomerang crosses the same spot. Moldorm’s tail follows the turns of its head across the floor.

The [USA room lists](../src/ascent-rom-data.js) supply the initial coordinates and enemy IDs (`proof/assets/GBA-assets/tmc-master/include/enemy.h`). The [road combat code](../src/road-enemies.js) manages 44 records in the 17 mountain caverns, four Minish paths and bean cave. Keese and Business Scrubs have separate handlers.

| Enemy | Count | Rooms | Behavior |
| --- | ---: | --- | --- |
| Helmasaur | 8 | cc0, cc10 | Blocks frontal sword attacks, charges, recoils from shields and walls, loses its mask to the Gust Jar |
| Spiny Chuchu | 2 | cc6 | Extends spikes at close range and jumps from farther away |
| Pesto | 5 | beanCave, pm0 | Raises its wings before diving to contact height. Hold the Gust Jar on it for a second to begin drawing it in. |
| Mulldozer | 14 | pm1, pm3 | Rocks its striped shell before a rush. The run lasts 30, 45, 60 or 75 ticks unless a shield or wall stops it. |
| Red Chuchu | 15 | cc2, cc3, cc6, cc7, cc11, cc12 | Jumps at Link |

Compare USA sprites and animated models (`proof/src/ascent-enemies.png`) · Replay comparison (`proof/src/ascent-enemies.html`)

The exporter (`proof/src/ascent_enemies.py`) reuses the supplied LA Hiploop skin, binds its separate mask to the nose and adds the native mask removal and unmasked walk. The Spiny Chuchu combines the red Zol rig with the Sea Urchin’s thorns. The mask, muzzle and jelly use palettes adapted to the USA sprites. Pesto and Mulldozer reuse the Deepwood Shrine adaptations of Creepee and Hidy.

The Helmasaur (`proof/assets/GBA-assets/tmc-master/src/enemy/helmasaur.c`) supplies the Gust Jar tolerance and stagger timing. The Spiny Chuchu (`proof/assets/GBA-assets/tmc-master/src/enemy/spinyChuchu.c`) supplies the 40 and 64 pixel attack thresholds. Chases, attack pacing and 3D contact distances are adaptations for the browser.

## Giant twigs and leaves

Link can walk under the two low branches on the bean path with empty hands. A carried bean blocks the low opening. Go around the ends or press **E** to throw the bean, then wait one second before passing under the branch. The fallen leaves on the way to the mineral spring are safe to cross. The four stones along the spring block movement.

GiantTwig (`proof/assets/GBA-assets/tmc-master/src/object/giantTwig.c`) supplies the special tile offsets for all twelve objects. [The browser overlay](../src/ascent-twigs.js) applies 46 initial tile writes in the bean room and 80 in the spring room. Both mirrored leaf patterns come from the USA lists at 0x1228F8 and 0x12291E. The arch rewrites six cells while Link carries an object and restores them after 60 empty-handed ticks. The 3D branches taper the original LA timber mesh. The leaves and spring stones use LA LotusLeaf and ObjCaveRock. The comparison includes the original object sprites from sprite group 343.

Compare both paths (`proof/src/ascent-twigs.png`) · Replay four views (`proof/src/test.html?twigs#road`)

## Mountain rain

Watch the shadows on the wet stones. Move clear or press **X** to roll through the landing. The hanging rocks along both sides of the path shelter Link. The Gust Jar and shield do not stop the rain.

The [rain manager](../src/ascent-rain.js) uses the USA records at 0xD5AE8 and 0xD5AF8. RainfallManager (`proof/assets/GBA-assets/tmc-master/src/manager/rainfallManager.c`) creates a drop every 15 frames. WaterDrop (`proof/assets/GBA-assets/tmc-master/src/enemy/waterDrop.c`) starts 200 pixels above the path. Its horizontal wind, gravity and splash timings run at 60 ticks per second. The browser uses the cartridge random function with a separate seed per room visit, so individual drops can land in different places across runs.

The rain importer (`proof/src/ascent_rain.py`) reads graphics group 34, the wind and spawn tables, and the splash animation. The horizontal background manager (`proof/assets/GBA-assets/tmc-master/src/manager/horizontalMinishPathBackgroundManager.c`) scrolls a 128 × 32 tile foreground. Nonzero tiles ten pixels above Link’s feet provide shelter. The game uses those bits directly and fits LA cave rocks to the eleven overhangs. The wet stones also use the cave rock mesh. Drops use the round Zol body, the field water texture and small quartz splash fragments.

Compare USA terrain and 3D rain (`proof/src/ascent-rain.png`) · Replay four views (`proof/src/test.html?mountainRain#road`)

## Verification

Run `node src/ascent-enemies-test.cjs` to check spawn coordinates, directional armor, interrupted and successful mask removal, stagger, escape, spikes and five attack lanes. Run `node src/ascent-rain-test.cjs` to compare all 4,096 shelter cells with the cartridge, check the 400 open floor cells, and exercise an exposed hit, a roll, shelter and room cleanup. Both checks passed locally.

Run `node src/ascent-twigs-test.cjs` for the two path round trips. It checks every changed tile against the source offsets and the USA collision table at 0xB79A7, then checks the delayed reopening and a restored carry. The ascent test (`proof/src/ascent-test.cjs`) covers both rooms on the route to the Cave of Flames. Both tests isolate traversal from enemy attacks.
