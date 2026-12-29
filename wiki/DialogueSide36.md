# Optional dialogue choices in version 36

[Wiki](README.md) · [Version 35 completion report](Completion35Report.md) · [Town games](TownGames.md) · [Dojo rooms](DojoRooms.md) · [Town fusions](TownFusions.md)

## What changed

* **Malon's milk stand.** In Hyrule Town, the offer now reads **Buy** or **Don't buy**. Declining gives her closing reply and leaves the wallet and bottles alone. A purchase costs 100 Rupees. She checks the price first, then fills the first empty bottle among all four. Earlier builds rejected the sale whenever the first bottle was full. Each milk bottle holds two servings. Inventory shows the count and lets Link drink from the selected slot. Existing saves keep the first bottle's original milk count.
* **Nayru, Farore and Din.** Saying **No, thanks** to a charm now plays the tenant's own closing line. Talking again still offers the charm. A declined charm leaves all four slots alone.
* **Rock Breaker.** Swiftblade's second lesson uses **Yes** and **No, thanks** for its initial offer. The other masters keep their own wording. Refusing an explanation repeats the instructions, while declining the lesson ends the conversation.

## Branch coverage

The test ran against the portable client in Easy mode at ×5, starting from copies of the [completed route](Route35.md). For one-time offers, each test restored the relevant earlier flags or inventory in memory and loaded the room directly. The harness drove the game’s conversation generators and choice callbacks. This checks dialogue and state transitions independently of walking the route. None of the test branches overwrote the earned save.

The 203 interactions included 278 menu selections. They exercised all **170 distinct answers across 84 USA prompts** listed below. A prompt number names a message group and entry in decimal. Repeated visits to the same question count once. Menu controls such as shell adjustments and changing tracks are excluded from the 170.

| Activity | USA prompt IDs | Prompts | Answers |
|---|---|---:|---:|
| [Swordsman Newsletters](TownFusions.md), eight issues with three opportunities to stop reading each | 3, entries 1–8 and the first three pages of each four-page issue | 32 | 64 |
| [Biggoron](MirrorTour.md), first and repeat offers and second confirmation | 29, entries 4–6 | 3 | 6 |
| [Belari](FuserRooms.md), normal and remote bomb exchanges | 31, entries 14, 17, 20 | 3 | 6 |
| Beedle, Stockwell, dog food and Goron Merchant | 43, entry 15 and 44, entries 20, 22, 28 | 4 | 8 |
| [Anju](TownCuccos.md) and [Simon](TownDream.md) | 48, entry 1 and 61, entries 1, 3 | 3 | 6 |
| Rental offers for both houses and the three charm offers | 49, entries 3–5, 15–17, 24, 30, 36 | 9 | 18 |
| Phonograph, Malon and Marcy | 51, entry 1, 59, entry 11 and 64, entry 4 | 3 | 6 |
| Brioche, croissant, fruit pie and cake | 60, entries 1, 10–12 | 4 | 8 |
| Borlov's entry fee, difficulty and wager, Carlov's shell trade and confirmation | 66, entries 3, 11, 24 and 67, entries 2, 27 | 5 | 10 |
| Emma's inn, cancel and all three prices | 69, entry 2 | 1 | 4 |
| Ten optional dojo lessons and seven explanation loops | 70, entries 10–11, 18–19, 26–27, 35–36, 44–45, 53–54, 62–63, 71, 81, 91 | 17 | 34 |

The harness checked the supplied cartridge against the USA identifier in `tmc.sha1`. It read the two-level message table at ROM offset `0x9B1D90` and compared each encoded choice, label and linked reply with the local USA translation. On 165 selections with an encoded destination it also checked the next displayed message ID. Script-controlled results included insufficient funds, full bottles, returning to the shell selector and retrying an offer. The milk test saved and restored a half-full second purchase alongside three other milk bottles.

Three extra question strings in the USA text bank have no call in the corresponding game scripts. Malon's `script_MalonHyruleTown.inc` ends a successful transaction at 59:17 without asking 59:16. Borlov's `script_Carlov.inc` and `picolyteBottle.c` use 66:11 and 66:24 for difficulty and repeat wagers. The older 66:8 and 66:29 strings are excluded. The initial Spin Attack lesson and other story prompts have separate story tests.

## Bottle inventory on desktop and mobile

The browser check used an isolated Chrome profile at 1280 × 720 and 390 × 844. It opened Inventory with a Fairy in slot one and milk in slots two through four, checked each serving badge and description, and clicked the third and second bottles. The consumed serving restored five hearts up to the maximum. Only the empty slot returned to the X equipment selector. The Fairy and the untouched milk kept their contents. A separate export and import through the game’s save codec preserved the individual counts.

## Fusion cancellations

The fusion test compared partner messages and offer lists against the USA tables at `0x1A7C` and `0x1DCC`. It isolated 154 offers across 113 ordinary partner records and 88 event IDs. Each offer ran once without the required piece and once with a matching piece followed by **Cancel**. The second branch kept the piece, kept the offer available and left the event unfinished.

Separate room checks covered the three tenants and carpenter for house events 27 and 11, plus the five Mysterious Walls with Link facing the wall. Ordinary partners used a shared test actor and individually selected partner records. The test did not revisit every partner's walking route. The tutorial and nine golden matches use separate story handlers.

## Reproduce locally

With the original test workspace available, run from the project root. All three scripts default to the active `src/` directory and accept `PICORI_RELEASE` for a staged build. The inventory check uses Chrome and accepts `SKY_BROWSER` for its executable path.

```powershell
node proof/src/v36-side.cjs
node proof/src/v36-side-fusions.cjs
node proof/src/v36-side-inventory.cjs
```

Local logs are `proof/src/v36-side-results.log`, `proof/src/v36-side-fusions.log` and `proof/src/v36-side-suite.log`. Eleven existing suites also passed for town residents, Cuccos, Simon, games, shopping, fusions, partner rooms, Gorons, dojos, bottles and Fairy capture.
