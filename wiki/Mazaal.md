# Mazaal

The [Fortress of Winds](FortressOfWinds.md) boss uses the arena in area 88, room 22 and both interiors in area 90. The [Bow](WindCombat.md), Mole Mitts and Minish portals all have a role in the battle.

## Playing the encounter

1. Shoot the pink eye with the gold pupil on either hovering bracelet. The socket closes during an attack. When the hand falls, slash the glowing bracelet. Four ordinary White Sword hits break it. Repeat on the other side. A broken bracelet smokes and drops arrows. The four pots along the south side also hold arrows.
2. When the mask drops and its mouth lights up gold, shrink at either corner portal. Walk into the mouth below the center of the face. The opening lasts 30 seconds of active combat. If both hands return, grow at a portal and start the next attack.
3. Find the glowing pillar and strike it with the White Sword. With ordinary slashes the three visits take 11, 11 and 10 hits. On the second and third visits, dig through the earth with the Mole Mitts. Dig beside a lower pillar to reach one behind it. A seeker can eject Link early. Return to normal size outside to shoot again.
4. After the third round, pick up the Heart Container and go north to the rooftop. Once Link has the Ocarina of Wind, a red warp in the arena leads back to Wind Ruins.

The default keyboard controls are **V** for the Bow, **Space** for the sword, **R** for the portals, **N** for the Mole Mitts and **Q** for Ezlo's USA hint `11:5`. Inventory shows the active bindings.

### Reading the attacks

| Watch for | How to respond |
|---|---|
| A fist rises above an orange ring | Keep moving until the ring stops following Link. Step outside it before the fist lands. The first round includes three consecutive slams. |
| One hand rises while the other eye stays open | Shoot the open eye before the first impact to interrupt the follow-up slam or sweep. |
| A hand draws back and curls around the edge | Change rows once the palm turns inward. A grab carries Link back to the mask, pounds him twice for half a heart each, then throws him south. |
| Both hands hit the ground together | Watch for up to three beetles from each hand. Killing them early cannot increase this total. |
| A face jewel and the eye below it light up cyan | In the last round, stay beyond the sweeping blue bolts or shoot the open bracelet to stop the attack. If a bolt shrinks Link, use a portal to grow. |

## Local sources and state

`proof/src/mazaal.py` reads the supplied USA image. [`mazaal.js`](../src/mazaal.js) follows the actor logic in `tmc-master/src/enemy/mazaalHead.c`, `mazaalBracelet.c`, `mazaalMacro.c` and `src/object/mazaalBossObject.c`. The entrance and victory scripts are `MazaalBossObjectMazaal`, `PlayerAtMazaal`, `MazaalMacroDefeated` and `PlayerDefeatedMazaal` under `data/scripts/fow/`.

| USA record | Use |
|---|---|
| Object 137 at (184, 56) | Camera target and boss origin. The entrance script moves Link to (184, 148). |
| `0xCED0C`, `0xCED2C`, `0xCED4C` | Eight attack choices per phase, including slams, sweeps, grabbing, beetles and the shrinking beam. |
| `0xCFD19`–`0xCFD1E`, `0xFD3AC`, `0xFD3C4` | The tracking fist aims 16 pixels to either side of Link and 12 north. The palm catches him on the inward arc. The second hand takes its cue from the first impact. |
| `0xCED84`, `mazaalEnergyBeam.c`, `projectile.c` | An eye casts from 13 pixels left or right of centre. Each bolt keeps its launch direction and moves eight pixels per tick until collision switches off at age ten. |
| `0xFD354` and following records | Left and right eye offsets and hit radii, including the change when a bracelet falls. A stunned hand stays down for 600 ticks. A broken one returns after 1,500 ticks if the other survives. |
| `0xCED88`, `0xCED9C` | First entry goes to `mazaal1`. The next two go to `mazaal0`. Both land at (136, 248). |
| `0xCEECC` | Six pillar centers at x 88, 136 or 184 and y 104 or 168. A fresh entry excludes the last core location. Health starts at 90. The first two ejections clamp it to 60 and 30. |
| `0x13AB94`, `0x13ABA8` | Normal ejection leaves Link small at (184, 92). Victory returns him at full size to (184, 120). |
| Room properties 8 and 9 | Heart Container at (184, 72) with message `5:98`. Once the Ocarina is present, the warp at (184, 56) targets `ruins4` at (408, 88). |

`dungeon.fort.mazaal` stores the intro, health, pillar selection, disabled hands and lowered head timer. Saved tunnels remain open within the current visit. A new entry into the buried room resets its earth. Defeat and the Heart Container have separate flags. Active attacks restart from the guard pose after a reload.

## Art and verification

The [bracelet hit at 7:18](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=438s), [guard pose at 7:37](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=457s) and [smoking hand and mouth at 8:10](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=490s) in BossRunner’s gameplay informed the whole-hand flash, split red and blue fan, pink targets and gold entrance.

The supplied LA and EOW sets had no Mazaal rig. The existing bevelled mask and palms now curve around the centre of each casting. Fingers spread, close and recoil independently. The mask, hands and LA `ObjBlueQuartz` forehead ornament use 7,689 triangles. Two 64-triangle ground warnings bring the total to 7,817. The interior pillars combine LA `StonePillar`, `ObjPedestal`, quartz and the round core mesh used by Gleerok. The beetles use an existing animated rig.

From the workspace root with the local tools and supplied cartridge, run the focused checks.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/mazaal-fight-rom.cjs
node proof/src/mazaal-fight-regression.cjs
node proof/src/mazaal-fight-attacks.cjs
```

The ROM check covers all 24 pattern slots, nine hitboxes, hover heights, pillar locations, arm offsets, beam origins, impact positions and four transfers. The route test uses movement and equipment inputs, waits for each moving Mole Mitts action to finish and checks all six buried routes, reloads, ejection, victory, full healing and exits. The north door reaches `fortTop` at (160, 396) and the cleared south door reaches `fort1` at (136, 10).

The attack test starts individual patterns at controlled positions. It checks beetle limits, beam travel, safe distance, arrow interruption, capture, both impacts, release and death recovery. The browser uses a circular contact check for the sweep, a bounded tracking time and interpolated hand movement. Attack animation and contact timing may differ from the cartridge.

Nine matched 47° views in `proof/src/mazaal-fight-pass2.png` compare the previous fight on the left with the new one on the right. They cover guard, stun, aim, impact, sweep, beam charge, beam travel, the open mouth and the inner pillar. The earlier six views in `proof/src/mazaal.png` compare the USA backgrounds and sprite fragments with the Three.js scene. The reference sprites stay out of gameplay.
