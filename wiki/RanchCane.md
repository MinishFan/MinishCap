# Cane of Pacci at Lon Lon Ranch

[Room data](WildMaps.md) · [Ranch encounters](WildEnemies.md) · USA and local views (`proof/src/ranch-cane.png`)

Stand one tile south of the stone ring, face north, fire the Cane with **C** and walk into the hole. Link can turn while the shot circles the pit. Keep facing north to reach the high ground. For the way back, walk south onto the twin arrows or tap them. Link clears the hole and lands on the approach.

| Route | South approach | Hole | Upper landing |
|---|---|---|---|
| High pasture | 264, 184 | 264, 168 | 264, 112 |
| West shelf | 88, 136 | 88, 120 | 88, 64 |

Coordinates are room pixels in USA area 3, room 5. Both pits have tile type 113 and two rows of 428 cliff face above them. The destination check uses bottom-layer collision as in `playerUtils.c` function `sub_0807A2F8`. The two return drops are marked 3D traversal aids. The boulder sockets have their own puzzle logic.

[Ranch placement](../src/ranch-cane.js) uses the LA `ObjHolesDug` field texture and model with a ring of small `ObjCaveRock` stones. It reuses the [Cave of Flames](../src/flames.js) projectile, eight-second orbit, 40-frame wind-up, steering and escape hop. Entering without a charge still lets Link jump out with a key or a tap outside the pit.

The [border renderer](../src/borders.js) skips the generic stair panel on type 113 in Lon Lon Ranch, Lake Hylia, northern Western Wood and Castor Wilds. These cells hold Pacci pits or boulder sockets. Existing stairs and collision masks stay in place.

`node src/ranch-cane-test.cjs` checks both launches and return drops, taps, steering, expiry, original collision arrays and save reloads. The Cave of Flames regressions are `node src/flame-hole-audit-test.cjs` and `node src/flame-mechanics-test.cjs`.
