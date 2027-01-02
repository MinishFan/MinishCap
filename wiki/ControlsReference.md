# Touch, keyboard and gamepad controls

[Wiki](README.md) · [Quick controls guide](Controls.md) · [Development index](Development.md)

[Play locally](../src/index.html) · [HUD options](Controls.md#display-hud)

## Equip an item on X

1. Open **Inventory** with **I**, **Esc** or gamepad **Start**. Look under **Equipment** for a tool or **Bottles** for a bottle. The badge on the equipped item shows its current control.
2. Tap the item or highlight it and confirm with **Enter** or gamepad **A**. Moving the highlight alone lets you read an equipment description without changing X.
3. Resume play. Use **X** on the gamepad or touchscreen, or **H** on the keyboard. **Keyboard X** still rolls. These are the [default controls](#default-layout).

For the shield, choose **Small Shield** or **Mirror Shield** and hold X to guard. **LB** or **G** raises the shield even when another tool is on X. On touchscreens a separate shield button appears when you equip another tool.

Choosing a [bottle](BottleCatch.md) equips it. Close the menu and press the assigned control to drink, pour at a target or catch a Fairy with an empty bottle. The same slot stays on X as its contents change.

The same tap or hold works as on the tool’s own control. Hold X to walk with the Gust Jar and release it to blow. Select the Flame Lantern, resume and press X to toggle the light. Play the Ocarina indoors to hear its tune, or play outdoors at full size to call Zeffa. Choose a destination on the [Wind Crest map](FortMaps.md#rooftop-and-fast-travel).

The browser remembers your choice. When the current chapter lacks that tool, X uses the shield first, then a usable sword. With neither available, X stays inactive. Your preferred tool returns to X when you have it again. [Indoor equipment](Controls.md#using-items-indoors) uses the same ammunition and size rules as elsewhere.

## Mode and speed

Open **Inventory → Settings**. Tap a value or move to the row with the up and down arrows. Use left and right to change the selection. The D-pad works the same way.

| Setting | What changes |
| --- | --- |
| **Normal** | The default mode hides both the quest message and the direction arrow. You still see interaction prompts, dungeon key counts and the Cucco timer. |
| **Easy** | You can show the current quest and a gold direction arrow independently during play. The quest also appears in the adventure menu. The arrow appears over nearby targets and turns toward distant targets at the edge of the screen. Combat difficulty and puzzle rules stay the same. |
| **1×** | Standard game speed. This is the default. |
| **2×** and **5×** | Movement, enemies, timed puzzles, countdowns and story animations run faster. Dialogue waits for your input. Music, menu controls and sound effects keep their normal playback speed. |
| **Display HUD** | Turn off the entire gameplay HUD, including prompts and timers. Dialogue and the bag button stay available. Turn it back on to restore your [HUD choices](Controls.md#display-hud). |
| **Hearts**, **Rupees**, **Location** | Show or hide each status display independently during play. |
| **Quest**, **Easy mode arrow** | Choose the message, the arrow, both or neither. Both require Easy mode. |
| **Touch controls** | Show or hide the on-screen D-pad, action buttons and tool shortcuts. A connected gamepad hides them automatically. |
| **Speedrun timer** | Display active play time to hundredths of a second. Changing game speed leaves the clock running at real speed. [Replay ×5 in Chapters](Controls.md#replay-and-speedrun-timer) shows the original time through your last autosave. |

The arrow follows the next action. For a sword formation it marks the next panel or the turn needed to avoid another panel. In fights it can follow a moving enemy or an exposed weak point. When the quest calls for an Ocarina flight, [equip the Ocarina on X](#equip-an-item-on-x), resume play and use it to reach the named crest.

A wall, pit or other obstacle can require a detour. The arrow hides during story scenes, while a prompt takes over or while a puzzle or enemy finishes changing state. Scripted reactions appear in both modes.

Easy ×5 in the Sanctuary, Wind Ruins, castle and Vaati fight (`proof/src/guide-x5.png`) · Library rafters (`proof/src/guide-library.png`) · Bedroom stairs (`proof/src/guide-bedroom.png`) · Distant objective in South Hyrule Field (`proof/src/guide-field.png`)

These preferences are saved in this browser independently of your adventure. Loading a chapter or importing a save keeps your settings.

## Interaction prompts

Press toward the middle of a movable object to push it on contact. This works with movement keys, the touch D-pad and the gamepad, including the analog stick. Release the direction before pushing again. A blocked push leaves the object in place. Use **Pull** for the opposite direction. A push still requires the correct side, size, equipment and number of Links for each puzzle.

The [nearby actions](Controls.md#interaction-prompts) follow the last input device. If you change **Interact / lift** to **Z** and **Run / dash** to **P**, a small jar shows **Z Lift jar** and **P + Z Push**. With Interact on gamepad **Y** and the default modifier, those prompts become **Y Lift jar** and **RB + Y Push**. Touch always uses **A** for Lift and a separate **Push** button. Tapping the floating action works while another finger holds a direction.

| Situation | What to use |
| --- | --- |
| Talk, read, open a chest, lift or throw | Use the displayed Interact binding. Shop prompts can also show the price, the item to put back or the total at checkout. |
| [Regular bomb](Bombs.md#picking-up-and-throwing-bombs) | Use Interact to lift the nearest reachable bomb, then Interact to throw it or **Place bomb** to set it down. The Bomb button also lifts and throws. The fuse keeps burning throughout. |
| Remote Bomb | Use Bomb (**B** on keyboard, **RT** on gamepad) to plant one. Stand beside it and use Interact to lift it, then Interact to throw or **Place bomb** to set it down. Once released, use Bomb to detonate it from anywhere in the room. You can also tap the prompts. |
| Wooden direction sign | A sword hit removes the board, its **Read** prompt and its collision for this visit. Saving on the cleared square places Link beside the restored sign on reload. Royal Valley keeps the current maze step. |
| Fusion partner | Use **←** on the keyboard, **D-pad left** on the controller or tap **Fuse**. The left stick remains available for walking. |
| Bottle required | **Find** means the required contents are missing. **Equip** opens Inventory. Once equipped, use the displayed item control. |
| Swimming | Use Interact for **Stroke** and the sword control for **Dive** or **Surface**. At the lake portal you can tap **Shrink** directly. |
| Air current | Use **Land** to end a steerable glide. Ordinary Cape jumps finish on their own. |
| Cave of Flames pit | Use **Hop out** in an uncharged hole. A charged hole launches Link in the direction he faces. |
| Vaati’s dark magic | Press **Break free** repeatedly. Release between presses. |
| Dialogue or Carlov’s gallery | Confirm with the current Interact binding or tap the on-screen control. The adventure menu keeps its fixed gamepad navigation. |

## On-screen controls

Compare the same roll on a phone with touch controls on the left and a connected controller on the right (`proof/src/handheld-controller.png`)

Hold **Right** on the D-pad with one thumb and press **B** with the other. The roll starts as soon as B goes down. Lift B to keep walking right after the roll, or lift the steering thumb first to stop walking after the roll. You can press B again when the roll finishes without lifting your first thumb.

Disconnect the last joystick or gamepad to restore the on-screen controls for your screen width. Both **Display HUD** and **Touch controls** must be on. A detected controller keeps them hidden even when idle or while you use the keyboard. If the browser needs a first input to detect a controller, press and release a gamepad button and check **Controls**.

The local layout check (`proof/src/hud-width.cjs`) verified that the shortcuts disappear at 920 px and return at 921 px in both modes. It also checked the equipped Gust Jar with a touch press and release on X. Compare portrait (`proof/src/hud-width-390.png`), landscape (`proof/src/hud-width-844.png`) and desktop (`proof/src/hud-width-1366.png`).

Use the **D-pad** at the lower left. Hold a direction to walk, slide to change direction, or press between two arms for diagonal movement. Rest your thumb on the center star to stop. Tap-to-move still works on the world. The quest panel moves up on narrow screens when Link approaches the lower controls.

| On-screen button | Position | Action |
| --- | --- | --- |
| **X** | Top | Use the [selected tool](#equip-an-item-on-x). Hold to guard with the shield. |
| **Y** | Left | Swing or hold the sword to charge. At a portal, tap to shrink or grow. In water, dive or surface. |
| **A** | Right | Interact, lift or throw. Swim faster with a stroke in water. |
| **B** | Bottom | Roll in the direction of movement. |

When visible, **B** lights up and presses down during a roll. It stays steady while Link charges his sword, guards or uses an item. Those actions still block rolling. Compare sword and roll feedback (`proof/src/roll-button-comparison.png`)

A roll stops when Link reaches a living enemy on his level. Roll away or steer around it on the next attempt. An enemy beneath a bridge leaves the deck above clear. A defeated enemy stops blocking immediately, even while its defeat animation plays. With Roll Attack, the slide stops at contact and the sword can still strike from that side.

Compare rolls on Lon Lon Ranch and in the Cave of Flames (`proof/src/roll-enemy-comparison.png`) · Roll collision tests (`proof/src/roll-enemy-test.cjs`)

To repeat the two views, set `PICORI_RELEASE` to an unpacked copy of version 22 (`proof/release/The-Minish-Road-v22.zip`) and run `node src/roll-enemy-review.cjs`. Both sides start at the same room coordinates and use the same keyboard input for 27 game frames.

The button pictures use the equipment models from Inventory, including sword upgrades. A dim letter marks an unavailable action. The item shortcut row between the pads appears only above 920 CSS pixels wide. On smaller screens, [equip a tool on X](#equip-an-item-on-x). For example, hold **X** with the Gust Jar equipped and drag to aim.

Hold **Y** with one finger and steer across split panels with another. Lifting the steering finger leaves the charge active.

The touch buttons keep their positions when you [remap keyboard or gamepad controls](#remap-buttons). The picture on X follows your equipment choice.

## Adventure menu

Local menu views in `proof/src/menu-controls-check/` include `after-1280-settings.png`, `after-1280-controls.png` and `after-390-settings-bottom.png`.

Choose **Inventory**, **Chapters**, **Controls** or **Settings**. Tap a title to switch pages, or focus a title and use the left and right arrows. On a controller, **LB** and **RB** switch pages. All four pages show your Rupees and **ten hearts per row**, so all 20 fit in two even rows. The bottom line shows the button to resume and, in Easy mode, the current quest.

In **Controls**, choose **Keyboard** or **Gamepad** to [remap buttons](#remap-buttons). Gold corners mark the selected input layout and the action being edited. The equipment pictures label actions even before you collect the items.

In **Settings**, the ocarina marks the sound controls. Toggle **Sound** or adjust music and effects separately. Focus a slider and press left or right to adjust it by 5%, or drag the handle. Scroll the middle of the menu to reach any rows below the fold. **Start over** asks for a second press before clearing the adventure. Switching tabs cancels that confirmation.

## Inventory and dungeon maps

Equipment and quest items (`proof/src/menu-inventory.png`) · Phone layout (`proof/src/menu-inventory-phone.png`) · Deepwood Shrine map (`proof/src/menu-dungeon.png`)

Use the arrows or D-pad to browse descriptions. Tapping or confirming a tool under **Equipment** [assigns it to X](#equip-an-item-on-x). Equipment keeps the same positions as you collect new tools.

Under **Bottles**, gifts and purchases fill the first empty bottle from the left. A ✦ marks a charm and the number on milk shows how many servings remain. Highlight a slot to read its description. Tap or confirm it to equip that bottle on X. Opening Inventory, equipping a bottle and receiving another item leave the [contents of each bottle](BottleCatch.md#liquids-and-charms) in place.

Look under **Story items** for Ezlo, the Jabber Nut and the Grip Ring. The [four Elements](Assets.md#four-elements) share a panel next to **Pieces of Heart**. As you recover them, look for the green sprout below, the flame on the left, the blue droplet on the right and the violet cyclone above. Three pieces fill three quarters of the heart. Every fourth piece adds a Heart Container and starts the next at **0/4**. Select the heart to see the total collected across all containers.

Choose **Dungeon map** below Link to check the Small Key count, Big Key, Map and Compass for your current dungeon. Dim icons indicate missing or spent items. Switch floors to explore the chart. Before finding the Map you can still see visited rooms. The Compass shows remaining treasure and the boss. Outside dungeons the same button opens **World map**.

## Import and export saves

Open **Inventory → Settings** and find **Game & saves**. This is the only place with **Import save** and **Export save**. On supported browsers, you’ll also find [Install Game and Offline play](OfflinePlay.md) here.

1. Choose **Export save** to download a JSON file. The file name shows your active chapter and the date. If you have just started, reach the first checkpoint before exporting.
2. To move the adventure, copy the file to the other device or browser. Export any progress you want to keep on that device first.
3. Choose **Import save** and select the JSON file. Check the incoming chapter and, when different, the furthest chapter. **Cancel**, **Esc** or gamepad **B** leaves your progress alone. **Replace save** replaces the whole adventure and reloads the game.

The file contains the last autosave, chapter replay points, furthest progress, equipment, puzzle flags, opened routes and defeated enemies for the current life. Exporting during a cutscene keeps the last saved position. If you replay the opening, the file can start there while preserving later chapters under **Resume furthest progress**. Mode, speed, HUD visibility, sound levels, keyboard and gamepad bindings and your preferred X item stay in each browser.

The browser [checks the file](../src/save-files.js) for the game identifier, version, file size, room names, positions and checkpoint data. Version 9 introduces the transfer buttons. If you played version 8, open version 9 in the same browser at the same address or local file path. Check that your progress appears before exporting it.

## Remap buttons

In **Inventory → Controls**, choose **Keyboard** or **Gamepad**. Select an action, then press the key or button you want. If it already controls another action, the two assignments trade places. To move the control for your equipped tool, select **X item**. To change the tool itself, use the [equipment icons](#equip-an-item-on-x) in **Inventory**.

| Layout | Assign a control | Cancel | Restore defaults |
| --- | --- | --- | --- |
| **Keyboard** | Press a letter, number, symbol, Space or Shift. Arrow keys, Enter, Tab and Esc stay reserved. | Esc | **Reset keys** |
| **Gamepad** | Press a face button, shoulder button, trigger, stick button, View or Start. The D-pad and stick directions keep their movement controls. | D-pad or Esc | **Reset pad** |

For a two-button tool such as the Cane, press only the second button when assigning it. The game adds the **Run / dash** button automatically. With the default layout, choosing **Y** for the Cane swaps **RB + X** and **RB + Y** between the Cane and Mole Mitts. Moving **Run / dash** changes the modifier for every combination. Combinations with **Interact / lift**, **Bomb** and **Inventory** are reserved.

Reset affects only the selected layout. The browser stores keyboard bindings in `minishControls`, gamepad bindings in `minishPadControls` and your X item choice in `minishQuickItem` when local storage is available. Control lessons translate the original button symbols to the current actions as each page appears. The USA message tables and story are unchanged.

## Default layout

The **Controls** page shows the connection status. The game keeps the first controller it detects until that device disconnects. If another is available, release its controls to neutral before playing. The labels below follow the standard Xbox button positions. On a PlayStation controller, A, B, X and Y correspond to Cross, Circle, Square and Triangle.

| Action | Keyboard | Gamepad |
| --- | --- | --- |
| Walk or aim | W A S D or arrows | Left stick or D-pad |
| Run or modify another action | Hold Shift | Hold RB |
| [Pegasus Boots](Boots.md#clearing-leaves-with-the-boots) after waking Rem | Hold Shift while moving | Hold RB while moving |
| Roll | X | B |
| Talk, continue, lift or throw | E or Enter | A |
| Push a loose jar, pull a heavy object or make a long mushroom jump | Shift + E | RB + A |
| Offer a Kinstone fusion | Left arrow | D-pad left |
| Stroke / dive or surface | E / Space | A / Y |
| Use the [X item](#equip-an-item-on-x) | Tap or hold H | Tap or hold X |
| Slash or charge the sword | Tap or hold Space | Tap or hold Y |
| Raise the shield | Hold G | Hold LB |
| [Gust Jar](Mushrooms.md#walking-with-the-jar) | Hold F while walking, release to blow | Hold LT, walk with the left stick and aim with the right |
| Carry or throw a bomb | B | RT |
| Set a bomb down | Shift + B | RB + RT |
| Cane of Pacci | C | RB + X |
| Change size at a portal | R | Right stick click (R3) |
| Ask Ezlo | Q | View |
| Inventory | I | Start / Menu |
| [Bow](WindCombat.md) | V | Left stick click (L3) |
| [Boomerang](FortressWalkthrough.md) · Hold and steer the [Magical Boomerang](FusionRewards.md#north-hyrule-field) | U | RB + LT |
| [Mole Mitts](FortressOfWinds.md) | N | RB + Y |
| [Flame Lantern](TempleOfDroplets.md#controls-and-saves) | L | RB + L3 |
| [Roc’s Cape](PalaceMotion.md) | J | RB + B |
| [Ocarina of Wind](FortMaps.md#rooftop-and-fast-travel) | Equip on X, then press H | Equip on X, then press X |
| Toggle sound | M | Sound settings in Inventory |

Hold **Space** on the keyboard or **Y** on the controller or touchscreen until the second chime. Keep holding while you cross the split panels. A [faded copy](Sanctuary.md#clone-previews) marks each selected position. With the [Four Sword](DarkHyruleCastle.md), three faded copies appear before you reach the fourth panel. Release once the copies turn solid. See [castle formations](DarkPuzzles.md).

Keep the path of each copy clear. If a copy touches an obstacle or a living enemy on its floor, the [whole formation disappears](Sanctuary.md#keeping-a-formation-together).

To send a beam in each cardinal direction, release the charged Four Sword while lined up with a statue.

Once Link has Roc’s Cape, **hold J** for wide gaps. You can jump first and then steer with **WASD** or the arrow keys. A tap gives a half-second jump in place at 1×. On a gamepad hold **RB + B** and steer with the left stick. On a touchscreen hold **Jump** and tap the landing. Inventory shows the current binding if you remap J. Use the sword in midair to attack. In a rising current, steer with the direction controls and use **E** or **Space** to land.

When upgrading an earlier keyboard layout, the game keeps your existing bindings. If **H** is already assigned, check **Controls → Keyboard → X item** for the available key chosen in its place.

After the White Sword absorbs both elements, hold the same sword control and cross two glowing tiles to create a double. For a Kinstone match use the interact button or D-pad left at the Hurdy-Gurdy Man.

Menu navigation keeps the same gamepad buttons after remapping. **LB** and **RB** switch tabs. Use the left stick or D-pad to focus items, chapter entries and settings. Left and right change a focused volume slider. **A** selects, **B** goes back from the map or resumes play, and **Start** closes the menu. Hold a direction to repeat menu navigation.

## Implementation and checks

The [HUD](../src/game.js) reads the target’s action and any alternate action. The [input handler](../src/controls.js) resolves each label against the active bindings. [Touch controls](../src/handheld.js) send the same commands as the corresponding buttons, including separate Pull and Fuse commands for Replay. [Dialogue](../src/chapter.js) distinguishes actions such as lifting, changing size and rolling even when they share the original shoulder-button symbol.

Local checks use the playable client under `src/`. The tools and screenshots in `proof/src/` stay outside Git.

- The [bomb tests](../tests/room-regressions.test.cjs) check that lifting a regular bomb leaves its original 230-tick fuse running. In South Hyrule Field the held blast costs Link one heart. A late throw explodes in midair on the same tick. The tests also check the nearest of two bombs, repeat throws with the last Remote Bomb, and blocked half tiles and different floors for both types.
- `regular-relift-check.cjs` checked keyboard and emulated touch in Chrome. A regular bomb exploded once on tick 230 whether carried, set down or thrown. The prompts cleared when it exploded and left the spark visible in all four directions. `interaction-prompts-test.cjs` checked remapped controls and lifting a regular bomb beside a rock.
- `remote-relift-check.cjs` checked keyboard and emulated touch in Chrome. The bomb remained armed for another 260 ticks after the throw and exploded once with an empty bag. `interaction-prompts-test.cjs` also checked remapped keyboard and gamepad controls for **Lift bomb**, **Throw** and **Detonate**.
- The [HUD regression test](../tests/room-regressions.test.cjs) runs with `node --run test`. In Link’s room it checks that each status display stays hidden when turned off and that switching between Normal and Easy restores the intended guidance.
- `node proof/src/hud-options-check.cjs final` checked each switch in Chrome with a keyboard, simulated gamepad and emulated touch. A reload with **Display HUD** off preserved a mixed selection. Turning it back on restored the selected elements. Older settings with just the global switch retained their mode and speed.
- The same check confirmed that a bottle equipped in Inventory appeared in both Controls layouts. At nine widths from 320 to 1280 pixels, the speedrun timer stayed clear of 20 hearts, **Ask Ezlo** and the bag button.
- `node proof/src/menu-controls-check.cjs after --all` checked the four tabs in Chrome with keyboard, simulated gamepad and touch input. The header fit all 20 hearts at 23 screen sizes with both keyboard and controller hints. Both **Settings** and **Controls** fit without scrolling at 1280 × 768 and 1366 × 768.
- The same check exported a save, previewed and cancelled an import, and verified that switching away from Settings ignores a late file selection. The save buttons remained available with the installation panel hidden. With the HUD off, the timer kept running, dialogue remained usable and a tap on the bag reopened the menu after reload.
- `auto-push-test.cjs` and `push-late-test.cjs` checked directional contact, one push per press, passing an object at an angle and manual lifting and pulling. Puzzle checks included jars, boulders, shelves, ice, gravestones, clone blocks and the throne.
- `interaction-prompts-test.cjs` checked 53 prompt states, including keyboard and gamepad swaps, catching a Fairy with an empty bottle, finding and equipping water, and swimming at ×5.
- `sign-cut-test.cjs` checked 40 sign placements and story or maze states, including saving on a cleared square. It also checked a return trip through Hyrule Town, the next Royal Valley sign and a touch attack at Easy ×5. `sign-cut-review.cjs` compared the intact, breaking, cleared and restored signs in North Hyrule Field and Eastern Hills in Chrome.
- `interaction-prompts-review.cjs` checked 24 Chrome views across 1152×720, 720×404 and 390×844. Touch checks included opening Smith’s chest, diving, opening Inventory from the water prompt and asking Ezlo for advice.
- `town-prompts-test.cjs` checked the tutorial, Oracle rentals, ordinary partners, shops and replayed fusions. Chrome touch events activated ten town prompts across 390×844 and 720×404 views.
- `wind-binding-review.cjs` checked Inventory, control lessons, symbols used as key bindings, choices and device changes while a dialogue was open. Gamepad input was simulated.
- `dungeon-interaction-cues.cjs` checked the two mushroom distances, heavy pots, statues, pillars and pulling the Dark Castle throne from either side. `flame-hole-cue.cjs` checked 21 holes and nine charged launches. `cloud-flight-prompts-test.cjs` checked Land at ×1 and ×5 with story and completed saves.

The [walking controls](Controls.md#walking-while-using-items) work with shortcuts, remapped inputs and the equipped X item. The [input handler](../src/controls.js) resolves gamepad combinations before starting a dash. The [animation system](../src/animation.js) advances Link’s legs by the distance he actually travels while his upper body handles the item. The Cane uses the supplied `rod_st` and `rod_ed` motions and the left-hand grip. A fired bolt keeps its original heading.

The [script runner](../src/chapter.js) lets Link move during a dig, bottle swing or Ocarina performance. Enemies and room triggers stay active. A hit, swimming or leaving the room interrupts the motion. An item award, a scripted entrance or Zeffa’s flight takes control when it starts.

Local checks in `proof/src/` used simulated inputs. `walk-items-test.cjs` covered 133 cases across keyboard, touch, gamepad, floor taps, walls, hits and room changes. Its ×5 replay matched all 1,480 simulation steps. `walk-items-instant.cjs` checked 15 combinations of a new direction and an item pressed in the same frame. `walk-items-fairies.cjs` covered stepping into range and turning away at ×1 and ×5. `walk-items-boots.cjs` checked the first damaging step, cancelled charges, enemy hits, blocked paths and swamp foliage. `walk-items-view.cjs` paired 20 views in Smith’s workshop at the 47° camera angle.

The [menu header](../src/inventory.css) reserves a second row once Link has more than ten hearts. The local Chrome check `proof/src/settings-hearts-review.cjs` covered 18 screen sizes with 3, 10, 11, 19 and 20 hearts. It checked the quarter-heart fill and clearance around the tabs and Rupees. See `proof/src/settings-hearts-comparison.png` for desktop, portrait and landscape examples.

The [game loop](../src/game.js) advances arrows, Boomerangs and Cane shots once per simulation step. A shop or house can run those actions without a combat script. The Cane flips small jars on the shot’s floor. Only registered launch sockets take a charge. The Mitts play the missed dig animation on solid floors. The [Cape](../src/palace-motion.js) checks the room’s movement mask and saves the takeoff position and bridge layer during ordinary jumps. Palace and Castle flights keep their dedicated height and gap checks.

The [Gust Jar](ItemDrops.md#gust-jar-pickups) pulls loose drops and exposed room pickups along a clear path on Link’s floor. Every five game ticks it draws in the nearest [cuttable plant](../src/terrain.js) in the stream. The plant rolls once. Its drop follows Link through a turn until he releases the jar, the nozzle plugs or the path becomes blocked. Items already on the ground still require aiming.

While a room pickup moves, its normal walking trigger and the Boomerang leave it alone. Contact runs the room’s own reward script. Releasing early restores the pickup and its shadow without setting the collection flag.

Both [Boomerangs](../src/fort-enemies.js) check the outbound and return paths. [Loose drops](../src/drops.js) travel with the throw once they reach pickup height. Cutting [foliage](../src/terrain.js) can add its drop immediately, including on the way back. Link receives the [collected items](ItemDrops.md#boomerang-pickups) on catching the Boomerang. Room rewards use their normal flags and play their item presentations in order. Buried treasure, dive-only pickups, bait and items on another floor stay in place. Each enemy reacts once per throw. A stun leaves the target open to a follow-up attack.

Local checks in `proof/src/` covered all six Rupee values at ×1 and ×5, moving catches, expiring drops, wallet limits and cancelled throws (`boomerang-collect.cjs`). Dungeon checks included both sides of the Palace grate, the Temple underpasses and Veil Falls’ submerged Rupees (`boomerang-coin-dungeons.cjs`). Combat checks covered the Castor Wilds Rope, Fortress encounters, Cave of Flames bait, the Madderpillar and late-game enemies (`road-boom-flight.cjs`, `fort-enemies-test.cjs`, `boomerang-early-test.cjs` and `late-boomerang-contact.cjs`).

In the matched Chrome views from Castor Wilds, the red Rupee followed the Boomerang after it hit a Rope. The wallet stayed at 10 until the catch, then reached 30. The local comparison is in `proof/src/boomerang-visual.png`. For postgame checks use `postgame-boomerang-test.cjs`, which expects the current bedside save at (93, 72). Older scripts that check the Mitts, Ocarina or a bottle must wait for the moving item action to finish before checking its result.

Local tests used in-memory copies of the completed save. The 22 rooms included Link’s home, Smith’s workshop, shops, Lon Lon Ranch, Mt. Crenel caves and three dungeons.

| Check | Result |
|---|---|
| `proof/src/indoor-qa-items.cjs` | 154 of 154 actions passed at 1×. Each room covered the Cape, Cane, Gust Jar, Boomerang, Mitts, Bow and Remote Bombs. |
| `proof/src/indoor-qa-controls.cjs` | 11 of 11 checks passed at Easy 5×, including Smith’s dialogue, the forge, stairs, returning merchandise in three shops, a thrown bomb, equipment ownership, touch, controller combinations and reloads. |
| `proof/src/indoor-tools-surfaces.cjs` | Both ranch interiors kept flipped jars broken after reload. The key appeared in the ranch house. Cape jumps preserved the bridge deck and underpass. |
| `proof/src/indoor-tools-ui.cjs` | Chrome at 1280×680, 390×844 and 844×390 exercised Settings, X and simultaneous touches in Smith’s workshop. Compare with v36 in `proof/src/indoor-tools-compare.html`. |

These checks use simulated inputs. See [Gust Jar movement](Mushrooms.md#walking-with-the-jar) and [Ocarina audio](Music.md#ocarina-of-wind) for the corresponding animation and sound checks.

The [touch controls](../src/handheld.js) capture each pointer separately. Movement and button presses have independent owners. Canceling a touch drops its hold without firing a charged attack. Connecting a controller clears old touches while preserving physical keyboard input.

Run `node src/handheld-review.cjs touch controller wide desktop` for the paired phone view (`proof/src/handheld-controller.png`), landscape controls and desktop feedback. Edge tests use simulated touch events and gamepad snapshots. They cover both release orders, repeated rolls, duplicate click suppression, sword and shield holds, Boots, lost capture, pausing, a second controller and the return to touch. The local regression log (`proof/src/multitouch-tests.log`) covers input, roll collisions, the Boots, Gust Jar, swimming, sword charging and Cape movement.

Run `node src/quick-item-review.cjs` to check the picker and HUD in Edge. Set `PICORI_RELEASE` to the staging directory to check the packaged game. The staged run (`proof/src/browser-v24.log`) used simulated buttons and touch events. It verified that X and LB can share a guard, a saved Boots preference falls back to the shield for the Scrub encounter, and X reflects the nut and lets Zelda follow again. It also checked the Gust Jar drag direction, releases, remaps, reset and a browser reload. In the desktop (`proof/src/quick-item-staged-desktopHud.png`) and phone (`proof/src/quick-item-staged-phoneHud.png`) comparisons, version 23 is on the left and version 24 with Boots on X is on the right.

Run `node src/handheld-review.cjs desktop` to check B during a sword swing, a shield hold and a roll. The test compares button appearance while rolling is blocked and checks the press and reset on touch, keyboard and gamepad. Use `node src/handheld-review.cjs sword roll` for the two South Hyrule Field views.

The [menu renderer](../src/inventory.js) uses the inventory camera to draw the ocarina and control icons once. The control illustrations have separate storage from collected equipment. The [shared frame](../src/inventory.css) and [Settings layout](../src/controls.css) use the supplied reference (`proof/assets/References/settings.png`) for the ornaments, colors and selection corners. Rounded system fonts provide the lettering. The gameplay and review pages load the same menu markup and styles.

Open the Settings comparison (`proof/src/test.html?reference#controls`) or the Inventory comparison (`proof/src/test.html?bag&reference#controls`) at 1600 × 450 to see two 800 × 450 views. Settings uses the supplied menu screenshot. Inventory uses the equipment grid and quest status references. The right side shows the local game. The keyboard and controller comparison (`proof/src/test.html#controls`) shows two equal-width previews. These use a test save and leave the browser’s saved game and control assignments alone.

[Input handling](../src/controls.js) polls the browser Gamepad API, ignores small stick drift and scales movement with stick deflection. The D-pad takes priority for straight movement. In the Fortress, RB + Y digs only when the Mitts are available. Face the earth and use **Dig** on touchscreens.

Disconnecting a pad cancels its held attacks and movement without releasing a keyboard key still held for the same action. Changing windows clears active input. Let the controls return to neutral after resuming.

Run `node src/controls-test.cjs` to check key swaps, reset, invalid assignments, persistence, remapped sword charging, bomb placement, Bow and Mole Mitts input, analogue movement, D-pad, inventory pause, disconnect and simultaneous inputs. The browser comparison (`proof/src/test.html#controls`) exercises both menus using simulated controller snapshots. The local checks used simulated button and axis values. Physical hardware and nonstandard controller layouts remain unverified.
