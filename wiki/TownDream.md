# Simon’s Simulations

Talk to Simon in the shop reached from the Hyrule Town door at (376, 592). He offers an explanation and a single attempt for 10 Rupees. You can decline without paying. If you have less than 10 Rupees, Simon turns you away. These conversations use USA message group 61, including the link from the explanation back to the fee question.

Arena comparison (`proof/src/town-dream-comparison.png`) · Wake-up comparison (`proof/src/town-dream-comparison-3.png`) · [Town games](TownGames.md) · [Kinstone rewards](TownFusions.md)

## Battle and rewards

All currently playable chapters precede `LV4_CLEAR`. Each visit draws one of two equally likely formations from the USA room manager.

| Formation | Enemies |
| --- | --- |
| 0 | Six Beetles, six Leevers and five Keatons |
| 1 | Four Keatons, four Spear Moblins and five Peahats |

Move toward buried Leevers to draw them out. Beetles turn toward Link every eight ticks and slow him when they latch on. Tap controls repeatedly to break free. Holding one button counts once. The normal three-second latch pauses in the air. When the Beetle jumps off, move away from its landing spot.

Defeat the entire formation and the camera returns to the middle of the room, where a chest appears. Open it to receive the prize and wake up in the shop.

The first clear awards a Piece of Heart. It refills Link’s health after any increase from completing a set of four. Later chests contain 20 Rupees (12 of 32 entries), Kinstone 117 (12 of 32) or Kinstone 116 (8 of 32). The choice of formation and repeat prize uses different bits of one random word. Defeated placements, the prize and the appearance of the chest survive a reload. As in other sealed encounters in this project, dying restarts the paid fight inside the arena. Clearing another simulation requires a new entry fee.

## Cartridge and rendering

- Simon stays at (176, 64) in area 35, room 4. The entrance transition at ROM offset `0x13AD60` places Link at (152, 136) in area 68, room 0. The return transition at `0x13AD74` puts him on the bed at (80, 72). The wake-up script hops east for 32 movement frames at 200/256 pixel per frame, landing on open floor at (105, 72).
- The arena is 304 × 240 pixels. Both 19 × 15 tile layers, tile types and collision grids come from the supplied USA cartridge. The chest uses tile `0x209`. No town doorway or walkable exit is added to the sealed arena.
- Run `src/town-dream.py` with the same Python environment as `src/town_rooms.py`. It regenerates `town-dream-data.js` and the comparison-only `town-dream-reference.png`. It imports all eight schedules, fifteen enemy lists, four difficulty tables, five prize pools and fifteen chest records. Later multi-wave schedules are data only. Their story flags and enemies are outside the current playable route.
- The project uses the supplied LA stone atlas, carved wall and pillar meshes, lamp and treasure chest, plus the existing LA and EOW combat rigs. The project’s fox and shrine beetle models stand in for Keaton and the clinging Beetle. Simon uses the existing festival storyteller. Attack animation timing, the standard scene fade and the project’s damage scale differ from the cartridge.

## Checks

`node src/town-dream-rom-test.cjs` independently checks 570 tile and collision entries, 199 actor records, both transitions, the manager schedules and the reward tables against the USA ROM.

`node src/town-dream-test.cjs` exercises both dialogue branches, insufficient funds, payment, both formations, Beetle attachment and release, the sealed-room retry, reloads during combat and with a closed chest, every available prize, healing and the return to Simon. Use `test.html?dream=0#road` for the side-by-side USA reference and room render. Values 1, 2 and 3 select the second encounter, chest and wake-up scene.
