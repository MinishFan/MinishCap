# USA maps from the Water Element to the Palace of Winds

[Temple of Droplets](TempleOfDroplets.md) · [Elemental Sanctuary](Sanctuary.md) · [Scenery and actors](SkyArt.md) · Importer (`proof/src/sky_rom.py`) · Cartridge test (`proof/src/sky-rom-test.cjs`)

The [local data file](../src/sky-rom-data.js) covers 41 new room records. Room identifiers use decimal USA area and room numbers. For example, `h104_8` is the entrance to the Royal Crypt. Coordinates are local pixels, with 16 pixels per world unit. Existing North Hyrule Field, Trilby Highlands, Lon Lon Ranch, Castle Garden and castle rooms keep their previous grids.

| Area | Rooms | What the export includes |
| --- | --- | --- |
| 67 | 0–1 | Castle cellar passages under the garden, with the switch and shutter |
| 50 | 1, 21 | North Hyrule Field cave and Heart Piece hallway |
| 9 | 0–1 | Royal Valley, Forest Maze, both direction tables, sign records and optional maze chest |
| 34, 41, 52 | 18, 0, 0–1 respectively | Dampé’s house, the Great Fairy and the two graves |
| 104 | 0–8 | Royal Crypt, including unused layouts 3, 5 and 6, blade and platform paths and King Gustaf’s scripts |
| 10, 22, 26 | 0 in each area | Veil Falls, digging cave and upper falls |
| 51 | 0–9 | Veil Falls caves, with both bomb-wall seams |
| 8 | 0–2 | Cloud Tops, including the two delayed object groups, delayed NPCs, fall regions and whirlwind cutscene actors |
| 48, 49 | 0–3, 0 respectively | Wind Tribe Tower and roof |
| 112 | 49 | Palace of Winds entrance room and its return fall |

## What comes from the cartridge

The importer selects the workspace cartridge matching `assets/GBA-assets/tmc-master/tmc.sha1`. It reads the USA room headers, DMA load lists, bottom and top metatile grids, tile types and collision bytes. The browser uses those grids with the shared player masks. The reference backgrounds in `src/sprite_refs/sky-*.png` are separate from gameplay.

The room lists retain each actor’s source address, original layer, movement or dialogue parameters, script pointer and room property. Conditional groups remain distinguishable from ordinary spawns. The export includes all nonempty entries in selected USA message banks so script branches can address them by their original IDs. The 881 entries include messages outside the playable route. A message being present in the data does not establish that its branch has been played.

Standard transfer rectangles and border masks come from `gExitLists`. The two lower cloud screens have no standard exit table. They use HoleManager regions and whirlwind actors. Six adjoining pairs use scrolling with offsets calculated from the original map origins. Separate records cover the four Veil Falls digging directions, the three giant currents, the Wind Tribe teleporter pair and Gustaf’s return to Royal Valley at (240,188). The five cloud fusions and the Source of the Flow use the USA world-event shapes and matching item halves. Cloud shapes two and five match, as do three and four.

## The second visit to Castle Garden

After acquiring the Water Element, approach the castle from North Hyrule Field. The main gate and the west entrance beside the castle are guarded. Follow the hedge paths from the southwest, using the corners for cover. Cut the centre shrub of the nine at (104,104) and use the hidden ladder at (104,116). Follow the tunnel north and east. Step on the switch at (168,72) and enter the cellar to the east. Go east and then north to the courtyard door at (280,456). On the return trip, leave the cellar by its west passage and use the same ladder.

The [garden importer output](../src/sky-garden-data.js) retains the three stationary sentries, four patrol records, the patrol command lists, sight offsets, projectile collision table, message IDs and the three cellar shutters. The [runtime](../src/sky-garden.js) uses the EOW guard skeleton and native movement clips. It runs patrol and sight updates at 60 ticks per second. A guard who sees Link turns and waits 30 frames before the two-part expulsion scene. The USA return point (296,432) lies on the first blocked pixel of the hedge. After the arrival line, Link takes a one-pixel step north onto the path. Patrols restart when the room loads. The ladder and switch remain open on reload. Returning from a sanctuary checkpoint that lacks the new passage flags restores the route out.

See the garden and underground comparison (`proof/src/sky-art-comparison-3.png`). The USA background on the left omits running actors and tile changes such as the opened ladder. The right view uses the 47° camera.

## Verification and scope

Run these checks from the workspace root.

| Command | Verified locally |
| --- | --- |
| `node src/sky-rom-test.cjs` | Independent cartridge decoding for 41 rooms, 82 layers and 56,940 layer cells. Compares 456 entity records, including 32 NPC records and 51 named script references, 50 tile records, 78 standard exits, 12 directed seams, 19 fall records, four digging links, special warps, movement tables, fusion shapes and 881 USA messages. Checks the garden records separately. |
| `node src/sky-garden-test.cjs` | Earlier castle visit, guard roster and motion, capture and dialogue, tap traversal through the hedge maze with a pause in cover, cutting the shrub, both ladder directions, three Ropes plus one Rope, switch and shutter state across reload, blocked cellar stairs, courtyard return and keyboard and tap routes. The traversal fixes the initial random sight phases for reproducibility. |

Data checks cover exported records. Runtime sight checks approximate handheld projectile collisions with the browser player hitbox. The optional Great Spin reaction, garden fountains, garden Minish routes, the eastern garden dojo and Veil Falls’ optional Splitblade passage are outside this route. The three unused crypt layouts have no invented connections. The approach export includes the entrance. The [Palace export](PalaceMaps.md) supplies the dungeon and arena, with the entrance shared between the two exports.
