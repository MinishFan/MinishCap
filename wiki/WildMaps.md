# The road to Castor Wilds

[Outdoor boundaries, Minish lanes and bridge checks](WildBorders.md) · [Location music](Music.md)

For the remaining Castor Wilds rooms and the route to the Fortress of Winds see the [Wind Ruins room audit](WindMaps.md).

The USA exporter (`proof/src/wild_rom.py`) reads the supplied game and the local
`tmc-master` definitions under `assets/GBA-assets`. The ROM audit (`proof/src/wild-rom-test.cjs`)
matches the USA SHA-1 in `tmc.sha1` before reading the game directly. Rebuild
the data with `python src/wild_rom.py` using the same NumPy and Pillow
environment as the Crenel exporter. Run `node src/wild-rom-test.cjs` to check it.

## Rooms

Coordinates in the export are local pixels. Each handheld tile covers 16
pixels on each side. The two numbers in the area and room column are decimal
ROM table indices. Existing Town, Woods, Eastern Hills, Highlands and field
maps keep their existing IDs.

| Map | Runtime ID | Area and room | Pixels |
|---|---|---|---|
| Rem’s Shoe Shop | `shoeShop` | 35 / 2 | 240 × 160 |
| Rem’s workbench | `shoeBench` | 45 / 18 | 320 × 320 |
| Lon Lon Ranch | `ranch` | 3 / 5 | 720 × 960 |
| Ranch House | `ranchHouse` | 40 / 2 | 240 × 160 |
| Ranch House East | `ranchEast` | 40 / 3 | 240 × 160 |
| Ranch cave | `ranchCave` | 50 / 12 | 240 × 256 |
| Lake Hylia | `lake` | 11 / 0 | 768 × 960 |
| Syrup’s hut | `syrup` | 36 / 0 | 240 × 160 |
| Western Wood north | `westernWood` | 3 / 8 | 480 × 640 |
| Western Wood center | `woodCenter` | 3 / 9 | 480 × 160 |
| Western Wood south | `woodSouth` | 3 / 0 | 480 × 208 |
| Castor Wilds | `wilds` | 4 / 0 | 1008 × 960 |

Eleven rooms supply both metatile layers. Rem’s workbench uses its own
8-bit graphics mapping and a separate 400-byte collision grid. The exporter
keeps that mapping intact. For Castor Wilds it selects the USA stream when
two regional entries share a manifest path. PNGs serve as comparison
references. The 3D game reads the collision grids separately.

The audit compares 24,580 collision cells, 209 actor records, 19 tile
entities and 28 transfer records against the supplied ROM. It checks 18
directional seams against room origins and their reverse links. Conditional
lists include the Lost Key actors, shop, workbench, mushroom hint, witch,
Western Wood and the Wilds arrival with and without the Boots. These counts
cover the extracted route. They include conditional objects and managers,
so they do not represent a count of characters shown at once.

### Entrances

The shop’s type 30 furniture record is centred at (104, 72). The USA
`FurnitureInit` routine stamps special tile 34 on the six bottom cells in
columns 5–7 of rows 4–5. The upper map supplies the side shelves and rear
display. Only the Minish ladder lane is open through the front of the desk.
The adjacent pot’s east landing at (70, 43) remains accessible at Minish size.

The bench uses the two half-extents in `src/object/macroShoe.c`, 48 × 16
and 52 × 32 pixels. The initial shoe also writes special tiles 36, 38 and
37 at (16–18, 16). The sleep scene removes the initial shoe and opens row
5. The shoe at (160, 120) appears once Link has the Boots. See the
workbench comparisons (`proof/src/rem-counter.png`) for both layouts.

The desk manager at (116, 88) lands Minish Link at (280, 271) on the
workbench. The return destination is (116, 100). The exporter derives the
upper desk tile at (7, 5) and the stairs at (17, 17) through (17, 19) from
`src/object/furniture.c`. The first stair has action 63. The lower two are
special tile 23. The ranch cave’s north ladder uses that same special tile
at (3, 1) and (3, 2) for the approach from below in `src/object/ladderUp.c`.
Special entrances retain the original manager or object address and the
transition address, so the two can be checked independently.

