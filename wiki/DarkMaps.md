# Dark Hyrule Castle maps and transfers

[Palace of Winds](PalaceMaps.md) · [Elemental Sanctuary](SanctuaryMaps.md) · Importer (`proof/src/dark_rom.py`) · [Room data](../src/dark-rom-data.js)

Room IDs use the USA cartridge’s decimal area and room numbers. For example, `h136_28` is the basement entrance. Positions below are local pixels, with 16 pixels per world unit.

## Castle chart

| Floor | Area 136 rooms | Landmarks |
| --- | --- | --- |
| B2 | 56–58 | Stairs to the prison, King Daltus’s cell and the landing below the firebars |
| B1 | 28 and 45–55 | Sanctuary approach, passages under the throne and compass rooms, bombable walls, map room |
| 1F | 0 and 30–44 | Front entrance, four corner towers, throne room, compass and central loop |
| 2F | 7–26 and 29 | Blue warp, Big Key, tower fights, switch rooms and boss door |
| 3F | 1–6 | Four tower chests, Keatons and three Darknuts |

The USA dungeon layouts (`proof/assets/GBA-assets/tmc-master/src/common.c`) define 58 chart entries. Area 136 also contains room 27, a spare tower layout without a chart entry or a normal connection. Its layers remain available for comparison. The room enum continues through 63, but the castle map header table ends at 58.

| Area | Rooms | Purpose |
| --- | --- | --- |
| 137 | 0–7 | Zelda’s platform, courtyard outside the sanctuary and six exterior walks |
| 138 | 0–1 | Minish passages inside Vaati’s arms |
| 139 | 0 | Vaati’s Wrath |
| 140 | 0 | Vaati Transfigured |
| 141 | 0 | Bridge from the boss door to the Keaton hall |

Each of these 72 maps has two native layers. The importer follows the map DMA records and decodes each layer’s metatiles, tile types and collision bytes. The entrance (`proof/src/sprite_refs/dark-136-0.png`), prison (`proof/src/sprite_refs/dark-136-57.png`), courtyard (`proof/src/sprite_refs/dark-137-1.png`) and bridge (`proof/src/sprite_refs/dark-141-0.png`) images show the raw backgrounds for visual comparison. They omit actors and scripted tile changes. The browser room data contains no background PNGs.

## Routing and state

| Passage | Condition and placement |
| --- | --- |
| Sanctuary hall to courtyard | With the Four Sword, (200,508) leads to area 137 room 1 at (136,72). The south border of the courtyard enters area 136 room 28 at (136,24). |
| Castle garden to main entrance | With the Four Sword, the 28 × 12 trigger at (504,40) leads to area 136 room 0 at (408,496). The normal exit returns to (504,56). |
| Blue and red warps | Flag 72 connects (360,456) in room 0 to (136,104) in room 10. Flag 139 connects (456,456) in room 0 to (136,104) in room 20. Both pairs work in either direction. |
| Falls | Room 7 drops into 30 with identical coordinates. Room 29 drops into 44 with 208 pixels subtracted from y. Room 51 drops into 58 with 32 pixels subtracted from y. |
| Bell route | Room 20 leads across the bridge to room 5. The door behind Link closes in the Keaton hall. Room 6 leads to Zelda’s platform. |
| Vaati’s arms | Each south border has a default transition to area 139. The fight returns Link to the corresponding moving hand. |

Movement code (`proof/assets/GBA-assets/tmc-master/src/movement.c`) selects the alternate garden and sanctuary exit tables at file offsets `0x134fbc` and `0x13a76c`. The Four Sword garden actor list at `0xf09a0` contains a separate Minish manager. Its three triggers, the fountain entrances and the dojo are retained as reference records. Only the two castle story redirects are exercised by the finale route test.

The 51 two-way connections between adjacent room borders use the difference between the two native origins. The importer lists the traversable pairs explicitly so matching margins outside the castle walls never join rooms. The script-controlled areas and the unused room 27 are the only five maps outside the ordinary entrance graph.

The actor export keeps original list offsets and property numbers. This preserves the separate encounter lists, room initialization overrides (`proof/assets/GBA-assets/tmc-master/src/roomInit.c`), prison actors, changing roof cast, escape debris and ending cast. The northeast exterior stores two statue emitters before the next room header. The other three statue managers have four each. Existing sanctuary, castle, woods and mountain maps keep their original IDs. Their additional records are in `darkROM.adjunct`.

## Verification

Run the following checks from the workspace root.

```powershell
node src/dark-rom-test.cjs
node src/dark-route-test.cjs
```

The cartridge check (`proof/src/dark-rom-test.cjs`) independently identifies the supplied USA image using the repository’s SHA-1, decodes the grid data and checks 49,846 layer cells, 519 actors including 128 conditional entries, 147 actors on existing maps, 89 tile records, 58 exits, 102 directed border connections, three fall records, four warp pads, ten camera managers, two rails, 14 statue placements, 58 charts, 150 named flags and 481 USA text slots including empty entries.

The runtime check (`proof/src/dark-route-test.cjs`) uses the normal game scripts with prepared saves at each approach. Its 332 keyboard and tap cases cover the 160 directed exits and borders, the two Four Sword redirects and the four warp pads. It checks the closed return from room 5, native destination coordinates, active floor, saves and reloads. It also checks all 40 pit tile centres leading to lower rooms. The route fixtures provide completed gate flags and the required story state. Puzzle solutions, combat timing and complete cutscene playback need their own tests.
