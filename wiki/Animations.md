# Character animation

[Play](https://minishfan.github.io/MinishCap/) · Motion viewer (`proof/src/motions.html`) · [Asset assignments](Assets.md) · [Test log](Progress.md)

The motion viewer (`proof/src/motions.html`) includes **188 actor and motion combinations across 49 models**. Fifteen Link’s Awakening models supply 83 clips. [Vaati and the Minish](#vaati-and-the-minish) add 13 combinations on four adapted rigs. Echoes of Wisdom supplies eight for Zelda, 36 for the [castle cast](#hyrule-castle) and 48 for the [festival crowd](#picori-festival). Several Hylians share source clips. Ezlo’s separate GLB performance appears in the companion viewer (`proof/src/companions.html`).

The motion viewer shows the original mesh in its bind pose on the left and the selected motion on the right. Choose a model and a clip, pause, then drag the timeline to inspect a frame. The viewer repeats even one-shot actions for inspection. In the chapter these actions finish, transition into a hold or return control to movement.

*Side-by-side bind poses and native clips for Link, Zelda and Master Smith* (`proof/src/poses.png`)

## Controls and actions

| Input or event | Playback |
| --- | --- |
| WASD, arrows or click to move | Link uses `idle_bare`, `walk_bare` and `run_bare` before receiving a usable sword. With equipment he uses `wait`, `walk` and `run`. Shift runs. |
| Keyboard X or gamepad and touch B | Link performs a [forward roll](#forward-roll) in his facing direction or the direction of movement. |
| Keyboard Space or gamepad and touch Y after the assembly | `slash` runs over the existing 0.32-second attack window. The sword mesh follows its weighted bones. The hit test runs as the blade crosses in front of Link at frame 4. It checks facing, range and terrain height. |
| Hold G or LB, or hold [X with the shield equipped](ControlsReference.md#equip-an-item-on-x) | `shield_st` raises the shield. `shield_lp` maintains the stance and `shield_hold_f` plays during movement. Releasing guard triggers `shield_ed`. Before Link receives a usable sword, the sword control also raises the shield. |
| Reflected nut or frontal guard against an Octorok | `shieldhit` plays on impact. An unguarded hit can trigger `dmg_b`. |
| [Use an empty bottle](BottleCatch.md) | The native `bottle_swing` clip reaches forward at frame 4. On a catch, a cork closes the glass and the Fairy flutters inside it. |
| Conversation | The visible speaker plays its model’s `talk` clip when available. Named reactions can take priority. Nearby copies of the same model have separate skeletons and clocks. |

## Bottle swing

Select `bottle_swing` in the Playerlink viewer (`proof/src/motions.html#Playerlink`) to inspect the 35-frame pose. The game mounts the open LA `ItemBottle` on the left hand’s `itemA_L` joint. The sword and shield disappear during the swing and the lit Flame Lantern moves to Link’s hip. The catch uses the gameplay direction and floor. An eligible Fairy switches the model to `ItemBottleFairy` with a separate animated `ItemFairy` inside. The body uses the supplied glass normal map. The cork and bottle bottom stay opaque.

The paired castle views (`proof/src/bottle-motion-comparison.png`) compare version 29 with the local game after the same interaction. The motion test (`proof/src/bottle-motion-test.cjs`) checks the bottle’s clearance, the catch frame, the award, an empty swing, a reload and the return of held equipment. It compares hand positions at 1×, 2× and 5×. Both the capture (`proof/src/bottle-motion-review.cjs`) and test use a staged Fairy in room 55. Test results (`proof/src/bottle-motion.log`)

## Forward roll

Compare the source jump and roll (`proof/src/roll-poses.html`) · Pose sheet (`proof/src/roll-poses.png`)

Press **X** on the keyboard or **B** on the gamepad or touchscreen to move in the direction of the held movement keys or Link’s current facing. The roll commits to that direction and cancels a tap-to-walk destination. Hold **Shift** to run continuously.

[roll.js](../src/roll.js) adapts the somersault in Link’s existing LA `jump` clip. It plays 36 source frames over 26 gameplay frames, about 0.43 seconds. Per-frame offsets keep the skin near the ground while the gameplay root follows terrain height. Ezlo tucks back with his cuff still on Link’s head. Ordinary ground produces short dust puffs.

On open ground the roll covers about 4.22 tiles at normal size and half that at Minish size. The movement samples the same [collision mask](Maps.md#collision-and-actors) as walking at intervals of at most one cartridge pixel. A wall stops forward travel. Link cannot start a roll during dialogue, the shield tutorial, a hit reaction, a sword attack, a guard, a lift or throw, while carrying a stone or while riding a lily pad.

## Scene cues

| Scene | Motion and source |
| --- | --- |
| Home and guest room | Link sleeps, wakes, sits and climbs out with `ev_sleep_lp`, `ev_wakeup_st`, `ev_wakeup_lp` and `ev_outbed`. The exit faces the open side of the bed. Smith calls Link once and extends his hands during the sword presentation. The maid walks west, waits with her hands folded and gestures when she speaks. |
| Item handoffs | `item_get_st` raises Link’s hands, `item_get_lp` holds the pose through the message and `item_get_ed` returns to play. The held model is a separate LA prop. The broken blade uses the [fractured hilt](#picori-blade) from the chest. |
| Festival and road | Zelda gestures during the drawing and reacts to the Scrub’s shot. The shield demonstration transitions between raise, hold, impact and release. The [Business Scrub](#business-scrub) fires from its animated snout, recoils, speaks and bows. |
| Castle | The guards brace their spears and fall when Vaati strikes. Daltus gives orders and Potho reacts during the assembly. The camera follows Vaati from the south gate. He casts at the chest, then at Zelda. She trembles once, listens, then freezes on impact. Link blocks, takes the blast and later nods to the king. |
| Woods | Link looks around at Ezlo’s cry. Octoroks walk, attack, react and fall. Link uses jump and landing clips at the portal. Ezlo’s cap follows Link’s head joint. |
| Minish Village | Five Forest Minish run and jump independently during the greeting. The three speaking villagers follow the script’s sync flags, so each speaker animates on their own line. Festari speaks in the abbey and Gentari changes his gesture when he explains the four elements. Link uses the native push action to slide a crate. |

Sleep comparison (`proof/src/awake.png`) · First sword handoff (`proof/src/smith-award.png`) · Shield drawing (`proof/src/shield-award.png`) · Festival (`proof/src/animatedTown.png`)

## Zelda

Play Zelda’s clips (`proof/src/motions.html#Zelda`) · Compare the old and new models (`proof/src/zelda.html`) · Comparison sheet (`proof/src/zelda.png`) · Running pose (`proof/src/zelda-motion.png`) · Festival in game (`proof/src/zelda-festival.png`)

The princess wears the pink royal outfit from `ZeldaClothes01`. Its tiara replaces the crown previously added to Marin. The same actor appears in the opening, at the festival, on the castle road and in the ceremony and council scenes, including when restoring a checkpoint. The Castle Maid (`proof/src/motions.html#CastleMaid`) uses a separate Hylian rig.

| Scene | Game cue | Echoes of Wisdom motion |
| --- | --- | --- |
| Waiting for Link | `wait` | `wait_barehands` |
| Walking | `walk` | `move_barehands` |
| Running ahead | `run` | `move_fast_barehands` |
| Speaking | `talk` | `talk_barehands` |
| Gesturing at the drawing | `exciting` | `talk_hand_barehands` |
| Hit by the Business Scrub | `surprise_st` | `ev_surprise_st` |
| Holding the reaction | `surprise_lp` | `ev_surprise_lp` |
| Facing Vaati | `tremble` once, then `wait` during his lines | `fear_lp` limited to one cycle |

The chapter chooses the motions and eye and mouth textures to match the story beats. The initial surprise plays once before the held reaction. Petrification freezes frame 12 of `fear_lp` for the ceremony and the assembly. A stone shader converts the sampled colors to cool gray, preserving the face and dress details. Scripted positions and collision stay independent of the animated bones.

## Picori Festival

[Cast and positions](Assets.md#picori-festival) · Compare the festival actors (`proof/src/festival-cast.html`) · Festival scenes (`proof/src/festival-scenes.png`)

Each of the 23 new actors has an idle and a speaking loop. Brocco and Pina use `talk_seller`. The storyteller uses `wait01_R` and `talk01_R` to keep his cane planted. Pina has an additional `applause01` gesture for the drawing. The guard and Zelda retain their existing Echoes of Wisdom performances.

The source of these 47 actor and motion combinations is `_RetargetingHylian.bfres`. `proof/src/eow.py` matches joints and checks their parents. `proof/src/animation_export.py` transfers rotations relative to each bind pose and scales changes in translation by the ratio of hip heights. That keeps the children’s smaller proportions and preserves each character’s own mesh, skeleton, weights and textures. The game switches eye and mouth textures when the model exposes them.

## Hyrule Castle

Compare the previous and current cast (`proof/src/castle-cast.html`) · Six side-by-side poses (`proof/src/castle-cast.png`) · [Castle route](Castle.md) · Side-by-side garden views (`proof/src/castle-road.png`)

Each Hylian in the table has idle, walk and speech clips. The chapter maps each source motion to `wait`, `walk` or `talk`. The counts below include these three clips. Select an actor to play its motions in the viewer.

| Role | Echoes of Wisdom actor | Joints / meshes | Clips | Additional native motions |
| --- | --- | --- | --- | --- |
| King Daltus (`proof/src/motions.html#CastleKing`) | HyruleKing | 61 / 7 | 7 | `order_st`, `order_lp`, `surprised_st`, `surprised` |
| Minister Potho (`proof/src/motions.html#CastleMinister`) | MinisterLeft | 53 / 9 | 6 | `surprised_st01`, `surprised_lp01`, `surprised_ed01` |
| Guards (`proof/src/motions.html#CastleGuard`) | HylianSoldier000 | 42 / 7 | 8 | `move_fast`, `wait_spear`, `salute`, `down_st`, `down_lp` |
| Castle Maid (`proof/src/motions.html#CastleMaid`) | HylianF020 | 51 / 6 | 3 | Uses `wait03`, `move01_F` and `talk01` |
| Master Smith (`proof/src/motions.html#MasterSmith`) | HylianM030 | 39 / 6 | 6 | `talk13`, `talk07` and `surprised_st01` |

Compare the Castle Maid and Master Smith (`proof/src/maid-smith.png`) · [Check their positions and dialogue](Castle.md#castle-maid-and-master-smith)

Both actors use the shared Echoes of Wisdom Hylian motion bank with their own joint lengths, skin weights and facial textures. Smith uses `wait02`, `move02` and `talk02` for ordinary scenes. He plays `talk13` once for the call to Link. The sword handoff uses the open-handed `talk07` gesture while Link’s original item animation presents the sword. Smith reacts to Link’s arrival at the assembly with `surprised_st01`.

The king’s crown, the minister’s book and the soldiers’ spears are part of the original skinned meshes. Potho uses the book-carrying minister because the robes and glasses suit the adviser’s role. These are casting choices for the Minish Cap scenes. The game keeps the original character names and dialogue.

The festival guard and all castle soldiers use the same source model. Each has a separate skeleton and animation clock. For Vaati’s attack, `wait_spear` braces the weapon, `down_st` plays the knockdown and `down_lp` holds the fallen pose. During the assembly, the king steps forward to speak, Potho reacts to the proposal, and the soldiers salute, turn and run south on the king’s order.

[Castle choreography](../src/castle.js) uses the USA script distances and positions for the chest procession, guard ranks and assembly. The soldiers use the native walking clip while escorting the chest. The chest and sword move in sync with them. The salute timing is adapted for the 3D scene. During the knockdown, each guard travels four tiles outward as the native fall plays. The [clearance check](Castle.md#guard-clearance) includes their spears and Vaati’s animated cloak.

### Business Scrub

Play all six motions (`proof/src/motions.html#BusinessScrub`) · Compare poses (`proof/src/business-scrub.png`) · [Shield interaction and dialogue](Castle.md#business-scrub)

Deku010 has 25 joints and three skinned meshes. The castle exporter (`proof/src/castle.py`) fits the shared Deku motions to this rig. The bank has no nut-spitting clip. Its `drink` animation includes a snout puff that works for the shot. [Combat](../src/combat.js) samples the release pose before placing the projectile just beyond `mouth_b`, along the axis from `mouth_a`. The two Woods Octoroks retain their own attacks.

| Moment | Game clip | Echoes of Wisdom source |
| --- | --- | --- |
| Watches the road | `wait` | `wait01` |
| Puffs up | `attack_st` | `drink` frames 114–133 |
| Fires and recovers | `attack_ed` | `drink` frames 133–162 |
| Reacts to the reflected nut | `damage` | `surprised_st01` |
| Apologizes | `talk` | `talk01` |
| Bows during the scripted 60-frame pause | `bow` | `thanks01` |

Both sections of `drink` play once and share frame 133. The exporter keeps the source frame ranges in the bundle for the motion viewer.

On the castle road, the Scrub rises slightly, its eyes brighten and its snout glows before the seed leaves. Raise the shield as it fires. A gold flash marks the return. The [tutorial](../src/combat.js) keeps the first seed slow enough to practise. Missing it costs no health. The prompt follows the current shield and attack bindings. The lift follows the USA prologue offsets at `0xD1A3E` and leaves the Scrub at (584, 491), the position recorded at `0xF7DA0`.

The [five hostile merchants](../src/road.js) in the Trilby bottle room, two Mt. Crenel caves, Business Scrub shop and northern Castor Wilds cave duck if Link gets too close. Stand three or four tiles away, face them and hold the shield. They watch Link for a second, adjust their aim every 16 ticks, then commit to the shot. An unblocked hit costs a quarter heart. Once a reflected seed hits the merchant, the shop remains open on reload.

The USA `businessScrub.c` routine supplies the 40, 80 and 88 pixel range checks, 60-tick aim and 80-tick pause. The seed speed at `0x13214C` is three pixels per tick. The game adapts the return path to the angled 3D shot and uses a lowered pose when the Scrub ducks. It keeps the original merchant positions, prices, dialogue and flags.

## Vaati and the Minish

Compare the sprites and models (`proof/src/sprite-cast.html`) · See the previous cast, replacements and action poses (`proof/src/test.html#cast`) · [Source meshes and GLBs](Assets.md#vaati-and-the-minish)

Select a character to inspect a motion frame by frame. The original LA actors remain available in the motion viewer for comparison.

| Character | LA rig | Clips | In the chapter |
| --- | --- | --- | --- |
| Vaati (`proof/src/motions.html#Vaati`) | EnemyWizzrobe | `wait`, `walk`, `popup`, `shot`, `vanish_st` | His 30-frame walk adapts NpcMarin’s stride to the robed rig. The ceremony uses the walk. The viewer also offers the older popup. |
| Forest Minish (`proof/src/motions.html#ForestMinish`) | NpcQuadrupletGreen | `wait`, `run`, `talk` | The greeting script controls each villager’s path, jump and facing. Individual skeletons keep their gestures independent. |
| Festari (`proof/src/motions.html#Festari`) | NpcRaccoon | `wait`, `talk` | His mitre follows his head as he speaks. The abbey script moves him one tile east to clear the passage. |
| Gentari (`proof/src/motions.html#Gentari`) | NpcOwl | `wait`, `talk`, `serious_talk` | The needle stays planted as he gestures. The map scene switches to `serious_talk`. For the [second audience](Village.md#return-to-minish-village), a short weight shift over the owl’s idle pose animates each step along the scripted path. The owl has no walking clip. |

The elders’ idle motions use a smaller sway to accommodate their tall hats. During gameplay all four characters blink. Vaati and the Forest Minish also move their mouths while speaking. These facial movements run in [animation.js](../src/animation.js) independently of the exported skeletal clips.

### Humanoid Vaati

The local `proof/assets/BlenderModels/MinishCast/VaatiStudio/` folder holds the editable character and review files. Open `Vaati-turntable.html` to rotate the model and play the idle, walk and casting clips. `Vaati-animated.blend` has the 38 original joints plus six cape joints, all five actions on the timeline and separate Blink and Talk shape keys. The one-handed pink flame in the studio portrait illustrates the supplied sculpture. The game retains the two-handed cast and purple magic.

The cape hangs close to Vaati’s back at rest. The clasp and shoulders stay pinned while the lower folds, lining and embroidered eye follow his steps. Three joints across the middle and three at the hem carry the motion in each exported action. In the game [mantleMotion](../src/animation.js) also responds to travel and turning. Each actor has its own damped springs. The hem trails the middle, lifts as it swings out and settles after a stop. A teleport clears the previous motion.

To check the motion locally, view the turntable from behind, change from Walk to Idle and turn the model. Compare the static profiles in `studio-review/Vaati-side-by-side.png`. The local `proof/src/vaati-art-drape-check.cjs` test covers travel, stopping, a quarter turn, settling and teleporting at 20, 30, 60 and 120 fps.

The castle comparison matched Vaati’s position, facing and original animation frames across 1,557 simulation ticks. During that sequence and 378 additional movement checks the lower folds stayed clear of his hands, sleeves, tunic, belt, legs and sandals. The disappearance still carries the whole character through the floor. See the six-second comparison in `proof/src/vaati-art-motion/pass2/motion.png`. Reopening the animated Blender project confirmed that all six cape joints move in each of the five actions across the 403-frame timeline.

The [castle](Castle.md) and Ezlo’s memory use the same head, robe and cap. The ending uses the cap on its own. Carlov’s figurine 005 uses the updated model. Reborn uses the wizard’s head and casting rig with a separate mantle. See [Vaati’s three forms](VaatiBoss.md) for the attack cues and combat tests.

The local export check sampled 257 poses and checked the visible eye at 0°, 20°, 35° and the 47° gameplay angle. The comparison against the previous character in the same client matched 221 actor placements and 5,525 collision checks across 15 scenes. The gallery check rotated figurine 005 through 13 positions and switched back to its original portrait. Matched captures are in `proof/src/vaati-art-review/pass3/`.

## Picori Blade

Compare the sealed chest, break and handoff (`proof/src/picori-blade.png`) · Ceremony (`proof/src/test.html#16:58`) · Assembly gift (`proof/src/test.html#5:53`)

The sword exporter (`proof/src/sword.py`) splits the LA `ItemSwordLv2` blade along a shared edge. It shapes a jagged fracture and closes each cut face. The two pieces use one texture and 978 triangles together. Before the strike they align as one sword, with the point inside the chest and the grip and upper blade above the lid.

[The ceremony](../src/sword.js) lowers the chest onto the platform with the blade in place. When Vaati strikes, the hilt spins east, bounces and settles outside. The tip falls into the box as the original `ObjTreasureBox` opening clip moves the lid and chest. The split and the hilt’s path are adapted for the scene.

The assembly (`proof/assets/GBA-assets/tmc-master/data/scripts/cutscene/introAssembly/script_Npc4EIntroAssembly.inc`) awards item 53. Link holds up the same hilt and fractured edge seen at the ceremony. The [inventory](../src/inventory.js) displays **Broken Picori Blade** in its own slot. Smith’s Sword remains the weapon used in combat.

## Ezlo and the Octoroks

Animated comparisons (`proof/src/companions.html`) · Inventory portrait (`proof/src/ezlo-inventory.png`) · Shield block (`proof/src/octorok-volley.png`)

*Link with the original cap and Ezlo, followed by a ground reaction and the Octorok attack* (`proof/src/companions.png`)

### Two versions of Link

[ezlo.js](../src/ezlo.js) builds `PlayerlinkEzlo` by duplicating the LA skinned meshes at runtime. Both costumes use the same live skeleton, eye and mouth changes, sword and shield. The original `arm__low__MI_body` contains 1,473 triangles. The copy keeps the 1,004 sleeve triangles below the gap at bind-space Y = 0.67 and removes all 469 cap triangles. The original geometry stays intact for the early chapters.

The supplied Exelo scene (`proof/assets/BlenderModels/Exelo-ThreeJS/assets/Exelo.glb`) contains the 5.5-second performance *La colère d’Exelo*. The loader takes only the Bonnet group from the offline copy. A Three.js animation mixer drives its neck, head, eyes, crest and beak. The beak rests at source frame 16, cycles through frames 21–42 while he speaks and follows the original performance for outbursts. The eyes and neck move independently between lines.

During the rescue, the brim rests on the ground. Ezlo lifts his face and reacts to each hit. His third pursuit ends in an arc to the animated head joint. The bonnet settles against the hairline as the game switches meshes. The same setup works at Minish size. The [inventory](../src/inventory.js) uses another skeleton and mixer so inspecting the outfit keeps the game paused. Chapter replay selects the outfit from story progress.

Compare the fit in six views (`proof/src/ezlo-fit.html`) · Saved comparison (`proof/src/ezlo-fit.png`)

The worn bonnet uses a scale of 0.875, down from 0.955, making it about 8.4% smaller on Link’s head. The ground version keeps its previous scale. Both use a slimmer body and neck. The fit adjustment narrows each cross-section by up to 23% around its own centre, leaving the brim and head joints intact. The original morph movements still drive the pose. The game recalculates surface normals for the narrower mesh and its animated shapes.

### Enemy attacks

The [Woods Octoroks](../src/combat.js) fire at Ezlo in the order scripted by `script_Npc4EEzloCutscene.inc`. The first pair of shots comes from the right and then the left. The second pair reverses that order. Once Link can fight, watch for the brightening red mantle and snout. The aim locks during `attack_st`. Step sideways, face the rock and raise the shield, or slash the incoming rock. A deflection flashes and knocks the rock harmlessly away. A hit removes **a quarter heart**. Dying returns Link to the rescue trigger, restores both Octoroks and clears incoming rocks.

In Video Game Galaxy’s footage, the Octoroks [face Ezlo during dialogue](https://www.youtube.com/watch?v=btT_2gRbe88&t=1170s), [both face south at the start of combat](https://www.youtube.com/watch?v=btT_2gRbe88&t=1185s) and [advance south independently](https://www.youtube.com/watch?v=btT_2gRbe88&t=1187s). The USA cutscene records at `0xF4D80` and `0xF4D90` match the type 2 combat records at `0xF51F0` and `0xF5200`. The two script actors face inward. `Octorok_Initialize` sets type 2 to animation state 2, facing south.

The browser keeps the staggered opening volley. Each Octorok pauses for 24–80 ticks, including recovery, then sets off south if Link is still below it. Later walks follow a cardinal direction toward Link. Each walk lasts 30, 60 or 90 ticks (`0xCA170`) at 0.375 pixels per tick (`0xD34F8`). The Octorok checks its facing again before shooting. The final aim uses the browser’s free-angle direction. The spinning Link’s Awakening rock leaves at the start of `attack_ed`, travels 2.5 pixels per tick (`0x13211C`) and drops after 48 ticks.

Local checks in `proof/src/rescue-combat.cjs` compare both scripted and combat records against the supplied USA cartridge. They exercise the change of facing, first steps, Woods volley, blocking, death, rescue, merchant mouth positions, all five shop unlocks and reloads. `proof/src/castle-test.cjs` covers the tutorial, miss, retry, apology and escort. The paired review at `proof/src/rescue-pass2.png` shows thirteen poses in the Woods, on the castle road and at Mt. Crenel.

## Lifting and destruction

Jar interaction comparison (`proof/src/jars.png`) · [Controls](Deepwood.md#clay-jars) · Jar tests (`proof/src/jar-test.cjs`)

For a small jar, Link uses the existing `push`, `carry`, `idle_carry` and `throw` clips. The jar follows the hand joint, spins in flight and casts its own shadow on the ground. [effects.js](../src/effects.js) splits the triangles of ObjDungeonPot into six ceramic fragments using the jar’s texture. They scatter, bounce and disappear after a sword hit or landing.

Compare the actions in Edge (`proof/src/test.html#actions`) · View the captured sequence (`proof/src/actions.png`)

*Sword contact, lifting, carrying, throwing, shattering, cut leaves and an Octorok defeat* (`proof/src/actions.png`)

[rocks.js](../src/rocks.js) keeps the original `ObjRock` mesh visible throughout the action. The 30-frame `carry` clip lifts it using the animated `itemA_L` socket. When Link moves, the waist and legs use `walk` while the upper body plays `idle_carry`. Sword and shield stay hidden until he finishes the 18-frame `throw`. The stone releases at frame 3, spins about its centre and follows a gravity arc. A thrown rock can hit an Octorok, hit a wall or land on the terrain. The shadow tracks the surface below.

[effects.js](../src/effects.js) animates the pieces left after a hit. Cut foliage scatters six leaves from ObjGrass. Rock impacts spin six pieces of ObjRock with dust and a short bounce. Octoroks play the LA `dead` clip over 0.42 seconds and shrink into a violet burst during the last 0.14 seconds. A smaller effect plays when a projectile breaks. Impacts reuse the supplied CommonDamage geometry. Dust, gravity, blend timing and the final collapse are adapted to the 3D game. Pausing freezes these effects. They expire in under a second and are cleared on room changes.

## Building the bundle

The source files are local BFRES models under `proof/assets/LA-Assets/region_common/actor` and `proof/assets/EOW-Assets/region_common/actor`. To change the selection, edit `actions` in `proof/src/animation_export.py`, `motions` in `proof/src/zelda.py` or `cast` in `proof/src/castle.py` and `proof/src/festival.py`. Run from the Minish workspace root with NumPy and the image codecs in src/deps.

```powershell
$python = 'C:/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe'
& $python src/convert.py
& $python src/animation_export.py
& $python src/sprite_cast.py
node src/export-cast.cjs
& $python src/zelda.py
& $python src/castle.py
& $python src/festival.py
& $python src/sword.py
& $python src/effects.py
```

1. `proof/src/rig.py` reads FSKL joint hierarchies, inverse bind matrices and mesh influences. It resolves the matrix palette and keeps up to four weights per vertex.
2. `proof/src/clips.py` decodes FSKA bone tracks and evaluates their cubic curves at each source frame. The exporter checks vertex order against library.js, converts rotations to quaternions and packs constant channels once.
3. [animation-data.js](../src/animation-data.js) contains the LA skeletons, weights, sampled clips and selected face textures. [zelda-data.js](../src/zelda-data.js) adds Zelda’s nine meshes and corresponding animation data. Her exporter matches all 78 costume joints by name to the main actor and verifies their bind transforms before sampling clips. [castle-data.js](../src/castle-data.js) contains six actors. The king, minister and guards carry their clips in their individual BFRES files. The maid and Smith use `_RetargetingHylian`. The Business Scrub uses `_RetargetingDeku`. [festival-data.js](../src/festival-data.js) stores the Hylian meshes and retargeted clips. The Echoes of Wisdom exporter (`proof/src/eow.py`) stores normalized skin weights at 16 bits. The LA models use eight. [animation.js](../src/animation.js) interpolates at render time using a 60-frame-per-second clock, compensates for inherited joint scale and blends transitions. Each instance has its own Three.js skeleton. Mesh buffers and decoded tracks are shared.
4. [chapter.js](../src/chapter.js) controls script destinations and cues. [game.js](../src/game.js) supplies movement, controls and equipment. [combat.js](../src/combat.js) handles the sword, attacks, deflection and damage. Travel uses the existing ROM coordinates and collision grid. The bed exit transfers the final hip displacement to the actor once before the scripted walk resumes.

## Verification and limits

The opening route check compared 58 playable states with their saved versions from Link’s bedroom through the Deepwood Shrine entrance. It checked scenery counts, visible residents and their positions, solid actors, enemies and lily pads. Temporary impact effects were excluded. [Smith](Castle.md#castle-maid-and-master-smith) now stays at his sword handoff mark on reload. In the Barrel House, the Forest Minish at (192,72) appears as soon as the Jabber Nut presentation ends. The check confirmed his first conversation (33:61) and all five crates kept their positions. Local checks and matched views are in `proof/src/handoff-opening.cjs` and `proof/src/handoff-opening-pass1.png`.

The route test (`proof/src/test.js`) recorded **119 distinct model and clip combinations** while advancing 284 pages through 26 rooms. It checks all 36 castle motions, the guards’ formation and dismissal, the restored king and minister, all eight Zelda motions, the royal outfit, the frozen pose, guarded walking, guard release, sword attacks, both movement modes, item sequences, NPC reactions, spellcasting and enemy defeat. The chapter test also reloads the assembly and compares every joint rotation and the stone face material, then rewinds to the living princess. A separate pass checks that copies use independent bones and that all 233 combinations including the shrine variants produce finite skinning matrices at the start, midpoint and end. Run in the browser (`proof/src/test.html`) · Result (`proof/src/deepwood.png`)

Clip choices, blends and gesture timing are adapted to the Minish Cap chapter. The game selects original eye and mouth textures for several characters using timed cues. It does not interpret all material animation tracks. Models without a walk or run clip can keep an idle pose during scripted travel. The separate Ezlo clip is checked through its neck and beak deformation, hit reaction and change of parent. The ground pose and mount arc are adapted for the 3D models. The browser test checks playback and game state, and cannot establish frame-for-frame visual parity.

## Deepwood Shrine

Compare the six enemies (`proof/src/shrine-fight.html`) · Boss poses and sprites (`proof/src/shrine-fight-game-test.png`) · [Playthrough checks](Deepwood.md#rebuilding-and-tests)

The enemy exporter (`proof/src/shrine-fight.py`) prepares eight skinned variants and 47 clip entries from the supplied LA actors. [Combat](../src/shrine-fight.js) drives movement, attack windows, stun, capture and defeat. Pestos can be inhaled and fired. Sluggulas drop from above, Mulldozers charge and Puffstools jump and spread dust. Removing a Puffstool’s dust exposes it to sword damage.

Madderpillar’s six trailing parts follow distances along its recorded path. A sword hit to its head starts a 71-frame stagger. The open tail takes damage for two seconds before the rush. Big Green Chuchu’s base narrows under suction. The head follows the tilt and becomes vulnerable after the fall. The three phases take two, three and two successful sword hits. The intro includes the exterior approach, falling debris and landing. Defeat leads into the [element presentation](../src/shrine.js), the Heart Container and the exit portal. The animator uses supplied clips and code-driven poses, with independent attack positions for the tail and head.

## Road to Mount Crenel

[Link’s equipment](../src/road-items.js) uses the [supplied LA models and motions](Assets.md#road-to-mount-crenel). The USA sword and bomb scripts supply the charge and fuse durations.

* **B** takes out a live bomb or lifts a nearby lit one. **B**, **E** or **Space** throws it. **Shift+B** sets one down. The native `carry`, `idle_carry` and `throw` clips track the left hand until release on frame 3. Flight uses the live floor height and collision mask. The bomb bounces on landing. Up to three may be lit at once.
* The fuse runs for 150 frames, then flashes for another 80 at 60 Hz. Picking up a bomb preserves the remaining time. Nearby bombs ignite in succession. A close explosion hurts Link even with his shield raised. Room transitions clear live projectiles. Ammunition persists.
* **Hold Space**, or hold the attack button, during sword training or after learning the skill. After the ordinary slash, Link charges for 80 frames. `slash_hold_st` leads into `slash_hold_lp` or `slash_hold_f` while moving. Release after the chime for `slash_hold_ed`. The trail follows `itemA_L_top` and the circular hit occurs once at frame 7. Swiftblade’s demonstration uses the same clips without inflicting damage or passing the lesson.

[Road combat](../src/road-enemies.js) starts actors at USA room coordinates (`proof/src/crenel_rom.py`). Octoroks spit rocks. Spear Moblins lower the weapon in `attach_R` and keep it through the charge. Bow Moblins release arrows from the drawing hand. Face incoming projectiles and hold **G** to block them. Chuchus and Tektites jump, Spiny Beetles rush, and Peahats and Small Pestos dive. Defeated enemies play their native death motion and leave a brief burst. Low bomb stocks receive five more bombs on a kill. The two Mount Crenel boulder columns use separate falling hazards.

Enemy pursuit distances, attack spacing and boulder trajectories are gameplay adaptations. Enemies stay close to their spawn points, pause during scripted conversations, give Link time to enter each room and stay inactive at Minish size. The headless regression (`proof/src/road-items-test.cjs`) exercises the actual controls, timed explosions, guard, damage, replenishment, the lesson animation, a spin against an enemy behind Link and all seven attacking enemy types. Run `node src/road-items-test.cjs` from the workspace root.
