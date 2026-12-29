# Hyrule Town shops and games

The paired views (`proof/src/shop-design.png`) show version 33 on the left and the local rooms on the right. Each pair uses the same camera, save state and player position. Borlov's game appears twice so both chest layouts can be compared.

## What changed

| USA room | Interior | Visual changes |
| --- | --- | --- |
| `h35_0` | Stockwell's shop | Oak boards, dark timber, teal cloth under both rows of stock, a piggy bank, an arrow case and a ledger on the return. The shopkeeper's hands still clear the shallow counter. |
| `h35_1` | Café | A darker wood floor, a serving cloth, apples, a bag and candlelight. The shelf can still move and the musicians' area stays clear. |
| `h35_3` | Bakery | Honey-coloured tiles and a gold-edged display cloth distinguish the goods from the ingredients beside the oven. |
| `h35_4` | Simon's chamber | Indigo walls, a tasseled canopy and blue crystal accents frame the bed. |
| `h68_0` | Simon's Simulation | Carved, worn and plain stones follow the room's bottom-layer pattern. Brass-handled lamps sit on the existing torch tiles. |
| `h35_5` | Figurine House | A pair of wooden birds and low candles frame the phonograph, with the east door left clear. |
| `h35_7` | Carlov's counter | A striped valance, miniature wood carving and potted cacti frame the display. |
| `h35_6`, `h35_8` | Borlov's lobby and chest game | Matching teal floors, wrapped parcels and lit sideboards. All chests share one bordered mat. The decorations give no hint about which chest holds the prize. |

## Walkthrough references and assets

[Puissance-Zelda's La Plaine, La quête des échanges](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) follows the player from buying equipment to targeting a particular prize in the crane game. The shop cloth separates selectable goods from props. The arcade's parcels stay off the play floor. [Zelda Dungeon's Key Cavern, section 3.1](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) also covers the return to Mabe Village for purchases. This pass used indexed excerpts for that section.

The fixture exporter (`proof/src/shop-design-export.py`) reads seven supplied meshes with their original UVs and textures from the Link's Awakening rooms `Shop_01A` and `CraneGame_01A`. It limits each prop to 2,000 triangles and three materials. The existing lantern (`proof/src/temple_rom.py`) combines a Link's Awakening lamp with a handle derived from Echoes of Wisdom brasswork. [Room lighting](../src/room-light.js) samples the floor beneath lamps and doorways. The shop and café keep the same board colour across each row while allowing light to vary across its tiles.

## Checks

- The layout comparison (`proof/src/shop-design-test.cjs`) compared all nine rooms with version 33, plus the moved café shelf, unlocked phonograph door and three-chest game. Both tile layers, entity and exit records, active ground codes, character positions and visibility matched. The test sampled 6,520 walking heights over 1,630 distinct tile locations. See the results (`proof/src/shop-design-validation.log`).
- Town and simulation checks (`proof/src/shop-design-checks.log`) covered vendors, counter approaches, furniture, transitions, reloads, figurines and both game systems. Simon's separate USA data check verified 570 tile and collision entries, both transitions, 199 actors, eight schedules and the prize tables.
- The Edge comparison (`proof/src/shop-design-review.cjs`) uses a version 33 archive and headless rendering. Set `PICORI_RELEASE` to an unpacked version 33 client if `release/staging` has changed. These checks use restored room states. They do not measure uninterrupted travel between rooms or touch input on a device.
