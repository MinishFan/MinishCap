# Version 36 chest audit from Lake Hylia to Dark Hyrule Castle

[Wiki](README.md) · [Version 35 run](Completion35Report.md) · [Veil Falls](VeilFalls.md) · [Cloud Tops](CloudTops.md)

The version 35 completed save had opened **46 of 61 playable chests** in the areas below. A postgame replay collected all 15 remaining rewards in Easy mode at ×5. It started at Link’s bed with the completed run and used movement, tools, the Ocarina and the usual interaction prompts. The extra chests yielded 800 Mysterious Shells, 150 Rupees and two red Kinstone halves.

## What the completed run missed

Coordinates are room-local USA pixels. A pair marks the chest center. Stand beside the lid to get the **Open chest** prompt.

| Area | Chest positions | Route and reward |
|---|---|---|
| [Royal Valley](RoyalValley.md) maze | (120,72) | Enter from the south. From the first sign, go west three times, then north three times for 200 shells. Leave through the north edge. |
| Royal Valley graveyard | (56,88), (424,88) | Return after fusions 92 and 93 for red halves 112 and 111, respectively. Finishing the fusions leaves these boxes unopened. |
| Gina’s tomb | (120,40) | Enter the eastern grave at (392,132) and walk north for 100 shells. |
| Veil Falls digging cave | (440,72), (264,520), (280,520) | Dig north from the bank at (232,648), then east for 50 shells. The other bank at (424,616) is accessible from the ranch side of the waterfall. Dig west to the two adjacent boxes for another 50 shells and 50 Rupees. |
| Above the Veil Falls crest | (152,56), (120,88) | Enter the cave at (280,66). Bomb the east wall for 50 shells. Return west, take the south ladder at (56,232), then enter the cave at (168,34) for 100 Rupees. |
| North wall and isolated ledge | (120,88), (200,360) | Enter at (216,450) and bomb the north wall. Break the jars in front of the first box for 50 shells. Follow the west stairs through the dark room and push the broad stone with three Links. Exit south onto the ledge for 100 shells. |
| Middle layer of Cloud Tops | (88,40), (152,40), (120,824), (536,680) | Each holds 50 shells. Dig north from (88,88) and (152,88). Ride the western currents south, then dig north from (120,872). Use the lower island and the current at (616,728) to reach the final box. |

With Remote Bombs, use the bomb control a second time to detonate the charge. The separate fusion 97 chest above the Veil Falls crest at (360,184) gives blue half 114. It belongs to the world fusion list and is counted there.

## Coverage

| Group | Open in version 35 | Open after the replay |
|---|---:|---:|
| [Temple of Droplets](TempleOfDroplets.md) | 13 | 13 |
| Royal Valley, maze and tomb | 0 | 4 |
| Veil Falls and caves | 0 | 7 |
| Cloud Tops and Wind Tribe tower | 11 | 15 |
| [Palace of Winds](PalaceOfWinds.md) | 14 | 14 |
| [Dark Hyrule Castle](DarkHyruleCastle.md) | 8 | 8 |
| **Total** | **46** | **61** |

The [Royal Crypt](RoyalCrypt.md) contains one unused chest record at `0xE6EEC` in area 104, room 5. The room has a zero origin, no incoming or outgoing exit, no seam and no hole transfer. Its flag 22 remains unset. The entrance initializer also replaces the background chest at tile (8,4) with floor. Neither represents a collectible on the six-room route.

## Kinstone fixes and verification

The [Palace chest handler](../src/palace-items.js) used to show a bag and append a half even when 99 matching halves were already held. It now shows the specific half awarded and respects the combined inventory limit. The [Royal Valley](../src/sky-valley.js) and [Wind Tribe tower](../src/sky-cloud.js) chest sequences also show the reward at the limit. The USA routine `AddKinstoneToBag` caps the quantity at 99.

Separate room tests started with 98 and 99 identical halves and opened all five Palace Kinstone chests, both Royal Valley fusion chests and all eight tower chests. All 30 cases checked the matching sprite, message, final quantity, solid chest and absence of another prompt after save import. These inventory tests used isolated fixtures and did not feed the completed save.

For local verification, point `PICORI_RELEASE` to the active `src/` directory. The private tools under `proof/src/` include `v36-late-ledger.cjs` for direct USA tile and fusion checks, `v36-late-cap.cjs` for the stack tests and the `v36-late-royal.js`, `v36-late-falls.js`, `v36-late-clones.js` and `v36-late-cloud.js` actions for the [tour runner](TourTesting.md). The ledger accepts a completed export path as its argument. The route and room tests run the game scripts with simulated inputs and a headless renderer.
