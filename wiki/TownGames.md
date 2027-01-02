# Hyrule Town games and rewards

[Hyrule Town interiors](TownInteriors.md) · [Doorways](TownDoorways.md) · [Figurine gallery](#figurine-gallery)

[Simon’s Simulations](TownDream.md) · [Anju’s Cuccos](TownCuccos.md) · [Town Kinstone partners](TownFusions.md)

## Where to play

| Activity | Where to go | What changes |
| --- | --- | --- |
| Carlov’s figurines | Enter the tree stairs at (80,888), then the shop in room 35/7. | Talk to Carlov at (120,57), choose a shell stake, and pull the handle on the right. Inspect the case on the left to browse your collection. |
| Borlov’s treasure game | Enter the lobby at (664,600) after the Fortress of Winds. | Pay 10 Rupees to play. Fusion 49 adds Level 2. A correct pick doubles the wager on Level 1 or triples it on Level 2. Bank the prize or risk it on another round. |
| Goron Merchant | Visit the market after the takeover and fusion 51. | The merchant at (544,504) offers one red, one blue and one green Kinstone. Interact with a piece to check the price and buy it. |
| Collector and phonograph | Find the seated collector at (315,712) from global progress 6 onward. | Introduce yourself, then show him figurines 1–130. His door opens at (376,656). The phonograph in room 35/5 plays 28 selections, expanding to 52 after game clear. |

After the credits, continue from Link’s bed at Smith’s workshop. The Ocarina works outdoors. Return to Hyrule Town for any unfinished minigames or collectibles.

## Carlov

The shell selector shows the current chance of winning a new figurine. Use up and down for a single shell, hold Shift for steps of ten, or use the on-screen buttons. The stake stops at the smaller of the remaining balance and the amount needed for a 100% chance. A confirmed stake survives a reload. The lever spends it once. Earlier saves with a prepaid draw still work.

The collection uses the USA game’s 136 numbered records, names, descriptions and portraits. The available set changes with story progress, room visits and completed fusions. The machine’s starting percentage is the fraction of unowned entries in that set, rounded down, with a minimum of 1% while new figures remain. The hidden draw minimum is 15%, 12%, 9% or 6% as the collection passes 50, 80 and 110 entries. The search starts at a random number from 1 through 128 and wraps through 136. Duplicates pay 5 Rupees. Collecting all 136 awards the Carlov Medal and sets the completed-collection flag used by drops and other rewards. The medal in Inventory bears Carlov’s face.

The collector checks the first 130 entries individually. All six post-credits entries count toward the medal only. The nearby visitor at (359,738) appears only at global progress 7 and gives a single Kinstone piece.

### Carlov Medal

After the last draw, Link holds up a gold medal with Carlov’s portrait in relief. Look for its round, beaded rim in **Inventory → Story items**. The medal takes the place of the Mysterious Shell counter. You keep any shells left after the final trade.

The award and Inventory share [one model](../src/carlov-medal-data.js). It combines the LA `ObjManyItems` medal with the face of Carlov’s LA `NpcTarin` model. A recessed field separates the portrait from the rolled edge. The medal uses the Tingle Trophy’s gold reflections, with 1,957 triangles and one material.

### Figurine gallery

Inspect the three miniatures on the left counter to open your collection. The nine display pieces around the shop are decorations. Your collection shows only the figurines you have won, in number order. The lever between the two glass dispensers on the right shows the result of a draw, including whether you already own it. Choose **Continue** to return to Carlov.

All 136 entries have the original artwork and the full description. You can rotate **105 figurines** in 3D. The remaining 31 show the original artwork alone.

| Action | Mouse or touch | Default keyboard or gamepad |
| --- | --- | --- |
| Browse figures | Select a thumbnail or use the arrows beside the strip | Left or right |
| Jump to a figure | Open **Collection** and select a portrait | Up, then move with the directions and confirm with E or A |
| Turn a model | Drag across it or tap the curved arrows | Hold Shift or RB and press left or right |
| Switch views | Select **3D model** or **Original** | Down |
| Return from the grid or leave the viewer | Select **Back** or × | Esc or B |

#### No. 064 · Tingle Siblings?

Once you clear the Palace of Winds, Carlov can draw this group as **one collectible**. You can turn it on the prize screen or open No. 064 from **Collection**. Select **Original** to compare the poses with the USA portrait.

From left to right, Tingle wears green and red, Ankle wears purple and magenta, Knuckle wears blue and David Jr. wears white with golden-brown shorts. All four clasp their hands below their chins and lift their right heels. The first three look up to the left. David Jr. turns his face toward you.

The [group scene](../src/figurine-models.js) poses four separate copies of the [outdoor model](FuserRooms.md#tingle-and-his-brothers) on round pedestals from Carlov’s shop. The suit and shorts use the figurine’s USA palette slots in order 0, 3, 2 and 1. The [viewer](../src/figurines.js) turns the whole row around its center. The outdoor actors keep their own colors and animations.

### Figurines with extra conditions

| Figurine | Requirement after the credits |
|---|---|
| 10, 37, 66, 67 | Complete fusions 44, 48, 51 and 40 respectively. |
| 22 | Clean the southeast market rug. Stand left of it near (504,592), face right and hold the Gust Jar control, **F** by default, until all 11 dust piles disappear. |
| 24, 45 | Visit the Mt. Crenel hermit and the Goron cave respectively. |
| 36 | Complete any one of fusions 32, 16 or 25. |
| 111 | Complete any one of fusions 84, 86 or 61. |
| 112 | Complete any one of fusions 59, 74 or 13. |
| 113 | Complete any one of fusions 73, 85 or 60. |

Stockwell sells 30 shells for 200 Rupees. Single-shell draws make good use of the minimum chance when few figurines remain. Returning all three birds on Anju’s last round pays 110 Rupees and can be repeated.

## Borlov

The lobby and game room retain their separate USA maps and collision layers. Both difficulty levels use eight outcome rows. In the back room the chests lie at y = 72, at x = 72 and 104 on Level 1, or x = 56, 88 and 120 on Level 2. The game saves the row and outstanding wager across room reloads. All lids reveal together using the supplied LA chest motion. Choosing the losing chest clears the wager. The game pays automatically at 999 Rupees. Borlov’s entrance and exit use the existing USA transfers, with the lobby-to-game walk handled automatically.

## Market and music room

The merchant’s unsold stock rerolls when the market reloads. A sold slot stays empty until all three sell and the next required dungeon has been cleared. The four restocks require dungeon clears 1 through 4 in order. The USA prices stay at 300, 200 and 50 Rupees. A full stack of 99 or insufficient funds leaves the piece for sale. The three sprites use the same USA half shapes as fusion offers. The merchant uses the supplied LA Tarin model and rig, shared with the ranch Goron. No dedicated Goron model was found in the local packs.

The phonograph uses up and down to change the displayed number, Play or Stop for the current selection, and Quit to restore the room music. It follows the USA song ordering. Each position maps to a different [Minish Cap OST recording](Music.md). The introduction, fanfares and credits play once at their recorded length. The browser uses its standard dialogue and choice controls for the collection, stakes and player.

## Verification

The [room regression](../tests/room-regressions.test.cjs) starts with 135 figurines, pulls the lever for No. 136 and checks the medal, its proportions and the saved award. The local browser check (`node proof/src/carlov-medal-review.cjs pass2`) captured the handoff and Inventory at 1280 × 760 and the reloaded Inventory at 390 × 844. It verified that the medal occupied the shell slot and that spending 100 of 126 shells left 26. Matched views are in `proof/src/carlov-medal-review/`.

For No. 064, `node proof/src/tingle-figurine/check.cjs` checked the USA draw record at `0xFC5E4`, name, description and palette order. Reassembling the 14 sprite objects in frame 63 of sprite `0x1F8` reproduced every pixel of the original 80 × 64 portrait. The 3D pose follows that reference. The [room regression](../tests/room-regressions.test.cjs) checks the award, four independent poses, outfit colors and the live Tingle in South Hyrule Field.

The local browser check (`node proof/src/carlov-tingle-review.cjs final`) used prepared collections at 1280 × 768 and 390 × 844. It checked 15 rotation angles, touch and controller input, switching to the original portrait, neighboring entries and reopening the gallery. With 135 figures already owned, the lever awarded No. 064 and the Carlov Medal. The comparisons in `proof/src/tingle-figurine/` also confirmed that the other 104 models retained their poses, geometry and materials.

The local shop comparison checks movement and walking height at all 38,400 positions in room 35/7, plus the interaction points, lever swing and room reload. The draw test covers 130 pre-credits figures, the six remaining figures after the credits and the medal. The gallery check loads all 136 entries and exercises the numbered grid, wraparound browsing, the original portraits and the draw result. Local comparisons are in `proof/src/carlov-room-compare.png` and `proof/src/carlov-gallery-compare.png`.

The Easy ×5 town route (`proof/src/tour-games.js`) uses movement, dialogue and item controls after a new-game ending. In one run Link earned the Anju, schoolyard, inn, underground cave, bell and Simon pieces. A separate Carlov study (`proof/src/run-v20/test-carlov-live.json`) started with 172 shells and 799 Rupees. It took 493 draws and four visits to Stockwell to collect the 126 figurines then available, with 39 shells and 234 Rupees left. The missing entries required side trips and fusions. Costs vary with the draws.

The market and Cucco comparison (`proof/src/tour-games-comparison.png`) uses saved positions from the actual route. The USA background on the left excludes movable actors. The market dust on the right follows the eleven offsets in sprite 0x1EB, frame 1 at `0x321D72`, around the actor at (544,592).

- `src/town-games.py` reads the supplied SHA-checked USA cartridge. It rebuilds `town-games-data.js` from the treasure tables at `0x1142cc` and `0x1142dc`, the figurine conditions at `0xfc3e4`, the OBJ frames for sprite `0x1f8`, the track list at `0x1145e4`, stock at `0x108d5c`, prices at `0x111ba0`, and the three street actor records. The portrait assembler applies palette group 206 to the shared pedestal.
- `node src/town-games-test.cjs` exercises both prize levels, saved bets, the stake controls, collection completion, duplicate payment, collector replies, all three pieces and 52 distinct local tracks. It tests reachable interaction pixels for the chests, case, lever, shopkeepers, visitors and phonograph, and verifies the local audio files and loop samples using simulated playback.
- `node src/town-people-test.cjs` covers the surrounding shop and NPC interactions, including a one-shell draw and a successful Level 1 cash-out.
