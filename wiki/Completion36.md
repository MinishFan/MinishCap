# Version 36 · Optional chests and dialogue

[Play](https://minishfan.github.io/MinishCap/) · [Wiki](README.md) · [Controls and saves](Controls.md)

The version 35 run earned every heart, fusion and figurine with **101 of 212 permanent chests** open. Continuing from that save, Link collected the remaining **111** in 36 postgame trips. Several boxes only appear after a fusion or a puzzle. Completing the event and opening its chest are separate steps.

The current game adds the [central Lake Hylia cave](GoronCave.md#central-lake-hylia). Load the completed save and swim to the island to collect its extra 50-Rupee chest. The table records the original version 36 totals.

## Chest routes

| Area | Open in version 35 | Newly opened | Final |
|---|---:|---:|---:|
| [Deepwood Shrine, Cave of Flames and Fortress of Winds](ChestEarly36.md) | 23 | 16 | 39/39 |
| [Temple of Droplets, northern and sky routes, Palace of Winds and Dark Hyrule Castle](ChestLate36.md) | 46 | 15 | 61/61 |
| [Homes, fields, caves and other fusion rewards](ChestWorld36.md) | 32 | 80 | 112/112 |
| **Total** | **101** | **111** | **212/212** |

These counts use distinct, persistent chest records in the playable project. The shared Fortress entrance hall counts once. Three unused records are excluded. Royal Crypt room 5 has no incoming transfer, the (824,664) record in `h25_1` lies beyond its map, and (328,56) in `ruinsMinish` points to a heart pedestal.

The [repeatable reward tests](ChestWorld36.md) covered 40 outcomes in Borlov's treasure game, eight inn prizes and 15 results in Simon's dream. These 63 outcomes were checked separately from the permanent chests. The extra full-bag test confirmed that the inn chest still opens when the matching Kinstone stack is at 99.

### The five chests under Hyrule Town

1. **East.** Take the east exit of the mayor's house into the enclosed yard. Go underground for a Kinstone half. Charge the Four Sword and line up on the four panels. Push the large block north twice, then push the rock west four times.
2. **South.** Drop into the well and use the ladder. Open the 100-Rupee chest and push the center rock north into its socket.
3. **West.** Dig in from the street with the Mole Mitts. Collect the three digging-cave prizes and take the ladder at (392,536). Open the 100-Rupee chest, push the western rock east three times, then pull the statue south twice. Walk around its east side and push it west.
4. **North.** Enter through the school. Open the 100-Rupee chest and clear the cracked stones along the east side. From above the pillar, push it south thirteen times. The final chest holds 200 Rupees.

The eight boxes across those two rooms were also collected in an independent Easy ×5 replay lasting 11,142 game ticks. In the [library cave](DialogueStory36.md), the Lantern melts the ice over the 100-Shell chest. Leaving before opening it can freeze it again.

## Alternative answers

| Tested branch | Prompts | Answers |
|---|---:|---:|
| [Story, training, shopping, travel, Great Fairies and rest](DialogueStory36.md) | 17 | 35 |
| [Side quests, games, landlords, vendors and newsletters](DialogueSide36.md) | 84 | 170 |
| [Pico Bloom ingredients](#pico-bloom-research) | 3 | 6 |
| [Save or decline after the credits](Ending.md#the-clear-save) | 1 | 2 |
| **Total** | **105** | **213** |

The supplied USA message banks contain 109 strings with choice controls. We checked their encoded bytes and the separate ending prompt against the supplied cartridge and compared all 110 strings with the client. Five questions have no active caller in the supplied scripts or offer tables. These are the ranch refill (`32:17`), a Business Scrub trade (`41:21`), a repeat milk offer (`59:16`) and two treasure game prompts (`66:8`, `66:29`). The ending stores its two answers as variables, so it is counted separately.

The branch tests used isolated copies of earlier checkpoints and controlled room or inventory setups for mutually exclusive choices. We checked replies, refusals, repeat visits, payments and inventory changes. Fusion cancellations were tested separately. The completed save contains the results of a single continuous route.

### Pico Bloom research

Return to the barrel in [Minish Village](Village.md) after eating the Jabber Nut. Push the middle crate sideways and follow the center aisle to the Forest Minish at the back right. Speak again after his introduction. He asks for ingredients in order.

| Offer | Enemies to defeat after accepting | New stock at Beedle's stall |
|---|---:|---|
| Lon Lon Milk, including a half bottle | 5 | Yellow Picolyte |
| Mt. Crenel Mineral Water | 10 | Blue Picolyte |
| Red Potion | 15 | Orange Picolyte |

Declining keeps the ingredient. Accepting returns the empty bottle. Revisit the researcher after each threshold to unlock that color, then speak again for the next request. The count starts over at each handoff and survives a death. Each new color costs 200 Rupees at the stall.

The milk route was tested from the earned bedroom save through Malon's stall and the barrel. Separate checks exercised all three refusals, accepted ingredients, visits one defeat short, death, reload, each new shop slot, purchase and use. The three research branches are outside the chest collection save.

## Completed save

The local export is `proof/saves/The-Minish-Road-v36-complete.json`. Back up your active game in **Settings → Export save**. Choose **Import save**, select the file, check **Chapter 161**, then select **Replace save**. Personal saves and local test captures stay outside Git.

Link resumes beside his bed with 20/20 hearts, 44 Pieces of Heart, 100 fusions, 136 figurines, the Mirror Shield, the Tingle Trophy and Carlov Medal, 999 Rupees and 999 Mysterious Shells. All 160 earlier chapter starts remain available.

The chest route continued the [version 35 ledger](Route35.md) in Easy mode at ×5 for 270,778 additional game ticks without a death or a chapter jump. A Like Like took the Mirror Shield in the Castor Wilds digging cave. Link defeated it to recover the shield, healed at the Royal Valley spring and returned home. The export passed the game’s import, automatic reload and re-export checks in a fresh Chrome profile.
