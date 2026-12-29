# Fortress of Winds walkthrough audit

[Wiki](README.md) · [Castor Wilds](CastorWilds.md) · [Fortress of Winds](FortressOfWinds.md)

The [Zelda Dungeon chapter](https://www.zeldadungeon.net/the-minish-cap-walkthrough/fortress-of-winds/) starts after the Cave of Flames and ends at the Ocarina of Wind. The section and Piece of Heart numbers below follow that route. The supplied USA game data determines room positions, event conditions and rewards.

## What the walkthrough exposed

| Section | Area | Missing or incorrect behavior before this pass |
| --- | --- | --- |
| 3.1 | North Hyrule Field | A late story check blocked the dry staircase to Piece #9. The bridge from northeast Trilby could not be extended. |
| 3.2 | Vaati’s ambush | The Spear Moblins threw projectiles and fell after two slashes. The USA encounter uses a rush and takes three ordinary White Sword hits. |
| 3.2 | Trilby Highlands | The pillar in the bottle cave stayed fixed even with two Links. The shortcut lacked its rolling boulder. |
| 3.2 | Trilby Highlands | The red Kinstone and three-fairy rooms already existed. The loose rocks beside the fairy entrance were missing, and Blue Octoroks had the wrong color. |
| 3.2 | Ranch and Eastern Hills | The ranch crack was missing. The Cane hole at (424,216) and both rooms on the route to the Woods Great Fairy were absent. |
| 3.2 | Eastern Hills stairs | The construction crew and four temporary tiles still blocked the stairs after Link obtained the Cane. The six ordinary enemies now return when the work is finished. |
| 3.2 | Veil Falls | A late story check blocked the dry ranch approach to Piece #11. |
| 3.2 | Syrup | The shop sold the Wake-Up Mushroom but lacked the Blue Potion purchase. |
| 3.3 | Wallets | The purse always held 999 Rupees. The shop, fairy and ranch rewards now increase the limit in the order collected. |
| 3.3 | Hyrule Town | Clearing the square did not make Beedle’s Picolyte shop usable. The café ladder could be used without moving the shelf. |
| 3.3 | Rafters | The bakery’s 100-Rupee chest and Stockwell’s 10-shell chest were missing. Both now retain their open state after a reload. |
| 3.3 | Wind Tribe Tower | The Gust Jar checked the ghost’s spawn point throughout the rescue. Its movement had no effect on aim. |
| 3.3 | Smith’s workshop | The house only admitted returning players after the ending. That blocked Smith’s first fusion and the bottle chest in Eastern Hills during this chapter. |
| 3.4 | Castor Wilds | White Sword damage was too high against the blue Mulldozers, Darknut and other ordinary enemies on this route. |
| 3.5 | Wind Ruins | Shrinking left the moving Armos parked. Easy mode sent the player out of the room to reset it. |
| 3.5 | East passage | The two Spiny Beetles wore grass in place of their stone covers. A surviving Rope tried to play a missing damage animation. |
| 3.6 | East stairs | Tiny Link could take the fallen key and Piece #20 before growing. The hint bypassed the small passage. |
| 3.6 | Spike room | Standing in one of the four floor holes offered no protection from rolling spikes. |
| 3.6 | Fortress enemies | Sparks died to sword hits, the Boomerang had no usable action, and Stalfos ignored the Cane and Gust Jar. |
| 3.6 | Mazaal | The number of White Sword strikes required to break a bracelet and end each core phase differed from the USA damage table. |

## Route notes

### 3.1 and 3.2 · White Sword to Pegasus Boots

Return to Melari for the White Sword. The guide moves directly from the mine to a staircase in its text. The supplied USA rooms put Piece #9 under **North Hyrule Field** at (120,132), record `0F90EC`. Take the northeast exit from Trilby, launch with the Cane, extend the bridge and bomb the wall at (344,264). Return to the garden and use the west stairs inside the castle. After the infusion and tablet lesson, use the middle pair of panels for the two switches at the south door. The later three-Link route remains closed.

After Vaati and Ezlo’s story, visit the bottle tunnel. Form two Links vertically at (248,88) and (248,104). Push west and climb out. The two bombable walls are at (136,552) and (408,696). Roll the shortcut stone into its socket before returning to Western Wood. The possession scene, first swamp failure, shoemakers, ranch key and Syrup’s mushroom were already present.

| Detour | What to do |
| --- | --- |
| Lon Lon Ranch | Use the Cane at (264,168), shrink at (280,48) and take the bridge to (568,24). The chest holds red Kinstone 111. Return to the same portal. |
| Minish Woods | Pick up #10 at (200,308) on the way to Syrup. The mushroom costs 60 Rupees. The Blue Potion also costs 60 and needs an empty bottle. |
| Eastern Hills | Launch from (424,216), enter the Woods and visit the hollow tree at (112,72). Agree to both questions to receive the wallet. The fairy leaves your money intact. |
| Veil Falls | Launch from the ranch hole at (88,120). Walk north and then east to #11 at (408,948). Return by the west exit. This approach requires neither Flippers nor the Water Element. |

Trilby tests (`proof/src/trilby-test.cjs`) · Field and tunnel comparisons (`proof/src/trilby-comparison.png`) · Ranch, fairy and Veil Falls tests (`proof/src/boots-branches-test.cjs`) · Route comparisons (`proof/src/boots-branches-comparison.png`)

### 3.3 · Optional town and field trips

Visit Swiftblade after Rem gives you the Boots. Learn Rock Breaker, then Dash Attack. Stockwell’s wallet, the Great Fairy’s wallet and the chest in the drained ranch pond each raise capacity by one tier. The limits from `gWalletSizes` are 100, 300, 500 and 999 Rupees. An older save above its limit keeps the money. Pickups start adding to the balance again once there is room.

Clear the square with the Gust Jar and return for Beedle. The red, green and white Picolytes cost 200 Rupees each. Their drop effects last 900 game ticks. The bakery counter, post office, Goron Merchant, Carlov and the bottle delivery to Fifi already had local handlers. The later Pico Bloom research colors remain unavailable.

Fusion 15 opens the warp in South Hyrule Field at (584,264). Collect two green Kinstones downstairs and one upstairs. In Gregal’s room, hold the Gust Jar and steer toward the orbiting spirit. Maintain contact for 240 ticks and keep aiming until it reaches the jar. Talk to Gregal for 100 shells. The later Light Arrows require this rescue. The ghost uses the supplied model and a continuous 3D turn in place of sprite flips.

Enter Link’s house from South Hyrule Field at (656,400). Go east from the hall and match a red Kinstone with Smith at his workbench. Fusion 22 reveals a chest at (200,376) in Eastern Hills. It contains an empty bottle. You can also visit the bedroom and return without repeating the opening scene. In southwest Trilby, Percy’s fusion 33 reveals the branch at his Western Wood house. Finishing his rescue is a later trip.

| Piece | Route at the Boots checkpoint |
| --- | --- |
| #12 | Enter the back of the inn through the flowers as Minish Link. Grow at the pot on the east wall and take the piece. Shrink again to leave. |
| #13 | Dash north into the tree by the ranch cows, shrink and enter the long Minish passage. |
| #14 | Complete shared fusion 24. Enter the drained east fountain in the castle garden. The matching partner can vary. |
| #15 | Cut the bushes at the southeast garden stairs and cross the passage into Grimblade’s dark dojo. The heart is available before the Lantern. |
| #16 | Open Grayblade’s gate in the Crenel cave with two Links. The dojo also has two 50-Rupee chests and the Roll Attack lesson. |
| #17 | After Melari’s fusion 26, climb the stalk at the summit and take the piece above the clouds. |

Excursion results (`proof/src/fortress-excursions.log`) · Bottle tests (`proof/src/town-bottles-test.cjs`) · Shop and rafter comparisons (`proof/src/town-bottles-comparison.png`) · Gregal and Light Arrows (`proof/src/sky-cloud-test.cjs`) · Spirit comparison (`proof/src/gregal-comparison.png`)

### 3.4 and 3.5 · Castor Wilds and Wind Ruins

The lily crossing, five blue Mulldozers, Bow, Darknut, three golden matches, Scrub fusion 39 and the Armos switches were already playable. The central cave and Bow detours can be taken in either order. Find #18 in the grave dojo before learning the final scroll. Shrink at the high stump in the ruins, return across the narrow paths and take the middle vine to #19. In the last Armos room, shrinking resets the moving statue. Disable its switch from inside. Rock Breaker can remove the two beetles’ stone covers.

Wind Ruins comparison (`proof/src/wind-ruins-comparison.png`) · [Wind Ruins](WindRuins.md)

### 3.6 · Fortress of Winds

The two west-key formations work. On the east side, pull the lever, shrink and follow the key down two floors. Go east through the small opening and grow in the room with #20. Push the block, leave by the south exit and reenter via the eastern stairs for the key.

In the spike corridor the two 64-pixel rollers move sideways. At full size, shelter in any of the four holes. Minish Link can use the narrow passage and must avoid the rollers. There is a return jump from the digging chamber. The holes’ depth animation and the rollers’ 3D presentation are adaptations.

Use the shop Boomerang on a Spark for a Fairy. In supported Fortress rooms use **U**, **RB + LT** or the touch button. The Cane and Gust Jar can disarm a Stalfos. Against Mazaal, stun a palm with the Bow and use four ordinary White Sword strikes per bracelet. The core takes 11, 11 and 10 ordinary hits across the three visits. After the Heart Container, read the rooftop tablet and follow the exit to receive the Ocarina of Wind.

The walkthrough describes 50 Rupees beyond the Mole Mitts. The supplied USA treasure record in `fortOuter3` stores item 88 under flag 97. That silver Rupee adds 100, subject to wallet capacity.

Fortress comparison (`proof/src/fort-detours-comparison.png`) · Alternate routes (`proof/src/fort-detours-test.cjs`) · Combat comparison (`proof/src/fort-combat-comparison.png`) · Mazaal checks (`proof/src/mazaal-test.cjs`)

## What was played

| Test | Result |
| --- | --- |
| Continuous run (`proof/src/fortress-walkthrough-test.cjs`) · log (`proof/src/fortress-walkthrough.log`) | Easy ×5 from the bedroom through checkpoint **75**, including the return to Wind Ruins at (408,104). The run completed in 284,725 simulation ticks with 10 in-game deaths and no chapter skips or loaded saves. It collected #9, #10 and #18–20 and learned Rock Breaker and Dash Attack. |
| Ranch and Eastern Hills (`proof/src/boots-branches-test.cjs`) | At the ranch-key stage, reached #11, climbed back out, tested the fairy’s two refusals and acceptance, and checked the ranch crack in both directions. |
| Boots excursions (`proof/src/fortress-excursions-test.cjs`) | Individual starts with the Boots checkpoint’s equipment, before the Flippers or Lantern. Verified #12–17, Roll Attack, tower chests, wallet limits and reloads. Tested fusions 51, 41, 30, 15, 22, 26 and 33. The tests supply prerequisite fusions or matching halves for optional branches. |
| Regression log (`proof/src/fortress-checks.log`) | 22 suites covering transfers, Kinstones, purchases, combat, saves, puzzles and rewards, including 200 Fortress routes and 203 reloads. |
| Home and story checks (`proof/src/fortress-home-checks.log`) | Six further suites cover the original delivery, workshop chest, stairs, postgame partners and later story routes. The comparison (`proof/src/gregal-comparison.png`) shows Gregal’s room and Smith’s restored position. |

These are local input and simulation tests. The main run takes the Bow before the Darknut and uses the two fallen keys before the Mole Mitts. Separate tests check the other routes. The optional rewards were checked across multiple runs. The renders compare selected scenes and do not establish frame-by-frame emulator parity. [Version 24](Release.md#version-24--28-december-2026) includes these changes.
