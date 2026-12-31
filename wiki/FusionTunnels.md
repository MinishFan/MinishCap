# Minish passages from Kinstone fusions

[Optional routes](Optional.md) · [Fusion treasures](FusionRewards.md) · Compare the Woods crack and Lake Hylia tunnel with their USA backgrounds (`proof/src/fusion-tunnels.png`)

These entrances require Minish size. The coordinates below are local USA pixels. Complete the corresponding [Kinstone match](OptionalFusions.md) to expose a new opening. The existing eastern Lake Hylia entrance works independently.

| Match | Entrance | Arrival | Return |
| --- | --- | --- | --- |
| 18 | Lake Hylia (152, 520) | Minish Caves 53.8 at (72, 104) | Climb at (72, 56) to (152, 516). |
| Always present | Lake Hylia (440, 456) | Minish Caves 53.8 at (888, 104) | Climb at (888, 56) to (440, 452). |
| East shelf | Lake Hylia (488, 424) | [Librari’s house](Librari.md) 32.35 at (120, 120) | Leave through the south door to (488, 436). |
| 78 | Minish Woods (536, 968) | Minish Cracks 39.8 at (120, 56) | Climb the north ladder at (120, 40) to (536, 964). |

Bring the Flippers to cross the Lake Hylia tunnel. Two Pestos and two moving spiked rollers occupy the passage. Minish Link can use Roc’s Cape to jump the pits here. The eastern shelf leads to [Librari’s Heart Container](Librari.md) after the castle transforms. Taking the eastern route to the western exit before match 18 leaves the western entrance closed. Link can walk away from the landing.

The rollers start near the middle and travel toward opposite ends of the passage. Watch the silver teeth and brass bands. A warm flash warns of a reversal during the last tile of travel. Dive underwater or clear the roller with Roc’s Cape. Both rollers turn around the centre of their shafts, keeping their teeth aligned with the path.

In Minish Woods, approach the chest at (120, 72) from the south and open it for Kinstone piece 113. The chest stays open after reloading. The north ladder returns Link to the woods without a second reward.

## Verification

The USA exporter (`proof/src/fusion-tunnels.py`) keeps the normal Lake manager separate from the two managers loaded by `proof/assets/GBA-assets/tmc-master/src/roomInit.c`. All three use a radius of three pixels on each axis, excluding their north and west limits. The return positions are four pixels north of the opening centers.

The [Lake controller](../src/fusion-tunnels.js) uses the USA records at `0xDC108` and `0xDC118` and the local `spikedRollers.c` routine. Both type 6 rollers start facing east. The western one reverses on its first movement tick. Each travels 352 pixels at one pixel per tick. The `0xFD4E8` half-extents of 3 by 56 pixels and Minish Link’s two-pixel reach give a five-pixel horizontal contact limit. The Pestos use the [shared enemy controller](../src/road-enemies.js).

- `node proof/src/cavern-combat.cjs` checks both USA records, starts, endpoints, reversals, axle height and the five-pixel hit versus a six-pixel miss. The local comparison sheet is `proof/src/cavern-review-pass2.png`.
- `node proof/src/dojo-rooms-rom-test.cjs` independently reads the supplied USA image and checks three rooms, 1,650 layer cells, nine actors, one chest and eight transfers alongside the dojo records.
- `node proof/src/fusion-tunnels-test.cjs` uses prepared Easy ×5 saves. It checks size and fusion requirements, manager edges, entrance and exit landings, reloads, chest payment, swimming, both tunnel directions and the eastern route before fusion 18.
- `node proof/src/flippers-test.cjs` and `node proof/src/dojo-rooms-test.cjs` passed again after adding the Lake cave to the swimming areas.

These checks use the game’s input and save logic with rendering disabled. The fusion flags and equipment come from fixtures. See the [optional fusion checks](OptionalFusions.md) for the partner interactions.
