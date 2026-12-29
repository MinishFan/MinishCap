# Story cast and festival performances

Compare 15 views with version 34 (`proof/src/story-cast-motion.png`) · Native clip list (`proof/src/story-gestures.log`) · Position and pose checks (`proof/src/story-cast-motion-test.log`)

## What to look for

The [opening and village visits](https://www.puissance-zelda.com/4-Links_Awakening/solution/76-LIntroduction) in Puissance-Zelda’s *Link’s Awakening* walkthrough make a useful distinction between the character offering equipment and the one who stops to explain the route. The [Prairie Oukoukou trading sequence](https://www.puissance-zelda.com/4-Links_Awakening/solution/110-La_Plaine) follows a series of short conversations around a prize and a handover. The festival uses that idea to make the giver, speaker and listeners easy to pick out in a crowd.

| Scene | Animation | Source |
| --- | --- | --- |
| Picori Festival | The storyteller pauses to think. One child shakes her head while another celebrates. The guard salutes as he talks and Pina celebrates the drawing. | EOW Hylian and soldier rigs |
| Shield handover | Zelda extends her hands, then nods on her next line. | EOW Zelda, clothed princess rig |
| North Hyrule Field and guest room | The Business Scrub trembles before his scripted bow. The Castle Maid greets Link. | EOW Deku and Hylian rigs |
| Royal assembly | Daltus considers Smith’s words, then speaks with one hand raised. Potho listens to the king. Smith gestures when explaining the map. | EOW king, minister and Hylian rigs |
| Forest Minish and abbey | Two villagers alternate between calling out and presenting. Festari laughs during his post-shrine exchange. | LA NpcQuadrupletGreen and NpcRaccoon |
| Ezlo | The beak alternates short and sustained syllables. A new page starts a fresh syllable while the blink and neck movement carry on. | Supplied Exelo animation |
| Melari’s Mines | Melari and his assistants look into each hammer stroke. The hot flecks fan out from the contact and fall away. | Existing skinned forge clips and impact meshes |

## How it works

The exporter (`proof/src/story-gestures.py`) reads the supplied LA and EOW BFRES banks, checks their parent hierarchy and packs 16 gestures for 13 models. The [pose code](../src/story-cast-motion.js) selects those clips by speaker, listener and USA message ID. It blends from the spine up to the last joint before the waist subtree. Root translation, feet, script facing and collision probes keep using the ordinary game state. Nearby actors can glance at the speaker and back to Link. Festival guests use their original speaker assignment even when several share one name.

Special cutscene cues retain control over the skeleton, including Vaati’s spells and Zelda’s stone pose. During forging, head movement follows the existing strike frames of 42 for Melari and 35 for the assistants. The hammer socket, sound and impact origin keep their original timing. [Ezlo](../src/ezlo.js) uses the same bonnet through the transition from ground to head.

## Verification

* `node src/story-cast-motion-test.cjs` compared 15 scenes, 221 actor placement samples and 5,525 movement queries with version 34 in `release/staging`. It compared the USA message IDs, root transforms, clip names, animation frames, visibility and contact radii. All matched. Separate dialogue samples checked 37 story rigs and all 16 gesture tracks, including stationary feet and finite head transforms.
* `node src/story-cast-motion-review.cjs` uses the same scene script (`proof/src/story-cast-scenes.cjs`) and camera framing on both sides. Set `SKY_BROWSER` to the Chrome executable to reproduce this capture. The close-ups retain the 47° elevation and turn around the storyteller, Scrub and Ezlo to show faces obscured by Link or Zelda. The test visits selected checkpoints and stages the dialogue explicitly, including Festari’s post-shrine line. Each picture samples a single instant.
* The story checks (`proof/src/story-cast-motion-checks.log`) cover the castle entrance and spells, the raffle, the maid and assembly, guard clearance, all eight mine NPCs, Ezlo’s remount, village passages and the early route. Rapid page advances in Ezlo’s joining speech exposed a pause left over from the previous page. Starting a new jaw phrase on each page resolved it.

These are checks against the existing USA placements and game scripts. Sampling nearby walkability verifies that those queries stayed consistent. It does not measure mesh clearance at every animation frame in every room.
