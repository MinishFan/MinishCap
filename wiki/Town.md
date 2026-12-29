# Hyrule Town after Deepwood Shrine

After the first fusion, leave south, take the fifth Piece of Heart from the hollow tree and re-enter town. A tap toward Stockwell’s shop, the dojo or the guard now leads into town from the arrival tile. A deliberate tap at the south exit still returns to the field. Compare the arrival and the guard’s challenge (`proof/src/crenel-approach-comparison.png`).

Stockwell sells the larger wallet for 80 Rupees. With that wallet you can save 300 Rupees for the regular Boomerang. Throw it immediately (`proof/src/crenel-optional-comparison.png`) in town or on the road to Mt. Crenel. The return flight is automatic. Removing the market dust with the Gust Jar now lets Beedle set up his stall when the story advances. Optional trip checks (`proof/src/crenel-optional-test.cjs`)

[Play locally](../src/index.html) · [Walkthrough](README.md) · [Minish Village](Village.md) · South bridge comparison (`proof/src/town-bridge.png`) · Tree, dojo and west gate comparisons (`proof/src/road-town.png`)

## Games and Kinstones in the local build

[Anju’s Cuccos](TownCuccos.md) · [Simon’s battle](TownDream.md) · [Carlov, Borlov and the phonograph](TownGames.md) · [Fusion partners and rewards](TownFusions.md)

Version 11 includes the activities below.

## Houses, shops and market stalls

