# Enemy movement from Minish Woods through the Fortress of Winds

The road, cave and fortress fights now show their intent before contact. A Keese banks into its dive, a Spear Moblin braces on the charge and the Darknut's sword crosses in front of its shield while it can deal damage.

## Reading the encounters

* [The forest approach](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) pairs spear attacks with shield timing. The Spear Moblin uses its native ready stance during the rush. The archer keeps its original bow and arrow socket motion.
* [The Bottle Grotto encounter](https://www.puissance-zelda.com/4-Links_Awakening/solution/109-La_Grotte_du_Genie) depends on telling different foes apart in a crowded room. A bat rolls into flight while a blue Stalfos dips to spring and a ranged one raises its arm to throw.
* [Key Cavern](https://www.puissance-zelda.com/4-Links_Awakening/solution/111-La_Cave_aux_Cles) distinguishes slimes and skeletons. Red slimes have their own crawl and fall. A raised spine now compresses the body. Stunned slimes wobble.
* [Face Shrine](https://www.puissance-zelda.com/4-Links_Awakening/solution/118-Le_Temple_du_Masque) puts multiple Wizzrobes together. The palms stay extended at the projectile's release, then the sleeves lower. This keeps the firing direction readable even with more than one enemy present.

The references informed pose selection only. This pass used the supplied LA skeletons, skins and tracks, retaining the project's existing character adaptations. It did not import another game's room rules, models from the web or new hit tests.

## How timing works

`src/early-enemy-motion.py` exports 21 additional clips into `src/early-enemy-motion-data.js` from the local LA sources. The two ranged attacks use the Orange Stalfos's tracks on the existing skeleton, with an export assertion on all 22 shared rest transforms. This keeps the removable skull intact.

`src/early-enemy-motion.js` samples weighted bones after normal animation. Poses read the existing encounter state. They leave the game clock, actor position, original cue, projectile trajectory, collision and attack tests in charge of the encounter.

| Encounter | Visible change |
| --- | --- |
| Woods Octoroks, field variants and golden Octorok | Mantle expands during inhalation and recoils after the shot. |
| Keese, Pesto, Crow, Tektite, Rope, Peahat and Keaton | Flight banks, leap accents, neck and ear motion and grounded reactions make the start of an attack easier to see. |
| Helmasaur, Mulldozer, Spiny Beetle, Leever, Acro-Bandit, Moldorm and Moldworm | Helmets tip forward, bodies lean or turn, tower members step out of phase and the tail plays separate segment and tip loops. |
| Cave of Flames and shared indoor actors | Bob-ombs lean into their fuse run. Beetles dip their shells, Sparks pulse, blade traps spin and Like Likes struggle around a catch. |
| Castor Wilds and Wind Ruins | The eye of the unrigged Eyegore statue lights during activation. A hit still takes priority. Armos wakes and runs using the existing encounter timer. |
| Darknut | Native guard entry and exit lead to a timed sword sweep. The right clip crosses the front at frame 45 and the left at 48.4, both sampled at 0.35 seconds in the unchanged 0.21–0.49 second damage interval. |
| Fortress of Winds | Stalfos winds up for the right attack type. The throw reaches frame 11 at release. A Wizzrobe reaches frame 27 at release. Falling hands open as the warning ends. |

The outdoor Boomerang path previously requested a missing `damage` clip on Red Chuchu and Spiny Chuchu. It now requests the supplied `piyo` stun without changing the existing stun timer.

## Shared road encounters

The [Mt. Crenel](AscentEnemies.md) and [Castor Wilds](WildEnemies.md) guides describe how to counter these attacks. The road controller owns targeting, contact, ground checks, recovery and rewards. The motion layer uses the same clocks to pose each rig. Dust uses the existing impact textures without advancing the combat random sequence.

| Watch for | How the model and attack work together |
| --- | --- |
| Keaton, Spear and Bow Moblins | A short version of the supplied sword follows the fox’s muzzle. The spear lowers before the rush. The archer turns its bow upright and draws an arrow. The live shot leaves the wrist toward the original target at body height. |
| Peahat, Crow, Keese and Pestos | Peahat banks through its turn and spins up before pursuit. Crow tilts into its dive and climbs back to the perch. Keese and both Pesto sizes react to suction. Pestos reuse the Shrine wing, eye and body markings. |
| Helmasaur, Mulldozer, Spiny Beetle and Tektite | The mask dips into the charge and bounces on impact. Rushes kick up dust. Mulldozers reuse the Shrine chevrons and horn tips. Tektites tuck their legs while the controller computes height from the red or blue jump constants. |
| Spark, Leever, Acro-Bandits and worms | The Digging Cave Spark carries a pulsing amber halo. Leever’s horns turn as it pursues. Tower members balance in sequence. Moldorm and Moldworm turn each segment along the head’s trail and release those rigs when the room closes. |

Two useful gameplay references are BeardBear’s [Spark at the wall](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=7381s) and [Mulldozers in Deepwood Shrine](https://www.youtube.com/watch?v=67JnuDtTp_Y&t=1367s). Cartridge checks use the local USA image matching `tmc.sha1` and the accompanying enemy and projectile routines. The camera, angled dagger contact, pursuit limits and bow pose adapt those attacks to the 3D client.

The local `proof/src/road-rework-test.cjs` checks the four dagger hitboxes in the cartridge, a live Trilby charge and Rupee scatter, the 14-tick Spark conversion and reload, interrupted and sustained suction, hits and recovery, and a moving Pegasus Boots charge in Castor Wilds. Set `PICORI_RELEASE` to the playable `src` directory. The old `boots-impact-test.cjs` assumes stationary charging, which fails on both sides of this update. The new charge starts 40 pixels further back so Link completes the windup before contact. The local `proof/src/road-rework-v3.png` compares nine isolated attack poses at the same camera angle in a shared outdoor test scene.

## Verification

Run the following checks from the workspace root with the local project files present.

```powershell
node src/early-enemy-motion-test.cjs
node src/early-enemy-motion-review.cjs
```

The CPU check reproduced the five gameplay samples, confirmed finite bone matrices and tested both Chuchu stun paths. At 0.35 seconds the frontmost sword vertices reached 1.65 and 2.25 world units for right and left swings with the actor fixed at the origin. Both were within 0.04 of the center line. A small lift of the wrist keeps the left sweep above the floor. The test checks the height of every sword vertex at contact.

The paired views in `proof/src/early-enemy-motion.png` use identical input, room, camera and game time in the staged v34 release on the left and the working client on the right. The Bob-omb view calls the encounter's strike, update and animation functions directly. Fortress fights run through regular ticks. The review uses local Chrome by default and supports `SKY_BROWSER`.

A separate animation pass checked finite transforms on 28 rigs across 19 sampled states. The project tests below all passed, including 58 Cave of Flames records, 44 cave spawns, the four Eyegores, Stalfos skull removal, enemy revival and roll collision.

```powershell
$tests = 'first-road','ascent-enemies','mountain-enemies','bomb-caves','flame-enemies','flame-guide','wild-enemy','wind-combat','fort-enemies','roll-enemy','enemy-persistence'
foreach ($name in $tests) {
  node "src/$name-test.cjs"
  if ($LASTEXITCODE) { throw $name }
}
```

These are focused combat checks and close-up views. They do not constitute a complete playthrough or independent verification of every original map byte.
