# Escape, the Wish and the ending

## Following Zelda out of the castle

| Inventory chapter | What to do |
| --- | --- |
| 158 · Escape | After freeing Zelda, let the two characters walk down to the blocked entrance. Turn west and take the stairs north. Follow the corridor north, turn east, then head north through the center of the garden. |
| 159 · Vaati’s Wrath | Approach the Minish Door with Zelda. The interruption leads to the final battle. |
| 160 · The Wish | Advance Zelda’s and Ezlo’s dialogue through the restoration of Hyrule, the gift of the green cap and the closing of the Minish Door. |
| 161 · The End | Watch the nine illustrations or press a movement or action key, or tap, to skip to the save choice. |

### Fairies during the escape

You can [equip an empty bottle](BottleCatch.md) and swing it toward a Fairy with **H** or gamepad **X**. Use **X** on the touchscreen.

In room 28, turn south at x = 136 to enter the lower alcove in 55. Break the two left jars. Face a loose Fairy and use the equipped bottle to catch it. Walk into a Fairy to refill all hearts immediately. A bottled Fairy restores up to four hearts when you press the equipped control again. Release it before Link runs out of health. Exit north at x = 408 and lead Zelda north from 28.

The supply tests (`proof/src/dark-supplies-test.cjs`) cover saving, manual use, a single revival and occupied bottles. The escape replay (`proof/src/run-ending.js`) catches one Fairy and collects the other before the final fight.

### Route and reloads

The escape starts with Link at (408,456) and Zelda at (408,424) in castle room 136/0. Rubble blocks the old south exit. The west stairs enter 136/55 on layer 2. A tested path crosses 136/53 and 136/28 and enters the garden, 137/1, at (136,392). Walk north toward (136,64). Approaching within 48 pixels on foot triggers the interruption and transfer to 139/0 at (176,136). Coordinates in this guide are room-local USA pixels.

Zelda follows the twenty most recent changes to Link’s position, facing, height and movement state. Saving the trail lets her resume following across stairs and after a reload. Each room uses its own rubble and blocked rectangles. The entrance warp pads at (360,456) and (456,456) disappear during the escape, even if both had been activated.

## The Wish and farewell

