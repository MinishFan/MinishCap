# Outdoor performance

[Development](Development.md) · [Terrain edges](TerrainEdges.md) · [Shorelines](ShoreDesign.md)

## Check a phone or desktop

Open [the game with the FPS counter](https://minishfan.github.io/MinishCap/?fps=1) or add `?fps=1` to the local game URL. During play, the star under the area name shows the number of frames drawn per second of real time. It updates about once a second. Pausing, changing rooms or switching tabs starts a new sample. The usual URL keeps the star.

For a comparable result, use Normal mode at ×1, wait for the area to finish loading, then walk back and forth along the same stretch. Report the device, browser, orientation, location and range of readings. Note any long pause separately. A short freeze can disappear in a typical FPS reading.

## Walking benchmark

Across six outdoor areas, the mean of the per-area medians rose from **45.5 to 46.5 FPS on desktop** (+2.3%) and **27.1 to 31.6 FPS in mobile emulation** (+16.5%). Each area has equal weight. Smith’s hall is an indoor control and is excluded from those means.

| Area and starting position | Desktop FPS | Desktop p95 (ms) | Emulated mobile FPS | Emulated mobile p95 (ms) |
| --- | ---: | ---: | ---: | ---: |
| Minish Woods (832, 216) | 42.24 → 46.65 | 27.8 → 27.7 | 32.89 → 37.37 | 41.7 → 34.7 |
| Castor Wilds (440, 600) | 35.54 → 37.55 | 34.6 → 28.1 | 26.91 → 32.16 | 48.7 → 41.7 |
| Hyrule Town (504, 600) | 36.00 → 38.37 | 28.0 → 28.0 | 15.35 → 17.00 | 104.2 → 76.3 |
| Lake Hylia (328, 392) | 41.51 → 43.23 | 41.6 → 34.8 | 23.33 → 26.68 | 62.5 → 55.6 |
| Veil Falls (144, 224) | 77.51 → 71.08 | 20.9 → 20.9 | 32.69 → 41.66 | 55.5 → 34.7 |
| South Hyrule Field (656, 412) | 40.20 → 42.39 | 27.9 → 27.9 | 31.64 → 34.81 | 34.8 → 34.8 |
| Smith’s hall (120, 104) | 126.00 → 126.00 | 14.0 → 13.9 | 70.35 → 73.47 | 20.8 → 20.7 |

Values run from the previous build to the optimized build. Outdoor frames submitted 12.8% fewer triangles on desktop and 14.9% fewer in mobile emulation, counting the main view, shadows and final effect. Draw calls fell 4.2% and 6.0% respectively. The largest single stall in the desktop Castor Wilds walk fell from 1,854 ms to 35 ms.

**Remaining limits.** Hyrule Town had 55 active characters and was the slowest mobile route. Veil Falls lost desktop FPS in the full run. A separate five-trial check with the builds tested in reverse order showed a smaller loss, 74.57 → 73.47 FPS, with p95 unchanged at 20.9 ms. The table retains the original full-run results.

### Setup

- Compared [a85d480](https://github.com/MinishFan/MinishCap/commit/a85d480ef44b9bf169f764c93cdf0480b1e3bf17) with the optimized renderer. Both ran locally in headless Chrome 159 on Windows, Intel Core i7-8750H, Intel UHD Graphics 630 via ANGLE Direct3D 11. Both used the same assets, camera at 47°, normal zoom, 4× MSAA and shadow resolution.
- Desktop used a 1366 × 768 window at pixel ratio 1. Mobile emulation used an 844 × 390 landscape viewport, five touch points, device pixel ratio 3 and Chrome’s 2× CPU slowdown. The game’s existing 1.5 pixel ratio cap produced a 1266 × 585 drawing buffer. Both profiles used the PC’s GPU. No physical phone was connected, so the mobile results exclude phone GPU, thermal and power limits.
- Each trial restored the same completed adventure with the lantern lit. The coordinates in the table are the starting positions in game pixels. The harness waited for pending assets, advanced eight setup steps, then alternated left and right every 680 ms. It warmed up for at least 1.35 seconds and measured at least 2.72 seconds of walking with the normal HUD. Loading and save I/O were outside the timed interval.
- The harness counted real browser animation frames through the game loop, including simulation, shadows, rendering and the final focus effect. Each table entry is the median of three trials. FPS is frames divided by elapsed time. The 95th percentile (p95) is the interval in milliseconds below which 95% of frame intervals fell in a trial. Lower is better for p95. These short runs can vary with browser scheduling.

## What changed

- Large outdoor terrain batches keep their original triangles. The renderer checks bounds in blocks of 128 triangles and skips runs at either end that cannot be seen. The sun and gameplay cameras get separate checks. The full draw range returns after each pass for hit testing. Rounded corners, blended paths, foam and shallow water keep the same geometry and textures. Additive water highlights draw both sides in one pass.
- Nearby copies of expensive static scenery share batches so distant clusters can leave the view together. Transparent and mixed-shadow groups retain their previous grouping. The order used to cut plants and award drops stays independent of the new batches.
- The focus effect draws only the top and bottom strips where blur can occur. Room changes keep the drawing buffer when the viewport and pixel ratio are unchanged.
- Character animation skips redundant interpolation and rotation writes. When one display frame contains several simulation steps, partner selection still runs every step and normal interaction prompts lay out once for the frame.

### Lantern hitch in Castor Wilds

Hiding the lit lantern with Link used to remove a point light from the scene. The first disappearance could compile a new set of shaders. The lantern now keeps the point light registered in that room, sets its intensity to zero while hidden and restores it to 2.7 when visible.

In a separate desktop test, the first hide after four lit frames took **1,786 ms before and 37 ms after**. The renderer’s program count went from 43 to 59 on the old hide and held at 41 across three hide and show cycles after the change. These single-frame timings include a synchronous one-pixel readback to wait for the GPU. They are separate from the walking benchmark and do not measure initial shader loading.

## Verification

- Checked nine outdoor maps from six camera positions each, including portrait and Minish zoom. An independent clip-space check found every omitted terrain triangle outside the corresponding view. Across those poses, the main camera submitted 2,695,302 terrain triangles instead of 5,699,034. The shadow camera submitted 1,510,948 instead of 1,619,076.
- Compared scenery on 14 outdoor maps and in the bedroom. Instance transforms, materials, shadow flags and all 1,547 cuttable entries matched. All 212,473 bone samples across 590 clips matched the original poses.
- Compared 540 displayed frames at ×1, ×2 and ×5 with the original build. Movement, camera, animation and prompt state matched. All 2,868 simulation and partner updates ran, while normal prompt layouts fell from 2,868 to 540.
- Captured before and after views at both viewport sizes. To isolate water and terrain from moving actors and ripples, rendered each frozen frame a second time with full terrain draw ranges and the former two-pass water highlights. All 14 pairs matched pixel for pixel on this GPU.
- The shoreline geometry check covered 60 surfaces. The Minish Woods crossing passed in both directions at ×1 and ×5, at both sizes, with and without Flippers. Interaction, shrinking, Gust Jar, bottle, Boots and lantern restoration checks passed. The older `boots-foliage-test.cjs` still expects Link to stand still while charging, and fails on both builds. The current `walk-items-boots.cjs` passed all six checks, including grass and swamp leaves.
- Checked the FPS label on desktop and in both phone orientations, including pause and room changes. Lint and the site asset check passed.

The local benchmark harness (`proof/src/rate-test.cjs`), raw samples, test save and paired images remain outside Git. The FPS counter above works in a fresh checkout.