[Doorway inventory](TownDoorways.md) · Shop and dojo comparisons (`proof/src/town-shops.png`) · Street comparisons (`proof/src/town-fronts.png`) · [Rem’s counter and ladder](Boots.md#shop-counter-and-workbench)

[Version 8](Release.md) includes [the town interiors and Minish routes](TownInteriors.md), with different access conditions before the takeover and after the Fortress of Winds. The [doorway inventory](TownDoorways.md) gives the USA coordinates. See the [limits of this build](TownInteriors.md#limits-of-this-build) for unavailable activities.

* **Shops and houses.** The 10 festival exteriors and 24 later exteriors follow the USA footprint of each building. The west row has one east-facing building for Rem. His boot sign appears on that building when the story calls for it. Link can walk behind roofs, and the narrow gaps by the dojo and the northeast house remain open for Minish Link.
* **Market.** Approach a seller from the front of the counter. Brocco, Beedle and Pina keep their original positions. Each table covers the solid three-tile strip, leaving the corners and the middle lane clear. Pina’s till stands on the blocked square to her west during the raffle. The rugs, tables and goods sit at separate heights. Epona and the milk cart block their own positions when Malon arrives. Loading an old save inside one of the new obstacles places Link on the clear side. Valid saves keep their coordinates.
* **Dojo.** Enter at (312,904) and return to (312,924). The six weapon racks attach to the walls at the furniture coordinates. Swiftblade stays at (120,40). The training floor stays clear, and each wall panel and the door sill have a single visible surface.
* **Rem’s shop.** Enter from the east at (376,528) and return to (392,528). At Minish size, leave the pot through the gap on its east side. Use the small steps from below, speak with the three shoemakers and take the ladder back. The pattern sheet, trim and stitching sit above the work surface in both quest states.

### Verification

The building test (`proof/src/town-houses-test.cjs`) samples six heights along each wall and checks the two doorways and reload positions. The market test (`proof/src/town-market-test.cjs`) compares the tables to the half-tile masks, walks to each counter, checks the raffle prompt and exercises save recovery. It also checks the actual horizontal terrain triangles in both town layouts, the dojo, Rem’s shop and the workbench for overlapping area at the same height. A shared edge is allowed.

The dojo test (`proof/src/dojo-test.cjs`) checks all 46,080 pixel centres, the sill and the wall panels. The shop test (`proof/src/rem-collision-test.cjs`) checks Rem’s furniture, the pot and ladder, and all three helpers before and after the reward. Run each file with Node. For the visual comparison open shops (`proof/src/test.html?townShops=1#road`) or exteriors (`proof/src/test.html?townShops=2#road`) in a browser. Each row uses the same camera centre as its USA reference.

## South entrance bridge

Walk straight north from South Hyrule Field to go **under** the bridge. Link and his shadow disappear behind the planks and reappear on the market side. After the first Kinstone event, turn east or west at the crossroads and head south to either ramp. Walk across or tap the planks to take the upper route. The festival's stalls close off parts of the side streets during the earlier visit.

The [bridge](../src/town-bridge.js) uses the USA lower road and the upper deck independently. The horizontal slope tiles (`proof/assets/GBA-assets/tmc-master/src/collision.c`) 1112 through 1115 mark the side approaches. The half-width collision masks constrain the road below. Its centre is at x = 200 pixels during the festival and x = 504 pixels in ordinary town. The deck spans y = 856 through 879 pixels. Saved games remember which path Link is on. The 3D grades and headroom are fitted to LA's ObjHookBridge planks, StoneWall, StonePillar and WoodFenceSingle meshes.

The Postman (`proof/assets/GBA-assets/tmc-master/src/npc/postman.c`) uses the upper route between (392, 872) and (616, 872) and the lower route between (504, 808) and (504, 968). He can pass directly above or below Link. The Hurdy-Gurdy Man's tutorial still begins on the north side.

Replay the four comparisons (`proof/src/test.html?townBridge#road`). Run `node src/town-bridge-test.cjs` to check the two paths, camera obstruction, shadow height, saved layer, pointer routes and all four Postman directions. This passed alongside `node src/crenel-town-test.cjs` and `node src/outdoor-borders-test.cjs`.

## Wind Crests and the hollow tree

Previous views (`proof/src/crest-before.png`) · Updated views (`proof/src/crest-reveal.png`) · Replay the comparison (`proof/src/test.html?crests#road`)

Read the monument to uncover a golden spiral. It stays on the ground after the explosion and when the room reloads. The monument script (`proof/assets/GBA-assets/tmc-master/data/scripts/npc/script_Windcrest.inc`) waits 60 frames before Ezlo speaks. The [3D inlay](../src/road.js) follows the spiral in the nine earth tiles using the bevel profile and texture of LA’s ObjDungeonCollapseTileLv01. It carries the original warp index and leaves the activated spot walkable.

The first fusion cuts to South Hyrule Field at the tree at (928, 552). The ordinary tree trunk used to hide the event. A separate crown, paired roots and crossed thorn branches now show the seal. The world event (`proof/assets/GBA-assets/tmc-master/src/worldEvent/worldEvent7.c`) removes the thorns in a white flash and holds the open entrance for 120 frames. Enter the hollow from the south to find the Piece of Heart. The USA reference panels show static layers. The thorn objects (`proof/assets/GBA-assets/tmc-master/src/object/treeThorns.c`) appear only in the live scene.

Run `node src/crenel-town-test.cjs` to check the Wind Crests in Minish Woods, South Hyrule Field and the Cave of Flames approach at (152, 248), their first and subsequent messages, the two stages of the fusion and the saved hollow tree entrance.

## Route to Trilby Highlands

1. Enter Hyrule Town from South Hyrule Field and walk north under the bridge. The Hurdy-Gurdy Man and three children approach automatically. After receiving the Kinstone Bag, choose **Yes** to continue or **No** to hear the directions again.
2. Stand in front of the Hurdy-Gurdy Man and press **←** or **Interact**. Choose **Fuse**. Cancelling leaves the blue piece available. The first fusion opens the hollow tree in southeast South Hyrule Field. Return there for an optional Piece of Heart, or keep going through town.
3. Enter Swiftblade’s school southwest of the bridge. Talk to him and choose **Please**. After his demonstration, hold **Space** or the sword button until the sword charges, then release it. A quick swing does not earn the Tiger Scroll. Talk to Swiftblade again during practice for a reminder.
4. Take the road northwest to the west guard. Talk to him **before** demonstrating the Spin Attack. Release a charged swing near him, wait for him to step aside, then walk west into Trilby Highlands.

The west gate rail (`proof/src/borders-town.png`) spans the guard’s full four-tile lane. It retracts as the guard steps aside. The posts remain at the sides after the gate opens, including when you reload a later checkpoint. The flower beds, south bridge handrails and stone edges use the [active collision masks](Maps.md#outdoor-borders) in both versions of town.

The local [chapter menu](../src/game.js) has checkpoints for **Back in Hyrule Town**, **The Spin Attack**, **The west gate** and **Trilby Highlands**. Replaying a checkpoint before earning the scroll or opening the gate restores that earlier state. **Resume furthest progress** returns to the latest unlocked point.

## USA records and saved progress

The [town controller](../src/crenel-town.js) uses the normal Hyrule Town room, `returnTown`. The room initializer (`proof/assets/GBA-assets/tmc-master/src/roomInit.c`) loads the first Kinstone sequence after `LV1_CLEAR` if Link lacks the bag. UpdateGlobalProgress (`proof/assets/GBA-assets/tmc-master/src/gameUtils.c`) selects progress 2 at this point. The room importer (`proof/src/crenel_rom.py`) filters the delayed actor list at `0x080EF0B0` using bit 2. The festival uses a separate room and cast.

Positions below are room pixels. Persistent flags live in `dungeon.road`.

| Scene | Script and coordinates | State |
| --- | --- | --- |
| South bridge | First Kinstone orchestrator (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/kinstones/script_Npc4EFirstKinstone.inc`) centers the trigger at (504, 824). Hurdy (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/kinstones/script_HurdyGurdyManFirstKinstone.inc`) and the three children (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/kinstones`) start in list `0x080EE8AC` and finish at (504, 808), (520, 824), (504, 840) and (488, 824). | `kinstone` records the bag. Before fusion, reloading restores the circle around Link. |
| First fusion | The bag grants piece 0x72 (`proof/assets/GBA-assets/tmc-master/src/itemUtils.c`). It matches Hurdy’s 0x32, both shape 15. World event 58 (`proof/assets/GBA-assets/tmc-master/src/gameData.c`) clears the two thorn tiles (`proof/assets/GBA-assets/tmc-master/src/object/treeThorns.c`) at the tree entrance (928, 552). The reveal (`proof/assets/GBA-assets/tmc-master/src/worldEvent/worldEvent7.c`) holds for 120 frames. | `fused` opens the entrance and ends the bridge encounter. `treeHeart` records the optional reward separately. |
| Swiftblade | The door at (312, 904) enters `HouseInteriors4_Swiftblade`. The trainer (`proof/assets/GBA-assets/tmc-master/data/scripts/npc/script_BladeBrothers.inc`) stands at (120, 40). The player script (`proof/assets/GBA-assets/tmc-master/data/scripts/npc/script_PlayerAtBladeBrothers.inc`) moves Link to (120, 80). | `training` enables the practice swing. A successful demonstration awards the scroll, clears `training` and sets `spin`. |
| West gate | GuardWest (`proof/assets/GBA-assets/tmc-master/data/scripts/hyruleTown/script_GuardWest.inc`) starts at (24, 264), follows the open lane and checks the spin within region `0x4040`. After the demonstration he returns to (24, 264). | `guardTalk` lasts until Link leaves the street. Speak to the guard again after returning. Passing the test saves `gate` permanently. |

## Other conversations

The dialogue importer (`proof/src/crenel-town.py`) reads the USA dialogue selectors and uses the translated message groups (`proof/assets/GBA-assets/tmc-master/translations/USA.json`). The NPC dialogue routine (`proof/assets/GBA-assets/tmc-master/src/npcUtils.c`) distinguishes persistent local flags from room flags that reset on entry.

| Characters | Current behavior |
| --- | --- |
| Townsfolk, teacher and children | Ten townsfolk, three children and the teacher use their ROM positions and progress-specific replies. Six more children run between the schoolyard targets (`proof/assets/GBA-assets/tmc-master/data/scripts/hyruleTown/script_Kid3.inc`). They have no talk command. |
| Pina, Brocco and the Castle Maid | They alternate their two town replies during the visit. The east and north guards also respond to Link. |
| Postman (`proof/assets/GBA-assets/tmc-master/data/scripts/hyruleTown/script_Postman.inc`) | On a new visit after the first fusion he starts at (504, 472), runs south toward (504, 648) and follows the delivery routes (`proof/assets/GBA-assets/tmc-master/src/npc/postman.c`). The cartridge supplies 63 coordinate entries and 67 route programs. He stops for Link and gives the first town response, group 64 message 12. |
| Anju (`proof/assets/GBA-assets/tmc-master/data/scripts/hyruleTown/script_Anju.inc`) | Talk to her at (856,888). Accept the [Cucco challenge](TownCuccos.md) and return two birds in 25 seconds to win the first round. Ten rounds lead to a Piece of Heart. |

The first visit focuses on the Spin Attack and first fusion. Come back after the Fortress for the [rental fusions, shop visits and library route](TownInteriors.md). After the takeover, look for the Postman’s blue half and [bring Marcy to the post office](TownFusions.md).

## Models and verification

The town reuses [Echoes of Wisdom festival rigs](Assets.md#picori-festival). The Hurdy-Gurdy Man uses HylianM025 with the bag attached to his spine. Swiftblade uses HylianM020 with a sword at his waist. The Postman uses HylianM021 with a folded map as his delivery, and Anju uses HylianF002. Their shared motion source is `_RetargetingHylian`. The Cucco and chick use Link’s Awakening `NpcCucco` and `NpcBirdOrange` with their own rigs. The tree thorn branches combine the original `ObjCactus` thorn with `WoodFenceSingle`. The first fusion uses the two USA menu sprites and their joined image.

To refresh these local files after changing source data, run the following from the local `proof/` directory using the [asset conversion environment](Assets.md#rebuilding). The commands leave the extracted release and Site unchanged.

```powershell
python src/crenel_rom.py
python src/crenel-town.py
node src/text.cjs
node src/crenel-town-test.cjs
```

The town regression test (`proof/src/crenel-town-test.cjs`) walks through the bridge trigger, tutorial repeat, save and reload, cancellation and successful fusion, dojo, declined and repeated training, short and charged swings, gate challenge, chapter replay and exit to Trilby. It also checks the Postman’s first stop and both Anju response paths.
