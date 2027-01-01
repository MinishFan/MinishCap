# Rem and the Pegasus Boots

[Sleep pose and height checks](Heights.md) · [Play locally](../src/index.html) · [Route maps](WildMaps.md) · [Elemental Sanctuary](Sanctuary.md) · [Quest logic](../src/boots-quest.js) · Seven matched views (`proof/src/boots-quest.png`)

## Shop counter and workbench

Matched views of both rooms (`proof/src/rem-counter.png`) · Open the live comparison (`proof/src/test.html?remView=1#road`) · [Map and collision records](WildMaps.md)

Approach Rem from the south at normal size. The counter, side benches and rear display are solid. At Minish size, leave the pot through the gap on its east side. Walk around the end of the left bench and approach the small steps from below. The return ladder leaves Link clear of the steps.

The large workbench uses the shoe placements for the current quest state. Rem’s head and hands move inside a fixed collision area. The ledger sits at the left edge, clear of the three shoemakers. The lighter pattern sheet, its edging and its stitching sit above the leather below, eliminating the overlapping faces that flickered when the camera moved.

Old saves inside the work area or a shoe move to open floor. The collision test (`proof/src/rem-collision-test.cjs`) checks the pot exit, walking and tap routes, the ladder round trip, all three helpers before and after the reward, save repairs and the depth of the rendered surfaces.

## Walkthrough

