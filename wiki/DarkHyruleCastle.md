# From the Four Sword to the ending

[Wiki](README.md) · [Play locally](../src/index.html) · [Controls](ControlsReference.md) · [Release](Release.md) · [USA maps](DarkMaps.md) · [Side-by-side views](DarkArt.md)

The numbers below match **Inventory → Chapters**. Continue from [141 · Four Elements](PalaceOfWinds.md) on the Wind Tribe Tower roof. If the Hyrule Town crest is active, use the Ocarina of Wind to return to town. Otherwise, descend the tower and retrace the [Palace approach](PalaceApproach.md). Cross North Hyrule Field and enter the castle garden.

## 142–144 · The Four Sword and the stained glass

Follow the west garden path around the patrols. Use the ladder at (104,116) that you opened on the Water Element visit. Go north and east through the two tunnels. Take the central cellar passage at (280,456) and walk north through the courtyard and hall. The coordinates here are local USA pixels.

1. **142 · Four Sword** — Approach the south side of the pedestal and interact. The Wind Element completes the sword. The ceremony ends with a charged strike that breaks the tablet and opens the north passage.
2. **143 · Stained Glass** — Walk through the new doorway and approach the window. The first visit triggers the scene automatically. After the scene, interact to examine the glass again.
3. **144 · Vaati Revealed** — Return south to the sanctuary. Stand on the leftmost lower panel at (184,520) and hold the sword control until the Four Sword is charged. Walk right across x = 200, 264 and 280. Release when the three copies appear. Walk south to y = 552 so the two inner Links press both switches (`proof/src/dark-art-comparison-13.png`). Go through the hall into the transformed courtyard. The castle garden’s north entrance also opens after receiving the Four Sword.

## 145–152 · Dark Hyrule Castle

| Chapter | Route |
| --- | --- |
| 145 · Dark Hyrule Castle | Release a fully charged spin in line with each stone figure. The four rays travel north, south, east and west. Free both guards and Minister Potho. When the guard steps aside, go south. |
| 146 · The Prison | Follow the [basement route](DarkPuzzles.md). Bomb the cracked wall, shrink at the stone and take the Minish tunnel to the cells. Grow, step on the switch and free King Daltus with a charged spin. |
| 147 · The King’s Key | Speak to Daltus. Use his key on the south door in room 53, collect the Dungeon Map on the upper walkway in 55, then take the west stairs to the entrance hall. You can now leave for the [last two pieces](WoodsAndVeilTour.md#final-hearts-before-vaati) and [Librari](Librari.md). |
| 148 · The Throne Room | Use [four shields, the blue floor and four buttons](DarkPuzzles.md) to reach the next Small Key. Spend it at the east stairs in the entrance hall. Return the opposing cannonballs in 52 and bomb the west wall in 50. Defeat the throne guard, go east for the Compass, then return and move the throne to reach the lower stairs. |
| 149 · Above the Castle | Extend the balcony bridges and ride the air currents with Roc’s Cape. |
| 150 · The Upper Floor | Cross the rotating bars, move the broad stone and clear the crystal gates. Follow the [upper-floor puzzle solutions](DarkPuzzles.md). |
| 151 · Four Towers | Each tower has one Small Key. Unlock all four blocks in room 9. |
| 152 · The Castle Big Key | Collect the Big Key and open the north door in the red warp room. |

The [castle map](DarkMaps.md) has five floors. Its key count, Big Key, Map and Compass belong to this dungeon. The blue and red warp pads link the entrance to rooms 10 and 20. Both disappear during the escape.

## 153–161 · Vaati and the ending

* **153 · The Bells** and **154 · Three Darknuts** — Pass the ball-and-chain soldier and hold the four switches. The [three-minute countdown](DarkEnemies.md) starts at the second chime. Reach the statue platform before the third.
* **155 · [Vaati Reborn](VaatiBoss.md#reborns-guards-lasers-and-purple-spell)** — Step out of the laser lanes and use the Gust Jar to catch the purple spell or strip a guard’s dark covering. Break the orbiting eyes, then get close before you start the 72-tick damage window with your first hit.
* **156 · [Vaati Transfigured](VaatiBoss.md#transfigureds-four-targets)** — Reveal the red eyes with arrows. Vaati keeps moving. Match the red pattern on the split panels, follow the boss and strike together during a pause. Attack the core when he lands. If you run out of arrows, cut the dark patches to [find more](VaatiBoss.md#finding-arrows-during-transfigured).
* **157 · Princess Zelda** and **158 · Escape** — Release a charged spin toward Zelda. With the entrance blocked, lead her west to the stairs and back north to the courtyard. For two Fairies, take the south exit of room 28 to the [supply alcove](Ending.md#fairies-during-the-escape) before going north.
* **159 · Vaati’s Wrath** — Move across the platform to draw Vaati away from the top-left stone. Flip a hand with the Cane of Pacci. The [glowing entrance in the palm](VaatiBoss.md#wraths-arms) stays in place while Vaati moves. Shrink at the stone and enter the palm. Strike the red eye, exit south and grow at the same stone. Repeat for the other hand, using the Lantern inside. Grow, form a horizontal line of four and return the blue shots together. Strike the exposed eye after each of [three successful volleys](VaatiBoss.md#wraths-three-knockdowns).
* **160 · The Wish** and **161 · The End** — Follow the restoration of Hyrule and Ezlo’s farewell. After the credits, choose **Save** to record the clear. On **THE END**, select **Continue exploring** to resume beside Link’s bed at Smith’s workshop. [Replay and save choices](Ending.md#the-clear-save)

## What was checked

The [chapter 6 replay](DarkWalkthrough.md) follows the earned save at chapter 141 through every connected castle map, all eight chests and both shortcuts. It includes the garden round trip, the Minish fall through the fire bars, the Compass detour and the Fairy pickup with Zelda.

The story test (`proof/src/dark-story-test.cjs`) starts on the tower roof with an active Town crest and the west passage open. It fixes the initial guard patrol phases, then uses the Ocarina, tap movement, interactions, sword inputs and save round trips through the courtyard. It checks the King’s Key and all eight castle chests from separate room starts. The browser test (`proof/src/sky-browser-test.cjs`) reloads the Palace and castle from storage and opens each floor.

[Map and transfer checks](DarkMaps.md), [puzzle checks](DarkPuzzles.md), [encounters](DarkEnemies.md), [boss controls](VaatiBoss.md) and [the ending](Ending.md) cover separate sections. They use prepared saves, selected flags or fixed random choices. The [main-story playthrough](Playthrough.md) also reached the tower from the bedroom, completed the castle and saved after the credits. It resumed the earned save between sections, with every chapter encountered in order.

The project uses the supplied USA map, collision, actor, script and message data. The [3D visuals](DarkArt.md), attack timing and reach, camera paths and character motions involve adaptations. The credits preserve the text and card order over the live scene. The illustrated cartridge backgrounds and palette transitions are absent. Frame-by-frame parity remains unverified.
