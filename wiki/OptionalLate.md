# Optional rewards from Royal Valley to Dark Hyrule Castle

[Royal Valley](RoyalValley.md) · [Royal Crypt](RoyalCrypt.md) · [Veil Falls](VeilFalls.md) · [Cloud Tops](CloudTops.md) · [Palace of Winds](PalaceOfWinds.md) · [Dark Hyrule Castle](DarkHyruleCastle.md)

[Postgame route through the Woods, castle grounds, Royal Valley and Veil Falls](WoodsAndVeilTour.md)

The optional route test (`proof/src/sky-optional-test.cjs`) checks 28 fixed chests the main story run left unopened. Locations below are local USA map pixels. A room code such as `h112_41` means area 112, room 41.

| Area | Chest locations and rewards |
| --- | --- |
| Royal Valley | Gina’s grave in `h52_1` has 100 Mysterious Shells at (120,40). Dampé’s fusion opens the entrance. |
| Veil Falls | The field chest at (200,360) holds 100 shells. The three cave chests in `h51_0`, `h51_2` and `h51_5` hold 100 Rupees, 50 shells and 50 shells. Clear the jars south of the last chest with the sword. |
| Veil Falls digging cave | The west tunnel leads to 50 shells at (440,72). The east tunnel leads to 50 shells and 50 Rupees at (264,520) and (280,520). |
| Cloud Tops | Four 50-shell chests are at (88,40), (152,40), (120,824) and (536,680) in `h8_1`. Dig toward the first two from y = 88 and toward the third from (120,872). |
| Wind Tribe Tower | Its four floors have two, one, three and two Kinstone chests. Together they contain one of each piece numbered 110–117. |
| Palace of Winds | Rooms 4, 15, 16, 41 and 45 contain Kinstone pieces 110, 113, 114, 111 and 112. Room 21 has 200 Rupees at (472,56). Approach room 16’s chest from the east to avoid the movable stone. |
| Dark Hyrule Castle | The Compass is at (80,40) in room 32. The Dungeon Map is on the raised floor at (408,152) in room 55. |

## Side routes

* **Royal Valley.** From the first maze sign, go west three times and north three times to reveal the separate 200-shell chest. Take the north exit to continue to the graveyard.
* **Veil Falls.** After fusion 31, face north at (232,648) and use the Mole Mitts. Dig north to the Piece of Heart at (224,292), then keep going to y = 88 and turn east. From (424,616), use the other entrance, head north and dig west along y = 504. Use the Boomerang to stun the [electric Blue Chuchu](VeilFalls.md).
* **Water and buried Rupees.** Room `h51_8` holds nine surface pickups and six dive pickups worth 80 Rupees in total. Two Big Green Rupees worth 50 each are buried outdoors at (328,184) and (312,776). Lift and throw the rock south of the first, then dig north. Approach the second from the north and dig south.
* **Cloud Tops.** Seven additional pieces are buried at (56,40), (968,56), (392,648), (968,696), (40,904), (744,904) and (936,888). These go in the ordinary Kinstone bag, separate from the five pinwheel fusions.
* **Palace of Winds.** Fall from room 31 to 41 and approach the north end of the landing. Defeat both Wizzrobes to reveal the chest at (120,56). Room 18’s bridge crosses on the upper floor at x = 344. In room 39, a charged spin from (96,56) hits both shortcut crystals.
* **Dark Hyrule Castle.** In room 7, step on (88,120) before taking the exit at (136,192) to the northwest battlements. The return goes to (136,168). The downstairs routes 25 ↔ 43 and 29 ↔ 44 use the west staircase for the return. The south passage from 56 to 58 is on the west side, around x = 64.

## Verification scope

Run `node src/sky-optional-test.cjs`. The test reads reward records from the supplied USA cartridge. It uses room fixtures with equipment, aims Link directly and sends movement targets, keys and interaction inputs. The digging tunnels, bank excavations, submerged pickups, Wizzrobe fall and fight, shortcut spin and four Castle return trips use gameplay controls. Other chests start on a valid nearby approach. Every fixed chest is opened with **E**, checked for its item and message, saved, decoded and reloaded. The test checks the open chest still blocks walking and cannot pay out again.

The separate `sky-valley-test.cjs` covers the secret maze chest, both graves and the Great Fairy. `sky-crypt-test.cjs` follows all six connected Crypt rooms, including the return warp. `sky-veil-test.cjs` covers the two bomb passages, block puzzle and waterfall route with fusion 19 pre-set. `sky-cloud-test.cjs` checks the five fusions, Gregal and the Light Arrows. The three regional ROM checks are `sky-rom-test.cjs`, `palace-rom-test.cjs` and `dark-rom-test.cjs`.

These are focused simulations. They do not prove an uninterrupted collection run, every possible order of fusions or the appearance of each scene in a browser. The unused Royal Crypt layouts 3, 5 and 6 have no connection to the playable Crypt. The chest in layout 5 is excluded. Dark Castle room 27 has no incoming route or chart entry. No extra door was added to these maps.
