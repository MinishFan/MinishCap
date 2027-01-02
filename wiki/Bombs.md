# Bombs and side caves

The USA cartridge contains **37 distinct bombable wall records**. The post-shrine road has 14, the Cave of Flames has five and the Temple of Droplets has two. The other 16 are listed in the audit below. Walls on opposite sides of one passage can share a flag.

## Picking up and throwing bombs

Use **Bomb** to take out a lit bomb, or **Shift + B** on the keyboard or **RB + RT** on a gamepad to place one directly on the ground. Stand beside it and use **Interact** (**E** or **A**) to lift it. Walk to aim, then use **Interact** again to throw or choose **Place bomb** to put it down. You can tap the [action prompts](Controls.md#interaction-prompts) on a touchscreen.

The regular bomb’s fuse lasts **230 game ticks** (about 3.8 seconds at 1×). It keeps burning in your hands and in the air. Picking it up again costs no ammunition and gives you no extra time. If another object has the Interact prompt, use the Bomb button to lift the nearest reachable regular bomb.

[Remote Bombs](FuserRooms.md) use the same lift and throw controls. Once you release one, use Bomb to detonate it from anywhere in the room, even with an empty bag.

## What stays open

The local archive keeps a record of cleared routes for the whole playthrough. Entering another room, reloading the browser, replaying an earlier chapter or resuming the furthest checkpoint preserves the openings. The selected chapter still supplies Link’s inventory, health and story state. A new game clears the archive.

`archive.blasts` combines saved road records, the Trilby tunnel, the bomb switch bridge, loose stones destroyed by explosions, the five isolated split blocks and the Cave of Flames flags. The game applies these changes to the live grids before building scenery. An explosion also saves the opening immediately if Link is in a sequence. Older saves contribute the flags available in chapter starts, the furthest checkpoint and the last played checkpoint. The old version recorded no flags for the five isolated split blocks, so a previously cleared block with no saved record needs one more blast.

## Eastern Hills, Central Path

After receiving the Bomb Bag, walk to the cracked stones between the two shrubs on the north bank of the central path. Face north, place a bomb with **Shift+B** and move away. Walk into the opening. The cave contains two Keese and a chest with 20 Mysterious Shells. Leave at the south edge. The entrance stays open and the chest stays empty on a return visit.

### Dodging Keese

Watch the eyes. A Keese rises and turns its pale eyes amber just before a dive. Step sideways after it turns, face it with the shield raised or cut it down. A cave wall can block the dive. A distant Keese folds its wings and sleeps until Link comes back within seven tiles. The six above the Trilby chest beat their wings separately.

The [cave controller](../src/bomb-caves.js) handles 14 Keese across Central Path, Trilby Highlands and Mt. Crenel rooms 38.8 and 38.11. Each retains the supplied LA rig, wing, attack and death motions. The USA room records and `sub_0804A720` determine the home bounds. `keese.c` supplies the five flight offsets, weighted flight and rest times and 112-pixel wake distance. The 3D dive and retreat are specific to this client. Contact checks the four-pixel half-extents of `gHitbox_8` against Link on the same floor.

Local check `node proof/src/cavern-combat.cjs` compares the 14 records to the supplied cartridge and tests sidestepping, contact, sleep, waking and a partial reload. The matched views in `proof/src/cavern-review-pass2.png` include the two [Lake Hylia rollers](FusionTunnels.md).

## Route coverage

Coordinates below are **zero-based metatiles** of the manager in the source room. The game uses each original pixel trigger, including the offset entrances in Trilby Highlands. Room identifiers are decimal USA area and room numbers.

| Source | Wall tile | Destination |
| --- | --- | --- |
| South Hyrule Field | 17,10 | Fairy Fountain · 50.9 |
| Eastern Hills, Central Path | 10,9 | Keese and shell chest · 50.19 |
| Trilby Highlands | 8,34 | Keese and Kinstone chest · 50.7 |
| Trilby Highlands | 25,43 | Fairy Fountain · 50.8 |
| Trilby Passage | 24,5 | Bottle merchant · 50.20 |
| Mt. Crenel, climbing wall | 20,30 | Great Fairy · 41.2 |
| Mt. Crenel, Cave of Flames approach | 30,29 | Grip Ring merchant · 38.4 |
| Mt. Crenel, ridge | 10,4 | Fairy Fountain and Piece of Heart · 38.5 |
| Mt. Crenel, ridge | 52,5 | ChuChu pot puzzle and chest · 38.7 |
| Mt. Crenel, ridge | 3,16 | Water cave · 38.8 |
| Mt. Crenel’s Base | 41,2 | Blue Rupees and fairies · 38.9 |
| Mt. Crenel’s Base | 19,19 | Mushroom and Keese · 38.11 |
| Mt. Crenel’s Base | 45,24 | Ladder to the spring · 38.12 |
| Mt. Crenel’s Base | 59,22 | Hint Scrub · 38.15 |

A manager opens only after a blast on its level. The exterior openings apply six lower tiles and three upper arch records from the USA tileset. Ground and collision update before entering the cave. The local save uses the record address in `dungeon.road.broken`. Trilby Passage uses its existing lateral opening and `road.wall` flag.

The other bomb targets on this route include ten cracked rocks, three in Minish Woods, four in Eastern Hills North, two in Eastern Hills South and one on Mt. Crenel’s Base. The cuttable South Hyrule Field barriers use their own type-10 replacement flags. The sword still cannot break a split rock.

## Inside the mountain

The USA collision table assigns `ACT_TILE_46` to isolated cracked blocks as well as doorway tiles. Five split blocks in the playable mountain caves use tile 871. Their permanent record combines the room ID with the original cell index.

- In the Spiny Chu puzzle, enter from the upper stair. The cracked blocks are at 6,7 and 8,7. Blast the eastern block and push the marked blocks north in turn to cross to the west corridor.
- In the water cave, follow the shallow tiles and blast the three stones at 7,6, 4,9 and 10,9. The central island holds a Piece of Heart. The side chests give a Kinstone piece and 50 Rupees.
- The other mountain chests use the USA type-2 records in the Minish rock crack, bean cave, exit to the mines and ChuChu pot cave. The rock crack chest uses the upper layer. The Kinstone subtype is saved in `road.cavePieces`. Its award pose uses the existing LA-based Kinstone Bag model.
- The two mountain Pieces of Heart fully heal Link. Every fourth piece increases capacity before refilling. The next piece restarts the USA four-message sequence. The fountain at the base also contains three blue Rupees.
- The eight ground prizes in Melari’s Mines are buried in the original game. Four red Rupees and four Kinstones wait for a change to the tile underneath. Walking over them and dropping a bomb on unchanged ground give no prize.
- Grayblade’s two pressure plates must be held simultaneously. After the sword infusion, return with a clone to open the [dojo and Roll Attack lesson](DojoRooms.md).


## Cave of Flames

Five records open three passages. Each flag in `dungeon.flame.walls` affects both ends, including the unmarked side at the compass room. The dungeon uses local bank 6, independent of the exterior record addresses.

| USA flag | Bombable location | Other side |
| --- | --- | --- |
| 52 | Bob-omb wall · 80.22 · 7,2 | Compass room · 80.21 · south |
| 31 | West cart · 80.6 · 2,12 | Helmasaur room · 80.7 · 12,12 |
| 26 | West cart · 80.6 · 34,1 | Cart to Spiny Chus · 80.2 · 34,10 |

## Temple of Droplets

The [Lantern maze](TempleOfDroplets.md) has a layer 1 wall at (24,312) in room 43. Flag 96 connects it to the key chamber in 47. The north wall at (120,40) in room 48 uses layer 2 and flag 113. It opens the way to room 44. Both passages share their flag with the reverse opening. The item tests (`proof/src/temple-items-test.cjs`) check both sides after a blast and on an earlier equipment snapshot.

## Royal Valley and Veil Falls

| USA area and room | Bomb target in pixels | Opening |
| --- | --- | --- |
| 9.0 | (408,680) | Great Dragonfly Fairy spring in 41.0 |
| 51.1 | (232,88) | East to the secret room in 51.2 |
| 51.4 | (152,24) | North to the chest in 51.5 |

The [valley](RoyalValley.md) uses the USA wall record address and [Veil Falls](VeilFalls.md) uses flags 73 and 75. Both save the openings with the playthrough’s broken obstacles. The approach from North Hyrule Field uses the three cracked stones at (344,264), (888,168) and (904,168). The key blocks in the linked Royal Crypt route require keys. The two type-4 wall records in crypt room 6 belong to a disconnected layout.

## Scope of the audit

The audit (`proof/src/bomb_audit.py`) checks 576 named room records and independently checks 591 tile lists. Both scans found the same 37 distinct addresses for type-4 wall managers. The original audit grouped 16 records separately from the early areas. The list below includes later implementations, including both Veil Falls walls and the Royal Valley spring.

| Later area | Wall records |
| --- | ---: |
| Lon Lon Ranch and its cave | 2 |
| Royal Valley and Ruins | 2 |
| Veil Falls caves | 2 |
| Fortress of Winds | 1 |
| Royal Crypt | 2 |
| Palace of Winds | 3 |
| Dark Hyrule Castle | 4 |

The separate static scan covers 1,116 distinct map layers and tileset combinations, including sample layouts. It finds 17 type-375 rock cells, with three in North Hyrule Field and four at Lon Lon Ranch beyond the post-shrine road. It also reports raw tile candidates in unvisited rooms, such as Hyrule Town Underground. A raw tile alone does not establish a functional doorway. For example, Smith’s Workshop has a type-264 tile and no wall manager. The script prints unresolved out-of-bank indices in the Trilby digging cave and area 0x77 and 0x87 maps. Those cells are excluded from the static counts.

## Verification

Run the following from the workspace with the project’s existing Python environment and Node.js.

```powershell
python src/bomb_audit.py
python src/bomb_rom.py
node src/bomb-caves-test.cjs
node src/flame-rom-test.cjs
```

The regression (`proof/src/bomb-caves-test.cjs`) places a live bomb and walks Link into all 13 exterior openings, checks the lateral passage, validates saved changes and reverse exits, tests actual Keese hits, healing and rewards, and solves the mountain block and shallow-water approaches. It opens all three [Cave of Flames](FlamePuzzles.md) seams with bag bombs, then loads the other side of each seam with a blank dungeon checkpoint to verify the campaign archive restores both the opening and its collision. It also checks chapter replay, older checkpoints, save migration and a fresh archive.

The extractor (`proof/src/bomb_rom.py`) reads the supplied ROM, the local `tmc-master` room headers and the LA Keese and Fairy rigs, motions and purple Rupee. The browser uses the 3D meshes. The comparison sheets use static GBA background layers on the left, so opened walls and moving objects only appear on the right.

Central Path, shell chest and Trilby fountain (`proof/src/bomb-caves-0.png`) · Mt. Crenel’s Base and field caves (`proof/src/bomb-caves-1.png`) · Mountain puzzles and pickups (`proof/src/bomb-caves-2.png`)
