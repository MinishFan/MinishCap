# Continuous playtest · Palace of Winds

Playthrough harness (`proof/src/playthrough.cjs`) · Palace inputs (`proof/src/run-palace.js`) · Gyorg inputs (`proof/src/run-gyorg.js`) · [Palace guide](PalaceOfWinds.md)

Run `node src/playthrough.cjs palace` from the workspace to play from the opening through the Gyorg introduction. To repeat only the dungeon from the saved arrival in **Chapter 125**, run `node src/playthrough.cjs palace clouds`. Run `node src/playthrough.cjs gyorg palace` for the fight, Wind Element, Heart Container and roof warp.

The Palace route uses keyboard controls, tap destinations, aiming and dialogue choices. It earns Roc’s Cape, carries two copies past the rail posts, shrinks to clear the jar passage, returns with the falling key and rides the west fan. The upper grate in room 15 leads to a blue Kinstone. The heart comes later, after the Darknut, the Compass, the currents and the Map. From room 21 go north through 18 to reach the lower bridge in 15.

Room 32 has two separate paths. On the first visit, follow the east passage from room 26 through to the growing stone in room 29. Return through rooms 32 and 23 with the key. After the Darknut fight and the six currents in room 36, use the ladder in room 42 to reach the other side of the fence in room 32. The central corridor in room 29 leads to the Map in room 28.

## Verification

The [walkthrough replay](PalaceWalkthrough.md) entered at (584,88) after message `11:25` and reached Gyorg at (512,528) in **Chapter 139**. The expanded Palace leg visited all 51 dungeon rooms, opened all 14 chests, activated the blue and red shortcuts, and entered the separate boss arena. It took 61,548 ticks and 38 dialogue pages. The replay recovered after dying at the roller in 26 and the Darknut in 12. It entered the fight with four hearts, four bombs, 29 arrows and 100 Rupees.

Set `PLAY_PALACE_EXTRAS=1` for the extra treasure rooms and the arrow shot that sets off the moving Bombarossa in 21. The direct route (`proof/src/palace-direct-verified.log`) uses a thrown bomb instead. Both routes use the prior leg’s own save and a fixed random seed. The expanded route log (`proof/src/palace-audit-final.log`) and save checks (`proof/src/palace-walkthrough-verified.log`) cover progress through chapter 141. Other branches, alternate equipment and the early visit to Gregal have separate tests.

## Movement fixes

* The Cane of Pacci launches Link from (280,424) in room 34 to the west upper floor at (232,424), and from (136,72) in room 26 to the east upper floor at (184,72). Each landing requires the correct facing ledge and clear upper collision. The west drop in 26 returns Link to the lower floor beyond the hole.
* Holding the cape button when leaving a cloud now preserves the second kick. Climb three steps in room 15, then aim east toward (238,145). Stepping off without a jump still causes a fall.

Run `node src/palace-motion-test.cjs` to check both launches, the west drop and the cloud crossing independently. The [movement guide](PalaceMotion.md) covers the platform timing and controls.
