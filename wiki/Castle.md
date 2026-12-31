# Hyrule Castle

[Play](https://minishfan.github.io/MinishCap/) · [Wiki](README.md) · Compare ten moments with the USA maps (`proof/src/castle-road.png`) · Run the comparison (`proof/src/test.html#castle-road`)

For the post-Gleerok visit, choose **Return to Hyrule Castle**. Follow the [White Sword walkthrough](Sanctuary.md) for the cellar, courtyard, pedestal and two-switch exit.

## Castle walls and entrances

Follow the wooden drawbridge to the three pale stones below the arch. The blue-gray walls on either side rest on darker piers. You can still fall into the moat from either side of the bridge. In the garden, the low wall stops on both sides of the central staircase. The openings in the two fountain enclosures remain clear after fusions 24 and 53.

Inside, pale capstones trace the edge of each room. Look for a break in the low wall on the west side of the guest room to reach the assembly. From the throne room, follow the colonnade south. The standards hang against the walls, leaving the guards and the carpet visible. A closed stairwell still has a physical seal.

### Rendering and checks

- The [north approach](../src/architecture.js) and [garden](../src/court-scenery.js) share the castle’s shaded stone finish. The towers retain their original roofs and banners. The garden groups the wall sections by quadrant and uses detailed stone caps above simpler brick courses.
- The [guest room and assembly](../src/interiors.js) share beveled masonry with the [entry, hall and cellar](../src/sanctuary-art.js). Interior walls follow the connected floor plan. This removes stray wall sections around 164 isolated floor cells. None of those cells can be reached from the fixed entrances or room seams. The original height and collision samples remain in place.
- The comparison against [17c5a8e](https://github.com/MinishFan/MinishCap/commit/17c5a8e3bc3309b5d3795d57656233246f782f44) covers 11 castle and approach layouts. It checked 30,696 USA layer cells, 153,480 movement and height samples and 61,392 directional steps. The camera checks use the normal 47° angle. Dark Hyrule Castle and the Elemental Sanctuary keep their own wall finishes.
- Gameplay checks cover the ceremony and both spells, the maid and wake-up, the two guard patrols, the four sealed stairways, the return visit and the cellar route. The drawbridge checks include walking, rolling, dashing, tapping, swimming and reloading.

Across 37,411 sampled positions, the number of views where a wall or prop crossed the line of sight to Link’s head fell from 750 to 484. The 16 newly obstructed samples were all behind sealed walls or outside the accessible floor. The check found no new body overlaps. The other 531 room and scene records matched the baseline, including all 68 Dark Hyrule Castle maps.

The 11 layouts together use 19.2% fewer triangles for terrain and static scenery. Draw batches increased from 542 to 626 overall. Each garden layout accounts for nine additional batches and 55,948 more triangles than before. These counts do not measure frame rate.

Local paired views are in `proof/src/`. See `royal-bridge-entry-comparison.png`, `royal-garden-stairs-comparison.png`, `royal-room-west-comparison.png` and `royal-hall-runner-comparison.png`.

## Replay the chapter

Open the inventory and choose **Chapters → Hyrule Castle**. Follow Zelda up the road. Hold **Space**, **G** or the shield button to reflect the Business Scrub’s nut. After his apology, walk north through the gate and up the garden stairs. The meeting with Minister Potho starts on approach.

Advance spoken lines as usual. The ceremony, Link’s wake-up and the maid’s first greeting run automatically. Speak to her again for directions or head west to the assembly. At the assembly, Link receives the exterior piece of the broken Picori Blade.

## Business Scrub

Compare the models (`proof/src/business-scrub.png`) · View the apology on the USA map (`proof/src/scrub-apology.png`) · Play the animations (`proof/src/motions.html#BusinessScrub`)

The North Hyrule Field entity list (`proof/assets/GBA-assets/tmc-master/data/map/entity_headers.s#L20015`) places enemy `0x5B` at **(584,491)** in room pixels. The [road scene](../src/castle-road.js) uses the Echoes of Wisdom Deku010 model at this mark on arrival and when loading stages 13 or 14. The [animation notes](Animations.md#business-scrub) describe the adapted shot.

| USA sequence (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introBusinessScrub/script_080157AC.inc`) | Dialogue and controls |
| --- | --- |
| First nut | Zelda reacts and speaks 16:102. She waits at (568,568). Speak to her again for 16:103. |
| Shield lesson | A miss costs no health and the Scrub fires again. Hold the shield to send the nut back. The temporary road barriers stay in place during the lesson. |
| Apology (`proof/src/test.html#16:106`) | Link steps to (584,520). The Scrub speaks 16:106 and bows during the scripted wait (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introBusinessScrub/script_BusinessScrubIntro.inc`) before retreating. Zelda speaks 16:104 and follows Link north. |

## Castle Maid and Master Smith

Compare the two replacements (`proof/src/maid-smith.png`) · View the maid’s animations (`proof/src/motions.html#CastleMaid`) · View Smith’s animations (`proof/src/motions.html#MasterSmith`)

The workshop now stages Smith and Zelda before the opening fade. Link stays out of that shot until the view moves upstairs. On the sword delivery visit, both characters are waiting when Link arrives. Zelda is already at her hall and field marks as those rooms fade in. The paired views in `proof/src/cutscene-home-comparison.png` check the two workshop arrivals.

The maid wears the apron from HylianF020. Smith uses the grey-haired HylianM030 with a red vest. Both come from the supplied Echoes of Wisdom archive. These are casting choices for the Minish Cap roles. The castle exporter (`proof/src/castle.py`) fits the shared Hylian motions to each model. Neither selection duplicates a festival costume.

Coordinates below are room pixels. The message numbers refer to the USA prologue group 16. The [chapter](../src/chapter.js) still uses item group 5, message 52 for the delivery sword.

| Scene | Actor positions | Dialogue |
| --- | --- | --- |
| Zelda visits the workshop (`proof/src/test.html#16:2`) | Smith starts at (184,80) and steps to (184,92) to call Link. | 2 and 4, then 5 off screen |
| Sword delivery (`proof/src/smith-workshop.png`) | Smith enters at (128,80), speaks at (128,92) and hands over the sword at (132,92). Loading the handoff checkpoint keeps him at (132,92). Returning through the hall places him at (128,80). | 9, 11, 12 and 14. Repeat conversation uses 14. |
| Guest room (`proof/src/castle-maid.png`) | The maid starts at (88,80) and walks to (72,80). The checkpoint restores her at (72,80). | 95 and 96. Repeat conversation uses 96. |
| Royal Assembly (`proof/src/smith-assembly.png`) | Smith starts at (184,120) and moves to (152,120). The checkpoint restores him at (152,120). | 91, 81, 85, 89 and 94. Repeat conversation uses 94. |

## How the scenes connect

| Moment | What the game does |
| --- | --- |
| Drawing to north road | Zelda follows Link through town. After message 16:17 she leads him around the bend, walking between the script’s off-camera marks. |
| Scrub encounter | The event starts at the approach to the bend, including the western lane. The temporary barriers in `proof/assets/GBA-assets/tmc-master/src/npc/zelda.c` apply during the shield tutorial. Zelda waits at (568,568) and gives hint 16:103 if approached. |
| Reflected nut | Link walks to (584,520). The Scrub apologizes and retreats. After 16:104 Zelda follows the route Link walked. A saved checkpoint retains her position and unfinished path. Older saves reconstruct her from the chapter marks. |
| Castle gate | At y = 136 on the bridge, Link walks the remaining distance to the field exit at (504,56). The garden opens at (504,520). The guards, Potho and Zelda are staged before the fade clears. |
| Garden | At y = 184 on the upper approach, Link and Zelda walk from their current positions to (488,80) and (504,80). Zelda enters through the arch. Link and Potho step aside for the procession. |
| Champion’s entrance | The camera pans to the south gate, the guards move apart and the camera follows Vaati. His route (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introCeremony/script_VaatiIntroCeremony.inc`) starts beyond the map at (504,560). He walks 352 pixels north at one pixel per frame to (504,208). |
| Guard knockback | Vaati’s blast sends both left guards four tiles west and both right guards four tiles east. Their spears stay in their hands. The two pairs land inside the hedges, leaving his diagonal walk and the line to Zelda clear. |
| First spell (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introCeremony/script_08011890.inc`) | Vaati faces the chest for the 240-frame charge. The spell leaves his hands and strikes the lowered chest at (504,136). Impact breaks the blade. Only after the monsters escape does he go to (472,168). |
| Second spell (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introCeremony/script_VaatiDarkMagic.inc`) | Zelda reacts once, speaks 16:69, then listens through 16:70 and 16:71. Link steps in front of her. The curse passes (472,120) and strikes Zelda at (472,88). Her stone pose holds through the assembly and a reload. |
| Guest room | The maid (`proof/assets/GBA-assets/tmc-master/data/scripts/hyruleCastle/script_CastleMaid.inc`) starts at (88,80) before the room appears. She waits 60 frames and walks west to (72,80). Her greeting begins after Link gets out of bed. His next checkpoint retains her standing position. |

## Leaving after the assembly

After the king’s request, leave the council chamber to the south. Follow either aisle around the gallery wall, pass the moving guards and leave through the entrance hall and garden. The guest room remains available. The stairs to the cellar are blocked at this point. Compare the festival and castle rooms (`proof/src/castle-departure-comparison.png`)

In North Hyrule Field the crew is repairing the town road. Cut the small trees on the southeast path and go through Lon Lon Ranch. The southern crossing leads to the Eastern Hills. Take the eastern steps down to the bridge into Minish Woods. The [walkthrough audit](DeepwoodWalkthrough.md) covers the actors and room transitions. Departure checks (`proof/src/castle-departure-test.cjs`) · Road checks (`proof/src/first-road-test.cjs`)

## Source and adaptations

[North road logic](../src/castle-road.js) · [Ceremony](../src/castle.js) · [Garden scenery](../src/court-scenery.js) · USA garden (`proof/src/court-reference.png`) · [Map rebuild](Maps.md#usa-extraction)

The USA garden export (`proof/src/court_rom.py`) reads area 7, room 0. Its two layers span 63 × 33 metatiles. North Hyrule Field has its own grid. The game places the supplied LA architecture and plants around the central avenue and uses the ROM collision bytes for the walkable surface.

The 3D camera sees farther than the handheld screen. The browser joins script marks with walks, starts the approach events early and frames the cast above the dialogue box. Vaati’s [walk](Animations.md#vaati-and-the-minish) adapts NpcMarin’s stride. The original maid routine (`proof/assets/GBA-assets/tmc-master/src/npc/castleMaid.c`) allows random motion within 16 pixels of her starting point. The browser chooses a westward step to keep Link’s landing clear and starts her first conversation automatically. These are staging choices for this version. Dialogue comes from the supplied USA text.

## Verification

Run from the workspace root.

```powershell
node src/castle-test.cjs
node src/check.cjs
```

The castle test (`proof/src/castle-test.cjs`) follows the playable route from the town exit to the guest room. It checks all six Scrub motions, the muzzle position, the optional hint after reloading, a missed block and a successful retry. It also checks continuous movement, Zelda’s return after the block, the garden reveal, the tracked entrance, projectile impacts, the one-shot reaction, a three-second pause in the dialogue, the maid, saves and a roll across the western trigger.

For visual checks, open the first spell setup (`proof/src/test.html#16:68`) or Zelda listening (`proof/src/test.html#16:70`). The comparison sheet pairs the decoded USA background layers with the running Three.js cast at matching ground coordinates. The USA panels show map art only.

| Camera check | Dialogue visible | Matching map crop |
| --- | --- | --- |
| Vaati aims at the chest | 16:68 (`proof/src/castle-seal.png`) | Side by side (`proof/src/castle-seal-comparison.png`) |
| Zelda listens to Vaati | 16:70 (`proof/src/castle-listening.png`) | Side by side (`proof/src/castle-listening-comparison.png`) |

### Guard clearance

Before and after (`proof/src/castle-knockback.html`) · Comparison image (`proof/src/castle-knockback.png`) · [Guard choreography](../src/castle.js)

At 1280 × 760 the dialogue box clears Vaati in both shots. The left (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introCeremony/script_GuardTopLeft.inc`) and right (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introCeremony/script_GuardTopRight.inc`) guard scripts send the soldiers outward. The 3D version keeps the fallen guards visible and uses 64 pixels of lateral recoil. The four-tile distance is a staging adjustment for the EOW models. Vaati’s route, spell targets and camera stay the same.

The castle test measures the animated meshes, including Vaati’s cloak and all four spears, on every frame from message 16:68 until he vanishes. The closest horizontal gap with the [moving cape](Animations.md#humanoid-vaati) was **0.574 tiles** over 1,083 frames. The test requires at least a quarter of a tile and checks that every guard remains inside the hedges.

As the hands rise, the charged spell stays in front of Vaati’s fringe. The original launch point still determines flight time. The local `proof/src/vaati-art-view-clearance.cjs` check measured the sphere against the posed mesh across 365 ticks. The closest gaps were 0.061 tiles for the seal spell and 0.055 for the stone spell. Both impacts, the camera and his entrance matched the original timing.
