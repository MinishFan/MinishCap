# Minish houses and the rooms off Melari’s Mines

Compare 21 views (`proof/src/minish-home-design.png`) · [Minish Village](Village.md) · [Melari’s Mines](Ascent.md) · [Librari](Librari.md)

## What to look for

| Route | Landmarks |
| --- | --- |
| Gentari’s house, west passage and Festari’s abbey | Two brass lamps frame Gentari’s open ledger. Warm floor light follows the passage to the west. In the abbey the tall crystals cast blue light toward the centre. |
| Red, Green and Blue houses, side house | The round rugs use the colour of the house with a double gold border. Look for the sweet basket, fruit and open book on the three tables. The side house has a small plant and lamp over the cabinet. |
| Shoe, Pot and Barrel houses | Lower flowers reveal the Shoe House table and doorway. A cool flame and gold edging frame the blue path in the Pot House. In the barrel, lamps sit on the side posts, clear of the pushable crates and garden beds. |
| Belari’s lab and four fusion houses | Belari has a bottle on his cabinet. An acorn in Western Wood, an apple in South Hyrule Field, a bottle in Trilby Highlands and flowers in Eastern Hills distinguish the four very similar houses. These are ornaments on the furniture. |
| Town and lake houses, Librari’s house | Lamps and leaves frame the northern furniture. In Librari’s room books rest on the rim, keeping the central stool and the entire approach from the door clear. |
| Melari’s Mines | The workshop, dining room and seven-bed dormitory each have their own furniture. The earlier repeated bed and drawer obscured the north doorway in two of these rooms. The east dining table rests in the blocked recess. |

## Walkthrough review

In [Zelda Dungeon’s Animal Village and the Yarna Desert, section 4.2](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/), the player identifies the southeast house by the cook and the food exchange. In the Minish Village, different objects on the table help identify a room before speaking to anyone. The review used the indexed subsection.

[Puissance-Zelda’s opening village route](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) mentions the library and the beach house as distinct stops. [The visit to the ghost’s former home](https://www.puissance-zelda.com/4-Links_Awakening/solution/115-La_Baie_de_Martha) connects a particular roof with a familiar interior. Here the three coloured houses carry their exterior colours inside, while the little fusion houses retain the materials and local colours of their own region.

## Construction

The [village renderer](../src/village-scenery.js) uses the supplied Kanalet Castle weave (`proof/src/ground.py`), house and shop furniture (`proof/src/interiors.py`) and town props (`proof/src/town_art.py`). The existing lantern export (`proof/src/temple_rom.py`) combines the Link’s Awakening dungeon lamp with a brass loop adapted from the Echoes of Wisdom MinisterLeft frame. Floor light is baked into the existing vertex colours when a room loads. The [mine renderer](../src/ascent-art.js) leaves stone out of the furniture recesses. It uses the original collision cells for movement.

The three supplied USA backgrounds were consulted for the workshop (`proof/src/minish-home-design-mine16.png`), dining room (`proof/src/minish-home-design-mine17.png`) and dormitory (`proof/src/minish-home-design-mine18.png`). They are reference images only. The beds, tools, food and tables use the supplied 3D meshes.

## Checks

The room test (`proof/src/minish-home-design-test.cjs`) restores the same room and inventory on each client and compares the loaded layers, exits, active movement codes, terrain types, four walking heights per tile and the positions of actors registered in the room. All 21 rooms matched version 33 (`proof/src/minish-home-design-test.log`) across 3,844 cells, 15,376 height samples and 23 actor records, including the five movable crates. These are selected states, including a late visit with Librari present. The gold border in the Pot House is decoration, so the path retains its original walking height.

The five route and cartridge checks (`proof/src/minish-home-design-route.log`) passed. Coverage includes 89 walked crossings, 44 serialized restores, the four Minish fusion houses, Librari’s heart and 11 mountain NPC placements.

The Edge capture script (`proof/src/minish-home-design-review.cjs`) uses matching actors, poses and cameras with version 33 on the left. To repeat the comparison after a later release, set `PICORI_RELEASE` to an extracted version 33 folder containing `index.html`.

*The 21 Minish rooms in version 33 and the updated game* (`proof/src/minish-home-design.png`)
