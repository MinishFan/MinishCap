# Digging Caves

[Wiki](README.md) · [Optional routes](Optional.md) · [Cave entrances](Entrances.md) · [Mysterious Walls](GoronCave.md)

Stand below the soft wall, face north and use the **Mole Mitts** with **N** or **Dig**. One use opens both sides of that doorway. Walk north to explore. To leave, walk south over the two arrows or tap them. You can walk back through an open arch. The ranch end of the northern Lake Hylia tunnel starts open.

Each entrance remembers its own state. Clearing one wall in Minish Woods, Trilby Highlands or Veil Falls leaves the other wall alone. Dug paths, opened chests and collected rewards survive leaving the room and reloading.

## Entrances and rewards

Coordinates are room-local USA pixels. The two positions show the centre of the outdoor trigger and the corresponding arrival inside. Stand about 21 pixels south of the outdoor point to dig. Walking across an open doorway carries Link’s offset through the transfer. **K** identifies a Kinstone half by item number.

| Approach | Outside → inside | What to look for |
|---|---|---|
| [Minish Woods, west](Flippers.md) | (504,243) → (504,755) | K113 at (440,648), Mysterious Wall 105 and the ladder at (584,392) to Lake Hylia |
| Minish Woods, east | (600,307) → (600,819) | 50 Rupees at (680,632) and K114 at (696,632) |
| [Hyrule Town](OptionalTown.md#underground) | (728,387) → (728,643) | K110 at (600,456), K111 at (824,664), K112 at (376,488) and the ladder at (392,536) to Town Underground |
| Eastern Hills | (56,179) → (56,179) | Find Mysterious Wall 103 and the real red Rupee worth 20 at (216,120). A Rupee Like waits beside it. |
| [Trilby Highlands, west](GoronCave.md#the-trilby-fairy-fountain) | (88,227) → (88,227) | K113 at (72,56), K114 at (296,88), Mysterious Wall 102 and the stairs at (136,68) back to the Highlands |
| Trilby Highlands, east | (264,227) → (264,227) | Fuse with Candy for match 34. Collect K111 at (232,168) on the way to the Fairy Fountain stairs at (424,120). |
| Mt. Crenel | (56,83) → (56,403) | Piece of Heart at (120,164) and the eastern branch to Mysterious Wall 104 |
| [Veil Falls, west](VeilFalls.md) | (232,627) → (232,627) | Fusion 31 uncovers the bank. Collect the Piece of Heart at (224,292) and 50 shells at (440,72). |
| Veil Falls, east | (424,595) → (424,595) | Swim up from the ranch. Find 50 shells at (264,520) and 50 Rupees at (280,520). |
| [Castor Wilds](CastorWilds.md#returning-with-the-mole-mitts-and-flippers) | (776,403) → (776,403) | 50 shells at (744,280) and K110 at (872,280) |
| [Lake Hylia, north](GoronCave.md#northern-lake-hylia) | (488,83) → (744,275) | Three ladders, Mysterious Wall 106 and the seven chests shared with the ranch route |
| Lon Lon Ranch | (568,83) → (136,275) | The west end of the same northern tunnel. Leave here for the ranch island. |
| [Lake Hylia, central island](GoronCave.md#central-lake-hylia) | (488,483) → (136,147) | Fusion 52 raises the approach. Dig north, then west for 50 Rupees at (104,88). |

The northern lake tunnel has **50 shells each** at (840,40) and (520,296), **K113** at (216,88), **K112** at (440,88), **K111** at (920,184), **K110** at (664,344) and **K114** at (536,344). Both approaches share these seven claims. The central island has its own room and chest.

To reach the [lake beanstalk](Beanstalks.md), climb the eastern ladder at (920,82), descend through the middle opening and climb the western ladder at (584,98). The middle ladder meets the tunnel at (776,98).

## Loading an older save

Load the save normally. If Link was stuck behind the south exit, in the door or beyond the playable cave, the game returns him to the relevant entrance. A save in the outdoor wall or on the re-entry strip resumes on the approach. Valid positions on open paving stay in place. If an old save predates a required fusion, the flooded bank stays closed. Existing tunnels and collected treasures are retained.

## Verification

The supplied USA cartridge contains **13 entrance pairs in nine rooms**. The check compared both directions of all 13 pairs, seven pairs of stairs and ladders, 18 map layers with their collision data, 50 actor records, **22 playable chests** and the three loose pickups. The extra chest record at (824,664) lies outside the 432-pixel height of northern Lake Hylia. Only the Hyrule Town room has a usable chest at that position.

The [shared entrance code](../src/heart-rooms.js) checks whole pixels as in the USA entrance manager. Outdoors, only the upper six pixels of the doorway tile trigger entry. Inside, the centre of the return strip starts south of the arrival point. The game checks movement through that strip during rolls and completes the last step when a tap lands on the arrows.

These were targeted route tests using saved and staged states. They covered keyboard and tap movement, held directions, rolls, open and closed seals, alternate routes, chest collection, reloads and older stranded saves. At ×5, 78 outdoor loads checked the lintel, trigger and paving at every doorway with both seal states. Browser comparisons covered the 12 approaches outside Hyrule Town.

| Local checks under `proof/src/` | Coverage |
|---|---|
| `dig-all-rom.cjs`, `dig-outside-recovery.cjs` | Read the USA image independently of the importers and check outdoor save positions. |
| `woods-dig-regression.cjs`, `dig-stuck-route.cjs`, `town-underground-test.cjs` | Both Woods branches, the town route and their ladders |
| `dig-goron-regression.cjs`, `dig-goron-gates.cjs`, `dig-lake-center.cjs` | Six crossings, fusions 34 and 52, swimming to the island and claiming its chest once at ×1 and ×5 |
| `droplets-digging-test.cjs`, `droplets-excursions-test.cjs`, `dark-lake-test.cjs` | Eastern Hills, Trilby rewards, the fountain, seven northern chests and all three lake ladders |
| `dig-crenel-castor.cjs`, `veil-dig-route.cjs`, `sky-optional-test.cjs` | Both heart pickups, five chests, tunnel persistence, roll exits and recovery |
| `dig-all-views.cjs` | Before and after views of the approaches, arrivals and reopened arches |
