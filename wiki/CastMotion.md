# Characters, enemies and bosses

**Local changes after version 34** · Open the comparison gallery (`proof/src/cast-motion-comparison.html`) · Watch the raffle (`proof/src/cast-motion-comparison.html#clip-4`) · Watch the Darknut (`proof/src/cast-motion-comparison.html#clip-42`) · Watch Big Octorok (`proof/src/cast-motion-comparison.html#clip-84`)

The gallery places version 34 on the left and the working game on the right. Browse 98 gameplay comparisons and 33 groups of portraits (`proof/src/cast-motion-comparison.html#99`) covering all 99 non-player rigs in the shared animation library. The portraits use a common camera, test lighting and a fixed animation clock. Their scale is chosen for review. The gameplay pairs show the actors at their in-game scale.

The three motion clips show 32 frames each at 15 frames per second. Pause, drag the frame slider or slow both sides together. The clips sample the actual controllers every four game ticks. The capture script (`proof/src/cast-clips.cjs`) uses selected saves and encounter setups to reproduce each moment.

## What changed

| Cast | Where to look |
|---|---|
| [Festival, royal court, Minish, Ezlo and miners](StoryCastMotion.md) | Pina celebrates, Zelda hands over the shield, the minister listens to the king and Ezlo pauses between syllables. Smith’s and the miners’ reactions follow their hammer strikes. |
| [Residents, shopkeepers and animals](TownCastMotion.md) | Look for distinct selling gestures, smaller hand movements near furniture, children greeting Link, and different ear and tail movements for pets. |
| [Overworld and early enemies](EarlyEnemyMotion.md) | Watch a Moblin brace, a Keese bank, a Wizzrobe prepare a shot and a Darknut bring its sword across Link’s path. The Boomerang now uses an available stun animation on both Chuchu variants. |
| [Droplets, the sky, Palace, castle and Simon](LateEnemyMotion.md) | The Blue Chuchu shows its charge, the knight’s chain follows its grip, and the Palace Darknut retains its chest and leg textures after room changes. |
| [Deepwood Shrine, Gleerok and Mazaal](FirstBossMotion.md) | Follow the Madderpillar’s tail opening, the green Chuchu’s landing, heat along Gleerok’s neck and each of Mazaal’s wrists before a slam. |
| [Big Octorok, Gyorg Pair and Vaati](LastBossMotion.md) | Big Octorok finishes its recoil. The blue Gyorg beats both fins. Vaati’s casting poses, exposed eye and wing and arm attacks distinguish the three forms. |

The surface exporter (`proof/src/cast-surfaces.py`) reads the supplied LA and EOW archives. It binds **236 material slots on 95 models** to 225 unique normal and mask pairs. Shared albedo names resolve by model. The mask stores ambient occlusion and roughness derived from smoothness where available. Missing channels use neutral values. See the asset inventory (`proof/src/cast-surfaces.log`) for the sources and the 19 extra expression textures.

The [shared animation code](../src/animation.js) gives each actor its own blink and mouth state. Words and punctuation on the current dialogue page determine the duration of a speaking gesture. A held page settles, a new page starts a fresh gesture and changing speakers closes the previous mouth. The game retains the original dialogue, advance controls and scene timing. Bob-ombs use the supplied face sequence for the live fuse, including while carried or thrown.

The town dogs now use the EOW `Dog` mesh, skin weights and native wait, fast-move and reaction clips. Cats alternate the EOW `Cat000` and `Cat001` meshes with their native idle and reaction clips; their roaming paths and Minish contact frames still follow the USA records. The eight paired views (`proof/src/eow-animal-comparison.png`) and `proof/src/eow-animal-test.cjs` check the street, upper deck and Stockwell's dog in the playable `src/` client, including reload and contact. The cats have no native walk clip in their BFRES, so their small roaming translation retains the scripted path while the native idle pose plays. The ranch cow and Mazaal keep their existing project geometry. The boss pages document the source meshes for the other composite characters. The Palace Darknut refreshes its armor texture on the first visible draw. Its first shadow can trail that refresh by one draw.

## Walkthrough review