The [ending in the playthrough](https://youtu.be/UfEMNbjLd3Y?t=42518) starts at 11:48:38. Times below refer to that recording. The game waits for you to advance the dialogue, so your timing can vary.

| Video | What to look for |
| --- | --- |
| [11:48:38](https://youtu.be/UfEMNbjLd3Y?t=42518) | Link stands east of Zelda at (168,136). Zelda moves from (88,136) to (104,136). The Wishing Cap lies at (136,168). Ezlo leaves Link’s head, lands at (136,104) and regains his form as a sage. Both characters turn north to watch. |
| [11:49:37](https://youtu.be/UfEMNbjLd3Y?t=42577) | Ezlo raises his staff. The cap rises, travels to Zelda and settles on her head. She turns south, closes her eyes and brings her hands together. Three quick triangles and one slower pulse expand before the cap breaks. |
| [11:50:05](https://youtu.be/UfEMNbjLd3Y?t=42605) | The castle returns to normal. The five guards and maids thaw together, then react and turn independently. The Octoroks in Minish Woods and Tektites on Mt. Crenel disappear in sequence. |
| [11:51:08](https://youtu.be/UfEMNbjLd3Y?t=42668) | The three look toward the glowing Minish Door. Link approaches Ezlo at (136,128). |
| [11:51:39](https://youtu.be/UfEMNbjLd3Y?t=42699) | The green cap appears above Link. He turns south to receive it with both hands, puts it on, adjusts it and faces Ezlo again. The camera turns slightly to keep both faces clear. |
| [11:52:01](https://youtu.be/UfEMNbjLd3Y?t=42721) | Ezlo springs up, shrinks, lands and takes two walks north with a pause between them. Link follows to (136,112). Ezlo turns at (136,78) for his last line, leaves through the door at (136,64) and the light fades. |

## Illustrated credits

The [first portrait](https://youtu.be/UfEMNbjLd3Y?t=42740) appears at 11:52:20 in the recording. The eight parchment pictures show Link with the sheathed sword, Zelda with her shield, Ezlo, Link wearing Ezlo, a clover-carrying Minish, Vaati, Link laughing with Ezlo and the giant Chuchu. The [stained-glass finale](https://youtu.be/UfEMNbjLd3Y?t=42925) fills the last frame.

The [redrawn illustrations](../src/credits/) alternate sides as in the original on wide screens and center on narrow screens. The roll has no visible title, names, jobs or gameplay controls. Selecting chapter 161 replays just the illustrations. The save choice appears over the courtyard with the door closed. **THE END** appears after your choice.

## The clear save

At **161 · The End**, the [Credits recording](Music.md#playable-soundtrack) repeats until the last card. Skipping the roll stops the music and takes you straight to the save choice.

After the credits, **Save** records the completed game immediately. **Don’t Save** leaves the previous checkpoint in place while THE END is on screen. Selecting **Continue exploring** after either choice saves the completed adventure and returns Link beside [his bed at Smith’s workshop](Home.md#returning-after-the-credits) with full hearts, his equipment, quest progress and collectibles.

Ezlo gives Link the green cap during the farewell. When play resumes, Ezlo is back on Link’s head. You can ask him for advice, use [Minish portals](Portals.md#after-the-credits) and ride air currents. Older completed saves also restore Ezlo when loaded.

Saving records the bedroom as the current checkpoint. Reloading there skips the credits and the opening scene. Under **Inventory → Chapters**, **Resume furthest progress** follows the latest saved position. Select **161 · The End** to replay the credits, **160 · The Wish** for the full reunion or **153 · The Bells** to return to the castle before the final fights.

### Fight Vaati again

To fight with your current equipment, leave the house and head north through Hyrule Town to [Dark Hyrule Castle](DarkHyruleCastle.md). Use the red warp on the right in the entrance hall to reach the Big Key door. Walk through the door and cross the bridge. You can turn back before Vaati’s warning. Continuing north restarts the bells, the three Darknuts, all three Vaati battles, Zelda’s rescue and the ending. The towers and previously opened chests stay cleared. Ammunition used in the fight stays spent when you return home.

For a shorter replay, **Inventory → Chapters** lets you select **159 · Vaati’s Wrath**, **160 · The Wish** or **161 · The End**. These replays start with their original equipment. After either credits choice, **Continue exploring** restores the completed save’s inventory, including any Boomerang, Mirror Shield and Pieces of Heart earned after the first clear.

If the Magical Boomerang is missing from an older save, reload it. The game restores the item if the save records the upgrade or the opened center chest in the four-switch cave. Revealing the chest alone leaves it available to collect. If an earlier autosave erased both records, import a backup from before the loss.

Older versions placed Link at the start of **153 · The Bells** after a clear. On loading an older save still at that exact handoff, the game restores the final inventory from the archived credits and places Link beside his bed. It leaves later positions and deliberate chapter replays alone.

### The loading screen after a clear

The [title screen](Demo.md#the-loading-screen) shows a gold Triforce in the upper-right corner after you finish the credits and answer the save question. Both choices earn the marker. Starting the credits, defeating Vaati or reaching the last chapter alone does not award it.

The browser stores the marker separately as `minishCompleted`. It survives **Start over** and importing an earlier adventure. Clearing site data removes it. An existing or imported completed checkpoint, furthest save or saved ending replay restores it the next time the game loads. No save format change is needed. The badge stays off the gameplay screen and **THE END**.

The browser check (`proof/src/sky-browser-test.cjs`) starts with an empty profile, imports the chapter 161 save from `src/run-v29-release`, reloads and checks the Triforce, bedroom and chapter list. Run it with `RUN_DIR=run-v29-release`. The loading tests (`proof/src/demo-test.cjs`) cover an earlier active chapter with a completed archive, the older castle handoff, a fresh start and blocked storage.

## Returning to play after a cutscene

The Four Sword ceremony leaves all four Elements at their resting angles on the altar. The sword and tablet prompts disappear after use. Once the fake king reveals himself and Vaati leaves, the stained-glass room keeps its statues and the **Examine stained glass** interaction. The two temporary characters leave the room’s character list.

The tower preview, third-bell failure and restoration scenes use their own scripted casts. Normal castle encounters resume after the preview or retry. Zelda’s escape still uses the rubble, disabled warps and escort route. Once you continue from the credits, the bedroom, stairs, Smith’s workshop and South Hyrule Field use their ordinary postgame occupants.

The local `proof/src/return-endgame.cjs` check compares visible terrain and prop mesh counts, character lists and positions, altar poses and living enemy rosters with the same room loaded from a save. It covers the ceremony and gallery, castle staff, tower preview, bridge retry, Vaati’s forms, the arm exits, Zelda’s escape and the route from the bedroom into the field. The latter had eleven Octoroks in the test save. A save taken on the open rooftop doorway needs a step away and a fresh approach to trigger the transfer. Paired 47° views of the altar and gallery are in `proof/src/return-endgame-pairs.png`.

Two rematches from a completed bedroom save reached the ending through the castle, one with each save choice. One run also backed out before the bridge warning, re-entered and reloaded on the bridge. Both retained the collection, equipment, Ezlo and the arrows left after combat.

## Source and verification

[The scene controller](../src/dark-ending.js) uses the USA actor lists, transition records, positions, waits, movement targets and English message references. The extractor (`proof/src/dark-ending-rom.cjs`) reads the supplied retail USA ROM and the matching `tmc-master` scripts. It also supplies the script and message tables used by the earlier Sanctuary, castle and Vaati scenes.

The regression checks compare 125 script lists and their English messages against the supplied source. They cover keyboard movement, tap routes, both warp pads, six sustained cape jumps against the rubble, Zelda’s trail across saves, all ten ending scenes, thirteen ending dialogue references in order, both caps, the Minish Door, nine pictures, the save prompt and chapter replay. With the local proof tools and completed save available, run these checks from the workspace root.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/ending-sequence-check.cjs after
node proof/src/replay-ending.cjs
foreach ($suite in 'dark-story','dark-enemies','vaati-boss','postgame-ending') {
    node proof/src/return-endgame.cjs $suite
}
node proof/src/return-rematch.cjs --reload --backtrack
node proof/src/return-rematch.cjs --decline
```

The local rematch check (`proof/src/postgame-replay-route.cjs`) uses a completed bedroom save and repeatable game inputs. It covered two successive victories with a bridge reload and a third run with a retreat before the first warning. Both credits choices and an immediate export and reload kept Ezlo, the collection, the Mirror Shield and the ammunition remaining after battle. The browser comparison (`proof/src/postgame-home-compare.png`) shows Link beside the bed after continuing.

The ending test (`proof/src/dark-ending-test.cjs`) checks the bedroom save, both stair directions, Master Smith’s later dialogue and the return from South Hyrule Field. The Chromium test (`proof/src/sky-browser-test.cjs`) imported both an older completed game and a new bedroom save. After reload, chapter 161 was active, all 161 chapters were available and the Easy arrow pointed to the stairs.

The completed-save tests (`proof/src/boomerang-restore-test.cjs` and `proof/src/boomerang-vaati-replay-test.cjs`) replayed chapters 159–161 with both credits choices. The bedroom and exported save retained the Magical Boomerang, Mirror Shield and 44 Pieces of Heart. First clears kept the equipment earned on that run. The browser comparison (`proof/src/boomerang-comparison.png`) shows Inventory after replaying chapter 161. Equipping the restored item on X, throwing it and steering it also passed.

Garden, Minish Door and escape views (`proof/src/dark-art-comparison-2.png`) and the Wishing Cap scene (`proof/src/dark-art-comparison-8.png`) show the USA maps beside the 47° gameplay camera. The actors use the supplied EOW Zelda, guards and maids, LA Link and enemies, the animated Exelo bonnet and an adapted rig for Ezlo’s restored form. Link’s own LA cap mesh supplies the farewell gift. After the bonnet lifts off, a section of the same mesh with the LA hair texture closes the exposed crown.

The [regression tests](../tests/room-regressions.test.cjs) check positions, the prayer, cap handoff, final walk, image order, absence of visible text and the music stop on completion and skip. Chrome captures at 1280 × 760 and 390 × 844 compare the cards against the supplied USA references. The 3D gestures, camera movements, heights and spell effects are adaptations. The video was sampled at key moments and the USA scripts provide the movement targets. Individual frames can differ from the sprites.
