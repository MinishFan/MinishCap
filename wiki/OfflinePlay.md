# Install the game and play offline

[Play](https://minishfan.github.io/MinishCap/) · [Controls and saves](Controls.md) · [Wiki](README.md)

## Install Game

Open the game in your browser and choose **Settings → Install Game**. Accept the browser’s installation prompt. If the browser needs you to install from its menu, the game shows instructions. You can also keep playing in a tab.

On iPhone or iPad, open the game in Safari. Tap **Share → Add to Home Screen**, turn on **Open as Web App** if offered and tap **Add**. On a Mac, Safari offers **File → Add to Dock**. The install button hides when you launch in standalone mode.

**Check your chapter before switching apps.** Browsers and home screen apps can have separate storage. Use **Settings → Export save** in the original game first. If your chapter is missing in the installed game, [import your save](Controls.md#import-and-export-saves) there. Replay recordings stay in the original browser profile.

## Download for offline play

1. Open the installed game or browser tab you plan to use offline. Installation alone leaves the full download optional.
2. Select **Settings → Offline play → Download for offline play**. The dialog shows the space needed for the current version, about 205 MB including music. Allow extra room for browser storage and updates.
3. Keep the game open until **Ready offline** appears. You can close the dialog and keep playing. **Cancel download** stops the transfer.
4. Before travelling, disconnect and reopen the game from the same icon or browser profile. Check your chapter and try playing with sound.

**Remove download** frees the game files after confirmation. It leaves saves, chapters, preferences and Replay ×5 recordings alone. You’ll need a connection for the next launch. Clearing site data in the browser can erase both downloads and saves. Keep a separate save export, especially before changing devices, deleting the app or freeing up storage.

## Updates

The game checks on launch, when the page becomes visible again, on reconnect and every 30 minutes while visible. A gold dot on **Settings** marks a new version. **Offline play → Check for updates** also checks on demand.

* **Playing online** — Pick **Update & reload** when you reach a safe stopping point.
* **Playing with a download** — Pick **Download update**. Unchanged files are reused. The previous version stays playable if verification fails or you cancel. Once the new files are ready, choose **Reload game** or launch again later.

The game never reloads automatically during play. A confirmed reload resumes the last autosave. Actions since that checkpoint can be lost. If the game warns that the saved checkpoint differs from the current one, export the adventure before closing it. Updates do not transfer progress across devices.

## Test a local build

Use Python 3.10 or later from the repository root. Serve the built files on a fresh localhost port so an earlier worker cannot control the test.

```sh
python .github/scripts/build-pages.py proof/pwa-site/MinishCap
python -m http.server 8091 --bind 127.0.0.1 --directory proof/pwa-site
```

Visit [the local project path](http://127.0.0.1:8091/MinishCap/). Direct file launches and a server pointing only to `src/` remain useful for gameplay development. The generated release ID and `offline.json` come from the build.

The [Pages workflow](../.github/workflows/pages.yml) runs the [same builder](../.github/scripts/build-pages.py). It validates the runtime files and manifest icons, stamps local page dependencies with their content hashes and records the release ID in the HTML. A changed script or stylesheet gets a new URL even when the previous one is still in the HTTP cache. The [pull request workflow](../.github/workflows/lint.yml) checks the build and runs the [offline tests](../tests/pwa.test.cjs).

The [manifest](../src/manifest.webmanifest) and [service worker](../src/sw.js) use the project directory as their scope. The worker downloads files only on request, checks each new file’s byte count and SHA-256 digest and switches the active file list after the whole download passes. It serves the root and `index.html` from the same copy and handles byte ranges for audio. It manages one cache named for the game and scope. Saves live in local storage and replay recordings live in IndexedDB.

## Verification

`node --run test` covers an offline restart, audio ranges, cancellation, an invalid file with the correct byte length, reuse of unchanged assets and removal with another project’s cache present.

In Chrome, the built site was tested under `/MinishCap/` with a separate browser profile. The manifest passed installation checks and Chrome offered an install prompt. The offline test cleared the HTTP cache, disconnected, reopened the game and played music. Reconnecting to a new build showed the update without interrupting play. The checkpoint, chapter archive, preferences and replay keys were checked after downloading, reloading and removing the game files.

An online-only test used a ten-minute HTTP cache. After the update, Chrome loaded the new HTML, ran the changed game script and applied the changed stylesheet. A separate test changed the stored checkpoint while the game was running. The update dialog blocked the reload and directed the player to export the save.
