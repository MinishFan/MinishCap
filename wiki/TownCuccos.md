# Anju’s Cuccos

Talk to Anju at **(856,888)** on the southeast side of [Hyrule Town](Town.md) after the festival. Choose **I'll help!**. The tracker shows how many birds have reached the pen, how many Anju needs and the seconds left. Anju can repeat the target while the round is active.

Use **Interact** (E by default) beside a bird to pick it up. Walk back, face the pen and use **Interact** again to throw. On touch, tap a bird to approach it, tap the ground to carry it and tap inside the nearby pen to throw. Tapping the pen from farther away sets a destination beside Anju. Golden Cuccos wriggle free after 120 held frames, so throw and catch them again on long trips.

Doors, exits and fusions stay unavailable during a round. A win pays **10 Rupees per white Cucco** and **50 per golden Cucco** for every bird returned, including extras. The full clock runs even after meeting the target. A loss leaves the same round available for another try.

| Round | Seconds | Required | White / golden spawns | Prize |
| --- | ---: | ---: | ---: | --- |
| 1 | 25 | 2 | 8 / 2 | 10 Mysterious Shells |
| 2 | 25 | 3 | 8 / 2 | 10 Mysterious Shells |
| 3 | 30 | 4 | 8 / 2 | 20 Mysterious Shells |
| 4 | 45 | 5 | 7 / 3 | 20 Mysterious Shells |
| 5 | 50 | 5 | 6 / 4 | 30 Mysterious Shells |
| 6 | 45 | 5 | 6 / 4 | 30 Mysterious Shells |
| 7 | 50 | 6 | 8 / 2 | Red Kinstone 0x6E |
| 8 | 60 | 7 | 6 / 4 | Red Kinstone 0x6F |
| 9 | 55 | 2 | 2 / 0 | Red Kinstone 0x70 |
| 10 | 55 | 3 | 1 / 2 | Piece of Heart |

After winning round 10, Link can repeat that round for Rupees. The Piece of Heart is awarded once, with full healing after counting the new piece. All-figurines and all-fusions completion flags suppress the corresponding Shell or Kinstone prizes. The save records the current round, remaining frames, bird positions, movement and carry state, and the one-time heart flag.

On round 9, look east of the canal at (282,583). The [guard now steps aside](StreetPlacement.md) to leave the second white Cucco visible. Approach from the east and use **Interact** when the Cucco prompt appears. On round 10, catch the golden Cucco by the water first. Carry the white bird to the narrow stretch of the canal, throw it across and pick it up on the far bank. Returning all three pays **110 Rupees** if the wallet has room.

Pen, birds and throws compared with the ROM (`proof/src/town-cucco-comparison.png`) · [Town games](TownGames.md) · [Kinstone rewards](TownFusions.md)

## Escaping a Cucco swarm

The **third hit** against outdoor Cuccos calls a flock. Hits on the street chick, the rooftop Cucco and Anju’s loose white or golden birds add up together. A sword swing and its beam count once. Carrying or throwing a bird into the pen is safe.

Cuccos fly in from every direction. Step sideways as one dives to avoid losing **a quarter heart**. Enter a house, shop or other town building to end the attack. The flock keeps coming outdoors until Link takes shelter or dies. Entering a cave pauses the pursuit. Leaving town or reloading a save keeps the hit count.

If the third hit happens during Anju’s challenge, the timer stops and the doors reopen immediately. The round pays no prize. You can try the same round again after escaping.

## The rooftop Cucco

After visiting King Gustaf, complete [Spookter’s second match](RoyalValley.md) **40**. The town ghost leaves the small opening in the west wall of Anju’s house. The full-size front door at (952,856) stays available. It leads to the floor below the rooftop bird.

