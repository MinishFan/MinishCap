# Returning to play after cutscenes

[Development index](Development.md) · [North Hyrule Field](Reunion.md) · [Minish portals](Portals.md) · [Kinstone events](TownFusions.md)

The first playable frame should show the world as Link left it, with the changes made by the story. For example, after Ezlo’s memory the five hollow trees in North Hyrule Field keep their individual seals, the bridge keeps its current state and the defeated ambush stays cleared.

## What changed

| Route | What to check when control returns |
| --- | --- |
| [Smith’s workshop](Castle.md) and [Minish Village](Animations.md) | Smith and Zelda appear before the workshop fades in. Reloading the sword handoff keeps Smith at the end of his walk. Picking up the Jabber Nut brings the brewer into the Barrel House immediately. The five crates stay where Link pushed them. |
| [Deepwood Shrine](Deepwood.md) | The shutter and surviving pots are already visible when the view returns from the woods. The Chuchu and its shadow still enter on the landing cue. |
| [Mt. Crenel and Melari’s Mines](Ascent.md) | The vine replaces its watering prompt. After moving aside, the west miner uses the same facing, conversation and actor record as on a return visit. Broken Wind Crest statues leave the ground marking and no interaction or collision behind. |
| [Great Fairy fountains](DialogueStory36.md#branches-checked) | The camera frames the fairy over the pool at Mt. Crenel, in Minish Woods and in Royal Valley. The room title disappears for the visit. When she leaves, the title returns and the camera follows Link again. |
| [Hyrule Town](TownFusions.md) and [optional rooms](FuserRooms.md) | Returning from a world event preserves the Postman’s route, current guard request, fusion offers and stall stock. The merchant matches the Goron in the reveal. The tutorial party, Percy’s disguise and the spent dog dish leave no active targets. |
| [Portals](Portals.md) and [library](LibraryBooks.md) | The four street Minish appear when Link shrinks. Growing restores the available shop and rental conversations, even after loading a Minish save. Sturgeon and the desk books leave together. Anju’s temporary Cuccos are cleared without removing street animals. |
| [Syrup’s shop](Boots.md), [Castor Wilds](CastorWilds.md) and [Wind Ruins](WindRuins.md) | With fusion 20, Red Potion becomes available as soon as the mushroom is sold. The western cliff keeps its ivy when the seal breaks. All five floor panels in the ruins appear as the rocks clear. |
| [Temple of Droplets](TempleEnemies.md) | The Big Blue Chuchu starts with the same charge and movement after a reload. The Lantern chest rises and Link clears its footprint before the victory save. |
| [Royal Valley](RoyalValley.md) and [Royal Crypt](RoyalCrypt.md) | Dampé stays in his hut if Link saves after receiving the key but before the theft. Enemy-held items and released keys are visible during the Crypt fade-in. |
| [Veil Falls and Cloud Tops](CloudTops.md) | A preview leaves actual arrivals, visited rooms and lit sanctuary panels alone. The Great Whirlwind removes the departed characters and spent fusion targets. Hailey keeps her new position and actor record by the tower stairs. |
| [Four Sword, castle and ending](Ending.md) | The Wind Element settles on its plinth. The used sword and tablet prompts, false king and Vaati leave the scene. Both postgame save choices return Link to his bedroom with the completed collection and Ezlo. |

## How to verify a return

1. Note the chapter, room, Link’s size and floor, nearby NPCs, living enemies, opened paths and collected rewards. Include a room with partially completed fusions and an enemy already defeated.
2. Play the event. Inspect the first returning frame during the fade, the last dialogue and the first frame with controls. Check the scenery and its collision separately. Walk up to a resident, test the prompt and walk away.
3. Reload the resulting checkpoint. Compare actor records, visible meshes, tree crowns and seals, enemy and shadow visibility, collision masks, prompts and the next objective. Check that the event and its reward do not repeat.
4. For portals, repeat the spell after saving at Minish size. For cutaways, check both the original room and the next real visit to the previewed destination.

Some differences are intentional. The Postman checks for the bag when entering town. A player who just received it sees him on the next visit. Tenants and Percy can have a final line before leaving. Dampé can speak once at the open gate before returning home. A ridden lily pad stays at the receiving bank for the return trip, while a new visit starts with its normal moorings. Moving actors, temporary drops, debris, blinking and attack frames can vary.

## Verification scope

The source review covered 72 calls to `sceneFor` and `fadeTo` in 29 client files, including ordinary doorways, retries and the shared fade helper. Several scenes share a single call. Separate checks exercised scenes that keep the room loaded. The tests used targeted routes, checkpoints and paired browser views. They do not constitute a single uninterrupted playthrough or exhaustive coverage of every save and dialogue combination.

| Checks | Coverage |
| --- | --- |
| Opening and early dungeons | 58 opening states through the shrine entrance and 22 comparisons across Deepwood, the mines, [Cave of Flames](CaveOfFlames.md) and the [first infusion](Sanctuary.md). Some navigation tests paused ordinary combat. Boss checks included keyboard combat. |
| Outdoor and optional events | Five hidden tree sites, ten outdoor portals, three North Field seal and bridge configurations, Western Wood, the library, Anju’s rounds, Simon’s dream, dojos and the figurine gallery. |
| Great Fairy fountains | All 13 dialogue outcomes passed. Headless Chrome checked the three fountains and a second Mt. Crenel view with Link farther back at 1152×720, 720×404, 844×390 and 390×844. Each visit covered the upgrade, return to play and repeat healing. The fairy stayed in frame from her entrance through the greeting. |
| Town and western routes | 25 fusion and side-event comparisons and 27 checks covering the boots quest, Castor Wilds, the ruins and [Fortress of Winds](FortressOfWinds.md). |
| Later dungeons | Seven Temple combat samples, a 450-frame seeded Chuchu comparison, 48 Crypt, 45 Veil Falls, 110 Cloud Tops and 110 Palace route samples, both later Element rewards and flights. The Veil Falls comparison restores the saved bomb seals at the time of each visit. |
| Final chapters | 36 room comparisons covering the ceremony, castle, Vaati, credits and postgame, plus two rematches using the two save choices. |

### Implementation notes

`sceneFor` creates the room and terrain. Use the appropriate population callback under the curtain before revealing a playable room. A staged memory or preview may have its own cast. Check story conditions before population and save at the scripted checkpoint.

For scenes that remain in one room, `retireActor` detaches the temporary model and removes its interaction and collision references. Clear any event-specific lists as well. `bindPlayerSize` and `fullSizeNpc` refresh outdoor actors without rerolling shop stock or restarting patrols. Interior residents use `townPeople.resize`.

The local test scripts and paired renders stay under the ignored `proof/src/` directory. From a development workspace with those files, run the following in PowerShell.

```powershell
$env:PICORI_RELEASE = (Resolve-Path src).Path
node proof/src/cutscene-returns-check.cjs list
node proof/src/cutscene-returns-check.cjs street
node proof/src/cutscene-returns-check.cjs library
node proof/src/cutscene-returns-check.cjs portal
node proof/src/cutscene-returns-check.cjs hidden
node proof/src/cutscene-returns-check.cjs reunion
node proof/src/reunion-field-check.cjs
node --run lint
```
