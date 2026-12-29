# Librari’s Heart Container

[Dark Hyrule Castle audit](DarkWalkthrough.md) · [Kinstone passages](FusionTunnels.md) · [Pieces of Heart](HeartPieces.md) · USA and 3D views (`proof/src/librari-heart-comparison.png`)

Librari gives a **full Heart Container** in his Lake Hylia home after the castle transforms. The earlier [completion run](Completion.md) had all 44 pieces and 100 matches but ended with 19 hearts. That save can still earn the twentieth by visiting him. No additional Piece of Heart or Kinstone match is awarded.

## Route

1. Complete Kinstone match 18 with the Forest Minish. Fly to Lake Hylia, shrink at the Wind Crest stump and drop into the hole on its left at (152, 520).
2. Cross Minish Cave 53/8 to the east. Swim with the Flippers and hold the equipped Roc’s Cape control to clear the gaps and moving rollers. The tested jumps ran east from (314, 88) to (432, 88) and from (480, 86) to (558, 86). A missed landing in a pit costs a quarter heart and returns Link to the takeoff point.
3. Climb the ladder at (888, 56). Walk northeast from the landing to the small house at (488, 424). Only Minish Link can enter.
4. Speak to Librari at (120, 72). The first conversation increases Link’s maximum by one before refilling his health. Leave by the south door and return through the hole at (440, 456). Climb the west ladder at (72, 56) to reach the stump.

The Easy arrow follows the western opening, eastern ladder, house, elder and return route. The house is empty before global progress 9. On later visits Librari cycles through four replies, restarting after leaving the room or reloading. The Heart Container stays collected.

## USA records

The extractor (`proof/src/fusion-tunnels.py`) reads area 32 room 35, its direct tile and collision data, both actors and the two doorway transitions. The house uses an ordinary 12×12 entrance. The two holes on the lake use separate special warp managers. Only the western opening depends on match 18.

The room initializer (`proof/assets/GBA-assets/tmc-master/src/roomInit.c`) loads actor record `0xdb238` after progress 8. LibrariLater (`proof/assets/GBA-assets/tmc-master/data/scripts/hyruleTown/script_LibrariLater.inc`) selects message `13:173` and item 98. Librari’s repeat routine (`proof/assets/GBA-assets/tmc-master/src/npc/librari.c`) selects messages `13:174` through `13:177`. The two flags written by the gift scene share one saved boolean, `dungeon.town.librariHeart`. A missing value on older saves leaves the gift available.

The house uses the same Minish elder model as the library encounter and existing 3D furnishings. The Cape uses the project’s existing movement and animation. The six side-by-side views (`proof/src/librari-heart-comparison.png`) show the island, both cave approaches, the ladder, the exterior and the house. The left panels are static background references and omit some actors, pickups and dynamic changes.

## Verification

The verification log (`proof/src/librari-heart.log`) also covers the Forest Minish tunnel, the town bell, Flippers, interior water, desktop and mobile Cape bindings and save import.

- `node src/librari-heart-test.cjs` loaded the earned 19-heart file (`proof/src/run-v20/medal.json`) in Easy mode at ×5. It used the Ocarina, stump, both ladders, two Cape jumps and the house, checked the gift and repeating dialogue, exported and loaded the save, returned to the stump and grew with 20 hearts, 44 pieces and 100 matches. The existing file was left intact.
- Separate fixtures checked an empty early house, full-size rejection, missing Cape, short and lethal falls, a midair save, Piece of Heart 39 on the northern island and the onward Cape jump to the digging cave.
- `node src/dojo-rooms-rom-test.cjs` independently checked the linked room data. `node src/librari-heart-review.cjs` produced the visual comparisons with staged positions.
