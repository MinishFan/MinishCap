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
