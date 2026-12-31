# Encounters on the way to Castor Wilds

[Vaati and Ezlo](Reunion.md) · [USA maps](WildMaps.md) · Local comparison with the USA background (`proof/src/wild-enemy.png`) · Open the comparison in a browser (`proof/src/wild-enemy-review/test.html`)

The swamp has 14 enemy records in the supplied USA map. Four are dormant Eyegores, seven are Ropes and three are Peahats. The original entity records remain in `wildROM.entities.wilds`. The collision check overlays the four Eyegores on the original floor masks.

| Enemy | Source behavior used on this route | Model or rig |
|---|---|---|
| Eyegore | `eyegore.c` aligns the enemy to the grid. `sub_08030F00` reserves a two-by-two footprint. Swords and bombs cannot remove the statues. | LA `ObjEyegoreFigure` |
| Rope | `rope.c` tests cardinal alignment within 12 pixels, waits 30 frames and charges. The speeds are 0x80 and 0x1A0 in Q8.8 units. Mud halves both. | LA `EnemyRope` with walk, wind-up, attack, recovery and defeat clips |
| Peahat | Starts winding up within 48 pixels. After 60 ticks the rotor banks to either side and pursues for up to 120 ticks. The Boomerang cuts the propeller for 150 ticks. The Gust Jar grounds it for 240 ticks. | LA `EnemyPeahat` with separate cap and blade weights |

## Western Wood

* **Crow** — Approach from below its perch to trigger a 16-tick rise and a 24-tick hover. The Crow makes a diving pass, then flies back to its own perch. The Boomerang can hit it in flight.
* **Keaton** — Watch for the dust at the fox’s feet. After 12 + 30 frames it charges for up to 70 frames at 0x1E0 speed. A dagger hit can scatter up to five Rupees from the wallet. Their denominations depend on the balance. Recover them before they vanish. A successful shield block keeps the Rupees safe.
* **Spear Moblin** — When the spear lowers, step to one side. The Moblin holds its heading throughout the charge.
* **Bow Moblin** — The raised bow shows the line of fire. A volley can contain up to three arrows fired along the same line. Move sideways or face the arrow with a raised shield. A Boomerang stuns either Moblin for two seconds.

The Gust Jar can draw in ordinary road Octoroks, Ropes, Crows and both Pesto sizes after one uninterrupted second of suction. Keep the target in front of Link and clear of obstacles. Keese handled by this party start moving immediately. Separate cave and story encounters have their own rules. A Peahat falls first, leaving time to cut it down or hold the jar until it is drawn in.

## Lon Lon Ranch

The three Acro-Bandit groups have USA home coordinates (104,264), (56,392) and (152,664). Each group uses five independently animated LA `EnemyHeiho` rigs. The controller checks nearby free tiles within two tiles of its home. A scout emerges, then five bandits leap out in formation and pursue Link. Their feet settle at heights of 0, 14, 28, 42 and 56 pixels above the ground.

`acroBandits.c` supplies the upward velocity, gravity by stack level, eight-frame steering interval, four sets of scatter directions and retreat delay. The bottom bandit can hit Link or meet his raised shield. Cutting down the base sends the upper bandits tumbling. Strike again during the scatter to catch them before they escape underground. Each defeat is saved separately under its group’s ROM address and stack index. Defeated members stay gone across room changes and reloads until Link dies.

## Scope and verification

All 59 combat records in the six outdoor rooms have a handler. The original records determine their starting positions. Patrol limits, hit timing, 3D attack motions and the adapted masks and costumes can differ from the sprites. See [Bow and Wind Ruins encounters](WindCombat.md) for waking and defeating the Eyegores. The two passive `TREE_ITEM` records in Western Wood are outside this enemy set.

The local `proof/src/wild-enemy-test.cjs` checks the enemy addresses in all six outdoor rooms, all 16 blocked statue tiles, immunity to blasts, a Rope charge that damages Link, the five Acro-Bandit heights, attack, scatter, partial and complete defeat retention, and revival on a new life. Set `PICORI_RELEASE` to the playable `src` directory. The local [motion checks](EarlyEnemyMotion.md) cover the updated encounters.

`src/wild-enemy.py` exports the local art into `src/wild-enemy-data.js` using the existing LA conversion tools.
