# Zelda Minish Cap Demo

> These notes cover the original development workspace. Test tools, builds and visual references under `proof/` are local only. See the [current setup](../README.md#run-locally) and [wiki](README.md) for a fresh clone.

[Play locally](../src/index.html) · Ending and bedroom (`proof/src/end-home.png`) · Phone layout (`proof/src/demo-mobile.png`) · [Elemental Sanctuary](Sanctuary.md)

## The loading screen

The White Sword turns between the Earth and Fire Elements. Ezlo perches on the last letter of the title. The credit reads “Powered by Codex and GPT-6.3 Astra”.

After you finish the game once, a gold **Triforce** appears in the upper-right corner on subsequent loads. It stays there when you start a new adventure in the same browser. Importing a completed save also unlocks it. See [the clear save](Ending.md#the-clear-save) for how the game remembers completion.

Desktop comparison (`proof/src/triforce-desktop.png`) · Phone comparison (`proof/src/triforce-phone.png`) · Landscape comparison (`proof/src/triforce-landscape.png`)

The [browser tab icon](../src/favicon.svg) uses the gold Triforce on a green background from the first visit. Only the emblem inside the loading screen signals a completed game. Chrome loaded the SVG under the local `/MinishCap/` path. The 32×32 PNG fallback and 180×180 Apple touch icon also loaded at their intended sizes.

The progress bar tracks the deferred scripts through 95%. It reaches 100% when the bonnet and initial textures are ready. Gameplay waits behind the title so the first scene starts in view. The title stays for at least 3.2 seconds by default. Tap, press **Enter**, use the interact button or press **A** on a standard gamepad to skip the extra time. An early tap still waits for the assets. Reduced motion disables the animation and skips the extra time.

The art exporter (`proof/src/title-art.html`) renders the local LA `ItemSwordLv2`, the game’s `EarthElement` and `FireElement` meshes and the supplied Exelo clip. Each animation has 24 frames. The forest uses the LA trees, grass, rocks and flowers. The exported [WebP strips and backdrop](../src/title-art.css) let the browser start drawing before the gameplay renderer is available. To regenerate them, open the exporter, use **Download title-art.css** and replace the file in `src/`. The [layout](../src/demo.css) and [loading logic](../src/demo.js) are separate from the artwork.

## The last checkpoint

**THE END** appears at **161 · The End**. Watch the credits or skip to the [save choice](Ending.md#the-clear-save). After you choose **Save** or **Don’t Save**, the artwork fills the screen and play pauses.

Tap or click **Continue exploring**, press **Enter** or use **Interact** (default **E** or controller **A**). This saves your progress and returns Link beside [his bed at Smith’s workshop](Home.md#returning-after-the-credits) with full hearts, Ezlo and his final equipment. You can [fight Vaati again](Ending.md#fight-vaati-again) or choose **Inventory → Chapters → 161 · The End** to replay the credits.

At **47 · Two Links**, the first successful split in the [Elemental Sanctuary](Sanctuary.md#walkthrough) saves after Ezlo’s explanation. Walk straight to the south switches. Opening the gate unlocks **48 · The infused blade**.

Chapter numbers follow the menu order. **06 · Eastern Hills** and **08 · The first Minish portal** are now available for replay. Existing saves keep their internal stage IDs. Two Links uses stage 73. The Bomb Bag uses stage 47 and appears as checkpoint 21.

## Checks

* `node src/demo-test.cjs` covers script progress, texture readiness, timed and skipped loading, reduced motion, earlier clears, replayed chapters, restarting and unavailable storage.
* `node src/triforce-review.cjs` renders the same loading frame before and after a clear in an isolated Edge profile. It checks the upper-right bounds at 960 × 576, 390 × 844 and 722 × 320, and verifies that the shared ending panel hides the Triforce. The badge uses inline gold SVG facets to match the title lettering.
* `node src/crenel-route-test.cjs` checks that receiving the Bomb Bag leaves the game running.
* `node src/sanctuary-test.cjs` follows the story from Melari through the first split, the south switches and the gate. It checks that chapter 47 saves and returns control immediately.
* `node src/sanctuary-pad-test.cjs` uses simulated controller input to check movement after the lesson and the two-switch formation.
* `node src/dark-ending-test.cjs` checks the credits, both save choices, the pause at **THE END**, keyboard and button dismissal, the bedroom reload and chapter replay.
* The ending preview (`proof/src/demo-review.html?home`) shows the final screen beside the bedroom. The desktop preview (`proof/src/demo-review.html`) compares the loading and ending screens with the earlier designs. The phone preview (`proof/src/demo-review.html?mobile`) uses two 390 × 844 views. These pages leave the player’s saves alone.
