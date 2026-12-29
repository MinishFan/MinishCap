# Version 36 · Story choices and the library ice chest

[Wiki](README.md) · [Link’s home](Home.md) · [Great Fairies](Bombs.md) · [Ending](Ending.md) · [Version 35 run](Completion35Report.md)

## Returning home with Ezlo

During the adventure, go upstairs at Smith’s workshop and walk toward the beds on the right. Ezlo asks whether Link wants to rest. Choose **No** to hear his reply and keep your current health. Choose **Yes** to recover your hearts, wake up beside the bed and continue your current quest. Take the stairs out and back in to hear the question again.

The opening keeps its own wake-up scene. After the credits, Link wears his green cap and Ezlo has left, so the question stays off. Neither visit repeats the sword delivery.

The new interaction uses the USA bedroom script at `0x08009DEC`. Its approach covers whole pixels 113–208 by 33–80 while Link wears Ezlo. Accepting places him at (144,56) during the fade. He steps out to (93,72). The script’s health restore is independent of ordinary heart pickups.

## Branches checked

The [previous completion run](Completion35Report.md) took the first fusion and training, bought the required items, earned all three Great Fairy upgrades and saved the clear file. These checks replayed the other answers in separate sessions. A rejected purchase, failed quiz or declined save cannot overwrite the completion run.

| Encounter | USA message IDs | Result |
|---|---|---|
| Link’s bedroom | `50:7–9` | Both replies, health, stairs and a new visit passed. |
| Hurdy-Gurdy Man | `18:3–5`, `18:7–9` | Repeating the explanation preserves the bag. Canceling keeps the first fusion available. |
| Swiftblade | `70:2–3`, `70:95` | Declining leaves training available. Asking again repeats the instructions before the demonstration. |
| Business Scrubs | `41:1–5`, `41:11–19` | Tested refusal, insufficient funds and purchase for the bottle, Grip Ring, bombs, arrows and Kinstone. The hint seller has a separate reply. |
| Syrup | `45:0–7`, `45:9–13` | Returned the wake-up mushroom, tried buying without enough money and bought it. Tested first and repeat potion offers in both colors, including a full bottle inventory. |
| Wallet spring | `5:123–127` | Declined the first request and then the second. Accepting both upgrades the wallet without taking Rupees. |
| Mt. Crenel spring | `5:128–130`, `5:99`, `5:127` | Both false claims empty the bomb bag. **Neither** upgrades it. The correct answer now continues to the shared farewell. |
| Royal Valley spring | `5:131–144` | Deferred the quiz, failed separately at each of the five questions and passed. Failure removes the arrows. The correct sequence is No, No, Yes, No, No. |
| Ocarina of Wind | `7:4` | The question stays visible with the answers. **No** returns to the map. Canceling the map leaves Link in place. |
| Story fusions | Hurdy-Gurdy Man, Castor Wilds, Veil Falls and Cloud Tops | Canceling and retrying worked at all ten sites, including the three statues and five cloud pairs. |
| Credits | `0:16` | Save writes the clear file. Don’t Save returns to the bedroom without replacing the prior checkpoint at the prompt. |

## Frozen chest after the credits

1. From Hyrule Town enter the library and take the stairs to the roof. Use the Cane of Pacci on the jar if needed, then shrink.
2. Swim west to the opening at (224,82). Go north through the water passage and west to the island in the side room.
3. Approach the chest from the south and face north with the Flame Lantern lit. Open it for **100 Mysterious Shells**. Leave east, swim south twice and grow again on the roof.

The Easy ×5 replay started beside the bed on the completed route and used movement, travel and item controls throughout. Leaving the thawed chest unopened and returning with the lantern off restored solid ice. Thawing it again and opening it raised the shell count from 152 to 252. Returning unlit after collection left the ice gone, the lid open and the count at 252.

## Fountain treasure after the credits

The other two library-route chests use the town fountain entrance. Shrink at the Carpenter’s House pot, enter Dr. Left’s house through the chimney and follow the Minish passage to the north side of town. Enter the fountain at (372,402). Swim north, open the chest at (296,40), then take the west exit to the chest at (120,120). Reverse the route and grow at the Carpenter’s House.

A separate Easy ×5 session began with 99 Rupees at the completed save. The north chest paid 50, the west chest paid 100, and Link returned to the street at full size with 249 Rupees. The cave test also checked the opened lids and rewards after a reload.

## Verification scope

The main-route audit exercised 35 answer positions across 17 distinct USA text prompts, both credit save choices and the ten fusion menus. The opening, dungeon story scenes and ordinary Ezlo hints use linear messages. A separate sale prompt at `41:21` has no corresponding entry in the supplied USA Business Scrub offer table.

The test compared 69 message strings in the playable client and the supplied USA translation table with their encoded cartridge bytes, including answer targets, line breaks and control codes. Other checks used the supplied room setup, cutscene scripts and reward handlers. IDs here use decimal group and entry numbers.

The local checks in `proof/src/v36-story-branches.cjs` use isolated copies of earlier checkpoints and controlled item and location setups for mutually exclusive answers. The gameplay suites in `proof/src/v36-story-regress.cjs` exercise the linked scenes. The separate `proof/src/v36-story-chest.cjs` replay takes the earned postgame save through the library and back without changing its inventory or location outside gameplay. The harness runs the client scripts with rendering disabled. These checks cover dialogue, controls and saved state.
