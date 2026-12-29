# Cave of Flames and Temple of Droplets

Ten paired views (`proof/src/fire-ice-design-comparison.png`) · Terrain comparison (`proof/src/fire-ice-design-validation.log`) · ROM and route checks (`proof/src/fire-ice-design-checks.log`)

## What to look for

* **Cave of Flames.** Dark volcanic stone around each chamber frames the upper ochre paths, lower terracotta floor and minecart rails. Brass lamps mark the shoulders of north-facing passages. The wall braces still leave the ledge arrows visible. Orange light reaches the stone beside lava, with less light on the upper deck. In Gleerok’s room the reflection grows with the flood and disappears when the basin drains.
* **Temple of Droplets.** Pale, polished marble identifies higher walkways. Cool blue walls have a frosted rim and a taller central quartz crystal. Glazed blue ice, turquoise shallows and darker blue swimming channels have distinct surfaces. Golden handles frame the flames on the entrance and temple braziers. The player’s lantern and the dark-room reveal still use the existing light and camera rules.

## Walkthrough references

The lava river, elevated chest and return crossings in [Puissance-Zelda’s Turtle Rock chapter](https://www.puissance-zelda.com/4-Links_Awakening/solution/122-Le_Roc_de_la_Tortue) suggested using the molten edge and deck height as landmarks. The submerged key and chest beyond the water in [L’Abîme du Poisson](https://www.puissance-zelda.com/4-Links_Awakening/solution/114-LAbime_du_Poisson) and the swimming routes in [Zelda Dungeon’s Angler’s Tunnel](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/) suggested stronger separation of stone, ice and water.

## Assets and implementation

[Cave materials](../src/flame-art.js) use the supplied LA Turtle Rock surfaces and collapse tiles (`proof/src/flame_stone.py`). The light at a static lava edge comes from the adjacent molten cells on the existing rock vertices. The boss floor reads the animated pool’s scale and visibility. Neither technique adds lights to individual tiles.

[Temple surfaces](../src/temple-art.js) and the [entrance](../src/droplets-entry.js) share the supplied Angler’s Tunnel marble, LA ice block and blue quartz. Edge shading samples the four surrounding collision codes on the layer being drawn. Both dungeons reuse the Flame Lantern export (`proof/src/temple_rom.py`) with the LA stand lamp and a brass handle adapted from the EOW `MinisterLeft` frame. The decorative lamps have no pickups or triggers.

## Verification

The layout check (`proof/src/fire-ice-design-test.cjs`) loads version 32 and the working game in separate contexts. It checks both cartridge grids, active terrain types and collision codes, quarter-tile walking heights and terrain triangle coordinates and winding. Material batches may group faces differently. Temple rooms 13, 36 and 37 are loaded on both player layers, so the state totals include three extra visits.

| Area | Rooms | States | Quarter-tile heights | Terrain triangles |
| --- | ---: | ---: | ---: | ---: |
| Cave of Flames and Gleerok | 19 | 19 | 39,792 | 31,872 |
| Temple of Droplets and Big Octorok | 41 | 44 | 63,204 | 32,382 |

The Cave ROM test (`proof/src/flame-rom-test.cjs`) checked 38 layers, 275 actors, 21 platforms, 58 rail steps and three carts. The Temple ROM test (`proof/src/temple-rom-test.cjs`) checked 82 layers, 437 entities, 29 transfers and 70 seams. All eight checks (`proof/src/fire-ice-design-checks.log`) passed. Coverage includes the 565 fence positions, B1 ambush guidance at ×5, Gleerok’s flood, lake entry and reload, Lantern controls, bridge levels, both paired lever sequences and the lily route over the waterfall.

The Edge comparison (`proof/src/fire-ice-design-review.cjs`) uses five fixed cameras per dungeon with the same restored progress and elapsed ticks on both sides. The left column shows version 32. These checks cover restored locations and selected routes. Device performance was not measured.

To repeat the layout or Edge comparison, extract the version 32 ZIP (`proof/release/The-Minish-Road-v32.zip`) into a separate folder. Set `PICORI_RELEASE` to the absolute path of the folder containing its `index.html`. Otherwise the scripts use the latest build in `release/staging`.

*Cave of Flames and Temple of Droplets before and after the art changes* (`proof/src/fire-ice-design-comparison.png`)
