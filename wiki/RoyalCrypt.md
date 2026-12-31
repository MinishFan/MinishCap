# Royal Crypt

[Play locally](../src/index.html) · [Royal Valley](RoyalValley.md) · [Veil Falls](VeilFalls.md) · [Map data](SkyMaps.md)

## Walkthrough

The chapter numbers below match Inventory → Chapters. Room numbers refer to USA area 104.

| Chapter | Route |
| --- | --- |
| 111 · Royal Crypt | In room 8 the eastern Gibdo carries a Small Key and the western Gibdo carries five bombs. Fight them with the sword, or face one with the Flame Lantern lit to burn its wrappings. Finish the Stalfos with the sword and collect its item. Walk north into room 7. |
| 112 · The Key Blocks | In room 4 activate both groups of three floor switches. Each group releases a falling Small Key. Pick them up at the two northern altars. Unlock both blocks in the centre and continue north. Follow the narrow wet passage past the three Ropes in room 2. |
| 113 · The Royal Tomb | Light the four corner lamps in room 1 with the Lantern. Defeat both Gibdos while dodging the fireballs. The southern shutter and the northern gate open together. Go north into room 0 and climb to the tomb. |
| 114 · Gustaf’s Kinstone | Approach the raised tomb for the audience. After the gift and Ezlo’s response, Link returns to Royal Valley. Head back to North Hyrule Field and follow the eastern trail. |

### Crossing the mushroom pit

In room 7 stand directly south of the **western** mushroom, face north and hold **F** until the Gust Jar launches Link. The other two mushrooms face stonework above the pit. Use the key on the middle door. The side doors are Door Mimics. On the way back, stand against the western edge of the north bank, line up with that same mushroom and pull it toward Link while facing south.

### Dodging attacks

- **Gibdo.** Watch its hands as it starts to move. The Gibdo turns in steps and lunges faster in the last 24 pixels. If it catches Link, press buttons quickly to escape. Burning its wrappings reveals a blue Stalfos. Step away during the pause at the top of its leap. Its carried item stays with it.
- **Door Mimic.** Back away when the door shakes. It gives 18 ticks of warning before it falls. Six dust puffs mark the impact. A bomb can clear it permanently for this life.
- **Rail blade.** The cutting edges warm up near the end of each pause. Listen for the metal impact at the end of a run. The crossing still uses the original rail positions and wait times.
- **Rope.** In the water passage, watch for the eyes brightening when the snake lines up. It winds up for 30 ticks and then dashes in a straight line. Guard or attack down the lane.

### Moving three Links

Hold **Space** until the sword fully charges. Walk across three glowing panels while still holding it. The last panel determines which Link you control.

* **West.** Start on the upper left panel, step down to the next one, then go around the stone and finish on the right. Wait for the two platforms to return. Board them together. Move one tile left to get past the first projection, two tiles right for the next, then back left as you approach the north bank. Step right on the bank to line up with the three buttons. Take the key. To leave this side, push the right arrow block south, then the adjacent one west.
* **East.** Start on the upper right panel and finish on the left. Time the crossing so the blade moves away. Shift right one tile to clear the lower projection. Go left two tiles to clear the upper one. Shift right again at the buttons. Take the second key and return to the centre.

## Implementation and checks

[The runtime](../src/sky-crypt.js) uses the USA room origins, tile and collision layers, actor records and transfer data. Six rooms connect along the route in order 8, 7, 4, 2, 1, 0. Room 8 replaces the background chest with floor at tile (8,4), as in the room initializer. Small Keys belong to this crypt. The two platforms and the blade read the six-byte rail records at cartridge offsets `0xe6d80` and `0xe6d9e`.

The audience uses the conditional actors at (280,72) and (280,40). The three USA command streams at `0xd954`, `0xda00` and `0xda28` supply the trigger region, movement targets, speeds, waits, alpha changes, message IDs, Kinstone and completion flag. Link walks to (280,96). Gustaf's two messages, the gold piece `0x6d` and Ezlo's reply use the USA text and item records. Local flag `0x32` prevents another reward and advances global progress to 7. The scripted return lands at (240,188). Walking back through the ordinary exit lands at (240,60).

The comparison sheet (`proof/src/sky-art-comparison-0.png`) includes the key room and tomb. The 3D version uses LA dungeon props and enemy rigs. Gustaf uses the EOW Hyrule King rig with a translucent finish. The supplied USA backgrounds are comparison images.

With `PICORI_RELEASE` set to the absolute path of `src/`, run `node proof/src/sky-crypt-test.cjs` from the workspace root. This local input test starts outside the open grave with three hearts, follows tap paths and keyboard inputs through the six rooms, then checks the messages, reward and landing. Separate cases exercise the reverse route, a Gibdo grab and 24-input escape, failed mushroom launch, independent key counts, saving after pickup, opening locks by keyboard and tap, entering a sealed fight on reload, death recovery, all three upper ledge directions, and completed encounters.

## Walkthrough audit

The [Palace of Winds walkthrough](https://www.zeldadungeon.net/the-minish-cap-walkthrough/palace-of-winds/) and the USA connections agree on the six rooms between the open grave and Gustaf. The audit found gaps in the regression checks for several optional actions. No new crypt room or transfer was needed.

| Route | Tested behavior |
| --- | --- |
| Entrance | Both Gibdos can be beaten with the sword alone. The left reward adds five bombs and the right adds one Small Key. Neither repeats after reload. A separate check burns the wrappings and verifies the Stalfos conversion. |
| Mushroom pit | The west mushroom crosses in either direction. The middle and east launches return to safe ground. Both Door Mimics strike, can be destroyed with a bomb and leave the middle lock and its key intact. |
| Key blocks | Both three-Link formations cross the moving platforms or the blade route, release the two falling keys and open separate locks. |
| Tomb | The continuous run passes the three Ropes, lights all four torches, defeats both Gibdos, and checks the audience, gold Kinstone and return to Royal Valley. |

### Scope of verification

Rooms 3, 5 and 6 have zero map origins and no route to the six linked rooms in the supplied transition and boundary data. Their records are imported. They have no playable connection here. The 3D enemy attacks, jumps and ghost presentation adapt the donor assets. Enemy targeting, attack timing, the Gibdo grab and the fade have not been verified frame by frame against handheld gameplay.

The local `proof/src/wind-crypt-actors.cjs` check loads the two unused enemy layouts directly. Room 5 has four green Rupee Like lures. They take one Rupee every 65 ticks. The check covers two successive bites and escape. Room 6 contains six Flying Pots that shake for 30 ticks, rise six pixels, then hold their chosen direction for ten ticks before launching. The two sensor blades check alignment within 14 pixels, travel along one axis and return to their starting points. The test also checks the Rope windup and sprint in connected room 2.

The timing references are the corresponding enemy routines in `tmc-master/src/enemy/`. The props and actors use the existing LA meshes. `proof/src/sky-rom-test.cjs` checks the area records against the supplied USA cartridge. `proof/src/wind-crypt-review.cjs` renders before and after views with the same camera. The local test scripts and comparison images stay out of the web build.

### Returning to the Crypt

The entrance Gibdos show their bomb and Small Key during the arrival fade. A released item also appears immediately on reload, retaining its normal collection delay. The local `proof/src/temple-cast-handoff.cjs sky-crypt` check compared 48 scene returns against reloads, including combat, Gustaf's gift and the return warp. The visible character, enemy and ROM object counts matched. The route test confirmed five bombs and one Small Key with no duplicate awards.
