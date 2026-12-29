# Palace of Winds maps and transfers

[Approach from Cloud Tops](PalaceApproach.md) · [Earlier room data](SkyMaps.md) · [Enemies](PalaceEnemies.md) · Map importer (`proof/src/palace_rom.py`) · [Map data](../src/palace-rom-data.js)

The entrance is **125 · Palace of Winds** in Inventory → Chapters. The dungeon starts in room `h112_49`. Room numbers on this page are decimal USA cartridge identifiers. Positions are local pixels, with 16 pixels per world unit.

| Floor | Area 112 rooms | Landmarks |
| --- | --- | --- |
| 1F | 12 and 44–50 | Entrance, switch bridges, moving platforms, Roc’s Cape, Darknut and compass hall |
| 2F | 33–43 | Grates, Spiny fight, wind currents, switches and spike bar |
| 3F | 22–32 | Clone ride, map, Minish crack and key switch |
| 4F | 15–21 | Fans, crumbling floor, cloud jumps and red warp |
| 5F | 0–11 and 13–14 | Big Key, Ball and Chain Soldiers, bombable walls and the whirlwind to Gyorg |

The chart follows the 51 entries of the five dungeon layouts in the supplied `proof/assets/GBA-assets/tmc-master/src/common.c`. Room 12 is on 1F despite its position in the room table. The apparent additional room 51 in the room ID enumeration has no map header of its own. Reading past room 50 reaches the next area’s pointer table.

## Layers and room state

The importer reads the two tile grids in each dungeon room, expands the tile types through the area lookup tables and resolves collision bytes from the USA cartridge. The game places objects from the entity and tile records. The address and room property distinguish conditional lists, including the three Roc’s Cape waves. Moving platforms and Bombarossas keep their rail directions, frame counts, speeds, rests and loop offsets. The 12 fans retain their timers, strength and flags.

The entrance (`proof/src/sprite_refs/palace-112-49.png`), Roc’s Cape room (`proof/src/sprite_refs/palace-112-44.png`) and Gyorg summit (`proof/src/sprite_refs/palace-112-0.png`) images show the raw backgrounds for visual comparison. They omit moving actors and changes made when the room loads. The PNGs are kept out of the playable map data.

The arena in area 113 has one regular upper map. The lower array in the shared room format is marked empty. During the encounter, [Gyorg’s special map data](../src/gyorg-data.js) supplies the four changing arrangements of the female’s body and collision masks. The first body reference (`proof/src/sprite_refs/palace-113-0-gyorg.png`) shows its 32 × 32 block of eight-pixel tiles. It begins at (384,400) in the arena.

## Transfers worth checking

| Passage | USA placement or condition |
| --- | --- |
| Tower roof to entrance | The whirlwind arrives at (616,88). The entry hop moves Link west onto the carpet. Falling back through the opening lands at (120,104) on the roof. |
| Entrance warp pads | The blue pad at (520,88) links to (120,136) in room 12. The red pad at (472,88) links to (648,72) in room 21. Their flags are 132 and 134. |
| Darknut bridge | After flag 126, the camera focuses on (120,72) for the bridge and blue warp reveal. The camera manager stores 30 and 120 frame delays and sets flag 132. |
| Minish passage | Rooms 26 and 32 meet at x = 88. Link must be small to take this passage. |
| Compass hall | Room 47’s ladder at (120,24) leads to (360,280) in room 50. The reverse ladder at (360,304) lands at (120,40). |
| Overlapping falls | In room 38, the centre opening selects layer 2 in room 50. The general fall record selects layer 1. Some falls through rooms 31 or 38 continue another floor. |
| Gyorg Pair and Wind Element | Whirlwind 4 takes Link to (512,768) in the arena. Victory returns him to (472,216) on the upper layer of room 0. The final warp at (440,264) leads to (120,120) on the roof. |

## Verification

Run the checks from the workspace root with the supplied USA ROM in `assets/GBA-assets`. Regenerate the map file and comparison PNGs with `python src/palace_rom.py` using Python with NumPy and Pillow.

| Command | Scope |
| --- | --- |
| `node src/palace-rom-test.cjs` (`proof/src/palace-rom-test.cjs`) | Independently decompresses and compares 52 rooms, 103 regular layers and 49,152 layer cells. Checks 566 entity records including 44 conditional records, 74 tile records, 32 exits, 70 directed scrolling connections, 19 falls, six cloud staircase links, five warp pads, one camera pan, 19 rail assignments, 12 fans, 51 chart entries, 135 local flag names and 20 USA messages. |
| `node src/palace-route-test.cjs` (`proof/src/palace-route-test.cjs`) | Passed 112 directed lanes across the 102 exits and scrolling connections. Each test walks through a passage, reloads at the destination and taps to return. Both directions check the landing, active layer and size. The 197 fall samples cover all 19 records, including cracked floors, the tower roof, two routes with consecutive drops and the occupied landings in rooms 31 and 50. |
| `node src/gyorg-rom.cjs --check` (`proof/src/gyorg-rom.cjs`) | Rechecks the four arena maps, attack tables, eight spawn waves and 72 bytes of the player’s Element script. |

The route audit starts near each opening with the required progression flags set. It checks transfers after the gates open. The puzzle and combat tests cover how those gates open. The graph check establishes connectivity and does not simulate traversal between entrances within each room.
