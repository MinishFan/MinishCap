# Combat doors and respawns

[Wiki](README.md) · [Enemy persistence](EnemyPersistence.md) · Shrine, volcano and field comparisons (`proof/src/arena-retries.png`) · Fortress comparisons (`proof/src/fort-retries.png`)

## Resuming a fight

Reload the local game with the existing save. If you have been replaying an earlier chapter, choose **Inventory → Chapters → Resume furthest progress** to return to the latest checkpoint. A save caught in a closed door or cut off from the encounter is repaired as the room loads. There is no need to replay a chapter or delete the save. A reachable mid-fight position is kept. The next death uses the arena's retry point even if Link last saved next to the door.

The normal room entrance, scripted walk, active fight and cleared exit have different rules. The game places the live gates and solid objects before checking Link's feet. A walkable tile behind a closed gate can still be a trap. The checks account for the side of the door, the separate upper path in the Stalfos room, the active size and the current encounter flags. No USA room grid, base collision mask, NPC placement or dialogue changed.

## Room audit

The imported USA tables contain **19 fight managers in 17 rooms**. Wind Ruins room 5 and Fortress room 25 each have two lists. The audit also covers the scripted Moblin enclosure, Mazaal's outer arena and both head interiors, bringing the total to **21 rooms**. Some encounters guard rewards or one-way drops instead of closing a door. These are identified below. Key locks, switch doors and ordinary enemies without a combat barrier retain their existing rules.

Coordinates are local USA pixels measured from the top left. The listed points are used by the local game for recovery. They come from scripted positions, encounter regions or verified clear floor inside an entrance. They do not replace the room's transfer coordinates.

### Deepwood Shrine

| Room | Encounter | Retry and save behavior |
|---|---|---|
| `d0` | Madderpillar | Walk in from the east and stop at (220, 88) before the shutter closes. An old save one pixel inside the pillar at (207, 88) moves to (208, 88). If the Gust Jar chest appears under Link, he steps to (144, 136). |
| `d8` | Mulldozers | Retry at (136, 128) inside the south door. Clearing the fight opens the shutters. The Small Key keeps its own collection flag. |
| `dBoss` | Big Green Chuchu | Retry at (136, 175). Check neighboring positions along the same row if a heart jar occupies the landing. The opening scene stays complete after a retry. |

[Deepwood Shrine](Deepwood.md) uses the same four-pixel route grid as tap movement to distinguish the arena from disconnected doorway floor. The normal walk through a shutter still plays when entering from the adjoining room.

### Cave of Flames

| Room | Encounter | Retry and save behavior |
|---|---|---|
| `f1` | Spiny Chuchus | The upper approach stays accessible before the jump. After the west drop Link retries on the lower floor at (184, 120), inside the Cane fight. |
| `f7` | Helmasaurs | Retry at (184, 200), clear of the bomb passage. The fight controls the portal. |
| `f21` | Spiked Beetles | Retry at (120, 152) on the arena side of the bomb passage and sealed west exit. |
| `gleerok` | Gleerok | Use the drop destination (192, 248) on dry floor after lethal damage or lava. The introduction plays only once. An unfinished fight restarts with the boss at full health. |

In the [Cave of Flames](CaveOfFlames.md), an old Minish save below either one-way drop in `f1` or `gleerok` recovers at normal size so combat is possible. The other two rooms preserve size. The encounter and door recognize either saved form of the clear flag. A collected Fire Element also records Gleerok's defeat.

### Field, Castor Wilds and Wind Ruins

