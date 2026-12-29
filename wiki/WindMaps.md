# Castor Wilds to the Fortress of Winds

[Gameplay and saves](WindRuins.md) · [Golden Kinstones](WindFusion.md) · [Combat](WindCombat.md)

The route starts on the existing [Castor Wilds grid](WildMaps.md) and ends inside the outer entrance hall. The extraction uses the local USA cartridge image matching `assets/GBA-assets/tmc-master/tmc.sha1` and the matching map, actor and script tables. Its SHA-1 is `b4bd50e4131b027c334547b4524e2dbbd4227130`. The PNGs in the room records are comparison references. Play uses the metatiles, type lookups, collision bytes and 3D scenery.

## Room index

Area and room numbers below are decimal. Each room uses its own pixel origin. A cell spans 16 pixels and the packed room-property addresses use a 64-cell row stride.

| USA area | Room indices | Runtime names |
|---|---|---|
| 4 | 0 | Existing `wilds` plus extra actors, changes and transfers |
| 5 | 0–5 | `ruins0` to `ruins5` |
| 17 | 1 | `castorPath` |
| 24 | 0 | `fortress` |
| 39 | 6, 7 | `bowCave`, `ruinsCrack` |
| 39 | 9–13 | `castorCrackNorth`, `castorCrackWest`, `castorCrackMiddle`, `tektiteCrack`, `bowNext` |
| 42 | 0–4 | `castorSouth`, `castorNorth`, `ruinsCave`, `castorPassage`, `castorHeart` |
| 43 | 0, 1 | `darknut`, `darknutHall` |
| 44 | 0–7 | `armos0` to `armos7` |
| 53 | 1–3 | `castorMinish`, `castorMinish2`, `ruinsMinish` |

The 33 extracted rooms include optional rooms. Armos 6 has an interior record but no matching exterior actor on this route. The two optional cracks `bowNext` and `tektiteCrack` require fusions 0x5B and 0x41. The route does not include the unrelated dojo or the fortress dungeon beyond area 24 room 0.

## Transfers and collision

The exporter retains the direction, entrance mode, target layer, sound, source and destination of each transfer. A destination of 4095 uses room origins to preserve that axis. Seven pairs of contiguous rooms use opposite edges and the difference between the two USA origins.

| First room | Edge | Other room |
|---|---|---|
| ruins0 | East | ruins3 |
| ruins3 | North | ruins2 |
| ruins2 | North | ruins1 |
| ruins1 | East | ruins4 |
| ruins4 | South, both openings | ruins5 |
| darknutHall | North | darknut |
| castorMinish | North | castorMinish2 |

The three huge decorations in `castorPath` write 19 cells each. The list at 0x1233C0 matches `object/macroDecorations.c` function `sub_08097EB8`. It includes the rounded corners and partially blocked bottom edge. The original ground layer stays available when reloading. The Bow chest footprint uses the alignment-specific offsets selected by `chestSpawner.c`. Each exterior Armos uses its own room property, persistent index and the initial state mask 0x47D. In `enemy/armos.c`, the small entrance lies six pixels south of the live actor. Special tile 34 changes to 73 at entry. The return position follows the live actor by twelve pixels to the south.

The cave entrance at (424, 418) leads through the jars to the Darknut hall. The Bow cave loads five subtype 50 enemies from 0xDCB60. The northern, southern and Darknut chests award Golden Kinstone pieces 106, 107 and 108 respectively. The Darknut battle and reward have separate flags 57 and 58. The three statue fusions use events 6–8. The blocking rock covers four cells at (1, 58), (2, 58), (3, 58) and (3, 59).

## Dialogue and arrival cues

The Wilds encounter managers use Ezlo text group 11. Entry message 46 and the missing-Boots message 102 have separate flags. Four Eyegore regions share flag 28 for message 47. The pre-fortress Forest Minish uses the pre-`LV3_CLEAR` branch in `sub_080601D4`. Its resolved text is group 71 entry 38.

`sub_StateChange_Ruins_Entrance` records `LOST_00_ENTER` for the Kinstone progression table. Entering the outer fortress hall sets the map and enemy properties. Neither room initializer starts a dialogue. `script_EzloTalkFoW` requires `LV3_CLEAR` and belongs to a later visit. The Ocarina sequence occurs at the top after Mazaal.

## Side encounters

The northern cave's Business Scrub is at (88, 40). Reflect a seed with the shield. The first two offers at 0xCC954 use text group 41. Without the Bow the Scrub gives line 15. With the Bow, line 14 leads to a sale of 30 arrows for 30 Rupees, subject to the wallet and quiver checks. The four passage jars use their original object records. The one at (136, 72) contains five bombs.

Seven small chests award ordinary Kinstone pieces. The six cracks place them on layer two. In `castorMinish` the chest occupies layer one. Claim state uses each tile record's address. The unused chest record in `ruinsMinish` points to the Piece of Heart pedestal, which holds the actual ground item.

| Room | Flag | Piece |
|---|---|---|
| ruinsCrack | 18 | 112 |
| castorCrackNorth | 19 | 114 |
| castorCrackWest | 20 | 110 |
| castorCrackMiddle | 21 | 111 |
| tektiteCrack | 164 | 112 |
| bowNext | 165 | 110 |
| castorMinish | 133 | 111 |

In `castorMinish2`, push both outside blocks of each row north. Push the lower middle block right and the upper middle block left. In `castorHeart`, walk around the right side, slide the blocks at (10, 2) and (10, 4) left and push (10, 3) north to open the route to the pedestal. These are zero-based tile coordinates. A moved block becomes type 869 as in `object/blockPushed.c`. Each move survives a reload in the room. Leaving resets the puzzle and keeps the Piece of Heart claimed separately at (120, 52) and (120, 36) pixels respectively.

## Local verification

Run these commands from the workspace with the project's Python environment and Node.

```powershell
python src/wind_rom.py
node src/wind-rom-test.cjs
node src/wind-side-test.cjs
```

The ROM check independently expands the USA map loads and compares 33 rooms, 65 layers, 16,514 cells, 144 actors, 31 tile records, 55 transfers, 14 directed seams and 105 conditional cell writes. It also checks both merchant records and the Forest Minish text lookup. The gameplay test exercises the reflection, all sale outcomes, the fixed bomb drop, seven chests before and after reload, and nine moves across two block puzzles. It also checks both Piece of Heart flags. It starts inside each test room. It does not establish that later optional fusions or the swimming route are available at this stage.
