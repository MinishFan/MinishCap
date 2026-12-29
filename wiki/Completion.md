# From the bedroom to all 44 pieces and 100 matches

This is the historical version 20 route. For the later Heart Container from Librari, the Mirror Shield and the expanded side quests, see [version 35](Completion35Report.md).

[Wiki](README.md) · Route ledger (`proof/src/run-v20/verification.log`) · Save from the finished run (`proof/release/The-Minish-Road-44-100.json`) · Import check (`proof/src/run-v20/import.log`)

On Easy at **5×**, Link reached all **161 chapters in order**. After Vaati, ten ending scenes and 25 credit cards, he woke up in his bedroom at (93,72). At this point the adventure had four Pieces of Heart and ten Kinstone fusions. The rest were collected by walking back out of the house and exploring after the credits. The last pickup was inside the music house. Link then walked home.

The final game export (`proof/release/The-Minish-Road-44-100.json`) has **19 of 19 hearts**, 44 pieces, 100 different matches, the Tingle Trophy, all 136 figurines and the Carlov Medal. It retains all 160 earned chapter starts. Importing it replaces the active adventure, so export your own save first. Speed and difficulty are local settings and stay unchanged on import.

### The twentieth heart in version 29

The original export still has 19 hearts. The [Librari check](Librari.md) took a copy of that save through the Lake Hylia tunnel and into the elder’s house. It reached 20 hearts with the same 44 pieces and 100 matches. The reward is a separate full Heart Container.

## Independent packaged replay

The second run used the files from the version 20 ZIP throughout the story and postgame. It began with New Game, retried two approaches from its own preceding exports and reached the credits after 540,781 ticks. It then played the optional route in 14 legs. No stops were shared between runs.

| Run | Chapters | Distinct rooms | Simulation ticks | Deaths | Figurine draws | Pieces | Fusions |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Development (`proof/src/run-v20/verification.log`) | 161 | 444 | 1,441,913 | 45 | 576 | 44 | 100 |
| Version 20 ZIP (`proof/src/run-v20-release/tour-check.log`) | 161 | 444 | 1,394,988 | 35 | 496 | 44 | 100 |

Packaged story (`proof/src/run-v20-release/verification.log`) · Postgame inputs and rewards (`proof/src/run-v20-release/after-ending.log`) · Final import check (`proof/src/run-v20-release/tour-import.log`)

Both runs completed the same sets of pickups and matches. Each logged 40 postgame pickup receipts and 90 fusion receipts. The downloadable save above comes from the first run. The two logs differ in travel, deaths and the number of duplicate prizes, so their times and inventories differ too.

## Route in order

The numbers are running totals. Each link opens an actual stop in the same chain (`proof/src/run-v20/verification.log`). The JSON records in the table are test logs. Use the portable export above in the game.

| Stop | Pieces | Fusions | What happened |
| --- | ---: | ---: | --- |
| After the credits (`proof/src/run-v20/ending.json`) | 4 | 10 | Two Deepwood pieces, one in the Cave of Flames and one in the Palace of Winds. The tutorial match and nine gold matches were complete. |
| First detours (`proof/src/run-v20/scrub.json`) | 4 | 12 | Read the south field crest, reach Tingle with the Cane and meet the Castor Wilds Scrub. Clean the market rug. |
| School and inn (`proof/src/run-v20/test-r10-school.json`) | 6 | 12 | Use the small passages, then push the schoolyard block with four Links. |
| Cucco yard (`proof/src/run-v20/townSharedStock.json`) | 7 | 12 | Win all ten rounds. Use the prize money to pay Emma for rooms. |
| South Hyrule Field (`proof/src/run-v20/bag3.json`) | 9 | 14 | Collect both tree pieces, match with Tingle again and visit the Forest Minish. |
| Town games (`proof/src/run-v20/games.json`) | 12 | 14 | The Minish cave, the town bell and Simon’s simulation. |
| Town partners (`proof/src/run-v20/townMatch.json`) | 12 | 47 | Settle both tenants, meet the Postman and Librari and finish all 18 shared offers. |
| Smith and the crack (`proof/src/run-v20/smithPairs.json`) | 12 | 50 | Complete Smith’s two offers and the Mt. Crenel crack match. |
| Mountain (`proof/src/run-v20/mountTrip.json`) | 17 | 59 | Collect two cave pieces, the digging-room piece, Grayblade’s piece and the cloud piece. Visit the Hermit. |
| Minish Woods (`proof/src/run-v20/woodsTrip.json`) | 21 | 65 | Visit the Scrub, Belari, Gentari and the east bank. Swim through the southwest cave. |
| Eastern routes (`proof/src/run-v20/eastTrip.json`) | 27 | 73 | Follow the ranch, Eastern Hills, Lake Hylia, Waveblade and Lake beanstalk routes. Match with Jotori for the Western Wood tree. |
| Goron Cave (`proof/src/run-v20/goronTrip.json`) | 29 | 82 | Meet the farmer and five walls, cross the southern ranch currents and enter both cave rooms. |
| Castle, Royal Valley and sky (`proof/src/run-v20/skyTrip.json`) | 37 | 98 | Solve both three-Link puzzles, visit Grimblade and the fountain, reach the tower and collect four Veil Falls pieces. |
| Western route (`proof/src/run-v20/westTrip.json`) | 43 | 100 | Match 36 in the cottage and 23 in the Wind Ruins crack. The last western piece is in Fortress room 36. |
| Tingle (`proof/src/run-v20/trophy.json`) | 43 | 100 | Speak again to request the count and receive the trophy. All 136 figurines are now available. |
| Music house (`proof/src/run-v20/medal.json`) | 44 | 100 | Complete Carlov’s collection, receive the medal and speak to the collector. |
| Back home (`proof/src/run-v20/complete.json`) | 44 | 100 | Return through Smith’s hall and walk upstairs. |

