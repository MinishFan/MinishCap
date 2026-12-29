# Finding your way around Hyrule Town

The post office now has a coral roof and a sealed letter over the door. Look for an open book on pale stone to find either library entrance. The two school buildings share teal roofs and bells. The three entrances to the Happy Hearth Inn share plum roofs and miniature beds.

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

During the Picori Festival seven of the same signs are visible. A sign identifies the building even when a story event keeps its door closed. The Figurine House is separate from the [stairs to Carlov](TownDoorways.md).

## Walkthrough references

Puissance-Zelda’s [opening route](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) uses the library’s pale exterior as a landmark on the way to the beach. The [Ukuku Prairie trading route](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) sends the player from the village shop to the game shop and then towards a house with two doors. Zelda Dungeon’s [Key Cavern walkthrough](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) also directs the player back to the village shop for a shovel.

These routes informed the choice to distinguish repeated roofs and group entrances by purpose. The colors and symbols are design choices for Hyrule Town. The USA game supplies its existing [door and passage records](TownDoorways.md).

## Implementation and verification

[The exterior renderer](../src/architecture.js) reuses the carved board and flowers from the supplied LA shop model. It mounts shallow reliefs of existing item and furniture meshes above the eaves and angles side-facing signs toward the street. Roof tints preserve the stone patterns and leave the walls and flower meshes alone. The narrow school wing by the Minish lane retains its existing shape. No dialogue, actor positions, room transfers, collision data, quest conditions or saved state changed in this pass.

The sign checks (`proof/src/town-design-test.cjs`) found seven signs at the festival, fourteen in the later town and fifteen after the reunion. Restoring the earlier state returned the count to fourteen. Each sign aligned with its doorway, met its building’s bounding box, cleared 1.8 map units above the local base and stayed clear of the other sign boxes.

The test log (`proof/src/town-design-suite.log`) covers all 10 festival and 24 later façades, market counters, 90 street placements, 46,705 collision entries and 179 transfer records. Door checks include the dojo and Rem’s shop on entry, exit and reload. These are targeted scene and data tests. They do not measure frame rates or cover a full playthrough.

The comparison script (`proof/src/town-design-review.cjs`) renders both versions at the same camera angle and framing in headless Edge. Each pair shows version 31 on the left and version 32 on the right. To reproduce the views, extract the version 31 archive (`proof/release/The-Minish-Road-v31.zip`) and set `PICORI_RELEASE` to the directory containing its `index.html`.

*Café, Stockwell, bakery, Rem, Simon, Figurine House and Borlov before and after* (`proof/src/town-design-1.png`)

*Both library entries, post office, school, inn and Picori Festival before and after* (`proof/src/town-design-2.png`)
