# From Trilby Passage to Melari’s Mines

[Mt. Crenel](MountCrenel.md) · [Ascent](Ascent.md) · [Bomb openings](Bombs.md) · Eight matching views (`proof/src/mountain-cave-design-comparison.png`)

In Trilby Passage, look for the warm patch between the two flames on the east wall. The fractured rock remains visible against the cooler stone. In the small cache caves, a pair of brass lanterns frames the chest from the back shelf. In the fountains, a blue current under the waterfall fades into the lighter pool edge.

On the climb, a bright rim and a dark seam separate the upper shelves from the floor. Blue crystal clusters sit on the walls of the dry caves. Wet shelves use turquoise crystals, while the forge has copper-coloured clusters and a warm reflection on the floor beside the fire. These colours identify the environment. The original switches, treasure, broken walls and ladders still determine how to proceed.

## Walkthrough references

* The third section of [Puissance-Zelda’s Cordillère Tartare](https://www.puissance-zelda.com/4-Links_Awakening/solution/119-La_Montagne_Tartare) follows a cracked wall into a chamber of chests, then returns to a flooded corridor. The [mountain return](https://www.puissance-zelda.com/4-Links_Awakening/solution/121-La_Montagne_Tartare_suite) revisits passages beside pools and stairs. These routes informed the contrast between the dry passages and the spring chambers.
* [Zelda Dungeon’s Eagle’s Tower approach, section 7.2](https://www.zeldadungeon.net/links-awakening-walkthrough/eagles-tower/) uses water, a ladder and a breakable wall as landmarks. The [Key Cavern walkthrough](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) points out a crack visible from just one side. This informed the light around the existing pair of Trilby lamps. The Zelda Dungeon observations use indexed section excerpts.

## Room coverage

| Maps | Local art changes |
| --- | --- |
| `tunnel`, `bottle` | Cooler stone, warmer light along the passage and brighter earth beneath the paired lamps |
| `hillCache`, `trilbyCache`, `fieldSpring`, `trilbySpring` | Lanterns at the cache walls, shaded grass, blue-green rock and a depth transition across shared water corners |
| `cc0` through `cc16` | Mineral seams, shelf highlights and contact shade around the original puzzle lanes, pits and water |
| `beanCave`, `rockCrack`, `pm0`, `pm1`, `pm3` | Shaded edges, distinct spring colours and light near the mine passage steps |
| `mine`, `mine16` through `mine18` | Forge light, copper accents in the main chamber and shaded floors in the adjoining rooms |
| `greatFairy`, `h41_1` | Cooler carved pool surrounds shared by the two Great Fairy chambers |

The wet outdoor crossing `pm2` keeps its dedicated rain renderer. Exterior ridges retain the [version 32 mountain design](CrenelDesign.md). The Cave of Flames uses its own dungeon renderer.

## Construction and checks

[Road art](../src/road-art.js) calculates shade at shared corners as the room loads. The [ascent renderer](../src/ascent-art.js) tints the existing rounded wall bands. The [bomb cave renderer](../src/bomb-caves.js) mounts the existing `FlameLantern` asset on the two rear shelves in each cache. Its asset exporter (`proof/src/temple_rom.py`) combines the supplied LA `ObjDungeonStandLamp` and a carrying loop made from the EOW `MinisterLeft` brass rim. The quartz, rock and ivy use the supplied LA meshes and textures. These accents use static scenery batches.

The layout comparison (`proof/src/mountain-cave-design-test.cjs`) checked all 34 interiors against version 32. The recorded results (`proof/src/mountain-cave-design-layouts.log`) cover 11,435 tile records and 45,740 quarter-tile height samples. The original layer data, active terrain types, collision masks, ground vertex positions and indices matched. All 512 tagged lantern and quartz instances fit inside full solid tiles outside reserved entrance cuts. The test also checks that each map’s terrain colours changed.

The route checks (`proof/src/mountain-cave-design-checks.log`) include independent USA cartridge reads for the base and ascent, bomb openings, boulder sockets, the Great Fairy’s wallet, the eight mine actors and the west exit by keyboard and tap. The cache retest (`proof/src/mountain-cave-design-cache.log`) exercises the chest and Fairy rooms after the final lantern adjustment.

The Edge comparison (`proof/src/mountain-cave-design-review.cjs`) restores the same positions and camera on each client.

To repeat the layout or Edge comparison, extract the version 32 ZIP (`proof/release/The-Minish-Road-v32.zip`) into a separate folder. Set `PICORI_RELEASE` to the absolute path of the folder containing its `index.html`. Otherwise the scripts use the latest build in `release/staging`. Run `node src/mountain-cave-design-review.cjs` to recreate the sheet.

*Eight views with version 32 on the left and the local caves on the right* (`proof/src/mountain-cave-design-comparison.png`)
