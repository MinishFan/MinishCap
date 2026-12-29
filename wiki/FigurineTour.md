# Carlov’s figurine collection

The collection circuit (`proof/src/tour-figurines.js`) starts after the credits and the Tingle Trophy. It uses the earned shell and wallet balances. The runner walks to each interaction, makes the normal dialogue selections and pulls the lever. It never picks an outcome, changes the odds or discards duplicates.

## Before entering

The machine needs all 136 figures available. The final six require the credits. The route checks the current pool and reports any missing IDs before spending shells.

| Figurine | Requirement checked by the machine |
| --- | --- |
| 10, 37, 66 | Fusions 44, 48 and 51 respectively |
| 22 | Clean the market rug with the Gust Jar |
| 24 and 45 | Visit the Crenel Hermit and Goron Cave respectively |
| 36 | Fuse 32, 16 or 25 |
| 67 | Reach the Royal Crypt tier and fuse 40 |
| 111, 112 and 113 | One fusion from each group of 84/86/61, 59/74/13 and 73/85/60 |
| 130 | Big Blue Chuchu, satisfied by the post-credits story tier |
| 131–136 | Watch the credits |

## Collecting the set

1. Use the southwest town stairs at (80, 888) and the interior stairs at (120, 72). Speak to Carlov before the first trade.
2. Leave the offer at one Mysterious Shell. Pull the lever at (184, 64). For further trades, interact with the lever once to reserve a shell and again to draw. The machine deducts the shell at the pull. A duplicate pays five Rupees up to the wallet limit.
3. Use duplicate payouts to buy bundles of 30 shells for 200 Rupees each. The shell route (`proof/src/tour-shells.js`) repeats Anju’s last Cucco round only when cash runs short. Keep room in the wallet for the music house before drawing the last figurine. Stockwell stops selling shells once the collection is complete.
4. Collect the Carlov Medal, speak to Carlov again and browse the display case from card 1 through 136.
5. Talk to Herb at (315, 712). He checks for figures 1–130. If he has never met Link, speak to him twice. Enter the east door at (376, 656). Open the three chests from the south for 200 Rupees each. With a smaller wallet the route can book a room at the inn between chests to make space.
6. Check the phonograph selector from 1 through 52, then quit. This checks access to the menu without playing the recordings. Walk to (120, 116) for the Piece of Heart. Leave and return through the east entrance to check the rewards stay collected.

## Verification

The read-only verifier (`proof/src/verify-figurines.cjs`) compares the extracted game data with the supplied USA ROM. It checks all 136 figurine records, the presence of their portrait images, 52 phonograph records, Herb’s unlock messages and the three music-house chest records. The ROM checks passed.

The Easy ×5 run (`proof/src/run-v35-full/medal.json`) continued directly from the earned Tingle Trophy (`proof/src/run-v35-full/trophy.json`). It took **639 paid draws** to collect all 136 figures. Carlov refunded 503 duplicates. The 999-Rupee wallet held all payouts. No additional Cucco round or inn stay was needed during this leg.

| Balance | At the trophy | Gained | Spent | At the medal |
| --- | ---: | ---: | ---: | ---: |
| Mysterious Shells | 371 | 420 from 14 bundles | 639 draws | 152 |
| Rupees | 650 | 2,515 from duplicates and 600 from chests | 2,800 for shells | 965 |

The record check (`proof/src/verify-figurines.log`) passed for the incoming file digest, draw and duplicate messages, inventory order, all 136 displayed cards, purchases, medal and Herb’s dialogue. The three chest receipts appeared at ticks 1,537,855, 1,537,969 and 1,538,083. The run checked all 52 menu selections, picked up Heart Piece 44 at tick 1,538,232, and revisited the house. It returned to town at full health with 19 hearts. The whole-tour verifier (`proof/src/verify-tour.cjs`) checks the wider sequence of earned stops.

```powershell
node src/verify-figurines.cjs --tables
$env:RUN_DIR='run-v35-full'
$env:PICORI_RELEASE=(Resolve-Path -LiteralPath 'release/staging').Path
node src/verify-figurines.cjs medal
```
