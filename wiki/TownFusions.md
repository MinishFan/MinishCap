# Hyrule Town Kinstone fusions

[Town walkthrough](Town.md) · [Games and rewards](TownGames.md) · [All 100 fusion IDs and test coverage](OptionalFusions.md) · Town comparisons (`proof/src/town-fusion-comparison.png`) · Field comparisons (`proof/src/town-fusion-rewards.png`)

## Kinstone Bag

Open **Inventory → Story items** and select the **Kinstone Bag**. The number on the bag counts every unspent half, including the Hurdy-Gurdy Man’s first piece and all golden pieces. The heading tracks completed fusions out of 100. For example, **4 pieces (3 golden)** means you have one ordinary half and three golden halves.

The bag points you to the matching [Castor Wilds statues](WindFusion.md#opening-the-southern-passage), the stone door in Veil Falls or the pinwheels in Cloud Tops. Each match uses only its own half. You keep the same bag when it’s empty.

## Finding partners

Complete the Hurdy-Gurdy Man’s first match on the south bridge. When a resident shows a Kinstone half, stand near them and press **←** or tap **Fuse**. Use **Interact** for ordinary conversation. For animals and Minish partners, shrink first. The usual conversation choices are still available for the carpenter and the three Oracles at the inn.

If the shape matches, choose **Fuse** to spend one piece. A cancellation or a missing half leaves the bag unchanged. Some partners are willing to fuse only on certain visits. A pending offer follows the partner across rooms and saves. When two people offer the same match, completing it with one frees the other to offer another available piece. The map highlights the result. Unclaimed rewards have a turquoise marker.

| Partner or event | Where to look | Result |
| --- | --- | --- |
| Postman, 44 | After the takeover, intercept his route starting at (504,472). Bring blue piece 113. | Stamp gets an idea. Marcy appears at (104,56) in the post office. Order a Swordsman Newsletter for 200 Rupees. Return after learning a sword skill to read it. |
| Ranch Goron, 51 | At (136,872) on Lon Lon Ranch before fusion 41, then in [Goron Cave](GoronCave.md). Bring blue piece 114. | The merchant arrives in town and sets up at (544,504) when the market roster allows it. [Stock and prices](TownGames.md). |
| Oracles and carpenter, 27 and 11 | Start in the inn’s west wing. Talk to Gorman after the first match. | [Rent the houses](TownInteriors.md) and choose tenants. The Oracles can offer separate later matches from global progress 7. |
| Child or Town Minish, 75, 87 and 62 | After the Fortress, follow the partner’s offers in order. | Three moving leaves in Castor Wilds. Each match adds one leaf. |
| Teacher and shared matches | Look for a willing partner and check the shape. | Treasure chests, golden enemies and terrain changes appear at the recorded destinations. |
| Graveyard ghost, 49 | This partner is outside Hyrule Town at global progress 6. The ghost in town is a different actor. | Unlocks [Borlov’s second level](TownGames.md). Its gate was tested with an advanced save. |

## Returning from a world event

The Postman checks for the Kinstone Bag on entry, as in the USA `script_Postman.inc`. The tutorial awards it after that check. If you save with the bag and reload before making the first match, the Postman starts his route. Once the procession leaves, the four actors and the fusion prompt clear the bridge.

After Stamp’s scene, the carpenter’s visit to Mutoh or Gorman’s postgame construction, the Postman resumes his route. Residents keep their current offers and the guard remembers a request to demonstrate the Spin Attack. The Goron Merchant at (544,504) uses the same model as in fusion 51. A cutaway preserves each unsold half and leaves a sold-out rug empty. Leave town and return after the next required milestone to restock it.

## Data and coverage

The importer (`proof/src/town-fusion.py`) reads 109 actor records covering 59 town and connected-room partner IDs plus one ranch partner. It reads the 18 shared matches at `0xCA11C`, eight piece shapes, original halves and completed sprites, and 37 world-event records including the tutorial, rental events and Borlov’s external unlock. The [runtime](../src/town-fusion.js) uses the USA minimum progress, willingness percentage, offer sequence and three dialogue references for each partner. Groups 13 and 71 supply the conversations. Stamp and the merchant use group 14 in their arrival scenes. The extended importer (`proof/src/fuser.py`) supplies the full 119 partner rows, all 100 event headers and 51 further actor records, including delayed NPCs, walls and Scrubs. The matching code restores the original speaker after a remote scene rebuilds the room. The browser uses its own random stream.

The inventory reads ordinary pieces from the road and Cave of Flames collections. It checks each Castor Wilds chest against its statue and counts King Gustaf’s piece until the Veil Falls door opens. Cloud Tops already removes each matched piece from its collection. Existing saves need no conversion.

Marcy’s queue checks the eight skill slots at `0xD64F8` and delivers one available issue per visit. Spin Attack is the learned scroll on the current story route. Later issues were checked with additional skills set in the test.

The game applies the recorded terrain changes at the ranch, South Hyrule Field, Trilby Highlands, Lake Hylia and Minish Woods. The thorn pairs use the two original partial collision tiles. Chests on connected maps use the USA reward and coordinates. See [Optional Kinstones](OptionalFusions.md) for all 100 IDs, the extra rooms and the scope of the destination checks.

After match 15 the South Hyrule Field teleporter at (584,264) leads to [Wind Tribe Tower](CloudTops.md#wind-tribe-and-gregal) at (184,88). Visit before reaching the tower from Cloud Tops to help Gregal. For match 25, return to Nayru from global progress 7 after the rental match and bring piece 111. Her [Royal Valley butterfly](OptionalFusions.md#joy-butterfly-in-royal-valley) grants faster swimming.

## Verification

Eleven checkpoints from a completed adventure were checked at 1280 × 768 and 390 × 844. Each showed one bag. Matching the three statues brought the count from four pieces down to one. The final save showed 96 pieces, 100 completed fusions and the Tingle Trophy.

With `PICORI_RELEASE` pointing to `src`, the local `proof/src/fusion-cast-test.cjs` compared 25 returns with fresh room loads. The checks cover visible actors, solid objects, enemy records and scenery, allowing the scripted follow-up conversations for Percy, the carpenter and the Oracles. They include the seven Goron reveals and five beanstalks. The previews left the visit flags for Goron Cave and Veil Falls Top unset.

`proof/src/fusion-cast-vendor-test.cjs` checked the merchant’s 48-bone rig and 120-frame idle motion, walked up from both sides, declined a sale and bought each of the three halves. The paired views in `proof/src/fusion-cast-pass2.png` show the Postman and the merchant’s stall with and without stock at the same camera angle.

- ROM comparison (`proof/src/town-fusion-rom-test.cjs`) reads the cartridge independently and checks both actor formats, coordinates, offer order, messages, matching halves and event references.
- Partner coverage (`proof/src/town-partners-test.cjs`) checks 64 fuser IDs across 30 locations, including the 60 original partners, the Lake Woods Cave wall and Dampé, Spookter and Gina in [Royal Valley](RoyalValley.md). It forces willingness for the town groups to isolate the story gates.
- Fusion census (`proof/src/town-fusion-coverage-test.cjs`) checks the USA range, plays 39 ordinary matches using individual fixtures and tests the nine connected chests through export and reload.
- Gameplay checks (`proof/src/town-fusion-test.cjs`) cover missing pieces, cancellation, shared offers, the Postman’s return, Marcy, all eight issues, the ranch merchant, chests and terrain. Save tests (`proof/src/save-files-test.cjs`) check import and export.
- Lily pads (`proof/src/town-lilies-comparison.png`) · Golden Octorok (`proof/src/town-dream-comparison-84.png`) · Golden Rope (`proof/src/town-dream-comparison-85.png`) · Castor Wilds butterfly (`proof/src/town-dream-comparison-16.png`) · Wind Ruins butterfly (`proof/src/town-dream-comparison-32.png`)

## Castor Wilds lily pads

Fusions **75**, **87** and **62** independently add moving leaves at **(88,152)**, **(40,232)** and **(200,776)**. Minish Link can walk or tap onto a docked leaf or use **Ride lily pad** from either shore. The ride follows the USA pauses, turns and return path. Full-size Link remains subject to ordinary marsh rules.

`src/town-lilies.js` uses LA `LotusLeaf` and the three small-lilypad actors at `0xFED58`. The USA `gLilypadRails` records at `0xFED98` run independently of the large Gust Jar pads inside the passage. The 8-pixel support radius applies only over the marsh. A save taken while standing on a leaf keeps its phase and the last dry recovery point.

`node src/town-lilies-test.cjs` compares each step to the ROM, checks the unchanged ground masks, exercises the six banks and restores a mid-ride save. The comparison view is `src/test.html?cucco&lilies#road`.

## Golden enemies from town fusions

| Fusion | Destination | Enemy | USA position |
| --- | --- | --- | --- |
| 84 | Wind Ruins, room 5 | Golden Octorok | (248, 216) |
| 85 | Eastern Hills | Golden Rope | (120, 440) |
| 86 | Minish Woods | Golden Octorok | (328, 184) |

Completing the corresponding fusion activates the enemy on the next visit. The Octoroks aim three rocks in succession. The Rope winds up for eight frames and alternates forward and sideways rushes in ten-frame intervals. Running into a wall along its original heading ends the charge. The USA cooldown is 90 frames.

Both species use 64 health units and the ordinary road hit system, with four units per basic hit. The models retain the supplied Octorok and Rope skeletons, textures and motions, with a gold palette on each individual actor. Their death sets the persistent fusion result and drops one silver Rupee worth 100. Collect it before leaving. Defeated golden enemies stay gone across reloads and player deaths.

`node src/town-golden-test.cjs` checks all three events before and after the fusion, exact placements, projectile volleys and rushes that can damage Link, the loose pickup, its value and persistent defeat. Use `test.html?dream=84#road` through `?dream=86#road` for the map comparisons.

## Joy Butterflies from town fusions

| Fusion | Destination | USA position | Permanent reward | Item message |
| --- | --- | --- | --- | --- |
| 16 | Castor Wilds | (424, 520) | Dig faster with the Mole Mitts | 5:113 |
| 25 | Royal Valley (`proof/src/town-dream-comparison-25.png`) | (56, 216) | Swim and stroke faster | 5:114 |
| 32 | Wind Ruins, room 0 | (40, 136) | Shoot again sooner with the Bow | 5:112 |

After completing the fusion, approach the Joy Butterfly or pull it in with the Gust Jar. It flutters near the original flower patch until caught. Each catch sets one persistent flag. It can’t award the same upgrade on a later visit.

`src/town-butterfly.py` exports the supplied LA `ObjButterfly` mesh, texture, 13-bone rig and `wait_move` clip. The actors come from the USA fusion records. The flight changes course every 32 frames at one of two ROM speeds. Beyond 72 pixels horizontally or 48 vertically, the next course points back toward the flower patch. The model uses its original blue LA skin.

The Bow upgrade follows `itemBow.c` by accelerating the recovery after release fivefold. Drawing an arrow and the projectile’s speed stay the same. The digging upgrade plays the browser’s shovel cycle at twice the normal speed in the Fortress and the town digging passages. The browser approximates the cartridge’s individual dig-frame timings with one hit and one recovery interval.

Run `node src/town-butterfly-test.cjs` to verify all three placements, the wing motion, contact and Gust Jar catches, USA messages, reloads and action times. The town digging cycle takes 12 frames instead of 24. At 60 Hz the Bow is ready for another shot after 11 frames instead of 20. The swimming upgrade adds 0.25 pixels per tick to ordinary movement and the stroke. Use `test.html?dream=16#road`, `test.html?dream=25#road` and `test.html?dream=32#road` for the side-by-side previews.
