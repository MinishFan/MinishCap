# Testing the optional route

> These notes cover the original development workspace. Test tools, builds and visual references under `proof/` are local only. See the [current setup](../README.md#run-locally) and [wiki](README.md) for a fresh clone.

[Version 35 run](Completion35Report.md) · Runner (`proof/src/tour-all.cjs`) · Collection verifier (`proof/src/verify-tour.cjs`) · Ending and import checks (`proof/src/verify-complete.cjs`)

## Reproduce the run

From the local `proof/` directory, choose an unused directory name under `src`. The runner enables Easy ×5, the Gregal rescue and the extended Temple, Palace and Castle routes. It boots New Game, finishes the story and continues out of the bedroom after the credits.

```powershell
$env:RUN_DIR = 'new-full-tour'
$env:PICORI_RELEASE = (Resolve-Path 'release/staging').Path
node src/tour-all.cjs
node src/verify-complete.cjs complete
node src/export-v35.cjs complete
node src/verify-complete.cjs complete --check-export
```

The export goes into that run's directory. The exporter requires an earned ending and refuses to overwrite an existing export. The final check reads the file back and imports it with the game’s save code. Use `node src/route-ledger.cjs complete` for a read-only summary. Running that script without a stop name writes `proof/wiki/Route35.md`. Review the generated rows before merging them into the [published ledger](Route35.md). Keep its navigation links intact.

Each leg starts from the immediately preceding export. To stop after the story, set the environment variables `PLAY_EASY=1`, `PLAY_SPEED=5` and `PLAY_FULL_TOUR=1` and use `node src/playthrough.cjs ending` in a fresh run directory. To continue an interrupted optional route, pass the last earned stop to the runner. For example, `node src/tour-all.cjs ending townGames` plays through the first two optional legs. The runner refuses to overwrite a stop. A partial audit such as `node src/verify-complete.cjs townGames --partial --check-import` tests that earned checkpoint without exporting it.

To inspect an earned arrival without saving, try `node src/tour.cjs ending "tour.fly('returnTown'); play.walk(504,4); tour.info()"`. Supply a new output name after the actions to record a branch for diagnosis. The verifier (`proof/src/verify-tour.cjs`) reads the ancestors of the chosen stop only. For a partial run, pass the stop name and `--partial`.

The runner loads functions from `src/tour-*.js` alongside `run-inputs.js`. Drive travel and interactions with the normal controls. Leave progression, positions, timers, willingness, inventory and rewards to the game. The postgame begins at internal stage 187 after the credits.

## Input helpers

| Call | Behavior |
| --- | --- |
| `play.walk(x,y,room,choice)` | Tap once. The last two arguments optionally check the destination and choose a dialogue response. Coordinates are USA room pixels. |
| `play.frame(n)` | Advance up to n simulation ticks at Easy 5×, stopping at a sequence. |
| `tour.fly(id)` | Use the Ocarina to reach an activated Wind Crest. Initially the route has the town, lake and Veil Falls destinations. |
| `tour.go(x,y,to,tries)` | Repeat up to five taps by default, checking arrival in the specified room or within four pixels. |
| `tour.hold(key,n)` | Hold for n ticks, release and finish the sequence. |
| `tour.fuse(n,id)` | Check the visible partner, willingness, offered event and matching stock. Approach by walking and confirm with the left arrow. |
| `tour.info()` | Show location, available actors, crests and inventory. |
| `tour.stock()` | Count halves for item IDs 110 through 117. |
| `tour.missing()` | List unfinished Kinstone IDs. |

Each postgame leg records its command, a digest of the route helpers and the SHA-256 of the preceding record. The verifier checks the chain, the accumulated event and message histories, original chapter starts, acquisition flags and counts. The postgame runner carries a reproducible random stream across legs. All purchases, rewards, duplicate draws and failed Cucco rounds use the game’s rules.

The route runs inside Node with rendering stubbed. In Anju’s timed minigame it also skips sampling unrelated idle skeletons. The game still handles the moving actors, collisions, elapsed time, doors, dialogue and saves. The separate browser import check (`proof/src/completed-save-browser.cjs`) uses a temporary Chrome profile. Neither test establishes how every frame looks on a physical device.
