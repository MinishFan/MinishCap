# Encounters on the way to Castor Wilds

[Vaati and Ezlo](Reunion.md) · [USA maps](WildMaps.md) · Local comparison with the USA background (`proof/src/wild-enemy.png`) · Open the comparison in a browser (`proof/src/wild-enemy-review/test.html`)

The swamp has 14 enemy records in the supplied USA map. Four are dormant Eyegores, seven are Ropes and three are Peahats. The original entity records remain in `wildROM.entities.wilds`. The collision check overlays the four Eyegores on the original floor masks.

| Enemy | Source behavior used on this route | Model or rig |
|---|---|---|
| Eyegore | `eyegore.c` aligns the enemy to the grid. `sub_08030F00` reserves a two-by-two footprint. Swords and bombs cannot remove the statues. | LA `ObjEyegoreFigure` |
| Rope | `rope.c` tests cardinal alignment within 12 pixels, waits 30 frames and charges. The speeds are 0x80 and 0x1A0 in Q8.8 units. Mud halves both. | LA `EnemyRope` with walk, wind-up, attack, recovery and defeat clips |
| Peahat | The existing attack and damage behavior starts at each of the three USA coordinates. | LA `EnemyPeahat` |

Western Wood also has Crows, Keatons, Spear Moblins, Bow Moblins and Octoroks. The Crows use the LA Crowly rig. They dive when Link is below the perch, within the USA 136 × 80 pixel radii. Keatons use the LA fox rig, wind up for 12 + 30 frames and charge for up to 70 frames at 0x1E0 speed. Bow Moblins use the LA Moblin rig with a bow in the right hand and a separate arrow projectile.

## Lon Lon Ranch

The three Acro-Bandit groups have USA home coordinates (104,264), (56,392) and (152,664). Each group uses five independently animated LA `EnemyHeiho` rigs. The controller checks nearby free tiles within two tiles of its home. A scout emerges, then five bandits leap out in formation and pursue Link. Their feet settle at heights of 0, 14, 28, 42 and 56 pixels above the ground.

`acroBandits.c` supplies the upward velocity, gravity by stack level, eight-frame steering interval, four sets of scatter directions and retreat delay. The bottom bandit can hit Link or meet his raised shield. Cutting down the base sends the upper bandits tumbling. Strike again during the scatter to catch them before they escape underground. Each defeat is saved separately under its group’s ROM address and stack index. Defeated members stay gone across room changes and reloads until Link dies.

## Scope and verification

All 59 combat records in the six outdoor rooms have a handler. The original records determine their starting positions. Patrol limits, hit timing, 3D attack motions and the adapted masks and costumes can differ from the sprites. See [Bow and Wind Ruins encounters](WindCombat.md) for waking and defeating the Eyegores. The two passive `TREE_ITEM` records in Western Wood are outside this enemy set.

Run `node src/wild-enemy-test.cjs` to check the enemy addresses in all six outdoor rooms, all 16 blocked statue tiles, immunity to blasts, a Rope charge that damages Link, the five Acro-Bandit heights, attack, scatter, partial and complete defeat retention, and revival on a new life. The comparison shows the swamp, ranch and Western Wood. The USA background has no runtime enemy sprites.

`src/wild-enemy.py` exports the local art into `src/wild-enemy-data.js` using the existing LA conversion tools.
