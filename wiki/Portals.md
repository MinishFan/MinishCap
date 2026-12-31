# Minish portals

[Play locally](../src/index.html) · [Minish Woods](Village.md) · [Mt. Crenel](Ascent.md) · [Story and test log](Progress.md)

Approach a usable portal to see **Shrink** or **Grow** beside it in both Normal and Easy mode. The prompt shows your [Resize binding](Controls.md), which defaults to **R** on a keyboard and **R3** on a gamepad. On a touchscreen, press the on-screen **Y** button or tap the prompt itself. While swimming at Lake Hylia, tap **Shrink** directly so Y stays available for diving.

At a cracked stump or stone, choose **Shrink**. Link jumps onto the rim, Ezlo casts the spell and Link drops into the opening. The camera follows him inside. After three bounces he lands on the floor, walks to the opening and emerges at Minish size. Choose **Grow** beside the portal to return to full size.

The first visit to each interior plays in full. After that, press **R** or **B** during the shrinking sequence, or tap **Skip**. The first-visit flags are stored with the chapter archive. Older saves without these flags show each scene once. To see the first forest portal on an existing save, load **Through the hollow log**, grow beside the stump, then shrink again.

## Hidden Minish trees

Once Ezlo joins you, watch for sparkles in the leaves as you approach these five trees. You can spot them before you own the Pegasus Boots. To reveal a stump, stand south of the tree at full size and hold **Shift + Up** until you dash into the trunk. The tree shakes and sheds its leaves. The sparkles disappear with the tree, and the stump stays usable after saving and reloading.

| Area | Tree in USA pixels | Revealed stump | Nearby route |
|---|---|---|---|
| South Hyrule Field | 88, 528 | 88, 544 | [Minish swimming cave](HeartPieces.md) |
| Lon Lon Ranch | 312, 352 | 312, 368 | [Passage by the cows](HeartPieces.md) |
| North Hyrule Field | 808, 512 | 808, 528 | [Minish crack](OptionalFusions.md) |
| Hyrule Castle Garden | 840, 224 | 840, 240 | [Eastern hedge](OptionalFusions.md) |
| Lake Hylia | 680, 720 | 680, 736 | [Mayor’s cabin](Flippers.md) |

## After the credits

