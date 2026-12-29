# Melari and the Mountain Minish

Compare the USA sprites and the 3D models (`proof/src/mine-cast.html`) · Saved comparison (`proof/src/mine-cast.png`) · Forge and Wind Crest in the live chapter (`proof/src/mine-cast-scene.png`)

The mine contains Melari and seven Mountain Minish. The room’s USA entity records set each character’s position and dialogue assignment. Melari’s red-striped cap, gold horns, moustache and broad apron distinguish him from the workers with swept gold hair and red-edged green tails. Only Melari keeps a mallet raised at rest.

## Meshes and motion

The model builder (`proof/src/mine-cast.py`) reuses the Forest Minish (`proof/src/sprite_cast.py`) and the Link’s Awakening `NpcQuadrupletGreen` skeleton, leg mesh, skin weights and native idle, speech and running clips. Melari’s right arm carries the tool during those motions. The new headwear, hair, aprons and strike poses adapt the supplied USA sprite art. The new characters have one palette material each. Melari uses 1,812 triangles and the Mountain Minish uses 1,816.

The [mallet](../src/mine-cast.js) combines the capped ends of Link’s Awakening `WoodFenceSingle` with the iron band from `ObjChainIronBall`. It uses 1,024 triangles and three materials. Its grip follows the right hand. Neither the swing nor the recoil changes the NPC’s map coordinates.

The forge uses a new skeletal pose cycle based on each USA animation. Melari’s 19-frame lead-in repeats the last five poses of his loop. He starts at frame 33 and makes one silent stroke. The workers strike together at frame 35 of the scene. Melari answers at frame 61. The three smiths then keep this rhythm until the room changes.

| Smith | USA sprite and animation | Cycle | Strike frame in loop | Contact from the NPC origin |
|---|---|---|---|---|
| Melari (`proof/assets/GBA-assets/tmc-master/src/npc/melari.c`) | 26, animation 8 | 52 frames | 42 | 24 pixels east |
| Mountain Minish (`proof/assets/GBA-assets/tmc-master/src/npc/mountainMinish.c`) | 27, animation 11 | 52 frames | 35 | 20 pixels west |

## Verification

Run `node src/mine-cast-test.cjs` to check all eight spawn points, their talk handlers, idle and movement clips, and the three smiths after restoring the sword handoff. The test samples two full cycles for each smith and checks the centre of each striking face against its target at 0.53 units above the actor’s origin. The measured error must stay below 0.006 world units. The comparison (`proof/src/mine-cast.png`) shows rest, profile, windup and impact from the same viewing side as the sprite references.

The test plays the sword handoff through message group 18, entries 61 to 64, and verifies that the sparks continue during the dialogue. It also checks six timed spark bursts and four sound requests over 125 frames after a reload. Each worker produces a burst, with one shared sound for their simultaneous hits. The sparks use Link’s Awakening `CommonDamage` flash geometry and the two metallic impact sounds use `SE_PL_SHIELD_METAL` and `SE_ENE_SOLDIER_SW_GUARD`. The test captures the requests without playing audio.

Run `node src/sprite_refs/extract.cjs` to regenerate the eight reference frames from the supplied USA cartridge. To rebuild [the local model and motion bundle](../src/mine-cast-data.js), run `python src/mine-cast.py` from the local `proof/` directory using the [asset conversion environment](Assets.md#rebuilding).
