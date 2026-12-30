# Postgame DLC events

[Wiki](README.md) · [Hyrule Town interiors](TownInteriors.md) · [Controls and saves](Controls.md)

After defeating Vaati, choose **Continue exploring** and open **Inventory → Chapters**. The DLC list shows each event’s status above the chapter list. These optional stories are included in the game and use their own save flags. The story still has 161 chapters and the Kinstone Bag still counts 100 fusions.

Contributors can explore [future postgame DLC ideas](TODO.md#future-postgame-dlc-events) based on unused rooms, early demos and open questions in the story.

## DLC 01 · A Home for the Last Oracle

1. Fill [Gorman’s east and west rentals](TownInteriors.md#finding-a-way-in) with any two of Din, Nayru and Farore. You can finish those leases before or after defeating Vaati.
2. At normal size, find **Gorman** by the cats on the path south of Hyrule Town’s library. The Chapters page identifies the Oracle still waiting at the Happy Hearth Inn.
3. Choose **Build it**. Gorman builds the blue-roofed cottage in the garden and the last Oracle greets you on the steps. **Not now** leaves the offer open. Construction costs no Rupees or Kinstones and requires no further visit to the inn.
4. Enter the house and speak to the new tenant. After her introduction, talk again with an empty bottle to ask for her charm. The door mat matches the tenant’s colour. On later visits, enter the garden from the east.

| First two tenants in either order | Garden tenant | Charm |
| --- | --- | --- |
| Din and Nayru | Farore | Attack and defence |
| Din and Farore | Nayru | Defence |
| Nayru and Farore | Din | Attack |

### Origin and save behaviour

[TourianTourist’s 2009 article](https://touriantourist.blogspot.com/2009/10/third-oracle-house-in-minish-cap.html) describes an imagined third house on the cat lot. The author made the screenshot in Photoshop. The third lease, invitation and welcome are additions to this fan project. The first two rentals follow the original quest.

The [rental script](../src/town-rent.js) checks the active save’s `dungeon.dark.gameClear` and both distinct tenants. Accepting sets `dungeon.dlc.oracleHouse`. The two existing leases determine the remaining tenant. Older completed saves can accept the offer directly once both leases are filled.

The new street door at (352,320) leads to the previously unused furnished room `h34_11`. It returns Link to (352,336). The cottage uses the west rental’s foundation layout, opens the east gate and moves one cat to the west flower bed. The original room and street records stay intact. The resident keeps her existing conversation, charm and fusion identity.

### Verification

Local tests use completed saves and controlled variations of the two leases. They cover all six orders, declining and accepting, walking, tapping, Interact, both directions through the gate, repeated visits, 31 save restores, chapter 161 replay and returning home. The checks preserved 20 hearts, 44 Pieces of Heart, 100 fusions and 136 figurines. Separate tests exercised all four bottle slots, a full inventory and duplicate charm prevention.

Minish Link could reach all eight pixels of the south passage from the north gate before and after construction. In the new house, Nayru, Farore and Din kept their fusion partner IDs 66, 67 and 68. The Chapters page showed the event above the chapter list at 390 × 844 and 1080 × 675.

The checks are in `proof/src/dlc-oracle-test.cjs`, `proof/src/dlc-oracle-save-check.cjs`, `proof/src/oracle-lot-facades.cjs` and `proof/src/oracle-dlc-browser.cjs`. Local comparisons show the garden, the inn, the cottage and the Chapters page at desktop and phone widths.
