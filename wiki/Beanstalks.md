# Beanstalks

[Optional routes](Optional.md) · [Kinstone partners](OptionalFusions.md) · [Pieces of Heart](HeartPieces.md) · [Mt. Crenel](Ascent.md)

After a matching fusion, watch the vine grow at its destination. Visit the base at normal size. Walk north along the stalk or tap its upper end. Keep climbing on the next screen. On the cloud, return to the leaves near the lower left and walk south to descend. The five prizes are independent of the two plants watered on Mt. Crenel.

| Area | Fusion | Base in room pixels | Climb → cloud | Treasure |
| --- | --- | --- | --- | --- |
| Mt. Crenel Summit | 26 | 152, 40 | 13/16 → 13/0 | Piece of Heart and eight red Rupees |
| Northern Lake Hylia | 35 | 552, 88 | 13/17 → 13/1 | Piece of Heart, 200 Rupees and 200 Mysterious Shells |
| Wind Ruins | 23 | 72, 72 | 13/18 → 13/2 | Larger quiver and arrow refill |
| Eastern Hills, Central Path | 46 | 72, 56 | 13/19 → 13/3 | Piece of Heart, 200 Rupees and 200 Mysterious Shells |
| Western Wood, south | 36 | 56, 56 | 13/20 → 13/4 | A red Kinstone piece and sixteen red Rupees |

Use the **western ladder in the northern Lake Hylia dig cave** at (584,98) to emerge on the ledge with the vine. The other two ladders lead to the separate eastern ledge. Each ladder returns to its own opening. The shore has no direct walkable border with the main lake.

The [northern lake route](GoronCave.md#northern-lake-hylia) starts with the Lake Minish match and links all three ladders to the cloud. The route test (`proof/src/dark-lake-test.cjs`) collects both chest rewards and the Piece of Heart, descends and returns to the digging cave.

## Verification

The USA importer (`proof/src/bean-rooms.py`) reads all five fusion target records, stalk actors, special warps, cloud floors, prizes, normal exits and the upper shore. The [runtime](../src/bean-rooms.js) registers the rooms through `heartRooms.register`. It uses `townFusion.done` for the gates, `beanRooms.reveal` for the cutaway and `beanRooms.climbing` for the ladder motions. The USA beanstalk object (`proof/assets/GBA-assets/tmc-master/src/object/beanstalk.c`) writes tile 0x4017 along each stalk. On the cloud it writes just the leaf tile at (88,120). The climb screens have a blank 0xFFFF map, so the browser confines movement to the lane installed by the stalk.

Run `node src/bean-rooms-test.cjs` to compare records against the supplied USA image and exercise both movement methods. Each branch begins from a prepared outdoor position with the corresponding match disabled, then enabled. It tests the growth scene and return, all five climbs and descents, three dig cave stair pairs, full healing on the fourth piece, six chests, 24 red Rupees, persistent collection and idle reloads. The test does not play through the partner conversations or find every outdoor base from home.

Outdoor comparison (`proof/src/bean-rooms-comparison-0.png`) · Climb and cloud comparison (`proof/src/bean-rooms-comparison-1.png`)

The left panels show static cartridge backgrounds. The right panels use LA meshes for the stems, leaves, terrain and props. The distant mountain landscape, cloud contours and growth animation are fitted 3D interpretations. All five climbs share the same background. The reference images are used only by the comparison tool (`proof/src/bean-rooms-review.cjs`).
