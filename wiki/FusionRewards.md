# Kinstone treasures

[Optional routes](Optional.md) · [Partner list and match tests](OptionalFusions.md) · [Tingle and his brothers](FuserRooms.md) · [Heart locations](HeartPieces.md)

Match a Kinstone to change a location. Visit the marked room to collect the reward. Open Inventory to check progress on the Kinstone Bag. Once the count reaches 100, ask Tingle or one of his brothers for a count to receive the trophy. The trophy check includes a save and reload.

## North Hyrule Field

The four openings around the middle of the field lead to separate corners of the same cave. Enter each tree and take its stairs. Step onto the switch beside the lamp. The state survives a save and reload. Return up the same ladder and go around the staircase inside the tree to leave by the south exit.

| Tree | Fusion | Door in field pixels | Switch in cave pixels | Corner chest |
|---|---:|---|---|---|
| Northwest | 89 | 432,296 | 104,56 | Piece 110 |
| Northeast | 64 | 576,296 | 232,56 | Piece 111 |
| Southwest | 77 | 432,392 | 104,280 | Piece 112 |
| Southeast | 90 | 576,392 | 232,280 | 200 Mysterious Shells |

After all four switches, use the stairs at (504,340) between the trees. Walk around the central ladder to reach the chest at (168,120). Open it from the south for the Magical Boomerang. Hold the assigned Boomerang control and turn with the movement controls. Releasing it locks the direction for the remaining outward flight. It returns to Link after reaching its limit or hitting a barrier. Control checks (`proof/src/droplets-excursions-test.cjs`) cover steering and release on a magical throw and the regular Boomerang’s straight path.

## Other destinations

| Fusion | Destination | What to collect |
|---|---|---|
| 10, 22 | Marked overworld chests | Bomb Bag upgrade and a bottle. The shop, fairy and fusion Bomb Bags each contribute one upgrade. |
| 20 | [Syrup’s hut](FuserRooms.md) | Bring an empty bottle and 150 Rupees for Red Potion. |
| 30 | Lon Lon Ranch (504,520) | Enter the cave and open the wallet chest. The wallet flag persists. The existing game-wide Rupee limit is 999. |
| 45 | North Hyrule Field (752,312) | Take the stairs inside the tree to the fairy fountain. |
| 53 | Hyrule Castle Garden (232,72) | Enter the west fountain. The east fountain needs fusion 24 and holds a Piece of Heart. |
| 58, 72, 76 | Western Wood | A chest with 100 shells at (232,248), six purple Rupees to the north and two gold Rupees to the south. |
| 63, 88 | Trilby Highlands (56,680) and South Hyrule Field (88,280) | Enter from below and sweep the rows of blue Rupees. |
| 13 | Mt. Crenel, near the Cave of Flames (216,456) | Take the Magical Boomerang, then fuse a second time with Tingle. Defeat the Golden Tektite and pick up the gold Rupee worth 200. Leave enough room in your wallet. |
| 59, 60, 61, 73, 74, 84, 85, 86 | Other golden enemies | Each drops a silver Rupee worth 100. The two other Golden Tektites are at (504,280) on Mt. Crenel and (344,232) in Veil Falls. |

In both Rupee Caves, follow the stone paving south between the rocks to leave. The landing has rounded corners that fade into the dirt and a narrow paved strip through the exit. The checks for fusions 63 and 88 verified entry and return, both USA collision layers and all 15 blue Rupee positions in each cave.

See also the [five beanstalks](Beanstalks.md), [Blade Brothers](DojoRooms.md), [Goron Cave and Biggoron](GoronCave.md) and [partner side quests](FuserRooms.md).

## Fighting golden enemies

The golden body brightens as an attack starts. Wait for all three shots from a Golden Octorok before crossing its lane. The Golden Rope changes direction at right angles during its rush. A Golden Tektite braces, then leaps high enough to pass over Link. Watch its shadow and step out of the landing area. It can correct its course during the jump and spring up again after a short pause.

The [golden enemy controller](../src/town-golden.js) keeps the reward tied to the fusion record while the Tektite uses its own launch, airtime and landing clips. The local combat check follows a 38-tick jump and the 20-tick landing pause. The launch velocity and gravity come from the supplied USA `tektiteGolden.c`. The timing of the 3D preparation pose is an adaptation.

## Data and checks

The golden enemy test (`proof/src/town-golden-test.cjs`) checks the three Golden Tektites, two Golden Octoroks and a Golden Rope. The Tektite reward follows the variant in the supplied `tektiteGolden.c`. Defeating an enemy clears its map marker. Pick up the Rupee before leaving the room to collect the money. Reloading after pickup preserves both the balance and the enemy’s defeat.

The extractor (`proof/src/fusion-rewards.py`) reads eleven treasure interiors, their room headers, grids, placements and transfers, and the world destinations of USA matches 10–100. These eleven treasure interiors are separate from the eleven additional heart rooms. The GBA backgrounds appear only in the cave and tree comparison (`proof/src/fusion-branches.png`) and Western Wood comparison (`proof/src/fusion-woods.png`). Scenery uses local models.

The reward test (`proof/src/fusion-rewards-test.cjs`) sets up the matching flags and short approaches. It checks nine surface entrances, their returns, four linked switches, the central prize, Western Wood, 23 direct chest events and all nine golden opponents. It places Link beside the rewards and applies direct strikes in the enemy tests. The two Royal Valley chest events use a separate check (`proof/src/sky-valley-test.cjs`). The [fusion guide](OptionalFusions.md) describes the partner interactions and test limits.
