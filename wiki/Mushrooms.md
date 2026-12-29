# Gust Jar mushroom crossings

Stand on the bank, face the red mushroom and **hold the Gust Jar**. Use **F** on the default keyboard layout, the mapped controller button or the touch control. The cap stretches toward the nozzle. Keep holding until it makes contact. The stalk springs back and launches Link automatically. Releasing early or turning away lets the cap retract without a jump.

The regular **E** pull remains available on nearby mushrooms in Deepwood Shrine and Mt. Crenel. The west gallery still has a separate long pull with **Shift + E**. Releasing the jar on the lily pad still propels it.

## Holding the jar later in the game

The air trails keep moving as long as Link holds the jar. Suction reaches full power after half a second of game time. Longer holds keep the stream visible and Link’s hands on the handles. A lit Flame Lantern hangs at his hip while both hands are busy, then returns to its usual position when he puts the jar away. Its light and fire effects stay active.

The earlier build drew the wind using Deepwood Shrine’s clock. That clock stopped in later rooms, and some rooms skipped the visual update. The game loop now advances the charge and the wind together once per simulation step. Link reaches forward once, then stays within the braced portion of his native LA push animation. Ordinary pushes still play through to the end.

## Locations

- In [Deepwood Shrine](Deepwood.md), use the distant mushrooms to cross the three gaps in the Big Key room. From the east stairs of the sanctum approach, aim west across the pool. Walk around to the shallow south bank and aim north at the same mushroom. Compare both directions (`proof/src/shrine-puzzle-comparison.png`)
- In the [Mt. Crenel caves](Ascent.md), aim north from the lower bank by the ladder route. At the summit, face east across the gap. The other bank has its own mushroom for the return. The ridge launcher points west.
- The two roadside mushrooms in the southern Eastern Hills are available on the post-shrine route. The two launch directions follow the east-west crossing.

## How it works

[mushroom.js](../src/mushroom.js) handles held suction, early release, nozzle contact, recoil and flight. The pull checks facing, lateral alignment, distance, height and intervening solid tiles. At very short range Link braces by stepping back on clear footing. The base stays fixed. The cap moves to the rendered jar lip with an allowance for the cap radius. The stretched stalk connects it to the base. During takeoff Link moves with the recoil before arcing to a walkable landing. Damage flicker cannot leave him invisible in flight.

The supplied `proof/assets/GBA-assets/tmc-master/src/object/pullableMushroom.c` defines separate cap and stalk behavior, a 64-pixel extension limit, a quarter pixel per frame of suction and four pixels per frame of recoil. The browser uses those rates at 60 Hz with elapsed-time scaling. The nozzle is measured on the 3D jar. A four-frame contact pause, a fitted flight arc and room-specific landing points adapt the movement to the existing 3D game. The LA push motion braces Link's hands on the handles.

## Verification

Compare v21 and v22 after 1.50 and 1.83 seconds (`proof/src/gust-comparison.png`). The four paired views show the Temple of Droplets, Wind Tribe Tower, Palace of Winds and Dark Hyrule Castle. The comparison script (`proof/src/gust-review.cjs`) uses the same earned chapter saves, camera and inputs on both builds. To repeat it, unpack the version 21 ZIP (`proof/release/The-Minish-Road-v21.zip`) separately and set `PICORI_RELEASE` to that folder.

Run `node src/gust-animation-test.cjs` to check the moving trails, both hand positions, short and full charges, touch aiming, release, cancellation, reload and lantern placement. The test uses 13 earned saves and two additional room setups on the library route. It also compares equal amounts of game time at 1×, 2× and 5×.

Compare both rooms (`proof/src/mushroom-pull.png`) · Run the comparison (`proof/src/test.html?mushroom#road`)

`proof/src/mushroom-test.cjs` tests fourteen launches at 30 and 60 Hz, fixed roots, contact, automatic takeoff, visible flight, legal landing, early release, turning away and a reload while pulling. `proof/src/ascent-test.cjs` and `proof/src/shrine-route-test.cjs` test the crossings while following their chapter routes.
