# MinishCap development instructions

## Repository layout

Edit the playable game in [src/](src/) and maintain player guides, implementation notes and verification results in the [wiki](wiki/README.md). Start with the [local launch instructions](README.md#run-locally) and the [development index](wiki/Development.md).

Keep the local `proof/` folder out of Git. It contains original assets, review images, comparison HTML, test captures, tools, saves and release archives. Older instructions refer to `assets/`, `release/` and `sites/` under that folder. Historical test scripts and the original development sources live in `proof/src/`. A fresh clone includes the playable client and documentation.

## Gameplay and asset requirements

Dialog and story must be a perfect match from the previous game on Gameboy.
The idea is to build a revamped version working on multiple platforms (browser based)

Use the supplied MP3s in `proof/assets/The Legend of Zelda - The Minish Cap OST/` for the soundtrack, including the Ocarina. Match them to the USA music cues. Use LA-Assets first for 3D models and sound effects.
If necessary you can build 3D models in Blender.
- Units: metres. Origin at the base centre. Forward is -Y
- Budget: [2,000] triangles per prop. Boss monsters may use up to 8,000 triangles and may be recreated when needed.
- Max 3 materials, flat colours unless I say otherwise
- Bevel hard edges, apply modifiers before export
- After every change: render the same view as the reference, side by side with it
- Max 3 fix rounds, then stop and show me
- When I correct you, the correction goes into this file

Use the actual extracted meshes and textures from LA-Assets before creating any substitutes, including scenery, props and NPCs. Do not silently replace available assets with procedural stand-ins.
Maintain the Markdown wiki in ./wiki as implementation and verification progress.

Use LA-Assets meshes and textures for 3D scenery. Keep the USA ROM grids, collisions and NPC coordinates authoritative. Use the GBA background images only as comparison references.

Use each character's LA-Assets skeleton, skin weights and native animations for movement, combat and cutscenes when available. Keep script positions and gameplay collision independent of bone animation.

Keep Link’s original mesh for early chapters and use a separate duplicate with its green cap removed when Ezlo joins. Animate Ezlo from the supplied Exelo clip on the ground, while worn and in the inventory. Give enemies visible attacks that can actually hit the player.

Use terrain and deck heights for characters, shadows and interactions. Avoid plain cubes as scenery or props. Swords cut foliage. Link must lift and throw loose rocks to break them. Show visible destruction animations for foliage, enemies and rocks.

Use the supplied Echoes of Wisdom princess model, textures, skeleton and animations for Zelda in every chapter and restored scene. Keep Ezlo's worn bonnet fitted close to Link's hair, with a slimmer body and neck.

Use the supplied Echoes of Wisdom models, textures, rigs and native motions for King Daltus, Minister Potho and Hyrule’s guards. Keep these roles separate from festival visitors and preserve the cast when restoring a chapter.

Use Echoes of Wisdom models and animations for the entire Picori Festival crowd. Preserve each USA ROM position and dialogue assignment, including the children who move after the raffle. The Picori Blade pierces the chest and breaks into two pieces. Award the exterior hilt as a separate inventory item at the assembly. Keep Link’s forward roll distinct from running.

Model Vaati, the Forest Minish, Festari and Gentari after their USA GBA sprites. Adapt existing 3D assets first. New character geometry is allowed where the available art does not fit. Keep their movement and dialogue tied to the original scripts.

For Hyrule Castle, start story events on approach and walk actors from their current positions. Stage arriving characters before the room fades in. Keep Zelda following Link after the reflected nut and across the garden entrance. Have Vaati walk from the south map entrance with the camera following him. Aim his first spell at the carried chest after it lands. Play Zelda's reaction once and let her listen during Vaati's lines. Place the Castle Maid in the guest room before Link wakes.

In the original Hyrule Castle, give the walls continuous blue-gray stonework, light capstones and a darker base. Keep the drawbridge, garden paths, side doors, stairwells and patrols visible at 47°. Check the opening scenes and the return visit separately. Keep Dark Hyrule Castle’s appearance independent.

In Dark Hyrule Castle, distinguish blue-violet wall caps from walkable floors. Keep the eye frieze, green flames and purple shadows. At 47°, leave the basement stairs, Minish prison passage, grates, tower doorways and sanctuary exit visible. Preserve both USA collision layers and all transfers.

Throughout the other dungeons and caves, give solid walls a distinct top and a shaded base using each area's own stone, timber or ice. Keep paths, stair treads, Minish gaps and breakable seals visible at 47°. Compare matched views and check both USA layers, walking heights, puzzles and room transfers.

In dungeons and caves, fit rocks, railings and pillar bases to the blocked portions of tiles. Light upper walks and shade the passages beneath them. Keep upper obstacles on their own floor on either arrival. Remove soil edges and bomb seals with the obstacle. Check the camera at Link’s displayed scale, including enlarged Minish rooms.

In houses, shops and other furnished interiors, distinguish the wall tops from the floor with the local timber or stone finish. Keep the near doorposts low enough to see Link at 47°. Check the stairs, counters, ladders and Minish openings at their playable scales. Preserve the USA layers, furniture masks and each resident’s position and interaction across story states.

Mark blocked half-tiles beside indoor counters, furniture and stairwells with visible scenery. Give raised shelves, rafters and workbenches a clear lip at each drop. Keep the ladder openings and lower paths clear in each quest state. Compare walking heights, both USA collision layers and NPC positions before and after the change.

Keep the café bucket on the solid brace west of the apples and the host reachable from the south side of the counter. Check conversations from floor connected to an entrance. Preserve the USA furniture masks and NPC positions.

Knock the castle guards far enough outward to keep their fallen bodies and spears clear of Vaati’s walk and second spell toward Zelda. Check the animated meshes throughout the sequence and preserve Vaati’s scripted positions.

Use the supplied Echoes of Wisdom models, textures, rigs and animations for the Castle Maid and Master Smith. Preserve their original positions and dialogue in the workshop, guest room and assembly, including restored checkpoints.

Use the supplied Echoes of Wisdom Deku Scrub model and motions for the Business Scrub. Keep its original North Hyrule Field position, shield interaction and USA dialogue, including on chapter reload. Keep the two Woods Octoroks separate.

An ordinary heart restores one heart, capped at Link’s maximum. Only a Fairy, a Piece of Heart (Quarter Heart) or a boss Heart Container grants a full refill. Apply a Heart Container or a fourth piece to the maximum before healing.

Small clay jars can be pushed, lifted and thrown. They shatter on landing or on sword contact. Keep large puzzle pots available for pushing and pulling, and keep loose rocks resistant to sword strikes.

Let Link lift a grounded regular or Remote Bomb with Interact, carry it, set it down or throw it again. Spend ammunition only when taking out a new bomb. Keep a regular bomb’s fuse running through every lift, carry and throw. Keep a Remote Bomb armed until detonation, even with an empty bag.

Keep changes local between releases. Only rebuild the release or update the ChatGPT Site when I request a new release.

At the Deepwood Shrine entrance, use low carved stone borders on both sides of the steps. Close exposed pillar tops and remove overlapping faces so the interior never shows through.

Carry the entrance’s carved stone style through Deepwood Shrine’s pillars, stairs and walls. Keep both USA tile layers, collisions, walking heights, stair exits and puzzle positions unchanged.

Use the same carved stone style for the shrine’s flooring, gates and pushable blocks. Preserve the USA layout, collision, door conditions and puzzle logic.

Keep runtime resources with the playable project under src/ and documentation under wiki/. Keep source assets and Blender files under proof/assets/, development tools under proof/src/ and local distribution builds under proof/release/. Copy required project files into this workspace. Do not rely on sibling Desktop folders.

Show blocked terrain borders in the scenery. In Minish Woods, follow the USA collision edges with visible forest banks, including the west side of the southwest bridge approach. Keep the walking lanes, bridge corners, destructible obstacles and Minish passages open as defined by the game.

Show the USA collision boundaries in Eastern Hills, South Hyrule Field, both Hyrule Town layouts, Trilby Highlands and Mt. Crenel. Match visible banks, fences, stonework and gates to the blocked portions of tiles. Preserve the ROM layout, collisions and walking heights. Keep crossings clear and update temporary barriers with their existing story state.

Use properly aligned native stair meshes for outdoor steps and recessed stairwells. Let Link pass behind buildings and other objects wherever the USA grid allows. Opaque roofs and scenery hide him naturally without a camera cutaway. Keep the underlying walkable heights and collisions unchanged.

Continue from the first Mt. Crenel vine through Melari’s Mines to the Cave of Flames entrance using the supplied retail USA ROM and tmc-master. Keep the two bean and bottle states separate. Preserve the NPC and player paths, the broken blade handoff, the west miner’s move and the entrance dialogue across saves. Use LA and EOW meshes and animations.

After a Wind Crest explodes, leave its visible ground marking in place, including on reload. Show the first Kinstone fusion removing the thorns at the hollow tree in South Hyrule Field. Keep the opening visible and usable on later visits.

Audit bombable walls, split blocks and cracked stones against the ROM. Keep every implemented passage open after the appropriate event, including the Central Path wall in Eastern Hills. Document unimplemented areas separately in the wiki.

For every usable Minish stump or stone, show the top crack and side passage. Have Ezlo cast the shrinking spell, then show Link fall through the opening, bounce three times on mushrooms inside a stump or crystals inside a stone, and leave in the USA manager’s exit direction. Keep the return to normal size a separate animation.

Keep bombed openings and cleared paths open on both sides through room changes, reloads and chapter replay. Restore the selected chapter’s equipment separately from permanent changes to the route.

Keep both levels of the south Hyrule Town bridge. Link can walk under the deck from the field, use either side ramp to cross above and pass quest characters on a different level. Preserve the active layer on reload.

In the Cave of Flames, keep the USA room and collision layers, cart records, platforms, enemies, puzzle flags, messages and cutscene cues tied to the supplied game data. Keep its keys and chart separate from Deepwood Shrine. Verify the Cane of Pacci, Gleerok, Fire Element sequence, full healing and exit warp.


Keep defeated ordinary enemies gone across room changes, reloads and chapter selection until Link dies. Preserve completed encounters and boss progress. Keep scripted ambushes consistent when reloading in combat.

Show cave and Minish entrances at the USA transfer coordinates. Reserve the approach and keep it visible through scenery, especially on Mt. Crenel. Preserve bomb seals and removable dust until the appropriate action reveals the opening.

Round exposed borders and inside bends. Use continuous sandstone ledges on Mt. Crenel. Preserve the native proportions of individual LA rocks and place groups along actual ridges. Keep climbing holds and loose obstacles distinct from decoration.

When the Gust Jar pulls a mushroom, keep the base fixed and extend the cap and stalk to the jar. Launch Link automatically on contact. An early release or a change of aim lets the mushroom spring back without launching him. Keep Link visible throughout the flight.

In Rem’s shop, keep the counter and shelves solid while preserving the Minish pot landing and both ladder transfers. Match the shoe collisions to the active quest state. Keep the workbench surface beneath all three helpers free of flicker and overlapping faces.

Keep the original landing coordinates at Melari’s Mines west exit and the summit rain passage. Check special mountain warps on whole pixels, excluding the west and north limits. Verify Link can idle, reload and walk away without returning, then deliberately re-enter by keyboard or tap.

Verify every usable cave and Minish passage in both directions, including after loading its arrival save. Preserve USA coordinates, collision masks, story gates and intentional one-way drops. Keep clicks into the room from touching the return trigger behind Link.

After growing or shrinking, use a walkable landing for the new size for both death and lava recovery. Recover older saves with grown Link stuck in the Cave of Flames map-room tunnel at the portal landing. Preserve valid Minish saves inside the tunnel.

In the Cave of Flames, keep the west ledge drop clear of the Kinstone chest with the lid open or closed. Land on walkable floor within reach of the chest and leave the way to the switch open. Recover affected saves without duplicating the reward. A missed jump must return Link to dry ground without automatically jumping again.

When a whirlwind lifts Link, inflate Ezlo’s bonnet like a balloon and show the remaining air. Refill the hat and reset the timer on entering another current. Hovering over one current must still consume air. When the timer runs out, deflate the hat and let Link fall.

When Link jumps from the ground into a whirlwind with Roc’s Cape, start the lift or glide on contact, even on descent. Keep hidden currents inactive and preserve safe footing for reloads.

In the Cave of Flames, place fence posts on the blocked quarters of the USA tiles, including corners. Clearly show the west drop beside the B1 minecart. Let Link jump along the full opening, trigger the Spiny Chuchus and Ezlo’s hint on landing, and keep the chest pillar accessible from the cart side only.

Check both layers in every Cave of Flames room for invisible walls and missing jumps. Mark usable one-way drops with the same double arrows as the B1 ledge. Keep the arrows clear of wall braces and support both walking and tapping. Show whirlwinds as rotating, flared funnels of air and preserve their original positions and refill timing.

In the Cave of Flames, show switches raised red with O for off and pressed blue with I for on. Match the moving rails to their switch. Let Link fall into empty small holes and hop out with a key or a tap outside. Respect filled pits, seated pillars, ledges and updrafts. Animate floor fire and its glow until extinguished. The Cane flips small jars and breaks them on landing, releasing their usual contents once.

Keep the fired Cane of Pacci projectile and its trail circling a charged hole until launch or expiry. Let Link turn as he sinks and winds up. Launch in the direction he faces at takeoff, including a quick Left press after entering from another direction. Support keyboard, gamepad and taps. Lock the direction once airborne.

Check all 21 Cave of Flames holes against both USA layers. Verify the six upper landings, three whirlwind links and both lava-basin chest routes. Reject the blocked north parapet in room 16. Keep the last dry approach for failed flights and saves. Never bounce Link off a landing or relaunch him from a restored current without fresh input.

Use the supplied USA drop tables for ordinary enemies, broken small jars and cut foliage. Preserve fixed contents, enemy overrides, area weights and inventory checks. Let Link collect loose hearts, Fairies, Rupees and Mysterious Shells. Pay each reward once. Do not reroll unavailable outcomes.

Give Gleerok’s lava an uneven, rounded rim that follows the flood and drains cleanly. Keep the floor continuous under the north edge. When a sword strike damages the exposed core, flash Gleerok’s body, neck and head orange and red together, then restore their colors.

Show Mt. Crenel’s Minish-only obstacles as low gravel ridges on the blocked quarters of the USA tiles. Keep the Wind Crest and west passage to Melari visible and leave the approach open to keyboard and tap movement.

Use the chapter number shown in Inventory when referring to a checkpoint. Let checkpoint 47, Two Links, continue directly to the south switches after Ezlo’s explanation. Show the “THE END” artwork only at checkpoint 161, The End, after the credits and save choice. Continue exploring returns Link beside his bed at Smith’s workshop. Keep the internal save IDs intact.

In the Castor Wilds Darknut ambush, respawn Link at the scripted fight position inside the closed gate. Recover older saves trapped in or behind the shutter, preserve valid combat positions and leave the original entrance and post-victory exit open.

For every fight that closes a door or seals an arena, including bosses and minibosses, respawn Link on reachable floor inside the fight. Repair saves stranded beyond the barrier while retaining valid positions, opened exits and completed rewards. Verify keyboard and tap movement after death and reload.

Show blocked tiles on the route through Lon Lon Ranch, Lake Hylia, Castor Wilds and Wind Ruins. Keep half-width lanes, Minish slots, cave mouths, both bridge layers and active room transfers open. Check the visible scenery against the USA movement masks.

Assign named local music by area, encounter and scene. Preserve the supplied loop points and carry the same track across adjacent rooms without restarting it.

Loop the supplied Credits recording through the last credit card. Stop it at the save choice, including when the player skips the credits.

In The Wish, keep the fallen Wishing Cap between and south of Link and Zelda. Show Zelda praying, the staff waking together, the little green cap appearing above Link and Ezlo shrinking before he walks away. In The End, show the nine illustrations in order with no names, jobs or other visible text during the roll. Keep the save choice and THE END separate.

Play the story music during Chapter 00. When a browser blocks autoplay, let one tap enable sound without skipping the intro. Respect mute, volume and pause, and switch to the opening walk’s music when the intro ends.

Once the Pegasus Boots finish charging, a dash damages each vulnerable enemy once per pass and knocks it to the side. Check the path of the shove against walls and floor heights. Keep armor, shields and boss mechanics intact.

Show Rem asleep at his workbench with his cheek over his hands, closed eyes and gently drifting sleep marks. Use the same seated motion in the shop and on the Minish workbench. Restore his face and remove the marks as soon as he wakes.

Keep upper paths separate from lower paths. Only change levels at the intended stairs, ramps, vines, jumps and scripted transfers. Check walking, rolling, dashing, tap routes, saving, reloading, interactions, combat and pickups above and below each crossing.

Check Hyrule Town’s houses and shops in both layouts against the USA collision masks. Keep NPCs, doorways, Minish passages and landing coordinates in place. Fit furniture and facades to blocked ground, and keep floor layers separate so the workbench under the Minish and other surfaces do not flicker.

In Link’s bedroom and downstairs hall, keep the stairs in the north wall at (88,24) and land at (88,40) in both directions. Keep the corner crates solid. Use both USA collision layers and the room’s furniture records in the bedroom, hall and Smith’s workshop. Check held input, backtracking and reloading without repeating the wake-up or the sword delivery.

For Hyrule Town interiors and Minish routes, use the supplied USA door, crack, ladder, room, collision and actor records. Keep active street and indoor rosters, story gates, upper paths, size and room changes consistent on reload. Use LA and EOW models and native text references. Verify the street, rooms and passages against the ROM and document any unimplemented branches in the wiki.

Use a 47° gameplay camera angle above the ground with the existing zoom. Keep map edges, touch aiming and outdoor shrinking views aligned with that angle.

Match the outdoor lighting in assets/References/outdoor-light.png. Use the supplied normal, occlusion and smoothness maps with the color textures. Keep the leafy highlights, lower-left shadows and softly focused edges, with Link and the play area sharp.

Use assets/References/settings.png as the visual reference for Settings and the shared adventure menu. Keep the warm translucent backdrop, gold dividers, centered page title and corner selection marks. Reuse the supplied item models for control illustrations.

Use assets/References/equipment-grid.png and assets/References/quest-status.png for Inventory. Keep bottles below the equipment grid, story items opposite, all four Elements together and the next Heart Container filled in quarters. Show the Small Key count, Big Key, Map and Compass in separate slots only on the active dungeon’s map.

In Master Smith’s workshop, let Link open the chest at (88,40) from the south after the sword delivery. Show the interaction prompt, award 20 Rupees once and keep the chest open and solid through room changes and reloads.

Show the current Roc’s Cape control in Inventory. Let Link jump in place for half a second of game time, steer after takeoff and carry his direction when jumping in motion. Holding the Cape control must still clear the wide Palace gaps.

When Link’s sword is fully charged for duplication, show a faded copy on each selected panel until the formation is complete. Turn those copies solid on the last panel and remove unfinished previews if Link loses the charge.

When Ezlo tells his story in North Hyrule Field after the Vaati encounter, show Link’s complete hair from every angle. Keep the crown attached to his animated head until Ezlo lands. Preserve the earlier green cap, the worn bonnet and the ending’s cap handoff.

Animate the on-screen B button when Link rolls. Keep it visually steady when another action temporarily blocks rolling.

When the Pegasus Boots finish charging, clear ground leaves and cuttable grass in Link’s path. Keep the leaf burst and award each plant’s normal drop only once.

Test the Pegasus Boots while walking through the 29 charging ticks. Leave plants behind Link intact and start cutting on tick 30. Check a cancelled charge and the first dash contact in Castor Wilds mud.

In North Hyrule Field, show the blocked ground around the eastern Octoroks and west of the drawbridge on both visits. Keep upper terraces distinct from the lower paths. Preserve the Minish gap, bridge lever, bombable openings and USA walking heights.

On every outdoor map, mark blocked ground and partial tiles with local banks, rails, rocks or masonry. Light the upper walk and shade the foot of the drop. Keep the USA masks and movement heights unchanged. Check both layers, Minish openings, temporary gates and removable obstacles at 47°.

Round and fade the stone landing into the dirt inside both Rupee Caves. Keep the paved route through the south exit clear.

Keep the Gust Jar’s suction and Link’s grip animated for the entire hold in every usable room, including late dungeons. Stop the effect when he releases the jar or the action is cancelled.

Let Link walk through small shallow ponds before he gets the Flippers. Entering deep water without them makes him fall in, lose a quarter heart and return to the last safe bank. Check walking, rolling, dashing, deliberate taps, saved positions, caves and both map layers. Keep real bridges, dry paths, ice and occupied lily pads usable.

Clear leaves in the swamp during a charged Pegasus Boots dash. Keep the swamp terrain, sinking rules and normal drops intact.

Stop Link’s roll and Roll Attack slide at a living enemy on his path. Let him roll away from contact and past defeated enemies or enemies on a separate floor. Preserve the existing attack, armor and boss mechanics.

Let players remap keyboard and gamepad controls. Choosing a tool in Inventory equips it on X. Keep the on-screen X item and the controller action in sync. With the shield equipped, holding X must guard and reflect the nut in the Scrub encounter, including when LB is also bound to the shield.

Keep the equipment list in Inventory only. In Settings, preserve each choice for hearts, Rupees, location, quest, the Easy mode arrow and touch controls when Display HUD is switched off and back on. Keep the quest and arrow independent in Easy mode and hide both in Normal mode. Leave the bag button available.

Hide the on-screen D-pad, action buttons and tool buttons while the browser detects a joystick or gamepad. Restore them when the last controller disconnects. Keep status indicators, the Easy objective and Inventory available.

At widths of 920 CSS pixels or less, hide the item shortcut row. Keep the equipped item on X, the D-pad, face buttons and nearby interaction prompts available for touch.

Support simultaneous touches on mobile. Let one finger hold or steer a direction while another presses B to roll or uses an item. Releasing or canceling one touch must leave other held controls active.

Keep dogs, other animals and residents solid on their own floor. Keep the USA actor and interaction coordinates intact. Fit scenery and shop counters around the posed characters. Preserve access to conversations, goods, quest routes and animal interactions.

Let Link equip an empty bottle as a tool and visibly swing it to catch a Fairy. Leave filled bottles and their contents intact. After completing the game once, show the Triforce in the upper-right corner of the loading screen.

In the Cave of Flames, keep the Easy arrow visible from the west ledge landing through the Spiny Chuchus fight. Point to the next arrival until a living enemy is visible, then follow the nearest visible survivor. Switch to the Cane chest after the last defeat. Verify at ×5.

Selecting a bottle in Inventory equips that physical slot on X. Only use its contents when the player presses the assigned control during play. Keep the same slot equipped after use. Show Din’s red, Nayru’s blue or Farore’s violet tunic in play and Inventory for the active charm’s duration, including after reload. Restore green on expiry and keep Ezlo, the cap and sword copies independent.

Let Link use acquired equipment indoors, including Roc’s Cape and the Cane of Pacci. Keep the equipped X item, direct controls and gamepad combinations in sync. Respect collision layers and the conditions for each puzzle.

Play the supplied Ocarina sound whenever Link performs. Keep it audible at each game speed, respect mute and effects volume, and let Zeffa answer outdoors.

Let Link walk while holding the Gust Jar. Keep suction and the grip animated, support independent aim with the right stick or touch drag, and preserve mushroom launches and lily pad steering.

Let the Gust Jar draw in leaves and grass, then automatically collect their normal drops during the same hold, even through a turn. Pull in Rupees, recovery hearts, bombs, arrows, Mysterious Shells and Kinstone pieces. Check the floor, line of sight and room reward conditions. Preserve swamp mud, trunks, posts and signs. Award each pickup once when it reaches Link.

Let the Gust Jar reach nine tiles. On the Southern Path in Eastern Hills, let Link pull the opposite mushroom from either open row on both banks. Keep the nearby launches, block walking across the pit and return older saves over the pit to the closer bank.

Check each solid copy of Link along its own path. If one touches blocked terrain, a solid character or a live enemy on its floor, dissolve the formation immediately. Preserve faded previews until the last panel and keep Link unharmed by a copy’s collision.

Show ten hearts per row in the shared Settings, Inventory and Chapters header. At twenty hearts, keep two even rows clear of the page tabs on desktop and mobile.

In Cloud Tops, reuse Ezlo’s inflated bonnet and Link’s float animation on lifts, arrival glides and white currents. Fold the bonnet as Link lands. Keep Ezlo on Link’s head after a postgame flight without changing story progress.

On a completed save, replaying Vaati’s Wrath, The Wish or The End must preserve the earned Boomerang and other postgame progress when Link returns to bed. Keep each chapter’s original equipment during the replay. Check both credits choices and reload.

Let both Boomerangs bring back loose Rupees, recovery hearts, bomb and arrow bundles, Mysterious Shells and Kinstone pieces. Cut leaves and grass on both legs of a throw and carry their eligible drops. Pay once when Link catches the Boomerang. Preserve room rewards, inventory limits and floor boundaries. Stun vulnerable enemies on contact and let Link attack them while stunned. Keep shields, bosses and special reactions intact.

In Veil Falls Hallway 2F, show the stone divider along the blocked tiles and seat the rocks on their supports. Keep the three pots, chest, stairs and both outdoor exits clear on first entry and after a completed save loads.

Keep decorative wildflowers sparse on open ground and along banks. Use stable placements across visits. Preserve town planters, flowers that mark puzzles and cuttable plants, including the flowers attached to swamp grass.

Put liquids and charms in the first empty bottle the player owns, from left to right. Keep each bottle’s contents and filled icon through new awards, menu visits and reloads. When all bottles are full at the hot spring, ask before replacing ordinary water.

Keep Ezlo’s farewell and the green cap gift in the ending. When the player chooses Continue exploring, save the completed quests and inventory and return Link to his bed with Ezlo back on his head. Let him return through the castle’s final door to fight Vaati again and see the ending. Preserve the completed collection and chapter replays.

Anchor both Hyrule Town laundry lines to the rooftops at their original Minish openings. Check the café and Stockwell’s shop, Romio’s two chimneys and Julietta’s house. Keep the street below open and preserve the fireplace conditions, both walking layers and the crossing heights.

Seat the Oracle rentals on their stone foundations, including the raised west terrace in Hyrule Town. Keep the west construction frame visible for its one street visit. Show the complete cottage, windows, doorstep and Minish crack when the carpenter finishes, whichever of Din, Nayru or Farore moves in.

Keep the school and inn arches above the open door tiles in Hyrule Town. Leave the narrow lane beside the northeast classroom visible for Minish Link, with stonework on the blocked half. Preserve both classroom cracks, the normal-size barriers and the walk behind the school.

In both Hyrule Town layouts, seat the silver bell arch on tapered stone piers over the north steps. Keep the winged crest and bronze bell on both visits, with bows, stars and lanterns only during the festival. Check the center of the steps after the raffle and the Cape jump for the Piece of Heart on return.

On the third hit against outdoor Cuccos, send a swarm diving at Link from every direction. Keep it pursuing him across outdoor transfers and reloads until he takes shelter in a house or dies. Count each attack once and keep the escape doors usable.

Round the borders around Wind Crest spirals and the outer rims of teleport pads. Fit the markings to the ground and keep the original transfer points, walking heights and collision masks.

Keep Replay ×5 in Chapters. Play the recorded run from the opening to the last safe checkpoint without changing the live adventure. Include new gameplay commands in replay capture and use gameRandom() for simulation randomness. Keep the optional speedrun clock in real play time across speed changes and reloads.

During a Pegasus Boots dash, keep Link’s equipped sword in his hand and leave the space ahead of him clear of any extra sword model. Preserve enemy damage, knockback and the longer reach of Dash Attack.

After Ezlo joins, show proximity sparkles on all five hidden Minish trees within 48 USA pixels on each axis. Stop spawning glints when the dash hits and remove them when the stump appears. Keep the exposed stump clear and free of sparkles on reload.

In Minish Woods, keep the water, reflections and swimming effects at (54, 12) and (55, 12) level with the surrounding ford. Preserve both USA collision layers and the walking heights.

Use the Trilby Highlands stone arch for outdoor caves. Fit the opening to the USA transfer and local slope. Keep cracked rock and digging soil separate from the arch so clearing a seal leaves a visible tunnel. Check side and rear openings at the 47° camera angle and keep stairs, logs and special gates distinct.

In Percy’s Treehouse and other single-floor interiors, match solid furniture to the USA upper-layer masks and room object records. Keep partial tiles, doorways and paths under raised floors passable where intended. Check walking, rolling, dashing, taps and recovery of saves inside newly solid furniture.

Keep the doorway to Carlov visible between the tree roots in Hyrule Town. Fit the stair room floor to the log walls and centre the descending steps on the USA transfer. Use the animated Cucco model at chick size for all ten chicks in Anju’s house and the chick in town.

Track optional postgame DLC events separately from the 161 chapters and 100 Kinstone fusions. Unlock them on the active adventure after defeating Vaati. For DLC 01, let Gorman build a third rental in the cat garden for the last Oracle once the east and west houses have tenants. Keep the two original leases intact.

In Hyrule Town’s Digging Cave, open both sides of the entrance with one use of the Mole Mitts. Face Link north on arrival, keep the south walk-out and tap exit usable and recover saves stranded beyond the threshold. Preserve dug paths, the three Kinstone chests and the ladder to Town Underground.

Apply the same checks to all 13 Digging Cave entrances. Preserve the USA transfer offsets, independent seals, fusion gates, ladders and rewards. Check walking, rolling, taps and stranded saves on both sides, including the central Lake Hylia island after fusion 52.

Keep the waterfalls continuous from crest to pool. After fusions 12, 19, 21, 29 and 66, part the corresponding waterfall around its stone arch. Leave the swimming lane visible and preserve the USA triggers, depth, slopes and lily pad routes.

Use Veil Falls as the reference for rounded banks and a little animated foam where water meets land, including caves, dungeons and fountains. Blend shallow and deep water without putting foam between them. Check flooded entrances and drained ponds before and after Kinstone fusions at the gameplay camera angle. Preserve both USA collision layers and all swimming lanes.

Round exposed land edges and inside bends across fields, paths, cliffs, caves and dungeon platforms. Blend adjoining ground textures without tracing the tile grid. Keep stairs, doorways and puzzle markings easy to read. Compare the same gameplay views and preserve USA collisions, walking heights and water boundaries.

Let Link walk and turn while using every equippable item. Keep the tool motion in his hands and animate his steps by distance. Preserve independent aim, collision checks, scripted transfers and item awards. Check keyboard, touch, gamepad and Replay ×5.

Let Vaati’s cape hang from his shoulders at rest. The folds and embroidered eye should trail his steps, swing as he turns and settle when he stops. Check the game, Blender actions and turntable from the side and back.

When Ezlo’s story returns to North Hyrule Field, restore the five hollow trees with their current Kinstone seals, the bridge, signs, rocks and ordinary enemies before the field fades in. Keep the ambush cleared and save checkpoint 49, Ezlo’s past, only after the final dialogue.

After cutscenes, check scenery, trees, NPCs and living enemies at the first playable frame and after reload. Restore the current story and fusion state before the fade-in. Remove temporary actors and prompts, preserve cleared encounters and refresh size-dependent interactions when Link shrinks or grows.

In Vaati’s Wrath, keep the shrinking stone visible at the top left of the platform at (48,40) from the start. Use that position for collision, Shrink, Grow, the Easy arrow and the arm’s protected area. Mark the opening in each overturned palm and keep tiny Link visible as he enters. Check walking and tapping into both arms, the south exits and growth at the stone. Preserve the USA arm transfer offsets and timers.

Keep the Great Fairy visible over the pool at Mt. Crenel, in Minish Woods and in Royal Valley. Check the entrance, dialogue and repeat healing on desktop and phones, including when Link backs away after throwing a bomb. Preserve the USA event at (120,72) and restore the normal camera and room title when she leaves.

Show one Kinstone Bag for all unspent ordinary and golden halves. Track the Wind Ruins passage as a world event triggered by the three statue fusions. Keep the passage open and spent pieces out of the bag after reload.

Give the Carlov Medal a round gold rim with Carlov’s face in relief. Use the same medal above Link’s hands and in the shell slot after the 136th figurine. Check that the portrait is legible on phones and that remaining shells survive reload.
