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

* **Red shell** — Watch the ivory snout. Face the Octorok and swing as the stone reaches the sword. A normal strike returns it along Link’s facing direction. A spin sends it outwards from Link. Watch the gold tint to see where the returned stone is going. Land three returns. A missed stone can rebound and split into three smaller pieces. Bombs and direct hits on the shell do no damage.
* **Frozen shell** — Switch on the Flame Lantern and circle behind the Octorok. The faceted blue shell resists the flame. Touch the orange bud with the lantern, then retreat. Fire travels along the tail before the boss rushes away. On each wall impact it slides backwards, turns towards the rebound and charges again. Watch the shadows of falling stones. The floor stays slippery until the shell thaws.
* **Second cycle** — Return three more stones, then light the shorter tail. Reflected stones can now knock the boss back. Move across the white streams to escape the suction. A stream travelling out from the snout in blue crystals freezes Link on contact.
* **Final red shell** — Return three last stones. The Octorok can realign between spits and follow a stone immediately with smoke. Keep the lantern on. The room darkens gradually, then the Octorok braces, flashes red and charges. Move across its path and watch for falling debris when it hits a wall.

The current fight starts over on death or a mid-fight reload. Death places Link on the arena floor inside the gate. Loading preserves a valid combat position and repairs positions behind the gate or inside the boss. The opening scene, victory, Water Element and container each have their own save state. A save between victory and the award resumes the award. Loading on the exit warp requires stepping off it before using it again.

## Source and adaptations

* `proof/src/octo-import.py` reads area 96 room 14 properties 8, 9 and 10 from the supplied USA image. The extra lists contain the enemy, Water Element, delay manager, warp and Heart Container. The shared Temple importer supplies both room layers and the three gate objects. The gallery uses the 27 temporary tile offsets in `frozenWaterElement.c`. Switch 0x37 begins the chase and flag 0x9B records its completion.
* The USA text entries are group 11 messages 67 and 68 for Ezlo, and group 5 messages 66 and 98 for the rewards. The data includes the original text commands. The game uses its existing dialogue renderer, item poses and local sound cues.
* [octo-boss.js](../src/octo-boss.js) advances combat in 60 Hz steps. The five health values, turn and delay weights, attack sequences, final combinations, hitbox records and fragment directions come from the cartridge. The browser adapts the movement, hit tests, knockback, capture and ice recovery to its 3D controls. It does not emulate every CPU frame, random draw or sprite effect.
* The supplied LA Octorok keeps its rig, attack and damage clips. The head carries a LivelyWood leaf cluster and a single bloom from `FieldFlower1`. Its ice facets, leaf markings and ivory lip follow the animated surface. The jointed tail uses four LA Tail segments and a Degu Tail flower. The [Water Element](Assets.md#four-elements) appears as a blue droplet with a curling wave, spray and a small LA ItemRupeeBlue crystal.

The [three streams of vapour at 9:12](https://www.youtube.com/watch?v=ifZOB3ipric&t=552s) and [flower and white snout at 9:34](https://www.youtube.com/watch?v=ifZOB3ipric&t=574s) guided the red form. Compare [fire spreading over the shell at 12:26](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=746s) and [the faceted ice, pink legs and falling rocks at 13:19](https://www.youtube.com/watch?v=oxQkt7x0C6U&t=799s). The LA bloom has more petals than the sprite. Its original texture and geometry are preserved.

### Attack timing

| Action | USA source and behaviour in the browser |
|---|---|
| Sword return | `octorokBossProjectile.c` uses 32 knockback directions. The return travels at four pixels per tick. The browser maps Link’s facing or spin radius to those directions. |
| Suction and spray | `OctorokBoss_ExecuteAttackVacuum` pulls parallel to the snout at 2.5 pixels per tick within a 240-pixel cone. The capture radius is 72 pixels. `OctorokBoss_ExecuteAttackFreeze` launches 15 crystals over 60 ticks. Each flies for up to 48 ticks. |
| Ignition | The flame follows the joints at two pixels per tick as in `octorokBossObject.c`. The two tails take 16 and 12 ticks to burn back to the body. `OctorokBoss_Burning_SubAction1` and `SubAction2` separate the 120 movement ticks from wall recoil and turning. Each wall hit starts up to 24 recoil ticks and 30 ticks of falling debris. |
| Blackout | `OctorokBoss_ExecuteAttackSmoke` dims the room over 255 ticks. The boss waits 120 ticks before aiming again. Object type 4 in `octorokBossObject.c` holds the darkness for another 780 ticks, then restores light over 32 ticks. The lantern still lights the space around Link. |

## Verification

Run the local tests from the project root after setting `$env:PICORI_RELEASE = (Resolve-Path src).Path`.

| Check | Result |
|---|---|
| `node proof/src/octo-rom-test.cjs` | Passed. Verified the five records, attack and collision tables, frozen tile offsets and four USA messages against the supplied cartridge and source tree. |
| `node proof/src/octo-test.cjs` | Passed. Covered the thaw and chase, held south input into the boss room, closed-gate recovery, death, keyboard and tap movement, all five phases, ice momentum, damaging attacks, both awards, chapter reloads and both outbound warps through Lake Hylia. The test lines up the later volleys and forces individual hazards to check sword direction, the lateral escape, all 15 spray shots, each ignition and the full blackout cycle. |
| `node proof/src/octo-direct-run.cjs` | Passed four seeded fights from an archived boss-room start. The route used movement, direct aiming, the sword and lantern through the normal attack rotation. Each run reached the Water Element. These runs permit death and retries. |
| `node proof/src/octo-rework-review.cjs v3` | Nine matched 47° views of the original and updated fight in `proof/src/octo-rework-v3.png`. The largest sampled boss assembly uses 7,634 triangles. Projectiles and particle effects are counted separately from the actor. |
| Edge comparison views | Passed and visually inspected. The left panels use extracted USA room graphics with selected boss sprites overlaid for scale. They are static references and omit some live actors, effects and rewards. The playable scenes use the 3D assets. |

The walkthrough check also covered the 24-tick recoil from a reflected stone after the first thaw, the 32-tick rebound on a charging wall impact and the re-aim command in the final attack patterns. These use `octorokBossProjectile.c` and `octorokBoss.c` from the supplied source. The exit is warp type 2 in room property 10, with the green palette selected by `WarpPoint_Init`.

Gallery (`proof/src/octo-comparison-2.png`) · Red shell (`proof/src/octo-comparison-0.png`) · Frozen tail (`proof/src/octo-comparison-1.png`) · Rewards and green exit (`proof/src/droplets-octo-comparison.png`)
