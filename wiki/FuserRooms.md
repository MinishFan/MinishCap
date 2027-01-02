# Kinstone partners and side trips

For Tingle, use the Cane at (952,392) and move north as the pit launches Link. The field comparison (`proof/src/tour-field-comparison.png`) shows the lower approach and the upper ledge. Speak to him, then fuse once with each brother. Open the [four trees in North Hyrule Field](FusionRewards.md#north-hyrule-field) and take the Magical Boomerang. Tingle and David Jr. then offer their second matches, 13 and 69. The regular Boomerang leaves these offers locked.

## Routes

| Place | What to do | Result |
|---|---|---|
| South Hyrule Field | Speak to Tingle at (952,280) after the takeover. | His three brothers appear when you visit their areas. Fusing alone does not set the conversation flag. |
| Lon Lon Ranch, Trilby Highlands, Lake Hylia | Visit Ankle at (184,264), Knuckle at (184,120) and David Jr. at (328,264). | The four siblings alternate greetings and the number of fusions remaining. At 100, ask for a count to collect the Tingle Trophy once. |
| Trilby Highlands | Enter the hollow tree at (64,904) and fuse with Percy. | Fusion 33 clears the forest wall in Western Wood. Percy stays for a follow-up conversation. When you leave, find him outside his house at (104,88). |
| Western Wood | Enter at (144,72). Talk to the woman, obtain the Pegasus Boots and light the two lamps with the Flame Lantern. | Speak to the revealed Moblin Lady for 50 Rupees. Leave and re-enter to collect 100 Mysterious Shells from Percy, or 100 Rupees with all figurines. |
| Lake Hylia | Enter Stockwell’s house at (288,56). Equip the dog food from his shop on X and press **H** or tap **X** at the dish at (152,88). | The empty bottle is awarded once. Flip the jar at (192,62) with the Cane of Pacci. Shrink to speak and fuse with the dog, then grow again before leaving. |
| Minish Village and Minish Woods | Fuse with Gentari, then visit Belari. | Fusion 28 plays Belari’s invention scene. He trades normal bombs for Remote Bombs in either direction. Use Bomb to plant or detonate a Remote Bomb. Use [Interact](Controls.md#interaction-prompts) to lift and throw it without spending another bomb. |
| Syrup’s hut | After fusion 20, inspect the right-hand counter at (152,72). | For 150 Rupees, Syrup fills an empty bottle with Red Potion. [Equip that bottle on X](ControlsReference.md#equip-an-item-on-x) and use it during play to restore up to five hearts. |
| Wind Tribe tower and Smith’s workshop | Talk to the tower’s active residents or visit Smith after the ending. | These partners retain their story actors and offer additional matches. |

## Verification

After the second lamp lights, the Moblin Lady replaces her disguise. After Link pours the dog food, the dish prompt disappears and he keeps the empty bottle. The local `proof/src/fuser-rooms-test.cjs` checks both changes through reload, including the bottle action at the dish.

In Percy’s Treehouse, hold Up just to Percy’s left at x = 104. Link now stops at the near edge of the desk around y = 81. Both side paths remain open. After fusion 33, re-enter and try the same route without Percy. The [furniture checks](InteriorDesign.md#furniture-collisions-and-old-saves) still apply to all 3,328 occupied pixels.

The local test (`proof/src/percy-play.cjs`) compared 185,885 positions across the occupied and empty treehouse, the Western Wood house and both sizes at Stockwell’s house. It also checked keyboard and tap movement, rolls, charged Boots and recovery of older saves. The [side trips](#routes) test covered Percy’s fusion, both lamps, the dog’s dish, shrinking and the return trips. The walk and collision overlays are in `proof/src/percy-visual-comparison.png`.

`node proof/src/fuser-rooms-rom-test.cjs` checks the supplied USA cartridge hash and independently reads both tile and collision layers for rooms 36/17, 34/8 and 34/20. It checks 930 cells, 34 entity records, six transfers, 24 forest wall tiles and all 36 sibling dialogue references. `proof/src/fuser-rooms.py` imports the records and the USA message groups. The world wall follows `kinstone.c` function `sub_08018AB4`.

`proof/src/syrup-red-test.cjs` starts with and without fusion 20. It checks the shop’s conditional display and interaction (0x0F9FA8 and 0x0F9FB8), the USA first and repeat offers, refusal, insufficient funds, a full bottle, two purchases into different bottles, persistence, five-heart recovery and reuse. The test sets the fusion flag and calls the drink handler directly. The [browser checks](BottleCatch.md#checks-and-comparisons) cover assignment and use. The bottle uses the same extracted LA glass, UVs and reflections as the two water bottles.

`node proof/src/percy-play-quest.cjs` runs the original `fuser-rooms-test.cjs` route with the current bottle controls at the dog dish. It uses production scene loading, tap destinations, keyboard input, dialogue choices and save reloads. It confirms the debit and completion of each fixed match below using the Left key and a supplied matching half. It checks the second offers before and after reload, with the regular Boomerang and with the Magical Boomerang. The condition comes from `TingleSiblings_MakeInteractable` in the supplied `tingleSiblings.c`. The version 20 route predates that condition. The updated eastern route (`proof/src/tour-east.js`) visits the four switches and opens the central chest before returning to both brothers.

| Partner | Completed fusion numbers |
|---|---|
| Smith | 22, 82 |
| Wind Tribe partners 49–53 | 19, 97, 74, 92, 93, 73, 72 |
| Tingle, Ankle, Knuckle and David Jr. | 89, 64, 77, 90, then 13 and 69 |
| Percy, Gentari and the dog | 33, 28, 81 |

The test starts at selected local positions with late equipment and story flags. It seeds the willingness of the dog and the 99/100 trophy counter. It does not collect every matching half along a continuous route. It picks up the dog food at Stockwell’s shop, delivers it at the house and checks that the bottle stays off the shelf. Percy’s random shared offer and his alternative payout after completing the figurine collection are outside this run. The dog’s initial approach is scripted. Subsequent random wandering is omitted.

The test also walks the three round trips, reloads the lamp reveal and the flipped jar, shrinks and grows, checks both bomb trades and leaves one Remote Bomb armed for 310 frames before detonation. Repeated interactions and reloads check for duplicate bottles, shells, Rupees and trophies.

## Tingle and his brothers

Approach at normal size to talk or fuse. To see the entire dance, leave the Kinstone choice open. Tingle throws confetti from each hand, spins, then flips through a larger burst. Ankle, Knuckle and David Jr. crouch and sway. You can choose immediately. Cancelling leaves the offer and the matching piece available.

| Brother | Suit and shorts | USA position in pixels | First match | With Magical Boomerang |
|---|---|---|---|---|
| Tingle | Green and red | South Hyrule Field (952, 280) | 89 | 13 |
| Ankle | Purple and magenta | Lon Lon Ranch (184, 264) | 64 | — |
| Knuckle | Light blue and deep blue | Trilby Highlands (184, 120) | 77 | — |
| David Jr. | White and golden brown | Lake Hylia (328, 264) | 90 | 69 |

The [shared model](../src/tingle-siblings-data.js) uses the trophy’s pointed hood, ears, spiral cheeks, nose, goatee and clock. The supplied banks lack a dedicated Tingle model. The torso, hands, legs, skin weights and 36-bone skeleton come from the Link’s Awakening quadruplet. Each sibling uses 1,974 triangles and three materials. Only the suit and shorts change color. The eyelids and mouth move independently during greetings and reports.

The [room code](../src/fuser-rooms.js) reads each original actor record. The siblings start facing south and check for normal-size Link every 16 ticks within 40 pixels on each axis. That distance controls facing. The usual close-range check still controls interaction. Where decorative rocks covered a sibling, the scenery now uses the low cut stump from Ankle’s ledge while the sibling is present. The USA ground and collision data stay in place.

The [fusion poses](../src/tingle-fusion.js) follow USA animation 10 for Tingle and animation 6 for his brothers. The former runs for 313 ticks with confetti cues at 31, 94 and 213. The latter repeats every 56 ticks. The poses move the skeleton and leave the interaction point fixed. The dance ends when the pair disappears.

### Verification

* `node proof/src/tingle-siblings-rom.cjs` checked the four actor records, palette assignments, 36 message references and both animation sequences against the supplied USA cartridge image.
* The [room regression](../tests/room-regressions.test.cjs) checks the first greeting, facing, collision, ground underfoot, size restriction and cancellation for all four. It then starts at 99 matches and completes David Jr.’s fusion to check the one-time award across reloads.
* The 47° browser comparisons used prepared story states. Across all four locations, 12,996 sampled positions gave the same collision and contact results before and after the change. The local comparison sheets are in `proof/src/tingle-siblings-review/`. The rig check in `proof/src/tingle-siblings-rig/` covered two complete loops, cancellation and restoring the normal pose.
* The local Blender generator is `proof/src/tingle-siblings.py`. The client loads the generated model directly and shares the existing motion tracks. To rebuild the editable lineup, run `tracks.cjs` with Node and then `lineup.py` with Blender from `proof/src/tingle-siblings-rig/`. Open `proof/assets/BlenderModels/TingleSiblings/TingleSiblings.blend` for idle poses at frame 1, speech at 161 and pairing at 231. The game times mouth movement to each line and draws the confetti and turn trail separately.

## Tingle Trophy

After all 100 Kinstone fusions, ask Tingle, Ankle, Knuckle or David Jr. for a count. If you get a greeting first, talk again. Link raises a gold statuette with a pointed hood, spiral cheeks, a clock pendant and a **100** plaque. You can see it again under **Inventory → Story items**. The Kinstone Bag keeps its own icon and count.

The [handoff](../src/fuser-rooms.js) and [Inventory](../src/inventory.js) use the same [Tingle Trophy model](../src/tingle-trophy-data.js). The figure follows the supplied raised-arm pose and balances on one foot. The base incorporates the chamfered top of `ObjHorseNeckPedestal` from Link’s Awakening. The mesh uses 1,984 triangles and one material. A reflection texture keeps the gold highlights visible at both sizes. The award sits clear of Ezlo’s beak at the 47° camera angle. Existing saves use the same `tingleTrophy` flag.

The local checks used prepared fusion counts. `node proof/src/percy-play-quest.cjs` checked 99 and 100 matches, item message `5:149`, reload and repeat visits. `node proof/src/tingle-roster.cjs final` checked all four handoffs. `node proof/src/tingle-review.cjs after` compared the two Story item portraits at 1280 × 768 and 390 × 844 in a desktop browser.

The local Blender generator is `proof/src/tingle-trophy.py`. The editable model and GLB stay in `proof/assets/BlenderModels/TingleTrophy/` and the matched views in `proof/src/tingle-review/`.

## Comparison

`node proof/src/fuser-rooms-review.cjs` pairs the original USA backgrounds with the game camera. The backgrounds supply the left panels only. Percy and the disguised resident use the existing Echoes of Wisdom festival models. Stockwell’s dog uses the existing refitted Fox. The exposed Moblin uses the Moblin Spear model.

*Four houses and Tingle’s field position, USA backgrounds beside the rendered game* (`proof/src/fuser-rooms-comparison.png`)
