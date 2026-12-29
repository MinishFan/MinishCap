# Minish Village and the Earth Element

[Play](https://minishfan.github.io/MinishCap/) · [Controls](Controls.md) · [Maps](Maps.md) · [Assets](Assets.md) · [Verification](Progress.md) · [Pico Bloom research](Completion36.md#pico-bloom-research)

This route starts at the shrinking lesson. Learn the Minish language, speak to Gentari and follow Festari’s path to [Deepwood Shrine](Deepwood.md). Once Link recovers the Earth Element, [return to the village](#return-to-minish-village) for Gentari’s second meeting and the west passage.

The village greeting (`proof/src/test.html#17:38`) · Forest Minish, Festari and Gentari (`proof/src/sprite-cast.html`) · Village and shrine layouts (`proof/src/village-design.png`) · House interiors (`proof/src/village-houses.png`) · Outdoor views (`proof/src/village-outdoors.png`)

See [Minish portals](Portals.md) for the first shrinking scene, the three mushroom bounces and both stump exits in the woods.

## Route and story flags

The [first two Pieces of Heart](DeepwoodWalkthrough.md#what-changed-locally) are available before Festari. Collect the first at (408,692) in Minish Woods, including while searching for the source of the cry. For the second, follow the walkway east of the abbey into the adjoining area and collect it at (112,108). Return west to the village. Woods and rescue checks (`proof/src/woods-opening-test.cjs`)

| Stage | What to do | Source behavior |
| --- | --- | --- |
| 28 | Go west from the stump, turn south, then pass west through the hollow log. At the pond, E or the interaction button assists with boarding the next lily pad. | The two lilies (`proof/assets/GBA-assets/tmc-master/src/object/lilypadSmall.c`) start at (504,984) and (424,952). Each follows four ROM moves at half a pixel per frame, repeating after 448 frames. Link can also walk onto a pad as it passes. |
| 29 | Go north from the far bank through the trail. | The tiny exit at (472,904) leads to (136,776). The acorns and leaves apply their special tiles to the live collision buffer. |
| 30–31 | Enter the village from the south. Find Festari in the northern crystal abbey. | The village introduction (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/minishVillage`) starts in the region centered at (520,864). The player moves to (520,856) and (520,832). Five Forest Minish enter, jump, surround Link and scatter. The script sets local flag 0x8D. |
| 32 | Go south from the abbey to the barrel. Stand to the left or right of the middle crate and push it sideways with movement or E. Examine the nut in the upper left. | Festari (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_Festari.inc`) sets 0x80. The nut object (`proof/assets/GBA-assets/tmc-master/src/object/cutsceneMiscObject.c`) at (48,64) triggers Ezlo’s message and the item sequence. |
| 33 | After eating the nut, speak to the elder in the northwest house. Villagers now speak intelligibly. | Gentari (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_Gentari.inc`) exchanges messages with Ezlo and opens the map to mark the elements. Local flag 0x81 records the meeting. |
| 34–35 | Return to Festari. Leave by the north door once he steps aside. Pass through the short tunnels and enter the shrine. | The priest takes 32 steps at half a pixel per frame, moving 16 pixels east. Flag 0x82 retains his new position. The woods entrance at (456,620) leads to the shrine approach. |
| 36 | Enter the first dungeon room at (168,216). You can leave and return. | Hint 0x37 triggers message 0x0B12 once. After the exit warp, Ezlo gives the group 28 return message once. |

Hollow log (`proof/src/hollow-log.png`) · Lily crossing (`proof/src/water.png`) · Festari (`proof/src/test.html#31:22`) · Barrel puzzle (`proof/src/nut.png`) · Element map (`proof/src/gentari-map.png`) · Dungeon threshold (`proof/src/shrine-in.png`)

## Return to Minish Village

1. After Big Green Chuchu, pick up the Earth Element. Take the Heart Container north of the warp to add a heart and fully heal. The warp takes Link outside and Ezlo asks him to report to the elder. **Earth Element** now appears under **Inventory → Chapters**.
2. Walk down the shrine approach. Follow the markers south through both narrow sections of Minish Woods. Link briefly disappears beneath the covered portions of the path. Enter the abbey from the north.
3. Speak to Festari if you like. Leave through the south door and cross the village to the big yellow mushroom in the northwest. Enter its front door and talk to Gentari.
4. Once Gentari draws the leaves aside, go left into the passage, then left again to emerge on the west side of his house. Walk left to the edge of the village to reach [Belari’s house and the road to Mt. Crenel](MountCrenel.md). You can also return through the side door to the main village.

Side-by-side views (`proof/src/earth-return.png`) · Render the current scenes (`proof/src/test.html#return`) · Return journey test (`proof/src/earth-return-test.cjs`)

| Progress | Original script and save behavior |
| --- | --- |
| 44 · Outside Deepwood | Ezlo’s group 28 message 1 plays once on the exit warp. The separate `reported` flag prevents a repeat. Festari now gives group 31 message 25. |
| 44 · Second audience | Link’s script (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_PlayerAtGentari.inc`) brings him to (120,88). Gentari (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_Gentari.inc`) gives group 17 message 53, then moves from (120,48) to (56,68) at a quarter pixel per frame. |
| 45 · Gentari’s passage | After a 15-frame wait the elder sets bank 2 flag 0x83 (`elderReported`). The curtain (`proof/assets/GBA-assets/tmc-master/src/object/gentariCurtain.c`) opens. Two 60-frame waits flank the secret chime. Gentari and Ezlo give messages 54 and 55. The new checkpoint keeps the elder at the curtain. |
| 45 · Revisits | The elder repeats only message 54. On a fresh visit he starts at (120,48). Festari (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_Festari.inc`) now gives group 31 message 26. The shrine stays accessible. Chapter replay preserves the furthest save. |

The leaf curtain uses the supplied LotusLeaf, WoodFenceSingle and LivelyFlower meshes. It blocks the original two tiles until it opens. The [archways](../src/village.js) at (8,80) and (224,80) connect adjacent interior rooms with a short fade. The GBA scrolls at this boundary. The door at (72,80) leads outside to (40,112).

## Shrine approach

At stage 35, leave the abbey and walk north through the woods to the shrine. Three stone steps lead to the doorway. Their sloping borders end in the four-leaf carving from the shrine roof. Both sides sit on the blocked strips of the USA map. Columns 4 through 10 remain open across the steps, narrowing to the centre tile at the doorway.

Reference and local entrance (`proof/src/shrine-stairs.png`) · Abbey pillars (`proof/src/abbey-posts.png`) · Render the current build (`proof/src/shrine-stairs.html`) · Compare with the cartridge (`proof/src/village-comparison.html`)

[Village scenery](../src/village-scenery.js) uses the same tread heights for the visible stones and the surface beneath Link. The stair test (`proof/src/shrine-stairs-test.cjs`) checks the width, the blocked sides and the height of each surface.

## Source data

- `proof/src/extract_gba.py` reads the supplied USA cartridge in `assets/GBA-assets/`. The room importer (`proof/src/route_data.py`) reads exits, the four special woods triggers, both lily rails and the stage-dependent entity lists. Coordinates are room-local GBA pixels. Reference atlas (`proof/src/minish-reference.png`).
- The first-visit lists in `proof/assets/GBA-assets/tmc-master/src/roomInit.c` select the groups at 0xDC390 and 0xDC3F0 before the priest, 0xDC390 alone after talking to him, and 0xDC430 and 0xDC530 after the nut. With the Gust Jar, 0xDC470 replaces 0xDC530 until the second elder meeting. Afterward only 0xDC430 remains. The greeting uses 0xDC4C0. The barrel swaps the object at 0xDAB44 for the resident at 0xDAB64 when re-entered after the nut.
- `proof/assets/GBA-assets/tmc-master/src/npc/forestMinish.c` selects scripts with the low byte of type2. The ROM tables at 0x109D18 and 0x109DC8 resolve the script and message. `proof/src/journey.py` exports all four dialogue columns. The current chapter selects among the first three according to the Jabber Nut and Earth Element. The brewer has separate first and repeat messages.
- `proof/src/text.cjs` imports `proof/assets/GBA-assets/tmc-master/translations/USA.json` and script commands. New dialogue includes group 17 messages 37–41 and 48–51, group 31 messages 22–24, 27–28 and 31, the village responses in groups 31 and 33, item 5/91 and shrine hint 11/18. The [runtime](../src/village.js) reads movement, waits and sync flags for the five arrivals and follows the selected dialogue branches.
- `proof/src/journey.py` reconstructs the 160 × 128 Hyrule menu map from graphics group 94 and palette group 185. The four markers use the records selected by the 0x1E mask in `proof/assets/GBA-assets/tmc-master/src/subtask/subtaskMapHint.c`. Room backgrounds are used only for reference comparisons.

## Inventory and chapter selection

Press **I**, **J**, **Escape** or the bag icon. Select **World map** under Link. Open **Chapters** to return to a reached chapter. **Resume furthest progress** restores the latest checkpoint at the highest stage. Replaying a chapter restores its original equipment and story flags. **Settings** includes sound, music level, effects level and the confirmed restart action.

*Inventory with the Jabber Nut selected* (`proof/src/inventory.png`)

[Inventory UI](../src/inventory.js) · [Audio and saves](../src/game.js) · Map with pins (`proof/src/inventory-map.png`) · Before and after (`proof/src/inventory-comparison.png`)

## Scope and verification

The automated route (`proof/src/test.html`) visits 25 of the 28 decoded rooms. The east bank, its house and the elder’s west passage are available in the scenery comparisons and stay outside first-visit progression. The [Forest Minish, Festari and Gentari](Assets.md#vaati-and-the-minish) use models based on the USA sprites and [adapted LA motions](Animations.md#vaati-and-the-minish). Building shapes, item appearances and sounds are adaptations. The original data controls the map cells, spawn records and story branches. The browser uses point collision, scripted interactions, a four-pixel route search, selected object tile changes and its own timing. It does not emulate every GBA update, hitbox, sound cue, text control code or layer change. The [shrine runtime](../src/shrine.js) takes over at the entrance. It handles the statue, stair webs and warps. The return test (`proof/src/earth-return-test.cjs`) continues from the boss room to the west passage. It checks the four returning villagers and their dialogue, both directions through the house, the closed and open curtain, chapter replay and a second run following only the quest markers and required interaction.
