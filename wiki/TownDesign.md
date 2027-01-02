# Finding your way around Hyrule Town

The post office has a sealed letter over the door. Look for an open book on pale stone to find either library entrance. Bells identify the two school buildings, and miniature beds mark the three entrances to the Happy Hearth Inn. The post office, school and inn now use distinct EOW Hyrule house meshes.

## Bell above the north steps

Follow the steps under the bronze bell and the winged gold crest. During the Picori Festival, five colored lanterns flank the stairway. Each stone pier has a red bow and three gold stars. The path north opens after the raffle. The bell and arch remain when the festival decorations come down.

On a later visit, stand directly beneath the bell and **hold Jump with Roc’s Cape**. The bell swings from its hanger. Wait for the [Piece of Heart](OptionalTown.md) to land, then walk over it. A short hop won’t ring the bell.

## Street landmarks

| Destination | Sign above the entrance |
| --- | --- |
| Café | Red apple |
| Stockwell’s shop | Shield |
| Bakery | Basket of sweets, matching the bakery’s merchandise |
| Rem’s shoe shop | Winged boot after the reunion |
| Simon’s Simulation | Sleepy mushroom |
| Figurine House | Seashell |
| Borlov’s game | Treasure chest |

During the Picori Festival seven of the same signs are visible. A sign identifies the building even when a story event keeps its door closed. The Figurine House is separate from the [stairs to Carlov](TownInteriors.md#finding-a-way-in). After the festival, look for a second seashell sign low on the left root of the hollow tree in the southwest. A lantern marks the opposite side of the opening.

## Walkthrough references

Puissance-Zelda’s [opening route](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) uses the library’s pale exterior as a landmark on the way to the beach. The [Ukuku Prairie trading route](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) sends the player from the village shop to the game shop and then towards a house with two doors. Zelda Dungeon’s [Key Cavern walkthrough](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) also directs the player back to the village shop for a shovel.

These routes informed the choice to distinguish repeated roofs and group entrances by purpose. The colors and symbols are design choices for Hyrule Town. The USA game supplies its existing [door and passage records](TownDoorways.md).

## Implementation and verification

The [bell gate](../src/town-bell.js) is centered at (200, 320) during the festival and (504, 320) on return, in USA pixels. A single curved span joins two tapered stone piers. The crest combines the LA shield inlays and feather wings. The bronze finish is local to this bell, so the school signs and Dark Hyrule Castle keep their original materials. The festival uses the LA ribbon, star and glass lantern meshes.

The middle of the festival staircase previously used an object collision mask and showed a short fence across the steps. At column 12, rows 21–23, the USA player lookup maps stair type 135 and collision code 41 to the open mask for full-size Link. The Minish mask stays solid. The separate pre-raffle stop stays at Z 26.2. The map data, slope and bell reward coordinates are unchanged.

Local checks compared both layers of both layouts with the USA ROM (10,560 cells). At 47°, the browser comparison verified the same walking heights and 72 actor positions. The only movement changes were the three festival stair tiles. Keyboard paths passed in the center and on both edges, along with tap navigation, the pre-raffle stop and the one-time bell reward at Easy ×5. See [room regressions](../tests/room-regressions.test.cjs) and the local captures in `proof/src/bell-gate-review/`.

In version 32, [the exterior renderer](../src/architecture.js) reused the carved board and flowers from the supplied LA shop model. It mounts shallow reliefs of existing item and furniture meshes above the eaves and angles side-facing signs toward the street. Roof tints preserved the stone patterns and left the walls and flower meshes alone. The narrow school wing by the Minish lane retains its existing shape. No dialogue, actor positions, room transfers, collision data, quest conditions or saved state changed in this pass.

Use `proof/src/eow-town-test.cjs` to check the current building signs. The older `town-design-test.cjs` expects six tinted library roofs that were replaced by EOW houses. The current check found seven signs at the festival, fourteen in the later town and fifteen after the reunion. Restoring the earlier state returned the count to fourteen. Each sign aligned with its doorway, met its building’s bounding box, cleared 1.8 map units above the local base and stayed clear of the other sign boxes.

The test log (`proof/src/town-design-suite.log`) covers all 10 festival and 24 later façades, market counters, 90 street placements, 46,705 collision entries and 179 transfer records. Door checks include the dojo and Rem’s shop on entry, exit and reload. These are targeted scene and data tests. They do not measure frame rates or cover a full playthrough.

The comparison script (`proof/src/town-design-review.cjs`) renders both versions at the same camera angle and framing in headless Edge. Each pair shows version 31 on the left and version 32 on the right. To reproduce the views, extract the version 31 archive (`proof/release/The-Minish-Road-v31.zip`) and set `PICORI_RELEASE` to the directory containing its `index.html`.

## Native Hyrule town facades in the working game

The post office now uses EOW `BdHyruleHouse05`, the two school buildings use `BdHyruleHouse00`, and the three Happy Hearth Inn fronts use `BdHyruleHouse01`. Their BFRES meshes and textures are under `proof/assets/EOW-Assets/region_common/map/`; `proof/src/eow-town-buildings.py` exports only those three models to `src/eow-town-buildings-data.js`. The letter, bell and bed signs still identify the USA entrances. The corner school wing is shortened in local mesh space to keep the Minish lane open. The street positions, door transfers, collision tiles and roof walking levels are unchanged.

The same-view comparison (`proof/src/eow-town-facades-2.png`) places the previous LA facades on the left and the new EOW facades on the right. `proof/src/eow-town-test.cjs` checked all seven festival signs and all fourteen later-town signs, including the reunion boot sign, in the playable `src/` client. The Minish passage between the school buildings is now visible from the street. These checks cover facade placement and signs; they do not represent a full route replay.

*Café, Stockwell, bakery, Rem, Simon, Figurine House and Borlov before and after* (`proof/src/town-design-1.png`)

*Both library entries, post office, school, inn and Picori Festival before and after* (`proof/src/town-design-2.png`)

## School entrances and Minish alley

The northeast classroom opens onto the street at (808,104). At Minish size, look for the narrow lane just west of the classroom. Walk north between the low stone wall and the school to reach the path behind the building. The two [classroom cracks](TownDoorways.md) at (760,112) and (836,112) still lead inside.

The [exterior renderer](../src/architecture.js) raises the low arches over both school entrances and the Happy Hearth Inn’s lobby and west wing. The doorsteps, roofs, signs and USA transfer coordinates stay in place. The [street borders](../src/borders.js) leave the eastern eight pixels of each type 454 alley tile visible beside the school and library. The original size-dependent masks still stop full-size Link.

The local comparison is in `proof/src/town-school-compare.png`. With the playable client, `proof/src/town-school-clearance.cjs` measured 1.71 tiles of clearance across the northeast door and at least 1.60 at each of the four entrances. The town facade test passed 91,933 wall samples in each of the two regular-town runs. Keyboard and tap checks in `proof/src/town-school-transfers.cjs` and `proof/src/town-school-neighbors.cjs` covered both school doors, both classroom cracks, both inn entrances, the path behind the school, and saving and reloading in the alley.
