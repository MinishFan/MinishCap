# Mazaal

The [Fortress of Winds](FortressOfWinds.md) boss uses the arena in area 88, room 22 and both interiors in area 90. The [Bow](WindCombat.md), Mole Mitts and Minish portals all have a role in the battle.

## Playing the encounter

1. Shoot the eye on a hand when it hovers beside Mazaal. Attack that bracelet with the sword while it lies on the floor. Four ordinary White Sword hits break it. Repeat on the other side. A broken bracelet drops arrows. The four pots along the south side also hold arrows.
2. When the mask drops, shrink at either corner portal. Walk into the mouth below the center of the face. The opening lasts 30 seconds of active combat. If both hands return, grow at a portal and start the next attack.
3. Find the glowing pillar and strike it with the White Sword. With ordinary slashes the three visits take 11, 11 and 10 hits. On the second and third visits, dig through the earth with the Mole Mitts. Dig beside a lower pillar to reach one behind it. A seeker can eject Link early. Return to normal size outside to shoot again.
4. After the third round, pick up the Heart Container and go north to the rooftop. Once Link has the Ocarina of Wind, a red warp in the arena leads back to Wind Ruins.

The default keyboard controls are **V** for the Bow, **Space** for the sword, **R** for the portals, **N** for the Mole Mitts and **Q** for Ezlo's USA hint `11:5`. Inventory shows the active bindings.

## Local sources and state

`proof/src/mazaal.py` reads the supplied USA image. [`mazaal.js`](../src/mazaal.js) follows the actor logic in `tmc-master/src/enemy/mazaalHead.c`, `mazaalBracelet.c`, `mazaalMacro.c` and `src/object/mazaalBossObject.c`. The entrance and victory scripts are `MazaalBossObjectMazaal`, `PlayerAtMazaal`, `MazaalMacroDefeated` and `PlayerDefeatedMazaal` under `data/scripts/fow/`.

| USA record | Use |
|---|---|
| Object 137 at (184, 56) | Camera target and boss origin. The entrance script moves Link to (184, 148). |
| `0xCED0C`, `0xCED2C`, `0xCED4C` | Eight attack choices per phase, including slams, sweeps, grabbing, beetles and the shrinking beam. |
| `0xFD354` and following records | Left and right eye offsets and hit radii, including the change when a bracelet falls. A stunned hand stays down for 600 ticks. A broken one returns after 1,500 ticks if the other survives. |
| `0xCED88`, `0xCED9C` | First entry goes to `mazaal1`. The next two go to `mazaal0`. Both land at (136, 248). |
| `0xCEECC` | Six pillar centers at x 88, 136 or 184 and y 104 or 168. A fresh entry excludes the last core location. Health starts at 90. The first two ejections clamp it to 60 and 30. |
| `0x13AB94`, `0x13ABA8` | Normal ejection leaves Link small at (184, 92). Victory returns him at full size to (184, 120). |
| Room properties 8 and 9 | Heart Container at (184, 72) with message `5:98`. Once the Ocarina is present, the warp at (184, 56) targets `ruins4` at (408, 88). |

`dungeon.fort.mazaal` stores the intro, health, pillar selection, disabled hands and lowered head timer. Saved tunnels remain open within the current visit. A new entry into the buried room resets its earth. Defeat and the Heart Container have separate flags. Active attacks restart from the guard pose after a reload.

## Art and verification

The supplied LA and EOW model sets had no Mazaal rig. The new beveled mask, bracelets and articulated fingers use the USA sprite proportions and palette. Together with the LA `ObjBlueQuartz` forehead ornament they use 7,689 triangles and three materials including the damage flash. LA `StonePillar`, `ObjPedestal` and quartz meshes form the interior pillars. The beetles use an existing animated rig. Hand motion, camera interpolation and impact effects are 3D adaptations. Frame parity with an emulator has not been verified.

Run `node src/mazaal-test.cjs` to check the introduction, hint, arrow and sword controls, shrinking and growing, all six buried routes, reloads, ejection, slam damage, the shrinking beam, final sequence, full heal and exits. The north door reaches `fortTop` at (160, 396) and the cleared south door reaches `fort1` at (136, 10).

Six matched views (`proof/src/mazaal.png`) compare the USA backgrounds and sprite fragments on the left with the Three.js scene on the right. The comparison page (`proof/src/mazaal-review/test.html?reunion=1#road`) uses the local test fixture. The reference sprites stay out of gameplay.
