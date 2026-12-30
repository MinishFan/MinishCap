# Rem, Syrup and country homes

Compare nine views (`proof/src/ranch-shop-design.png`) · [Pegasus Boots quest](Boots.md) · [Ranch residents](RanchPlacement.md) · Room comparison (`proof/src/ranch-shop-design-validation.log`)

## What changed

| Place | What to look for |
| --- | --- |
| Rem’s shop | Blue woven flooring sets off the red work area. A ledger and plant sit beside the sample boot. The bench on the left holds tools and a book. The resize pot, the ladder at the front of the desk and Rem’s hands remain clear. |
| Minish workbench | The pale pattern sheet stands out against darker leather. A letter and the small open ledger sit along the left edge, away from the three helpers. The same shoes and ladder connect the two scales. |
| Lon Lon Ranch | Two cabinets stand beside the beds. In the stable, milk bottles and feed occupy the back of the stall. The aisle stays open for Talon and the cow. |
| Syrup’s hut | Blue Potion sits on the left counter. The Wake-Up Mushroom rests on the rug to the right. Refusing the sale puts it back. Fusion 20 adds the right counter and Red Potion. |
| Percy’s house and treehouse | The treehouse bookcase stands between two lamps. An open book and letter rest on the solid desk. At the house, the puzzle lamps retain their lit or unlit states. |
| Stockwell’s lake house | A patterned rug marks the sleeping area. The dog runs from (104, 72) toward (138, 90). A low bowl makes that approach visible. The jar beside the shelf is still the way to shrink. |

## Walkthrough references

* The mushroom exchange and the torch inside the witch’s hut in [Puissance-Zelda’s introduction](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) suggested grouping bottles, heat and a mixing pot around Syrup. The sales items stay separate from the ingredients.
* The kennel and the trading stop on the beach in [La Plaine](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) give each small household a recognisable detail. The feed shelf at the ranch and the low dish at the lake serve that purpose here.
* The first visit and return to Richard’s Villa in [Zelda Dungeon’s Key Cavern walkthrough](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) show how an animal and a route to another level can share one interior. The shop ladder, the ranch crossing and the dog’s approach stay unobstructed. The review used the indexed sections for Zelda Dungeon and the full Puissance-Zelda chapters.

## Materials and checks

See [furniture collisions and old saves](InteriorDesign.md#furniture-collisions-and-old-saves) for the current movement checks. The local comparisons are in `proof/src/percy-visual-rooms-comparison.png` and `proof/src/percy-visual-syrup-comparison.png`. The stable uses the existing milk bottle, sack, bucket and grass models for the seven storage objects.

The [shop and ranch renderer](../src/wild-art.js) and [country house renderer](../src/fuser-rooms.js) use the supplied Marin and Tarin wood and rug, Kanalet weave (`proof/src/ground.py`), house furniture (`proof/src/interiors.py`) and town props (`proof/src/town_art.py`). The cauldron comes from the Magic Powder House. The book and plant come from Dr. Wright’s house and the shop. The lanterns reuse the LA dungeon lamp and EOW brass fitting (`proof/src/temple_rom.py`). The colour gradient follows the board corners. The original ground planes and walking heights remain in place.

The comparison test (`proof/src/ranch-shop-design-test.cjs`) loads version 33 and the working game in separate processes using the same saved room states (`proof/src/ranch-shop-design-scenes.cjs`) as the Edge comparison (`proof/src/ranch-shop-design-review.cjs`). Both scripts use `release/staging` as the reference by default. After a later release, set `PICORI_RELEASE` to an extracted version 33 folder containing `index.html`.

The nine states cover `shoeShop` before and after the mushroom, `shoeBench`, `ranchHouse`, `ranchEast`, `syrup`, `h34_8`, `h34_20` and `h36_17`. The room comparison (`proof/src/ranch-shop-design-validation.log`) checks both map layers, active terrain types and movement masks, exit and entity records, 1,615 tile samples, 6,460 quarter-tile walking heights and 18 actor or interaction points. The route tests (`proof/src/ranch-shop-design-checks.log`) check the story transitions and the direct USA records for the ranch and side houses. The character scan (`proof/src/ranch-shop-design-placements.log`) checks the occupied space at sampled poses. These checks cover selected states and do not measure performance on physical mobile devices.

All nine route checks passed, including Rem’s 480 sleep and wake pose samples, the helpers’ workbench depth, the ranch key, Syrup’s purchase branches, Percy’s lamps and Stockwell’s dog dish. The placement scan found no central intersections or overlapping pairs among 42 posed actors across 33 states.

*Version 33 on the left and the updated interiors on the right* (`proof/src/ranch-shop-design.png`)
