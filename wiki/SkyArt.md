# From Royal Valley to the Palace of Winds

[Room data](SkyMaps.md) · [Royal Valley](RoyalValley.md) · [Royal Crypt](RoyalCrypt.md) · [Veil Falls](VeilFalls.md) · [Cloud Tops](CloudTops.md)

The [scenery renderer](../src/sky-art.js) reads the supplied USA metatiles, collision masks, room dimensions and transfer coordinates. The game places the actors and interactive objects separately. One world unit spans 16 cartridge pixels. Walking height and the active layer come from the room logic. The 47° camera shows the same coordinates on an oblique plane.

## What the comparison sheets show

The left panels use the extracted USA backgrounds. They omit many actors and objects that appear after a room loads. The right panels show the game with those objects, the current story state and lighting. Each pair shares a camera centre, tile width and projected north–south scale. The reference PNGs only enter the comparison tool.

| Local sheet | Features to check |
| --- | --- |
| Castle Garden and the two underground rooms (`proof/src/sky-art-comparison-3.png`) | The western stair after clearing the shrubs, the patrol lanes, the ladder and the switch by the east door. |
| Royal Valley and Royal Crypt (`proof/src/sky-art-comparison-0.png`) | Three recessed grave entrances, the keeper’s house, the lower split panels and the steps onto Gustaf’s platform. |
| Veil Falls and Cloud Tops (`proof/src/sky-art-comparison-1.png`) | The Source of the Flow, sandstone ridges, summit ladder, pinwheels, return opening and tower entrance. |
| Wind Tribe and Palace foyer (`proof/src/sky-art-comparison-2.png`) | The first and fourth floors, the rooftop current and the Palace landing in USA area 112, room 49. |
| Maze, cemetery, cave and middle clouds (`proof/src/sky-art-comparison-4.png`) | The Lantern’s light around Link and the cloud bank near the shaft. |
| Veil Falls climb and Big Goron (`proof/src/sky-art-comparison-5.png`) | The climbable face, the Wind Crest plateau and the crown above the summit rim. The summit’s left panel includes the visible strip of the separate USA background layer. |

## Meshes and adaptations

* `proof/src/sky_art.py` exports local Link’s Awakening models, skin weights and FSKA clips into [sky-art-data.js](../src/sky-art-data.js). Dampé uses the existing Danpei mesh with its own skeleton, idle, walk, conversation, handoff and working motions. The Gibdo, Ghini and Cloud Piranha use their native rigs. The exporter adds motions to the previously imported Ghost and Crowly.
* Gustaf uses the Echoes of Wisdom Hyrule King rig with translucent blue materials on his own instance. His eye and mouth variants retain that effect. The earlier castle cast keeps its opaque materials. The Wind Tribe uses the supplied Hylian rigs and facial animation. The two ghost siblings share the LA Ghost model.
* Grave markers and the bare trees come from the LA graveyard assets. The crypt uses carved shrine paving, pillars, doors and lamps. Its raised central platform uses the upper layer. The Veil Falls ledges share the Mt. Crenel sandstone profile, climbing holds and low gravel. The ladder tilts from the foot of the climb to the upper landing.
* The supplied art has no dedicated cloud bank, Wind Tribe tower or pinwheel. Clouds use the cotton section of the LA bed mesh and its texture. A diggable cloud combines four lobes into one removable 1,088-triangle mesh. The 1,873-triangle pinwheel uses four LA feathers with vertex colors, a fence post and a quartz hub. The tower uses castle masonry, pillars and quartz. The uppermost wall is open behind its cornice in the expanded comparison view. Currents reuse the Cave of Flames funnel. The Lakitu adaptation pairs the LA Octorok rig with a cloud.

These are 3D adaptations of the supplied art. The handheld backgrounds determine the comparison view. Lighting, object silhouettes, wall heights, trim and the reuse of character rigs differ from the handheld sprites.

## Local verification

* Run `node src/sky-art-test.cjs` to restore all 41 room records, including the three unused crypt layouts. The check validates finite model transforms, vertex attributes, scenery instances and six sets of skeletal clips. It also checks that Gustaf’s transparency stays local to his model and that the pinwheel, cloud and wall section each fit within 2,000 triangles and three materials. The recorded run covered 121 terrain batches and 9,064 static instances. These checks cover art loading. They do not prove that every room is reachable or every script branch is complete.
* Run `node src/sky-art-review.cjs` for the six sheets or append sheet numbers to redraw a subset. The tool uses a temporary browser profile and the local comparison script (`proof/src/sky-art-review.js`). It defaults to Microsoft Edge on Windows. Set `SKY_BROWSER` to another Chromium executable if needed. No site or distribution files are written.
