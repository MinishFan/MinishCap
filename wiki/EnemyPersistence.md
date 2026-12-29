# Enemy defeats and revival

Ordinary enemies stay defeated until Link loses his last heart. Crossing a room boundary, changing size, loading the game, resuming the furthest checkpoint or revisiting a chapter keeps those defeats. Losing a heart and then healing does too. After a lethal hit or lethal lava damage, ordinary enemies return on the next room load. The revived room loads immediately.

The [Fortress of Winds](FortressOfWinds.md) keeps roaming enemies separate from encounter flags. Wizzrobes, Wallmasters and Stalfos use the defeat record. Ordinary breakable skulls can replenish supplies on re-entry. A grab returns Link to the center stairs without reviving enemies. Mazaal's saved hand states, remaining health, death and Heart Container are tracked separately. See the combat test (`proof/src/fort-enemies-test.cjs`) and [boss checks](Mazaal.md).

## What survives a reload

The [combat door audit](ArenaRetries.md) lists the retry position and recovery rule for each encounter. A save behind a sealed door can be repaired on load without reviving ordinary enemies. A lethal hit still resets ordinary defeats.

| Encounter | State |
|---|---|
| Fields, mountain, castle approach and caves | Each defeated USA placement stays absent. Another enemy of the same kind can still attack. Defeated enemies cannot drop loot twice. |
| Keese caves | Bats use their own placement addresses. Fairies and treasure keep their existing pickup rules. |
| Deepwood Shrine | Sluggulas, Pestos, Mulldozers and Puffstools use the same rule, including ceiling and dust ambushes and enemies killed by Gust Jar projectiles. |
| Cave of Flames | Normal enemies and special actors share the same record. A Bob-omb counts as defeated on detonation, including a thrown or carried Bob-omb. Lighting its fuse or stunning it keeps it alive. |
| Minish Woods rescue | The combat checkpoint remembers whether the left or right Octorok has fallen. A reload after the last blow resumes Ezlo’s rescue. Losing the last heart during combat restores both attackers. Deliberately replaying the story before the ambush stages both scripted shots again. |

Partially completed enemy waves keep only their survivors until Link dies. A finished wave keeps its puzzle flag in the saved chapter. The Deepwood Small Key room and the Cave of Flames ambushes can reapply that flag when an earlier checkpoint has no surviving enemies. The Cane ambush still waits for Link to enter the western arena. If Link stands on a hidden reward chest when it appears, he steps clear of the chest before control returns. An old save inside that chest also moves to the walkable side.

Madderpillar, Big Green Chuchu and Gleerok retain the chapter’s existing victory flags. A death never removes a completed boss, collected Element, solved puzzle or opened passage from the player’s current progress. Replay uses that chapter’s own story and boss state. Rollobites plugged into holes remain part of the puzzle. A trap, a falling rock, a merchant changing attitude or an enemy temporarily pulled into the Gust Jar does not count as a defeat.

## Save format and verification

[game.js](../src/game.js) stores `archive.defeats` by room ID with the USA entity addresses defeated during this life. It writes the archive when the actor dies, independently of the checkpoint’s inventory and position. Only defeat records are cleared on death. The rescue pair uses `dungeon.rescueDefeats` and `dungeon.rescued` in the scripted checkpoint. **Start over** clears the game and archive together. Saves made before this feature have no history of ordinary kills. Tracking begins with the next defeat.

Run `node src/enemy-persistence-test.cjs` with the local game files. The test exercises the browser save and reload paths using an in-memory storage slot. It checks ordinary encounters, both caves’ enemy systems, hidden and delayed enemies, cleared gates, reward access, all lethal damage paths, interrupted rescue dialogue and a confirmed restart.

The before and after comparison (`proof/src/enemy-persistence.png`) shows South Hyrule Field and the Cane ambush with their USA map references. To reproduce it, open `src/test.html?enemyLife=1#road`. The comparison applies actual combat hits and reloads the pre-fight rooms. The USA panels are static background layers and omit actor sprites.
