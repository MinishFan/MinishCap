# MinishCap

The Minish Road is a browser-based fan remake of *The Legend of Zelda: The Minish Cap*. It supports keyboard, gamepad and multitouch controls.

**[Play on GitHub Pages](https://minishfan.github.io/MinishCap/)** · [Controls and saves](wiki/Controls.md) · [Completion guide](wiki/Completion35.md) · [Project wiki](wiki/README.md)

For development, read the [project instructions](AGENTS.md) and [implementation and test notes](wiki/Development.md).

## Run locally

Open [src/index.html](src/index.html) in a browser with WebGL 2, or serve the game over HTTP from the project directory.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory src
```

Visit [localhost:8000](http://127.0.0.1:8000/). The playable files are self-contained. No dependency installation or separate asset extraction is required.

**Moving from another site or device?** Export your save from Settings there first. On the new site, choose **Settings → Import save** and check the chapter before replacing your progress.

## Deployment

The [Pages workflow](.github/workflows/pages.yml) validates the game and publishes only `src/` on pushes to `main`. See [the publishing instructions](wiki/README.md#publishing) for first-time setup and manual deployments.

This unofficial project is unaffiliated with Nintendo. The original game, characters, artwork and audio belong to their respective rights holders. See the [Three.js license](src/vendor/THREE-LICENSE.txt).
