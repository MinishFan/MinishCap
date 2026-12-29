# Dungeons and caves

**[Version 33](Release.md#version-33--29-december-2026)** · Browse 72 views (`proof/src/dungeon-design-comparison.html`) · [Overworld design](WorldDesign.md) · Room comparison (`proof/src/dungeon-design-audit.log`) · USA cartridge check (`proof/src/dungeon-design-rom.log`)

Follow the warm lamps to a doorway, the change in stone colour to an upper path and the darker water to a swimming channel. Each region uses its own materials. In the volcanic caves the light comes from the lava. In the ice halls, blue quartz catches the light above pale walking surfaces. In the castle, the green fire picks out the edges of the stone around it.

## Before and after

Open the local comparison viewer (`proof/src/dungeon-design-comparison.html`) and select a room or press ← and →. The eight sheets below show version 32 on the left and the local scene on the right, with matching camera and player positions. The viewer stacks the pair on a narrow screen. All 72 rows were checked in Edge at widths of 1,234 and 492 CSS pixels.

*The Fairy Fountain in version 32 and the local game* (`proof/src/dungeon-design-preview.png`) · Comparison (`proof/src/dungeon-design-comparison.html#60`)

| Area | What to look for | Paired views |
| --- | --- | --- |
| [Deepwood Shrine and Fortress of Winds](ShrineFortDesign.md) | Carved caps, light at doors, warmer wood inside the barrel and distinct upper and lower paths | 10 views (`proof/src/shrine-fort-design.png`) |
| [Cave of Flames and Temple of Droplets](FireIceDesign.md) | Reflected lava that recedes with Gleerok’s pool, frosted marble, clear channels and brass lamp fittings | 10 views (`proof/src/fire-ice-design-comparison.png`) |
| [Palace of Winds](PalaceCastleDesign.md) | Pale walkways edged in gold against deeper blue clouds, lit stone around the Lantern stands | 7 views (`proof/src/palace-castle-design-palace.png`) |
| [Dark Hyrule Castle](PalaceCastleDesign.md) | Turquoise edges, royal carpet borders, green flames and stronger seals in the final arenas | 7 views (`proof/src/palace-castle-design-castle.png`) |
| [Royal Crypt, Veil Falls, underpasses and Elemental Sanctuary](CryptSkyDesign.md) | Woven borders at pits, quartz above caves, a tomb crest and coloured light around the four altar positions | 10 views (`proof/src/crypt-sky-design-comparison.png`) |
| [Trilby Passage, Mt. Crenel and Melari’s Mines](MountainCaveDesign.md) | Cracks visible against cooler stone, copper at the forge, lit shelves and graduated fountain pools | 8 views (`proof/src/mountain-cave-design-comparison.png`) |
| [Hyrule Town, Goron Cave, Kinstone caves and dojos](TownCaveDesign.md) | A continuous round well pool, cracked boulder barriers that clear with the workers and warmer tunnels | 10 views (`proof/src/town-cave-design-comparison.png`) |
| [Castor Wilds, Wind Ruins and small passages](#castor-wilds-and-small-passages) | A single inset under each Armos switch, lit doorposts, blue ice passages and clearer shallows | 10 views (`proof/src/passage-design.png`) |

## Castor Wilds and small passages

In the Wind Ruins, a single tiled square frames the mechanism inside an Armos. The surrounding floor is quiet enough to see the switch colour change. The Darknut chamber has a stone perimeter and a brighter floor seal. Pairs of lamps mark the five arches in the long entrance to the fortress. The north and south caves retain their individual exits and chest conditions.

The [ranch cave](../src/wild-art.js) has a sandy ochre floor and lamps over the north opening. In the [Woods ice passages](../src/woods-ice.js), cold rock above the channel separates the bank from the ice. Look for the shallows around the South Hyrule Field Heart Piece and the blue lights flanking the Castle Garden fountain. In hollow trees and narrow Minish passages, the floor darkens along the walls.

The [passage renderer](../src/wind-art.js) shades existing terrain vertices before [scenery batching](../src/terrain.js). The lighting uses the strongest contribution from nearby fixtures of each colour so overlapping pools stay legible in a narrow room. Small quartz seams sit on existing rock crowns in fully blocked cells. The ornaments do not register as actors, pickups or obstacles.

The textures and meshes come from the supplied Link’s Awakening library, including the Armos Shrine, Catfish’s Maw, Angler’s Tunnel and Turtle Rock. The existing lamp export (`proof/src/temple_rom.py`) combines the LA dungeon stand lamp with a brass loop adapted from the Echoes of Wisdom MinisterLeft frame. GBA backgrounds remain comparison material.

### Returning after a fall in battle

The Easy ×5 replay exposed a trap after visiting the northern cave in **chapter 61**. Death on the approach to the southern Eyegore revived the eastern guard and returned Link to the far side of it. Its eye can only be hit from the south. The west bank was no longer reachable from that side.

The [Castor route](../src/wild-route.js) now records each completed one-way landing for recovery. The northern whirlwind lands at (216, 472), the west drop at (216, 584) and the southern whirlwind at (728, 932). The crossing test (`proof/src/wind-crossings-test.cjs`) checks each point before and after reload. The replay (`proof/src/run-wild.js`) takes the southwest route from the bank after death. Both cave mouths, the enemies and the original movement masks stay in place.

The lethal-hit test (`proof/src/wind-landing-test.cjs`) tested all three landings before any manual save. At each one Link survived the retry, reloaded the resulting save, moved away by keyboard and returned by tap (`proof/src/wind-landing.log`).

## Walkthrough references

The review followed the Switch walkthrough subsections in Zelda Dungeon and the corresponding chapters at Puissance-Zelda. IGN was inaccessible during this review. The references guided colour, landmarks and the visibility of paths. Room dimensions, exits and puzzles come from the supplied USA game data.

| Sections reviewed | Design observation |
| --- | --- |
| [1.4 Tail Cave](https://www.zeldadungeon.net/links-awakening-walkthrough/tail-cave/), [2.3 Bottle Grotto](https://www.zeldadungeon.net/links-awakening-walkthrough/bottle-grotto/) and [La Grotte du Génie](https://www.puissance-zelda.com/4-Links_Awakening/solution/109-La_Grotte_du_Genie) | Warm light against darker walls makes a passage stand out. Puzzle flames need visibly distinct lit and unlit states. |
| [3.6 Key Cavern](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) and [La Cave aux Clés](https://www.puissance-zelda.com/4-Links_Awakening/solution/111-La_Cave_aux_Cles) | A cracked surface or shutter needs a clear silhouette, especially when returning with a key or bombs. |
| [4.3 Color Dungeon and 4.5 Angler’s Tunnel](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/) and [L’Abîme du Poisson](https://www.puissance-zelda.com/4-Links_Awakening/solution/114-LAbime_du_Poisson) | Neutral stone around coloured mechanisms keeps the puzzle readable. Pale paths contrast with blue channels. |
| [5.3 Catfish’s Maw](https://www.zeldadungeon.net/links-awakening-walkthrough/catfishs-maw/) and [La Baie de Martha](https://www.puissance-zelda.com/4-Links_Awakening/solution/115-La_Baie_de_Martha) | A repeated floor pattern and distinct stair edges help orient the player when surfacing or changing levels. |
| [6.2 South Face Shrine and 6.4 Face Shrine](https://www.zeldadungeon.net/links-awakening-walkthrough/face-shrine/) and [Le Temple du Masque](https://www.puissance-zelda.com/4-Links_Awakening/solution/118-Le_Temple_du_Masque) | Paired torches frame a seal. A bordered arena keeps the middle free for moving blocks and combat. |
| [7.2 Tal Tal Mountain Range and 7.3 Eagle’s Tower](https://www.zeldadungeon.net/links-awakening-walkthrough/eagles-tower/), [La Montagne Tartare](https://www.puissance-zelda.com/4-Links_Awakening/solution/119-La_Montagne_Tartare) and [La Tour du Vautour](https://www.puissance-zelda.com/4-Links_Awakening/solution/120-La_Tour_du_Vautour) | Lit landings and raised rims make it easier to follow a path at two different heights. |
| [8.2 Turtle Rock](https://www.zeldadungeon.net/links-awakening-walkthrough/turtle-rock/), [Le Roc de la Tortue](https://www.puissance-zelda.com/4-Links_Awakening/solution/122-Le_Roc_de_la_Tortue) and [9.2 Wind Fish’s Egg](https://www.zeldadungeon.net/links-awakening-walkthrough/the-awakening/) | A warm rim marks the edge of a hot surface. In darkness, a small pool of light can identify the next landmark without revealing the entire room. |

## How the maps were checked

* The USA cartridge reader (`proof/src/dungeon-design-rom-test.cjs`) verified the local image against the supplied checksum. It checked the loaded map data directly, including **786 layers and 308,606 cells across the 399 changed scenes**. The log (`proof/src/dungeon-design-rom.log`) records the existing zero-fill assumption for one unused upper tile in `h19_3`, Gyorg’s empty lower layer and five unchanged beanstalk backgrounds with no cartridge collision array.
* The first comparison counted 400 scenes because Simon’s Simulation chose different enemies in the two runs. With the same wave in both, its appearance matched version 32. The packaged check (`proof/src/dungeon-design-v33.log`) compared all 539 snapshots to the working build, including the fixed test wave. The game still chooses encounters at random.
* The runtime comparison (`proof/src/dungeon-design-audit.cjs`) loaded one matching state per room in version 32 and the working game. It used the archived route and a clear save for rooms off that route. All **539 rooms, 251,734 tiles and 1,006,936 quarter-tile height samples** matched for source layers, stored exits, active terrain types, movement masks and walking heights. This measures a representative state per room. The regional pages cover additional layers, gates, floods and reloads.
* The character scan (`proof/src/placement-dungeon.log`) checked 1,049 posed actors in 964 room states. It found no central intersections or overlapping pairs. The passage checks (`proof/src/passage-design-final.log`) cover the shrine stairs, Wind Ruins, Castor Wilds, ranch, ice passages and side routes.
* The unused Deepwood room `d19` was checked in the ROM reader only. The scripted Ezlo memory backdrop is outside the movement audit. The empty castle layout `h136_27` retains its backdrop. No connections were added to unused rooms or to [disconnected Royal Crypt layouts](CryptSkyDesign.md). Physical mobile frame rates were not measured.

## Route through the ending

The version 33 ZIP replay (`proof/src/verified-v33.log`) ran from the opening through the ending in a single automated run. Its final record (`proof/src/guide-v33.log`) matched the development replay below. All 22 changed scripts (`proof/src/live-v33.log`) on the live Site matched the ZIP.

The verified Easy ×5 run (`proof/src/verified-design.log`) started in the bedroom, followed 161 chapters through 370 distinct rooms and returned to bed after the credits. The automated route continued each of its 14 legs from the preceding leg’s own save. During debugging the Castor leg restarted after the Fire Element and the Temple leg restarted from its entrance. Both used the same route’s earned saves, without selecting a chapter. The Temple input script (`proof/src/run-water.js`) now waits out a Winder’s knockback before tapping the west exit again. The fire, damage and shutter behaviour stayed the same.

The route comparison (`proof/src/guide-design.log`) recorded 29 deaths, 581,638 simulation ticks and 399,716 Easy guidance samples with a target in bounds. All 1,250 dialogue IDs from version 32 appeared in order. A supply stop at Stockwell’s shop added five pages. The 16 additional checks (`proof/src/dungeon-design-routes.log`) cover retries and passage travel, including returns after loading. The full replay covers the story route. The room audit and regional tests cover additional areas.

## Small passages in the game camera

The capture script (`proof/src/passage-design-review.cjs`) uses matching restored scenes in Edge. Extract the version 32 ZIP (`proof/release/The-Minish-Road-v32.zip`) into `release/reference-v32` or set `PICORI_RELEASE` to its extracted folder. Set `PICORI_CANDIDATE` to the absolute path of the new build to review a packaged game. The other seven sheets are linked in the table above.

*Deepwood approach, ranch cave, Castor Wilds, Wind Ruins, fortress entrance, ice passage, fountain and Heart Piece cave in version 32 and the local game* (`proof/src/passage-design.png`)
