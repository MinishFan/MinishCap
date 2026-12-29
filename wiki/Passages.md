# Passage and checkpoint checks

[Wiki](README.md) · [Cave entrances](Entrances.md) · USA and Three.js comparisons (`proof/src/passage-audit.png`) · [Cave of Flames](CaveOfFlames.md)

## Recovering the Cave of Flames map room

In the B1 map room, Link enters through the north tunnel at Minish size. The room used to remember that entry after he grew. A lethal hit or falling into lava with one heart left could then return full-size Link to a tunnel he could not leave.

The portal at **(248, 168)** faces west. Growing now sets both the revival point and the safe floor for lava recovery to **(232, 168)**. An old full-size save in the Minish-only tunnel loads at the portal landing automatically. A legitimate Minish save keeps its position. The migration leaves the chest, bombs, collected items and other progress alone. No chapter reset is needed.

Both sizes were checked at all four Cave of Flames managers, including the two in the upper cart room. The ten outdoor stump and stone managers also update the road checkpoint when the size change finishes. Portal tests (`proof/src/portal-test.cjs`) verify their landings.

## How doors work

- The USA special warp manager tests whole pixels. A character on the north or west limit is still outside the rectangle. Standing still after a transfer must leave Link there. Moving back across the boundary deliberately must work, even from a fresh save.
- A click or tap can target the same four-pixel route cell that Link occupies. The movement code now takes a short step when that cell’s walkable centre crosses the requested gate. At the abbey and shrine, a tap into the room avoids stepping onto the return strip behind Link. In the barrel house, walking back to the Forest Minish after taking the Jabber Nut goes around the upper door. Tapping the door itself still leaves the house.
- Deepwood blocks only a doorway or warp pad that Link already occupies on arrival. Stepping clear reactivates it. The previous ten-pixel exclusion around every arrival could keep a nearby door out of reach.
- The upper barrel-house door now accepts the last walkable pixel of its USA trigger. The east bank and main village connect at the shared boundary at metatile 63. This restores the way to the house on the east bank.
- The maps, tile masks and stored transfer points are unchanged. Bomb walls, the west miner, story locks, size requirements and one-way drops retain their own rules.

## Verification

The tests run the game scripts, movement, room transitions and save restoration. They check idle frames on the new side of a passage and deliberately go back. Some tests start with a puzzle solved to isolate the passage. The story, enemy and puzzle suites test the actual unlocks.

| Area and test | Result |
| --- | --- |
| Minish Woods and village (`proof/src/village-passages-test.cjs`) | 89 crossings, 44 serialized restores and 159 one-second idle checks. Includes both barrel doors, the east bank, the abbey, Gentari, Belari and the shrine approach. |
| Lowlands (`proof/src/lowland-passages-test.cjs`) | 32 directions with 32 reloads. Includes the hollow tree, five bomb openings, two Trilby ladders and the surface links. |
| Mountain and mines (`proof/src/mountain-passages-test.cjs`) | 96 crossings and 96 reloads, plus 12 ladders climbed both ways. Includes the west mine exit before and after the White Sword and the Cave of Flames entrance. |
| Deepwood Shrine (`proof/src/shrine-passages-test.cjs`) | 47 indoor crossings and restores. Covers 34 dry door directions, six stair directions, the boss doorway, two pairs of warp pads and a save on the stairs. |
| Cave of Flames (`proof/src/flame-passages-test.cjs`) | 23 pairs of walking routes, plus another Minish arrival in the map room. All 47 crossings include a reload. Checks enemy deaths, lava damage, lethal lava and opening the map chest after recovering an older save. |
| Castle and sanctuary (`proof/src/cellar-passages-test.cjs`) | 26 directions and reloads through the approaches, three cellar stairways, courtyard and sanctuary. Tested before the ritual seal closes. |

The totals include repeated journeys through the same door. Cart rides, the rotating barrel, lily travel and the boss drop have separate Cave of Flames (`proof/src/flame-test.cjs`), shrine route (`proof/src/shrine-route-test.cjs`) and river (`proof/src/shrine-river-test.cjs`) tests.

### Unused mountain record

Of the 81 mountain transfer records, 80 have active partners. The unused west record at **(210, 264)** on the Cave of Flames approach points inside solid tile 427. The collision check confirms it has no legal approach past the live east trigger. The game ignores that record even on a misplaced old save. Use the actual opening at **(238, 264)** and the south connection to the mines. Both ends are tested. The separate west mine exit lands at **(188, 312)** as before.
