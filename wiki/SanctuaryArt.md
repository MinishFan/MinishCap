# Hyrule Castle and the Elemental Sanctuary in 3D

[Walkthrough](Sanctuary.md) · [Room data and route checks](SanctuaryMaps.md) · [Renderer](../src/sanctuary-art.js) · Asset exporter (`proof/src/sanctuary_art.py`)

## What the three-dimensional scene uses

The post-Gleerok area IDs have their own actor lists and saved state. North Hyrule Field, the garden, the throne room and the guest room reuse the corresponding early-game scenery. Their terrain comes from the later room records. The other interiors use both USA layers to position paving, walls, stepped floors and ramps. The art module reads those layers and leaves traversal and event triggers to [the scene scripts](../src/sanctuary.js).

The LA export uses Kanalet Castle masonry, carpet, a banner from Field 06J and the suit of armour in Kanalet Castle 01A. One statue was isolated from the matching pair and reduced to 1,987 triangles. The shrine’s stairs, paving, circular seal and wall textures come from Armos Shrine 01A. The island’s square sword socket uses the horse pedestal mesh, the element plinths use the round pedestal mesh and the inscription uses the upright LA grave slab. The guards in the hall are stone figures. The living characters keep their own EOW rigs.

The ritual, tablet and twin-Link puzzle share one floor profile. The main ramp rises from 0 to 0.92 world units between rows 28 and 26. The sword mount ends at 1.47 and the plinth tops at 1.90. The two upper cloning panels occupy columns 13 and 15 on row 11. The four lower panels occupy columns 11, 12, 16 and 17 on row 32. The six tile positions come from type 789 on the relevant layer. Panels pulse cyan when available. Selecting a panel lights its centre gold.

| Scene feature | Visual state |
| --- | --- |
| North Hyrule Field | The lever at (56, 456) extends the three middle sections of the western bridge over columns 10–12. Restoring a completed bridge shows all three sections. |
| Castle courtyard | The entrance glows while closed. The gate retracts when its script sets the open flag. |
| Sword pedestal | The item script animates Link’s White Sword and both elements independently of the stone mount. |
| Inscription | The tablet rises at (232, 144). A restored tablet starts in its raised position. |
| South exit | The switches at (200, 552) and (264, 552) depress separately. Pressing both moves the central gate south over 12 ticks. |

These are 3D adaptations of the supplied art. The masonry, stained-glass decorations, statues and lighting differ from the 2D illustrations. The later stained-glass chamber has a floor and walls for inspection and remains inaccessible during the two-element chapter.

## Visual comparisons

The comparison tool displays the static USA terrain on the left. Only the right side renders actors, item effects and changed room state. This is why the extended bridge, second Link, tablet and floating items only appear on the right. The game never draws those reference images as terrain.

*White Sword ritual, approach stairs, tablet, cloning panels and both Links* (`proof/src/sanctuary-ritual.png`)

*Entrance, cellar, courtyard and crystal gallery* (`proof/src/sanctuary-castle.png`)

*Western bridge, castle garden, west gallery and the throne room* (`proof/src/sanctuary-return.png`)

## Reproduce the checks

Run `node src/sanctuary-art-test.cjs` to restore all eleven scenes, sample every floor cell, check the bridge progression and panel lights, and verify the 12-tick door movement without changing collision bytes. It also checks the triangle and material limits of the eight exported props. The gameplay and ROM tests are listed on the [route page](SanctuaryMaps.md).

Use the local comparison pages for the ritual (`proof/src/test.html?sanctuaryArt&sheet=0#road`), the castle route (`proof/src/test.html?sanctuaryArt&sheet=1#road`) and the return to Hyrule (`proof/src/test.html?sanctuaryArt&sheet=2#road`). The first sheet samples the item sequence after 420 ticks. Its final row charges the sword on the left pair of panels and walks right until a second Link appears.