1. Visit **Castor Wilds** first. Entering the swamp area sets the flag that starts Rem’s sleeping scene. Before that visit, Rem only greets you.
2. Return to **Hyrule Town** and enter the shoe shop. Watch Rem doze off. Shrink at the pot and follow the small entrance onto his workbench. Speak to any of the three shoemakers. Finish all three replies to learn about Syrup.
3. Go east from town to **Lon Lon Ranch**. Use bombs on the cracked stones at the west entrance. Talon has lost his key. Shrink outside, go through the little hole on the left of the ranch house and grow at the pot inside. Break the northeast clay jar and collect the spare key. Leave at Minish size and grow outside. Give the key to Talon and wait for both him and Malon to enter.
4. Go through the house into the stable. Use the [Cane and both ranch whirlwinds](CastorWilds.md#walkthrough) to reach the lower road to **Lake Hylia** and take the southern route into Minish Woods. Bring **60 Rupees** to Syrup’s hut.
5. Pick up the **wake-up mushroom** on the right, carry it to Syrup and choose **Buy**. If you decline or have too little money the mushroom returns to its place. Leaving the shop with an unpaid mushroom also returns it.
6. Face Rem and interact. After he wakes and finishes the shoes, the **Pegasus Boots** replace the mushroom. Head back to Castor Wilds to cross the mud.

## Charge attacks

After Rem gives you the boots, hold **Shift** and a direction, or hold the **Dash** button and tap a destination. You can walk and turn during the 30-tick charge, about half a second at ×1. Leave about two and a half tiles of open ground to build speed. The dash starts on tick 30. You can hit several enemies in one pass. Each can take one normal sword hit per charge. Release and charge again for another hit.

An enemy slides sideways up to 19 pixels over 0.21 seconds. The game checks the terrain one pixel at a time and tries the other side when a wall blocks the shove. A lethal hit carries the defeat animation with the enemy. Armor, shields, different floor heights and boss weak points still apply. The dash does not trigger nearby jars, bombs or switches.

The boots deal contact damage as soon as you earn them. Learning [Dash Attack](DojoRooms.md) extends your reach. Link keeps his equipped sword in hand throughout the dash, with no second blade floating ahead. The charge timing and mud crossing still use the original movement rules.

The GBA item code (`proof/assets/GBA-assets/tmc-master/src/item/itemPegasusBoots.c`) treats the Dash Sword as a separate learned move. In the Castor Wilds comparison (`proof/src/boots-dash-sword-comparison.png`), the Peahat dropped from 2 HP to 1 on tick 33 in both runs and stayed at 1 HP for the rest of the pass.

Input and combat checks (`proof/src/walk-items-boots.cjs`) · Matched views of two dash impacts (`proof/src/wild-borders.png`) · [Ranch and swamp boundaries](WildBorders.md)

### Clearing leaves with the boots

When the dash starts, full-size Link clears the low grass and leafy shrubs he runs through. Hold **Dash** before tapping a destination to take a direct path through shrubs. Releasing during the charge leaves them intact. You can do this as soon as Rem gives you the boots. Learning Dash Attack lets you clear a wider strip.

Each plant scatters leaves and uses its [usual drop table](ItemDrops.md) once. A return pass through the same gap produces no extra drops. Nearby plants remain intact. Loose rocks, wooden posts and tree trunks still block the boots. Use the Gust Jar for Deepwood dust.

In Castor Wilds, keep dashing through the low plants in the swamp. Each clump and its flowers scatter together. The mud remains and Link will still sink if he stops. The swamp plants have no item drop in the USA table. Tall reeds and plants outside the dash path stay in place.

The swamp comparison (`proof/src/boots-swamp-comparison.png`) shows the first crossing at ×5, before and after the change. The tests (`proof/src/boots-foliage-test.cjs`) check all 58 clumps, one leaf burst for a plant with flowers, a second pass and sinking after clearing. To reproduce the images, point `PICORI_RELEASE` at an unpacked version 22 (`proof/release/The-Minish-Road-v22.zip`) and run `node src/boots-foliage-review.cjs --swamp`.

The matched views (`proof/src/boots-foliage-comparison.png`) show the same two South Hyrule Field runs at ×5 in v21 and v22. The first dash cleared seven grass tufts. The second cleared two shrubs and left the row above untouched. Run `node src/boots-foliage-review.cjs` to repeat the comparison from the earned `fieldView1` save. Unpack the version 21 ZIP (`proof/release/The-Minish-Road-v21.zip`) separately and set `PICORI_RELEASE` to that folder before running the script.

Run `npm test` for the [walking charge regression test](../tests/boots-foliage.test.cjs). In South Hyrule Field, start at (488,600) and hold Dash and Right. Link walks past the tuft at (520,600) during the first 29 ticks. That tuft stays intact. The dash starts on tick 30, cuts the tuft at (536,600) and checks for a drop once. The test also covers a solid shrub and a clump in swamp mud.

The local `proof/src/boots-foliage-test.cjs` now allows for walking during the charge. The field checks passed at ×1, ×2 and ×5. At ×1 and ×5 in Castor Wilds, releasing on tick 29 left the clump and flowers intact. Starting at (888,536) and holding Left through tick 30 cleared both in one burst. Starting farther away at (920,536) delayed contact until tick 34. The separate `proof/src/walk-items-boots.cjs` checks cover enemy knockback, taps and solid obstacles.

## USA quest records

| Scene | Sources and conditions | Messages |
|---|---|---|
| Rem at the bench | `roomInit.c` sets `DASHBOOTS` on entry to Castor Wilds. `PlayerAtRem` moves Link to (168, 96). Rem stays at (104, 65). | Before sleep 68/1–2. While asleep 68/3. Ezlo’s portal and wake-up hints use 11/36 and 11/110. |
| Town Minish | `RemTownMinish` and `sub_0806AA50` select three replies. Entity lists `0xDBAD0` and `0xDBB10` put the Minish at their original positions before and after the reward. | First 68/28–30, repeat 68/31–33, after the boots 68/16–18. |
| West entrance | The four type 10 records at (40, 536), (56, 552), (56, 568) and (40, 584) flag cracked stones individually. A bomb replaces each hit tile with type 29 and clears its collision. Each opening persists through reloads and chapter selection. | No dialogue. |
| Lon Lon Ranch | The first Minish conversation sets `KHOUSE52_KINOKO`. Talon searches between (344, 656) and (296, 656). `TalonGotKey`, `PlayerGiveKey` and `MalonLostKey` control the handoff and two entries through the door. `INLOCK` opens the route. | Malon before the search 32/9. During the search 32/10–11. Key 5/55. Thanks 32/12 and 32/22. Inside 32/13–14. |
| Ranch cows | `Cow_ShowDialogue` in `src/npc/cow.c` selects a line by Link’s size and cow type. Four cows graze outdoors and one lives in the stable. | 32/24 at normal size. 63/52–56 while tiny. |
| Syrup | `ItemForSale` and `script_Syrup` check the item in hand. The mushroom is at (152, 72). `itemMetaData.c` lists its price as 60 Rupees. | Greeting 45/1, offer 45/7, insufficient funds 45/11, mushroom 5/56, instructions 45/13. |
| Awakening | `RemFallingAsleep` supplies the order of the wake-up, conversation and 240-frame finishing animation. | 68/4, 68/14, 68/5, 5/21 and 68/6 in order. |

Saved quest progress lives in `dungeon.wild`. The uncollected key keeps its location through a reload. The pot list has a fallback plain jar at the same coordinates as the key-bearing one. Only one occupies that cell at a time. Handing the key to Talon and waking Rem consume the corresponding quest items. Repeat conversations leave those rewards unchanged.

## Models and scope

The asset exporter (`proof/src/boots-art.py`) uses the supplied **Link’s Awakening** Pegasus Boots and Sleepy Mushroom, with 1,176 and 1,160 triangles respectively. The spare key reuses the existing LA small key. Syrup uses her LA mesh, 35-bone rig and native motions. Talon and Malon use Tarin and Marin from LA. Rem uses the **Echoes of Wisdom** HylianM030 mesh with the shared Hylian sleep, surprise, work and conversation animations. The shoemakers use the project’s Forest Minish characters. These are adaptations of the supplied models to the GBA roles.

Neither supplied actor set contained a cow model. The ranch herd uses an original jointed model with a shared piebald coat. After the ranch opens, [Malon also sells milk in town](WildMaps.md). Optional Kinstone fusions and the potion counter are outside this quest.

## Verification

With fusion 20 complete, buying the Wake-Up Mushroom frees the right counter for the Red Potion immediately. Without that fusion the counter stays empty. The local `proof/src/wind-scene-returns.cjs boots-quest` check compared the visible actors and scenery against a reload after Rem fell asleep, the Minish conversation, Talon’s key handoff, the mushroom sale and the Boots award. With `FUSION=20` it also checked the insufficient funds reply and a successful Red Potion purchase before leaving the shop.

`node src/boots-quest-test.cjs` passed. It checks actor positions, dialogue order, both directions through the tiny entrances, arrival saves, partially and fully cleared ranch stones, the dropped key across a reload, all five cows and replay of the quest checkpoints. It tests the insufficient funds and decline branches before purchasing the mushroom and completing Rem’s scene.

Open the comparison (`proof/src/test.html?boots=1#road`) to view the cartridge backgrounds alongside the 3D scenes. The comparison runs in a separate test session.
