# Outdoor boundaries on the Pegasus Boots route

[Map sources](WildMaps.md) · USA and Three.js comparisons (`proof/src/wild-borders.png`) · Recreate the comparison (`proof/src/test.html?wildBorders=1#road`) · [Dash controls](Boots.md#charge-attacks)

The new borders show where the USA collision masks stop Link. They use the packed LA scenery, the existing terrain surfaces and the current room's collision layers. There are no new movement restrictions. Coordinates below are in 16-pixel tiles from the top left.

## Lon Lon Ranch

- Follow the west paddock fence south from (13, 28). Its posts sit in the right half of type 992. Type 993 puts them in the left half instead. The opposite half remains open at both sizes.
- The fence runs across rows 31 and 43, with the south gate open at columns 17–18. The two Minish holes, stable doors and the nearby stump retain their interaction points.
- The east pond has timber rails. The northern pasture has a recessed wall and banks. Only the two north roads without a destination end at a fence. The west routes, east paths and southern crossing still transfer to adjoining maps.

## Castor Wilds

- Fallen logs follow the original runs of tiles 688–696. The hollow portions near (14, 36) and (54, 26) retain the Minish route. The tunnel at (22, 46) leaves the eastern half clear.
- The six diagonal bridges have banked ends, low rock supports, paired posts and vegetation. The upper plank and the ground underneath keep independent movement masks. The approach to each vine stays open.
- Visible rocks mark the water's edge. The north and south caves keep their transfer tiles. The southwest seal still follows the three golden Kinstone fusions.

## Lake Hylia and Wind Ruins

Lake Hylia uses waterside rocks, rails, red mushrooms and trees along the blocked cells. The outer east shore has no onward transfer. The west approaches to the ranch and the route south to the woods remain open.

In Wind Ruins the stair shoulders use native rock and ivy meshes. Broken walls follow the eight-pixel Minish lanes through the cracks. The bend in room 3 connects to the Minish room without blocking either approach.

## Checks

| Test | What it checks |
|---|---|
| `node src/wild-borders-test.cjs` | Actual rendered rails and posts at 146 cells, 70 log cells, 148 bank cells, 34 bridge supports, 21 outer edges and 43 water rocks. Tests both sides of split fences, the stable gate and ranch exits. |
| `node src/ruins-borders-test.cjs` | 15 cliff cells, 58 blocked and 54 open quarter tiles, both movement masks and six Minish transfers with reloads. |
| `node src/wild-layers-test.cjs` | Travel in both directions across six raised walks, below the deck, and after saving on either layer. |
| `node src/wind-crossings-test.cjs` | Boots across mud, whirlwinds, caves, boulders and the southwest approach. |
| `node src/wild-route-test.cjs` | The trip from the castle through the ranch, Lake Hylia and both swamp visits. |

The comparison includes 16 matched views. Its last two rows show live Boots impacts in the Wilds and on the ranch. The static USA references omit active enemies.
