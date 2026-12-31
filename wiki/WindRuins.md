# Through Castor Wilds to the Fortress of Winds

[Play the local game](../src/index.html) · [Earlier chapters](CastorWilds.md) · [USA map audit](WindMaps.md) · [Bow and enemies](WindCombat.md) · [Golden Kinstones](WindFusion.md)

Start at **Inventory → Chapters → 58 · Across the swamp**. An existing save on the far bank works too. If starting at **47 · Two Links**, open the [south gate](Sanctuary.md#walkthrough) and follow the [route to Castor Wilds](CastorWilds.md). At **68 · Fortress of Winds**, head north into [the dungeon](FortressOfWinds.md) or walk south to return to the ruins.

## The Bow

1. From the first dry bank, climb the vine south of the central raised walks. Follow the walkways northwest. Use the Pegasus Boots on dry ground to cross the green swamp to the stump in the northwest. Cut shrubs with the sword as needed.
2. Shrink at the stump with **R**. Enter the small opening on the **south** edge of the little pool to the west. Walk up to the lily pad and use **Interact**. Link can also step onto the pad.
3. Hold the Gust Jar button, face **away** from your destination, then release. Face right to drift toward the west side of the channel. Face down and release repeatedly to travel north, keeping clear of the three rock formations. The pad lands automatically at the far bank. You can save while afloat.
4. Leave north. In the pocket of land above the pool, enter the northern crack. Defeat all five Mulldozers and open the chest. The **Bow** starts with 30 arrows. Leave through the north opening behind the entrance position. Return via the pool and grow at the stump.
5. At normal size, face an Eyegore from the south and use **V**, **L3** or the **Bow** button. Shoot its eye once, wait for the shaking to stop and hit the eye three more times. Arrows can drop after the Bow is acquired. The Business Scrub in the left northern cave sells refills after a reflected projectile.

## The three guardians

You can collect and match the pieces in different orders. These directions describe one route. [Piece IDs, matching shapes and scene triggers](WindFusion.md) come from the supplied cartridge and scripts.

- **Central island, right statue.** Cut through the shrubs below the island. Take the west stair inside the cave, go west along the underground passage and enter the north doorway. Approach the chest. Defeat the Darknut and collect the piece from the real chest. Return through both stairs.
- **Northern cliffs, left statue.** Cross the upper paths east. Approach the eastern Eyegore from below. Follow the path around to the north side and dash west to the right of the two caves. Cut the shrubs and open the chest.
- **Southern cave, middle statue.** Reach the elevated island with the western chest by the southwest bridge or the northern whirlwind. Step south at the double arrow below the chest. Dash southeast across the swamp. Push the boulder north into the socket to open the shortcut. Defeat the southern Eyegore, climb the vine and cross the raised walk to the east. Go around the grass to the southeast lip. Jump south into the second whirlwind and enter the cave below. On returning, cut the shrub to the west and push the boulder left.
- **Open the road.** Dash west across the long southern stretch of swamp. Stand below each of the three statues and choose **Interact → Fuse**. Each impact weakens the rock. After the third, walk south through the opening at the left of the clearing.

## Wind Ruins

1. Awaken the first Armos at normal size. Reach the southern stump. Shrink and walk into the sleeping statue from below. Strike the interior switch with the sword. **Blue I** is on and **red O** is off. Leave south, grow and defeat the awakened statue. Push the boulder left from the east side and continue east.
2. Climb north and clear the Tektites. The stone at the north ladder disappears. Climb again, take the steps and follow the east passage.
3. Shrink at the next stump and switch on the Armos guarding the courtyard. Grow again, clear the statue and head south. The second boulder opens a shorter route back.
4. Approach the next stump **from the right**. Shrink before walking west and switch **off** the westernmost Armos. If it has already run south and sealed the path, leave the courtyard north and come back. Growing and defeating the other three Armos opens the chest passage. Walk south past the western statue and follow the lower lane east. Cut the shrubs and defeat the enemies in the east lane to open the route north.
5. Climb the stairs between the sentries and enter the **Fortress of Winds**. Count from the left and enter the second or fourth doorway to find the [two falling keys](FortPuzzles.md).

## Returning for the six western Pieces of Heart

The western route (`proof/src/tour-west.js`) starts after the credits, with fusions **17** and **87** complete. Bring a blue Kinstone half for the cottage and arrows for the eastern Eyegore.

1. In Western Wood, shrink at the southern stump and visit the cottage for fusion **36**. Grow again and enter the hollow tree opened by **17**.
2. In Castor Wilds, shrink at the northwest stump and use the lily pad from **87**. Follow the dry bank south, then east to the small cave. In each row of three blocks, push the outer two up first, then slide the middle block sideways. Return by the same pad.
3. Grow and defeat the eastern Eyegore. Enter the northeast cave. Push the top and bottom blocks left and the middle block up to reach the piece.
4. Open the grave in the southwest of the swamp and take the piece in Swiftblade the First’s dojo.
5. In Wind Ruins, shrink at the first stump. Visit the crack to the north, open its chest and use the red half for fusion **23**. **Grow before crossing east.** Climb to the next stump, shrink and double back west, then south along the little path into the heart cave. Return to the upper stump to grow.
6. In the Fortress, follow the upper route to the shrinking portal. Take the small passage back through the tower, enter the side room to the east and grow inside. Collect the piece, push the block and leave through the entrance hall.

Grass cut on one side of the southern Wind Ruins crossing can still be standing on the other side. Minish Link now stops before crossing into that grass. Loading a save stranded in the strip moves him to open ground along the same row. The Easy ×5 check covered the blocked crossing, a previously stranded save and the upper path in both directions.

## Saves and fidelity

| Chapter | Internal stage | Saved progress |
|---|---|---|
| 59–65 | 85–91 | One milestone per Bow, golden piece or completed match. Each piece and statue has its own flag. |
| 66 · Wind Ruins | 92 | First passage through the opened barrier |
| 67 · The ancient path | 93 | Reached the next section of the ruins |
| 68 · Fortress of Winds | 94 | Inside the entrance hall |

The USA layer data, recorded positions, transfer addresses and message references come from the local ROM and `tmc-master`. The [map audit](WindMaps.md) covers 33 additional room records, including optional and unused records. The ruins entrance sets the arrival flag. No additional Ezlo line plays at the entrance hall before the dungeon is cleared. The [rooftop and return](FortMaps.md#rooftop-and-fast-travel) occur after Mazaal.

The game uses the supplied LA scenery, weapons and character rigs, the EOW Business Scrub and the imported Ezlo animation. [Combat adaptations](WindCombat.md) include a helmeted sword-and-shield rig for the Darknut. The handheld backgrounds appear only on the comparison pages. The 3D camera, timings, enemy motion, pad steering and guided flights are adaptations. Transfers use the reachable front edge of solid stairs and crack openings. The small entrances require Minish form.

## Verification

The three gate battles uncover five stone floor panels as the rocks break. The panel at the Tektite ladder and both pairs at the Armos and Spiny Beetle gates use the same positions and models as a restored save. The western cliff keeps its ivy as the last Castor statue opens the passage. The underlying movement masks still change at the original script steps.

The local `proof/src/wind-scene-returns.cjs` checks for `wind-combat` and `wind-fusion` compared visible scenery, actors and living enemies with a reload after the Bow chest appeared, the Bow award, the gates, the Darknut ambush and chest reveal, and each statue fusion. They exclude temporary drops and debris. The paired browser views are in `proof/src/wind-return-pass2.png`.

| Command | Coverage |
|---|---|
| `node src/wind-rom-test.cjs` | Independent comparison of both layers, exits, actor records and conditional tile changes |
| `node src/wind-route-test.cjs` | Shrinking, Gust Jar in both directions, saves while afloat, Bow pickup, growing again, firing on the return road and the 30-arrow limit |
| `node src/wind-crossings-test.cjs` | Boots, approaches to the three caves, west drop, both whirlwinds, two boulders and statue approach |
| `node src/wind-combat-test.cjs` | Bow, Eyegores, Darknut, seven Armos interiors and three gated fights |
| `node src/wind-fusion-test.cjs` | Cave transfers, reward dialogue, cancellation, out-of-order fusions, barrier and return |
| `node src/wind-side-test.cjs` | Scrub, jars, side chests and both push puzzles |
| `node src/wind-travel-test.cjs` | Continuous trip from the ruins entrance to the fortress and back, including 40 walks and 36 reloads |
| `node src/controls-test.cjs` | Existing bindings, Bow remap, gamepad and touch |

Travel checks isolate different mechanics. The crossing test clears cuttable plants and defeated Eyegores for the longer journeys. The ruins round trip suppresses incoming damage and uses the game's hit handlers to resolve fights. The separate archery check uses actual shot inputs with damage enabled. These tests do not establish frame-by-frame parity.

Castor Wilds comparisons (`proof/src/wind-wilds.png`) · Wind Ruins and fortress comparisons (`proof/src/wind-ruins.png`) · Combat comparisons (`proof/src/wind-combat.png`)

Render the paired rooms again in the browser with Castor Wilds (`proof/src/test.html?windView=1#road`) or Wind Ruins (`proof/src/test.html?windView=2#road`). These use a disposable test session.
