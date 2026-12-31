# Fortress of Winds maps and Ocarina travel

[Walkthrough](FortressOfWinds.md) · [Puzzles](FortPuzzles.md) · [Mazaal](Mazaal.md)

The [Wind Ruins route](WindMaps.md) already contains the entrance hall. The next 33 rooms are decoded by `src/fort_rom.py` from the supplied USA image and `assets/GBA-assets/tmc-master`. The hall keeps the same room ID, geometry and claim flag for its small chest. Additional north exits on the hall come from its USA exit list.

## Room index

Numbers are decimal room indices, including the gaps in area 88. Coordinates use local pixels unless identified as cells. Each cell covers 16 by 16 pixels.

| Area | Rooms | Runtime IDs and route |
|---|---|---|
| 24 | 0 | Existing `fortress` hall. From west to east, doors at x 120, 296, 472, 648 and 824 lead to rooms 35, 32, 33, 34 and 36 |
| 24 | 1–4 | `fortOuter1` and `fortOuter2` exterior paths, `fortOuter3` Mole Mitts, `fortOuter4` small key |
| 44 | 9, 10 | `armos9` and `armos10` within the two statues of `fort2` |
| 88 | 0–4 | `fort0` double Eyegore, `fort1` boss approach, `fort2` east lever, `fort3` pit platforms, `fort4` west lever |
| 88 | 16–21 | Darknut, eye bridge, split pit, Floormasters, clone buttons, rolling spikes and four shelters |
| 88 | 22–27 | Mazaal arena, Stalfos, Mole Mitts entrance, main second floor, Minish hole, Big Key |
| 88 | 28–29 | West and east stairs on the second floor |
| 88 | 32–36 | West, central and east ground-floor stairs, Wizzrobes, Piece of Heart |
| 89 | 0 | `fortTop` rooftop tablet and Ocarina |
| 90 | 0, 1 | `mazaal0` main interior and `mazaal1` first phase |

Area 88 indices 5 and 6 have room headers for map tracking but empty graphics load descriptors. The actual Mole Mitts and small-key scenes use area 24 rooms 3 and 4. The interior tileset points to `gAreaTileSet_CastorDarknut_0`. Both tile layers are preserved. The room PNGs serve as comparison references.

## Connections and conditional state

The 57 transfer records include three Minish openings and two Armos entries. Armos slots 8 and 9 refer to persistent statue indices 9 and 10. Their gates are six pixels south of the live actor. Both interiors return through the south edge. The entrance to the west lever from the boss approach uses explicit border records with a preserved horizontal coordinate.

The 17 scroll connections below use room origin differences in pixels. Each pair has a reciprocal record. The two openings from room 18 into 25 preserve the player's side of the dividing wall.

| Edge | Pairs in area 88 |
|---|---|
| East | 3–4, 16–17, 17–18, 18–19, 19–20, 23–24, 24–25, 25–26, 26–27, 34–36 |
| South | 22–1, 0–3, 16–21, 18–25, 20–27, 21–23, 24–28 |

`manager/holeManager.c` selects the following five drops from the USA table at 0x108764. The first pair of numbers identifies the source cell. The next pair gives the width and height in cells. Apply the signed displacement to the live pixel position. A zero width allows any qualifying pit in the room.

| Source | Region | Destination | Pixel change | Layer |
|---|---|---|---|---|
| fort2 | (29, 6), 5 × 2 | fort27 | (−336, 0) | 2 |
| fort2 | (9, 19), 3 × 3 | fort29 | (−32, −224) | 1 |
| fort4 | (8, 5), 3 × 3 | fort28 | (−16, 0) | 1 |
| fort28 | Any pit | fort32 | (−16, 0) | 1 |
| fort29 | Any pit | fort34 | (−32, 0) | 1 |

`fortROM.entities` holds the normal lists. `conditional` keeps the extra fights, the boss room objects, the post-Mitts manager and both stages of the rooftop bird separate. Ten rail paths retain all 56 direction, duration and speed entries from rooms 3, 4, 18, 20 and 21. The 0xFF directions are pauses. The 0xFE commands loop the path. The `changes` arrays identify pressure plates and their pressed forms, the type 789 clone tiles, type 114 holes, movable stones and the large chest footprints. Room 27 records its stone at the same coordinate on both layers.

## Keys and rewards

The upper east and west levers set flags 32 and 36. They show a key falling at (168, 328) and (152, 104) respectively. The actual pickups at (104, 104) in rooms 34 and 32 use separate claim flags 65 and 63. Room 20 drops a key at (184, 232) on flag 45, claimed with flag 46. The small-key outer room drops one at (184, 90) on flag 101, claimed with flag 100.

| Room | Reward | Position | Flag |
|---|---|---|---|
| fort0 | Compass | (128, 104) | 28 |
| fort25 | Dungeon Map | (136, 200) | 57 |
| fort27 | Big Key | (192, 72) | 58 |
| fortOuter3 | Mole Mitts | (96, 56) | 96 |
| fort35 | 80 Mysterious Shells | (120, 104) | 67 |
| fort36 | Piece of Heart | Ground item | 71 |