| Room | Encounter | Retry and save behavior |
|---|---|---|
| `castleNorth` | Vaati's two Moblins | Use the script's (504, 328) inside the ring of stones. Positions on the stones and on the field outside recover only during the ambush. |
| `darknut` | Castor Wilds Darknut | Retry at (136, 144) (`proof/src/darknut-retry.png`), taken from `PlayerAtDarknutFight`. Before the ambush and after victory the south passage works normally. |
| `bowCave` | Bow chamber | Keep the Minish arrival and ordinary fight position. A save covered by the new chest moves to (120, 88) without awarding the Bow or arrows again. |
| `ruins2` | Tektites | The rock blocks the northern route. A save in or beyond the rock recovers on the fighting side at (88, 56). |
| `ruins5` | Armos and beetles | Each gate checks its own clear flag. Use the same column one tile south of the rock, at x 344 or 360 and y 88 for Armos, or x 440 or 456 and y 40 for beetles. A returning solid statue also checks adjacent clear floor. |

[Wind Ruins combat](WindCombat.md) keeps the normal arrival positions and opened paths. The rock gates already block the route when Link arrives. Loading a valid position after clearing one gate cannot reseal it.

### Fortress of Winds

| Room | Encounter | Retry and save behavior |
|---|---|---|
| `fort0` | Compass Eyegores | Once the paired switches activate the fight, retry at (120, 136). |
| `fort16` | Darknut | Both east and south entrances lead to a retry at (136, 144). The blue warp becomes usable after victory. |
| `fort19` | Wallmasters | Retry at (136, 136) during the portal fight. A grab still returns Link to the central stairs in `fort33` at (120, 152). |
| `fort23` | Stalfos | Retry at (136, 136) on the lower floor. The separate upper walkway to the trap room stays independent. |
| `fort25` | Two Eyegore lists | Open stairs retain (136, 264). If an Eyegore revives over a save, move clear of its footprint. Both statues are checked. |
| `fort35` | Wizzrobes | Retry at (120, 128), north of the closed south door. |
| `fort22` | Mazaal | After the intro use (184, 148) from `PlayerAtMazaal`. Recover saves on the shut doors, jars and portals. Cleared stairs and the Ocarina warp stay usable. |
| `mazaal1` and `mazaal0` | Inside Mazaal | Use the Minish entrance (136, 248) if a pillar or undug soil obstructs the save, and on death. Keep the chosen pillar and the current 90, 60 or 30 HP phase. |

The [Fortress](FortressOfWinds.md) remembers when a save already overlaps a passage. Walk away and back to trigger it deliberately. This also applies to [Mazaal's mouth, head exit, roof stairs and return warp](Mazaal.md).

## Verification

Run the following from the local `proof/` directory with Node. The tests use the playable scripts and simulated inputs. They exercise lethal damage, restored saves, movement by keys and tap destinations, old blocked positions, valid positions and cleared encounters. The Castor Wilds test takes a lethal Darknut swing. Most other deaths use the game's damage handlers with one heart remaining. These checks complement the separate fight and route tests.

| Command | Coverage |
|---|---|
| `node src/arena-retry-test.cjs` | Check the imported manager inventory, Moblin ring, five gate rocks, Armos, Bow reward and ten death, reload and movement cycles. |
| `node src/wind-fusion-test.cjs` | Enter the Castor Wilds ambush, die, resume, die again, defeat the Darknut and leave. In Wind Ruins, recover a save in the closed alcove, defeat the Armos, walk to both chests and reload at each one. |
| `node src/shrine-retry-test.cjs` | Enter all three rooms from their neighbors, repeat death, restore trapped saves, reveal the chest and move jars onto the boss landing. |
| `node src/flame-retry-test.cjs` | All four encounters, ledge timing, eleven blocked saves, two size repairs, partial waves, cleared flags and lethal lava. |
| `node src/fort-retry-test.cjs` | Combat doors, both decks, statue overlap, grabs, Mazaal phases and transfers. Includes 18 deaths, 98 reloads and 148 movement checks. |

The browser comparisons show the static USA background on the left and the active Three.js room after death and reload on the right. Recreate them with the first sheet (`proof/src/test.html?arenaReview=1#road`) or the Fortress sheet (`proof/src/test.html?arenaReview=2#road`). The test page keeps its saves separate from the playable game.
