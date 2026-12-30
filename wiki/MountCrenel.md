# From Gentari’s passage to Mt. Crenel

[Play locally](../src/index.html) · [Return from Deepwood Shrine](Village.md#return-to-minish-village) · [Town conversations](Town.md) · [Map data](Maps.md#road-to-mt-crenel) · [Inventory and controls](Development.md#controls)

Open **Inventory → Chapters → Gentari’s passage** after reporting the Earth Element. If your save is already on the west side of Minish Village, walk left to the edge of the village. The previous checkpoint works with the new route.

[Outdoor border guide](Maps.md#outdoor-borders) · Highlands comparison (`proof/src/rounded-trilby.png`) · Mountain comparison (`proof/src/crenel-terraces.png`) · [Cave openings](Entrances.md) · [Mountain terrain](CrenelScenery.md) · [Terrain checks](Progress.md#outdoor-border-checks)

## Belari and the Bomb Bag

1. Walk west from Gentari’s room into the passage and leave by the side door. Go west again to enter Minish Woods at Minish size. Follow the hollow log to the mushroom house. Talk to Belari for the **Bomb Bag** and ten bombs.
2. Exit south and stand just above the stump. Press **R** or **Resize** to grow. Head west to three cracked stones. Face them and use **Shift+B** to set a bomb. Move away before it explodes. On touchscreens, take out a bomb and throw it toward the stones with **Bomb** or **Throw**.
3. Cross the southwest bridge. Travel north through the Eastern Hills, climb the western ladder, then turn west into South Hyrule Field. Cut the bushes across the path with **Space** and enter Hyrule Town from the south. The stone markers in the woods and field have separate Wind Crest interactions.

**B** lights and lifts a bomb. Press **B**, **E** or **Space** again to throw. Up to three may be lit. Picking one up leaves its fuse running. The last 80 of 230 frames flash as a warning. A nearby blast can hurt Link. A sword cannot cut the cracked stones. Before learning the Spin Attack, return to Belari at Minish size for a refill. Cutting grass or defeating enemies also helps replenish low supplies.

Compare Belari’s door, workshop, cracked stones and south bridge (`proof/src/road-belari.png`)

## Hyrule Town

Approach the group on the bridge for the Kinstone Bag. Press **←** or **Interact** in front of the Hurdy-Gurdy Man and select **Fuse**. The cutaway reveals a hollow tree in southeast South Hyrule Field. Its Piece of Heart is optional and restores full health.

Visit Swiftblade southwest of the bridge. Accept the lesson, let him demonstrate, then hold **Space** or **Slash** until the chime. Release for the Spin Attack and Tiger Scroll. Talk to the west guard and demonstrate the move again before leaving town. See the [town script and branch notes](Town.md) for dialogue choices and other residents.

Compare the hollow tree, dojo, west gate and ladder (`proof/src/road-town.png`)

## Trilby Highlands and the first vine

1. In Trilby Highlands, go southwest from the town exit to the eastern of the two southern ladders. Descend at (280, 644). Follow the tunnel east and bomb the wall between the torches. Walk through the opening.
2. Face the Business Scrub and hold **G** or **Shield** to reflect his nut. Approach and talk to him. The **Empty Bottle** costs 20 Rupees. You can decline and return. If funds run low, cut the cave grass and collect any Rupees that appear. The [USA drop weights](ItemDrops.md) give an extra chance of a blue Rupee at 10 Rupees or less.
3. Return west through the opening, climb the ladder, cross the western bridge and enter Mt. Crenel. Fill the bottle at the southern water’s edge with **E** or **Interact**. [Equip the water on X](ControlsReference.md#equip-an-item-on-x). Stand just south of the blue bean and press **H** or tap **X**. Wait until the vine finishes growing and climb north onto the ledge. [Continue to Melari’s Mines and the Cave of Flames](Ascent.md).

Compare the bomb wall, merchant and both bean states (`proof/src/road-mountain.png`) · Mountain gameplay (`proof/src/road-hud.png`) · Bomb Bag in the inventory (`proof/src/road-inventory.png`)

## Checkpoints

The [chapter menu](../src/game.js) keeps the first save at each stage. **Resume furthest progress** loads the latest save at the highest stage. The inventory shows remaining bombs, the Kinstone Bag, Tiger Scroll and the filled or empty bottle. Replaying a previous chapter restores the equipment and story flags recorded there.

| Stage | Chapter | First checkpoint |
| --- | --- | --- |
| 46 | Beyond the village | Enter western Minish Woods |
| 47 | The Bomb Bag | Finish the gift scene |
| 48 | Back in Hyrule Town | Enter at the south bridge |
| 49 | The Spin Attack | Earn the Tiger Scroll |
| 50 | The west gate | Pass the guard’s test |
| 51 | Trilby Highlands | Leave town to the west |
| 52 | Mt. Crenel’s Base | Enter from Trilby Highlands |
| 53 | The first vine | Grow the vine |

## Source and verification

* Belari’s script (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_BombMinish.inc`) and Link’s movement (`proof/assets/GBA-assets/tmc-master/data/scripts/minishWoods/script_PlayerAtBombMinish.inc`) place Belari at (120, 72) and Link at (120, 96). The gift uses group 31 message 1 followed by group 5 message 7. The Forest Minish check (`proof/assets/GBA-assets/tmc-master/src/npc/forestMinish.c`) selects the full bag, refill and post-training responses.
* The [road controller](../src/road.js) uses the USA room data, [town scripts](../src/crenel-town.js) and USA text (`proof/assets/GBA-assets/tmc-master/translations/USA.json`). Sign records use the original 64-column packed tile and group 6 message number. The bomb wall (`proof/assets/GBA-assets/tmc-master/src/manager/bombableWallManager.c`) has nine tile changes across both layers. The game applies the ground changes for collision and removes the 3D wall. The Business Scrub (`proof/assets/GBA-assets/tmc-master/src/enemy/businessScrub.c`) uses group 41 messages 16 and 1, with separate refusal, insufficient funds, sale and repeat responses.
* The first bean (`proof/assets/GBA-assets/tmc-master/src/object/crenelBeanSprout.c`) sits at (904, 376). Its dry and watered tile types are 0x4032 and 0x4033. Growth takes 192 frames, then 15 per segment and a 60-frame pause. The four final types from bottom to top are 461, 460, 459 and 457.
* [Three.js scenery](../src/road-art.js) uses [local LA props](Assets.md#road-to-mount-crenel) with EOW characters. To reproduce the three comparison sheets, open `src/test.html?sheet=0#road`, then change the sheet number to 1 or 2. Both panels use the same camera center and horizontal scale. For the two interface checks, use `src/test.html?ui=hud#road` and `src/test.html?ui=inventory#road`. The left panels in the comparison sheets show static ROM layers. The right panels include the live 3D actors and quest state.

Run these from the local `proof/` directory. The cartridge check (`proof/src/crenel-rom-test.cjs`) reads the supplied USA image independently of the Python importer. The route test (`proof/src/crenel-route-test.cjs`) walks through every required transition without jumping between checkpoints. The two other suites exercise choices, combat and alternate paths.

```powershell
node src/crenel-rom-test.cjs
node src/crenel-route-test.cjs
node src/crenel-town-test.cjs
node src/road-items-test.cjs
```

## Remaining differences

The original cartridge supplies the room data, collision tables, main cast coordinates and message text. Three.js uses a point for Link’s collision, four-pixel route steps, 3D heights and short fades at room seams. Door and ladder interactions begin at the approach tiles. The browser adapts camera movement, message layout, animation timing, enemy behavior and drops. Some townspeople stay at their starting coordinates. The [town coverage notes](Town.md) list unfinished side encounters. Acro Bandits and Keatons have spawn records without active combat models. See [the higher ascent](Ascent.md) and [the bombable cave audit](Bombs.md) for updated coverage.
