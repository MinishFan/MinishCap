# Royal Crypt, mountain caves and the Elemental Sanctuary

Compare ten views with version 32 (`proof/src/crypt-sky-design-comparison.png`) · [USA room inventory](SkyMaps.md) · [Sanctuary art](SanctuaryArt.md)

## What to look for

| Route | Landmarks |
| --- | --- |
| [Royal Crypt](RoyalCrypt.md) | A narrow woven band follows the stone beside open pits. The red carpets and brass borders lead past the key blocks and up to the tomb. Existing fire bowls warm the stones beside them. The four puzzle torches keep their own lit and unlit states. The eagle sits over the tomb, above the raised platform. |
| [Veil Falls](VeilFalls.md) | The lantern still limits the view in dark rooms. Broken rock profiles, ivy and blue quartz distinguish the cave walls from the brown floor. The stone shelves above the digging cave have a darker finish than the soil Link can clear with the Mole Mitts. Shallow pools are turquoise, with darker blue in the deeper channel. |
| [Royal Valley](RoyalValley.md) and North Hyrule Field | The connecting caves, grave rooms and Great Fairy chamber have cooler walls and shadowed edges. The castle underpass has grey flagstones and brass faces on the walls. The ladder, switch and exits stay in place. |
| [Elemental Sanctuary](Sanctuary.md) | Bronze caps frame the courtyard. Twin gold strips run the length of the jade carpet. Four pools of colour mark the altar positions and echo the stained glass beyond the north door. The colours belong to the stonework. The floating Elements still appear only at their scripted points in the ceremony. |

## Walkthrough references

The paired sockets and distant switch changes in [Puissance-Zelda’s Temple du Masque](https://www.puissance-zelda.com/4-Links_Awakening/solution/118-Le_Temple_du_Masque) and [Zelda Dungeon’s Face Shrine](https://www.zeldadungeon.net/links-awakening-walkthrough/face-shrine/) informed the contrast between permanent ornament and active puzzle pieces. The four Sanctuary plinths share a gold frame. The clone panels retain the original pulsing and selected states.

The optional grave, cracked rock and pit crossings in [Puissance-Zelda’s Cordillère Tartare](https://www.puissance-zelda.com/4-Links_Awakening/solution/119-La_Montagne_Tartare) and the cave return in [Zelda Dungeon’s Eagle’s Tower approach](https://www.zeldadungeon.net/links-awakening-walkthrough/eagles-tower/) informed the exposed pit borders and distinct wall shapes. The Zelda Dungeon review here used indexed chapter excerpts. No walkthrough maps or images are used in play.

## Materials and scope

[Sky scenery](../src/sky-art.js) uses the supplied LA stone atlas, eagle, dungeon face lamps, cave rocks, quartz and ivy. Quartz and ivy sit on solid wall cells away from the hidden passages. The audience retains the EOW King rig, facial overlays and scripted fading described in [Sky art](SkyArt.md). [Sanctuary scenery](../src/sanctuary-art.js) shades the existing Armos Shrine floor vertices when loading each room. This keeps the original floor texture and stair geometry without adding a light per tile.

The 31 layouts comprise the digging cave (22/0), Great Fairy chamber (41/0), two North Hyrule Field caves (50/1 and 50/21), ten Veil Falls caves (51/0–9), two graves (52/0–1), two underground castle passages (67/0–1), nine Royal Crypt layouts (104/0–8) and the four Sanctuary scenes. Crypt rooms 3, 5 and 6 remain disconnected in the USA data. Their artwork was inspected through the room loader. No entrance was added.

## Verification

* The map comparison (`proof/src/crypt-sky-design-test.cjs`) checked the current game against an unpacked version 32 client. All 12,890 cells and 51,560 quarter-tile samples (`proof/src/crypt-sky-design-masks.log`) matched for the active layers, heights and movement checks. The room grids and available transfer and actor records also matched.
* All eight test suites (`proof/src/crypt-sky-design-checks.log`) passed. The routes include the six connected Crypt rooms from the open grave through Gustaf’s warp, keyboard and tap movement, both crossing directions, the moving platforms, locks and save recovery. Veil Falls checks cover both bomb walls, both three-Link pushes, optional chests and return trips. The castle checks include the ladder, switch and reverse route, and the Sanctuary checks include the gamepad cloning lesson.
* The sky route reader (`proof/src/sky-rom-test.cjs`) checked 41 rooms, 82 layers and 56,940 cells against the supplied USA cartridge. The Sanctuary reader (`proof/src/sanctuary-rom-test.cjs`) checked 11 rooms, 22 layers and 24,804 collision cells. These raw checks cover the enclosing map sets, including rooms beyond the 31 redesigned layouts. The existing 17 off-route Sanctuary exits remain omitted.
* The Edge comparison (`proof/src/crypt-sky-design-review.cjs`) holds Link’s state, camera, scale and elapsed time constant in each pair. The ten scenes use restored positions.

To repeat the map or Edge comparison, extract the version 32 ZIP (`proof/release/The-Minish-Road-v32.zip`) into a separate folder. Set `PICORI_RELEASE` to the absolute path of the folder containing its `index.html`. Otherwise the scripts use the latest build in `release/staging`.

*Version 32 on the left and the updated Royal Crypt, caves, underpass and Sanctuary on the right* (`proof/src/crypt-sky-design-comparison.png`)
