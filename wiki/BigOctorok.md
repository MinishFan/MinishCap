# The Big Octorok and the Water Element

## From the gallery to Lake Hylia

The chapter numbers below are the ones shown in Inventory. Coordinates are USA room pixels, measured from the top left.

| Chapter | Where to go |
|---|---|
| 98 · Sunlight | After the second shutter opens in the [gallery](TemplePuzzles.md), watch the ice melt around the Water Element. Follow the Octorok south through the opening at (264,414). |
| 99 · Big Octorok | Enter the arena at (264,24). Once the north gate shuts, Link is at (264,56) facing the Octorok at (264,168). Face the incoming rock and swing just before it reaches Link. A spin attack also works. |
| 100 · Water Element | Link takes the Water Element at (264,120). Walk north to the optional Heart Container at (264,88) before entering the green warp at (264,168). The container increases capacity by one heart and fills every heart. |
| 101 · Temple Cleared | The green warp lands on the upper floor of the [foyer](DropletsEntry.md) at (264,232). Walk north to (264,200) to return to Lake Hylia. Link emerges from the portal at (296,392) and steps to (296,424). |

### Winning the fight

* **Red shell.** Return three large stones with the sword. A missed stone can rebound and split into three smaller pieces. Bombs and direct sword hits on the shell do no damage.
* **Frozen shell.** As the Octorok returns to the centre, switch on the Flame Lantern and move around its side to the orange tip of its tail. The ice carries Link forward after releasing a direction. A tap near the tail also works. Stay clear of the burning Octorok as it ricochets off the walls.
* **Second cycle.** Return three more stones, then light the shorter tail. Reflected stones can now knock the boss back. Move sideways out of the suction cone and avoid the ice spray.
* **Final red shell.** Return three last stones. The boss can realign between spits and follow a stone immediately with smoke. During the blackout, avoid the charges. Watch for shadows when the boss rebounds off a wall and debris falls.

The current fight starts over on death or a mid-fight reload. Death places Link on the arena floor inside the gate. Loading preserves a valid combat position and repairs positions behind the gate or inside the boss. The opening scene, victory, Water Element and container each have their own save state. A save between victory and the award resumes the award. Loading on the exit warp requires stepping off it before using it again.

## Source and adaptations

* `proof/src/octo-import.py` reads area 96 room 14 properties 8, 9 and 10 from the supplied USA image. The extra lists contain the enemy, Water Element, delay manager, warp and Heart Container. The shared Temple importer supplies both room layers and the three gate objects. The gallery uses the 27 temporary tile offsets in `frozenWaterElement.c`. Switch 0x37 begins the chase and flag 0x9B records its completion.
* The USA text entries are group 11 messages 67 and 68 for Ezlo, and group 5 messages 66 and 98 for the rewards. The data includes the original text commands. The game uses its existing dialogue renderer, item poses and local sound cues.
* [octo-boss.js](../src/octo-boss.js) advances combat in 60 Hz steps. The five health values, turn and delay weights, attack sequences, final combinations, hitbox records and fragment directions come from the cartridge. The browser adapts the movement, hit tests, knockback, capture and ice recovery to its 3D controls. It does not emulate every CPU frame, random draw or sprite effect.
* The body uses the supplied LA Octorok rig, its attack and damage clips and a LivelyWood leaf cluster attached to the head joint. The jointed tail uses four LA Tail segments and a Degu Tail flower. That assembly totals 7,598 triangles. The model retains the LA legs and snout. The opening flower, blue shell shader, torchlight and particle effects interpret the sprite palette and animations. The Water Element uses the same LA faceted jewel source as the earlier elements.

## Verification

| Check | Result |
|---|---|
| `node src/octo-rom-test.cjs` | Passed. Verified the five records, attack and collision tables, frozen tile offsets and four USA messages against the supplied cartridge and source tree. |
| `node src/octo-test.cjs` | Passed. Covered the thaw and chase, held south input into the boss room, closed-gate recovery, death, keyboard and tap movement, all five phases, ice momentum, damaging attacks, both awards, chapter reloads and both outbound warps through Lake Hylia. The test lines up the later volleys and forces individual hazards for reproducibility. |
| Edge comparison views | Passed and visually inspected. The left panels use extracted USA room graphics with selected boss sprites overlaid for scale. They are static references and omit some live actors, effects and rewards. The playable scenes use the 3D assets. |

The walkthrough check also covered the 24-tick recoil from a reflected stone after the first thaw, the 32-tick rebound on a charging wall impact and the re-aim command in the final attack patterns. These use `octorokBossProjectile.c` and `octorokBoss.c` from the supplied source. The exit is warp type 2 in room property 10, with the green palette selected by `WarpPoint_Init`.

Gallery (`proof/src/octo-comparison-2.png`) · Red shell (`proof/src/octo-comparison-0.png`) · Frozen tail (`proof/src/octo-comparison-1.png`) · Rewards and green exit (`proof/src/droplets-octo-comparison.png`)
