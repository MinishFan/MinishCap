# Reading the upper walkways and the castle vaults

[Palace art](PalaceArt.md) · [Castle art](DarkArt.md) · [Palace room records](PalaceMaps.md) · [Castle room records](DarkMaps.md)

## What to look for

The Palace of Winds now has warm gold edges on exposed stone walkways. The upper stone is pale ivory, the wall faces have a violet shadow and the blue carpet has a fine gold border. The deeper blue backdrop helps separate the grates, moving platforms and Gyorg arena from the clouds. In the Lantern room, each existing flame lights the stones close to its stand. The Lantern still controls the radius around Link.

Dark Hyrule Castle uses a cooler turquoise edge. Wall bases fall into shadow, the gold hem picks out the green royal carpet and the green flames cast colour onto nearby stone. The violet and green crystal mounts remain distinct. The floor seals in the north hall and final arenas have a stronger difference between their centre and rim. The gate conditions and the timing of the final battles are unchanged.

## Walkthrough observations

* The switch, broken pillar and return route in [Puissance-Zelda’s Tour du Vautour](https://www.puissance-zelda.com/4-Links_Awakening/solution/120-La_Tour_du_Vautour) and the repeated visits in [Zelda Dungeon’s Eagle’s Tower, section 7.3](https://www.zeldadungeon.net/links-awakening-walkthrough/eagles-tower/) highlight the importance of recognising the same ledge from different levels. In the Palace the trim follows each exposed side independently. An upper crossing can pass over a lower lane without painting a line across it.
* [Le Temple du Masque](https://www.puissance-zelda.com/4-Links_Awakening/solution/118-Le_Temple_du_Masque) uses changes of height, dark rooms, braziers and a boss floor that opens up beneath the player. [Zelda Dungeon’s Face Shrine](https://www.zeldadungeon.net/links-awakening-walkthrough/face-shrine/) uses coloured switches and raised blocks to guide a return trip. In the castle the glow and carpet borders help identify a chamber while the movable blocks, switches, hatches and breakable floors retain their own appearances.

Puissance-Zelda’s dungeon sections and boss routes were available in full. This review used indexed excerpts for the two Zelda Dungeon chapters. The guides supplied design references only.

## Artwork and geometry

[Palace scenery](../src/palace-art.js) and [castle scenery](../src/dark-art.js) share a finish for the existing floor meshes. It uses the tile types on the matching USA plane to shade wall bases and identify exposed edges. Edge distances are vertex attributes on the original textured quads. The colour around each flame is baked into the vertex tints on room load, without a new light per tile. The sky and cloud layers, floor maps, friezes and cloth still come from the supplied Link’s Awakening assets.

Each standing lamp keeps its original base and wick. The brass loop behind it is the existing `Carry loop` mesh from `FlameLantern`, adapted in the Temple exporter (`proof/src/temple_rom.py`) from the supplied Echoes of Wisdom minister’s spectacle frame. Each fitting adds 158 triangles. The fixtures are batched with the original scenery. The decorative loops have no gameplay interaction.

## Verification

The geometry comparison (`proof/src/palace-castle-design-test.cjs`) restores each room in separate instances of version 32 and the working game. It compares terrain records, both active layers’ types, movement masks and floor tests, the active layer and walking height at four points per tile, the ground positions, UVs and indices, and existing instanced scenery transforms. The separate art and route checks (`proof/src/palace-castle-design-checks.log`) exercise original USA records, puzzle states, movement, room transitions and reloads.

| Area | Rooms | Map cells | Quarter-tile heights | Existing scenery instances | Brass loops |
| --- | ---: | ---: | ---: | ---: | ---: |
| Palace of Winds and Gyorg | 52 | 26,592 | 106,368 | 4,812 | 101 |
| Dark Hyrule Castle and final arenas | 72 | 24,923 | 99,692 | 7,008 | 72 |

All 124 geometry comparisons passed against version 32. The Palace route checks covered 102 exits and scrolling boundaries, 112 keyboard and tap lanes, and 197 samples across 19 falling routes. The castle checks covered 332 route samples and 40 fall tiles. The exterior flight checks also reached both upper landings in the two tower rooms and recovered from an early landing at the north rim.

Geometry log (`proof/src/palace-castle-design-geometry.log`) · Capture script (`proof/src/palace-castle-design-review.cjs`) · Edge log (`proof/src/palace-castle-design-review.log`)

The paired views use the same positions, map layer, camera angle and game ticks. The images cover fourteen restored scenes. They do not measure performance on physical devices or cover every possible save state.

To repeat the geometry or Edge comparison, extract the version 32 ZIP (`proof/release/The-Minish-Road-v32.zip`) into a separate folder. Set `PICORI_RELEASE` to the absolute path of the folder containing its `index.html`. Otherwise the scripts use the latest build in `release/staging`.

### Palace of Winds

*Seven paired Palace views, version 32 on the left and updated scenes on the right* (`proof/src/palace-castle-design-palace.png`)

### Dark Hyrule Castle

*Seven paired castle views, version 32 on the left and updated scenes on the right* (`proof/src/palace-castle-design-castle.png`)
