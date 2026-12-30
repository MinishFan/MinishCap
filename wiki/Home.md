# Link’s home

[Wiki](README.md) · Matched USA and 3D views (`proof/src/home-interiors.png`) · Before the fix (`proof/src/home-before.png`) · Open the comparison (`proof/src/test.html?homeView=1#road`)

## Getting downstairs

Walk north from the foot of the beds into the gap between the two posts. Both staircases are in the **north wall**, slightly left of centre. Tap the steps or walk into them. Release Up before deliberately heading back. The two wooden crates in the southeast corner of the bedroom and the pair in the northwest corner downstairs are storage.

Take the east passage from the hall to Master Smith. After the delivery, follow Zelda back through the west passage and use the south door to go outside. Revisiting the bedroom or the workshop keeps the current quest and does not repeat either scene.

## Returning after the credits

Select **Continue exploring** on THE END to save your progress and return beside Link’s bed at (93,72). He has full hearts and wears Ezlo again. Take the north stairs down, then go east for Master Smith or south to South Hyrule Field. From there you can [return to the castle and fight Vaati again](Ending.md#fight-vaati-again). To return from the field, walk north into the front door or tap it.

The [ending save](Ending.md#the-clear-save) keeps **161 · The End** active. The wake-up scene and sword delivery stay complete. Smith stands at (184,96) and uses USA message `50/6`. The chest keeps its saved state.

## Workshop chest

After Smith hands over the sword, walk up to the chest just left of the firewood. Face north and use **Open chest** (default **E** or controller **A**). On touch, tap the chest to walk into position, then tap it again or use **Interact**. Link gets **20 Rupees**. You can also return from the hall before going outside.

The USA room record (`proof/assets/GBA-assets/tmc-master/data/map/entity_headers.s`) at `080F2F84` places the chest at (88,40) on the upper layer. The special chest (`proof/assets/GBA-assets/tmc-master/src/object/specialChest.c`) checks Link on the lower layer. Facing north, his interaction point (`proof/assets/GBA-assets/tmc-master/src/playerUtils.c`) is 18 pixels ahead. Link can reach the chest at x = 82–93 and y = 52–63. Opening it sets the workshop’s bank 2 flag `0x16` in the save as `dungeon.smithChest`. Item `0x56` uses message `5:86`. Both tile collision masks stay intact.

The workshop test (`proof/src/home-chest-test.cjs`) starts a new game, checks the ROM record, exercises keyboard, taps and a simulated gamepad, then checks the award, reload, repeat visits and older saves. See the interaction prompt (`proof/src/home-chest-prompt.png`) and closed and open views (`proof/src/home-chest-comparison.png`). The left column shows the original static map in both rows. Run the comparison (`proof/src/test.html?homeView=chest#road`).

## Locations

The USA transition list (`proof/assets/GBA-assets/tmc-master/src/data/transitions.c`) uses area 34, HouseInteriors2. Each room measures 240 by 160 pixels. Positions below are local to the source and destination rooms.

| Path | Approach | Landing |
| --- | --- | --- |
| Bedroom 21 → hall 16 | North stairs (88,24) | (88,40) |
| Hall 16 → bedroom 21 | North stairs (88,24) | (88,40) |
| Hall 16 → workshop 17 | East edge at y = 88 | (8,88), then the first visit follows the delivery script |
| Workshop 17 → hall 16 | West edge at y = 88 | (218,88) |
| Hall 16 → South Hyrule Field | South door at x = 120 after the delivery | (656,412) |
| South Hyrule Field → hall 16 after the credits | Approach the door at (656,392) from the south at full size | (120,120) |

The two stair tiles have types 146 and 145. The game checks contact within six pixels of the centre on both axes. Both landings sit south of this area. Holding a direction across a room change cannot immediately reverse the transfer. Loading an older save on a crate, in a doorway or behind the closed front door restores Link to clear ground. The quest marker uses the correct destination for the restored room.

## Collision and artwork

[Movement](../src/terrain.js) combines the lower and upper ROM masks with the room object records (`proof/assets/GBA-assets/tmc-master/data/map/entity_headers.s`) and furniture widths (`proof/assets/GBA-assets/tmc-master/src/object/furniture.c`). The hall’s list starts at `080F2DCC` and the workshop’s at `080F2EE4`. Partial tiles remain open on the correct side. The [opening script](../src/chapter.js) keeps the original dialogue and the handoff separate from later visits.

[The interior builder](../src/interiors.js) places the actual LA stair panels over an opening in the floor. The walking grade meets the boards at the bottom of the north wall. The asset converter (`proof/src/interiors.py`) keeps the original UVs and textures of the Bear House woodpile, Schule Donavitch’s shelf and the Rapids Ride pail. The pail keeps its handle and pivots. The fishing rods are separate pieces and stay out of the house.

The collision test (`proof/src/home-collision-test.cjs`) reads the USA transitions and object widths, checks movement pixel by pixel and traverses the stairs and workshop seam with taps, keyboard, simulated D-pad and analog stick. It checks both door states, reloads, the delivery and the field landing. The furniture test (`proof/src/home-art-test.cjs`) measures 206 blocked quarter-tiles across the three rooms and casts 15 rays per flight to check that the floor does not hide the treads. The opening route (`proof/src/check.cjs`) also replays the handoff, field exit and festival.
