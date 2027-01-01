# Hearts, Rupees and Mysterious Shells

[Wiki](README.md) · [Cave of Flames](CaveOfFlames.md) · Before and after (`proof/src/flame-rewards.png`) · Local comparison (`proof/src/test.html?rewards=1&pair=1#road`)

Defeat an enemy, break a small jar or cut foliage to roll for a pickup. Walk over the item or pull it in with the Gust Jar on the same level. A loose Mysterious Shell adds one shell and first becomes available after the Earth Element. Fixed treasures have their own rules.

## Gust Jar pickups

Hold **F**, **LT** or the equipped **X** button and [aim the jar](Mushrooms.md#walking-with-the-jar) at the items. You can draw several in at once from up to **nine tiles** away on the same floor. Keep the stream on them until they reach Link. A solid wall or an enemy stuck in the nozzle blocks suction.

Aim directly at **leaves, grass or leafy bushes** and keep holding. The closest plants lift first. The jar automatically draws in their drops, even as you turn toward the next plant. Each plant uses its usual drop table once, so some leave nothing behind. Clearing swamp grass leaves the mud in place. Trunks, fence posts and signs stay intact.

If you release early, a loose drop stops moving toward Link. Aim at it again or walk over it. A room treasure, such as a Kinstone dug up in Melari’s Mines, returns to its original spot if you turn away or release before it reaches you.

## Boomerang pickups

Throw either [Boomerang](Controls.md#walking-while-using-items) through loose items on the same floor. It can carry several at once. Move sideways after throwing to sweep a different path on the way back. Link receives the items when he catches the Boomerang.

The blades cut leaves, bushes and grass in both directions. Each plant gets its usual drop roll once. The Boomerang can catch that drop immediately, even on the return trip. Swamp mud stays in place. Fairies, Pieces of Heart, Heart Containers and keys still require their usual interactions.

## Rewards for both tools

| Pickup | What Link receives |
|---|---|
| Recovery heart | One heart, up to maximum health |
| Bombs or arrows | Five per bundle, up to the bag or quiver limit |
| Mysterious Shell | One shell, up to 999 |
| Rupee | Its usual value, up to the wallet limit |
| Kinstone piece | The original half, including its shape and color |

Dig up buried halves first. In Cloud Tops, defeat the guards and wait for the cloud pile to clear before aiming at the golden half. In the Royal Crypt, the bomb pack must fall from its carrier and land first.

## Healing

| Pickup or action | Health restored |
| --- | --- |
| Ordinary heart from a drop or a jar | One heart. A pickup at 1¼ hearts leaves Link at 2¼, up to his maximum. |
| Fairy or Great Fairy | All hearts. |
| Piece of Heart (Quarter Heart) | All hearts. Every fourth piece adds one heart to the maximum first. |
| Boss Heart Container | All hearts after adding one to the maximum. |
| Red Potion or a paid stay at the inn | Up to five hearts. |

Compare the health meter before and after each pickup (`proof/src/healing-comparison.png`) · Healing checks (`proof/src/healing-local.log`)

## What can drop?

The USA game selects a table by enemy, or by area and object. These examples assume Link has the Earth Element, more than one heart remaining, more than 10 Rupees, some bombs and no arrows. They exclude Picolyte and completion bonuses. The one-heart rows change only health. Each percentage is the weight divided by **all** weights, including other items and empty rolls.

| Source | Heart | Any Rupee | One shell |
|---|---:|---:|---:|
| Ordinary Octorok or Keese | 5/108 (4.63%) | 25/108 (23.15%) | 0% |
| Same enemy at one heart | 10/113 (8.85%) | 25/113 (22.12%) | 0% |
| Red Chuchu | 100/400 (25%) | 0% | 0% |
| Random Cave of Flames jar | 0% | 370/1303 (28.40%) | 10/1303 (0.77%) |
| Same jar at one heart | 5/1308 (0.38%) | 370/1308 (28.29%) | 10/1308 (0.76%) |
| Minish Woods bush | 84/1012 (8.30%) | 78/1012 (7.71%) | 15/1012 (1.48%) |
| Trilby Highlands bush | 17/1013 (1.68%) | 31/1013 (3.06%) | 33/1013 (3.26%) |

For example, the Cave of Flames jar has 315 green and 55 blue Rupee outcomes. Its other weights are 920 empty, 3 arrows and 10 shells. At one heart, add 5 heart outcomes. The comparison image uses three controlled rolls at one heart to show the pickups together.

## How the roll works

* Enemy death effects (`proof/assets/GBA-assets/tmc-master/src/object/deathFx.c`) select the base enemy table. Individual handlers can change or suppress a drop. The Rupee Like (`proof/assets/GBA-assets/tmc-master/src/enemy/rupeeLike.c`) uses its own reward based on whether it stole from Link.
* Break and cut effects (`proof/assets/GBA-assets/tmc-master/src/object/specialFx.c`) select grass (16), bushes (17) or a random jar (19). These add an object adjustment to the area table. A cave with no location of its own inherits the approach area. The game saves that area and uses the usual approach for older saves. Room `cc13` has its own override.
* CreateRandomItemDrop (`proof/assets/GBA-assets/tmc-master/src/itemUtils.c`) adds 5 to the heart weight at 8 GBA health units or less, 3 to bombs when empty, 3 to arrows when empty and 1 to blue Rupees at 10 Rupees or less. A full heart is eight units (`proof/assets/GBA-assets/tmc-master/src/object/linkHoldingItem.c`). Apply the remaining modifiers, clamp negative weights to zero and sum all 16 slots.
* Bits 24–27 of one random value pick the first slot. Its remainder modulo the total weight picks a ticket. Walk through the slots cyclically until their cumulative weight exceeds that ticket. The browser uses its own random sequence.
* `CreateItemDrop` checks equipment after selection. Shells need the Earth Element, bombs need the Bomb Bag and Kinstones need the Kinstone Bag. Unavailable outcomes end the roll. Arrows require the [Bow](WindCombat.md). A pickup supplies five arrows up to the quiver limit. Beetle outcomes retain their weight and give no pickup. Fixed fairy jars keep their healing effect.

The 132 small jars (`proof/assets/GBA-assets/tmc-master/src/object/pot.c`) in the playable rooms include **92 random jars** (40 in Deepwood Shrine, 26 on Mt. Crenel and 26 in the Cave of Flames). The remaining 40 have fixed contents of 32 hearts, five bomb bundles, two fairies and one red Rupee. A broken jar pays out once. Jars lost in pits, water or lava give no random pickup.

[Loose items](../src/drops.js) use the local LA assets. Following the ground item timing (`proof/assets/GBA-assets/tmc-master/src/object/itemOnGround.c`), ordinary drops become collectible after 12 frames. Items blink for the last 90 of 600 collectible frames. Inventory pauses the timer. A carried item stops blinking and cannot expire or be picked up twice. Collection saves the reward. Leaving a room clears uncollected temporary items.

## Verification

The local foliage checks in `proof/src/` start with intact plants. `gust-leaves.cjs` checked all six reward types at ×1 and ×5. `gust-grass-lanes.cjs` checked the nine-tile limit, walls, cave grass and both levels of a Castor Wilds crossing. `gust-grass-controls.cjs` and `gust-grass-turn.cjs` covered turning during suction, releasing early, a blocked nozzle, simultaneous controls and a Boomerang in flight. The paired Chrome views in `gust-foliage-visual.png` use controlled heart drops in South Hyrule Field.

In `gust-foliage-replay.cjs`, a sweep cleared 25 plants in South Hyrule Field. Replay ×5 matched all 310 recorded steps, including the plant count, leaf motion, loose drops and collected rewards.

`gust-haul-test.cjs` checked movement, aim, inventory limits, blocked suction and collecting alongside a Boomerang. `gust-fixed-pickups.cjs` checked the original room rewards, interrupted pulls and reloads. `gust-fixed-lanes.cjs` and `gust-coin-dungeons.cjs` covered range, walls, buried treasure and separate floors. In the matched Chrome views (`proof/src/gust-pickups-visual.png`), holding the jar in the Cave of Flames raised the wallet from 10 to 14. The Rupee outside the stream and the enemy’s bait stayed in place.

Local checks at ×1 and ×5 used both Boomerangs. `boomerang-haul-test.cjs` covered mixed catches, inventory limits, a moving player, the Temple jar half and reloading during a throw. `boomerang-placed-test.cjs` checked the mine, Cloud Tops and Royal Crypt, including repeat visits. `boomerang-foliage.cjs --gather` checked grass, bushes, swamp flowers, cave plants and drops on both legs of a throw. The scripts and matched Chrome views are in `proof/src/`.

Run from the local `proof/` directory.

```powershell
node src/drop-rom.cjs --check
node src/drops-test.cjs
```

The extractor (`proof/src/drop-rom.cjs`) checks the supplied USA cartridge against `tmc.sha1` and compares its drop tables (`proof/assets/GBA-assets/tmc-master/src/droptables.c`), enemy selectors, item IDs, area mappings and cut effects with the local source. It covers 167 rooms, including 82 that inherit their area. The new fallback locations for older saves are Castor Wilds and Wind Ruins. Running without `--check` regenerates [the browser data](../src/drop-data.js).

On the [Pegasus Boots route](Boots.md), the USA area tables are 11 for Lon Lon Ranch, 14 for Lake Hylia, 7 for Western Wood and 3 for Castor Wilds. For a chapter start or older save without the previous location, the shoe shop and bench inherit Hyrule Town, the house, stable and cave inherit the ranch, and Syrup’s hut inherits Minish Woods.

The pickup test (`proof/src/drops-test.cjs`) counts every ticket for representative tables. It also checks low supplies, shell eligibility, enemy overrides, fixed jars, Cane breaks, full healing, Gust Jar collection, inventory pause, expiry and reload without a duplicate reward.
