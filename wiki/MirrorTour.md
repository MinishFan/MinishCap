# Goron Cave, the ranch wallet and the Mirror Shield

[Goron Cave map and gates](GoronCave.md) · [Fusion rewards](FusionRewards.md) · [Goron Merchant](TownGames.md) · Input route (`proof/src/tour-mirror.js`)

## What opens the route

The town tour (`proof/src/tour-town.js`) earns fusion 30 from partner 4 in `h33_0`. It opens the wallet stairs on Lon Lon Ranch. The eastern tour (`proof/src/tour-east.js`) pairs with Eenie and five Mysterious Walls for events 41, 37, 42, 38, 43 and 47. Entering the main chamber records the visit and brings all six workers into view. The first worker’s fusion 51 opens the Goron stall in town. The sixth worker’s fusion 14 wakes Biggoron.

The Mirror Shield tour (`proof/src/tour-mirror.js`) starts after those visits. Link must have cleared the game and carry the Small Shield before asking Biggoron. A Like Like at (696,408) in Lake Woods Cave can steal it on the way to the fifth wall. Follow the previously dug tunnel back to the north end, stand on the south approach and strike that same Like Like until it drops the shield. Stockwell also sells a replacement for 40 Rupees.

## Play the exchange

1. Fly to Veil Falls. Enter the passage at (280,66), climb the stairs at (120,24), then leave through the southeast opening. Follow the east climb to Veil Falls Top. Meet Biggoron at the north rim near (320,136).
2. Both questions must be confirmed. Either refusal leaves Link with the Small Shield. Once Biggoron takes it, the shield is unavailable and talking again reports that he needs more time. The 36,000-frame timer stays paused anywhere on Veil Falls Top.
3. Fly back to Hyrule Town and take the east road to Lon Lon Ranch. Cross the ranch house from west to east to get around the fence. Descend at (504,520) and open the wallet chest from the south. The carrying limit depends on which other wallets Link already owns.
4. Cross back through the ranch house to the west yard and take both southern whirlwinds to Goron Cave. Go upstairs, walk through the cleared passages and open the two chests. The first holds 200 Rupees, subject to wallet capacity. The north chest holds an empty bottle.
5. Spend the remaining time away from the summit. The full timer lasts ten minutes at normal speed or two minutes at ×5, including time spent travelling. Return to Biggoron once it expires and talk again to receive the Mirror Shield.
6. Fly to Hyrule Town. The merchant at (544,504) has red, blue and green Kinstones on the rug. The 50-Rupee green piece is on the right. Buying it removes that slot until the shop restocks.

## Verification

The USA timer (`proof/assets/GBA-assets/tmc-master/src/gameUtils.c#L894`) counts game frames outside the summit. The offer (`proof/assets/GBA-assets/tmc-master/data/scripts/veilFalls/script_BigGoronTalk.inc`) and handoff (`proof/assets/GBA-assets/tmc-master/data/scripts/veilFalls/script_BigGoronMirrorShield.inc`) scripts define the shield states and message order. The Goron stall manager (`proof/assets/GBA-assets/tmc-master/src/manager/goronMerchantShopManager.c`) selects the three shapes at room entry.

The route uses the after-credits checkpoint earned by the same run. The two refusals, both confirmations, the waiting message and the final handoff use ordinary conversation choices. Pressing G checks the guard pose and visible Small Shield, the absence of a usable shield during the exchange and the final two-part Mirror Shield. The remaining time passes in the quiet Goron Cave stair room through the same Easy ×5 updates as movement. The test stops one tick before expiry, advances that tick and checks that Link still needs to visit Biggoron. It then verifies the Mirror Shield item message and the repeat conversation. The shop check reads the offered shape and verifies the price, the occupied bag slot and the empty place on the rug. It covers one purchase.

### Version 35 full run

The Goron visit (`proof/src/run-v35-full/goronTrip.json`) and the Mirror Shield checkpoint (`proof/src/run-v35-full/mirror.json`) belong to the same New Game run. The exchange leg took **44,776 game ticks with no deaths**. A replay from the preceding stop (`proof/src/tour-mirror-replay.log`) reached the same ranch position with 13 HP, 35 Pieces of Heart, 83 fusions and 650 Rupees. It created no replacement checkpoint.

| Test | Result |
|---|---|
| Recovery | The Like Like at (696,408) had taken the Small Shield. Link returned through the dug passage and defeated record 1000016, triggering item message `5:121`. |
| Exchange | Both refusals kept the shield. The second confirmation handed it over. The waiting conversation `29:10` left 36,000 ticks on the clock. Travel and errands used 4,482 ticks. The remaining 31,518 passed in the stair room. |
| Rewards | Wallet capacity rose from 500 to 999. The Goron Cave chests awarded 200 Rupees and the bottle. Biggoron awarded the Mirror Shield with `5:14`. The merchant sold green piece 117 for 50 Rupees. |
| Reload and live shot | Both input checks held G on the same lane at (290,806) while the Octorok at (328,808) fired. After recovering the Small Shield (`proof/src/tour-mirror-control.log`), Link stayed at 13 HP and the Octorok stayed at 1 HP. After reloading the Mirror Shield checkpoint (`proof/src/tour-mirror-reflection.log`), Link stayed at 13 HP and the return shot killed the Octorok. Neither check saved the fight. |

### Independent input checks

These checks branched from the newly earned `townGames` stop and wrote no save files. They used the same Easy ×5 clock as the main route.

| Check | Result |
|---|---|
| Small Shield (`proof/src/tour-mirror-guard.log`) | Near (292,808) on Lon Lon Ranch, holding G against the Octorok at (328,808) kept Link at 12 HP and the Octorok at 1 HP. |
| Northern Lake Hylia (`proof/src/tour-mirror-lakeshore.log`) | After earning 35 with the Lake Minish and collecting blue piece 113 in the Trilby digging cave, Link completed the six Goron activations. He took the three northern ladders, climbed the beanstalk for the Piece of Heart and followed the western tunnel to the ranch island heart. This branch took 30,544 ticks. |
| Recovery and exchange (`proof/src/tour-mirror-direct.log`) | The route earned fusion 30, all six Goron openings, Meenie’s fusion and both worker fusions. It picked up the last required blue half in the Lake Hylia digging cave chest at (536,344). Link defeated the Lake Woods thief, record 1000016. The wallet rose from 100 to 300 on this branch. Collecting 200 Rupees and the bottle took the purse from 92 to 292. |
| Timer, merchant and reflection (`proof/src/tour-mirror-direct.log`) | The summit clock stayed at 36,000. Travel and errands consumed 4,479 ticks, followed by 31,521 ticks in the cave. Biggoron awarded item 14 and the merchant sold green piece 117 for 50 Rupees. Back on the same Octorok lane, Link stayed at 9 HP and the returned shot defeated the enemy. |
| Replacement purchase (`proof/src/tour-mirror-stockwell.log`) | In a separate theft test Link walked to Stockwell, selected the shield and paid 40 Rupees. The shield returned and the purse fell from 92 to 52. |

To replay the segment without creating an output save, use a completed `goronTrip` record from the current run. From the local `proof/` directory in PowerShell, run

```powershell
$env:RUN_DIR='run-v35-full'
$env:PICORI_RELEASE=(Resolve-Path release/staging).Path
node src/tour.cjs goronTrip 'tourMirror()'
node src/tour.cjs goronTrip 'tourMirrorRecover();tourMirrorShot()'
node src/tour.cjs mirror 'tourMirrorShot()'
```
