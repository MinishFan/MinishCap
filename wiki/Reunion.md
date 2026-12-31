# Vaati and Ezlo after the Elemental Sanctuary

[Sanctuary walkthrough](Sanctuary.md) · [Local game](../src/index.html) · North Hyrule Field and Ezlo’s workshop (`proof/src/reunion.png`) · Interactive comparison (`proof/src/test.html?reunion=1#road`)

## Route

1. After Ezlo’s lesson at **47 · Two Links**, walk south to the next panels. Make a second pair four tiles apart, stand on the two south switches and leave through the opened gate. The exit checkpoint is **48 · The infused blade**.
2. Walk south through the hall and courtyard. In the cellar, climb the southwest stairs. Leave the castle and garden by their south exits.
3. Walk down the bridge into North Hyrule Field. Vaati appears automatically. Defeat the two Spear Moblins after the stone barriers rise. Ezlo explains the curse, then rejoins Link. Continue south into Hyrule Town.
4. On the way to Castor Wilds, approach the north entrance of Western Wood from Trilby Highlands. Ezlo senses something at the castle. Control returns to Link at the end of his scripted walk.

## Source and staging

| Scene | Supplied USA records | Local behavior |
|---|---|---|
| North Hyrule Field | Area 3 room 6, list `080F7C80`, trigger `08014FCC` | With the infused sword, region (504,160) with radii (64,32) starts the encounter. Link walks to (504,184). Vaati appears at (504,264). Link chases him to (504,328). |
| Arena | `roomInit.c`, `080F7FC0`, property 12 | Five waves raise 16 stone obstacles. The two LA Spear Moblins spawn at (440,328) and (568,328). The game restores the original tile types and collision values when the walls come down. |
| Workshop | Area `0x38` room 0, list `080FCD84` | The cutaway uses both USA layers. The cap starts at (120,88), the apprentice at (120,104) and Ezlo at (120,216). The Minish, Vaati and Exelo rigs depict the transformations. |
| Return to the field | `PlayerSeenOriginStory`, list `080F7CB0` | Link appears at (520,328) without the green cap. Ezlo starts on the ground at (488,328) and hops onto Link. The completed scene saves internal stage 75. |
| Western Wood | Area 3 room 8, `080F82E0`, trigger `08015BF0` | The region at (352,32), radii (64,48), starts the walk to (360,88). The game records the takeover after Ezlo’s closing line. |
| Throne room | `cutscene.c` lists `080FCDE0` and `080FCE30` | Vaati appears near the entrance and then before Daltus. The EOW cast includes the king, petrified Zelda, Minister Potho and six guards. The guards walk north for 192 ticks at half a pixel per tick. |

The USA room extractor (`proof/src/reunion-rom.py`) verifies the workshop header and actor coordinates against the supplied cartridge and `cutscene.c`. The Sanctuary extractor (`proof/src/sanctuary_rom.py`) supplies the wall waves, fight, return and encounter records. The text importer (`proof/src/text.cjs`) reads the `originStory` and `takeover` scripts. [The playable sequences](../src/reunion.js) follow the script order, including the handoff between the two origin story camera scripts. The message sequence uses bank 19.

* The encounter uses messages 1–6, followed by 12, 48, 13–18, 20 and 21.
* Western Wood and the takeover use messages 24–31.

The workshop uses LA tables, wall sections, sconces, books, pots, stone and carpet textures. Its USA background (`proof/src/reunion-map.png`) appears only in the comparison. The apprentice and master reuse the local Forest Minish and Gentari models with costume changes. Camera interpolation, character motions, visual effects and audio are 3D adaptations. The GBA scripts control the blocking, messages and event order.

## Link’s uncovered head

Between **48 · The infused blade** and **49 · Ezlo’s past**, Ezlo finishes his story on the ground in North Hyrule Field. The LA hair mesh stops at the green cap’s edge. The [costume code](../src/ezlo.js) fits the 469 triangles from that cap to the back of Link’s head and uses his original hair material. The join follows the existing hairline. The crown moves with the head joint while the fringe and sideburns keep their native animation.

The crown stays in place during message `19:20` and Ezlo’s return jump. It comes off on the frame Ezlo lands. The [ending](Ending.md) uses the same fitted hair while Ezlo is a sage. The first rescue in Minish Woods keeps the green cap.

Player screenshot and corrected view (`proof/src/ezlo-story.png`) · Run the comparison (`proof/src/test.html?reunion=hair#road`)

## Returning to North Hyrule Field

The four [hollow trees around Link](FusionRewards.md#north-hyrule-field) and the fairy tree to the east keep their individual Kinstone seals. They should already be visible when Ezlo speaks on the ground. The bridge, lever, signs, breakable rocks and ordinary enemies also return in their current states. The two Spear Moblins stay defeated.

The workshop cutaway used to rebuild only the terrain. The normal field entry places the hollow trees separately so each entrance can reflect its fusion. The [return sequence](../src/reunion.js) now clears the ambush and runs that same entry code before the fade-in. It saves **49 · Ezlo’s past** after Link puts Ezlo back on and the final line closes.

## Verification

The local check `node proof/src/reunion-field-check.cjs` follows the encounter into the workshop and back with zero, two and five open trees. It checks both bridge states, the signs, rocks, enemy roster, unchanged terrain and collision grids, checkpoint timing, walking and save reload. The matched views in `proof/src/reunion-field-comparison.png` show the return dialogue and the first playable frame with the northwest and southeast trees open.

The reunion test (`proof/src/reunion-test.cjs`) checks the hairline against the original LA vertices, follows the head attachment through the jump at 60 Hz and verifies the bonnet after landing and reloading.

`node src/reunion-test.cjs` walks from the castle exit, checks the encounter and all sixteen wall cells, restores the fight after one and both enemies have fallen, tests death and revival, checks the workshop cutaway and Ezlo’s return, then walks to Hyrule Town. The test also covers the takeover in Western Wood, guard endpoints and the completed scene on reload. `node src/sanctuary-test.cjs` covers the earlier ritual, duplication lesson, gate and prior checkpoints.