Small chests in the hall, outer passages, Mole Mitts room and east stair room keep their own tile flags and USA reward IDs. The bombable wall in room 24 uses tile entity type 4 at (136, 24) and flag 52.

## Rooftop and fast travel

The Mazaal clear flag is 49. The rooftop initializer sets `LV3_CLEAR` and updates global progress. Both tablet scripts start at (160, 88). `Npc4EWindRuinsTextBoard` requests `PlayerAtTextboard` on first inspection and loads the bird at (160, 176). If the Ocarina has dropped and is still unclaimed, the initializer loads the type 2 pickup at that position on re-entry. `Npc4EReceiveOcarina` waits for acquisition, plays Ezlo's line and uses the first NPC4E transition at 0x13AB6C to return to Wind Ruins room 4 at (408, 104).

[Equip the Ocarina on X](ControlsReference.md#equip-an-item-on-x) in Inventory or Settings. Resume play outdoors at full size and press **X** on the controller or touchscreen (**H** on the keyboard) to call Zeffa. Select a star or cycle through the options with directional controls. Answering No returns to the map. Cancel restores Link at the launch point.

Link can [walk and turn](Controls.md#walking-while-using-items) while playing the [Ocarina tune](Music.md#ocarina-of-wind). Indoors, he stays in the room. Outdoors, Zeffa picks him up where the tune ends. Canceling the map returns control at that spot. The call uses Link’s three native Ocarina clips and the orange bird’s movement clip. The map uses the original Hyrule atlas, destination order and landing records at 0x128024.

The first outdoor call unlocks Lake Hylia as in `object/bird.c`. A successful first landing triggers Ezlo group 11 entry 95 once. Other destinations depend on reading each Wind Crest. Veil Falls and Cloud Tops become available later on the [Palace of Winds approach](PalaceApproach.md).

| Destination | Room | Landing |
|---|---|---|
| Mt. Crenel | flameGate | (152, 248) |
| Veil Falls | h10_0 | (248, 248) |
| Cloud Tops | h8_0 | (488, 424) |
| Hyrule Town | returnTown | (632, 88) |
| Lake Hylia | lake | (168, 440) |
| Castor Wilds | wilds | (552, 920) |
| South Hyrule Field | field | (712, 296) |
| Minish Woods | woods | (296, 680) |

## Wind Crest clearings and teleport pads

The eight Wind Crests have rounded borders that blend into the surrounding ground. The golden spirals follow the slopes near Smith’s house and on Mt. Crenel. Smaller spirals at Mt. Crenel and Veil Falls leave the gravel and ledge visible.

The Wind Tribe portals and dungeon warp pads use a rounded copy of the LA warp rim. The centre plate, colour, animation and transfer point stay in place. Pools and pits keep their original mesh.

## Verification

The local comparison (`proof/src/crest-edge-compare.png`) shows each Wind Crest and both ends of the Wind Tribe shortcut. The before-and-after check (`proof/src/crest-edge-test.cjs`) compared 17,424 movement and height samples across the eight landings and both layers. All matched, including the landing positions after reload. Travel checks also covered the Wind Tribe shortcut, the Temple of Droplets entrance and the green exits after Big Octorok and the Gyorg Pair.

```powershell
python src/fort_rom.py
node src/fort-rom-test.cjs
node src/fort-fast-test.cjs
node src/fort-paths-test.cjs
```

The ROM check independently expands cartridge load descriptors, verifies the retail USA hash and compares 33 new maps, 66 layers, 21,796 collision cells, 376 actors including 23 conditional actors, 42 tile records, 57 transfers, 34 directed seams, five drops, ten paths and 62 cell records. It also checks all 26 packed floor charts against the layout order and original bytes, all eight travel slots and the scripted rooftop departure. The fast-travel test covers the Ocarina clips, pickup flight, map cancellation, first arrival dialogue, all six available destinations and reloads at each landing.

The path check drives movement in the game runtime by keyboard and tap. It starts beside each opening with the gates solved, earth cleared and incoming contact damage disabled. It covers 40 directional scroll lanes, 54 entrance and stair routes, and six falls through the five hole managers. Each arrival is tested at rest and after saving and reloading. The three remaining transfer records are the unused border fallbacks between room 26 and the outer key chamber and a second tiny trigger at y 208 behind its south wall. The live Minish openings at (120, 32) and (88, 168) are exercised both ways, including the arrival on the edge of the return sensor.

Two further walks begin with the relevant flags unset. The east stairs walk clears the Flying Skulls, pulls both levers and returns to the second-floor exterior. The key walk crosses the full-size upper corridor in room 26, shrinks, enters the outer key room, grows, presses the switch, digs east for the Small Key, shrinks again and returns through the tiny opening. Reloads at both ends check the key and size. The path suite does not play an entire dungeon from a single save.