Select **Continue exploring** and leave Link’s bedroom. Ezlo returns on the [clear save](Ending.md#the-clear-save), offers advice and casts the shrinking spell at active portals. Earlier chapters still require the original lesson.

To try it from home, walk south through the hall and follow the southern bank west. Cut the shrubs near (424,614), then head to (88,638) and dash north into the tree. Shrink at the exposed stump. With the Flippers, swim toward the small opening at (376,216) and enter for the Piece of Heart. Return through the same opening, swim back to the stump and grow before walking home.

The clear-save regression (`proof/src/postgame-portal-test.cjs`) starts in the bedroom, follows this round trip and reloads at both sizes. It checks Ezlo’s advice, his chant, a Mt. Crenel stone and the pre-lesson restriction.

Stump and stone exteriors (`proof/src/portal-sites.png`) · Ezlo and the mushrooms (`proof/src/portal-view-0.png`) · The crystal platforms (`proof/src/portal-view-1.png`) · West exit (`proof/src/portal-exit-0.png`) · South exit (`proof/src/portal-exit-1.png`)

## Sites and exit positions

Coordinates are room-local USA pixels. The portal manager (`proof/assets/GBA-assets/tmc-master/src/manager/minishPortalManager.c`) subtracts three pixels from the anchor’s vertical coordinate. The exit table (`proof/assets/GBA-assets/tmc-master/src/enterPortalSubtask.c`) adds 22 pixels in the recorded direction. The first forest exit is within the original Ezlo dialogue trigger around (896, 944). That trigger centre is distinct from the portal centre.

| Area | Portal centre | Minish exit | Interior |
| --- | --- | --- | --- |
| Minish Woods, first lesson | 920, 944 | 898, 941 west | Mushrooms |
| Minish Woods, near Belari | 296, 880 | 274, 877 west | Mushrooms |
| Eastern Hills, Southern Path | 72, 128 | 72, 147 south | Mushrooms |
| Trilby Highlands | 56, 160 | 56, 179 south | Mushrooms |
| Mt. Crenel’s Base, mineral spring | 760, 216 | 760, 235 south | Crystals |
| Mt. Crenel’s Base, under the dust | 280, 200 | 280, 219 south | Crystals |
| Summit, west | 648, 40 | 648, 59 south | Crystals |
| Summit, east | 904, 40 | 904, 59 south | Crystals |
| Cave of Flames approach | 56, 264 | 56, 283 south | Crystals |
| Mine passage | 312, 296 | 312, 315 south | Crystals |

The dust script (`proof/assets/GBA-assets/tmc-master/src/projectile/removableDust.c`) creates the second base portal after clearing the dust with the Gust Jar. It remains visible on reload. Plant the bean before growing.

## Source and 3D adaptation

- [Hidden trees](../src/portal-art.js) use the USA `TreeHidingPortal_Action1` check. Both whole-pixel distances from the tree must be at most 48. A glint appears every fourth game tick. Its position follows the offset rules in `CreateSparkleFx`. The four sizes last 4, 6, 6 and 4 ticks while rising a quarter pixel per tick. The 3D effect uses the LA CommonDamage rays on the canopy. New glints stop at impact and the remaining ones are removed at the end of the shake.
- The [spell](../src/portal.js) uses the Ezlo cap (`proof/assets/GBA-assets/tmc-master/src/object/ezloCap.c`) and shrinking hieroglyphs (`proof/assets/GBA-assets/tmc-master/src/object/shrinkingHieroglyphs.c`) routines. The six sprite 136 glyphs enter at 11-frame intervals. Their spin accelerates for 257 frames. The worn Exelo model moves its neck, gaze and beak while the characters circle Link.
- The USA importer (`proof/src/portal_rom.py`) reads the player (`proof/assets/GBA-assets/tmc-master/src/player.c`) shrink animation events and the two portal object lists. The transformation has 41 squash and stretch frames, eight held frames and 25 falling frames. The iris contracts over 54 frames before a 30-frame close-up.
- The falling player (`proof/assets/GBA-assets/tmc-master/src/object/macroPlayer.c`) and platform scripts (`proof/assets/GBA-assets/tmc-master/src/object/macroMushroomStalk.c`) drive the [3D chamber](../src/portal-chamber.js). At 60 Hz the three contacts occur at frames 76, 125 and 166. The floor landing is at 215. The mushroom stems and caps rebound over 32 frames. The crystal facets stay rigid. After a 60-frame rest and 16-frame turn delay, Link follows the exit path.
- [Exterior meshes](../src/portal-art.js) adapt the LA trunk, fence post, heavy rock and cave rock. Each includes a recessed central shaft and a separate opening on the side. The interior exporter (`proof/src/portal_props.py`) separates the LA mushroom cap and stem, adapts the main blue quartz shard into a bevelled green platform and exports tree bark, cave wall and native player motions. The game uses `h_jump`, `fall_batabata`, `h_land` and the normal landing and walking motions.
- The browser combines mounting and casting into one input. The tilted camera, bounded close-up scale, physical height of each platform, lighting, spot pattern, sound effects and walk out of the side opening are 3D adaptations. Reference sheets use the decoded USA layers and platform sprites at rest. The playable scene loads no comparison pictures.

## Verification

The prompt checks (`proof/src/portal-prompt-test.cjs`) cover the first Woods lesson, the dust seal on Mt. Crenel, the Cave of Flames, Lake Hylia and the upper floor of Dark Hyrule Castle. The prompt disappears out of range and during the spell. A covered portal or a carried green bean leaves it hidden.

Headless Chrome checked 30 views at 1152×720, 720×404 and 390×844, including the summit and the stone in Vaati’s arena. Eight simulated taps started the expected size change. Remapping Resize to **Z** on the keyboard and **A** on a simulated gamepad updated both the prompt and the Easy objective.

In Hyrule Town, flip the pot by the library at (368,62). Shrink beside it, save while small, reload and grow again. All four street Minish appear at Minish size. Gorman leaves room for the resident at (312,266). Growing restores the conversations and wares at open stalls, including Beedle and the Goron Merchant. Repeating the spell keeps the same stock and removes the Minish from Link’s path. The Goron at Lon Lon Ranch also resumes talking to full-size Link while he is still at the ranch.

The [cutscene checks](CutsceneReturns.md) compared the five exposed stumps and ten outdoor portal sites before and after the spell. They include the trees, nearby enemies and each portal’s exit, along with skips and an interrupted spell.

The hidden-tree regression (`proof/src/portal-tree-sparkles-test.cjs`) checks all five sites at ×1 and ×5, including range boundaries, Ezlo’s arrival, dash impact, the leaf burst, save restoration and both size changes. The browser comparison (`proof/src/portal-tree-comparison.png`) shows each tree before and after the change, then its stump immediately after the reveal and on reload.

Run `node src/portal-test.cjs` to check the ten locations, shaft depth, lip height, first viewing, repeat skip, six glyphs, both bounce sequences, exit coordinates, unchanged collision arrays, growth, locked sites and chapter changes during the spell, iris and fall. Audio checks count sound requests. The outdoor border test (`proof/src/outdoor-borders-test.cjs`) casts rays against the actual multi-cell tree and stump meshes.

Use the project's asset conversion Python environment for `src/portal_rom.py` and `src/portal_props.py`. Run `node src/portal-glyphs.cjs` to refresh the hieroglyphs. Stump playback (`proof/src/test.html?portals=1&sheet=0#road`) and stone playback (`proof/src/test.html?portals=1&sheet=1#road`) render matching views from the real input sequence. Add `&exit` before the URL fragment for the other landing and the exit.