## Playing the long detours

* **Tingle.** Stand just south of the hole at (952,392), face north and fire the Cane of Pacci. Step into the charged hole and hold north for the upper ledge. The side-by-side view (`proof/src/tour-field-comparison.png`) shows the approach and landing.
* **Anju.** In round nine, approach the bird beside the guard from the open side. On the final round, catch the gold bird near the canal early. Carry the western white bird to the bank near (174,834), throw it east across the water and catch it again. [Cucco guide](TownCuccos.md)
* **Kinstone supply.** Repeating the last Cucco round paid 110 Rupees per win. The inn's 50, 200 and 400 Rupee rooms gave green, blue and red pieces respectively. Each room gave a random shape. Duplicate rewards stayed in the bag. The trip also used chest and excavation rewards. [Inn and partner locations](TownInteriors.md)
* **Goron Cave.** The boulder is pushed from the far side. Ride both southern [Lon Lon Ranch whirlwinds](GoronCave.md) before trying the shortcut.
* **Carlov.** The run used 172 existing shells, bought another 420 at Stockwell’s and spent one per draw. 576 draws (`proof/src/run-v20/medal.log`) produced 136 distinct figures and left 16 shells. The 440 duplicates paid five Rupees each. Lift the dust from the market rug, visit both the Hermit and Goron Cave, and finish the prerequisite fusions to unlock the full pool. [Town games](TownGames.md)

## What the checks prove

The story runner (`proof/src/playthrough.cjs`) started New Game in the bedroom. The extra trips (`proof/src/tour.cjs`) continued from its actual credits export. The runners use the game scripts, movement targets, item buttons, interaction choices and simulation clock in a headless JavaScript process. They use reproducible random streams. The existing story driver fixes random values during the castle garden entry and final battle. The extra trips keep one stream across exports. No chapter selection, supplied inventory, teleports, edited saves or merged branches count toward the result. A failed route can be retried from its last earned stop. This was an automated test with separate browser renders.

The story check (`proof/src/run-v20/story-verification.log`) covers 552,724 ticks, 363 distinct rooms and 44 deaths. The complete check (`proof/src/verify-tour.cjs`) verifies each predecessor’s SHA-256, the ordered chapter starts, cumulative event history, the USA pickup flags and the exact set of 100 IDs. It covers **1,441,913 ticks**, **444 distinct rooms** and **45 deaths**, including one after the credits. Its 130 additional receipts account for 40 more pieces and 90 more matches.

```powershell
$env:RUN_DIR='run-v20'
$env:PLAY_EASY='1'
$env:PLAY_SPEED='5'
node src/verify-playthrough.cjs
node src/verify-tour.cjs complete
$env:PICORI_RELEASE=(Resolve-Path release/staging).Path
node src/tour-export.cjs
```

For another run, choose a new empty run directory. The full runner (`proof/src/tour-all.cjs`) starts in the bedroom, verifies the story and plays the optional route using the same game buttons. It combines the early town trips and buys the remaining shapes before the town matches. It never uses an earlier character file as a starting template.

```powershell
$env:RUN_DIR='run-completion'
$env:PICORI_RELEASE=(Resolve-Path release/staging).Path
node src/tour-all.cjs
node src/tour-export.cjs --check-only
```

[Runner details](TourTesting.md) · Town comparisons (`proof/src/town-earned-comparison.png`) · Cuccos and market (`proof/src/tour-games-comparison.png`) · Mountain (`proof/src/mountain-tour-comparison.png`) · Ranch (`proof/src/tour-east-comparison.png`) · Woods and Veil Falls (`proof/src/woods-sky-comparison.png`)

The story trace (`proof/src/run-v20/story-verification.log`) found 126 samples without a target among 379,377 checks. The route used its own movement decisions. It does not certify every Easy arrow, every possible random outcome, every room or every separate reward revealed by a fusion. The [individual checks](Optional.md#evidence) that supply fixtures are separate from this chain.


The [late town interiors](TownInteriors.md) now contain the missing visitors. Some children and the teacher may still appear on the earlier street roster as well. The [round-nine guard](StreetPlacement.md) now steps clear of the Cucco. Some mine furnishings (`proof/src/mountain-tour-comparison.png`) differ from the USA reference.
