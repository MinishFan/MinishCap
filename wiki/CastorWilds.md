# From the Elemental Sanctuary to Castor Wilds

[Play locally](../src/index.html) · [Next chapter](WindRuins.md) · [USA room data](WildMaps.md) · [Story scenes](Reunion.md) · [Pegasus Boots](Boots.md) · [Enemies](WildEnemies.md) · Matched outdoor views (`proof/src/wild-route.png`)

This route is included in the [current release](Release.md). At **47 · Two Links**, follow the [south switch instructions](Sanctuary.md#walkthrough) after Ezlo’s lesson. If you have already opened the south gate, load **48 · The infused blade** from Inventory → Chapters.

## Walkthrough

1. **Leave the Sanctuary.** Charge the sword on the right tile of the left pair. Step right to the left tile of the other pair, then walk both Links straight south onto the switches. Follow the [castle route](Sanctuary.md) back through the garden. Defeat the two Spear Moblins in North Hyrule Field to see [Ezlo’s story](Reunion.md).
2. **Find the swamp first.** Leave Hyrule Town by the west gate and go south through Trilby Highlands. In Western Wood, the scene cuts to the throne room. Back in the woods, follow the road south, loop around the trees and walk north along the west bank. Cross the west bridge and approach the mud. Visiting Castor Wilds changes what happens in Rem’s shop.
3. **Meet the shoemakers.** Return through the woods and highlands. In town look for the boot sign on the west side of the market. Enter from the right. After Rem falls asleep, shrink at the pot, climb the small ladder in front of his counter and talk to the Minish. Descend the workbench at the lower right, grow at the pot and leave by the east door.
4. **Open Lon Lon Ranch.** Take town’s east road. Throw a bomb at the cracked rocks. Shrink at the stump behind the house and enter the little hole on the left. Grow inside, break the northeast jar and collect the key. Shrink again to leave through the small hole. Grow at the stump and talk to Talon. Enter the left door, walk east through the stable and leave by its south door.
5. **Catch both currents.** Walk up through the pasture and around the eastern end of the long ridge. Follow the upper road west to the hole directly below the northern stump. Stand one tile south of it, aim north and fire the [Cane of Pacci](RanchCane.md). Step into the charged hole facing north. On the high ground go east, then walk south off the lip above the first whirlwind. Follow the next ledge east and step south into the second current to clear the pond.
6. **Buy the wake-up mushroom.** Follow the road east into Lake Hylia, then south into Minish Woods. Enter Syrup’s hut to the east. Take the mushroom on the right to her counter and pay **60 Rupees**. Return north into Lake Hylia and leave by the southernmost west path. Push the boulder west into the hole, then follow the path northwest back to town.
7. **Wake Rem.** Talk to him at normal size and wait for him to finish the shoes. Return to the swamp. Start on dry land near the northwest corner of the entrance bank, just below the shrubs. Hold **Shift** or gamepad **RB** while moving west. On touch screens hold **Dash** and tap the destination. Keep the dash going until Link reaches dry land. A failed crossing costs a heart and returns Link to the bank.

**Optional ranch cave.** Enter the cave north of the fence after going through the stable. Charge while standing on a lower blue panel, step sideways onto the adjacent one, then walk north. Both Links push the block toward the four sockets. The chest contains 50 Rupees. You can climb the north stairs and return the same way.

## New chapter saves

| Chapters | Save stages | What changes |
|---|---|---|
| 49 · Ezlo’s past | 75 | The ambush ends and Ezlo returns to Link. |
| 50 · Western Wood | 76 | The throne room scene changes the Hyrule Town roster. |
| 51 · The swamp | 77 | Visiting the marsh enables the shoe shop scene. |
| 52 · The sleeping shoemaker | 78 | The bench is accessible to Minish Link. |
| 53 · A wake-up mushroom | 79 | The shoemakers mark Syrup’s hut. |
| 54 · The ranch key | 80 | The key is in the inventory until given to Talon. |
| 55 · Across the ranch | 81 | The house and stable open. |
| 56 · Back to Rem | 82 | The mushroom has been paid for. |
| 57 · Pegasus Boots | 83 | Rem consumes the mushroom and awards the boots. |
| 58 · Across the swamp | 84 | The first successful crossing saves on dry ground. |

## Returning with the Mole Mitts and Flippers

Three optional routes are accessible on the [Flippers trip](Flippers.md).

* **Digging cave** — Stand at **(776,424)**, face north and use the Mole Mitts on the soft wall. Inside, dig north along x=792 to y=312. Dig west and approach the chest at **(744,280)** from below for **50 Mysterious Shells**. Dig east along the same row for the Kinstone half at **(872,280)**. A Like Like hides between the chests. If it swallows the shield, defeat that same enemy to get it back. Leave south at x=776.
* **North pond** — Enter at **(968,56)**. Go up the right side to the column of three movable blocks. Push the top and bottom blocks left, then push the middle one up. Walk west for the Piece of Heart and return through the south exit.
* **Minish waterway** — Enter at **(952,760)** while small. Swim up the western channel for a Kinstone at **(56,56)**. Swim back and take the winding path to the north exit. Four blue Mulldozers and two Scissors Beetles patrol the next room. In each row of three blocks, push the outer two up. Push the middle block right in the lower row and left in the upper row. Collect the Piece of Heart at **(120,52)** and head south through both rooms.

The USA importer (`proof/src/heart-rooms.py`) reads area 23 room 0, both digging transfers, the Like Like at **(824,280)** and both chest records. Castor soil and the Mt. Crenel tunnel have separate save flags. Compare the two dirt banks and chests (`proof/src/droplets-tunnels-comparison.png`) in the bottom row.

Run `proof/src/castor-dig-test.cjs` for both digging rewards, shield theft and recovery, saves, the pond entrance and the round trip through both waterway rooms. `proof/src/wind-side-test.cjs` checks both block puzzles, saved moves and the two heart pickups.

## Sources and checks

The local `proof/src/wind-scene-returns.cjs reunion` check compared visible scenery, Link and Ezlo, other actors and active enemies after Ezlo returned to Link’s head and after the throne scene returned control in Western Wood. Both scenes matched the same saves after reload. See [the Boots checks](Boots.md#verification) for the ranch and [Wind Ruins](WindRuins.md#verification) for the three statue fusions.

The [map audit](WildMaps.md) covers 12 new travel and quest rooms. The [workshop flashback](Reunion.md) has its own source records. The game uses USA tile and collision data, with state changes for furniture, locked doors, movable stones, chests and bomb damage. The six diagonal walkways in Castor Wilds use the upper collision layer. Saves preserve which path Link occupies. The 3D surfaces, steps, bridges and vegetation use the local LA assets. GBA backgrounds appear only in the comparison tools.

The charge threshold and speeds come from `src/item/itemPegasusBoots.c` in the supplied `tmc-master`. The two speeds are 3 and 2.5 pixels per frame at normal and Minish size. The browser maps the item to the existing run control. Room transitions reset charge. The green swamp uses tile type 62. The return shortcut uses the original movable-object manager’s destination, stored by record address.

| Run from the local `proof/` directory | Checks |
|---|---|
| `node src/reunion-test.cjs` | Castle exit, ambush, death, workshop, takeover and reloads |
| `node src/wild-rom-test.cjs` | USA map layers, entity data, tile changes and transfers |
| `node src/wild-town-test.cjs` | Town residents and dialogue before and after the takeover |
| `node src/boots-quest-test.cjs` | Script order, optional replies, key recovery, purchase branches and item replay |
| `node src/ranch-cane-test.cjs` | Both launch holes, expiry, tap, keyboard, landing and return |
| `node src/wild-route-test.cjs` | Continuous travel from the end of the encounter through both swamp visits, including the round trip for the boots |
| `node src/wild-layers-test.cjs` | The ranch cave puzzle, both staircase transfers, all six walkways in both directions and reloads above and below |
| `node src/wild-chests-test.cjs` | Rewards and opened states for the three overworld chests |
| `node src/controls-test.cjs` | A full crossing on simulated RB and D-pad, remapped keyboard and touch input |
| `node src/wild-enemy-test.cjs` | Enemy placement, behavior, defeat persistence and revival |

The travel tests pause enemy AI so that route failures can be reproduced. Combat is tested separately. The outdoor comparison (`proof/src/test.html?wildView=1#road`) and quest comparison (`proof/src/test.html?boots=1#road`) render matching views of the supplied backgrounds and local 3D game.

## Scope

The first successful crossing saves checkpoint 58. Continue with the [Bow, golden Kinstones, Wind Ruins and Fortress of Winds](WindRuins.md). The two quest whirlwinds use guided flights from the recorded currents. The southern Goron detour is not playable. The game adapts movement, camera work, effects and character rigs to 3D. [Boots](Boots.md) and [Wild Maps](WildMaps.md) identify substitute roles and original models. Matching the imported data and tested story beats does not establish frame-by-frame parity with the handheld game.
