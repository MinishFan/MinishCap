# Gust Jar mushroom crossings

Stand on the bank, face the red mushroom and **hold the Gust Jar**. Use **F** on the default keyboard layout, the mapped controller button or the touch control. The cap stretches toward the nozzle. Keep holding until it makes contact. The stalk springs back and launches Link automatically. Releasing early or turning away lets the cap retract without a jump.

The regular **E** pull remains available on nearby mushrooms in Deepwood Shrine and Mt. Crenel. The west gallery still has a separate long pull with **Shift + E**. Releasing the jar on the lily pad still propels it.

## Southern Path in Eastern Hills

The Gust Jar reaches **nine tiles**. Walk to the opening between the fence posts and face across the pit. Either of the two open rows works. Hold **F** until launch. Link lands beside the far mushroom, ready to walk on.

| Start | Face | Far mushroom | Landing |
|---|---|---|---|
| West bank (200,152) | Right | (312,152) | (312,168) |
| East bank (296,168) | Left | (184,168) | (184,152) |

You can still use the closer cap from farther back on the same bank. Walking stops at the edge, including while the jar is running. An older save in the pit resumes on the closer bank facing across.

## Walking with the jar

Hold **F** and walk with **WASD** or the arrow keys. The nozzle follows your direction. To aim across your path, hold **LT** and use the right stick while walking with the left. On a touchscreen, keep one finger on the D-pad and drag the Jar button or the equipped **X** button with the other.

Sweep the stream across grass and leafy bushes. The leaves curl into the nozzle and the jar automatically [collects their drops](ItemDrops.md#gust-jar-pickups). Keep holding as you turn toward the next plant. The same stream draws in loose Rupees, recovery hearts, bombs, arrows, Mysterious Shells and Kinstone pieces.

Link braces when a mushroom catches and can turn away to let it go. On a lily pad, turn the nozzle and release to propel the pad. On ice, Link keeps sliding while the jar draws air. A captured Rollobite moves with Link until he lets go.

The local `proof/src/gust-walk-test.cjs` checks walking and turning at 1×, 2× and 5×, grip and leg animation, touch and dual-stick aim, walls, water, ice, mushroom pulls and cancellation on a Palace drop. The paired views in `proof/src/gust-walk-comparison.png` show the same half-second hold in Deepwood Shrine, the Temple of Droplets and the Royal Crypt. The Cave of Flames tests also cover both Rollobite landings and reloads.

## Catching and firing enemies

Hold the Gust Jar button and face an ordinary Octorok or a full-size Pesto. Keep aiming until its rear sticks out of the nozzle and the long wind streaks curl around the rim. You can now turn and walk with the enemy attached. Release the button to shoot it in the direction the jar is pointing. Try aiming at another enemy. A shot can cross the river, and the recoil moves a lily pad the other way.

The jar holds one enemy at a time. Peahats drop before they come loose. Pull off a Helmasaur’s mask and keep aiming after it recovers to catch it. Smaller enemies such as Keese and Small Pestos can pass straight into the jar.

With the nozzle clear, release to send a gust forward. It pushes ordinary enemies without hurting them. An unobstructed blast travels four tiles from the nozzle, eight after two seconds of suction and sixteen after four seconds. These are game seconds. At ×5, the longest charge takes 0.8 seconds of real time.

The [projectile code](../src/gust.js) follows the jar’s opening until release. A launched enemy counts as defeated on impact or at the end of its flight. Canceling the input or reloading a save while holding an enemy leaves it alive.

Local checks in `proof/src/gust-capture-test.cjs` covered the river, field, enemy and wall impacts, charge distances, cancellation and reloading at ×1 and ×5. `gust-traps-test.cjs` checked Flying Pots, Flying Skulls and a Palace Peahat. The paired Chrome views in `proof/src/gust-capture/comparison.html` show the catch and release in Deepwood Shrine and South Hyrule Field.

## Holding the jar later in the game

The air trails keep moving as long as Link holds the jar. Lily pad thrust reaches full power after half a second of game time. Longer holds keep the stream visible and Link’s hands on the handles. A lit Flame Lantern hangs at his hip while both hands are busy, then returns to its usual position when he puts the jar away. Its light and fire effects stay active.

The earlier build drew the wind using Deepwood Shrine’s clock. That clock stopped in later rooms, and some rooms skipped the visual update. The game loop now advances the charge and the wind together once per simulation step. Link reaches forward once, then stays within the braced portion of his native LA push animation. Ordinary pushes still play through to the end.

## Locations

- In [Deepwood Shrine](Deepwood.md), use the distant mushrooms to cross the three gaps in the Big Key room. From the east stairs of the sanctum approach, aim west across the pool. Walk around to the shallow south bank and aim north at the same mushroom. Compare both directions (`proof/src/shrine-puzzle-comparison.png`)
- In the [Mt. Crenel caves](Ascent.md), clear the enemies at the ladder crossing. Aim north from the lower bank or south from the upper bank. At the summit, face east across the gap. The other bank has its own mushroom for the return. The ridge launcher points west.

## How it works

[mushroom.js](../src/mushroom.js) handles held suction, early release, nozzle contact, recoil and flight. The pull checks facing, lateral alignment, distance, height and intervening solid tiles. At very short range Link braces by stepping back on clear footing. The base stays fixed. The cap moves to the rendered jar lip with an allowance for the cap radius. The stretched stalk connects it to the base. During takeoff Link moves with the recoil before arcing to a walkable landing. Damage flicker cannot leave him invisible in flight.

The supplied `proof/assets/GBA-assets/tmc-master/src/object/pullableMushroom.c` defines a 64-pixel extension limit, a quarter pixel per frame of suction and four pixels per frame of recoil. The browser keeps those rates for short pulls. Longer pulls can stretch past 64 pixels and take the same time as a full 64-pixel pull, about 4.27 seconds of game time. The cap rests against the 3D nozzle for four frames before launch.

## Verification

`proof/src/southern-mushrooms-test.cjs` uses the real keyboard bindings with enemies active at Easy ×1 and ×5. Each speed covers 14 launches, both banks, walking up to the edge, early release, aim changes, eight rejected aims and four old saves. `proof/src/gust-range-comparison.png` shows the same holds in Chrome on v36 and the local build. `proof/src/gust-reach-test.cjs` checks the ladder cave with enemies cleared, a heart at the nine-tile limit, a pickup one pixel beyond it and a wall blocking the stream.

Compare v21 and v22 after 1.50 and 1.83 seconds (`proof/src/gust-comparison.png`). The four paired views show the Temple of Droplets, Wind Tribe Tower, Palace of Winds and Dark Hyrule Castle. The comparison script (`proof/src/gust-review.cjs`) uses the same earned chapter saves, camera and inputs on both builds. To repeat it, unpack the version 21 ZIP (`proof/release/The-Minish-Road-v21.zip`) separately and set `PICORI_RELEASE` to that folder.

Run `node src/gust-animation-test.cjs` to check the moving trails, both hand positions, short and full charges, touch aiming, release, cancellation, reload and lantern placement. The test uses 13 earned saves and two additional room setups on the library route. It also compares equal amounts of game time at 1×, 2× and 5×.

Compare both rooms (`proof/src/mushroom-pull.png`) · Run the comparison (`proof/src/test.html?mushroom#road`)

`proof/src/mushroom-test.cjs` tests fourteen launches at 30 and 60 Hz, fixed roots, contact, automatic takeoff, visible flight, legal landing, early release, turning away and a reload while pulling. `proof/src/ascent-test.cjs` and `proof/src/shrine-route-test.cjs` test the crossings while following their chapter routes.
