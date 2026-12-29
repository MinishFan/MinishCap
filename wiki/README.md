# MinishCap wiki

[Play](https://minishfan.github.io/MinishCap/) · [Repository overview](../README.md)

## Playing

* [Controls and saves](Controls.md) covers equipment, gamepads, touch input, difficulty, speed and moving a save between devices.
* [Completion guide](Completion35.md) covers missable rewards, the postgame and the final Heart Container.
* [Version 35 route ledger](Route35.md) lists the story and postgame trips, Kinstone IDs and all 50 heart rewards in collection order.

## Project layout

| Location | Purpose |
|---|---|
| [src/index.html](../src/index.html) | The playable entry point. Its scripts load in a defined order. |
| [src/game.js](../src/game.js) | Game loop, input, camera, audio routing and checkpoint handling |
| [src/terrain.js](../src/terrain.js) | Walking, movement masks and tap paths |
| [src/guide.js](../src/guide.js) | Easy mode guidance |
| [src/inventory.js](../src/inventory.js) and [src/save-files.js](../src/save-files.js) | Equipment, menus and save transfer |
| [src/vendor](../src/vendor) and [src/audio](../src/audio) | Renderer, model data, license, music and sound effects |

Use the [local launch instructions](../README.md#run-locally) after editing. Keep runtime references relative to `index.html`. The deployed game uses the repository path `/MinishCap/`. Filenames on Pages are case-sensitive.

## Publishing

1. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. This is a one-time repository setting.
2. Push to `main`, or select **Actions → Deploy game to Pages → Run workflow** on `main`. The build creates the site from the tracked runtime and checks the page, scripts and audio. The deployment uses GitHub's built-in token.
3. Open the deployment URL shown in the workflow. Check the title screen, start the game, open Settings and try a save export. Test imports in a disposable browser profile.

The website contains only the game. Saves stay in the player's browser. The repository excludes local test runs, comparisons, release archives, personal saves and original asset workspaces.

[GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
