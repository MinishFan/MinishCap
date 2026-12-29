# Town underground and side caves

The well now has a round pool that meets the stone lining at both ladders. In Goron Cave, the three rows of each sealed passage show cracked boulders from above. The existing worker events still remove those boulders in stages.

*Version 32 on the left and updated interiors on the right, with the same camera and saved positions* (`proof/src/town-cave-design-comparison.png`)

## Walkthrough references

- [La Grotte du Génie](https://www.puissance-zelda.com/4-Links_Awakening/solution/109-La_Grotte_du_Genie) and [Bottle Grotto](https://www.zeldadungeon.net/links-awakening-walkthrough/bottle-grotto/) use paired torches to orient the player in dark rooms. A warm lantern marks the town well ladder, and lit wall sconces break up the long underground corridors. Grimblade's two puzzle torches still require the Lantern.
- [Le Souterrain aux Clés](https://www.puissance-zelda.com/4-Links_Awakening/solution/111-La_Cave_aux_Cles) and [Key Cavern](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) make repeated visits to a junction and the discovery of a cracked wall important. Light stone surrounds the four Magic Boomerang switches. Split rock distinguishes a sealed Goron passage from its solid sides.
- [L’Abîme du Poisson](https://www.puissance-zelda.com/4-Links_Awakening/solution/114-LAbime_du_Poisson) uses the Flippers to change which stretches of water can be crossed. Waterfall dojo landings use a pale shallow lip and a deeper blue channel. The lake tunnel also has visible rock faces along open pits.

The Puissance-Zelda chapters were available directly. Zelda Dungeon provided indexed extracts for these chapters. The layout, puzzle triggers and movement data come from the project's USA room records.

## Rooms covered

| Renderer | Rooms | What to look for |
| --- | --- | --- |
| [Town and lake](../src/town-art.js) | `h12_0`, `h15_0`, `h17_2`, `h17_4`, `h36_16`, `h50_11`, `h65_0`, `h65_1`, `h98_0`–`h98_4`, `h98_16`–`h98_21` | Warm digging soil, timber on the Lake Cabin path, worn stone in the underground, circular well water and a cool mineral floor in Librari’s ice passages. The Cane ledge and its landing have different surfaces. |
| [Digging and Goron Cave](../src/goron-rooms.js) | `h19_0`, `h19_3`, `h25_1`, `h47_0`, `h47_1` | Deeper shadows below bridges, warm mineral seams and split stone across the breakable cells. |
| [Fusion tunnels](../src/fusion-tunnels.js) | `h53_8`, `h39_8` | Blue quartz in the lake tunnel and foliage in the woods. The roller lanes retain their original widths. |
| [Fusion rewards](../src/fusion-rewards.js) | `h50_0`, `h50_15`–`h50_17`, `h50_22`, `h66_1` | Paving around the switches, warm treasure rooms and greener fountain rooms with rippling water. |
| [Underground sword schools](../src/dojo-rooms.js) | `dojo0`–`dojo6`, `dojo10`–`dojo13` | The colour of each approach landing matches the corresponding school's woven mat. Waterfall entrances retain both depths. |

The separate Trilby fountain (`h50_18`) uses the shared bomb cave renderer. The hollow trees, lake house and exterior dojo tree use other scenery and are outside this 43-room count.

The renderer shades adjacent floor corners from the existing wall and pit masks when the room loads. It uses the supplied LA stone, quartz, foliage and rock assets, including `ObjSplitCaveRock` for the Goron barriers. The existing lantern asset (`proof/src/temple_rom.py`) combines the LA lamp with brass from the EOW `MinisterLeft` model. These accents do not add collision or new interactions.

## Verification

- Room comparison (`proof/src/town-cave-design-test.cjs`) against the staged version 32 client passed for **43 rooms** and three more states of the Goron barriers. The results (`proof/src/town-cave-design-layouts.log`) cover both map layers, active terrain and collision arrays, exit records, actor positions and 95,296 quarter-tile height samples across 23,824 cells. This checks for changes relative to the shipped USA data. It does not independently re-extract the cartridge.
- Nine route tests (`proof/src/town-cave-design-suite.log`) passed, covering town interiors and underground, Librari's block pushes, the library ice and Flippers route, digging, the six Goron fusions, fusion prizes, both Minish tunnels and the sword schools. These include reloads, two-way returns and the Grimblade torch puzzle.
- Edge render comparison (`proof/src/town-cave-design-review.cjs`) captured the ten paired views above using the same saved positions and camera in each client. The visual review included the well perimeter, the full width of the Goron seal, the ice blocks and the submerged dojo entrance. The remaining rooms received automated comparisons.

To repeat the room or Edge comparison, extract the version 32 ZIP (`proof/release/The-Minish-Road-v32.zip`) into a separate folder. Set `PICORI_RELEASE` to the absolute path of the folder containing its `index.html`. Otherwise the scripts use the latest build in `release/staging`.
