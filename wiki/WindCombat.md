# Bow and Wind Ruins encounters

[Blocked saves and gate recovery](ArenaRetries.md#field-castor-wilds-and-wind-ruins) · Death and reload checks (`proof/src/arena-retry-test.cjs`)

## Playing the route

Reach the northwest cave in Castor Wilds as a Minish. Defeat all five Mulldozers, then interact with the large chest at **(120, 72)**. It grants the Bow, a full first quiver of 30 arrows and the USA item message `5:9`. Return to normal size to fire. The Bow also works when backtracking on earlier roads. The default controls are **V**, the left stick button on a standard gamepad, or the Bow button on the HUD. You can also [equip the Bow on X](ControlsReference.md#equip-an-item-on-x) or [remap its controls](ControlsReference.md#remap-buttons).

Aim from the south at a dormant Eyegore. The first arrow in the eye wakes it. Let the shaking stop and land three more shots in its eye. Follow its facing after a turn. An arrow glancing off the stone body, a sword strike or a bomb cannot destroy the statue. Each sleeping statue blocks four cells until it starts moving. Arrows can also hit ordinary enemies along the line of fire.

In the central chamber the Darknut raises its shield before swinging. Stay out of the arc, then strike during recovery or attack from behind. Bombs bypass the shield. The gate shuts during combat and reopens when the guardian falls. See [the golden Kinstones](WindFusion.md) for the chest, dialogue and its three statue events.

**Retrying the Castor Wilds fight.** If the Darknut takes Link’s last heart, he returns at full health to the scripted approach at (136, 144), inside the shutter at (136, 184). Reloading a save stuck in the closed doorway also puts him there. A valid mid-fight save keeps its position. The shutter stays closed until victory. The golden Kinstone and the way back to the passage remain available after victory.

USA room and 3D respawn comparison (`proof/src/darknut-retry.png`) · Run the browser check (`proof/src/wind-combat-review/test.html?retry=1#road`)

At the Wind Ruins, a blue light marks an armed Armos. A red light marks one that needs its switch flipped. As a Minish, enter from the south through the narrow opening and strike the switch with the sword. **Blue I** activates it and **red O** deactivates it. Exit south to return 12 pixels below the statue. Touch an armed statue at normal size to wake it.

- Switch on Armos 1 and 7 to move their stone bodies out of the way.
- Switch **off** the western runner in the last courtyard before crossing west at normal size. If it has already blocked the passage, leave the courtyard to the north and re-enter. It returns to its starting cell.
- Defeat the three other Armos and clear the Spiny Beetles and Ropes. These encounters open different exits.

## Reading the encounters

- **Eyegore.** Aim at the pupil. The eye lights up while the statue wakes. Its hop ends in two sprays of stone chips. It stays on its firing ledge, including at the steep southern approach to the second statue in Castor Wilds.
- **Armos.** The visor heats up as the statue shakes off sleep. Watch for a sidestep after a short pursuit. A wounded statue moves faster. A Minish switch and the runner still have their own rules.
- **Scissors Beetle.** Sidestep as its bright jaws close. The beetle locks one of eight directions before the 32-tick windup, then circles while its blades fly out and back. Attack the exposed body or stun it with a Boomerang. Guarding against the blades sends them back.
- **Like Like.** Watch for a burst of dirt at your feet. Both kinds check their chase direction every eight ticks. If a shield thief catches Link, press buttons quickly to escape before it takes the shield. Defeat the thief to recover a stolen shield, even after reloading.
- **Rupee Like.** The lure matches the amount that can be stolen. A green lure costs one Rupee per bite, blue costs five and red costs twenty. The green lure among the coins outside the Fortress blends into its neighbours.

## USA placements and encounter flags

Coordinates below are pixels relative to the room origin. `windROM` holds the exported enemy lists, transitions and changed cells. `wildROM` supplies the main swamp placements.

| Room | Source | Behaviour |
|---|---|---|
| `bowCave` | `0xDCB60` | Five type 1 Mulldozers start together at (120, 72). Each has its own defeat key. The reward installs the three chest collision masks 5, 15 and 10. |
| `wilds` | Eyegore records (408, 136), (352, 664), (632, 872), (960, 328) | The ROM grid fixes the two-by-two footprints. The LA figures stand at the centers of the four-cell squares. |
| `wilds` | `0xD9E28` | Opening the small chest with flag 35 during the current visit spawns two red Rupee Likes at (200, 488) and (232, 488). They steal 20 Rupees every 65 ticks while holding Link. After 60 ticks, 46 button presses or an empty wallet release him. The pair belongs to the swamp, separate from the Bow battle. |
| `castorMinish2` | `0xDBCD8` | Four Mulldozers and two Scissors Beetles. Each beetle aims its mandibles, casts them after the windup, then retrieves them. |
| `darknut` | `0xDA2D8` | The cutscene introduces a 12 HP guardian at (136, 80). A reload during combat restores the closed door and the encounter. Victory persists. |
| `ruins2` | `0xDDEC8`, flag `0x27` | Three Tektites guard (88, 40). |
| `ruins5` | `0xDE260`, flag `0x30` | Armos 3, 4 and 5 guard (344, 72) and (360, 72). |
| `ruins5` | `0xDE2B0`, flag `0x31` | Two Spiny Beetles and three Ropes guard (440, 24) and (456, 24). |

The Armos activation mask starts at `0x47D` as in `tmc-master/src/enemy/armos.c`. Seven exterior records lead to rooms 0, 1, 2, 3, 4, 5 and 7. There is no exterior record for 6. The runner at (72, 88) reacts to a full-size target west of x = 168. It travels three pixels per frame for 26 ticks. The occupied tile and switch states survive a reload. A trip through an Armos interior preserves live statue positions. Entering a different outdoor room resets temporary positions.

Procedures in `src/wind-combat.js` maintain `dungeon.wind.bowReady`, `bow`, `arrows`, `darknut`, `armos`, `armosPos` and `gates`. Ordinary defeat records use `enemyLife` until death. Completed battle rewards and cleared gate groups survive death. The gate managers apply the corresponding dirt replacements from `windROM.changes`.

## Models and comparison

`src/wind-combat.py` exports the supplied LA Link bow draw and release tracks, the Leever and Armos rigs, the gate, and the Darknut adaptation. The Darknut uses the sword and shield skeleton of `EnemyMasterStalfon` with the helmet of `EnemySoldierIronBall` skinned to its head. The assembled guardian has 7,838 triangles and three material maps. The Scissors Beetles use the LA Hidy rig with paired Hook Shot blades. The existing Like Like rig plays the ambush, swallowing and spitting clips. The Eyegore is the supplied static LA figure, animated by moving, turning and shaking the whole statue.

The 3D attack arcs, movement decisions, animations and contact timing are adaptations. The comparison shows the supplied map images alongside the playable scene. Original background images omit dynamic enemies and chests.

*Seven USA room views next to the corresponding Three.js battles and switches* (`proof/src/wind-combat.png`)

## Verification

The local checks run from the workspace root with `PICORI_RELEASE` set to the absolute path of `src/`. Developer tests and captures in `proof/` stay out of the release.

- `node proof/src/wind-combat-test.cjs` passed the chest reward, the Rupee Like ambush, Scissors Beetle mandibles, seven interior switches, their returns and the three gate groups. It also checked the Darknut blocking a frontal slash, landing a swing and taking damage in recovery. The archery test staged Link on each southern firing lane with active enemies and damage enabled. All four Eyegores fell using the V input and 17 of the first 30 arrows.
- `node proof/src/wind-rom-test.cjs` checked 33 USA rooms, 65 layers, 144 actor records and 55 transfers. The timing references are `eyegore.c`, `armos.c`, `likeLike.c`, `rupeeLike.c` and `scissorsBeetle.c` in the supplied `tmc-master/src/enemy/`.
- `node proof/src/wind-thieves-test.cjs` checked all four buried Like Like records, the Mirror Shield theft and recovery across saves, and the red Rupee Like in Eastern Hills with its purple reward after theft.
- `node src/wind-fusion-test.cjs` checks a lethal swing immediately after the introduction, four trapped saves, keyboard and tap movement, a valid mid-fight restore, a second defeat, bomb damage, chest recovery and the return passage.
- `node src/wind-travel-test.cjs` covers walking through the ruins, switch saves and the route back from the fortress.
- `node src/wild-enemy-test.cjs` checks the original field roster and dormant Eyegore footprints.
- `src/wind-combat-review/test.html` draws the paired views in a disposable local browser session.