| Subsections consulted | Design decision |
|---|---|
| Zelda Dungeon’s [Tail Cave](https://www.zeldadungeon.net/links-awakening-walkthrough/tail-cave/) and [Angler’s Tunnel](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/) | Keep both faces readable in a conversation and keep the shopkeeper’s upper body visible above the counter. |
| Puissance-Zelda’s [opening](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) and Zelda Dungeon’s [Bottle Grotto](https://www.zeldadungeon.net/links-awakening-walkthrough/bottle-grotto/) | Distinguish aiming, charging and recovery. Let the weapon and shoulders signal the next attack. |
| [La Cave Flagello](https://www.puissance-zelda.com/4-Links_Awakening/solution/107-La_Cave_Flagello), [La Cave aux Clés](https://www.puissance-zelda.com/4-Links_Awakening/solution/111-La_Cave_aux_Cles) and [Catfish’s Maw](https://www.zeldadungeon.net/links-awakening-walkthrough/catfishs-maw/) | Show the vulnerable end of a segmented enemy, the landing shadow and the crouch after a heavy hit. |
| [La Tour du Vautour](https://www.puissance-zelda.com/4-Links_Awakening/solution/120-La_Tour_du_Vautour), [Le Roc de la Tortue](https://www.puissance-zelda.com/4-Links_Awakening/solution/122-Le_Roc_de_la_Tortue), [Le Combat Final](https://www.puissance-zelda.com/4-Links_Awakening/solution/125-Le_Combat_Final) and [The Awakening](https://www.zeldadungeon.net/links-awakening-walkthrough/the-awakening/) | Use wing motion, changing eye shapes and highlights on attack limbs to separate phases, warning and vulnerability. |

The [IGN walkthrough](https://www.ign.com/wikis/the-legend-of-zelda-links-awakening-switch/The_Legend_of_Zelda:_Link%27s_Awakening_Walkthrough) was inaccessible during review. The other guides informed the presentation. The supplied USA game data and the existing encounter scripts control positions, collision and progression.

## Verification

| Check | Result |
|---|---|
| USA cartridge comparison (`proof/src/cast-design-rom.log`) | Verified the ROM against the supplied checksum. Compared 540 registered rooms, 1,021 layers and 483,203 layer cells. This checks map data independently of the release. |
| Version 34 comparison (`proof/src/cast-design-audit.log`) | Across 539 restored rooms, 760 actor and interaction records, 1,198 rigged scene roots, 1,006,936 walking heights and the same number of movement probes matched. |
| Placement (`proof/src/placement-cast.log`) | 964 restored states, 345 distinct placements and 1,049 posed actors. No central scenery intersections or overlapping pairs. A denser furniture check (`proof/src/town-cast-motion-test.log`) found no additional contacts. |
| Rig and material checks (`proof/src/cast-motion-test.log`) | Sampled 486 clips on 99 rigs at 1,944 poses and checked 91,644 skinned vertices. Verified 236 map bindings, independent facial states, speaker changes, pauses, frozen poses and fuse display. |
| Gallery in Chrome (`proof/src/cast-gallery.log`) | Loaded all 131 pairs. Tested both images together, each version separately, all three clips, 96 paired frame selections and switching back to stills. Gallery preview (`proof/src/cast-gallery.png`) |
| Gust Jar countdown (`proof/src/cast-fuse.png`) | In Dark Hyrule Castle room 17, the jar takes over the live fuse while the enemy timer stops. The castle test (`proof/src/cast-fuse-test.log`) checks the faces at ticks 80 and 140, release across the pit and expiry while held. |
| Fresh Easy ×5 replay (`proof/src/verified-cast-final.log`) | All 161 chapters in order, 160 earned starts, 370 rooms, 573,090 ticks and 27 deaths. All 391,964 sampled guidance queries had a target. The ending returned Link to his bed. Full route log (`proof/src/walkthrough-cast-final.log`) |

The first automated run repeatedly died against the Scissors Beetles in the Temple of Droplets. Three alternative sidestep distances cleared the room and the rest of the Temple from the run’s own save. The replay driver (`proof/src/run-water.js`) now steps 26 pixels to the side in that room, two pixels farther than before. The final run began again from the opening and used only saves earned along that route. Enemy health, attack timing and collision stayed unchanged.

After the held-fuse correction, the castle and ending replay (`proof/src/verified-cast-fuse.log`) continued from the same run’s Gyorg export. It produced the same final record checksum.

The room comparison samples positions at matching saves. It does not independently reconstruct every actor position at every frame from the ROM. The scripted Ezlo memory backdrop is outside the cartridge grid count. Room d19 is included in the cartridge check only. The log describes the Gyorg blank layer, the five cloud scenery sentinels and the zero-filled lookup assumption in h19_3. The gallery and targeted checks use selected poses. The route replay uses the CPU test client.

### Repeating the checks

Run from the local `proof/` directory with version 34 in `release/reference-v34` and its archived run in `src/run-v34-release`. The current staged build is newer.

```powershell
node src/cast-motion-test.cjs
$env:PICORI_RELEASE = (Resolve-Path 'release/reference-v34').Path
node --max-old-space-size=4400 src/dungeon-design-audit.cjs --cast
Remove-Item Env:PICORI_RELEASE
node --max-old-space-size=4400 src/dungeon-design-audit.cjs --cast
node src/dungeon-design-audit.cjs --cast --compare
node src/dungeon-design-rom-test.cjs --cast
$env:RUN_DIR = 'run-v34-release'
node --max-old-space-size=5000 src/character-placement.cjs '.' --detail
$env:PICORI_RELEASE = (Resolve-Path 'release/reference-v34').Path
node src/cast-motion-review.cjs
node src/cast-clips.cjs
Remove-Item Env:PICORI_RELEASE
node src/cast-gallery-test.cjs
node src/dark-enemies-test.cjs
node src/late-enemy-motion-review.cjs --held
$env:RUN_DIR = 'run-cast-final-local'
$env:PLAY_EASY = '1'
$env:PLAY_SPEED = '5'
node --max-old-space-size=5096 src/playthrough.cjs
node src/verify-playthrough.cjs
```
