# Optional routes and rewards

[Wiki](README.md) · [Main playthrough](Playthrough.md) · [All 44 Pieces of Heart](HeartPieces.md) · [All 100 Kinstone IDs](OptionalFusions.md) · [Release history](Release.md)

The story route leaves most Pieces of Heart and many side rewards behind. After the credits, choose **Continue exploring** to return home with Ezlo and all your progress. Leave Smith’s house and use [Ezlo’s spell at a portal](Portals.md#after-the-credits) to shrink or grow. The final figurines and the full phonograph selection use the credits flag.

Check the Piece of Heart and Kinstone Bag in Inventory for the two totals. All 44 pieces form eleven Heart Containers. At 100 matches, ask [Tingle or a brother](FuserRooms.md) to check your count for the trophy.

## Where to go

The [version 35 route ledger](Route35.md) lists the trips in order from New Game. For individual steps, see [town errands](SideQuestTour.md), [field quests](FieldQuestTour.md), [Mirror Shield](MirrorTour.md) and [figurine collection](FigurineTour.md).

| Route | What to look for |
| --- | --- |
| [Blade Brothers](DojoRooms.md) | Collect four hearts inside the dojos. Use fusions 12, 21 and 29 to find the three waterfall teachers. |
| [Beanstalks](Beanstalks.md) | The five climbs lead to three heart pickups, six chests and 24 loose red Rupees. |
| [Digging Caves](DiggingCaves.md) | Use the Mole Mitts to reach 22 chests, two Pieces of Heart and a red Rupee. Fusion 52 opens the central Lake Hylia island route. |
| [Goron Cave](GoronCave.md) | Follow the digging walls through six matches. Revisit Biggoron after the ending for the shield exchange. |
| [Fusion treasures](FusionRewards.md) | Enter each of the four trees in North Hyrule Field and press the switches to reach the central prize. |
| [Minish tunnels](FusionTunnels.md) | Shrink in Lake Hylia for fusion 18’s west entrance. Check the Woods crack after fusion 78 for a Kinstone. |
| [Partner side quests](FuserRooms.md) | Visit Percy, feed Stockwell’s dog, collect Red Potion and exchange bombs with Belari. |
| [Woods, Mt. Crenel and Cave of Flames](OptionalEarly.md) | Visit the east bank of Minish Village. Return to the six missed Cave of Flames chests, including the two shelves beyond the lava currents. |
| [Hyrule Town](OptionalTown.md) | Hold **J** below the bell at (504,320). Visit Anju, Simon, Borlov and Carlov. Check the inn crack, the collector’s room, the underground pillar and the digging cave. |
| [Western Wood and South Hyrule Field](HeartPieces.md) | Visit the hollow tree after fusion 17. Dash into the field tree with the Pegasus Boots, shrink and swim through the cave with the Flippers. Compare the entrances and rooms (`proof/src/heart-rooms.png`). |
| [Ranch, Wilds, Fortress and Temple](OptionalMiddle.md) | Dive in the southeast channel for three separate Kinstone halves. Dig east from the fifth Fortress doorway for 50 Rupees. Check the nine small Temple chests and both submerged Rupee groups. |
| [Royal Valley to Dark Hyrule Castle](OptionalLate.md) | Solve the secret maze, dig both Veil Falls tunnels, look for seven buried Cloud Tops pieces and fight both Wizzrobes after the Palace fall. The guide lists the 28 fixed chests and four Castle return routes. |
| [Kinstone rewards](OptionalFusions.md) | After matching Nayru for fusion 25, catch the butterfly at (56,216) in Royal Valley. The swim speed increase starts after the catch. |

## Moving the two town blocks

**Schoolyard Path.** Bring the Four Sword and Power Bracelets. As Minish Link, enter at (920,96) in town. Head north to the four panels. Stand on the leftmost panel at (120,184) and hold **Space** until the meter fills. Walk right across the row to form four Links. Release the sword, step left one tile and move north to the block. Press **E** twice to push it north. Walk around the west side for the Piece of Heart at (88,68). The three ordinary chests give pieces 111, 112 and 111. Fusion 54 has a separate reward.

**Town Underground.** Clear the Keese over the panels before charging. Line up at least three Links along the south face of the stone. Start at the rightmost panel at (568,296), charge and walk left. Stop at (472,296), then push north twice. Walk west through the opening to the [rock, statue and pillar puzzle](OptionalTown.md#underground).

Compare both blocks with the USA rooms (`proof/src/heart-routes.png`) · Replay the controls and reload checks (`proof/src/heart-paths-test.cjs`)

## Coverage and limits

| Scope | Result | What was tested |
| --- | --- | --- |
| Registered rooms | 444 visited during the complete route, 363 by the credits | Of the 532 registered slots, one unused Castle slot 136/27 has no room links or actors. |
| Pieces of Heart | 44 of 44 | The route ledger (`proof/src/run-v20/verification.log`) includes 41 ground pickups and three event prizes. The restored save showed 19 full hearts. |
| Kinstone fusions | 100 of 100 matching IDs | The [USA census](OptionalFusions.md) covers 119 partner records. The checks include shared offers, repeat visits, the Goron chain and nine gold matches. |

The [full playthrough](Playthrough.md) earned all 44 pickups and 100 matches without chapter selection or prepared saves. The separate tests below isolate rooms and interactions using fixtures. A successful match can reveal a destination before the reward itself is collected.

## Evidence

The room test (`proof/src/optional-rooms-test.cjs`) compares room IDs with the version 19 story clear (`proof/src/run-v19-final/ending.json`). The room log (`proof/src/rooms-v19-final.log`) lists starting pixels, movement direction and resulting position. Passing this check establishes local movement and restoration. The linked route tests exercise entrances, puzzle solutions, battles and returns. The regional pages identify the tests that place Link beside a chest or supply a completed prerequisite.

The earlier combined save test (`proof/src/combined-v19.log`) first collected 44 Pieces of Heart. It then supplied the prior 99 fusion flags, completed fusion 100 using the keyboard and collected the Tingle Trophy. Both totals and the trophy survived export and reload.

To repeat the local checks in PowerShell from the local `proof/` directory, use the staged game and the recorded main run.

```powershell
$env:PICORI_RELEASE = (Resolve-Path release/staging).Path
$env:RUN_DIR = 'run-v19-final'
node src/optional-rooms-test.cjs
node src/heart-catalog.cjs src/run-v19-final/ending.json
node src/heart-paths-test.cjs
node src/heart-rooms-test.cjs
node src/heart-all-test.cjs
node src/fusion-rewards-test.cjs
node src/fusion-tunnels-test.cjs
node src/portal-clear-test.cjs
node src/town-fusion-census-test.cjs
node src/town-fusion-coverage-test.cjs
```
