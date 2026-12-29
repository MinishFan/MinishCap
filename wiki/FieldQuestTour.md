# Field side quests and upgrades

[Optional routes](Optional.md) · [Blade Brothers](DojoRooms.md) · [Partner side quests](FuserRooms.md) · [Kinstone rewards](FusionRewards.md)

## Rescue Gregal before entering the tower from Cloud Tops

1. In the Temple of Droplets, take red Kinstone half 110 from the lantern maze in room 43.
2. After the Royal Crypt, fly to Hyrule Town and enter the Stranger’s house at (152,360). Face the Stranger and fuse with **Left**. Match 15 opens a warp at (584,264) in South Hyrule Field.
3. Use the warp and climb the stairs at (136,232). Speak to Gregal from south of his bed. Hold the Gust Jar button and keep aiming at the spirit as it circles. Losing contact interrupts the pull. Talk to Gregal again for 100 Mysterious Shells.
4. Leave by the stairs at (184,232), then return through the warp at (184,88). Continue through Veil Falls and Cloud Tops. When the main route reaches the tower, talk to Gregal on the second floor for the **Light Arrows**.

The Cloud Tops route (`proof/src/run-clouds.js`) does the rescue on the full-tour path. The first tower visit from Cloud Tops closes the rescue window. A later visit cannot recover a missed rescue.

## After the credits

The field route (`proof/src/tour-field-extras.js`) uses the Wind Crests and passages opened by the preceding trips. Coordinates are local USA room pixels. The controls below assume the default keyboard mapping.

| Stop | Route and reward |
|---|---|
| Swiftblade and Waveblade | Use **J** and press **Space** while rising for Down Thrust. At Lake Hylia, enter the tree at (256,696) for Peril Beam. Use a slash during practice. |
| Grayblade and the Great Fairy | Revisit the open two-switch gate in Mt. Crenel cave 38.16. Roll with **X**, then press **Space** during the roll. Take both 50-Rupee chests. Bomb the wall at (328,488) on the cliffs. Throw a bomb into the spring and answer **Neither**. Throw another bomb into the spring for a full heal before the Wilds. |
| Scarblade and Swiftblade the First | Enter Castor Wilds waterfall (920,56) after match 12 for Fast Spin. Check the grave at (56,724) after earning seven scrolls. Release a charged spin and tap **Space** during the turn for Great Spin. |
| Wind Ruins | Catch the Joy Butterfly near (40,136). Climb the [beanstalk](Beanstalks.md) near (72,72) after match 23 for the larger quiver. Reach the northeast section from the southern passage and open match 10’s Bomb Bag chest at (488,168). |
| Western Wood | Collect the two gold Rupees from the eastern path after match 76 and the six purple Rupees to the north after match 72. For Percy, cross the southern edge at x = 40 and enter the house at (144,72). Talk to the woman, light both lamps, talk to the Moblin Lady, leave, then return to talk to Percy. |
| Greatblade and Splitblade | With Great Spin and match 21, swim through North Hyrule Field waterfall (200,488) for Long Spin. Take the western Pacci launch at Lon Lon Ranch to reach Veil Falls. Enter the waterfall at (248,840) after match 29 for Fast Split. |
| Royal Valley | Blast the wall at (408,680). Accept the Great Dragonfly Fairy’s quiz and select the second, second, first, second and second responses for a quiver upgrade. Find the Joy Butterfly near (56,216) after the maze. The third butterfly starts near (424,520) in Castor Wilds. |
| Eastern Hills and Minish Woods | Open the bottle chest at (200,376) after match 22. Bring an empty bottle and 150 Rupees to Syrup for Red Potion. Shrink at the western Woods stump and speak with Belari after match 28 for Remote Bombs. |

The bottle check covers the first purchased bottle, Stockwell’s dog, Eastern Hills and the [Goron Cave](GoronCave.md). The shop, fairy and field upgrades combine for a capacity of 99 bombs, 99 arrows and 999 Rupees. Eight Tiger Scrolls qualify Link for all eight issues of Marcy’s newsletter.

## Verification

The full route uses `proof/src/tour-all.cjs` with Easy mode at ×5. Its main run starts at the bed. The optional legs resume only their own preceding export. The field checks are `training` after `shopping` and `fieldExtras` after `training`. Each stops on the Hyrule Town street and leaves the next purchase to the newsletter route.

The version 35 story log (`proof/src/walkthrough-v35.log`) records Gregal’s rescue at internal stage 140 and the Light Arrows at stage 148. The optional route log (`proof/src/tour-v35.log`) records the lessons, equipment, butterflies and quest rewards. These two stops ran after chapter 161 without chapter selection, prepared saves or direct changes to Link’s position or inventory.

| Stop | Ticks in leg | Total ticks | Deaths in leg | End state |
|---|---:|---:|---:|---|
| Training (`proof/src/run-v35-full/training.json`) | 21,343 | 1,618,931 | 0 | Eight scrolls, Fast Spin, Castor Wilds and Wind Ruins butterflies, full Bomb Bag capacity and two quiver upgrades. |
| Field quests (`proof/src/run-v35-full/fieldExtras.json`) | 21,179 | 1,640,110 | 0 | Three sword upgrades, three butterflies, all four bottles, Red Potion, Remote Bombs, the third quiver upgrade, Percy paid and 849 Rupees. |

Both stops retained 44 Pieces of Heart and 100 Kinstone matches. To check the recorded chain through this point from the workspace root, run the following in PowerShell.

```powershell
$env:RUN_DIR='run-v35-full'
node src/verify-tour.cjs fieldExtras --partial
```

The check passed through 161 chapters and 18 postgame legs. It counted 478 visited rooms and 27 deaths since New Game. These totals stop before the remaining newsletters, Librari and the return home. The field checks cover named quest rewards. They do not establish that every loose Rupee, random drop or repeatable reward was collected.
