# Big Green Chuchu

[Deepwood Shrine](Deepwood.md) · [Combat script](../src/shrine-fight.js) · [Controls](Controls.md)

Hold the Gust Jar on the four lobes at the bottom of the Chuchu. [Watch the foot flash orange at 1:14](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=74s). Each flash confirms a pull. You can stop to dodge and resume without losing the suction already applied. No suction registers in midair.

The Chuchu compresses before a jump and chooses its heading at takeoff. Move across its path and stay clear of the landing. The last round can include four more jumps in quick succession.

Once the foot shrinks away, release the jar. The Chuchu wobbles back to the middle column, follows Link north or south, then tips towards his side. Step clear of the falling head. Its impact costs half a heart. Strike the head while the Chuchu lies on its side. A shiver signals recovery. Damage carries over if you need another knockdown. The three rounds take four, five and four sword hits.

## What the game checks

The local USA source is `proof/assets/GBA-assets/tmc-master/src/enemy/chuchuBoss.c`. The encounter advances at 60 simulation ticks per game second.

| Reference | Behaviour |
| --- | --- |
| `0xCC24F`, `sub_08026634` | Eight entries select the length of the chase. In the last round, shorter pulses move the foot one pixel per active tick instead of three quarters of a pixel. |
| `sub_08027AA4` | A grounded jar contact starts a three-tick cooldown. Every third contact shrinks the foot one step. The 48th starts the wobble. |
| `sub_0802686C` | The leap uses a fixed heading, 1½ pixels of horizontal speed, seven pixels of initial lift and ¼ pixel of gravity per tick. |
| `0xCC278`, `0xCC2DC` | Each opening lasts up to 150, 180, 210 or 250 ticks. The damage thresholds are 7, 9 and 7, with two damage per sword hit. |

The [round head and yellow eyes at 1:09](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=69s) guided the shape and shading of the supplied LA Green Zol. Its breathing loop keeps the feet on the floor during pursuit. The jump and landing clips play with the attack. The syrupy highlights, eyelids and shrinking foot move with the skin. The 3D game adapts the chase rhythm, wobble duration and contact radii. It keeps the nine-tile jar range and checks the line to the foot against the shrine floor.

## Local verification

From the project root with the local `proof/` folder present, run

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/green-chu-combat.cjs
node proof/src/green-chu-variants.cjs
node proof/src/shrine-fight-game-test.cjs
node proof/src/shrine-retry-test.cjs
```

The tests checked the timing tables against the supplied USA cartridge, interrupted suction, head damage, jump chains and all four openings. Suction accumulated at the same rate at 30, 60 and 120 Hz. Eight fixed random inputs cleared all three rounds. The shrine input test covered the introduction, death, retry, Earth Element, Heart Container and exit warp. Reload checks verified the closed door and reachable starting floor.

The local comparison `proof/src/green-chu-pass2.png` pairs eight poses at matching camera angles and positions. The captures use selected states and zoom levels so the changing silhouette stays visible.
