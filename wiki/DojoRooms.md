# Blade Brothers

The four dojos below each hold a Piece of Heart at (40, 132). Link can collect it before taking a lesson. Each pickup restores full health and stays collected across saves. Coordinates are local USA pixels.

## Routes and returns

- **Grayblade, 37.0.** Revisit Mt. Crenel cave 38.16 after the first sword infusion. Charge the sword and select (88, 136). Step south to (88, 152), cross to (152, 152), then step north to (152, 136). The two Links should be four tiles apart. Move the right Link through (184, 104) and (184, 56), then left to (152, 56). Both plates depress together. The north doorway at (120, 4) lands at (120, 160). Each chest at (40, 40) and (200, 40) holds 50 Rupees. Leave south to return at (120, 32).
- **Swiftblade the First, 37.4.** In Castor Wilds stand south of the grave at (56, 728) and press E to push it north. Enter the stairs at (56, 724). The exit returns to (56, 744). The master requires all seven earlier scrolls.
- **Grimblade, 37.5.** Cut the eastern Castle Garden bush at (936, 376). Enter at (936, 388) and walk around the center ladder in 37.10 to the north doorway. Light both torches at (40, 40) and (200, 40) with the Flame Lantern before the lesson. Return south and take the ladder at (120, 72) to (936, 360).
- **Waveblade, 37.6.** Enter the Lake Hylia tree at (256, 696), then take the ladder at (120, 72) in 36.19. Waveblade checks for ten Heart Containers. Return through the tree to (256, 712).

## Lessons

These are default keyboard controls. The demonstration uses the USA input order and frame durations with the browser game's 3D animation clips. A practice move is available in that lesson before the scroll is awarded. Leaving without completing practice gives no scroll.

| Master | Lesson | Action |
| --- | --- | --- |
| Swiftblade in town | Spin Attack | Hold Space until charged and release. |
| Swiftblade after infusion | Rock Breaker | Slash a practice jar with Space. Loose field rocks still require lifting and throwing. |
| Swiftblade with Pegasus Boots | Dash Attack | Hold Shift and move until the dash starts. |
| Swiftblade with Roc’s Cape | Down Thrust | Jump with J and press Space while rising. |
| Grayblade | Roll Attack | Roll with X and press Space during the roll. |
| Grimblade | Sword Beam | Slash at full health. |
| Waveblade | Peril Beam | Slash with one heart or less outside practice. |
| Swiftblade the First | Great Spin | Release a charged spin and press Space again while turning. Repeat for up to ten turns. |

Grimblade and Waveblade show the required heart level during the demonstration. Link’s own health returns as soon as the player takes control. During the exercise, a slash fires the beam being taught even if Link collects the room’s Piece of Heart. The ordinary health requirements apply outside the lesson.

### Waterfall upgrades

Fuse with the named brother and swim through the opened waterfall with the Flippers. Walk north through the passage and return south through both rooms. These three upgrades have no practice macro.

| Partner | Fusion | Waterfall | Rooms in area 37 | Award |
| --- | --- | --- | --- | --- |
| Grayblade | 12 | Castor Wilds (920, 56) | 13 → 3 | Scarblade’s Fast Spin halves the spin charge time. |
| Waveblade | 21 | North Hyrule Field (200, 488) | 12 → 2 | Greatblade’s Long Spin extends Great Spin to fifteen turns. Learn Great Spin first. |
| Grimblade | 29 | Veil Falls (248, 840) | 11 → 1 | Splitblade’s Fast Split doubles the rate of the duplication meter. |

## After the Palace of Winds

The [Dark Hyrule Castle walkthrough](DarkWalkthrough.md) returns to the brothers after **141 · Four Elements**. The following route uses the default keyboard controls.

1. Enter Swiftblade’s school in Hyrule Town at (312,904). If the earlier town lessons are complete, Roc’s Cape makes **Down Thrust** available. Jump with **J**, then press **Space** before landing. In Easy mode the arrow follows the lesson through the conversation, practice area and exit. It used to lose its target because the sanctuary quest took priority indoors.
2. With the seven earlier scrolls, push the grave north from (56,744) in Castor Wilds. Take the stairs and ask Swiftblade the First to teach **Great Spin**. Release a charged spin and tap **Space** again during the turn. Further taps extend it to ten turns.
3. Fuse with Waveblade in his Lake Hylia dojo for match 21. Enter the North Hyrule Field waterfall at (200,488). Walk north through the passage and speak to Greatblade. With Great Spin learned, his **Long Spin** raises the limit to fifteen turns.

The late lesson test (`proof/src/sword-skills-test.cjs`) starts each outdoor approach at Easy ×5 with the preceding lessons carried forward. The six initial scrolls and match 21 are supplied. It checks the school entrance, Swiftblade targets, Down Thrust practice, grave, Great Spin, waterfall, Greatblade, saved skills and exits. Room comparisons (`proof/src/town-castle-comparison.png`) include the town school. The separate dojo test (`proof/src/dojo-rooms-test.cjs`) performs Waveblade’s match and checks the refusal without Great Spin.

## Evidence and limits

The exporter (`proof/src/dojo-rooms.py`) reads the supplied USA map, actor, transfer, lesson and demonstration records. The Blade Brothers script (`proof/assets/GBA-assets/tmc-master/src/npc/bladeBrothers.c`) determines lesson requirements and reward order. [The room implementation](../src/dojo-rooms.js) adapts the existing town sword teacher’s rig and motions, with different costume tints and a translucent ghost. The brothers share that model. Their movement and beam visuals are adaptations of the USA cues. The collision and pickup checks below do not verify rendered appearance.

Run from the local `proof/` directory.

- `node src/dojo-rooms-rom-test.cjs` compares 12 rooms, 4,020 layer cells, 97 actor records, 10 tile records, 16 transfers, 11 lessons and eight demonstration macros.
- `node src/dojo-rooms-test.cjs` starts Easy ×5 on each approach with prepared equipment. It exercises the gates, heart pickups, chest contents, return routes, reloads, torches, upgrade checks and repeat visits. Separate prepared bags exercise Left Arrow to cancel and then fuse with partners 6, 7 and 8. The route checks for the three waterfalls start with their respective fusion flags.
- `node src/sword-skills-test.cjs` starts each active follow-up lesson with its prerequisites. It declines, accepts, reloads during practice, uses the relevant controls, checks the scroll message and reloads again. Separate checks cover both charge rates, ten and fifteen turns, and a ranged hit against a Peahat at full, intermediate and low health.

These tests isolate optional visits. They do not represent an uninterrupted playthrough from the bedroom.
