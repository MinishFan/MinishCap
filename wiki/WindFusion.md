# Golden Kinstones and the Wind Ruins

[Play locally](../src/index.html) · [Pegasus Boots](Boots.md) · [Quest logic](../src/wind-fusion.js) · USA room extraction (`proof/src/wind_rom.py`)

## Opening the southern passage

Find three golden Kinstones in Castor Wilds. Each fits one statue in the southwest. The pickup and fusion order is flexible. Stand below the matching statue at normal size and use **Interact**. **Cancel** leaves the piece in the bag.

| Cave | Chest in room pixels | USA piece | Statue in Castor Wilds | Fusion |
|---|---|---|---|---|
| North, right entrance | (264, 40) | 106 | Left at (64, 852) | 6 |
| South | (120, 40) | 107 | Middle at (112, 852) | 7 |
| Central cave through the Darknut hall | (136, 104) | 108 | Right at (160, 852) | 8 |

Each successful fusion takes one golden half from the [Kinstone Bag](TownFusions.md#kinstone-bag), shakes the statue and cracks the barrier at (40, 936). The third opens the south exit to the Wind Ruins. Opening the passage is a world event. Only the three statue matches count toward the 100 fusions. The chests stay open after reload and their spent pieces stay out of the bag.

## The guardian’s chest

When Link enters the chamber, a chest briefly appears at (136, 104). The script moves Link to (136, 144), hides the chest and starts the Darknut encounter. Ezlo’s warning uses USA message 39/1. The player regains control after the warning. Loading an active fight skips the introduction. [Death and trapped saves](WindCombat.md#playing-the-route) use the scripted approach inside the closed gate.

After the guardian falls, the chest returns. If Link is standing on its cell, step aside for it to appear. This prevents a finishing blow or a reload on that cell from trapping him. The chest awards the right statue’s golden piece with USA item message 5/92.

## Other rewards and clues

* The Forest Minish at (168, 72) in the Wind Ruins crack explains the switches inside the statues. Before the fortress is cleared, `sub_080601D4` selects USA message 71/38.
* The Pieces of Heart are at (120, 36) in the Castor cave, (120, 52) in the second Castor Minish cave and (328, 52) in the Wind Ruins Minish tunnel. Every pickup fully heals Link. The fourth piece adds capacity before refilling. The tunnel’s tile 786 contains the loose heart, so the unused chest record at the same position stays inactive.
* The Wind Ruins cave and fortress entrance each have a separate blue Kinstone chest. The two chests in the southern ruins give 50 Rupees and 50 Mysterious Shells.

## Implementation

The fusion exporter (`proof/src/wind-fusion.py`) checks the supplied USA cartridge against `tmc.sha1` and matches the shapes in `gKinstoneWorldEvents` at ROM offset `0xC9CBC`. It extracts the two halves and completed gold icon from the original OBJ graphics. Run it from the workspace with the project’s Python environment to regenerate [wind-fusion-data.js](../src/wind-fusion-data.js).

The statue scripts (`proof/assets/GBA-assets/tmc-master/data/scripts/castorWilds`) call `WaitForFusion` with no spoken dialogue. The browser presents the matching halves and the same Fuse and Cancel controls as the earlier town interaction. The statues use the supplied LA Face Shrine lock mesh with 1,484 triangles and its two lock states. The barrier uses LA cave rock and split rock meshes. The 3D presentation adapts the GBA sprites and effects.

The statue code (`proof/assets/GBA-assets/tmc-master/src/npc/castorWildsStatue.c`) supplies the 32-frame rise, 36-frame hold, and gravity-driven fall. The orchestrator targets (104, 896), then returns to Link. Each statue keeps four blocked cells. After the third impact, four temporary rock cells restore the original tile types and collision at (1, 58), (2, 58), (3, 58) and (3, 59).

The save tracks acquired piece IDs in `dungeon.wind.pieces`, completed fusion IDs in `dungeon.wind.fused`, and the southern exit in `dungeon.wind.opened`. The heart pickups use `dungeon.wind.heartPieces`. Chest flags remain keyed by their original ROM addresses in `dungeon.road.caveChests`.

## Verification

`node --run test` checks cancellation, then matches statues 7, 8 and 6 in that order. It verifies the bag count after each choice and checks that all three ordinary pieces remain and the exit stays walkable after reload.

With `PICORI_RELEASE` set to the absolute path of `src`, `node proof/src/wind-fusion-test.cjs` checks travel both ways through the three cave entrances, both stair transfers, seven chest rewards, the Darknut introduction and fight, reloads during and after the fight, cancellation, out-of-order fusions, restored exit cells, the Forest Minish reply and all three Pieces of Heart.