The ranch’s delayed loader uses the same 16-byte record layout for its
four cows and four whirlwinds. The timer byte of the manager for property
14 is set, which selects `CreateObject` in
`src/manager/delayedEntityLoadManager.c`. The two northern currents are at
(392, 120) and (616, 392). The two in the south are at (408, 856) and
(264, 808). The grass north of the pasture has a continuous eastbound
walking lane. The Cane hole at (264, 168) is south of the stump terrace.
Lake Hylia’s western entrances share an exit record. The north crossing
at y = 440 and the south crossing at y = 744 lead to separate paths.

## Small chests

The three type 2 tile entities start on layer 1 with tile type 115.
`OpenSmallChest` sets the local flag, awards the item packed in the
record and changes the tile to 116. Both states retain collision 15.
The [implementation](../src/wild-chests.js) uses the existing LA chest
and lid animation. The road save tracks opened records by ROM address
to keep local flags in different banks separate.

| Room | Pixel center | USA local flag | Reward |
|---|---|---|---|
| Western Wood north | (232, 248) | 0x9D | 100 Mysterious Shells |
| Ranch cave | (136, 88) | 0x0F | 50 Rupees |
| Castor Wilds | (216, 440) | 0x23 | Kinstone Piece 0x71 |

In `src/roomInit.c`, the Castor Wilds check for fusion 0x5B loads
`gUnk_080D9CC8`. That list contains the special warp manager for
property 17. The chest has its own entry in
`TileEntities_CastorWilds_Main`. Its initial presence does not depend
on the fusion. The Kinstone Bag total includes road and Cave of Flames
pieces.

`node src/wild-chests-test.cjs` passed pickup and reload checks for
each chest, including its recorded reward, solid tile, open lid and
absence of a second interaction. The test starts on the square south
of each chest. It does not test the journey to that square.

## Town after the castle

`UpdateGlobalProgress` moves from 2 to 4 at `SOUGEN_08_TORITSUKI`. The
exporter reads both town rosters, the delayed NPC masks, map changes and
dialogue selectors. [Town logic](../src/wild-town.js) keeps the school group
on the earlier visit and spawns the seven spear guards at their recorded
coordinates after the change. Patrols stay within 16 pixels of home. Their
directions use the browser’s random number generator. Ghost and Postman
use the current progress entries. The town Minish appear to small Link.

Malon’s sale requires the ranch to be open. Buying Lon Lon Milk costs
100 Rupees and fills an empty bottle with two servings. [Equip the bottle on X](ControlsReference.md#equip-an-item-on-x)
and use it during play to restore up to five hearts per serving. Water and mineral water cannot
replace undrunk milk. The references are `script_MalonHyruleTown.inc` and
`src/playerItem/playerItemBottle.c`.

The guards use the existing EOW rigs. The town adds LA’s Ghost and uses
Marin for Malon. The supplied model set has no dedicated horse, cat or dog
rigs. Cats and dogs use reshaped versions of the weighted LA Fox mesh. The
milk wagon uses the existing ore cart and bottles. Epona has a new
chestnut horse mesh (`proof/assets/BlenderModels/TownHorse/TownHorse.blend`)
with 1,842 triangles, one material and independent head and tail motion.
The model source (`proof/assets/BlenderModels/TownHorse/horse.py`) builds the
Blender mesh and provides the skin and clips to
the town exporter (`proof/src/wild_town_art.py`). These are visual approximations.

The town test (`proof/src/wild-town-test.cjs`) passed both visit states, seven
guard spawns and conversations, patrol bounds, Ghost, Postman, Epona,
Malon’s sale and both servings. The earlier town and sanctuary tests also
passed. The checks cover the implemented story interactions. Optional
interiors and side quests outside this route remain separate work.

View the comparison (`proof/wiki/WildTown.png`) or open `src/test.html#wild-town` to
render it again. The left column shows the original static map without
the handheld actors. The right column shows the same locations in Three.js.
