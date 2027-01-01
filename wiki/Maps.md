# Map sources and coverage

[Dark Hyrule Castle](DarkMaps.md) adds 72 USA rooms, both collision layers, 58 floor chart entries, exterior towers, the bridge, the boss arenas and the arm interiors. See [the finale guide](DarkHyruleCastle.md) for the routes through the sanctuary and castle.

[Palace of Winds](PalaceMaps.md) covers the 51 dungeon rooms, the separate Gyorg arena and the directed passage and fall checks. [The approach](SkyMaps.md) shares the entrance record with the Palace. Count it once.

[Wiki](README.md) · [Route implementation](../src/chapter.js) · [Scene geometry](../src/world.js)

The supplied room headers (`proof/assets/GBA-assets/tmc-master/data/map/room_headers.s`) give source dimensions. Entity headers (`proof/assets/GBA-assets/tmc-master/data/map/entity_headers.s`) supply actor and object positions. The cutscene scripts supply camera targets, walk destinations and trigger coordinates. The browser maps source x and y to Three.js x and z, with 16 pixels per world unit. North is decreasing z.

## Return to Hyrule Castle through the Palace entrance

[USA room data and Castle Garden](SkyMaps.md) lists the 41 new room records, including the three disconnected layouts in the Royal Crypt. The [route](PalaceApproach.md) also uses existing field, castle and sanctuary maps. The 3D game reads the two USA layers, then applies gates, destructible seals and moving objects as play progresses. The guard expulsion and ranch water transfer each need a short movement from the original destination to clear ground. See [garden capture](SkyMaps.md#the-second-visit-to-castle-garden) and [ranch arrival](VeilFalls.md#records-and-interactions).

## Temple of Droplets

The [Temple guide](TempleOfDroplets.md) covers area 96 on floors B1, B2 and B3. The importer (`proof/src/temple_rom.py`) reads 41 USA rooms and both collision layers. The [chart](../src/shrine-map.js) reads the three USA floor layouts. The room comparison (`proof/src/temple-comparison.png`) pairs eight static backgrounds with their 3D views. The cartridge images are only loaded by the comparison page.

## Fortress of Winds

The [Fortress room index](FortMaps.md) extends the [Wind Ruins entrance](WindMaps.md) by 33 rooms. The local ROM supplies two layers per room, 26 floor chart records, the boss interiors and the rooftop. See [the chapter guide](FortressOfWinds.md) for entrances, ledge drops, in-game map controls and the return to Wind Ruins.

## Return to Hyrule Castle

[Maps and source offsets](SanctuaryMaps.md) cover the mountain shortcut, field and garden, castle rooms, cellar and Elemental Sanctuary. The importer keeps 22 USA layers in 11 rooms. The script activates six cloning panels across two levels. See the [walkthrough](Sanctuary.md) and [3D comparisons](SanctuaryArt.md) for the playable route and the limits of the comparison.

## Cave of Flames and the south bridge

The [mine route](CaveOfFlames.md) includes the existing entrance and 18 additional rooms. The independent check (`proof/src/flame-rom-test.cjs`) covers both layers in all 19 rooms and 19,896 collision cells. The dungeon chart (`proof/src/gleerok-map.png`) uses the USA two-bit masks. The [Hyrule Town crossing](Town.md#south-entrance-bridge) keeps the market road below the deck, including when restoring a saved approach from either side.

## Mt. Crenel and Melari’s Mines

The [ascent](Ascent.md) adds 33 rooms through the entrance to the Cave of Flames. The independent ROM check (`proof/src/ascent-rom-test.cjs`) covers both layers where present and all 28,182 imported collision cells. The [bomb audit](Bombs.md) lists the entrances that change after a blast. See [enemy and rain records](AscentEnemies.md) for active hazards and the side-room comparison (`proof/src/ascent-views-3.png`) for the merchant, Minish chest and fairy spring.

## Outdoor stairs and occlusion

The [ground mesh](../src/ground.js) fits native LA stair treads to the existing walk heights and recesses the six descending stairwells. [Town gate geometry](../src/architecture.js) keeps the arch while clearing the bridge strips that covered the steps. At [Mt. Crenel’s Base](../src/road-art.js), two ladders follow the cliff gradient. The two open caves use rock arches and dark interiors. The northern path stays open for the climb.

[Scenery materials](../src/assets.js) preserve the source alpha cutouts and depth test. Link can walk behind roofs, trees and other objects where the USA grid permits it. The foreground hides the covered parts of his body without a camera cutaway. The stair and roof test (`proof/src/outdoor-stairs-test.cjs`) checks 80 tread heights, six stairwells and 36 positions behind the mill.

The base test (`proof/src/crenel-borders-test.cjs`) checks all 1,890 cells before growth, with the first vine and with both vines. Each of the 105 ash piles can be cleared separately. Two removable sandstone ledges above the green bean break away as the vine grows, so the climb opens immediately and stays clear on reload. Compare growth and reload (`proof/src/ascent-vine.png`) · Replay (`proof/src/test.html?vineShelf#road`)

Each pair compares the static USA map on the left with the local game on the right.

| Views | Earlier build | Updated build | Replay |
| --- | --- | --- | --- |
| Cottage, town gate and terrace, Eastern Hills | Before (`proof/src/stairs-before-0.png`) | After (`proof/src/outdoor-stairs-0.png`) | Sheet 1 (`proof/src/test.html?stairs&sheet=0#road`) |
| Trilby stairwell, mountain ladder and cave, mill roof | Before (`proof/src/stairs-before-1.png`) | After (`proof/src/outdoor-stairs-1.png`) | Sheet 2 (`proof/src/test.html?stairs&sheet=1#road`) |

## Outdoor borders

See [outdoor boundaries and elevation](TerrainEdges.md#outdoor-boundaries-and-elevation) for the full outdoor review, including the Minish paths, mountain crossings, rooftops and cloud islands.

Follow the stone caps, grass banks and timber rails to see where Link can walk. The table links to twenty side-by-side views. The left panels show the static USA map layers. The right panels show the local 3D game, including characters and changes made during play.

| Area and comparison | What to look for | Replay sheet |
|---|---|---|
| Eastern Hills (`proof/src/borders-hills.png`) | The north fence reaches the trees. Timber marks the two work sites on the return trip. The western ladder in the center room and the southern ravine crossing stay clear. | 4 (`proof/src/test.html?sheet=4#road`) |
| South Hyrule Field (`proof/src/borders-field.png`) | The cottage steps cut through the bank. The north wall follows the road opening. The hollow tree keeps its own seal until the first Kinstone fusion. | 5 (`proof/src/test.html?sheet=5#road`) |
| Hyrule Town (`proof/src/borders-town.png`) | Both town maps have bridge rails, raised planting beds and stone edging at the arch. The [west guard](Town.md#route-to-trilby-highlands) lowers a rail after the Spin Attack demonstration. | 6 (`proof/src/test.html?sheet=6#road`) |
| Trilby Highlands (`proof/src/borders-trilby.png`) | The river cuts into the bluff. Both bridge decks remain open, the cave ladders have wooden sides, and masonry follows the eastern wall. | 7 (`proof/src/test.html?sheet=7#road`) |
| Mt. Crenel’s Base (`proof/src/borders-crenel.png`) | Sandstone shelves, exposed roots and smaller outcrops mark solid ground. The recessed stairwell, two ladders, two cave mouths and first vine keep separate approaches. | 8 (`proof/src/test.html?sheet=8#road`) |

### How the edges follow the map

[Terrain loading](../src/terrain.js) reads each room’s bottom layer and applies the [existing saved tile changes](../src/road.js). [Border placement](../src/borders.js) reads those active types and collision bytes. It never writes to the movement grid. A single cell is 16 by 16 source pixels. The low four bits of codes 1–14 identify the blocked quadrants in northwest, northeast, southwest and southeast order. For example, on the south bridge, code 10 blocks the western half of the left edge and code 5 blocks the eastern half of the right edge. The posts sit in those halves.

[Ground geometry](../src/ground.js) raises the blocked side of bluffs and tree lines. Stone courses share their long edges, with a projecting lip on exposed sides. [Scenery](../src/nature.js) places shrubs at diagonal corners and keeps loose stones and cuttable plants separate. The early movement table closes most code 41 ladders. Crossbars mark those closures and leave the western ladder in the center hills alone. The later movement table opens the ladders. A few cropped roads end at the room limit in this build. Low rails mark those ends without adding a transfer or blocking an active route.

[Mountain scenery](CrenelScenery.md) follows the solid cells with rounded cliff edges and leaves space for [cave and Minish entrances](Entrances.md). The dry bean and climbable vine use their own progression state. Changing the plant does not require rebuilding the rock wall. Beyond the first vine, see the [mountain enemies and rain shelters](AscentEnemies.md).

The 3D heights, silhouettes and finishing details are visual choices. The comparisons use the existing USA room coordinates, including the nineteen-tile horizontal offset between the two town layouts. See the [verification log](Progress.md#outdoor-border-checks) for the checks and their scope.

## Road to Mt. Crenel

[Route and comparisons](MountCrenel.md) · [Town](Town.md) · Room importer (`proof/src/crenel_rom.py`) · [USA room data](../src/crenel-rom-data.js) · Cartridge test (`proof/src/crenel-rom-test.cjs`)

The return trip reuses the west passage, Minish Village, Minish Woods, the three Eastern Hills rooms, South Hyrule Field and ordinary Hyrule Town. The importer adds seven rooms. Room indices are decimal. Offsets are bytes from the start of the supplied USA image. Sizes are in pixels.

| Destination | Area | Room | Header offset | Size |
| --- | --- | ---: | --- | --- |
| Belari’s house | MinishHouseInteriors | 38 | 0x11C98C | 240 × 160 |
| Hollow tree | TreeInteriors | 18 | 0x11CC14 | 240 × 160 |
| Swiftblade’s dojo | HouseInteriors4 | 1 | 0x11CE9C | 240 × 192 |
| Trilby Highlands | HyruleField | 7 | 0x11C506 | 480 × 960 |
| Trilby passage | Caves | 14 | 0x11D216 | 416 × 160 |
| Bottle merchant | Caves | 20 | 0x11D252 | 240 × 160 |
| Mt. Crenel’s Base | MtCrenel | 4 | 0x11C598 | 1008 × 480 |

The importer reads the exit lists at 0x13A7F0, bordering room origins, actor lists, tile entities and conditional changes from room initialization (`proof/assets/GBA-assets/tmc-master/src/roomInit.c`). Its 231 actor, object, manager and hint records include optional content outside the playable route. The [runtime](../src/road.js) applies ground-layer changes and uses separate 3D meshes for doors, bombable rocks, the tunnel wall and the bean. The cave wall record contains six ground and three upper tiles. The two water-bank cells stay solid when filling the bottle.

The independent test checks the cartridge identity, all 9,010 new collision cells across the six two-layer maps and Belari’s separate byte grid, 40 masks and both player lookup tables. It also checks ladder approaches, the cave opening, bank and dry and grown vine states. The [terrain code](../src/terrain.js) tests a point against the mask. Traversal adds actor checks, explicit thresholds for interiors, the opened tree and the western hill ladder. The gameplay test (`proof/src/crenel-route-test.cjs`) covers these transitions. Full sprite hitboxes and every optional exit are outside this comparison.

Run `python src/crenel_rom.py` after rebuilding the base maps. Then run `python src/crenel-town.py`, `node src/text.cjs` and the [verification commands](MountCrenel.md#source-and-verification).

## Deepwood Shrine

[Floor and room index](Deepwood.md#data-and-fidelity) · USA tile atlas (`proof/src/shrine-reference.png`) · 3D comparisons (`proof/src/shrine-comparison.png`) · Dungeon map (`proof/src/shrine-map.png`)

`proof/src/shrine_rom.py` adds the two tile and collision layers for area 0x48 and the separate boss area 0x49. The [game](../src/shrine.js) samples the normal player masks, switches layers on stairs and elevated crossings, and checks puzzle objects before accepting motion. [shrine-art.js](../src/shrine-art.js) uses the same room origins for the surfaces and props. The inventory reads the separate two-bit floor map pixels. [Room 19 (slot 0x13)](Deepwood.md#room-d19-in-the-usa-rom) has two doorway tiles but no adjoining room or transfer into it.

## Room selection

| Browser location | Header and decimal index | Source size in pixels |
| --- | --- | --- |
| [Home entrance, workshop, bedroom](Home.md) | HouseInteriors2 16, 17, 21 | 240 × 160 each |
| South Hyrule Field | HyruleField 1 | 1008 × 688 |
| Town after the ceremony | HyruleTown 0 | 1008 × 960 |
| Festival | HyruleTown 1 | 400 × 960 |
| Castle road | HyruleField 6 | 1008 × 800 |
| Castle Garden and ceremony | CastleGarden 0 | 1008 × 528 |
| Castle guest room | HyruleCastle 4 | 272 × 240 |
| Assembly | HyruleCastle 2 | 272 × 352 |
| [Gallery and entrance on departure](DeepwoodWalkthrough.md) | HyruleCastle 1 and 0 | 496 × 528 and 432 × 592 |
| Lon Lon Ranch before Deepwood Shrine | HyruleField 5 | 720 × 960 |
| Eastern Hills south and center | HyruleField 2 and 3 | 480 × 208 and 480 × 256 |
| Eastern Hills north | HyruleField 4 | 480 × 544 |
| Minish Woods | MinishWoods 0 | 1008 × 1008 |
| Forest trail | MinishPaths 0 | 240 × 800 |
| Village and east bank | MinishVillage 0 and 1 | 1008 × 1008 and 480 × 416 |
| Elder and west passage | MinishHouseInteriors 0 and 1 | 240 × 160 each |
| Abbey | MinishHouseInteriors 2 | 464 × 256 |
| Red, green, blue and side houses | MinishHouseInteriors 3–6 | 256 × 160 each |
| Shoe and pot houses | MinishHouseInteriors 7 and 8 | 240 × 160 and 240 × 240 |
| Barrel house | MinishHouseInteriors 9 | 240 × 368 |
| Shrine approach | DeepwoodShrineEntry 0 | 240 × 240 |
| Shrine entrance | DeepwoodShrine 11 | 336 × 272 |

The [castle entrance](Castle.md) leads from (504,56) on the field to (504,520) in the garden. On leaving the castle, cross North Hyrule Field to the east at y = 632, take the south exit from Lon Lon Ranch at x = 312 and descend the eastern steps. The bridge at y = 424 continues into the woods. Both southern hill sections are reachable on a detour. The west crossing to South Hyrule Field is used on the return trip. See the [walkthrough audit](DeepwoodWalkthrough.md) for the temporary worksite and first-visit enemies.

## 3D placement

[Room setup](../src/world.js) checks the selected room dimensions against the ROM. [Terrain loading](../src/terrain.js) copies the original collision bytes into a fresh buffer. All scenery is placed before the chapter spawns actors, so changing a mesh never changes an actor's position or introduces a new collision box.

| Element | How placement works |
| --- | --- |
| [Ground](../src/ground.js) | Reads tile IDs and types. Batches surfaces by LA texture, adds vertical cliff faces, lowers water and animates a second water texture. The same triangle heights guide walking and scenery placement. |
| [Outdoor structures](../src/architecture.js) | Fits models to measured footprints, aligns entrances to the map and detects spans of bridge tiles. The home door is at x = 41 tiles. The shrine entrance is at column 28, row 37. The town market moves 19 columns east in the full town room. |
| [Plants and barriers](../src/nature.js) | Uses canopy markers from the upper layer and plant, fence and rock IDs from the lower layer. Foliage keeps its grid index for sword cuts. Loose rocks keep their own meshes and collision until pickup. |
| [Castle Garden](../src/court-scenery.js) | Places the LA castle, fountains, walls, hedges, crystal plinths, flowers and stairs around the open central path. USA reference (`proof/src/court-reference.png`) · Route comparisons (`proof/src/castle-road.png`). |
| [Indoor rooms](../src/interiors.js) | Places cutaway walls, door gaps, stairs, lamps, beds, tables and workshop furniture in tile coordinates measured from the reference. |
| [Village and approach](../src/village-scenery.js) | Builds the path, village, cutaway houses, abbey and shrine approach in the same 16-pixel units. Compare layouts (`proof/src/village-comparison.png`). |
| [Rendering](../src/assets.js) | Uses instanced meshes for repeated static parts. Large groups are split into ten-tile sections for camera culling. A small opening in foreground scenery keeps Link visible. |

The game uses the decoded room PNGs only in comparison views. The inventory map is a separate menu graphic. The test harness projects them into the same view as the 3D scene. Compare interiors and Eastern Hills (`proof/src/rooms.png`), field, town, castle and forest (`proof/src/outside.png`), home (`proof/src/home3d.png`), castle (`proof/src/castle3d.png`) and festival (`proof/src/comparison.png`).

## Script landmarks

| Sequence | Source positions in pixels | Evidence |
| --- | --- | --- |
| Zelda visits Smith | (488,272) through (576,552) to (656,392) | Arrival (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/intro/script_ZeldaMoveToLinksHouse.inc`) |
| Zelda waits outside | (488,384), (504,200), (488,40) | Field (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/intro/script_ZeldaOutsideLinksHouse.inc`) |
| Town stops | (160,608), (120,424), (280,456), (248,624) | Festival (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introTown/script_ZeldaIntroTown.inc`) |
| Scrub encounter | (592,560) | Castle approach (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introBusinessScrub/script_080157AC.inc`) |
| Vaati enters | (504,560) to (504,208), then (472,168) after the chest opens | Ceremony route (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introCeremony/script_VaatiIntroCeremony.inc`) |
| Castle Maid | (88,80) on arrival | Guest room (`proof/assets/GBA-assets/tmc-master/data/scripts/hyruleCastle/script_CastleMaid.inc`) |
| Ezlo encounter | (520,712) and (928,416), with camera at (904,360) | Woods (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/ezlo/script_Npc4EEzloCutscene.inc`) |
| Rescue Octoroks | (856,360) and (952,360) on either side of Ezlo. The cutscene and battle records agree at USA offsets 0xF4D80, 0xF4D90, 0xF51F0 and 0xF5200. | Attack comparison (`proof/src/test.html#volley-compare`) |
| First portal | (920,944) and (896,944) | Approach (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_08012C98.inc`) and exit (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_EzloTalkMinishPortal.inc`) |

## Minish Woods borders

Original screenshot and local game (`proof/src/woods-banks.png`) · Four USA map comparisons (`proof/src/woods-rims.png`) · Bank test (`proof/src/woods-banks-test.cjs`)

The red crosses in the original screenshot (`proof/src/woods-bank-reference.png`) are just north of the southwest bridge. Using zero-based metatile coordinates, columns 1 and 2 in rows 56 through 58 contain solid forest ground. The walking lane to their east spans columns 3 through 5. Turn west at row 60 to follow the bridge toward Eastern Hills.

[Ground rendering](../src/ground.js) traces the edge of type 427 with ground collision code 15 throughout Minish Woods. The bevel rises only inside blocked terrain. It shares vertices with the bank of the pool. The lip blends the Link’s Awakening Field wall and forest textures. The shrine entrance, cottage and hidden path under tile 794 keep separate surfaces. The scenery leaves the walkable height grid, enemy routes and ROM masks unchanged.

[Forest scenery](../src/nature.js) adds low canopies, stones, ivy and flowers. The red mushroom cluster marks the southwest turn. These static plants stay separate from cuttable grass. The game skips the loose rock model for any bomb stone whose saved tile has already been cleared. [Bridge construction](../src/architecture.js) places the end posts inside the blocked quarters of 973 and 965. At the southwest bridge these points are (2.25, 59.25) and (2.25, 61.75).

Run `node src/woods-banks-test.cjs` to check the full woods collision array, visible bank heights, walking lane, bridge posts, tiny tunnel, restored bomb stones and southwest exit. Open `src/test.html?banks#road` for the supplied crop next to the current game. The camera matches the original water and log positions with the interface hidden on the right. Open `src/test.html?sheet=3#road` for the corresponding cartridge layouts.

## Terrain height

Outdoor comparisons (`proof/src/outside.png`) · Interiors and hills (`proof/src/rooms.png`) · Minish Village and shrine (`proof/src/village-design.png`)

The USA room data fixes the horizontal layout, collision layers and actor coordinates. The 3D elevations are inferred from the cliff edges, steps, ladders and other visible landmarks. [ground.js](../src/ground.js) samples half-tile intervals, using the same northwest to southeast diagonal as the rendered faces. `groundBase` places scenery. `groundHeight` adds walkable surfaces such as bridge decks and fallen logs. Link, NPCs, shadows, thrown rocks and click destinations use these heights. The stump and lily pad have separate support rules.

| Landmark | Height in world units |
| --- | --- |
| Steps below Link’s home at x = 41 | 0.94 at z = 29, descending to 0 at z = 32 |
| Central Eastern Hills terrace | 1.06 |
| Fallen logs in Minish Woods | Up to 0.32 above the underlying ground |
| Intact bridge decks | 0.04 |

The Eastern Hills barrier occupies (16,27), (16,28), (17,28) and (17,29). These rocks separate the southern detour from the direct route between the ranch and the Woods. Approach at normal size and press **E**. Lifting clears only the selected cell. Swords leave rocks intact. The game restores scenery and collision from room data when re-entering.

## USA extraction

The extractor (`proof/src/extract_gba.py`) accepts a local GBA file matching `proof/assets/GBA-assets/tmc-master/tmc.sha1`, b4bd50e4131b027c334547b4524e2dbbd4227130. It reads the cartridge without modifying the ROM or the disassembly. Run from the workspace root with Python 3, NumPy and Pillow. The local Blender Python installation works with src/deps.

```powershell
$python = 'C:/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe'
& $python src/extract_gba.py
& $python src/court_rom.py
& $python src/journey.py
```

The garden extractor (`proof/src/court_rom.py`) writes [court-rom-data.js](../src/court-rom-data.js). It checks the header at 0x11C5A4, the field exit at 0x134C88 and Vaati’s path on the collision grid.

Source offsets (`proof/assets/GBA-assets/tmc-master/assets/map.json`) and graphics offsets (`proof/assets/GBA-assets/tmc-master/assets/gfx.json`) locate the LZ10 streams and palettes. The importer expands 16 × 16 metatiles into four 8 × 8 tiles, resolves flips and palettes, and stores the available layers, types, collision bytes and a composite PNG per room in [maps.js](../src/maps.js). Town graphics use the regional banks (`proof/assets/GBA-assets/tmc-master/src/manager/hyruleTownTileSetManager.c`) selected per tile for a wide viewport. See the atlas (`proof/src/atlas.png`), hills (`proof/src/hills.png`) and festival comparison (`proof/src/comparison.png`).

## Collision and actors

[Terrain logic](../src/terrain.js) tests the player's ground point against bottom-layer collision codes. The extractor verifies the type table and collision-type-zero lookup against the ROM and reads the eight pixel masks at 0x133918. Click navigation searches four-pixel cells. Doors, stairs, the central ladder, shrubs and four breakable tiles at 0xF76C8 have browser rules. Sword cuts clear the matching foliage collision and play the leaf effect. [Rock handling](../src/rocks.js) keeps the four barrier cells separate from those cuts.

Entity headers (`proof/assets/GBA-assets/tmc-master/data/map/entity_headers.s`) identify scripts for 65 records across eight lists. The extractor checks positions and parameters against the disassembly. The 26 delayed festival records start at 0xEF7C0. [Festival assignments](Assets.md#picori-festival) list room pixels and message IDs. The crowd uses the same coordinates and [chapter logic](../src/chapter.js) reads the starting facing direction for townspeople, travelers and children from the actor record. Townspeople use the 21 message IDs at 0x10B790. Brocco uses festival message 0x10 from `proof/assets/GBA-assets/tmc-master/src/npc/brocco.c`. The list at 0xF51D0 contains one manager record and an end marker. The two Octorok cutscene objects come from the separate 0xF4D70 list.

Route records (`proof/src/route_data.py`) add 131 entity records, 38 exits, the two moving lily paths and the player collision tables. Village graphics (`proof/src/minish-reference.png`) use all five streamed banks. The 28 rooms have 28 bottom and 17 top grids. Minish house interiors include standalone collision maps.

From the stump onward the runtime uses the USA player tables at 0x82DC and 0x833C and the 40 masks referenced at 0x823C. Link can travel inside the log and through the concealed north passage. The live path applies special tiles from `proof/assets/GBA-assets/tmc-master/src/object/macroAcorn.c` and `proof/assets/GBA-assets/tmc-master/src/object/giantLeaf.c`. See pond (`proof/src/water.png`), log (`proof/src/hollow-log.png`), village (`proof/src/village-outdoors.png`) and house (`proof/src/village-houses.png`) comparisons.

The two children blocking the road (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introTown/script_KidIntro2.inc`) leave their first positions when the drawing sets `MACHI_01_DEMO`. Their second placements (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introTown/script_KidIntro3.inc`) then appear north of the square with the same models. Pina’s script (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introTown/script_PinaIntro.inc`) uses the same flag to change her greeting.

## Accuracy limits

The comparisons check alignment against decoded map layers. Room sizes, coordinate conversion and the imported collision grids are unchanged. LA buildings, furniture and tree canopies differ in silhouette and scale from the sprites. The height of cliffs, terrain material choices and some landmarks are fitted visually. The browser uses its existing point collision test, scripted transitions and selected tile overrides. Original hitboxes, layer switching, animated tiles, conditional spawns and room initialization routines remain only partially implemented.
