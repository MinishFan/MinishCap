# Ways to help The Minish Road

[Wiki](README.md) · [Play](https://minishfan.github.io/MinishCap/) · [Run locally](../README.md#run-locally) · [Open issues](https://github.com/MinishFan/MinishCap/issues)

Pick one unchecked task. A report about one room, one controller or one phone is useful. If you have a longer change in mind, check the open issues and share your plan so others can join in.

**New here?** Try the two-finger test below, update the pet guide or make the map easier to read with reduced motion. All three are possible with a fresh clone.

Interested in designing a quest? Browse the [future postgame DLC events](#future-postgame-dlc-events). These ideas contain ending spoilers.

## Playtesting and guides

- [ ] **Try moving and rolling with two fingers.** In an open field, hold right and tap B. Repeat at ×1 and ×5, lifting a different finger first each time. Check that the held direction still works after a roll and that releasing both fingers stops movement. Include your device and browser in the [report](https://github.com/MinishFan/MinishCap/issues/new). See [touch controls](Controls.md#touch-and-gamepads).
- [ ] **Check Replay after rotating a phone.** Tap a destination in portrait, rotate to landscape, tap another and reach the next checkpoint. Watch [Replay ×5](Controls.md#replay-and-speedrun-timer). Check both destinations, the timer and the return to your paused adventure. Record the first point where playback differs.
- [ ] **Inspect a dojo for visible clipping.** Visit [Grimblade, Scarblade or Swiftblade the First](DojoRooms.md). Watch the teacher’s hair near the shield while idle and speaking. [Earlier checks](TownCastMotion.md#verification) found overlapping bounds. Report which poses actually show an intersection, if any.
- [ ] **Update the town pet guide.** [Town cast notes](TownCastMotion.md#art-and-animation) still describe a shared fox model. Check `animal()` in [wild-town.js](../src/wild-town.js) and [current animation notes](CastMotion.md). Identify the dog and two cat models and label the old description as historical.
- [ ] **Refresh Simon’s reward guide.** Update [Battle and rewards](TownDream.md#battle-and-rewards) and [town coverage](TownInteriors.md#limits-of-this-build). Trace the [four pools](../src/town-dream-data.js) of 2, 4, 6 and 8 formations through [`roll()`](../src/town-dream.js). Distinguish the first Piece of Heart from the [14 repeat rewards](ChestWorld36.md#repeatable-rewards).

## Controls and accessibility

- [ ] **Give map pins a steady highlight.** In [inventory.css](../src/inventory.css), respect `prefers-reduced-motion` for `matchPulse`. Check that a new Kinstone marker stands out from ordinary pins without pulsing. Test both motion settings and the Mayor’s cabin marker.
- [ ] **Make dialogue easier to follow with a screen reader.** Start with [dialogue pages](../src/chapter.js) and [answer buttons](../src/road.js). Have a screen reader announce the speaker and line once per page, then only the selected answer as it changes. Check a three-way choice, wrapping and confirmation by keyboard.
- [ ] **Guide players through Simon’s Simulation in Easy mode.** The [arena objective](../src/town-dream.js) uses the chest position during combat. Update [the arrow](../src/guide.js) to follow a visible living enemy in either enemy group, then the chest after the last wave. Check a mid-wave reload at ×5 and confirm Normal mode hides the arrow.

## Models, animation and rendering

- [ ] **Implement the remaining 31 figurines in 3D at Carlov’s shop, including the group scenes and bosses.** Pick one [artwork-only entry](TownGames.md#figurine-gallery) and reuse suitable in-game models in [figurine-models.js](../src/figurine-models.js). See Tingle’s group in No. 064 for an example of posing several figures on separate bases. Check that the entire scene fits on a phone as it rotates and that players can switch back to the original artwork. The task is complete when all 136 figurines have rotatable 3D views.
- [ ] **Give roaming cats a walking gait.** Match paw movement to distance travelled in [`watchCats()`](../src/wild-town.js) using the existing [cat rigs](../src/town-people.js). Check both cats walking, stopping and swiping at Minish Link. Preserve their paths and the five active claw frames.
- [ ] **Check the Palace Darknut’s first shadow.** Compare a fresh load of Palace of Winds room 12 with entering from the previous room in Chrome. If the [reported delay](LateEnemyMotion.md#what-to-watch-for) reproduces, adjust [`armourReady()`](../src/late-enemy-motion.js). The chest armour, legs and shadow should appear together without reloading textures every frame.

## World and quests

- [ ] **Check where the teacher and children appear late in the story.** Compare the [street](../src/wild-town.js) and [indoor visitors](../src/town-people.js) before and after global progress 8. Resolve [duplicate appearances](TownInteriors.md#limits-of-this-build) using the original resident records. Revisit after a reload and verify that the teacher’s fusion 94 stays available until completed.
- [ ] **Investigate the northern Lake Hylia water cave.** The [lake guide](DropletsEntry.md#north-ice-cave) identifies an unconnected entrance at (696, 88), area 53 room 7. First document the entry conditions, currents and return point from the USA records. Then test both directions by keyboard and tap, including reloads. Keep the [ice route](../src/woods-ice.js) and [Digging Caves](DiggingCaves.md) working independently.

## Future postgame DLC events

[DLC 01 · A Home for the Last Oracle](DLC.md) is playable. The following **fan proposals** have no release order yet. The links document what survives in the game or an early build. The new routes, dialogue, puzzles and rewards are suggestions for after Vaati.

To look up a USA message such as `33:58`, open the game and enter `source.groups[33][58]` in the browser console. Both numbers are decimal.

### Unfinished business

- [ ] **Romio and Julietta’s wedding.** [Figurine 56](https://zelda.mtwildwood.net/minish-cap/text/09/) says the couple are waiting for their pets’ approval. Let Minish Link cross the [rooftops](LibraryBooks.md) to find out what [Rolf](https://zeldawiki.wiki/wiki/Romio) and [Scratcher](https://zeldawiki.wiki/wiki/Julietta) want. Win over both pets, then return at full size for a courtyard wedding. Keep the library route open.
- [ ] **David Jr.’s first expedition.** After all 100 fusions, [David Jr. asks to go adventuring](https://zelda.mtwildwood.net/minish-cap/characters/david-jr/). Meet him at [Lake Hylia](FuserRooms.md#routes) with the Tingle Trophy. Follow his hand-drawn map to three landmarks and let him dig up the treasure. Hang the signed map in Link’s bedroom.
- [ ] **The two ghosts of Royal Valley.** The [graveyard ghost](https://www.zeldadungeon.net/wiki/Spekter) wonders about the prankster in town. After [fusion 40](RoyalValley.md#side-paths), follow a trail of startled Cuccos from Anju’s house to a reunion in the graveyard. Keep the henhouse crack clear and Borlov’s harder game unlocked.
- [ ] **Gregal’s last lesson.** [Missing the early rescue](https://zeldawiki.wiki/wiki/Gregal) costs Link the Light Arrows. Let the [Wind Tribe](CloudTops.md#wind-tribe-and-gregal) offer an archery course using ordinary arrows and moving targets. Award Light Arrows if the rescue was missed. Give existing owners a commemorative target. Preserve Gregal’s fate and his original reward if still pending.
- [ ] **A royal rematch.** [Figurines 6 and 49](https://zelda.mtwildwood.net/minish-cap/text/09/) recall Smith’s draw with young Daltus and the Blade Brothers’ tournament wins. Have Smith invite Link to a friendly exhibition against past champions. End with a Smith–Daltus rematch and a plaque in the workshop. Leave the opening festival result intact.

### Unused items, dialogue and early ideas

- [ ] **Breakfast for Zelda.** [The E3 2004 demo](https://www.nsidr.com/archive/e3-2004-the-legend-of-zelda-the-minish-cap/) had Zelda send Link for milk. Separately, [unused text describes butter](https://zeldauniverse.net/2018/09/04/princess-zeldas-study-minish-cap-featured-lon-lon-butter-early-in-development/). Have Zelda visit Smith’s house and ask for breakfast. Let Link buy the [30-Rupee ranch refill](Completion36.md#alternative-answers) and take one bottle to the bakery for buttered brioche. Return that bottle empty and leave the others untouched.
- [ ] **The smallest mail route.** The [postbox bounced in a promotional game](https://zeldauniverse.net/2024/11/12/zeldas-study-unused-assets-in-minish-cap-suggest-a-connection-to-the-wind-waker/). A Minish also mentions a friend in the library in [USA message 33:58](../src/text.js). Have the box signal a tiny letter. Carry it through the rafters, deliver the reply and unlock a postcard at home. Keep [paid newsletters](SideQuestTour.md#swordsman-newsletter) separate.
- [ ] **Stockwell’s Fire Rod.** The game has [pickup text](https://zelda.mtwildwood.net/minish-cap/items/fire-rod/) and a [350-Rupee price](https://zelda.mtwildwood.net/minish-cap/text/2e/). Let players try the rod on distant braziers before deciding whether to buy. Save the purchase once and restrict new fire targets to DLC puzzles so the Lantern keeps its role.
- [ ] **The Answer House.** [USA messages 71:40–43](../src/text.js) mention splashing water, a middle choice and a formidable cat. Build a Minish riddle trail from a fountain to the middle of three doors and finally to a house guarded by a cat. Let players reread clues, retry a wrong door and collect a tiny door sign once.

### Unused rooms and trials

The [unused map survey by Dark Linkaël](https://www.triforce-legend.com/v6/tmc-les-endroits-inutilises/) shows several layouts with no working exit. For each proposal, verify the USA room data first and add a safe way back before testing the puzzles. Area numbers prefixed with `0x` are hexadecimal.

- [ ] **Gustaf’s sealed wing.** Ask Dampé to open a side passage to [Royal Crypt rooms 3, 5 and 6](OptionalLate.md#verification-scope). Dodge the false Rupees, solve the clone switches and reach the [unused chest in room 5](ChestLate36.md#coverage). Give its new prize a separate DLC flag and keep the original return warp usable.
- [ ] **The Four Sword proving ground.** Let Swiftblade the First open the three chambers of test area `0x47`. Form four Links to push the large block and stand together on the giant switch. Offer a retry when a clone breaks formation and record a best time separately from the main run.
- [ ] **Melari’s lost rail line.** Turn the lava, cart and tunnel in area `0x57` into a rescue run. Find a stranded miner, switch the rails and bring the cart back to the depot. Test falling into lava and reloading on both sides of the tunnel.
- [ ] **Smith’s old armoury.** Area `0x40` contains equipment racks, barrels and movable blocks. Have Smith lend Link a key to retrieve an old tournament shield. Reset stranded blocks on request and display the shield in the workshop without changing the equipped shield.
- [ ] **A seed for Deepwood.** [Deepwood Shrine room 19](Deepwood.md#room-d19-in-the-usa-rom) has no entrance in the USA game. For a postgame quest, let Festari open a temporary Minish passage with a return route. Use the Gust Jar to guide a seed to a planter and grow a flower in the village. Leave the shrine’s keys and boss state untouched.

### Mysteries to explore

- [ ] **The two missing Blade Brothers.** [Newsletter 3 and the cast disagree](https://www.zeldawiki.wiki/wiki/Blade_Brothers). Swiftblade counts nine living siblings including himself, but players meet seven living masters and one ghost. After [all eight scrolls](DojoRooms.md#lessons), follow two letters to travelling instructors who test combinations of existing techniques. The discrepancy alone cannot establish that two characters were cut.
- [ ] **What feeds Veil Falls?** [Smith wonders about the water upstream](https://zelda.mtwildwood.net/minish-cap/text/32/). Follow floating leaves from the [summit](VeilFalls.md#from-king-gustaf-to-the-summit) to a hidden spring and bring Smith a sketch. Keep Gustaf’s stone door and all [five waterfall fusions](Entrances.md#waterfall-entrances) independent.
- [ ] **Biggoron’s Dungeon.** [USA place name 7:40](../src/text.js) could simply refer to the existing Goron Cave. Use it as inspiration for a new chamber after the [Mirror Shield exchange](MirrorTour.md). Have the six workers uncover a reflector puzzle where Link redirects light into the rock. Leave the original shield and bottle rewards intact.
- [ ] **The three castle windows.** [Unused stained glass and three Pearl sprites](https://zeldauniverse.net/2024/11/12/zeldas-study-unused-assets-in-minish-cap-suggest-a-connection-to-the-wind-waker/) survive separately. Pair them in a new puzzle where Zelda asks Link to match each Pearl’s light to a window and reveal a mural. Keep the Pearls in the puzzle room, separate from the four Elements.

### How to test a new event

Use the [Oracle rental](../src/town-rent.js) as a working example. Gate each event on the active adventure’s `dungeon.dark.gameClear`, save progress under its own `dungeon.dlc` key, validate [save imports](../src/save-files.js) and show its status in [Inventory → Chapters](../src/inventory.js).

Check a pre-Vaati save, an older completed save, declining and returning, a mid-event reload and a second visit after the reward. Replay the ending and return home. The event should keep its progress without duplicating prizes or changing the totals of 161 chapters, 100 fusions, 44 Pieces of Heart and 136 figurines. Add the playable instructions to [DLC events](DLC.md) when the event ships.

## Tests and development tools

- [ ] **Test a failed save import.** Give [`saveFiles.commit()`](../src/save-files.js) a fake storage object that fails on its second write. Verify that an existing adventure survives, a fresh profile stays empty and the error reaches the caller. Include a successful import as a control.
- [ ] **Catch broken wiki links in pull requests.** Extend the [checks](../.github/workflows/lint.yml) to validate relative links, heading anchors and filename case on Linux. Try a deliberately misspelled link and a missing heading. Ignore example paths in code blocks. The check should run without `proof/`.
- [ ] **Measure performance on a real device.** Follow the same short path through [Minish Woods](NatureDesign.md) three times at ×1. Record device, browser, viewport, frame times and any visible pauses. Separate the first visit from later visits so someone else can repeat the comparison.

## Sharing your work

For a [bug report](https://github.com/MinishFan/MinishCap/issues/new), include the room or chapter, exact steps, expected and actual results, device, browser, controls, difficulty and game speed. Mention whether reloading changes the result.

For a [pull request](../README.md#submit-a-change), describe what you tested and link the relevant task. Follow the [project guidelines](../AGENTS.md), [run lint](../README.md#linting) for code changes and compare visual changes from the same camera angle. Keep saves, private source material and captures in the ignored `proof/` folder. Mark a task complete when the change or verification lands and link the result.
