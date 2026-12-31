# Zelda Minish Cap Demo

> These notes cover the original development workspace. Test tools, builds and visual references under `proof/` are local only. See the [current setup](../README.md#run-locally) and [wiki](README.md) for a fresh clone.

[Play locally](../src/index.html) · Ending and bedroom (`proof/src/end-home.png`) · Phone layout (`proof/src/demo-mobile.png`) · [Elemental Sanctuary](Sanctuary.md)

## The loading screen

The Four Sword sweeps into a sunlit clearing, trailing two gold ribbons. The lettering appears above it, Ezlo lands on the last letter, and the **Earth, Fire, Water and Wind** Elements rise into place. All four appear on every load, regardless of inventory. The sword-first reveal follows the [opening sequence at 00:13–00:19](https://youtu.be/0KmmpzLrg54?t=13). The game uses local artwork throughout.

After you finish the game once, a gold **Triforce** appears in the upper-right corner on subsequent loads. It stays there when you start a new adventure in the same browser. Importing a completed save also unlocks it. See [the clear save](Ending.md#the-clear-save) for how the game remembers completion.

The local preview at `proof/src/title-refresh/preview.html` loops the opening with simulated loading progress. The side-by-side captures in `proof/src/title-refresh/after-2700/` compare a fresh game, a completed game and the ending on desktop and phones in both orientations.

The [browser tab icon](../src/favicon.svg) uses the gold Triforce on a green background from the first visit. Only the emblem inside the loading screen signals a completed game. Chrome loaded the SVG under the local `/MinishCap/` path. The 32×32 PNG fallback and 180×180 Apple touch icon also loaded at their intended sizes.

The progress bar tracks the deferred scripts through 95%. It reaches 100% when the bonnet and initial textures are ready. Gameplay waits behind the title so the first scene starts in view. The 3.2-second minimum includes loading time. Tap, press **Enter** or **Space**, use **Interact** or press **A** on a standard gamepad to skip the extra time. An early tap still waits for the assets. Reduced motion disables the animation and skips the extra time. Replay bypasses the opening.

### Artwork and timing

The [opening markup](../src/demo.js) and [animations](../src/demo.css) run before the gameplay renderer starts. Six local WebP files total about 701 KiB. Keep their preload links in [index.html](../src/index.html) so the GitHub Pages build includes them. None of the opening effects uses the gameplay clock.

| Artwork | Local source and export |
|---|---|
| Forest | `proof/src/title-glade/export.cjs` renders LA trees, flowers, grass and rocks with the game’s surface textures. The selected 1920 × 1080 view is [title-clearing.webp](../src/title-clearing.webp). |
| Four Sword | `proof/src/title-refresh/blade.cjs` renders the inventory model from [dark-art-data.js](../src/dark-art-data.js). The strip contains 24 frames at 256 × 640. |
| Four Elements | `proof/src/title-element-export/render.cjs` renders the current inventory models into 24 transparent 160 × 160 frames each. The square frames keep the Wind Element’s outer curl in view. |
| Ezlo and the ending | [title-art.css](../src/title-art.css) retains the supplied Exelo performance and the original ending artwork. The upright White Sword and two stones stay on the final screen. |

## Chapter 00

After the title fades, a new adventure opens with the Picori legend. Watching it through or choosing **Skip** leads into Zelda’s walk to Smith’s workshop in **01 · Link’s home**. To skip, press **Esc** on a keyboard, **B** on a gamepad or tap **Skip**. The input that shortens the title screen leaves the film intact.

The music starts with the legend when the browser allows it. If **Enable sound** appears, tap it or the artwork once to start playback without skipping the scene. The intro respects the saved mute and music volume settings. Pausing also pauses the music.

The [reference video](https://www.youtube.com/watch?v=jS1ZPgjOiYc) ends with the blade being enshrined. The five [stained-glass illustrations](../src/intro-glass.svg) follow that sequence. The two upright scenes put the text alongside the glass on wide screens and below it on phones in portrait.

The [intro player](../src/intro.js) uses USA `TEXT_PICORI` entries 1–5 and the fade and hold times in `tmc-master/src/cutscene.c`. The sixth window belongs to the later Sanctuary scene. The artwork was drawn as vectors with the supplied USA windows as comparison references. The soundtrack uses the game’s existing local mapping for `BGM_STORY` (15). Playback works offline.

On HTTP and GitHub Pages, the [music player](../src/music.js) queues the supplied track on the audio thread. It loops from 35.456 seconds back to 9.856 seconds. Opening `index.html` directly uses the browser’s media player. When the scene finishes or you skip it, Chapter 01 takes over. Rewatching the intro from Chapters restores the previous room’s music instead.

The local Chrome checks in `proof/src/intro/music-browser.cjs` and `proof/src/intro/audio-finish.cjs` covered allowed and blocked autoplay, touch and keyboard activation, mute, saved volume, pause, skip, the loop point, the transition to Chapter 01 and loading an existing save. The narrowest tested layout was 320 pixels wide.

Loading a save, selecting a chapter and watching Replay ×5 all bypass automatic playback. The game checks both the active checkpoint and the furthest archived progress because selecting Chapter 01 temporarily clears the active slot. Confirming **Start over** clears both, so the legend plays again.

To rewatch, choose **Inventory → Chapters → 00 · Intro**. This returns you to the paused menu when you finish or [skip](Controls.md#chapter-00). Chapter 00 has no checkpoint ID. All 161 checkpoints keep their existing numbers, and the run clock begins in Chapter 01.

### Chapter 00 verification

The local startup check in `proof/src/intro/boot.cjs` watched the title reach 100% before the first window opened. It checked the full 46-second sequence, keyboard, touch and gamepad skips, and the route from the field through Smith’s workshop to the bedroom autosave. The first save reloaded directly in the bedroom. Reloading a Chapter 01 replay also bypassed the legend, and confirming **Start over** played it again. Replay ×5 reached the same bedroom checkpoint with 24.51 seconds on the recorded clock.

The local Chrome check in `proof/src/intro/verify.cjs` started a new adventure and reached the bedroom without an imported save. Playback ended at 46.1 seconds on desktop and in a phone viewport at Easy ×5. The check covered the two phone orientations, pause and resume, keyboard, simulated gamepad and touch input, and restoration of the previous music player. The saved adventure, chapter archive, replay checkpoint, 1 / 161 count and clock were identical before and after viewing. A separate direct-file launch checked reduced motion and opening Chapter 00 before the first autosave.

The local comparison in `proof/src/intro/comparison.png` pairs each USA reference with the corresponding vector window. The five captions match the supplied USA text, including line breaks on wide screens.

## The last checkpoint

**THE END** appears at **161 · The End**. Watch the credits or skip to the [save choice](Ending.md#the-clear-save). After you choose **Save** or **Don’t Save**, the artwork fills the screen and play pauses.

Tap or click **Continue exploring**, press **Enter** or use **Interact** (default **E** or controller **A**). This saves your progress and returns Link beside [his bed at Smith’s workshop](Home.md#returning-after-the-credits) with full hearts, Ezlo and his final equipment. You can [fight Vaati again](Ending.md#fight-vaati-again) or choose **Inventory → Chapters → 161 · The End** to replay the credits.

At **47 · Two Links**, the first successful split in the [Elemental Sanctuary](Sanctuary.md#walkthrough) saves after Ezlo’s explanation. Walk straight to the south switches. Opening the gate unlocks **48 · The infused blade**.

Chapter numbers follow the menu order. **06 · Eastern Hills** and **08 · The first Minish portal** are now available for replay. Existing saves keep their internal stage IDs. Two Links uses stage 73. The Bomb Bag uses stage 47 and appears as checkpoint 21.

## Checks

Run the loading checks from the repository root with the local `proof/` tools.

* `node proof/src/demo-test.cjs` passed all four Element checks, script progress, texture readiness, timed and skipped loading, reduced motion, earlier clears, restarting and unavailable storage.
* `node proof/src/title-refresh/smoke.cjs after 2700` passed nine startup scenarios and compared the title, completion marker and ending at 960 × 576, 390 × 844 and 722 × 320.
* `node proof/src/title-refresh/launch.cjs` verified the full client in Chrome with Enter, touch, controller A and automatic entry. An outstanding texture held progress at 95%. All four cases reached 100% and released control to the first scene.
* `node proof/src/title-refresh/sequence.cjs` captures the reveal and regenerates the local looping preview without using player saves.

### Earlier checks

* `node src/triforce-review.cjs` renders the same loading frame before and after a clear in an isolated Edge profile. It checks the upper-right bounds at 960 × 576, 390 × 844 and 722 × 320, and verifies that the shared ending panel hides the Triforce. The badge uses inline gold SVG facets to match the title lettering.
* `node src/crenel-route-test.cjs` checks that receiving the Bomb Bag leaves the game running.
* `node src/sanctuary-test.cjs` follows the story from Melari through the first split, the south switches and the gate. It checks that chapter 47 saves and returns control immediately.
* `node src/sanctuary-pad-test.cjs` uses simulated controller input to check movement after the lesson and the two-switch formation.
* `node src/dark-ending-test.cjs` checks the credits, both save choices, the pause at **THE END**, keyboard and button dismissal, the bedroom reload and chapter replay.
* The ending preview (`proof/src/demo-review.html?home`) shows the final screen beside the bedroom. The desktop preview (`proof/src/demo-review.html`) compares the loading and ending screens with the earlier designs. The phone preview (`proof/src/demo-review.html?mobile`) uses two 390 × 844 views. These pages leave the player’s saves alone.
