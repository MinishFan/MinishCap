# Version 35 · From New Game to the postgame

> These notes cover the original development workspace. Test tools, builds and visual references under `proof/` are local only. See the [current setup](../README.md#run-locally) and [wiki](README.md) for a fresh clone.

[Wiki](README.md) · [Route ledger](Route35.md) · [Test instructions](TourTesting.md) · [Optional routes](Optional.md) · [Release history](Release.md)

**Download the completed save (`proof/release/The-Minish-Road-v35-complete.json`)** · Verification log (`proof/src/complete-v35.log`) · Export check (`proof/src/save-readback-v35.log`)

In the game, choose **Settings → Export save** to back up your current adventure. Then choose **Import save**, select the downloaded JSON, check that it says **Chapter 161**, and choose **Replace save**. This replaces the active adventure and chapter history. Difficulty, speed and personal controls remain local to your browser. The release ZIP and hosted game keep this save separate.

The file opens beside the bed in Smith’s house after the credits. The [ledger](Route35.md) records 161 chapters followed by 21 postgame trips, 480 distinct rooms, 1,685,716 game ticks and 27 deaths. All 160 earlier chapter starts remain available.

The browser test (`proof/src/v35-browser-import.log`) imported the file through Settings in an isolated Chrome profile. The automatic reload preserved the completion mark, inventory, 20 hearts, trophies and chapter history. In the Inventory view (`proof/src/v35-save-import.png`), **0/4** means no leftover quarters. All 44 pieces have already formed eleven hearts.

| Collection | Earned |
|---|---|
| Health | 20/20 hearts, 44/44 pieces and six full containers |
| Kinstones | 100/100 distinct fusions and the Tingle Trophy |
| Figurines | 136/136 unique figures, Carlov Medal and music house access |
| Equipment | Mirror Shield, Magical Boomerang, Light Arrows, Remote Bombs, four bottles, 999-Rupee wallet and capacities of 99 arrows and 99 bombs |
| Lessons and reading | Eight Tiger Scrolls, three waterfall upgrades and all eight issues of the Swordsman Newsletter |
| Field quests | Eight Wind Crests, three Joy Butterflies, three Great Fairy upgrades, Percy’s reward and both Western Wood Rupee groups |
| Town quests | All ten Cucco rounds, Simon’s dream, both Borlov prizes, the bell, two tenants, two charms, the dog’s dish, bakery prize and Red Picolyte |

These are the audited goals. The route makes no claim to have opened every optional chest, collected every loose Rupee or seen every choice in a repeatable minigame.

## What to do before the credits

**Rescue Gregal before entering the tower from Cloud Tops.** Keep the red Kinstone half from the Temple of Droplets lantern maze. After the Royal Crypt, match it with the Stranger in town. Use the new warp in South Hyrule Field and pull the spirit away from Gregal with the Gust Jar. Claim his shells and return to the tower later for the Light Arrows. See the [walkthrough](FieldQuestTour.md#rescue-gregal-before-entering-the-tower-from-cloud-tops).

The first run (`proof/src/verified-v35.log`) found 332 checks without a guidance target on this detour. The [Easy guide](../src/guide.js) now covers the Stranger, the warp and the return to the main quest. A second New Game (`proof/src/verified-v35-confirm.log`) on the staged build found a target in all **418,380** samples across **1,173** objective and location combinations. The test checks target availability during the story. It does not judge every direction by sight.

The final package rerun (`proof/src/verified-v35-release.log`) repeated the story after the school fix and produced the same ending record as the second run. All three reached 161 chapters in order, earned 160 chapter starts and returned to the bedroom. Each visited 383 distinct rooms over 605,321 simulation ticks with 27 deaths. The first run continued with **11 pieces**, **12 matches** and **five boss Heart Containers** after the credits. The two replays were independent checks. Their saves never entered the first run.

| Story check | Verified on the staged replay |
|---|---|
| Library and Temple of Droplets (`proof/src/droplets-v35-release.log`) | Three returned books, both trials, Flippers, 41 Temple rooms, 13 chests and both boss rewards |
| Ascent and Palace of Winds (`proof/src/wind-v35-release.log`) | Royal Valley, six Crypt rooms, Veil Falls, five propellers, eight tower chests, 51 Palace rooms, 14 dungeon chests and the Wind Element |
| Dark Hyrule Castle and ending (`proof/src/verified-v35-release.log`) | 71 connected maps, eight chests, six locks, two shortcuts, the Four Sword gate, prison fall, garden, bottled Fairy, Vaati and the return home |

## After the credits

Leave Smith’s house and use the green cap at Minish portals. Entering a chapter from Inventory is unnecessary. Visit Anju and Simon early. The final Cucco round pays up to 110 Rupees and can be repeated to pay for rooms at the inn. The three room rates give different colors of Kinstone half.

### Fixes found during the tour

* **School exit.** The street landing is at (712,164) and the teacher stands at (712,172). The tap planner rounded the first step into the teacher’s footprint and searched the same path again each tick. The planner now preserves Link’s exact departure lane when rounding would enter an actor. A repeated blocked first step stops the tap. Teacher placement, room masks and collision radii stay unchanged. The direct walk test (`proof/src/school-exit-v35.log`) reached the inn on one tap in 583 simulation ticks.
* **Swordsman Newsletters.** Marcy checked item numbers against the internal lesson order, which could leave a paid subscription waiting after Link learned more techniques. The delivery check now maps each lesson to its scroll and counts each earned scroll once. The three waterfall upgrades remain separate. See [Marcy’s route](SideQuestTour.md).
* **Reading desks.** With all eight issues present, the ledger and loose mail overlapped six book positions. The updated post office (`proof/src/side-quest-books.png`) keeps both rows readable and both clerks clear of the props.

*The school landing ten ticks after tapping the inn in version 34 and version 35* (`proof/src/side-quest-school.png`)

The [Mirror Shield test](MirrorTour.md) checked an Octorok shot on both sides of the exchange. The Mirror Shield defeated the Octorok on the rebound after a reload. For the [Carlov Medal](FigurineTour.md), the run paid for 639 draws, including 503 duplicates. All 136 catalogue cards were checked. The music house yielded three gold Rupees and the 44th piece. The phonograph check selected all 52 entries with audio muted.

| Goal | Route |
|---|---|
| [Town side quests](SideQuestTour.md) | Anju, Simon, two rentals, Stockwell’s dog, Borlov, the bakery and Marcy’s newsletters |
| [Field quests](FieldQuestTour.md) | Sword teachers, butterflies, Great Fairies, Percy, bottles and equipment upgrades |
| [Mirror Shield](MirrorTour.md) | Digging walls, Goron Cave, the shield exchange and the return to Biggoron |
| [Figurines](FigurineTour.md) | Spend Mysterious Shells at Carlov’s, collect the medal and talk to Herb for access to the music house |
| [Librari](FusionTunnels.md) | After match 18, shrink at Lake Hylia. Take the west cave and hold Roc’s Cape across both gaps. Visit the island house for a full Heart Container. |

**Why 44 pieces alone leave one heart missing**<br>
Link starts with three hearts. Forty-four pieces add eleven, and the five boss containers bring the total to 19. Librari’s separate Heart Container brings the total to 20.

On the last trip, read the Wind Crest at (552,920) in Castor Wilds. Fly to it to check the destination, then to Lake Hylia. After visiting Librari, return through the cave using two westward jumps over the spike bars. The last trip (`proof/src/tour-finish.js`) keeps all 20 hearts through the cave and the walk home.

## How this was tested

The input runner (`proof/src/tour-all.cjs`) uses the game’s controls, Easy mode and ×5 speed. Each leg loads only the preceding leg’s earned progress. The verifier (`proof/src/verify-complete.cjs`) follows those files back to the bedroom opening, checks chapter order and compares saved flags with the acquisition log. The run uses automated inputs in a headless client. Visual coverage is separate, including the [character and enemy comparisons](CastMotion.md).

The story tests use reproducible random sequences, including fixed randomness for the garden approach and final fight. The postgame carries the random stream through each earned handoff. Some menu actions, including drinking from a bottle, use the game’s Inventory handlers directly. The route takes one tenant pairing and tries Red Picolyte. No inventory, health, quest flag or chapter unlock was inserted. When an input route or game bug blocked progress, the affected leg was retried from its last earned export. The ledger counts the retained run. Separate diagnostic trials and independent replays are excluded.

The last full story replay preceded the reading-desk decoration change. The final package passed the earned save check (`proof/src/save-readback-v35.log`) and browser test (`proof/src/v35-browser-import.log`) again after that change.
