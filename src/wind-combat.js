'use strict';
// All four Darknut ranks use the supplied Master Stalfon rig. Keep the
// armour, shield and sword atlases intact and separate each actor's tell.
const darknutFight=(()=>{
 const iron=['.13,.24,.31','.72,.39,.105'],silver=['.64,.72,.84','.31,.014,.032'],
  red=['.67,.022,.021','1.,.51,.086'],black=['.047,.051,.081','1.,.56,.092'];
 function equip(o,type){
  const [steel,trim]=[iron,silver,red,black][type]||silver;
  const parts=[];
  for(const mesh of o.children)if(mesh.isMesh){
   const helmet=mesh.name.startsWith('helmet_'),shield=mesh.name.startsWith('shield_'),
    blade=mesh.name.startsWith('sword_');
   const mat=mesh.material=mesh.material.clone();
   parts.push(mat);
   if(blade){o.userData.blade=mat;continue}
   if(shield)o.userData.shield=mat;
   else mat.color.setHex([0x688594,0xd1ddeb,0xff655c,0x303141][type]);
   // Preserve the model's stamped relief. Use the existing colour
   // separations for metal, trim, crest and visor.
   const paint=helmet?`
    float ridge=smoothstep(.22,.6,texel.g);
    vec3 helm=mix(steel*lightness,trim,ridge);
    float crest=step(.49,vMapUv.x)*step(.4,vMapUv.y)*step(vMapUv.y,.54);
    helm=mix(helm,trim*lightness,crest);
    if(vMapUv.x<.49&&vMapUv.y>.4&&vMapUv.y<.56&&texel.r>.12&&texel.g<.04)
     helm=vec3(2.4,1.35,.04);
    diffuseColor.rgb=helm;`
    :shield?`
    float crest=smoothstep(.025,.069,texel.r);
    diffuseColor.rgb=mix(steel*.61,trim*clamp(5.*texel.r,.5,1.2),crest);`
    :`
    float band=smoothstep(.015,.083,texel.r-texel.g);
    diffuseColor.rgb=mix(steel*min(lightness*1.6,1.16),trim*lightness,band);`;
   mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 texel=diffuseColor.rgb/diffuse,steel=vec3(${steel}),trim=vec3(${trim});
     float lightness=clamp(1.7*sqrt(max(texel.r,texel.g)),0.,1.18);
     ${paint}
    `)
   };
   mat.customProgramCacheKey=()=> 'darknut-'+type+'-'+mesh.name
  }
  return parts
 }
 function signal(o,mode,age){
  const {blade,shield}=o.userData;
  const armed=mode==='swing'&&age<.21,wind=mode==='guard';
  shield.emissive.setHex(wind?0x622709:0);
  blade.emissive.setHex(armed?0xffba57:0).multiplyScalar(armed?.21+.77*sin(pi*age/.21):0)
 }
 // The USA slash (0x1293e0) has six consecutive footprints. Sweep each
 // through the current model's facing. Use the short sides of the south-facing hitboxes
 // (0x1294c0), expanded by Link's five-pixel contact radius.
 const widths=[8,8,8,8,6,2];
 function cuts(o,age,left,end){
  if(age<.21||age>=end)return false;
  const sample=Math.min(5,Math.floor(6*(age-.21)/(end-.21)));
  const yaw=o.rotation.y+(left?1:-1)*(2.5-sample)*pi/6;
  const dx=hero.position.x-o.position.x,dz=hero.position.z-o.position.z;
  return dx*sin(yaw)+dz*cos(yaw)>0&&abs(dx*cos(yaw)-dz*sin(yaw))*16<=widths[sample]+5
 }
 // darkNut.c changes the armour hit type to 0x51 on frame four.
 function exposed(mode,age,end){
  return mode==='recover'||mode==='swing'&&age>=(.21+end)/2
 }
 return {equip,signal,cuts,exposed}
})();

// Area 4 and 5 encounters. Keep the fight managers' completion flags
// separate from enemyLife's per-life list of ordinary defeated records.
const windCombat=(()=>{
 const world=()=>dungeon.wind??={};
 const index=(x,z)=>(z|0)*W+(x|0);
 const lakeCave=(id=room)=>id==='h12_0'||id==='h98_16'||id==='h23_0'||id==='h19_0'||id==='h17_2'||id==='h25_1';
 const here=(id=room)=>lakeCave(id)||id.startsWith('h96_')||id==='wilds'||Object.hasOwn(windROM.rooms,id)||fortRoute.here(id);
 const records=(id=room)=>windROM.entities[id]||fortROM.entities[id]||[];
 const available=()=>!!dungeon.wind?.bow&&!tiny&&toolsAvailable();
 const armed=id=>dungeon.wind?.armos?.[id]??!!(0x47d>>id&1);
 const darknutCleared=()=>dungeon.wind?.darknut==='done';
 // USA gCollisionMtx, hurt types 4/5/6 (normal) and 8/9/10 (spin).
 // A White Sword with two Elements is still the middle damage tier.
 const bladeDamage=()=>dungeon.sanctuary?.four?4:dungeon.road?.whiteSword?3:2;
 const targets=[],gates=[],arrows=[];
 let chest,door,lever,weapon,guard,likes,lock=0;
 // Fight completion flag, enemy list property, permanent field flag.
 const objectives=[
  {room:'ruins2',list:0xddec8,flag:0x27,key:'tektites'},
  {room:'ruins5',list:0xde260,flag:0x30,key:'armos'},
  {room:'ruins5',list:0xde2b0,flag:0x31,key:'beetles'}
 ];
 function reset(){
  for(const e of targets){
   e.tint?.forEach(m=>m.dispose());
   e.blades?.forEach(m=>m.dispose());
   if(e.id!==43){
    e.actor.animation.skeleton.dispose();e.actor.removeFromParent();e.shade.removeFromParent();
    e.lure?.removeFromParent();e.jaws?.removeFromParent();e.socket?.removeFromParent()
   }
  }
  for(const a of arrows){a.actor.removeFromParent();a.light?.removeFromParent()}
  weapon?.shine?.removeFromParent();
  weapon?.removeFromParent();weapon=chest=lever=guard=door=likes=null;
  arrows.length=targets.length=gates.length=lock=0
 }
 function tiles(id){
  // Keep the live position during interior visits and save reloads.
  // Returning from another room resets a parked runner to its station.
  if(world().armosPos&&!id.startsWith('armos')){
   for(const slot of Object.keys(world().armosPos))
    if(!records(id).some(e=>e.armos===+slot))delete world().armosPos[slot]
  }
  if(id==='bowCave'&&(world().bowReady||world().bow))roadTiles(windROM.changes[id].chest);
  for(const gate of objectives)if(gate.room===id&&dungeon.wind?.gates?.[gate.key])
   roadTiles(windROM.changes[id].dirt[gate.flag])
 }
 function change(e,s,seconds=0,motion=null,next=null){
  e.state=s;e.timer=seconds;e.age=0;
  if(motion)cue(e.actor,motion,next,seconds<=1.5?seconds:0)
 }
 function add(record,name,key,size,hp){
  const x=record.x/16,z=record.y/16,y=groundHeight(x,z,1);
  const actor=asset(key,active,x,z,size,y+.04),shade=shadow(active,x,z,.61);
  shade.position.y=y+.026;actor.userData.name=name;actor.userData.rom=record.addr;
  const e={record,id:record.subtype,actor,shade,position:actor.position,origin:actor.position.clone(),
   state:'idle',age:0,timer:0,hp,hit:0};
  earlyEnemyMotion.bind(actor,e);
  if(e.id===5)e.tint=darknutFight.equip(actor,record.type);
  targets.push(e);return e
 }
 function populate(){
  if(!here())return;
  const w=world(),actors=records();
  if(room==='wilds'){
   // EntitySpawnManager watches the W Kinstone chest only during the
   // visit on which flag 35 changes from clear to set.
   const box=wildROM.tileEntities.wilds.find(e=>e.type===2&&e.paramA===35);
   if(box&&!dungeon.road.caveChests?.[box.addr])likes=box.addr;
   for(const e of roadEnemies.enemies)if(e.id===43)eyegore(e);
   return
  }
  const live=actors.filter(e=>e.kind==='enemy'&&
   !(room==='bowCave'&&(w.bow||w.bowReady))&&
   !objectives.some(o=>o.list===e.list&&w.gates?.[o.key]));
  roadEnemies.spawn(live);
  for(const e of live){
   if(enemyLife.defeated(e))continue;
   if(e.subtype===42)armos(e);
   if(e.subtype===64)scissors(e)
  }
  for(const e of actors){
   if(e.kind!=='manager'||e.subtype!==15||e.type!==9)continue;
   const gate=objectives.find(o=>o.room===room&&o.flag===e.pointer>>>16);
   if(!gate||w.gates?.[gate.key])continue;
   const x=e.x/16,z=e.y/16;
   const actor=asset('ObjHeavyRock',active,x,z,-1.03,groundHeight(x,z));
   actor.userData.rom=e.addr;gates.push({e,gate,actor})
  }
  if(room.startsWith('armos'))makeLever(actors);
  if(room==='darknut'&&w.darknut==='active')startDarknut();
  if(room==='bowCave'&&(w.bowReady||w.bow))makeChest();
  if(gates.length||room==='ruins5'||room==='bowCave')recoverEncounter()
 }
 function recoverEncounter(){
  const p=hero.position;
  function land(x,z){
   if(!valid(x,z))return false;
   roadStart=[x*16,z*16];placeAt(hero,...roadStart);return true
  }
  // These gates seal north-facing dead ends. A saved point beyond the
  // rock can be valid in isolation, but cannot reach the fight.
  for(const {actor} of gates){
   const {x,z}=actor.position;
   if((p.x|0)===(x|0)&&(p.z|0)<=(z|0)&&land(x,z+1))return
  }
  if(valid(p.x,p.z))return;
  // The Bow chest and returning statues can cover a formerly clear cell.
  if(chest&&windROM.changes.bowCave.chest.some(e=>e.x===(p.x|0)&&e.y===(p.z|0))){
   land(chest.position.x,chest.position.z+1);return
  }
  if(room==='ruins5'&&blocked(p.x,p.z)){
   const x=(p.x|0)+.5,z=(p.z|0)+.5;
   for(const [u,v] of [[x,z-1],[x,z+1],[x-1,z],[x+1,z]])if(land(u,v))return
  }
 }
 function blocked(x,z){
  if(!here())return false;
  if(door?.visible&&z>=door.position.z-.53&&abs(x-door.position.x)<1.02)return true;
  const i=index(x,z);
  if(room==='ruins5'&&roomRocks.get(i)?.userData.beetle)return true;
  for(const e of targets){
   if(e.id!==42||!e.solid||!e.hp)continue;
   const p=e.position;
   if(i!==index(p.x,p.z))continue;
   // sub_0803086C swaps the blocking tile for the narrow southern slot.
   if(tiny&&!e.parked&&abs(x-p.x)<=2/16&&z>=p.z-.5)return false;
   return true
  }
  return false
 }
 function addArrows(n){
  const w=world();if(!w.bow)return 0;
  w.arrows=Math.max(0,Math.min([30,50,70,99][w.quiver||0],(w.arrows||0)+n));return w.arrows
 }
 function makeChest(){
  const r=windROM.tileEntities.bowCave.find(o=>o.type===3&&o.paramB===9);
  const w=world();
  roadTiles(windROM.changes.bowCave.chest);
  chest=shrineProp('bigChest',r.paramC/16,r.paramD/16);
  chest.userData.rom=r.addr;chest.userData.name='Open chest';chest.userData.box=true;
  chest.setOpen(+!!w.bow);
  if(!w.bow)people.push(npc(chest,()=>takeBow()))
 }
 function* takeBow(){
  const w=world();if(w.bow)return;
  chest.rotation.y=0;face(hero,chest);sound(3);
  yield {duration:.42,step(t){chest.setOpen(t)}};
  delete chest.userData.talk;
  w.bow=true;addArrows(99);hud();
  yield* item(9,'ItemBow');journeyGoal()
 }
 function* reveal(){
  world().bowReady=true;makeChest();
  const p=chest.position,y=p.y,prev=aim;
  if(abs(p.x-hero.position.x)<1.07&&abs(p.z-hero.position.z)<.58){
   const bank=new V(p.x,groundHeight(p.x,p.z+1)+.04,p.z+1),from=hero.position.clone();
   yield {duration:.25,step(t){hero.position.lerpVectors(from,bank,t)}}
  }
  face(hero,chest);chest.visible=true;aim=chest;sound(3);
  yield {duration:.52,step(t){p.y=y+2.35*(1-t*t)}};
  burst('chip',p.x,p.y+.1,p.z,.6);yield wait(26);aim=prev;journeyGoal()
 }
 function* openGate(gate){
  const w=world(),prev=aim;
  const opening=gates.filter(o=>o.gate===gate);
  if(!opening.length)return;
  aim=opening[0].actor;yield wait(20);
  roadTiles(windROM.changes[room].dirt[gate.flag]);
  for(const {actor} of opening){
   actor.visible=false;
   windArt.gateFloor(actor.position.x,actor.position.z,actor.position.y);
   burst('stone',...actor.position.toArray(),.94)
  }
  (w.gates??={})[gate.key]=true;
  yield wait(44);aim=prev;journeyGoal()
 }
 function victory(){
  const w=world();
  if(room==='bowCave'&&!w.bowReady&&!w.bow&&!roadEnemies.enemies.some(e=>e.hp)){
   begin(reveal());return true
  }
  for(const o of objectives){
   if(o.room!==room||w.gates?.[o.key]||!gates.some(g=>g.gate===o))continue;
   const enemies=records().filter(e=>e.kind==='enemy'&&e.list===o.list);
   if(enemies.length&&enemies.every(e=>enemyLife.defeated(e))){begin(openGate(o));return true}
  }
  return false
 }
 // The native Link clips span two draw frames and eleven release frames.
 // Keep the arrow in map coordinates once it leaves the hand.
 function shoot(){
  if(darkEnemies.cursed())return;
  if(!available()||sequence||weapon||slash||rolling||hurt>1.3||windCap.active||gust.active||inLily()||
     heldStone||rockBusy()||roadItems.holding||roadItems.charging||roadItems.spinning||!$('shade').hidden)return;
  if(targets.some(e=>e.state==='eat'))return;
  if(!world().arrows){note('Out of arrows');return}
  const angle=Math.round(toolHeading()/(pi/2))*pi/2;
  hero.rotation.y=angle;
  weapon=asset('ItemBow',hero,.11,.73,.96,.8);
  weapon.rotation.set(pi/2,pi/3,0);weapon.age=0;weapon.aim=angle;
  cue(hero,'bow_st',null,.12,.028);equip()
 }
 function arrowLight(parent){
  const rays=(impactModels??=buildImpactModels()).flashes,o=group(parent);
  for(let i=0;i<6;i++){
   const ray=rays[i%2].clone();ray.rotation.z=i*pi/3;o.add(ray)
  }
  o.rotation.x=-pi/4;return o
 }
 function releaseArrow(){
  const a=weapon.aim,p=hero.position;
  const dir=((2-Math.round(a/(pi/2)))%4+4)%4;
  const [u,v]=[[-3,-12],[8,-4],[0,1],[-8,-4]][dir];
  const actor=asset('ItemArrow',active,p.x+u/16,p.z+v/16,.91,p.y+.83);
  actor.rotation.y=a;actor.rotateX(pi/2);
  const light=weapon.shine;
  if(light){active.add(light);light.position.copy(actor.position);weapon.shine=null}
  const layer=darkCastle.here()?darkCastle.layer():townBridge.current();
  arrows.push({actor,dx:Math.round(sin(a)),dz:Math.round(cos(a)),life:106/60,layer,light});
  for(const part of weapon.children)if(!/^(bow|chord)_/.test(part.name))part.visible=false;
  addArrows(-1);cue(hero,'bow_ed',null,11/60/townButterfly.bowRate(),.01);sound('spit');hud()
 }
 function shootFrame(dt){
  if(weapon){
   weapon.age+=dt;
   const cancel=hurt>1.3||rolling||slash||heldStone||!available()||gust.active||roadItems.holding;
   if(!cancel&&!weapon.fired&&weapon.age>=.12){
    if(keys.v&&dungeon.sky?.cloud?.arrow){
     // PlayerItemBow_Action1 sets hurtType 0x0e at bow_state 0x78.
     // Hold the final native draw pose until the control is released.
     const pose=hero.animation;
     if(pose.name!=='bow_st')cue(hero,'bow_st');
     pose.rate=0;pose.frame=pose.clip.frames-.01;
     hero.rotation.y=weapon.aim;
     if(weapon.age>=120/60&&!weapon.shine){
      weapon.shine=arrowLight(hero);weapon.shine.position.set(0,.84,.83);sound(7)
     }
     if(weapon.shine){
      weapon.shine.rotation.z+=dt*5;
      weapon.shine.scale.setScalar(.32+.07*sin(weapon.age*11))
     }
    }else{
     weapon.fired=true;weapon.age=.12;releaseArrow()
    }
   }
   // itemBow.c accelerates the follow-through after the arrow leaves.
   if(cancel||weapon.fired&&weapon.age>.12+.19/townButterfly.bowRate()){
    if(cancel&&hero.animation.name==='bow_st')release(hero);
    weapon.shine?.removeFromParent();weapon.removeFromParent();weapon=null
   }
  }
  for(let i=arrows.length-1;i>=0;i--){
   const a=arrows[i],p=a.actor.position;
   // USA speeds are 0x300 and 0x400 pixels per frame in Q8.8.
   let stop=(a.life-=dt)<=0;
   for(let left=dt*(a.light?15:11.25);!stop&&left>0;left-=.125){
    const n=Math.min(left,.125);p.x+=a.dx*n;p.z+=a.dz*n;
    if(p.x<0||p.z<0||p.x>=W||p.z>=H){stop=true;break}
    if(room==='returnTown'&&townCucco.missile(p)){stop=true;break}
    if(fortRoute.here()&&fortRoute.arrow(p.x,p.y,p.z,a.dx,a.dz)){stop=true;break}
    if(sky.here()&&sky.arrow(p.x,p.z,a.dx,a.dz)){stop=true;break}
    if(room.startsWith('h96_')&&temple.arrow(p.x,p.z)){stop=true;break}
    for(const e of targets){
     const q=e.position;
     // An Eyegore's eye is high enough to hit from the south firing ledge.
     if(!e.hp||abs(q.y-p.y+.8)>1.21||hypot(p.x-q.x,p.z-q.z)>(e.id===43?1.06:.68)||
        e.id!==43&&abs(groundHeight(q.x,q.z,1)+.87-p.y)>.55)continue;
     if(e.id===43)hitEye(e,a);else hitActor(e,p.x-a.dx,p.z-a.dz,4);
     stop=true;break
    }
    if(stop)break;
    for(const e of roadEnemies.enemies){
     const q=e.position;
     if(e.id===43||!e.hp||!e.actor.visible||abs(q.y-p.y+.75)>1.18||hypot(p.x-q.x,p.z-q.z)>.57||
        abs(groundHeight(q.x,q.z,1)+.87-p.y)>.55)continue;
     roadEnemies.arrow(e);stop=true;break
    }
    // The upper grate in Dark Hyrule Castle 17 overlooks a lower wall.
    // Keep an arrow on its launch plane even if Link leaves the grate.
    const i=index(p.x,p.z),castle=darkCastle.here();
    const code=castle?darkCastle.code(p.x,p.z,a.layer):groundCodes[i];
    const tile=castle?darkCastle.type(p.x,p.z,a.layer):landTypes[i];
    if(!stop&&(code===15&&![56,57,58,62,353].includes(tile)&&
       !(fortRoute.here()&&p.y>1.17&&fortRoute.ground(p.x,p.z)===0)||groundHeight(p.x,p.z,a.layer)>p.y)){
     burst('chip',p.x,p.y,p.z,.23);stop=true
    }
   }
   if(a.light){
    a.light.position.set(p.x+a.dx*.36,p.y,p.z+a.dz*.36);
    a.light.rotation.z+=dt*9;a.light.scale.setScalar(.34+.11*sin(a.life*15*pi))
   }
   if(stop){a.light?.removeFromParent();a.actor.removeFromParent();arrows.splice(i,1)}
  }
 }
 function paint(e,color){
  if(!e.tint){
   e.tint=[];
   for(const o of e.actor.children)if(o.isMesh){
    o.material=o.material.clone();e.tint.push(o.material)
   }
  }
  for(const m of e.tint)m.emissive.setHex(color)
 }
 function stop(e){
  sound('block');const p=e.position;burst('chip',p.x,p.y+.76,p.z,.28)
 }
 function darknutBlocks(e,x,z){
  const yaw=e.actor.rotation.y,p=e.position;
  return e.state!=='stun'&&!darknutFight.exposed(e.state,e.age,.49)&&
   sin(yaw)*(x-p.x)+cos(yaw)*(z-p.z)>.04
 }
 function hitActor(e,x,z,power,blast=false){
  if(!e.hp||e.hit>0)return;
  const p=e.position,a=e.actor;
  if(e.id===42){
   if(e.state==='sleep'){
    if(armed(e.slot)&&e.slot!==2)wake(e);
    return stop(e)
   }
   if(e.slot===2||e.state==='wake')return stop(e)
  }
  if(e.id===5&&!blast&&darknutBlocks(e,x,z)){
   if(e.state==='hunt')cue(a,'guard_lp',null,.25);
   return stop(e)
  }
  // The attached mandibles intercept a frontal hit before the body.
  // ScissorsBeetle_OnCollision switches that collider off while stunned.
  if(e.id===64&&!blast&&e.state!=='throw'&&!e.stun){
   const dx=x-p.x,dz=z-p.z,angle=e.jaws.rotation.y;
   if(dx*sin(angle)+dz*cos(angle)>Math.SQRT1_2*hypot(dx,dz))return stop(e)
  }
  if(e.id===20&&e.state==='hidden'){
   if(e.buried)emerge(e);
   return
  }
  if(e.id===23){e.lure.visible=false;e.actor.visible=true}
  if(typeof townRent!=='undefined')power=townRent.attack(power);
  e.hp=Math.max(0,e.hp-power);e.hit=.28;
  if(e.hp){
   sound('crack');paint(e,0xe04413);burst('chip',p.x,p.y+.61,p.z,.32);
   if(e.id!==43&&(e.id!==64||e.state!=='throw'))change(e,'hurt',.31,'damage');
   return
  }
  e.state='dead';e.solid=false;e.shade.visible=false;enemyLife.kill(e.record);
  if(e.jaws)e.jaws.visible=false;
  if(e.id===20&&dungeon.town?.shieldThief===e.record.addr){
   shield=true;delete dungeon.town.shieldThief;equip();
   begin((function*(){yield* item(121,dungeon.road?.mirrorShield?'ItemMirrorShield':'ItemShield');journeyGoal()})())
  }
  if(e.id===43){
   a.visible=false;burst('stone',p.x,p.y+.7,p.z,1.22)
  }else{
   cue(a,'dead',null,.52,.025);a.animation.hideAtEnd=true;a.animation.once=true
  }
  burst('enemy',p.x,p.y+.16,p.z,e.id===43?1.24:.94,e.id===43?null:a);sound('octoDead');
  if(e.id===5&&room==='darknut'){
   world().darknut='done';if(door)door.visible=false;
   sound(3);journeyGoal()
  }else{
   itemDrops.enemy(e.record,p,e.stole);
   // A ranged kill can change the next objective without a walking step.
   if(room==='wilds'&&e.id===43||windRoute.outdoor(room)&&e.id===42)journeyGoal(false)
  }
 }
 function strike(x,z,radius,radial=false){
  if(sequence||!here())return;
  const blade=!radial||roadItems.spinning;
  if(lever&&blade&&!lock&&hypot(lever.position.x-x,lever.position.z-z)<=radius&&
     (radial||inSwordReach(lever.position.x,lever.position.z,radius))){
   const id=lever.slot;
   (world().armos??={})[id]=!armed(id);
   lock=24/60;switchPose();sound(6);journeyGoal();return
  }
  if(tiny&&!windRoute.large(room)&&!townRoute.macro()||blade&&targets.some(e=>e.state==='eat'))return;
  for(const e of targets){
   const p=e.position;
   if(e.id===43||!e.hp||hypot(p.x-x,p.z-z)>radius||
      abs(groundHeight(x,z)-groundHeight(p.x,p.z,1))>.55||!radial&&!inSwordReach(p.x,p.z,radius))continue;
   const base=blade&&(e.id===64||e.id===23&&room==='h19_0'||e.id===42&&windRoute.outdoor(room)||e.id===5&&room==='darknut')?bladeDamage():4;
   hitActor(e,x,z,radial?base*2:base,!blade)
  }
 }
 function dash(contact){
  if(targets.some(e=>e.state==='eat'))return;
  const h=hero.position;
  for(const e of targets)if(e.hp&&e.id!==43&&e.hit<=0)contact(e.actor,e.shade,()=>{
   const hp=e.hp;hitActor(e,h.x,h.z,4);return e.hp<hp
  })
 }
 function walk(e,speed,dt){
  const p=e.position,a=e.actor.rotation.y;
  const x=p.x+speed*dt*sin(a),z=p.z+speed*dt*cos(a);
  if(!valid(x,z,1)||abs(groundHeight(x,z,1)-groundHeight(p.x,p.z,1))>.55)return false;
  p.x=x;p.z=z;return true
 }
 function contact(e,r,front=false){
  const p=e.position,h=hero.position;
  if(hurt||e.hit>0||rolling||distance(p)>r||!onHeroLevel(groundHeight(p.x,p.z,1)))return;
  if(front&&sin(e.actor.rotation.y)*(h.x-p.x)+cos(e.actor.rotation.y)*(h.z-p.z)<0)return;
  if(!guardIncoming(p.x-h.x,p.z-h.z))roadHurt()
 }
 // Preserve roadEnemies' four original cells while the stone guard
 // sleeps. Its animation index is a four-way direction (2 faces south).
 function eyegore(e){
  e.solid=true;e.hit=0;e.state='sleep';e.actor.rotation.y=0;
  paint(e,0);
  const eye=e.actor.getObjectByName('eye__MI_EyegoreFigure_02');
  if(eye){
   e.eye=eye.material;
   // The LA figure uses a solid green lens. Light the concentric
   // rings of that same lens and keep a dark pupil for aiming.
   const geom=eye.geometry;
   if(!geom.boundingBox)geom.computeBoundingBox();
   const center=geom.boundingBox.getCenter(new V()),size=geom.boundingBox.getSize(new V());
   const mat=e.eye;
   mat.onBeforeCompile=shader=>{
    shader.uniforms.lensCenter={value:center};shader.uniforms.lensSize={value:size};
    shader.vertexShader='varying vec2 iris;uniform vec3 lensCenter,lensSize;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\n iris=(position.xy-lensCenter.xy)/max(vec2(.001),lensSize.xy);');
    shader.fragmentShader='varying vec2 iris;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float r=length(iris);
     float disc=smoothstep(.15,.18,r)*(1.-smoothstep(.41,.44,r));
     diffuseColor.rgb=mix(vec3(.023,.011,.03),vec3(.69,.065,.016),disc);
     if (r>.45) diffuseColor.rgb=vec3(.9,.53,.17);
     totalEmissiveRadiance*=disc;
     totalEmissiveRadiance+=vec3(.9,.84,.64)*(1.-smoothstep(.04,.066,length(iris-vec2(-.12,.14))));
    `)
   };
   mat.customProgramCacheKey=()=> 'wind-eyegore-iris'
  }
  targets.push(e)
 }
 function hitEye(e,shot){
  const a=e.actor.rotation.y,p=e.position,b=shot.actor.position;
  const cross=shot.dz?p.x-b.x:p.z-.25-b.z;
  if(e.hit||e.state==='wake'||shot.dx*sin(a)+shot.dz*cos(a)>-.92||abs(cross)>.5)return stop(e);
  if(e.state==='sleep'){
   sound(6);change(e,'wake',90/60);paint(e,0x854317)
  }else hitActor(e,b.x,b.z,1)
 }
 function cardinal(e){
  const h=hero.position,p=e.position;
  e.actor.rotation.y=abs(h.x-p.x)>abs(h.z-p.z)?Math.sign(h.x-p.x)*pi/2:h.z<p.z?pi:0
 }
 function updateEye(e,dt){
  const p=e.position,a=e.actor;
  if(e.state==='sleep')return;
  // The statue has no rig. Illuminate only its own eye material as it
  // wakes, leaving the full-body damage flash in control during a hit.
  if(e.tint&&!e.hit){
   const glow=e.state==='wake'?.12+.88*Math.min(1,e.age/1.5):
    e.state==='track'?.65+.35*sin(pi*e.age/.4):.65;
   e.eye?.emissive.setRGB(glow,glow*.23,glow*.035)
  }
  if(e.state==='wake'){
   if(e.age>.5)a.rotation.z=.065*sin(55*e.age);
   if(e.timer>0)return;
   a.rotation.z=0;paint(e,0);e.solid=false;change(e,'track',.18)
  }
  if(e.state==='track'){
   cardinal(e);
   if(e.timer<=0&&distance(p)<8)change(e,'hop',21/60)
  }else if(e.state==='hop'){
   // Eyegore_Action4 uses 1 + 3/32 px per tick and gravity 28/256.
   const f=Math.min(21,e.age*60),t=f/21;
   e.air=f*(21-f)*28/8192;a.rotation.x=.12*sin(t*pi*2);
   // Stop at the south firing ledge. Several individually small
   // downhill steps can otherwise put the eye below its own arrow lane.
   const x=p.x+3.75*dt*sin(a.rotation.y),z=p.z+3.75*dt*cos(a.rotation.y);
   if(distance(p)>.82&&abs(groundHeight(x,z,1)-groundHeight(e.origin.x,e.origin.z,1))<.55)walk(e,3.75,dt);
   if(t===1){
    a.rotation.x=0;contact(e,1.42);sound('roadLand');
    for(const side of [-1,1]){
     const yaw=a.rotation.y;
     burst('chip',p.x+.66*side*cos(yaw)+.45*sin(yaw),p.y+.03,p.z+.45*cos(yaw)-.66*side*sin(yaw),.36)
    }
    change(e,'track',.4)
   }
  }
 }
 // Fortress encounters use their room's fight manager and persistent flags.
 function fortressWave(rows){
  for(const r of rows){
   if(r.kind!=='enemy'||enemyLife.defeated(r))continue;
   if(r.subtype===5){
    guard=add(r,'Darknut','EnemyMasterStalfon',1.96,16);
    change(guard,'hunt',.53,'walk')
   }else if(r.subtype===42)armos(r)
  }
  if(rows.some(r=>r.kind==='enemy'&&r.subtype===23))spawnLikes();
  for(const e of roadEnemies.enemies)if(e.id===43&&!targets.includes(e))eyegore(e);
  if(room.startsWith('armos'))makeLever(rows)
 }
 function startDarknut(){
  if(room!=='darknut'||darknutCleared()||guard)return;
  const r=records().find(e=>e.kind==='enemy'&&e.subtype===5);
  const gate=records().find(e=>e.kind==='object'&&e.subtype===8);
  const x=gate.x/16,z=gate.y/16;
  door=asset('ObjRiverGate',active,x,z,-2,groundHeight(x,z));door.userData.rom=gate.addr;
  // The south arrival is behind the shutter once the ambush starts.
  // Retry at the scripted approach, retaining valid mid-fight saves.
  roadStart=[...moves('PlayerAtDarknutFight')[0]];
  if(blocked(hero.position.x,hero.position.z)){
   placeAt(hero,...roadStart);hero.rotation.y=pi
  }
  guard=add(r,'Darknut','EnemyMasterStalfon',1.96,12);
  world().darknut='active';change(guard,'hunt',.53,'walk')
 }
 function darknut(e,dt){
  const a=e.actor;
  switch(e.state){
   case 'hunt':
    face(a,hero);
    if(distance(e.position)>1.57)walk(e,1.41,dt);
    else if(e.timer<=0){
     e.left=!e.left;change(e,'guard',.45,'guard_lp')
    }
    break;
   case 'guard':
    if(e.timer<=0)change(e,'swing',.85,e.left?'sword_attack_l':'sword_attack_r');
    break;
   case 'swing':
    if(e.age>.21&&e.age<.49){
     if(distance(e.position)>1.12)walk(e,4.25,dt);
     if(darknutFight.cuts(a,e.age,e.left,.49))contact(e,2.1,true)
    }
    if(e.timer<=0)change(e,'recover',.8,'wait');
    break;
   case 'stun':case 'hurt':case 'recover':
    if(e.timer<=1e-8)change(e,'hunt',.32,'walk');
    break
  }
  if(!e.hit)darknutFight.signal(a,e.state,e.age)
 }
 // Armos store their live position for sub_080300E8. The south exit is
 // relative to the statue Link entered, including the runner in room 5.
 function armos(r){
  const e=add(r,'Armos','EnemyArmosDark',1.72,10);
  e.slot=r.armos;e.solid=true;
  paint(e,0);
  for(const mesh of e.actor.children)if(mesh.isMesh){
   const m=mesh.material;
   if(mesh.name.startsWith('head_'))e.visor=m;
   else if(mesh.name.startsWith('shield_')){
    m.color.setRGB(2.7,1.43,.39);m.roughness=.54
   }
   else m.color.setHex(0x9bd2cd)
  }
  // Recover a pre-fix save made after shrinking with the runner parked.
  if(e.slot===2&&tiny&&world().armosPos?.[2]?.y>128)delete world().armosPos[2];
  const pos=world().armosPos?.[e.slot];
  if(pos){
   e.position.set(pos.x/16,groundHeight(pos.x/16,pos.y/16)+.04,pos.y/16);
   rockShadow(e.shade,e.position,e.position.y-.04)
  }
  e.parked=e.slot===2&&e.position.z>8;
  const lit=armed(e.slot);
  e.socket=group(active);
  e.light=shrineModel('ObjBlueQuartz',e.socket,0,.62,.18,.23,.18,1.08,0,
   lit?0x61dbff:0xff784d,lit?0x008ffd:0xe32a0f);
  e.slotMouth=shrineModel('ObjCaveRock',e.socket,0,.79,.51,.46,.23,0,0,0x170e17);
  change(e,'sleep',0,armed(e.slot)?'wait_01':'wait_00')
 }
 function remember(e){
  (world().armosPos??={})[e.slot]={x:Math.round(e.position.x*16),y:Math.round(e.position.z*16)}
 }
 // enterPortalSubtask.c clears the Armos transition table when Link
 // shrinks. Growing and returning from a lever room are separate paths.
 function shrinkRuins(){
  const w=world();
  for(const e of targets){
   if(e.id!==42||!e.hp)continue;
   if(w.armosPos)delete w.armosPos[e.slot];
   e.position.copy(e.origin);e.actor.rotation.y=0;
   e.solid=true;e.parked=false;e.hit=0;
   if(e.tint)paint(e,0);
   rockShadow(e.shade,e.position,e.position.y-.04);
   change(e,'sleep',0,armed(e.slot)?'wait_01':'wait_00')
  }
 }
 function armosPortal(x,y){
  if(!tiny)return;
  for(const e of targets){
   if(e.id!==42||!e.solid||!e.hp||e.parked)continue;
   const p=e.position;
   if(abs(x-p.x*16)>2||abs(y-p.z*16+4)>4)continue;
   const out=(windROM.exits[room]||fortROM.exits[room])?.find(o=>o.shape==='ARMOS'&&o.armos===e.slot);
   if(out)return {...out,tiny:true}
  }
 }
 function armosExit(x,y){
  const out=(windROM.exits[room]||fortROM.exits[room])?.[0];
  if(!out||!tiny||!roadBorder(out.shape,x,y))return;
  const id=+room.slice(5);
  const pos=dungeon.wind?.armosPos?.[id]??records(out.to).find(e=>e.armos===id);
  return {...out,tx:pos?.x??out.tx,ty:pos?pos.y+12:out.ty,tiny:true,minish:true}
 }
 function wake(e){
  e.straight=0;sound(6);change(e,'wake',.71,'start','start_ed')
 }
 function activeArmos(e,dt){
  const p=e.position,a=e.actor;
  if(e.state==='sleep'){
   if(!e.parked&&armed(e.slot)&&(e.slot===2?hero.position.x*16<168:
      distance(p)<.98&&abs(hero.position.y-p.y)<.79))wake(e);
   return
  }
  if(e.state==='wake'){
   if(e.visor)e.visor.emissive.setRGB(.59,.12,.02).multiplyScalar(Math.min(1,e.age*2));
   a.rotation.z=.047*sin(e.age*51);
   if(e.timer>0)return;
   a.rotation.z=0;e.solid=false;e.duration=600/60;
   change(e,e.slot===2?'run':'walk',0,'walk')
  }
  if(e.state==='run'){
   p.z=e.origin.z+Math.min(e.age*60,26)*3/16;
   if(e.age*60<26)return;
   remember(e);e.parked=e.solid=true;
   change(e,'sleep',0,'return','wait_01');return
  }
  if(e.state==='hurt'||e.state==='stun'){
   if(e.timer>1e-8)return;
   const stunned=e.state==='stun';
   change(e,'walk',0,'walk');
   if(stunned)return
  }
  if(e.state!=='walk')return;
  if(e.visor&&!e.hit)e.visor.emissive.setHex(e.hp<5?0xbe1a02:0x912c04);
  e.duration-=dt;
  if(e.timer<=0){
   cardinal(e);e.timer=24/60;
   if(e.duration<=0){
    const x=Math.floor(p.x)+.5,z=Math.floor(p.z)+.5;
    if(valid(x,z)&&hypot(hero.position.x-x,hero.position.z-z)>1.1){
     p.x=x;p.z=z;a.rotation.y=0;e.solid=true;remember(e);
     paint(e,0);
     change(e,'sleep',0,'return','wait_01');return
    }
   }
   // sub_080306C4 interleaves straight pursuit with lateral steps.
   // Probe the new lane before committing the next 24 ticks to it.
   if(e.straight>=2||e.straight&&gameRandom()<.125){
    const side=a.rotation.y+(gameRandom()<.5?1:-1)*pi/2;
    if(valid(p.x+.5*sin(side),p.z+.5*cos(side),1))a.rotation.y=side;
    e.straight=0
   }else e.straight++
  }
  const speed=e.hp<5?0x120:e.hp<=8?0xe0:0xa0;
  if(distance(p)>.7&&!walk(e,speed*60/4096,dt))a.rotation.y+=pi/2;
  contact(e,.92)
 }
 function makeLever(actors){
  const r=actors.find(a=>a.kind==='object'&&a.subtype===47);
  const lamp=actors.find(a=>a.kind==='object'&&a.subtype===42);
  const x=r.x/16,z=r.y/16;
  lever=group(active,x,groundHeight(x,z),z);
  lever.userData.rom=r.addr;lever.slot=actors.find(a=>a.kind==='manager'&&a.subtype===39).type;
  flameProps.pillarSwitch(lever,false);
  lever.glow=shrineFire(active,lamp.x/16,groundHeight(lamp.x/16,lamp.y/16)+.85,lamp.y/16,1.3,true);
  switchPose()
 }
 function switchPose(){
  const on=armed(lever.slot),i=index(lever.position.x,lever.position.z);
  lever.setOpen(+on);lever.glow.visible=on;
  landTypes[i]=on?0x378:0x377;groundCodes[i]=15
 }
 function spawnLikes(rows=records()){
  likes=null;
  for(const r of rows){
   if(r.subtype!==23||r.kind!=='enemy'||enemyLife.defeated(r))continue;
   const e=add(r,'Rupee Like','EnemyLikeLike',1.11,16),p=e.position;
   e.lure=asset(['ItemRupeeGreen','ItemRupeeBlue','ItemRupeeRed'][r.type],active,p.x,p.z,.57,p.y+.13);
   paint(e,0);e.tint[0]?.color.setHex([0x95ec87,0x829dfa,0xff8672][r.type]);
   e.actor.visible=false;change(e,'lure')
  }
 }
 function caveEnemies(rows){
  spawnLikes(rows);
  for(const r of rows){
   if(r.kind!=='enemy'||enemyLife.defeated(r))continue;
   if(r.subtype===64)scissors(r);
   if(r.subtype===20){
    const buried=room==='h25_1'&&r.type===2;
    const e=add(r,'Like Like','EnemyLikeLike',1.38,buried?20:16);
    paint(e,0);
    for(const mesh of e.actor.children)if(mesh.isMesh){
     const body=mesh.name.endsWith('MI_body');
     if(body)mesh.material.color.setHex(buried?0xe09564:0xffbf94);
     else mesh.material.emissive.setHex(0x390e08)
    }
    e.buried=buried;
    e.actor.visible=e.shade.visible=false;change(e,'hidden')
   }
  }
 }
 // LikeLike_Init type 2 starts with hitType 1. Contact wakes it without
 // damaging it. Three northern records are embedded in solid rock, so a
 // hidden actor may only surface on an exposed edge of its own tile.
 function emerge(e){
  const p=e.position;
  if(!valid(p.x,p.z,1)){
   const a=Math.round(Math.atan2(hero.position.x-p.x,hero.position.z-p.z)*2/pi)*pi/2;
   const x=p.x+sin(a),z=p.z+cos(a);
   if(!valid(x,z,1))return;
   p.x=x;p.z=z
  }
  burst('chip',p.x,p.y+.08,p.z,.44);
  e.actor.visible=e.shade.visible=true;change(e,'rise',.39,'junp')
 }
 // Like Like and Rupee Like both reconsider the chase every eight
 // ticks. Retain the last heading between checks so Link can sidestep.
 function chase(e,dt){
  if(e.timer<=0){face(e.actor,hero);e.timer+=8/60}
  walk(e,1.18,dt)
 }
 function spit(e,duration){
  change(e,'spit',duration,'spit');
  hurt=Math.max(hurt,1);sound('spit')
 }
 // The ordinary type-0 Like Like emerges from the ground. Escaping
 // early leaves the shield intact. Only the captor can return it.
 function like(e,dt){
  const p=e.position,s=dungeon.town;
  if(e.state==='hidden'){
   if(e.buried?distance(p)<.77:distance(p)<=3.4&&valid(p.x,p.z,1))emerge(e)
  }else if(e.state==='eat'){
   hero.position.set(p.x,groundHeight(p.x,p.z)+.04,p.z+.0625);
   if(inputSerial-e.start>=25||e.timer<=0){
    if(inputSerial-e.start<25&&!shield)roadHurt();
    spit(e,80/60);
    if(inputSerial-e.start>=25)return;
    if(!shield)return;
    shield=false;s.shieldThief=e.record.addr;equip();
    begin((function*(){yield* textPages('Link',5,120);journeyGoal()})())
   }
  }else if(e.state==='chase'){
   if(distance(p)<.7&&!rolling&&!hurt&&onHeroLevel(groundHeight(p.x,p.z,1))&&!targets.some(o=>o.state==='eat')){
    e.start=inputSerial;change(e,'eat',95/60,'eat_st','eat_loop')
   }else if(distance(p)<5)chase(e,dt);
   else e.timer=0
  }else if(e.timer<=1e-8)change(e,'chase',0,'wait_move')
 }
 function rupee(e,dt){
  const a=e.actor,p=e.position;
  if(e.state==='lure'){
   e.lure.rotation.y+=dt*2.7;
   if(distance(p)<1.94&&onHeroLevel(groundHeight(p.x,p.z,1))){
    a.visible=true;e.lure.visible=false;burst('chip',p.x,p.y+.08,p.z,.44);change(e,'rise',.32,'junp')
   }
  }else if(e.state==='eat'){
   hero.position.set(p.x,groundHeight(p.x,p.z),p.z+.0625);
   if(e.age>=1&&(!dungeon.rupees||inputSerial-e.start>0x2d)){
    spit(e,1);return
   }
   if(e.timer<=0){
    e.stole||=dungeon.rupees>0;
    e.timer=65/60;dungeon.rupees=Math.max(0,dungeon.rupees-[1,5,20][e.record.type]);hud()
   }
  }else if(e.state==='chase'){
   chase(e,dt);
   if(distance(p)<.68&&!rolling&&!hurt&&onHeroLevel(groundHeight(p.x,p.z,1))&&!targets.some(o=>o.state==='eat')){
    e.start=inputSerial;change(e,'eat',65/60,'eat_st','eat_loop')
   }
  }else if(e.timer<=1e-8)change(e,'chase',0,'wait_move')
 }
 // ScissorsBeetle_Init allocates one detachable projectile per beetle.
 // The hooked blades remain a single hitbox throughout the flight.
 function scissors(record){
  const e=add(record,'Scissors Beetle','ShrineBeetle',.83,20);
  e.jaws=group(active);e.jaws.userData.owner=record.addr;
  paint(e,0);e.blades=[];
  for(const mesh of e.actor.children)if(mesh.isMesh){
   mesh.material.color.setHex(mesh.name.startsWith('carapace')?0xff8448:0x544e70)
  }
  for(const side of [-1,1]){
   const part=asset('ScissorsJaw',e.jaws,.17*side,0,.49);
   for(const mesh of part.children)if(mesh.isMesh){
    mesh.material=mesh.material.clone();e.blades.push(mesh.material)
   }
   part.scale.x*=side;part.rotation.x=pi/2
  }
  change(e,'watch',.25,'walk');snap(e)
 }
 function snap(e){
  const a=e.actor.rotation.y,p=e.position,j=e.jaws;
  j.rotation.y=a;
  j.position.set(p.x+.53*sin(a),p.y+.31,p.z+.53*cos(a));
  const winding=e.state==='wind',open=e.state==='aim'?.31+.28*cos(24*e.age):winding?.63-.54*e.age*60/32:.13;
  for(const m of e.blades)m.emissive.setHex(winding?0xfda341:0x5780aa).multiplyScalar(winding?.34+.66*e.age*60/32:.22);
  for(const m of j.children)m.rotation.y=Math.sign(m.position.x)*open
 }
 // Keep the 180-tick stun separate from damage invulnerability, so
 // Link can follow up immediately. A detached jaw keeps its own flight.
 function boomerang(p,seen){
  if(tiny&&!windRoute.large(room)&&!townRoute.macro())return false;
  for(const e of targets){
   const q=e.position;
   if(!e.hp||e.hit>0||seen.has(e)||e.id===43||!e.actor.visible&&!e.lure?.visible||abs(q.y+.69-p.y)>.55||
      hypot(q.x-p.x,q.z-p.z)>.58)continue;
   seen.add(e);
   if(e.id===64){
    e.stun=180/60;
    if(e.state!=='throw')change(e,'watch',.25);
    cue(e.actor,'damage','wait',.26)
   }else if(e.id===5&&darknutBlocks(e,p.x,p.z)||e.id===42&&e.state!=='walk'&&e.state!=='stun'){
    // Keep the Darknut's shield and the stationary or scripted Armos intact.
    stop(e);return true
   }else{
    if(e.lure){e.lure.visible=false;e.actor.visible=true}
    change(e,'stun',3,e.id===42?'stun':e.id===5?'damage':'piyo')
   }
   sound('crack');burst('chip',q.x,q.y+.55,q.z,.3);
   return true
  }
  return false
 }
 function beetle(e,dt){
  const p=e.position,a=e.actor,j=e.jaws,q=j.position;
  if(e.stun){
   e.stun=Math.max(0,e.stun-dt);
   if(e.stun<1e-8){e.stun=0;cue(a,'walk')}
   if(e.state!=='throw'){e.timer+=dt;snap(e);return}
  }
  if(e.state==='hurt'||e.state==='rest'){
   if(e.timer<=0)change(e,'watch',.24,'walk')
  }else if(e.state==='watch'){
   if(distance(p)<6){
    face(a,hero);
    if(distance(p)<=4&&e.timer<=0)change(e,'aim',80/60,'move_st');
    else walk(e,0x80*60/4096,dt)
   }
  }else if(e.state==='aim'){
   if(e.timer>0){
    // Lock the aim between the 16-frame direction checks.
    if(Math.floor(e.age*60/16)>Math.floor((e.age-dt)*60/16))face(a,hero)
   }
   else{
    a.rotation.y=Math.round(a.rotation.y*4/pi)*pi/4;
    change(e,'wind',32/60,'wait')
   }
  }else if(e.state==='wind'&&e.timer<=0){
   e.direction=a.rotation.y;
   change(e,'throw',64/60,'walk');sound('spit')
  }
  if(e.state!=='throw'){snap(e);contact(e,.91);return}
  // The host circles while the mandibles travel out and home.
  if(!e.stun){
   a.rotation.y=e.direction+pi+Math.floor(e.age*30)*pi/16;walk(e,0x80*60/4096,dt)
  }
  const returning=e.timer<=0;
  const angle=returning?Math.atan2(p.x-q.x,p.z-q.z):e.direction;
  const step=Math.min(returning?hypot(p.x-q.x,p.z-q.z):1,dt*(returning?9:5.6));
  q.x+=sin(angle)*step;q.z+=cos(angle)*step;j.rotation.y+=dt*16;
  if(!returning&&(q.x<=0||q.z<=0||q.x>=W||q.z>=H||groundCodes[index(q.x,q.z)]===15))e.timer=0;
  if(distance(q)<.67&&onHeroLevel(q.y-.35)&&!hurt&&!rolling){
   if(!guardIncoming(q.x-hero.position.x,q.z-hero.position.z))roadHurt();
   e.timer=0
  }
  if(returning&&hypot(p.x-q.x,p.z-q.z)<.5){change(e,'rest',32/60,'wait');snap(e)}
 }
 function update(dt){
  if(sequence||!here())return false;
  lock=Math.max(0,lock-dt);
  if(likes&&dungeon.road.caveChests?.[likes])spawnLikes();
  for(const e of targets){
   if(!e.hp||tiny&&!windRoute.large(room)&&!townRoute.macro())continue;
   e.age+=dt;e.timer-=dt;
   if(e.hit>0){e.hit=Math.max(0,e.hit-dt);if(!e.hit&&e.tint)paint(e,0)}
   if(e.id===43)updateEye(e,dt);
   if(e.id===42)activeArmos(e,dt);
   if(e.id===5)darknut(e,dt);
   if(e.id===20)like(e,dt);
   if(e.id===23)rupee(e,dt);
   if(e.id===64)beetle(e,dt);
   const p=e.position,y=groundHeight(p.x,p.z,1);
   p.y=y+.04+(e.air||0);rockShadow(e.shade,p,y);
   if(sequence)return true
  }
  return victory()
 }
 const hand=new V();
 function animate(dt){
  for(const e of targets)if(e.socket){
   e.socket.visible=e.hp>0&&e.state==='sleep'&&!e.parked;
   e.socket.position.copy(e.position);e.slotMouth.visible=tiny;
   e.light.rotation.y=time*2.7
  }
  if(lever?.glow.visible){
   const glow=lever.glow;
   glow.rotation.y+=dt*2.7;glow.scale.y=1.1+[0,1,2,3,2,1][Math.floor(time*3)%6]*.08
  }
  if(weapon){
   const joint=hero.getObjectByName('hand_R');
   if(joint){
    joint.getWorldPosition(hand);hero.worldToLocal(hand);
    weapon.position.copy(hand);weapon.position.z-=.46
   }
  }
 }
 return {reset,tiles,populate,update,animate,lakeCave,caveEnemies,shoot,shootFrame,strike,dash,boomerang,blocked,available,addArrows,armosPortal,armosExit,
  fortressWave,startDarknut,darknutCleared,armed,bladeDamage,shrinkRuins,targets,arrows,get aiming(){return !!weapon}}
})();
