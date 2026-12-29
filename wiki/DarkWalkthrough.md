# Dark Hyrule Castle walkthrough audit

The route follows [Zelda Dungeon, chapter 6](https://www.zeldadungeon.net/the-minish-cap-walkthrough/dark-hyrule-castle/). Room numbers, item behavior, flags and message selectors come from the supplied USA data. Numbers 38–44 refer to the guide's collection order.

**[Version 29](Release.md#version-29--29-december-2026)** includes the fixes below. The packaged castle replay (`proof/src/verified-v29.log`) covers **71 of 71 connected maps and all eight chests**. The side routes (`proof/src/dark-optional-checks.log`) cover the final seven pieces, a separate twentieth heart, the late lessons and the collection rewards. The previous completion save remains unchanged.

## Initial list of missed areas and events

The earlier story replay visited 67 of 71 connected castle maps and opened six of eight chests. The separate completion route recorded 44 pieces and 19 hearts. The following list distinguishes missing behavior from routes that still needed a connected test.

| Section | Gaps and checks |
| --- | --- |
| 6.1 · Overworld | Check Down Thrust, Great Spin, Greatblade, the town bell (38) and the Lake jump (39). Northern Lake Hylia lacks four Like Likes and a Moldorm. Check the last wall, all seven digging chests, the ranch exit (40), beanstalk (41), Goron Cave, the fourth bottle and the collector’s pre-clear door, chests and heart (42). |
| 6.2 · First castle visit | Check the west approach, ceremony, glass, return switches and three statues. The replay skipped the supply alcove, the Minish fall to B2 in 58 and the Map in 55. Check the prison, key, fake doors and passage back outside. |
| 6.3 · Last hearts | Trace the schoolyard block and chests (43), the three Forest Minish offers, Veil Falls cave (44) and the Lake Hylia hole. The earlier completed file lacked the full Heart Container from Librari. |
| 6.4 · Towers | The replay skipped the Compass in 32, lower rooms 43 and 44 and the northwest exterior in 137/2. Check both boards, deflections, throne, platforms, Gust Jar bombs, levers, bridges, all four tower paths, supplies, Fairy bottles and both warps. |
| 6.4 · Finale | Check the bell run, Darknut counters, Reborn’s binding attack, Transfigured’s rubble and drops, Zelda’s escape, the two arms and reflected volleys, credits and clear save. |
| 6.5 · After the ending | Verify both sides of the clear gate, the sixth Goron, Biggoron’s delayed shield exchange and projectile reflection. Test the six additional figurines and the Medal in Inventory. |

## What changed and what passed

### 6.1 · Before entering the castle

* **Sword lessons and town.** Fixed the Easy arrow inside Swiftblade’s school. Checked [Down Thrust, Great Spin and the fifteen-turn upgrade](DojoRooms.md#after-the-palace-of-winds). The bell drops piece **38**. The figurine test (`proof/src/carlov-route-test.cjs`) checks the hermit’s cave entry, the Big Blue Chuchu requirement and 16 alternative matches. Once figures 1–130 are present, [Herb](OptionalTown.md#carlov-and-herb) opens the house with three chests worth 600 Rupees and piece **42**. The Medal comes later.
* **Lake Hylia and Lon Lon Ranch.** Restored the Cape crossing to piece **39**, four buried Like Like records and a segmented Moldorm. The [northern route](GoronCave.md) checks match 35, seven digging chests, three ladder pairs, piece **40** on the ranch island, piece **41** on the beanstalk, both beanstalk chests and both Goron Cave chests. Eenie and five walls make up the six partners. Wall 106 brings the sixth worker when visited last. The cave awards the fourth bottle and 200 Rupees.
* **One buried enemy.** The USA position (328,184) and its four neighbors are solid. That Like Like stays underground. All five enemy records were checked. The shield theft and recovery test uses the accessible thief at (600,168). Lake comparison (`proof/src/dark-lake-comparison.png`)

### 6.2 · From the garden to the King’s Key

* The earlier sword lesson left the south door unlocked. Returning from the stained glass now sets a separate lock. [Four Links on the lower panels](DarkHyruleCastle.md) must hold both switches. The replay (`proof/src/run-castle.js`) crosses left to right. The story checks (`proof/src/dark-story-test.cjs`) cross right to left, try a single plate and reload before and after the door opens.
* The replay takes the west ladder, completes the ceremony, examines the glass again, frees all three statues and visits the supply alcove. It follows the [Minish fall](DarkPuzzles.md) from 51 to 58, passes the Spark and enters 56 and 57. It frees Daltus, uses his key, takes the Map and returns to the garden through the front entrance before going back inside.
* Restored 153 upper floor cells in 51 and four one-way drops, including the shortcut behind the Map chest. [Comparison sheets](DarkArt.md) show the ledges, both levels of the fire bar room, the south door and the detours. The map tests (`proof/src/dark-walkthrough-tests.log`) cover 332 route samples and 40 fall tiles. Spare room 136/27 has [no normal connection](DarkMaps.md).

### 6.3 · Last two pieces and the full container

The [school and Forest Minish route](WoodsAndVeilTour.md#final-hearts-before-vaati) now includes the Scissors Beetle and its jaws, the four-Link block, three red Kinstone chests and piece **43**. The pink house offers three matches when the shared pool still has one available. Two cutaways show the shore rising and the Lake Hylia hole opening. Jump west at (184,536) with the keyboard or a tap, then dig for piece **44** and 50 shells.

Match 18 opens the tunnel to [Librari’s house](Librari.md). Two Minish Cape jumps and the eastern ladder lead to his full Heart Container. A copy of the earned 19-heart save reached **20 hearts, 44 pieces and 100 fusions**, kept the reward after reload and returned to the stump. The original export was preserved.

### 6.4 · Towers, Vaati and the escape

* The [tower route](RunTowers.md) now visits both southern lower rooms (43 and 44) and the northwest exterior (137/2). The throne shakes after the guard falls. The Compass hint leads east first. The [puzzle tests](DarkPuzzles.md) cover both blue floors and resets, the cannon formations, both throne directions, switches, bridges, the southeast solo spin, keys and shortcuts.
* The [Gust Jar can hold and launch a Bob-omb](DarkEnemies.md) across the pit in room 17. The timer wave uses red, black and red Darknuts. Remote Bombs stun them and the Cape allows a counter from behind. Combat checks (`proof/src/dark-combat-walkthrough.log`) include the third bell, game over and retry.
* [Vaati Reborn](VaatiBoss.md) fires lasers and can bind Link. Press repeatedly to break free. In Transfigured, the USA handler shatters falling rocks without dropping items. Cut the settled purple patches for supplies. Wrath’s arms burrow and surface. The boss tests (`proof/src/vaati-walkthrough.log`) check all four eye patterns, the Cane, both arm interiors, the Lantern and the reflected volleys.
* The northwest heart jars and [two Fairies in room 55](Ending.md#fairies-during-the-escape) release pickups. The replay caught one Fairy in an empty bottle and walked into the other to heal while escorting Zelda. The bottle checks (`proof/src/dark-supplies-test.cjs`) exercise manual use, a single revival and reloads with occupied slots.

### 6.5 · After the credits

With match 14 and a clear save, [Biggoron](GoronCave.md#the-mirror-shield) accepts the shield. Spend 36,000 game frames away from the summit and return. The Mirror Shield now uses the supplied LA model and held skin. The shield check (`proof/src/dark-lake.log`) compares ordinary blocking with a damaging reflected beam against a ranch Octorok after reload.

The six [post-clear figurines](OptionalTown.md#carlov-and-herb) take the collection to 136. The Carlov Medal (`proof/src/carlov-inventory.png`) replaces the shell counter in Inventory. The saved shell balance remains intact.

## Replay and limits

The input log (`proof/src/dark-final-gyorg.log`) continues the earned version 28 save at **141 · Four Elements**. The automated Easy ×5 route uses repeatable random choices, normal movement, inputs and death recovery. It reloads its own saves between legs. It takes 94,988 simulation ticks and four deaths to reach the bedroom at (93,72). Both warps, all six Small Key locks, the Big Key, ten ending scenes and 25 credit cards were covered. The browser import (`proof/src/dark-browser.log`) confirmed chapter 161 remained active and Link could walk away from the bed.

The verifier (`proof/src/verify-playthrough.cjs`) found a target in bounds for 55,135 samples across 155 new objectives. The inherited history includes one missing target in chapter 62, before this replay starts. The sample check covers presence and bounds. Separate tests check the actual panel, Map, Compass and prison targets.

The 25 castle and related checks (`proof/src/dark-walkthrough-tests.log`) and six focused checks (`proof/src/dark-optional-checks.log`) ran separately. The optional tests use late-game starting points and supply some earlier lessons, crests, matching halves or shells. The figurine test fixes the draws and changes the clear flag after the first 130. These branches were exercised on separate files. The [3D comparisons](DarkArt.md) cover selected frames. Exact animation timing and every possible enemy interaction remain unverified.

To repeat the last four legs with the saved prefix in `src/run-dark-final`, run these commands from the workspace. They replace only the replay outputs in that directory.

```powershell
$env:RUN_DIR='run-dark-final'
$env:PLAY_EASY='1'
$env:PLAY_SPEED='5'
$env:PLAY_CASTLE_EXTRAS='1'
node src/playthrough.cjs ending gyorg
node src/verify-playthrough.cjs
```
