# Lon Lon Ranch character placement

[Wiki](README.md) · Earlier views (`proof/src/ranch-placement-before.png`) · Six corrected views (`proof/src/ranch-placement.png`) · [Goron Cave](GoronCave.md)

The ranch keeps its USA actor positions, collision cells, entrance coordinates and fusion requirements. The changes fit the scenery to the actors. Coordinates below are local pixels.

| Character | Position | Scenery |
| --- | --- | --- |
| Guard at the western road | 200,552 | A short grass tuft fits in the northeast corner of his tile. The full tuft returns when he leaves. |
| Two grazing cows | 440,504 and 488,616 | The tufts sit between the legs near one edge of their original tiles. Both retain their grass mask and cut index. |
| Malon | 318,640 | The Minish entrance stones fit into the blocked half of the ranch foundation, leaving room for Malon on the approach. The transfers stay at y = 632. |
| Ankle | 184,264 | The round stump in the USA ground layer uses the log end of the LA wooden post. Its top meets his feet. The previous boulder covered half of his body. |
| Goron outside the cave | 136,872 | The temporary obstruction reserves the worker’s position. The fence that crossed him is gone. The LA split stone sits at the fusion marker (136,856). Match 41 breaks the same stone and opens the passage at (136,852). |

## Verification

The geometry check (`proof/src/ranch-placement-verified.log`) examined 27 actor poses at nine distinct placements in five outdoor ranch states. None had a walkable centre or a scenery triangle through the central body. The check uses the actor’s visible height and excludes outer accessories and the foot plane. It samples restored states and does not check every frame of every movement.

* `node src/character-placement.cjs '^ranch$' --detail` repeats the geometry check.
* `node src/ranch-placement-test.cjs` checks the original grass cells (`proof/src/ranch-grass.log`) before and after cutting, actor positions and collision, the seal before and after match 41, and Ankle’s footing.
* `node src/ranch-placement-review.cjs` renders the same camera centres beside the corresponding static USA ground layers. The right side includes the live actors. The earlier views show the four placements found in the initial check. The new views also cover the cows.

The related checks (`proof/src/ranch-placement.log`) covered the early guards, Malon and Talon’s key, the Minish opening, the cows, Ankle’s fusion, Goron Cave, the fourth bottle, local borders and Pegasus Boots foliage. These checks load separate room and story states.
