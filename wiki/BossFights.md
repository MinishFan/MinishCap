# Boss fights

[Wiki](README.md) · [Controls and saves](Controls.md) · [Arena retries](ArenaRetries.md) · [Vaati](VaatiBoss.md)

## What to watch for

Follow the encounter links for the full fights, item requirements and rewards. The clips show the corresponding attacks in the GBA game.

| Encounter | Watch for | What to do | Gameplay |
|---|---|---|---|
| [Madderpillar](Deepwood.md#madderpillar) | The blue segments turn red in a wave. | Hit the nose, run to the gold tail and slash when the shell opens. Dodge the rush until the blue returns. | [BossRunner 0:08](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=8s) |
| [Big Green Chuchu](BigGreenChuchu.md) | The foot flashes orange and shrinks under suction. | Aim the Gust Jar low. You can dodge a jump and resume. Step aside when the head tips toward you, then slash it on the ground. | [BossRunner 1:14](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=74s) |
| [Spiny Chuchus](FlameEnemies.md#reading-the-spiny-chuchus) | Each Chuchu squashes before its silver spikes spread. | Deflect the spikes and swing again, or use a bomb. Watch the other Chuchus as you attack. | [BossRunner 3:33](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=213s) |
| [Gleerok](Gleerok.md) | Heat travels up the neck before each shot. The shell cools between attacks. | Sidestep each shot. Flip the shell from the side with the Cane of Pacci. Cross the fallen neck, hit the heart and retreat as the plates shake. | [David Link05 2:47](https://www.youtube.com/watch?v=ifZOB3ipric&t=167s) · [BossRunner 4:22](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=262s) |
| [Darknuts](DarkEnemies.md#reading-a-darknuts-attack) | The shield turns and the sword glints before it sweeps across the guard. | Circle toward the side the blade has cleared. Counter as the knight opens its guard. Watch each knight separately in the three-bell fight. | [BossRunner 6:40](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=400s) · [18:07](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=1087s) |
| [Mazaal](Mazaal.md) | A pink eye opens on a hand. A raised fist casts a moving shadow. | Shoot the eye to stop the hand and slash its bracelet. Break both, shrink and enter the gold mouth. Dig to the glowing pillar on later visits. | [David Link05 4:56](https://www.youtube.com/watch?v=ifZOB3ipric&t=296s) · [BossRunner 7:37](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=457s) |
| [Big Blue Chuchu](TempleEnemies.md#getting-the-flame-lantern) | White-blue sparks surround the body. Orange flashes confirm suction. | Keep the sword away while the Chuchu is charged. Vacuum the foot between charges and slash the fallen head. | [David Link05 7:36](https://www.youtube.com/watch?v=ifZOB3ipric&t=456s) · [BossRunner 10:28](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=628s) |
| [Big Octorok](BigOctorok.md) | The snout spits a rock. When the shell freezes, an orange bud appears at the tip of the tail. | Face the snout and slash the rock back. Carry the lit Lantern to the bud, then move clear of the charge and the falling stones. | [David Link05 9:34](https://www.youtube.com/watch?v=ifZOB3ipric&t=574s) · [BossRunner 13:19](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=799s) |
| [Gyorg Pair](GyorgPair.md) | Three yellow eyes open on the red back. Three beads light up before the blue tail sweeps. | Copy the red eye pattern on the panels and hit all three together. On the blue partner, jump the sweep or move forward and attack the single open eye. | [David Link05 11:32](https://www.youtube.com/watch?v=ifZOB3ipric&t=692s) · [BossRunner 15:19](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=919s) |

## Easy mode

The current quest line changes with the attack or opening. It uses your current bindings. For example, when Gleerok falls, follow the arrow to the bank where the neck landed. On the neck, the arrow points at the heart. When the heart breaks, it points back to the same bank. On the red Gyorg, the arrow sits over the next panel until the formation is ready.

These cues only change the display. They leave the saved objective, story triggers and replay inputs alone. Normal mode hides the arrow and quest line. See [battle hints](../src/guide.js), [early targets](../src/guide-early.js) and [quest display](../src/game.js).

## References and checks

The supplied USA cartridge and the matching routines under `proof/assets/GBA-assets/tmc-master/src/enemy/` inform the attack patterns, timers, damage and openings. The clips above guided the poses, colours and warning effects. The encounter pages explain where continuous movement, animation lengths and 3D hit areas differ from the GBA game.

Local comparison sheets in `proof/src/boss-fight-review/` pair the previous client on the left with the updated fight on the right. Open `overview.png` for the six large enemies, `attacks.png` for their attack poses and `minibosses.png` for the other encounters. The local archive also contains the test scripts. From the project root, run the following in PowerShell.

```powershell
node --run lint
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/boss-guide-combat.cjs
node proof/src/boss-guide-browser.cjs
node proof/src/blue-check-castle.cjs
```

* The combat check passed 44 cue states, including all four approaches and retreats on Gleerok’s neck, recovery after both Chuchus get up, the Normal mode switch, cutscenes and the return to the saved objective.
* The browser check passed all six encounters at 1152 × 720 and 720 × 404 in Easy mode at ×5. It checks the arrow and quest line in a desktop browser at two viewport sizes. The screenshots show the arrow over the Chuchu’s foot during suction and over the first panel on the red Gyorg.
* The castle route passed twice with 47,291 guidance samples across 71 rooms, 12 formations and Easy ×5 chapter reloads from 142 through 161. The local wrapper waits for the Ocarina animation, times the blade trap and fire bar, and reads the current credits layout.

These are targeted encounter checks and routes from archived saves. They do not measure a fresh full-game run or physical phone performance.
