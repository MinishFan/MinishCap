# Town residents and animals

The paired views (`proof/src/town-cast-motion.png`) show version 34 on the left and the working game on the right. Each pair uses the same save, camera, speaker and frame. The camera is closer than in normal play to make the eyes, hands and small animals easy to compare.

## What to look for

| Area | Visible behavior |
| --- | --- |
| Shops, café and inn | Stockwell bows at the counter. Pita, Mama and Emma use selling gestures. Dr. Left and Stamp open their hands as they talk. Clothing tints help distinguish people who share a model. |
| Town and houses | Nearby residents look toward Link on the same level. Children greet him at different times. Expressions and gestures settle between speakers. |
| Dojos and Wind Tribe | Trainers acknowledge Link before their scripted demonstrations. The tower residents use their own clothing shades, listening and speaking motions. Gregal keeps his resting pose. |
| Minish routes | Colored leaf coats distinguish homes. The inhabitants still stand on their original worktops and paths. |
| [Tingle and his brothers](FuserRooms.md#tingle-and-his-brothers) | Each turns toward nearby full-size Link and gestures while speaking. During Kinstone pairing, Tingle throws confetti, spins and flips. His brothers crouch and sway. |
| Ranch and workshops | Malon uses a second speaking motion. Epona turns her head and swishes her tail. Cows chew and flick their ears. Syrup looks down while mixing. Rem keeps his sleep, wake and work sequences. |
| Pets and poultry | Dogs wag faster as Link approaches. Cats have a slower tail sweep. Ears twitch independently. Chicks and Cuccos dip their heads when idle. Lift, flight, landing and attack cues take priority. |

## Din, Nayru and Farore

The [three Oracle models](../src/oracle-models.js) use the farmer girl Malon’s proportions, facial expressions and 59-bone LA `NpcMarin` skeleton. Their hair and clothing distinguish them even from behind at the 47° gameplay angle. The [inn, rentals and garden house](OptionalTown.md#temple-of-droplets-town-detours) and [Carlov’s gallery](../src/figurine-models.js) use the same designs.

| Oracle | Identifying details | Figurine | Triangles |
| --- | --- | --- | ---: |
| Din | High red ponytail with a gold band, flared side locks, red dancer’s dress, bangles and crossed sandal straps | 035 | 7,101 |
| Nayru | Long blue waves, curled forelock, jeweled diadem, bell sleeves and a teal tunic over a pale blue skirt | 033 | 7,829 |
| Farore | Twin green buns, puffed sleeves, turquoise bodice, gold triangles over a petal hem and brown boots | 034 | 7,532 |

The models retain Marin’s weighted hands, face and body, with reshaped ears and a separate hairstyle and outfit for each woman. Each uses three skinned meshes and three materials. The eyes and mouth keep the native expressions. The body uses vertex colors and a small texture that controls highlights on fabric, hair, gold and gems. Each actor has her own pose. The gallery shares geometry with the town actors, so changing a figurine’s pose leaves the live character alone.

### Activities at the inn and at home

The three women have [individual routines](../src/oracle-motion.js) at the inn and after moving in. Talk to one of them mid-action and she pauses to face Link. She stays engaged through a choice, charm handoff or Kinstone fusion, even when the dialogue box gives way to the two halves. The others carry on. The garden house welcome keeps its scripted greeting and walk to the door.

| Oracle | What to watch for |
| --- | --- |
| [Din](../src/oracle-dance.js) | She alternates heel taps and sweeping arm gestures, then hops and turns once in an eight-count dance. The 4.8-second routine uses Marin’s idle and jump clips. After an interruption she starts with both feet planted. |
| [Nayru](../src/oracle-harp.js) | Her left hand steadies the harp while her right hand draws a string aside and releases it. The string vibrates between fixed pins. She sways and briefly closes her eyes. The harp animation leaves the room soundtrack unchanged. |
| [Farore](../src/oracle-reader.js) | She scans four lines, slides a hand out from under the book and sweeps a curling page over the spine. The cycle takes six seconds. |

The [harp and open book](../src/oracle-props.js) use the supplied LA `ItemSurfHarp` and `ObjBookColor` meshes. The [arm solver](../src/oracle-arm.js) positions each wrist relative to its prop. The accessories belong to the actor and have no collision or interaction of their own. The dance rotates Din’s skeleton in place. The scripts still control her position and facing. Carlov’s figurines keep their display poses.

### Checks for the Oracles

* At the inn (`h33_8`), Din, Nayru and Farore stand at (112, 72), (136, 72) and (160, 72) when all three are present. The [room regression test](../tests/room-regressions.test.cjs) checks those positions, visible spacing, floor clearance, solid actors, talk and fusion targets, shared motions and the three figurines.
* Matched 47° views also cover the east house (`h34_9`, 120, 72), west house (`h34_1`, 120, 104) and postgame garden house (`h34_11`, 120, 72). Model height allows for the different hairstyles. The room scripts still set the actor positions.
* The activity tests in `tests/room-regressions.test.cjs` follow a full dance, string movement and a page turn. They check Nayru’s dialogue and Farore’s cancelled fusion, including the return to idle and the unused Kinstone.
* The local `proof/src/oracle-animation-interactions.cjs` check compared 18 actor records, including positions, layers, script pointers and fusion data, with the supplied USA ROM. It also checked 55 message entries against the USA translation. A completed save at ×5 covered all six rental orders, 76 reloads, 90 conversations, the rental and butterfly fusions, six cancellations, 18 charm checks and six garden welcomes.
* `proof/src/oracle-animation-footprints.cjs` compared collision and interaction selection at 4,752 inn positions before and during the activities. Both matched. The comparison views and animation preview are in `proof/src/oracle-activity-views/`.

The editable Blender scene is in `proof/assets/BlenderModels/OracleTrio/Oracles.blend`. The local exporter `proof/src/oracle-marin.py` uses the Marin mesh and supplied LA textures. Comparison renders are in `proof/src/oracle-studio/` and `proof/src/oracle-cast-views/`. The playable build only needs the files under `src/`.

## Art and animation

The exporter (`proof/src/town-cast-motion.py`) reads the supplied LA and EOW archives. It adds [18 upper-body tracks](../src/town-cast-motion-data.js) to the existing skins and bones.

* LA supplies `NpcMarin/talk2`, `NpcDrWrite/open_lp`, `NpcQuadrupletGreen/appeal` and `NpcFox/talk`.
* Fourteen EOW town and child skeletons use `ask`, `talk_seller`, `think01`, `happy01` or `yes01` from the Hylian retargeting set. The export scales translations for each skeleton.
* The [pose code](../src/town-people.js) samples the added tracks above the hips. Upper-body blends leave authored steps and the root transform intact. The original mesh, weights and textured clothing remain in use. Dyes target separate coat, jacket and body materials.
* The existing dog and cat actors share the LA fox rig. Their movement distinguishes them, but their models are still shared. The [ranch cow](../src/boots-quest.js) keeps the project's existing geometry. Its muzzle and ears move independently from its contact area.

## Walkthrough references

The return to the village and the trading sequence in [Puissance-Zelda’s La prairie Oukoukou](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) move between a shop, a child, an animal and the next person in the exchange. Those handoffs inspired the seller gestures, children's greetings and alert pets. The shop and village visits in Zelda Dungeon's [Key Cavern](https://www.zeldadungeon.net/links-awakening-walkthrough/key-cavern/) and [Angler's Tunnel](https://www.zeldadungeon.net/links-awakening-walkthrough/anglers-tunnel/) were available as indexed excerpts. The supplied USA records still determine who appears, what they say and where they stand.

## Verification

The version 34 comparison (`proof/src/town-cast-motion-test.log`) covers 122 restored states in 61 occupied rooms. All 291 actor records matched the reference for position, facing, visibility and interaction data. All 131,816 movement probes matched. The test decodes the 18 new tracks and checks 2,142 pose samples for invalid bone transforms and furniture contact. It also checks that advancing these poses leaves the actor roots and random stream unchanged.

The first furniture pass (`proof/src/town-cast-motion-checks.log`) caught Sturgeon brushing a wall and the right librarian reaching across her counter. Sturgeon now keeps the seated animation and the right librarian keeps the original arm motion. Longer sampling caught Rem’s moustache touching his workbench partway through a nod. He now turns with his chin raised. The final interaction checks (`proof/src/town-cast-motion-final.log`) cover 72 rooms, 1,314 center checks, 460 poses and 17 interactions, including approaches to shop counters.

All 12 interaction and quest suites passed, including Rem’s 480 sleep and wake samples at both scales, the ten Cucco rounds, the ranch, the dojo routes, the fusion rooms and the Wind Tribe.

No new resident and furniture pairs intersected the sampled bounds. The conservative boxes still pick up Gregal lying in his bed and the hair of Scarblade, Grimblade and Swiftblade the First near decorative shields. These were present in version 34. This comparison samples specific saves and poses. It does not check every possible position of a moving NPC against the ROM.

### Repeat the checks

Run from the workspace root with the archived version 34 game at `release/staging` and the existing version 34 ending fixture in `src/run-v34-release`. The test (`proof/src/town-cast-motion-test.cjs`) compares the reference and the current source in separate processes. The review script (`proof/src/town-cast-motion-review.cjs`) renders both games in Chrome.

```powershell
node src/town-cast-motion-test.cjs
node src/town-cast-motion-review.cjs
foreach ($suite in 'town-fit','town-people','animal-collision','town-cucco','ranch-placement','rem-sleep','rem-collision','boots-quest','town-games','dojo-rooms','fuser-rooms','sky-cloud') {
    node "src/$suite-test.cjs"
    if ($LASTEXITCODE) { throw "$suite failed" }
}
```

Set `TOWN_CAST_REFERENCE` for the test and `PICORI_RELEASE` for the renderer if the archived game moves. Use `SKY_BROWSER` to select another Chromium executable.
