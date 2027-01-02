# Hyrule Town optional encounters and rewards

[Room routes](TownInteriors.md) · [Cuccos](TownCuccos.md) · [Games](TownGames.md) · [Simon](TownDream.md) · USA and 3D views (`proof/src/town-optional-comparison.png`)

This pass extends the earlier town notes past the Fortress of Winds. The older progress limits in the games and simulation pages describe the first implementation.

## Temple of Droplets town detours

The [chapter 4.2 audit](https://www.zeldadungeon.net/the-minish-cap-walkthrough/temple-of-droplets/#c4_2) found two blocked interactions. Digging south left an invisible ledge across the passage to the third Kinstone. The tenants also refused to fill spare bottles if the first one was occupied. Compare the town rooms (`proof/src/town-droplets-comparison.png`) and see the town checks (`proof/src/town-droplets-checks.log`) and follow-up checks (`proof/src/town-droplets-final.log`).

| Stop | What to do |
| --- | --- |
| Stockwell | Buy the wallet, visit the [Great Fairy in Minish Woods](FortressWalkthrough.md) and open the ranch wallet chest so you can carry 999 Rupees. The Bomb Bag and Quiver cost 600 each. The bag appears after the wallet and a Boomerang. The Quiver requires the Bow. With the mountain bag upgrade and no earlier Quiver upgrades, these purchases raise the capacities to 50 each. |
| Carlov | The Fortress unlocks more figurines. A duplicate returns 5 Rupees. You can spend a single Mysterious Shell per draw. |
| Anju and Simon | Win ten rounds for Anju. The repeat round asks for three birds in 55 seconds. A successful round pays 10 per white and 50 per golden Cucco. Simon charges 10 Rupees. Collect the first heart from the dream chest, then play again for other prizes. |
| Candy | After the Fortress, look for the child outside the treasure game at (688,616). Match the blue half 113 for fusion 34 to uncover the landing in Trilby Highlands. |
| The two rentals | Fuse with Farore at the inn, talk to Gorman, then choose the first tenant. Fuse with the carpenter near the Post Office and leave and reenter the street twice. Speak with Gorman again and invite a second tenant. Reloading on the street does not advance construction. |
| [DLC 01 · Garden rental](DLC.md) | After defeating Vaati and filling both rentals, ask Gorman south of the library to build the last Oracle a house. |

Look for [Din’s red ponytail, Nayru’s long blue hair and Farore’s green buns](TownCastMotion.md#din-nayru-and-farore) at the inn or in their homes. Farore wears green and her charm turns Link’s tunic violet.

Visit each tenant and talk again after the introduction. The tenant scripts (`proof/assets/GBA-assets/tmc-master/data/scripts/hyruleTown/script_NayruMovedIn.inc`) look for the requested charm first, then an empty bottle. You can carry one charm from each tenant at once. [Equip a bottle on X](BottleCatch.md#liquids-and-charms), resume play and press **H** on the keyboard or **X** on the controller or touchscreen. Link’s tunic changes for 60 seconds of play. Din gives red, Nayru blue and Farore violet. Drinking a second charm replaces the first effect. Older saves still place a single charm in the first bottle.

Din doubles attack power. Farore increases it by half and halves incoming damage. Nayru reduces incoming damage to one quarter. Damage calculation (`proof/assets/GBA-assets/tmc-master/src/collision.c`) now charges protected hits immediately, with a minimum of one eighth of a heart.

For the wallet detour through Minish Woods, enter the hollow tree at (112,72). The spring stairs (`proof/src/boots-branches-comparison.png`) lead north between the lamps. A restored position at (120,80) previously pulled Link into the spring while he was backing away. The stair tests (`proof/src/droplets-spring.log`) check both actual landings, standing still on the threshold, backing away, and deliberate entry by keyboard and tap.

## Palace of Winds detours

These stops accompany [Zelda Dungeon’s Palace of Winds walkthrough](https://www.zeldadungeon.net/the-minish-cap-walkthrough/palace-of-winds/). The first two become available after the Temple of Droplets. Return for the others after meeting King Gustaf in the Royal Crypt.

| Stop | Match and result |
| --- | --- |
| [Gentari](FuserRooms.md) | Match red half 112 for fusion **28**. After the invention scene, ask Belari to swap bombs. The first press places a Remote Bomb and the next detonates it, even with no bombs left in the bag. Belari trades back and forth without changing the amount in the bag. |
| [Belari](FusionRewards.md#other-destinations) | Match red half 110 for fusion **10**. Open the chest at (488,168) in Wind Ruins room 4. With the Mt. Crenel fairy and Stockwell upgrades, this raises capacity from 50 to 99 and fills the bag. |
| [Anju’s henhouse](TownCuccos.md#the-rooftop-cucco) | Complete fusion **40** to move the ghost. Shrink at Romio’s, slip past the chicks and climb the chimney. The roof and street interactions now use different heights. |
| [Farore, Nayru and Din](TownFusions.md#joy-butterflies-from-town-fusions) | After opening the first rental, find each woman in her chosen house or at the inn. Match Farore’s 110 for **16**, Nayru’s 111 for **25** and Din’s 112 for **32**. Catch the released butterflies in Castor Wilds, Royal Valley and Wind Ruins to dig faster, swim faster and shoot arrows more frequently. |
| [Grimblade](DojoRooms.md#waterfall-upgrades) | Match red half 112 for **29**. Behind the waterfall at (248,840) in Veil Falls, learn Fast Split from Splitblade. The duplication gauge gains 12 units per frame instead of 6, up to 800. |

Focused checks (`proof/src/palace-extras.log`) use the local game and its supplied USA records. The Easy ×5 script (`proof/src/palace-extras-test.cjs`) starts each trip with the required equipment and supplies the matching halves. It covers both bomb exchanges, the Wind Ruins chest, the full trip from Romio’s door to the roof and back, all six pairs of tenants, and the duplication gauge before and after the lesson. The butterfly checks (`proof/src/town-butterfly-test.cjs`) separately exercise each catch and speed change. Run `node src/town-optional-review.cjs --palace` to regenerate the comparison views (`proof/src/town-palace-comparison.png`).

## Pieces of Heart

| Location | How to collect it |
| --- | --- |
| Bell above the north steps | Stand under the bell at (504,320) and **hold Jump** with Roc’s Cape. The default keyboard key is **J**. A short hop stays below the bell. After it rings, wait for the Piece of Heart to fall and walk over it. |
| Anju’s Cuccos | Talk to Anju beside the southeast pen. Win ten rounds. Repeating the final round pays for the birds again without duplicating the heart. |
| Simon’s Simulations | Enter at (376,592), pay 10 Rupees and defeat every wave. Open the first chest at (152,136) to receive a Piece of Heart and wake up. |
| Inn | Enter the crack near (940,382) while small. Walk west from the indoor landing to (88,52). |
| Figurine House | Speak to Herb at (315,712) after the Temple of Droplets. Show him figurines 1–130 in a second conversation. Enter the east door at (376,656). The Piece of Heart is at (120,116). Each of the three north chests contains 200 Rupees, subject to wallet capacity. |

The bell follows the USA manager’s whole-pixel bounds of x 489–520 and y 305–336. It checks for a Cape jump above 24 pixels and waits 90 ticks. The pickup starts at height 24. Leaving or reloading before collection lets you ring the bell again. The bridge and street masks still govern horizontal movement.

## Carlov and Herb

The [Dark Hyrule Castle walkthrough](DarkWalkthrough.md) numbers the bell heart 38 and the Figurine House heart 42. Both can be collected before the ending. Take the stairs at (80,888), talk to Carlov and operate the lever at (184,64). Each draw costs at least one Mysterious Shell. Extra shells increase the chance of a new figurine. Duplicates pay five Rupees. The display at (56,72) shows the collection.

After obtaining the Wind Element, check these requirements if the machine runs out of new figurines before 130. The numbers in the last column are decimal fusion IDs from the USA device code (`proof/assets/GBA-assets/tmc-master/src/object/figurineDevice.c`).

| Figurine | Requirement |
| --- | --- |
| 10 · Marcy | Fusion 44 |
| 22 · Beedle | Clear the market rug after the town takeover |
| 24 · Crenel Hermit | Enter the hermit’s cave at (168,88) on the cliffs. The room script (`proof/assets/GBA-assets/tmc-master/src/roomInit.c`) sets flag 0x70 on arrival. Speaking to him is optional. |
| 36 · Joy Butterfly | Any of 32, 16 or 25 |
| 37 · Gina | Fusion 48 |
| 45 · Goron | Enter the main Goron Cave chamber. The fusion preview alone does not count. |
| 66 · Goron Merchant | Fusion 51 |
| 67 · Spookter and Spekter | Fusion 40 and Royal Crypt progress |
| 111 · Golden Octorok | Any of 84, 86 or 61 |
| 112 · Golden Tektite | Any of 59, 74 or 13 |
| 113 · Golden Rope | Any of 73, 85 or 60 |
| 130 · Big Blue Chuchu | Temple of Droplets flag 72, or the end credits |

Herb’s script (`proof/assets/GBA-assets/tmc-master/src/npc/sittingPerson.c`) checks every ID from 1 through 130. His USA congratulations mention the Medal even before it can be earned. The house opens immediately, and the phonograph has 28 tracks until the game is cleared.

After the credits the phonograph has 52 tracks. Carlov adds **131** Zelda & Link, **132** Minish Ezlo, **133** Black Knight, **134** Vaati Reborn, **135** Vaati Transfigured and **136** Vaati’s Wrath. At 136 the Medal takes the shell counter’s place in Inventory (`proof/src/carlov-inventory.png`), following the USA pause menu (`proof/assets/GBA-assets/tmc-master/src/menu/pauseMenu.c`). Remaining shells stay in the save. The award and its icon use a gold relief of the LA face used for Carlov.

## Underground

Face north at (728,408) and use the **Mole Mitts** once on the alley wall. Link arrives facing into the Digging Cave at (728,643). **Walk north** to the first row of soft earth. Face a dirt block or tap it, then use **Dig** (default keyboard **N**, or **X** with the Mitts equipped).

Dig east for the chest at (824,664) and northwest for the one at (600,456). At the narrow gap near (680,516), **face south and dig**. This clears the half-tile rim above the removed earth, including when restoring an older save. Follow the tunnel west to the third chest at (376,488). All three give different red Kinstone halves.

Take the ladder at (392,536) to the underground. Go east for 100 Rupees at (168,248). From (296,232) push the rock right three times to fill the first hole. Return by the same ladder.

**To leave**, retrace the tunnel and walk south over the two arrows at (728,664) or tap them. Facing south and using Dig at the entrance also works. The arch stays open for the next visit. If an older save left Link beyond the exit, loading it returns him to the entrance with his dug paths and collected rewards intact.

The town well drops into a small chamber. Its upper ladder returns to the street and its east passage leads into the larger underground room. Use the Flippers in the southern pool. Bomb the cracked blocks in the northern maze. Their locations are saved alongside the other split stones.

To lower the **200-Rupee chest**, move the big block with three Links to access the eastern corridor. Push the west rock east, the east rock west and the south rock north. The three holes form a walkable lane when filled. Stand south of the statue and use **Pull statue** twice. Push it sideways to clear the lane. From the north, push the chest pillar south into the last hole at (360,376). Each move survives a reload. Saves that already collected the reward keep it open.

The remaining underground chests contain 100 Rupees each at (360,88), (168,248) and (408,456), plus a Kinstone at (552,248). Eight Keese in the underground and three Beetles in the digging cave use the normal enemy defeat records.

## Verification

Run each listed script with Node from the workspace root. The room tests use the game scripts with CPU rendering stubs. The comparison image uses the production renderer and static USA backgrounds side by side.

| Local script under `proof/src/` | What was exercised |
| --- | --- |
| `town-bell-test.cjs` | Postgame starting positions, Easy ×5 setting, keyboard tap, held jump, edge rejection, steering, interrupted jump, pickup, full heal and reload. |
| `town-cucco-test.cjs` | Ten USA goal and spawn tables, one full tap-controlled round, then a ten-round sequence with keyboard lifts, throws, natural flight, saved levels and reward checks. The latter positions Link near each bird and the pen and advances the remaining timer. Separate scoring fixtures check repeats and completed collections. |
| `town-dream-rom-test.cjs` and `town-dream-test.cjs` | USA room grids, 199 records including managers, enemy definitions, all four difficulty tables, eight fight schedules and 15 waves. Tests pin the random word, invoke bomb damage at enemy positions and verify ten prize rolls, death, retries, inter-wave reloads and waking up. Temporary fighters never enter the overworld defeat list. |
| `town-games-test.cjs` | Borlov’s choices and payouts, Carlov’s draws, the collector’s 129/130 gate, routes to all three chests and one-time payouts, merchant stock, Medal and 52 phonograph selections. Collection, fusion and late-story states are seeded. Audio playback is stubbed. |
| `proof/src/carlov-route-test.cjs` | Compare all 136 unlock rows to the USA ROM and check all 16 fusion alternatives. Enter the hermit’s cave without speaking. At Easy ×5, ring the bell, buy all 130 pre-clear figurines, show Herb, open all three chests for 600 Rupees and take the heart. Check reloads and a return visit. Change to a cleared story, buy the last six and verify the Medal. The test supplies prerequisites and shells and fixes the draw rolls. |
| `proof/src/carlov-inventory-test.cjs` | In a temporary Edge profile, start with 135 figurines, pull the lever, reload the award save and select the Medal in the original shell slot. Check the actual rendered icon against the reference (`proof/assets/References/quest-status.png`). |
| `town-optional-review.cjs --castle` | Compare the hermit’s cave, town dojo, Carlov and Herb (`proof/src/town-castle-comparison.png`) with the matching USA map views. |
| `dig-stuck-route.cjs` | Test the sealed wall, keyboard and touch entry, digging north, rolling, walking out and re-entering at ×1 and ×5. Check the USA trigger boundaries and landing offsets, six old save positions and three valid chamber saves with partially collected chests. Compare the desktop and phone views in `dig-stuck-enter-comparison.png` and `dig-stuck-phone-comparison.png`. |
| `town-underground-test.cjs` | Walk from the inn’s crack to the pickup. Use bomb hit fixtures on all 25 cracked blocks. Check Keese and Beetle persistence. Start at the different corridor approaches and operate the rocks, statue and chest through interactions. Check all five underground chests. In a separate continuous trip, dig from the street to all three halves, descend to the 100 Rupees, seat the west rock and return to the street. Reload after digging the rim and collecting rewards. |
| `town-street-test.cjs`, `town-rent-test.cjs`, `town-bottles-test.cjs` | Test both housing stages, all tenant pairings, declining or repeating a charm request, four bottle slots, saved effects, occupied bottles, upgrade prices and Candy’s blue match. |
| `town-optional-review.cjs --droplets` | Earlier comparison of the digging fix, the first filled socket and Din’s house. See [bottle checks](BottleCatch.md#checks-and-comparisons) for the current X controls. |
| `town-rooms-test.cjs`, `town-doorways-test.cjs`, `town-landings-test.cjs`, `town-people-test.cjs`, `town-art-test.cjs` | Compare 66 original interior maps to the local USA image. Check 179 transfer records, 24 seams, 38 rooms with residents and 68 town scene builds. These tests exclude the Temple and sky-route maps appended to the shared room table. Those use separate transition and actor controllers. |
| `town-optional-review.cjs` | Render the bell, collector room, last simulation wave and underground puzzle against the matching map view. The static backgrounds omit dynamic actors and rewards. |

Additional regression checks covered town travel, street gates, market masks, rental choices, the bridge, ice passage, shops, Anju’s early dialogue, post-festival patrols and both Palace and Dark Castle combat suites.

## Remaining coverage

The [full Easy ×5 route](Playthrough.md) won the ten timed Cucco rounds, completed Simon’s simulation, earned the 33 town matches and unlocked all 136 figurines. It then obtained the medal and the last heart in the music house. The focused room tests above still cover individual variants. The new simulation formations reuse the project’s combat rigs and attack routines. Moldorm, Sluggula, Like Like, Scissors Beetle and Ghini use shared pursuit behavior in this arena, so special attacks and movement can differ from the cartridge. The underground puzzle models the solution path and preserves partial progress. Free movement of the objects into unrelated dead ends and cartridge-exact rock acceleration are unverified.
