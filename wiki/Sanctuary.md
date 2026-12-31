# The White Sword and the Elemental Sanctuary

[Local game](../src/index.html) · [Castle and sanctuary maps](SanctuaryMaps.md) · [Gamepad and keyboard](ControlsReference.md) · [Cave of Flames](CaveOfFlames.md) · [Progress](Progress.md)

After the Water Element, use the [second visit walkthrough](PalaceApproach.md#return-to-the-elemental-sanctuary) for the guarded garden, the hidden stairs and the three-Link sword.

After the Wind Element, follow [chapters 142–144](DarkHyruleCastle.md). On the way back from the stained glass, the south door closes for a new pair of switches. The earlier two-Link lesson stays complete. The return test (`proof/src/dark-story-test.cjs`) checks both directions across the four panels, the inner copies on the switches and the door after a reload.

## Walkthrough

1. After collecting the Fire Element and leaving Gleerok’s arena through the warp, walk south out of the mine. Listen to Ezlo. Shrink at the stone portal west of the entrance and enter Melari’s Mines through the small opening to the east.
2. Talk to Melari at the forge. The White Sword replaces Smith’s Sword in the bag and in Link’s hand. Exit west and grow at the stone. On the next visit Melari is in his room and both assistants have gone home.
3. [Follow the shortcut](SanctuaryMaps.md#descent-from-melaris-mines) south through the gap between the rocks. Descend the ladders, drop from the west ledge, climb down the green vine, then jump to the lower trail. Go east through Trilby Highlands to Hyrule Town.
4. Take the north road out of town. The guard checks for the Cane of Pacci. Follow the field crossing and garden to Hyrule Castle. In the entrance hall take the **western stairs** down to the cellar. The middle passage leads north to the courtyard. Approach the glowing doorway and follow the hall north.
5. Climb the stairs and interact with the central pedestal. The sword needs both the Earth and Fire Elements. After the inscription appears, hold **Space** on the keyboard or **Y** on the gamepad or touchscreen until the meter fills. Keep holding the button and walk across both glowing panels beneath the tablet.
6. After the first split, finish Ezlo’s explanation. The game saves **47 · Two Links** and returns control at the upper panels.
7. Go south to the two pairs of panels. Charge on the **right panel of the left pair** and walk right to the **left panel of the right pair**. The resulting Links are four tiles apart. Walk straight down together onto the two switches and leave through the south doorway. The reverse formation also works.

The first charge chime is for the Spin Attack. The full meter and second chime signal the split. If the double hits an obstacle or runs out of power, repeat the charge. Reading the tablet again gives the applicable USA hint. **Q** or **View** asks Ezlo for advice. The [binding editor](ControlsReference.md) changes the HUD prompts while leaving the script text intact.

## Clone previews

Keep the sword button held after the second chime. Each panel you select leaves a translucent Link at its centre. Walk away to see where he will stand. Stepping on the same panel again keeps that spot. On the final panel, Link takes that position and all the previews turn solid together. Only solid copies can operate switches, help push a block or strike an enemy.

Releasing early clears the previews and triggers the usual Spin Attack. Losing the charge, leaving the room or reloading also clears unfinished formations. This applies to the White Sword and Four Sword in both Normal and Easy modes.

Two Links (`proof/src/clone-panels.png`) · Four Links (`proof/src/clone-review-small.png`) · Render the two-Link comparison (`proof/src/test.html?cloneView=2#road`) · Render the four-Link comparison (`proof/src/test.html?cloneView=4#road`)

The left column shows the USA floor and panel positions. The right column shows the live game before and after the last panel. The USA clone script (`proof/assets/GBA-assets/tmc-master/src/object/playerClone.c`) blinks pending copies. The 3D version uses steady transparency so the selected positions stay visible.

## Keeping a formation together

Leave a clear path for **every** copy. When one runs into a wall, solid object, resident or living enemy on its floor, all the copies disappear immediately. A moving enemy can break the formation even when Link stands still. Link keeps his health if only a copy was hit. Charge again to retry.

A faded copy can wait on a panel safely. The game checks every spot when the last panel turns the copies solid, then checks each copy’s path in steps of at most one map pixel. This replaces the earlier half-second delay after contact. A dissolved copy cannot keep a switch pressed.

The local `proof/src/clone-contact-test.cjs` checks the Sanctuary wall at ×1, ×2 and ×5, occupied previews, thin obstacles, residents and the castle Blade Trap. Compare the west wall before and after contact in `proof/src/clone-contact-comparison.png`. The [castle puzzles](DarkPuzzles.md) include routes around the trap and crystals.

## Story and checkpoints

| Inventory chapter | Save stage ID | Saved point | Source or condition |
|---|---|---|---|
| 42 · Back to Melari | 68 | Outside the Cave of Flames | Ezlo’s `28/2` plays once after the Fire Element. |
| 43 · The White Sword | 69 | Melari’s forge | `script_Melari` uses `18/92`, `script_PlayerGetWhiteSword` gives `5/2`, then Melari gives `18/93`. Repeating the conversation gives `18/25`. |
| 44 · Return to Hyrule Castle | 70 | Entrance hall | The west stair opens after the second dungeon. The separate [castle branches](SanctuaryMaps.md) preserve the earlier prologue. |
| 45 · Elemental Sanctuary | 71 | Main chamber | Courtyard `19/45` and chamber `21/4` use the imported proximity tests. |
| 46 · Earth and Fire | 72 | Tablet | After the sword and both Elements meet, `5/3` precedes `21/1`. Trying to leave before splitting triggers `21/8`. |
| 47 · Two Links | 73 | First successful split | Ezlo’s `21/5` follows a 120-frame wait. Rechecking the inscription gives `21/6`. |
| 48 · The infused blade | 74 | Both switches pressed | The metal door opens. The sword, the two filled plinths and the tablet persist. |

Loading checkpoint 47 or 48 resumes play immediately. To repeat the lesson, start at **46 · Earth and Fire** and complete the first split again.

The ritual and double are implemented in [sanctuary.js](../src/sanctuary.js). The game reads USA strings from the supplied `tmc-master/translations/USA.json` through `proof/src/text.cjs`. Run `node src/text.cjs` to refresh these messages and the script commands. The advice sets follow `kinstone.c` from `LV2_CLEAR` through the acquisition of the Pegasus Boots. Each begins with three story hints and includes five shuffled general hints. Saves store story flags separately from temporary lights, held controls, the power meter and the double.

## Visual checks

[3D assets, materials and scenery](SanctuaryArt.md)

Melari and the descent (`proof/src/crenel-descent.png`) · Return to the castle (`proof/src/sanctuary-return.png`) · Castle rooms (`proof/src/sanctuary-castle.png`) · Ritual and panels (`proof/src/sanctuary-ritual.png`)

`proof/src/white_sword.py` imports the complete LA `ItemSwordLv2` with its original texture, 958 triangles and one material. Its grip follows the `itemA_L` socket during movement and attacks. The earlier sword remains available on earlier saves. The double has a separate skeleton, the fitted Ezlo cap and the same sampled animation as Link. The castle reuses the EOW models and native motions for the guards, Daltus, Potho, Zelda and the maid.

The ritual stages Link at (232, 292), inserts the blade at (232, 312), sends the two Elements from Link to (176, 248) and (288, 248), then moves the camera to the inscription and walks Link to (232, 168). The turn, movement targets, timed waits and text come from the supplied scripts. The two charge streams use half-second travel in place of sprite completion callbacks. Blade poses, glows, camera interpolation and jumping arcs adapt the scene to 3D.

## Verification and scope

| Command | Coverage |
|---|---|
| `node src/clone-preview-test.cjs` | Full charge, keyboard and touch, revisiting a panel, clearing previews, animated equipment, save reload, switch timing and two-, three- and four-Link formations. |
| `node src/sanctuary-art-test.cjs` | Terrain heights, bridge, six glowing panels, tablet, 12-tick door and prop budgets. |
| `node src/sanctuary-rom-test.cjs` | Independent ROM comparisons for 11 rooms, 22 layers, 24,804 collision cells and the imported records. |
| `node src/crenel-descent-test.cjs` | Three ledges, real enemies, one-way drops, climbing, keyboard and tap movement, landing saves. |
| `node src/sanctuary-test.cjs` | A single route from the warp destination through the forge, mountain, field, castle, ritual, tablet, first split and south gate. Checks message order, Ezlo hints, both weapons, chapter replay and the return to the entrance hall. Enemy AI is paused for this route test. |
| `node src/sanctuary-side-test.cjs` | Melari and two residents after the forge closes, both hall stair pairs, throne and guest rooms, all ten castle NPCs with pre- and post-infusion messages. |
| `node src/sanctuary-pad-test.cjs` | Simulated controller input for charging, the first split, movement immediately after the lesson, the time limit, wrong spacing and the correct two-switch formation. |
| `node src/controls-test.cjs` | Remapping, storage, buttons and analogue movement, switching devices, pause and disconnect. |

The tests compare imported data and playable outcomes. They do not establish frame-by-frame equivalence on original hardware. After opening the gate, follow the south road for [Vaati’s encounter](Reunion.md) and the [route to Castor Wilds](CastorWilds.md). Later infusions and the stained-glass reveal are outside this chapter. The map audit lists 17 exits to areas outside the imported route. See [release notes](Release.md) for the offline ZIP and public Site.

The local check `node proof/src/cutscene-cave.cjs ritual` pauses road combat for travel and compares the live room with a reload after Melari awards the White Sword, the first infusion, the clone lesson and the double switch. The cast, fixtures and visible model counts matched at each return to play.
