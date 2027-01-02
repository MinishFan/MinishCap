# MinishCap

**The Minish Road** is an unofficial, noncommercial fan rewrite of *The Legend of Zelda: The Minish Cap*. Explore Hyrule in 3D from a browser using a keyboard, gamepad or touchscreen.

**[Play](https://minishfan.github.io/MinishCap/)** · [Controls and saves](wiki/Controls.md) · [Walkthrough](https://minishfan.github.io/walkthrough/) · [Project wiki](wiki/README.md)

<p align="center">
  <a href="wiki/images/picori-festival.webp"><img src="wiki/images/picori-festival.webp" width="49%" alt="Link and Zelda among the stalls at the Picori Festival in Hyrule Town"></a>
  <a href="wiki/images/minish-woods.webp"><img src="wiki/images/minish-woods.webp" width="49%" alt="Link and Ezlo beside a hollow stump in Minish Woods"></a><br>
  <a href="wiki/images/cave-of-flames.webp"><img src="wiki/images/cave-of-flames.webp" width="49%" alt="Link faces Gleerok across a pool of lava in the Cave of Flames"></a>
  <a href="wiki/images/temple-of-droplets.webp"><img src="wiki/images/temple-of-droplets.webp" width="49%" alt="Link and Ezlo between two torches in the icy Temple of Droplets"></a>
</p>

## Getting started

On a keyboard, move with **WASD** or the **arrow keys**, interact with **E**, and roll with **X**. Press **I**, press **Start** on a gamepad or tap the bag to open the menu.

Choose a tool or bottle in **Inventory** to equip it on X. Open **Controls** to [remap keyboard keys or gamepad buttons](wiki/ControlsReference.md#remap-buttons).

In **Settings**, choose the game speed and switch between Normal and Easy mode. Use [Display HUD](wiki/Controls.md#display-hud) to hide the whole HUD or choose which parts to show. Hearts, Rupees, location and touch controls work in either mode. Easy mode also lets you show the quest message and direction arrow independently.

Choose **Settings → Install Game** to add The Minish Road to your device. For travel, open the game where you plan to play it, then choose **Settings → Offline play → Download for offline play**. Allow about 205 MB and wait for **Ready offline**. See [installation, updates and saves](wiki/OfflinePlay.md).

**Moving to another browser, site or device?** Choose **Settings → Export save** first. When you open the game again, choose **Settings → Import save** and check the chapter before replacing your progress.

## Contribute

Everyone is welcome to contribute, even if you've never written code. [Pick a task from the contributor checklist](wiki/TODO.md) to start with playtesting, guides, accessibility, 3D art or code.

* **Report a bug.** [Open an issue](https://github.com/MinishFan/MinishCap/issues/new) with the room or chapter, what you tried, what you expected and what happened. Include your browser, device, controls, difficulty and game speed.
* **Improve the 3D models.** Help with geometry, textures, rigging or animation. Check the [model guidelines](AGENTS.md) first. Compare the same camera view before and after the change, and check that movement and collisions still work.
* **Fix a bug or improve the wiki.** The [development index](wiki/Development.md) links to implementation notes and past tests. A good first fix starts with a problem you can reproduce locally.
* **Contribute AI coding tokens.** Use your own credits to investigate a bug and submit a tested fix. If your provider supports gifting credits, you can also [open an issue](https://github.com/MinishFan/MinishCap/issues/new) to coordinate with the maintainers. Never post API keys, access tokens or redemption codes.

### Submit a change

1. Read the [project instructions](AGENTS.md) and [license](LICENSE). Fork the repository on GitHub and make a branch for your change.
2. Edit the game in [src/](src/) or the documentation in [wiki/](wiki/). For game changes, [run the linter](#linting), [play locally](#run-locally), test the affected scene and record any new verification steps in the wiki.
3. [Open a pull request](https://github.com/MinishFan/MinishCap/compare) describing the change, how you tested it and any remaining issues. Keep local comparisons, saves and builds in the ignored `proof/` folder.

Submit only work you have the right to contribute. Leave out ROMs, extracted game assets and other material you lack permission to share. You keep ownership of your original contributions and license them under the [project terms](LICENSE).

## Run locally

Open [src/index.html](src/index.html) in a browser with WebGL 2, or serve the game over HTTP from the project directory.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory src
```

Visit [localhost:8000](http://127.0.0.1:8000/). The playable files are self-contained. No dependency installation or separate asset extraction is required.

To test offline downloads and updates, [build the Pages version locally](wiki/OfflinePlay.md#test-a-local-build). The source directory alone has no generated file list.

Keep playable builds of contributor forks local.

## Linting

Use Node.js 24 (24.15 or newer) with npm. From the repository root, install the development tools once and repeat the install when `package-lock.json` changes.

```sh
npm ci --ignore-scripts
npm run lint
```

After editing, run `npm run lint` or `node --run lint`. ESLint checks JavaScript and HTML, and Stylelint checks CSS. The [Lint workflow](.github/workflows/lint.yml) runs the two npm commands above on pull requests and merge queue entries. Warnings and errors fail the check. See [lint coverage](wiki/Development.md#lint-coverage) for the shared browser scripts and generated assets.

## Gameplay tests

Run `npm test` from the repository root with Node.js 24. The [Pegasus Boots test](tests/boots-foliage.test.cjs) sends movement and Dash inputs to the game without opening a browser. It checks which plants survive the charge and which break on the first dash step in South Hyrule Field and Castor Wilds.

The [room tests](tests/room-regressions.test.cjs) check [Deepwood Shrine’s room connections](wiki/Deepwood.md#room-d19-in-the-usa-rom), the café bucket and host, Royal Valley’s foam shader and the Red Wisp in Veil Falls. They use the same local game client and require no downloaded saves.

The [offline tests](tests/pwa.test.cjs) cover offline startup, audio seeking, cancelled downloads, failed updates and removing only this game's cached files. The pull request workflow runs these tests and verifies the Pages build.

## License and Nintendo rights

**Personal play and contributions are welcome. No commercial use or independent redistribution.** The [MinishCap Fan Project License](LICENSE) makes the project's original work available for personal use, local modifications and contributions here. Share a link to this repository instead of uploading copies, distributing builds or hosting another playable site. GitHub's [public repository and fork permissions](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service#d-user-generated-content) remain in effect.

This fan project is unaffiliated with Nintendo and has no Nintendo sponsorship or endorsement. The [original game](https://www.nintendo.com/en-gb/Games/Game-Boy-Advance/The-Legend-of-Zelda-The-Minish-Cap-267486.html) is © Nintendo. Rights to the original story, characters, dialogue, artwork, models, music and other game assets remain with Nintendo and the other rights holders. This project grants no rights to those materials.

Three.js retains its [MIT license](src/vendor/THREE-LICENSE.txt).
