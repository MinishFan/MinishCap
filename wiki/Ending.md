# Escape, the Wish and the ending

## Following Zelda out of the castle

| Inventory chapter | What to do |
| --- | --- |
| 158 · Escape | After freeing Zelda, let the two characters walk down to the blocked entrance. Turn west and take the stairs north. Follow the corridor north, turn east, then head north through the center of the garden. |
| 159 · Vaati’s Wrath | Approach the Minish Door with Zelda. The interruption leads to the final battle. |
| 160 · The Wish | Advance Zelda’s and Ezlo’s dialogue through the restoration of Hyrule, the gift of the green cap and the closing of the Minish Door. |
| 161 · The End | Watch the credits or press a movement or action key, or tap, to skip to the save choice. |

### Fairies during the escape

You can [equip an empty bottle](BottleCatch.md) and swing it toward a Fairy with **H** or gamepad **X**. Use **X** on the touchscreen.

In room 28, turn south at x = 136 to enter the lower alcove in 55. Break the two left jars. Face a loose Fairy and use the equipped bottle to catch it. Walk into a Fairy to refill all hearts immediately. A bottled Fairy restores up to four hearts when you press the equipped control again. Release it before Link runs out of health. Exit north at x = 408 and lead Zelda north from 28.

The supply tests (`proof/src/dark-supplies-test.cjs`) cover saving, manual use, a single revival and occupied bottles. The escape replay (`proof/src/run-ending.js`) catches one Fairy and collects the other before the final fight.

### Route and reloads

The escape starts with Link at (408,456) and Zelda at (408,424) in castle room 136/0. Rubble blocks the old south exit. The west stairs enter 136/55 on layer 2. A tested path crosses 136/53 and 136/28 and enters the garden, 137/1, at (136,392). Walk north toward (136,64). Approaching within 48 pixels on foot triggers the interruption and transfer to 139/0 at (176,136). Coordinates in this guide are room-local USA pixels.

Zelda follows the twenty most recent changes to Link’s position, facing, height and movement state. Saving the trail lets her resume following across stairs and after a reload. Each room uses its own rubble and blocked rectangles. The entrance warp pads at (360,456) and (456,456) disappear during the escape, even if both had been activated.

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

The regression checks compare the 125 script lists and their English messages against the supplied source. They also cover keyboard movement, tap routes, both warp pads, six sustained cape jumps against the rubble, Zelda’s trail across saves, all ten ending scenes, thirteen ending dialogue references in order, both caps, the Minish Door, all 25 staff cards, the save prompt and chapter replay. With the local proof tools and completed save available, run these checks from the workspace root.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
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

The 3D camera pans, character gestures, screen flashes, transformation effects and cap heights are adaptations. Their frame timing can differ from the sprite animations. The credits use the USA staff text and card order, typeset over a darkened live scene. The cartridge’s illustrated staff-roll backgrounds and palette transitions are not reproduced.
