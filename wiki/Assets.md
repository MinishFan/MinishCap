# Assets and conversion

> These notes cover the original development workspace. Test tools, builds and visual references under `proof/` are local only. See the [current setup](../README.md#run-locally) and [wiki](README.md) for a fresh clone.

[Dark Hyrule Castle comparisons](DarkArt.md) cover the Four Sword, the stained glass, the prison and towers, the ending and [Vaati’s three forms](VaatiBoss.md). The [enemy assignments](DarkEnemies.md) and [ending cast](Ending.md) list the supplied rigs and visual adaptations.

[Palace of Winds comparisons](PalaceArt.md) show the five floors, cloud paths, boss door and Wind Element. [Enemy assignments](PalaceEnemies.md) identify the LA rigs. [The Gyorg Pair](GyorgPair.md) uses separate geometry for the two flying bosses.

[Royal Valley to the Palace of Winds](SkyArt.md) lists LA and EOW scenery, actor rigs, adapted parts and six sets of USA comparisons. The [route guide](PalaceApproach.md) links the scene and movement tests.

[Location music and loop points](Music.md) · [Ranch fences, logs and bridge supports](WildBorders.md)

[Wiki](README.md) · Source model inventory (`proof/assets/LA-Assets/models.csv`) · Sound effects (`proof/assets/LA-Assets/SFX/Samples.csv`) · [Minish Cap soundtrack](Music.md)

## Local media inventory

Open `proof/assets/Asset-Browser.html` to search by game, file name, category or path, preview images and play individual WAV files. The full list in `proof/assets/Asset-Inventory.md` links to the source files and the exports under `proof/assets/Recovered/`. These files stay local and are excluded from Git.

The inventory below predates the selective EOW extractions. At that time the two NSP packages had not been extracted and 33 EOW actor files were available. That library lacked world maps, dedicated collisions and audio. The master Zelda model references 19 unavailable costume textures. The separate `ZeldaClothes01` model has its own textures. The later Biggoron and six worker BFRES sources are recorded in [Goron Cave](GoronCave.md#eow-goron-cave-workers); the dog, cats and three Hyrule town facades are recorded in [Cast Motion](CastMotion.md) and [Town Design](TownDesign.md#native-hyrule-town-facades-in-the-working-game).

| Media | Link’s Awakening | Echoes of Wisdom |
| --- | ---: | ---: |
| Rigged GLB models | 2,340 | 33 |
| Native CIDB collisions with OBJ previews | 1,174 | 0 |
| Full-resolution PNGs, counting each cube face | 22,643 | 1,023 |
| Skeletal motions with JSON curves | 2,398 | 832 |
| Material, shape and scene animations located by BFRES offset | 594 | 86 |
| Music tracks with BFSTM and WAV files | 117 | 0 |
| Sound and voice samples | 3,138 | 0 |

Keep the native files for material settings, mip levels and exact collision parameters. GLBs can show several equipment variants at once. The collision previews reproduce the indexed geometry and approximate analytic shapes. Capsule orientation and rotation order in the previews are inferred. Of the 2,748 sound events, 64 identify a sequence without a specific sample.

The local tools in `proof/src/` read the existing libraries. Run `recover_native.py`, `recover_textures.py`, `recover_models.py` and `recover_collisions.py` before `asset_inventory.py`. The converters use Python, NumPy and Pillow. The model converter reads the texture manifest. In each skeletal motion, the base pose stores scale XYZ, rotation XYZW and translation XYZ. Curves store four coefficients per key in ascending order. The frame values use native frame units. Apply the stored scale and bias after evaluating the cubic, as in `clips.py`.

### Inventory verification

The local check reconciled 43,053 entries with 39,742 distinct source and export files. All 1,636 LA source hashes matched the existing inventory. All PNGs, GLBs and collision OBJs passed readback checks. The 4,657 indexed collision meshes retained their source vertices and indices. All 3,230 exported skeletal motions matched the source curves. Sampling 500 motions across all 262 source files reproduced 1,757,538 bone poses at float32 precision. All 3,255 WAV headers matched the audio tables.

`node proof/src/asset-browser-test.cjs` checked the Markdown links and exercised search, paging, sound references and local PNG previews in headless Chrome at 1370 × 860 and 390 × 844. Audio remained paused.

## Temple of Droplets

The Temple importer (`proof/src/temple_rom.py`) combines the LA dungeon lamp, including its original color texture, with a carry loop adapted from the EOW MinisterLeft spectacle frame. The Lantern uses 890 triangles and two materials. The same model appears in Link’s hand, the pickup scene and Inventory. See [scenery](TempleOfDroplets.md#usa-data-and-3d-presentation), [enemy rigs](TempleEnemies.md#sources-and-checks) and [the Big Octorok](BigOctorok.md) for the other model assignments and their comparisons.

## Fortress of Winds

`proof/src/fort_assets.py` imports the LA Stalfos, Wallmaster, Spark, Moldorm segments, bird and item meshes with their available clips. Link uses the native shovel and Ocarina actions. The Mitts use the bracelet cuff and three scaled shovel blades. The existing EOW cast remains on the surrounding overworld route. `proof/src/mazaal.py` builds the articulated [guardian](Mazaal.md) using the supplied sprite reference and LA ornament. [The chapter guide](FortressOfWinds.md) links 29 USA and Three.js comparisons and the asset limitations.

## White Sword and Elemental Sanctuary

`proof/src/white_sword.py` imports the five parts of LA `ItemSwordLv2` and their shared albedo. Its 958 triangles fit the normal prop budget. The equip code mounts the replacement to Link’s left item joint, hides the original sword and restores the correct weapon on chapter replay. [SanctuaryArt.md](SanctuaryArt.md) records the stonework, figures, lights, stairs and texture sources. Castle characters retain their EOW rigs.

The [project budget](../AGENTS.md) allows up to 2,000 triangles for a prop and up to 8,000 for a boss monster. Boss monsters can be recreated when necessary.

## Four Elements

Inventory, dungeon rewards and the Elemental Sanctuary share the same four models. Each keeps its existing item ID and color so saved collections and scripted placements still work.

| Element | Shape | Triangles | Materials |
| --- | --- | ---: | ---: |
| Earth | A curled green shoot and two leaves growing from rock | 1,616 | 3 |
| Fire | Three tongues of flame around a bright core, with two rising embers | 1,852 | 2 |
| Water | A blue drop above a curling wave and spray | 1,332 | 2 |
| Wind | A violet cyclone tapering to a point, with a crystal at its center | 1,736 | 2 |

After rebuilding the item bundles, run `proof/src/element-sculpt.py` in Blender 5.3 to replace just these four records. The scene uses the supplied LA `ObjRock` and colored `ItemRupee` meshes and textures with sculpted shapes. The editable file is `proof/assets/BlenderModels/FourElements/Elements.blend`. [The material loader](../src/assets.js) keeps the colors visible in dark rooms.

The local comparisons show [Inventory](ControlsReference.md#inventory-and-dungeon-maps), the Deepwood Shrine reward and the four sanctuary pedestals in `proof/src/elements-review/comparison.html`. The two model views are in `proof/src/element-studio/comparison.html`.

## Source policy

Use the supplied LA assets first. Zelda, Master Smith, the Business Scrub, the festival crowd and the castle cast use the supplied Echoes of Wisdom assets. Search the inventory by model and filename before creating new art. Some names identify a model inside a larger BFRES file. The LA models belong to a different adventure, so a casting choice does not imply a matching Minish Cap model. Keep the extracted originals unchanged.

## Inside the Cave of Flames

The prop converter (`proof/src/flame_items.py`) reuses the supplied LA ItemMagicRod, ObjColorBallSwitch, ObjHeavyRock, ObjIronBall and ObjFloorTipTurtle. The [Fire Element](#four-elements) uses LA ItemRupeeRed for its embers. The 1,948-triangle cart opens the LA ObjWoodenBox, adds a tapered liner and bronze lip, and uses the proportions of the EOW MinisterLeft spectacle rim for its wheels. Compare the props (`proof/src/flame-scenes-0.png`).

The terrain converter (`proof/src/flame_stone.py`) supplies Turtle Rock textures. See [terrain and pillars](FlamePuzzles.md), [enemy rigs](FlameEnemies.md) and [Gleerok](Gleerok.md) for the controls, source assignments and visual checks. The [south bridge](Town.md#south-entrance-bridge) uses the supplied LA bridge planks and stonework.

## On the way to the Cave of Flames

The [mountain chapter](Ascent.md) uses the Echoes of Wisdom Business Scrub for all three merchants, Link’s Awakening Great Fairy at the spring and Grandpa Ulrira for the Crenel hermit. [Melari and the miners](MineCast.md) use the supplied rigs with clothing and poses based on the USA sprites. The [enemy and terrain notes](AscentEnemies.md) cover the mountain encounters and the moving branches. The Grip Ring (`proof/src/ascent-inventory.png`) uses the LA Power Bracelet mesh.

## Local files

Open [src/index.html](../src/index.html) directly to play. The portable client resolves its game data within `src/`. For local asset conversion, keep the original `proof/src/` and `proof/assets/` directories together.

| Folder under `assets/` | Contents and use |
| --- | --- |
| `proof/assets/LA-Assets` | Extracted meshes, textures, motions and action effects. |
| `proof/assets/The Legend of Zelda - The Minish Cap OST` | Source MP3s for the [soundtrack](Music.md) and Ocarina. |
| `proof/assets/EOW-Assets` | Character meshes and animation sources for the three Echoes of Wisdom bundles in `src/`. |
| `proof/assets/GBA-assets` | The USA `.gba` and `proof/assets/GBA-assets/tmc-master` supply the room data, collision grids, actor positions, scripts and dialogue. Background images serve as comparison references. |
| `proof/assets/BlenderModels` | Blender scenes, MinishCast exports (`proof/assets/BlenderModels/MinishCast`) and the Exelo viewer (`proof/assets/BlenderModels/Exelo-ThreeJS`). The game loads the viewer’s Three.js bundle and Ezlo model directly. |

Generated browser data, test scripts and comparison images live in src/ (`proof/src`). [Release packaging](Release.md) is a separate operation. Rebuilding source data leaves the previous package and Site unchanged.

## Current assignments

Unless otherwise indicated, names below refer to BFRES files under `assets/LA-Assets/region_common/actor` or `map`.

| Role | Source |
| --- | --- |
| Link and equipment | Playerlink, with the first shield and sword toggled by progress |
| Forest Minish | [ForestMinish](#vaati-and-the-minish) with a red cap, leaf coat and feather tail on the upright NpcQuadrupletGreen rig |
| Festari and Gentari | [Separate priest and elder models](#vaati-and-the-minish) using the NpcRaccoon and NpcOwl rigs respectively |
| Jabber Nut and crates | ItemGuardianAcorn and ObjWoodenBox |
| Village and trail | ItemSleepyMushroom with adapted cap colors, ItemPegasusBoots, ObjBigPot, ObjBlueQuartz, Leaf and LivelyWood_02 |
| [Clay jars](Deepwood.md#clay-jars) | ObjDungeonPot supplies the intact pot and six shards. LA effects use `SE_MAP_POT_FLY`, `SE_MAP_POT_BREAK` and `SE_PL_POT_CUT`. |
| Shrine | WoodsShrine, ObjDungeonOwlStatue, ObjSquareBlock, ObjDungeonPot and floor albedos from Lv01TailCave |
| Ezlo | Animated Bonnet hierarchy from `proof/assets/BlenderModels/Exelo-ThreeJS/assets/Exelo.glb` mounted on a duplicate of the LA Playerlink skin |
| Zelda | Echoes of Wisdom actors (`proof/assets/EOW-Assets/region_common/actor`) · ZeldaClothes01 supplies the pink dress, tiara, hair, face and skeleton. Zelda supplies the [eight motions](Animations.md#zelda). |
| Master Smith | Echoes of Wisdom HylianM030 (`proof/assets/EOW-Assets/region_common/actor/HylianM030.bfres`), with grey hair, a moustache and a red vest. The same rig appears at home and in the assembly. |
| Castle Maid | Echoes of Wisdom HylianF020 (`proof/assets/EOW-Assets/region_common/actor/HylianF020.bfres`), with a cream apron and green sleeves. Compare both replacements (`proof/src/maid-smith.png`). |
| Festival crowd | [23 Hylian actors](#picori-festival) with shared Echoes of Wisdom motions |
| King Daltus | Echoes of Wisdom HyruleKing (`proof/assets/EOW-Assets/region_common/actor/HyruleKing.bfres`) with the original crown, beard and robes |
| Minister Potho | Echoes of Wisdom MinisterLeft (`proof/assets/EOW-Assets/region_common/actor/MinisterLeft.bfres`) with book, glasses and cape |
| Festival and castle guards | Echoes of Wisdom HylianSoldier000 (`proof/assets/EOW-Assets/region_common/actor/HylianSoldier000.bfres`) with helmet and spear |
| Vaati | [Vaati](#vaati-and-the-minish) with a jeweled cap, swept fringe and adapted LA costume on the EnemyWizzrobe rig |
| Business Scrub | Echoes of Wisdom Deku010 (`proof/assets/EOW-Assets/region_common/actor/Deku010.bfres`) with the shared Deku motions (`proof/assets/EOW-Assets/region_common/actor/_RetargetingDeku.bfres`). The nut keeps the LA ObjOctorokRock mesh. Compare poses (`proof/src/business-scrub.png`). |
| Biggoron | Echoes of Wisdom Goron000 (`proof/assets/EOW-Assets/region_common/actor/Goron000.bfres`) with textures in its BNTX and native motions from `_RetargetingGoron.bfres`. See the [summit check](GoronCave.md#eow-biggoron-source-and-check). |
| Goron Cave workers | Echoes of Wisdom Goron001 through Goron006, with embedded textures and motions from `_RetargetingGoron.bfres`. The ranch worker and fusion cameo reuse two of these variants. See the [matched cave view](GoronCave.md#eow-goron-cave-workers). |
| Town dogs and cats | EOW Dog, Cat000 and Cat001 BFRES meshes, textures, skeletons and embedded native motions. See [Cast Motion](CastMotion.md). |
| Woods enemies | EnemyOctorok and ObjOctorokRock. EnemyZolRed appears during the ceremony. |
| Link’s house | BdMadam with the door aligned to the original threshold |
| Market and town houses | LA BdShop, BdQuaduplet, BdLibrary, BdUlrira, BdRapidsRide, BdBedRoom, BdBanana and BdMarinTarin; EOW BdHyruleHouse05 for the post office, BdHyruleHouse00 for the school and BdHyruleHouse01 for the inn |
| Festival stalls | MarinTarinHouse table and rug, Shop till, ObjAppleGreen, ObjAppleRed, ItemPineapple and ObjTableBananas |
| Castle and gates | Field_06J, Field_08J and Field_08I Kanalet architecture, with ObjHookBridge decking |
| Fountain, well and woods shrine | Field_06D FairyFountain, Field_11A Well and Field_11M ArmosShrineEnter |
| [Deepwood Shrine stairs](Village.md#shrine-approach) | Beveled ObjDungeonCollapseTileLv01 mesh with stone and leaf carvings from Field_11M’s MI_ArmosShrineEnter_01_alb texture. The [interior stonework](Deepwood.md#carved-stone) uses the same mesh and texture. The source tile stays unchanged. |
| Shared stone pillars (`proof/src/abbey-posts.png`) | `proof/src/interiors.py` uses the ObjTowerPillar rim and top texture to close the exposed end. The mesh has 1,548 triangles and one material. |
| Vegetation, barriers and bridges | RiverTree, Tree2, ObjGrass, WoodFence, WoodFenceSingle, ObjRock, FieldFlower1, FieldFlower3, ObjHousePot, ObjSignboard and ObjHookBridge |
| Interior walls and furniture | MarinTarinHouse timber, seating, table, workbench, drawers and flowers, UlriraHouse hearth, ObjBed, ObjBed2, PanelUpstairs and PanelDownstairs |
| [Castle Garden](Castle.md) | Kanalet castle, wall and gate meshes, TownFountain, StonePillar, StoneWall, ObjBlueQuartz and LA garden plants |
| Castle rooms | StoneWall masonry and carved sections of ObjTowerPillar, ObjDungeonStandLamp and a chair from SchuleDonavitchHouse |
| Ceremony | ObjTreasureBox and its `open` clip, plus the two matching parts of the [Picori Blade](Animations.md#picori-blade) made from ItemSwordLv2 |
| Drawing prizes | ItemHeartPiece, ItemRupeeBlue, ItemShield |
| Handoffs | ItemSwordLv1 for Smith’s Sword, PicoriHilt for the broken blade, ItemShield for the prize and ItemDungeonMap for the map of Hyrule |

The 3D room layouts use the [USA grids](Maps.md). Buildings and furniture retain the LA meshes and UVs. The workshop uses a workbench with a sword in the anvil footprint. The portal combines a Tree2 trunk and the end grain of WoodFenceSingle. The [character animation pipeline](Animations.md) uses each actor’s BFRES skeleton, mesh weights and motion tracks. The source models remain unchanged.

## Vaati and the Minish

In [The Wish](Ending.md#the-wish-and-farewell), the restored sage carries an adapted LA `ItemMagicRod`. The grip follows the right wing and the jewel anchors the spell light. The detached Wishing Cap has a separate warm cloth finish. Link’s own LA mesh supplies the little green cap. Zelda’s prayer blends the arm, hand and head joints over the supplied EOW idle motion.

The [nine credit illustrations](../src/credits/) are standalone SVGs. Portraits use a shared paper texture and the final arched window has a transparent surround. The Pages build lists all ten files for offline play.

Interactive comparison (`proof/src/sprite-cast.html`) · Front (`proof/src/sprite-cast.png`) · Side (`proof/src/sprite-side.png`) · Back (`proof/src/sprite-back.png`) · Previous and updated cast in the game (`proof/src/cast-scenes.png`) · [Animation clips](Animations.md#vaati-and-the-minish)

The USA sprite guide (`proof/src/sprite_refs/README.md`) lists the frame and palette for each view. Vaati and the Forest Minish have front, side and rear sprites. The game reuses the front sprite when Festari and Gentari face north, so their 3D backs are interpretations of the front and side views.

| Animated GLB | Adapted LA parts and original modeling |
| --- | --- |
| Vaati (`proof/assets/BlenderModels/MinishCast/VaatiStudio/Vaati-animated.glb`) | Link’s face, pointed ears and boot soles, Richard’s collar and Wizzrobe’s hands. The swept lavender fringe leaves one eye visible. A jeweled gold circlet follows the Wishing Cap, and a second eye decorates the back of the cloak. |
| Forest Minish (`proof/assets/BlenderModels/MinishCast/ForestMinish.glb`) | The legs come from NpcQuadrupletGreen. The pointed ears, curled cap, green coat and feather tail follow the villagers’ sprite. |
| Festari (`proof/assets/BlenderModels/MinishCast/Festari.glb`) | Adapted NpcRaccoon feet beneath red robes, a white beard and a tall red and white mitre. |
| Gentari (`proof/assets/BlenderModels/MinishCast/Gentari.glb`) | A new body on the owl skeleton, with ochre robes, long white whiskers, a gold-trimmed red cap and a sewing needle threaded in red. |

Each character uses one palette material in the game. Humanoid Vaati has 7,944 triangles, the Forest Minish has 1,706, Festari has 1,673 and Gentari has 1,729. The browser loads [sprite-cast-data.js](../src/sprite-cast-data.js) and shares the original LA skeleton definitions. Vaati’s copy adds six [cape joints](Animations.md#humanoid-vaati) under the waist. The three Minish use `proof/src/sprite_cast.py` and `proof/src/export-cast.cjs`.

For Vaati, run `proof/src/vaati-art.py` in a fresh Blender background process, then run `node proof/src/vaati-art-pack.cjs` from the project root. The packer writes the skinned actor and the matching [ending cap](../src/dark-art-data.js). A second texture stores roughness and metalness so the gold, ruby and cloth reflect light differently. The [animation notes](Animations.md#vaati-and-the-minish) cover the rig, pose checks and local turntable.

## Picori Festival

Compare the actors (`proof/src/festival-cast.html`) · Cast sheet (`proof/src/festival-cast.png`) · In-game comparison (`proof/src/festival-scenes.png`)

The festival exporter (`proof/src/festival.py`) pairs 23 Hylian models with the original roles. The festival guard uses the castle soldier. The 26 USA records represent 24 visitors because two children each have a second location after the drawing. Zelda’s separate script controls her route. The model assignments are adaptations for the 3D chapter.

Positions below are room pixels in X, Y order. The last column gives the conversation number in festival group 37. Arrows mark changes after the drawing. Pina’s prize announcement uses the separate prologue sequence (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introTown/script_Npc4EIntroTown.inc`).

| USA role | Echoes of Wisdom actor | Position | Conversation |
| --- | --- | --- | --- |
| Brocco | `HylianM009` | 160, 504 | 16 |
| Beedle | `HylianM021` | 240, 504 | 17 |
| Pina | `HylianF023` | 240, 584 | 18 → 31 |
| Percy | `HylianM025` | 280, 410 | 25 |
| Wind Tribe, variant 8 | `HylianF010` | 260, 208 | 27 |
| Wind Tribe, variant 9 | `HylianF015` | 240, 208 | 39 |
| Guard | `HylianSoldier000` | 232, 168 | 29 |
| Townsfolk 0 | `HylianM014` | 120, 408 | 21 |
| Storyteller, type 1 | `HylianM006` | 160, 584 | 13 |
| Townsfolk 2 | `HylianF017` | 96, 528 | 22 |
| Townsfolk 4 | `HylianM016` | 296, 456 | 28 |
| Townsfolk 5 | `HylianM022` | 176, 544 | 36 |
| Townsfolk 6 | `HylianF027` | 296, 496 | 26 |
| Townsfolk 7 | `HylianF013` | 240, 664 | 37 |
| Townsfolk 8 | `HylianM001` | 232, 760 | 12 |
| Townsfolk 10 | `HylianF000` | 96, 592 | 23 |
| Townsfolk 11 | `HylianF021` | 96, 656 | 24 |
| Townsfolk 13 | `HylianM020` | 136, 480 | 34 |
| Townsfolk 14 | `HylianF002` | 152, 480 | 35 |
| Child 0 | `HylianMC000` | 176, 600 | 15 |
| Child 4 | `HylianFC001` | 144, 600 | 14 |
| Child 6 | `HylianFC000` | 152, 200 | 20 |
| Child 7 | `HylianMC005` | 190, 408 → 152, 232 | 19 |
| Child 8 | `HylianFC004` | 210, 408 → 168, 232 | 30 |

See [the room records](Maps.md#collision-and-actors) and [motion assignments](Animations.md#picori-festival).

## Rebuilding

Run these commands from the local `proof/` directory only when regenerating the development data. Use Node 22 or later and Python with NumPy. The bundled Pillow and texture2ddecoder extensions in `proof/src/deps` target 64-bit Windows with Python 3.13. Set `PYTHON` to the desired interpreter path if it differs from the default. The cast exporter (`proof/src/export-cast.cjs`) also honors that variable.

```powershell
$python = if ($env:PYTHON) { $env:PYTHON } else { 'python' }
& $python src/convert.py
& $python src/animation_export.py
node src/sprite_refs/extract.cjs
& $python src/sprite_cast.py
node src/export-cast.cjs
& $python src/zelda.py
& $python src/castle.py
& $python src/festival.py
& $python src/sword.py
& $python src/effects.py
& $python src/ground.py
& $python src/architecture.py
& $python src/interiors.py
& $python src/nature.py
& $python src/village-art.py
& $python src/extract_gba.py
& $python src/court_rom.py
& $python src/journey.py
& $python src/gem.py
& $python src/shrine_rom.py
& $python src/shrine-art.py
& $python src/shrine_items.py
& $python src/shrine-fight.py
node src/text.cjs
```

`proof/src/convert.py` reads selected Switch BFRES meshes, applies rigid bone transforms and decodes embedded block-linear BNTX albedo textures. It uses Pillow and texture2ddecoder in src/deps. [assets.js](../src/assets.js) creates Three.js meshes and batches repeated scenery. WEBP albedo textures are embedded in library.js to support local file loading. The converter handles the layouts in the current selection. Recheck UVs, bone transforms and materials when adding models.

`proof/src/animation_export.py` uses NumPy and the mesh order in the freshly generated library.js. It writes animation-data.js, which must stay beside the library and [animation.js](../src/animation.js). Rebuild it after changing actor meshes or clip selections.

The sprite extractor (`proof/src/sprite_refs/extract.cjs`) needs Node 22 or later and the supplied USA cartridge. It rebuilds the reference PNGs for the comparison page. Changes to the models go in `proof/src/sprite_cast.py`. Rebuild the actor bundle and GLBs after modifying those shapes or their LA source meshes.

Keep the 33 Echoes of Wisdom BFRES files under `proof/assets/EOW-Assets/region_common/actor` for rebuilds. `proof/src/eow.py` checks vertex order, bone indices and normalized weights and packages the meshes, textures, skeletons and selected clips. All three actor bundles extend `library.js` and `animation-data.js` and load after them. The browser reads the generated bundles directly.

| Exporter | BFRES actors | Output |
| --- | --- | --- |
| `proof/src/zelda.py` | ZeldaClothes01 and Zelda | [zelda-data.js](../src/zelda-data.js) with eight motions |
| `proof/src/castle.py` | HyruleKing, MinisterLeft, HylianSoldier000, HylianF020, HylianM030, Deku010 and the shared `_RetargetingHylian` and `_RetargetingDeku` rigs | [castle-data.js](../src/castle-data.js) with [36 motions](Animations.md#hyrule-castle) |
| `proof/src/festival.py` | 23 Hylian actors and the shared Hylian rig (`proof/assets/EOW-Assets/region_common/actor/_RetargetingHylian.bfres`) | [festival-data.js](../src/festival-data.js) with 47 actor and motion combinations |

The scenery and effects conversion scripts generate offline JavaScript bundles beside the game. Keep them alongside library.js. Run the scripts separately so the field texture reader stays local to the architecture conversion.

| Script | Output and inputs |
| --- | --- |
| `proof/src/sword.py` | [sword-data.js](../src/sword-data.js) contains the PicoriHilt and PicoriTip meshes, one shared albedo, the chest hinge and 41 samples from the opening motion. |
| `proof/src/ground.py` | ground-data.js contains 17 material textures from Field.bntx, MarinTarinHouse_01A and KanaletCastle_01A. |
| `proof/src/daylight.py` | Run `python src/daylight.py` with NumPy and the bundled decoders to regenerate daylight-data.js. It decodes signed BC5 normals, reconstructs positive Z and packs BC4 occlusion and inverse smoothness into the red and green channels of a second map. Materials without an occlusion map use white for that channel. See [lighting comparisons](Progress.md#outdoor-lighting-and-textures). |
| `proof/src/architecture.py` | architecture-data.js contains 14 exterior model selections including field geometry with its shared Field.bntx textures. |
| `proof/src/interiors.py` | interior-data.js contains 21 furnishings, decorations and wall parts. The closed pillar uses 1,548 triangles and one material. The script selects source triangles, removes unused vertices and keeps their UV coordinates. |
| `proof/src/village-art.py` | village-art.js contains LA props, LotusLeaf from Field_04F with Field.bntx and three floor textures from Lv01TailCave.bntx. |
| `proof/src/journey.py` | journey-data.js contains the ROM world map, four element pins and Forest Minish dialogue selectors. |
| `proof/src/effects.py` | effects-data.js contains six ObjGrass leaves, six closed pieces of ObjRock preserving their UVs and the CommonDamage flash mesh. |
| `proof/src/nature.py` | nature-data.js contains trees, pots, fence posts and individual shrub and trunk meshes. |

The Three.js bundle and GLTFLoader come from the supplied Exelo viewer. The game reads the viewer’s offline model (`proof/assets/BlenderModels/Exelo-ThreeJS/assets/local.js`) for Ezlo. The old static `characters.js` export is unused. [ezlo.js](../src/ezlo.js) builds the second Link costume in memory, so there is no separate Blender export step. See [animation details](Animations.md#two-versions-of-link).

[Rocks](../src/rocks.js) use the supplied SE_PLAYER item lift, carry and throw effects. [Destruction effects](../src/effects.js) use SE_MAP_CUT_GRASS and SE_ENE_ANGLER_ROCK_CRASH. Outdoor bridges combine the intact ObjHookBridge deck with WoodFenceSingle posts. The same wood mesh supplies the staves and hoops on the curved village barrel.

The reflected nut plays the stun sound (`proof/assets/LA-Assets/SFX/WAV/SE_ENE_COMMON/034_0015_SE_ENE_ALL_STUN.wav`) when it hits the Business Scrub. The Octoroks use the supplied attack, damage, death and crack effects (`proof/assets/LA-Assets/SFX/WAV/SE_ENE_OCTA`), the shield impact (`proof/assets/LA-Assets/SFX/WAV/SE_PLAYER/005_0010_SE_PL_SHIELD_ROCK.wav`) and Link’s damage voice (`proof/assets/LA-Assets/SFX/WAV/LINK_VOICE/001_0117_SE_LINK_PV034_DAMAGE_S.wav`). The playable client uses WAV effects alongside the [Minish Cap OST](Music.md). The inventory renders thumbnails from the same models used for play. The runtime does not need the NSP or keys.

## Deepwood Shrine

Room sheet (`proof/src/shrine-comparison.png`) · Gust Jar in play (`proof/src/shrine-play.png`) · Inventory (`proof/src/shrine-inventory.png`) · Enemy sheet (`proof/src/shrine-fight.png`)

Carved floors (`proof/src/shrine-floor.png`) · Gates (`proof/src/shrine-gates.png`) · Block markings (`proof/src/shrine-sides.png`)

| Use | Supplied assets and conversion |
| --- | --- |
| [Interior stonework](Deepwood.md#carved-stone) | [The shared stone material](../src/village-scenery.js) samples the leaf, worn slabs, brick faces and woven band from the Field_11M Armos Shrine texture. [The room builder](../src/shrine-art.js) uses ObjDungeonCollapseTileLv01 for beveled stones, StonePillar for the shaft and PanelUpstairs and PanelDownstairs for the six stair exits. The largest pillar uses 1,788 triangles and three materials. |
| Floors and gates | The 19 stone floors share the carved finish. The rolling barrel keeps its wooden interior. ObjClosedDoor, ObjLockDoor and ObjBossDoor supply the 13 gates. The two side locks also show their key plates from above. |
| Puzzle blocks | ObjSquareBlock supplies the tapered body. The nine movable stones have a gold rim and leaf carving. Paired arrows indicate restricted movement. The 33 fixed stones carry a dark diamond. Door and block tests (`proof/src/shrine-door-test.cjs`) check movement, collision and restored puzzle positions. |
| Architecture and puzzles | `proof/src/shrine-art.py` bakes 19 LA variants, including locks, keys, Compass, lever, cords, silk, drum, ivy and dust. Angler’s Tunnel and Catfish’s Maw provide floor textures. Turtle Rock provides sand. Each exported prop is checked against the 2,000 triangle budget. |
| Gust Jar | `proof/src/shrine_items.py` reshapes the LA ItemBottle and adapts the two outer rims of the EOW MinisterLeft glasses into handles. The neck and lip share the enamel palette. |
| Earth Element and treasure | The [Earth Element](#four-elements) combines a sprout with LA ObjRock and ItemRupeeGreen crystals. Other pickups use the LA heart, seashell, rupee, key, map and Compass models. |
| Enemies | `proof/src/shrine-fight.py` adapts EnemyZolGreen, EnemyCreepee, EnemyHidy, EnemyTail, EnemyDeguTail and EnemyHiploop. [Animations and attack windows](Animations.md#deepwood-shrine). |
| Sound | The game plays the supplied LA Tail Cave and boss tracks from the local WAV library. Jar suction uses the Kirby vacuum wind effect. Chuchu and Madderpillar use the Deguzol and Degtail effect folders. |

See the [rebuild commands](Deepwood.md#rebuilding-and-tests) and [3D scene builder](../src/shrine-art.js). The runtime reads the generated bundles and local audio. The source cartridge is needed for re-extraction.

## Road to Mount Crenel

The [outdoor borders](Maps.md#outdoor-borders) reuse Field wall and grass textures, WoodFence and WoodFenceSingle, LATrunk, LACanopy, ShrineIvy, ObjCaveRock, flowers and shop props. `proof/src/ground.py` also exports the stone courses and trim of `MI_MarinTarinHouse_01_alb` from the LA model `MarinTarinHouse_01A` as `masonry` in [ground-data.js](../src/ground-data.js). The renderer selects strips from that texture for the wall faces and caps.

`proof/src/road_items.py` reads the supplied BFRES files from the local LA actor folder (`proof/assets/LA-Assets/region_common/actor`). Run it with the same Python environment as the other exporters. The browser loads [road-item-data.js](../src/road-item-data.js) after the base library and animation data.

| Inventory model | LA source and adaptation | Triangles | Materials |
|---|---|---:|---:|
| Bomb Bag | Open variant of ObjClothBag with ItemBomb visible at its mouth | 1,836 | 2 |
| Bomb | ItemBomb with the original fuse and albedo | 1,044 | 1 |
| Kinstone Bag | ItemMagicPowder with a pair of ItemRupeeGreen and ItemRupeeRed ornaments | 1,358 | 3 |
| Empty bottle | ItemBottle | 772 | 1 |
| Water bottle | ItemBottle with blue-tinted lower glass, original neck and cork | 772 | 2 |
| Mineral water bottle | Green variant of the water bottle, available for later use | 772 | 2 |
| Grip Ring | ItemPowerBraceletLv2 tilted to show the band and jewel, available for later use | 1,048 | 1 |
| Tiger Scroll | ItemDungeonMap parchment and the ItemSwordLv1 mesh | 1,900 | 2 |

The exporter checks the 2,000-triangle and three-material prop limits, including the Moblin's spear and falling rocks. Skinned actors retain their supplied skeletons and native vertices. The [road enemies](../src/road-enemies.js) use EnemyOctorok, EnemyTektight, EnemyPeahat and EnemyMoblinSpear. Chuchus use EnemyZolGreen and EnemyZolRed. Spiny Beetles use EnemyHidy. Small Pestos use the shrine’s existing EnemyCreepee adaptation. ObjMoblinSpearWeapon and ObjFallingRock are separate props.

`proof/src/road_terrain.py` exports three more LA props to [road-terrain-data.js](../src/road-terrain-data.js). ObjCaveRock has 416 triangles, ObjSplitCaveRock has 462 and ObjDungeonCrackedWall has two. The mountain uses the supplied Field.bntx sand and cliff textures `MI_f_sand_y_01_alb` and `MI_f_wall_y_01_alb`. [The scene builder](../src/road-art.js) uses the same slope for the growing vine, Link’s feet and the camera. The mushroom house uses ItemSleepyMushroom and the village cap material. The [new route](MountCrenel.md) uses the Minish Cap mountain themes and LA sound effects.

The USA records for Acro Bandits in Eastern Hills and Keatons in Trilby Highlands remain in the imported data. They lack matching local models and are omitted from combat. The bottle merchant uses the separate EOW Business Scrub. See [battle timing and controls](Animations.md#road-to-mount-crenel).
