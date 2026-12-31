# Big Octorok, the Gyorg Pair and Vaati

> These timings and test results belong to the first motion update. See [Boss fights](BossFights.md) for the current attack cues and checks.

For the current Vaati models, see [Vaati’s attack cues and visual checks](VaatiBoss.md#art-review). The earlier comparison in `proof/src/last-boss-motion.png` covers 16 battle poses. Each row shows version 34 on the left and the first motion update on the right, with the same room, camera, attack and game tick.

| Rows | What to watch for |
|---|---|
| 1–3 · Big Octorok | The head markings brighten on the inhale. The leaf crown rocks back as the shot leaves the snout. The frozen shell has a pale edge and the center of the opened tail pulses orange. |
| 4–7 · Gyorg Pair | The red mantle flexes at its tips. Narrow eyelids open into raised eyes. The blue partner beats both fins, then a warm highlight travels down the tail before the lash. |
| 8–10 · Vaati Reborn | The wizard raises his hands and the orbiting eyes swell during the charge. The laser lanes retain their original positions. |
| 11–13 · Vaati Transfigured | Revealed red eyes swell in the attack pattern. The central eye opens when the shell is vulnerable. |
| 14–16 · Vaati’s Wrath | The wings fold and spread. A warning travels along the raised arm before the strike. The eyes pulse before the volley. |

## Art and motion

- [Big Octorok](../src/octo-boss.js) uses the supplied LA Octorok skeleton and skin. Its native `attack_ed` recoil now plays through the return to the waiting state. The leaf cluster is attached to the head joint.
- [Gyorg](../src/gyorg.js) uses the existing adaptations (`proof/src/gyorg-art.py`) of the LA Tail shell, Minigler eye and Angler teeth. Fin strokes and mantle flex leave the riding platforms, clone panels and eye anchors in place.
- [Vaati](../src/vaati-boss.js) originally used the Wizzrobe adaptation (`proof/src/sprite_cast.py`). Reborn now uses the humanoid Vaati rig for idle and casting poses. The Shadow DethI body and arm textures (`proof/src/vaati-boss-art.py`) contain BC5 surface normals, so the purple material uses those maps for relief. The split Keese wings use seven samples from the original weighted `fly_wait` motion. Removing the donor’s torso motion keeps the wings on their scripted pivots.

The supplied EOW collection has no direct counterparts for these bosses. These fights use the existing LA adaptations. The shared cast handles EOW story characters separately.

## Walkthrough references

The charge and impact in [L’Abîme du Poisson](https://www.puissance-zelda.com/4-Links_Awakening/solution/114-LAbime_du_Poisson) suggested separating the inhale and recoil. The distinct flight and wing attacks in [La Tour du Vautour](https://www.puissance-zelda.com/4-Links_Awakening/solution/120-La_Tour_du_Vautour) informed the Gyorg flight cues. The moving arms and opening eye in [Le combat final](https://www.puissance-zelda.com/4-Links_Awakening/solution/125-Le_Combat_Final) informed the contrast between Vaati’s warnings and openings. The Minish Cap USA encounter data still determines each attack.

## Verification

Run these checks from the workspace root with the supplied USA data. The comparison uses the archived version 34 starts in `src/run-v34-release/ending.json` and the client in `release/staging`. If staging changes, set `PICORI_RELEASE` to an unpacked version 34 directory. The render uses Chrome or the browser executable specified by `SKY_BROWSER`.

```powershell
node src/octo-test.cjs --check
node src/gyorg-test.cjs --check
node src/vaati-boss-test.cjs --check
node src/octo-rom-test.cjs --check
node src/gyorg-rom.cjs --check
node src/vaati-boss-rom.cjs --check
node src/last-boss-motion-test.cjs
node src/last-boss-motion-review.cjs
```

All six fight and ROM checks passed, covering phase changes, damage, reloads, rewards and the ending handoff. The comparison test (`proof/src/last-boss-motion-test.cjs`) matched boss and player state, terrain layers, and 82,800 movement and walking-height samples across 16 frames. It also checked the release pose, casting clip and wing weights. Both browser renders completed without shader errors.

The capture scenes (`proof/src/last-boss-motion-scenes.cjs`) restore battle saves, select phases and advance the actual game at 60 ticks per second with fixed random input. These are targeted regressions. They do not cover every tick, device or chapter of a fresh playthrough.