1. Enter Romio’s house at (744,752). Flip the large pot at (192,78) with the Cane of Pacci if needed. Shrink there and leave through the crack at (56,126).
2. Walk east to (910,820) on the street. Enter the henhouse at (40,96). This visit clears the marker for fusion 40. Follow the open end of the pen toward the fireplace at (88,42).
3. Ten chicks roam the room. When one notices Minish Link it hops in place three times, then jumps toward him. Contact costs **a quarter heart** before any charm reduction. Full-size Link takes no damage from them.
4. The chimney lands you on the roof at (948,796). Walk right to the Cucco at (960,796). Talk or use **Fuse**. The bird draws from the remaining [shared Kinstone matches](OptionalFusions.md), so the shape may vary. A completed match changes the bird’s reply and survives reloading.
5. Return left to (938,796), then use the wall opening at (32,96). Re-enter Romio’s at (720,760) and use the jar to grow.

The ten chicks inside Anju’s house and the chick on the street at (284,868) use the supplied LA `NpcCucco` model at chick size. The rooftop Cucco remains full size. The chick routine (`proof/assets/GBA-assets/tmc-master/src/enemy/cuccoChickAggr.c`) and the rooftop conversation (`proof/assets/GBA-assets/tmc-master/src/npc/cucco.c`) use separate character records. The route test (`proof/src/palace-extras-test.cjs`) checks the blocked approach, front door, damage, both Minish exits and a green match from a fixed random draw.

## USA data and presentation

- `proof/src/town-cucco.py` checks the supplied USA ROM against `tmc.sha1` and exports the Cucco data. It reads the ten targets at `0x124C20`, type and coordinate triples at `0x124C48`, prize records at `0x124EA0` and Rupee values at `0x124ECC`.
- `script_Anju.inc` and `cuccoMinigame.c` supply the sequence. USA message group 48 supplies Anju’s choice, objective, reminder, timeout, result and Rupee text. Birds count once they reach **x ≥ 864, y ≥ 848**. The five temporary fence cells use the USA masks from `sub_080A1648`. At timeout, Link returns to **(832,888)** on layer 1 and the original masks are restored.
- Anju uses the existing EOW town actor. The supplied LA `NpcCucco` mesh, skin and textures use native movement, pickup, flight and landing clips. Only the golden variant’s feather material is tinted. The web game uses the existing hand socket, 3D terrain and its own saved random stream for wandering. Wild bird movement and animation timing can differ from a handheld playthrough.

## Verification

The local chick check (`proof/src/anju-cucco-test.cjs`) verified all ten indoor USA spawn positions, movement and pecking, collision, saves, Minish damage and the street chick. The same-camera comparisons are in `proof/src/anju-cucco-h34_12-comparison.png` and `proof/src/anju-cucco-returnTown-comparison.png`.

The swarm is a gameplay addition using the LA Cucco’s looping `fly_attack` animation. The local check (`proof/src/town-swarm-test.cjs`) verified the third strike, attacks from all four quadrants, damage immunity, reloads, house entry and death at ×1 and ×5. It also checked the rooftop, travel to South Hyrule Field, cave and shop visits, and the return of Anju’s original fence and exits. The test starts from saved positions. See `proof/src/town-swarm-compare.png` for the same street before and during the attack.

The local challenge test (`proof/src/town-cucco-test.cjs`) compares all 100 spawn slots, timers, prizes and temporary masks against the USA ROM. It exercises acceptance, refusal, reminders, a timed loss, keyboard and touch pickup, throwing, golden escape, reload during carry, victory and final-round replay. A full first round uses the tap pathfinder to catch and return two birds before timeout. The remaining prize checks place the required birds in the pen to isolate scoring. The test does not time a continuous route through all ten challenges.

Open `src/test.html?cucco#road` for the four same-position comparisons of the pen, both bird variants, pickup and return against the USA background.

The Easy ×5 town route (`proof/src/tour-games.js`) played all ten rounds using normal movement and pickup controls after a new-game ending. A separate repeat check won the last round five times in succession. The earlier round 9 comparison (`proof/src/tour-games-comparison.png`) shows the bird at the guard’s feet and after pickup. The new comparison (`proof/src/street-placement-comparison.png`) shows the guard standing clear of the bird.
