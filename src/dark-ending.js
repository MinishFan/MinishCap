'use strict';
// Late-game scenes, using the USA script lists from dark-ending-rom.cjs.
const darkEnding=(()=>{
 const R=darkEndingData;
 const S=()=>darkCastle.state();
 const story=()=>S().ending??={};
 const X=()=>sky.X(),Y=()=>sky.Y();
 const lines=script=>(R.messages[script]||[]).map(id=>id&255);
 const ops=(script,name)=>R.commands[script].filter(c=>c[0]===name).map(c=>c.slice(1));
 const say=(name,msg)=>textPages(name,msg>>>8,msg&255);
 const message=(name,script,n=0)=>say(name,R.messages[script][n]);
 const delay=(script,n=0)=>wait(ops(script,'Wait')[n][0]);
 const point=(script,n=0)=>ops(script,'MoveTo')[n];
 const spot=(script,n=0)=>ops(script,'SetEntityPositionRelative')[n];
 const transition=(i)=>R.stages[i];
 const handoff=(e)=>sky.go('h'+e.area+'_'+e.no,e.tx,e.ty,e.layer,e.direction);
 const from=(list,script)=>R.lists[list].find(e=>e.script===script);
 const speed=script=>(ops(script,'SetEntitySpeed')[0]?.[0]??256)/256;
 const playerAt=script=>{
  const v=ops(script,'CallWithArg').find(c=>c[0]==='SetPlayerPos')[1];
  return [v>>>16,v&65535]
 };
 const camera=(x,y)=>{aim={position:new V(x/16,0,y/16)};focus.copy(aim.position)};
 const withCamera=(script,n=0)=>camera(...spot(script,n));
 function music(id,options){
  story().music=id;
  soundtrack.cue(soundtrack.track(room),options)
 }
 function concurrent(...tracks){
  const duration=Math.max(...tracks.map(a=>a.duration));
  return {duration,step(t,dt){for(const a of tracks)a.step?.(Math.min(1,t*duration/a.duration),dt)}}
 }
 function tremor(n){
  const a=aim?.position||hero.position;
  const base=a.clone();aim={position:a.clone()};
  return {...wait(n),step(t){
   aim.position.copy(base);aim.position.x+=sin(117*t)*.105*(1-t);
   aim.position.z+=sin(79*t)*.08*(1-t)
  }}
 }
 let escort,path=[],bonnet,sage,hat,glow,cast=[],panel,skip,filming=false;
 const marks=[],lights=new Set();
 function film(){
  filming=true;
  $('sky').dataset.ending='playing'
 }
 function mark(o,frames){
  const el=document.createElement('span');
  el.className='ending-mark';el.textContent='!';
  document.body.prepend(el);
  marks.push({o,el,end:time+frames/60})
 }
 function light(o,h,r,color=0x5fffe3){
  const map=(impactModels??=buildImpactModels()).puffs[2].map;
  const sprite=new T.Sprite(new T.SpriteMaterial({
   map,color,opacity:.46,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }));
  active.add(sprite);
  lights.add(sprite);
  sprite.userData={target:o,h,r};
  return sprite
 }
 function dim(sprite){
  lights.delete(sprite);sprite.removeFromParent();sprite.material.dispose()
 }
 function visuals(){
  sage?.userData.staff?.userData.pose();
  if(escort?.userData.praying){
   const bow=T.MathUtils.smoothstep(escort.animation.prayer,.32,1);
   hat.position.z=escort.position.z+.09*bow;hat.rotation.x=.17*bow
  }
  for(let i=marks.length-1;i>=0;i--){
   const {el,o,end}=marks[i];
   if(end<=time){el.remove?.();marks.splice(i,1);continue}
   const {x,y,z}=o.position;
   place(el,{x,h:y+2.25,z})
  }
  for(const a of lights){
   const {target,h,r}=a.userData;
   if(target.parent&&target.parent!==active)target.getWorldPosition(a.position);
   else a.position.copy(target.position);
   a.position.y+=h;
   if(a===glow){
    const level=6-abs(6-Math.floor(time*30)%13);
    a.material.color.setHex(level>=3?0xffbe38:0x67ceff);
    a.scale.set(3.2+.22*level,2.1+.18*level,1)
   }else a.scale.setScalar(r*(1+.085*sin(time*11)))
  }
 }
 const rolls=()=>stage===187&&!S().ended&&!!S().ending?.roll;
 const finale=()=>stage===186&&S().boss&&!S().ended;
 function reset(){
  if(filming){delete $('sky').dataset.ending;filming=false}
  for(const {el} of marks)el.remove?.();
  marks.length=0;
  for(const a of lights)dim(a);
  glow=null;
  if(escort&&zelda===escort)zelda=null;
  if(hat)hat.children[0].material.dispose();
  escort=bonnet=sage=hat=null;path=[];cast=[];
  if(original?.ezlo)original.ezlo.visible=true;
  panel?.remove?.();panel=null
 }
 function role(o,name,e){
  o.userData.name=name;o.userData.rom=e.addr;o.userData.script=e.script;
  if(!people.includes(o))people.push(o);
  return o
 }
 function rocks(list){
  for(const e of list||[])if(e.subtype===106&&e.type===5){
   const l=(e.type2>>>8)&3,x=e.x/16,z=e.y/16;
   const o=asset('ObjFallingRock',active,x,z,[1.34,1.52,1.85,1.59][l],groundHeight(x,z)-.06);
   o.userData.rom=e.addr;o.rotation.y=l*1.6
  }
 }
 function open(x,z){
  if(!S().escape)return;
  for(const [pos,l,w,h] of R.blockers[room]||[]){
   const u=pos%64,v=pos>>6;
   if(x>=u&&x<u+w&&z>=v&&z<v+h&&darkCastle.layer(x,z)===l)return false
  }
 }
 function exit(e){
  if(S().escape&&(e.to==='castleGarden'||e.to==='sanctuaryHall'))return false
 }
 function populateEscape(){
  rocks(R.lists[room]);
  if(!['h136_0','h136_28','h136_53','h136_55','h137_1'].includes(room))return;
  const saved=story().trail;
  const pos=room==='h136_0'&&!darkCastle.flag(0x7a)?spot('ZeldaCastleEscape'):
   saved?.room===room&&hypot(X()-saved.x,Y()-saved.y)<36?[saved.x,saved.y]:
   room==='h136_0'&&X()===408&&Y()===456?point('ZeldaCastleEscape'):[X(),Y()];
  const e=from('escape','ZeldaCastleEscape');
  zelda=escort=role(princess(...pos),Z,e);escort.rotation.y=hero.rotation.y;
  path=saved?.room===room&&saved.path?.length===20?saved.path:[];
  if(!path.length)seedTrail(...pos)
 }
 // ZeldaFollower's history is twenty *changed* player samples. The oldest
 // entry owns its collision plane, facing and height even across stairs.
 function seedTrail(x,y){
  const u=Math.floor(X()),v=Math.floor(Y());
  const dx=Math.trunc((u-x)*256/20),dy=Math.trunc((v-y)*256/20);
  path=Array.from({length:20},(_,i)=>[u-(i*dx>>8),v-(i*dy>>8),hero.position.y,
    escort.rotation.y,sky.state().layer,false])
 }
 function rememberTrail(){
  const a=escort.position;
  story().trail={room,x:a.x*16,y:a.z*16,path}
 }
 function followZelda(dt){
  if(!escort)return;
  const x=Math.floor(X()),y=Math.floor(Y());
  const state=[x,y,hero.position.y,hero.rotation.y,sky.state().layer,palaceMotion.airborne()];
  const last=path.at(-1);
  if(state.some((n,i)=>n!==path[0][i])||last[5]||hypot(x-last[0],y-last[1])>24){
   path.pop();path.unshift(state)
  }
  const [u,v,h,face,layer]=path.at(-1);
  escort.position.set(u/16,h,v/16);escort.rotation.y=face;
  escort.userData.layer=layer;
  rememberTrail()
 }
 function* blockedGate(){
  const m='CutsceneOrchestratorCastleEscape',p='PlayerCastleEscape',z='ZeldaCastleEscape';
  placeAt(escort,...spot(z));
  yield concurrent(motion(hero,point(p),speed(p)),motion(escort,point(z),speed(z)));
  hero.rotation.y=escort.rotation.y=0;
  yield* message(E,m);
  darkCastle.set(ops(m,'SetLocalFlag')[0][0]);
  seedTrail(...point(z));rememberTrail();
  darkCastle.milestone(184);darkCastle.save()
 }
 function* escape(rescued){
  const m='Npc4ECastleCollapsing',p='PlayerCastleCollapsing',z='ZeldaAfterDefeatingV2';
  const girl=rescued||zelda;
  sound('crack');yield tremor(ops(m,'Wait')[0][0]);aim=null;
  cue(hero,'ev_kyoro');cue(girl,'surprise_st','tremble');
  S().escape=true;S().ended=false;S().boss=false;S().ending={};music('collapse');
  yield tremor(hero.animation.clip.frames);aim=null;
  yield* message(E,m);
  release(hero);release(girl);
  const a=ops(p,'MoveToOffset')[0],b=ops(z,'MoveToOffset').at(-1);
  yield concurrent(motion(hero,[X()+a[0],Y()+a[1]],speed(p)),
   motion(girl,[girl.position.x*16+b[0],girl.position.z*16+b[1]],speed(z)));
  darkCastle.set(ops(m,'SetLocalFlag')[0][0]);
  const i=ops(m,'CallWithArg').find(c=>c[0]==='NPC4E_DoScreenTransition')[1];
  yield* handoff(transition(i));
  yield* blockedGate()
 }
 function* wrath(){
  hero.rotation.y=pi;face(escort,hero);cue(escort,'surprise_st','tremble');cue(hero,'ev_kyoro');
  sound('crack');flash=.51;burst('chip',8.5,1.72,4.5,1.5);
  music('wrath');yield tremor(120);aim=null;
  yield* say(Vt,0x164f);
  yield wait(30);
  release(hero);release(escort);S().escape=false;delete story().trail;
  flash=.45;yield* handoff(R.vaati)
 }
 function update(dt){
  if(sequence)return;
  if(rolls()){begin(credits());return true}
  if(finale()){begin(ending());return true}
  if(!S().escape)return;
  if(room==='h136_0'&&!darkCastle.flag(0x7a)){begin(blockedGate());return true}
  followZelda(dt);
  if(room==='h137_1'&&(X()-136)**2+(Y()-64)**2<0x901&&!palaceMotion.airborne()){
   begin(wrath());return true
  }
 }
 function objective(){
  if(rolls())return 'Credits';
  if(finale())return 'The Minish Door';
  if(S().escape)return room==='h137_1'?'Approach the sanctuary with Zelda':'Take Zelda through the west stairway to the sanctuary'
 }
 function populate(){
  if(finale()||rolls())populateFilm();
  else if(S().escape)populateEscape()
 }
 // NPC4E_DoScreenTransition indexes six dark areas and their restored
 // counterparts. The older field, castle and sanctuary scenes share IDs
 // with the playable chapters.
 const names={128:['castleEntry','castleHall','castleThrone'],129:['sanctuaryGate'],0:['woods'],6:['summit']};
 const sceneName=e=>names[e.area]?.[e.no]||'h'+e.area+'_'+e.no;
 const syncTarget=script=>ops(script,'CallWithArg').find(c=>c[0]==='NPC4E_DoScreenTransition')?.[1];
 function standing(e){
  const u=e.x/16,v=e.y/16;
  return [active,u,v,groundHeight(u,v)+.04]
 }
 function duo(list){
  const a=R.lists[list],z=a.find(e=>e.subtype===40),m=a.find(e=>e.subtype===15);
  escort=zelda=role(princess(z.x,z.y),Z,z);
  sage=role(darkArt.sage(...standing(m)),E,m);
  const target=playerAt(a[0].script);
  placeAt(hero,...target);hero.rotation.y=-pi/2;
  escort.rotation.y=pi/2;sage.rotation.y=0;
  if(list==='outro'){
   sage.visible=false;
   const h=a.find(e=>e.subtype===106);
   hat=darkArt.cap(...standing(h));hat.userData.rom=h.addr;
   // The freed cap's cloth turns russet. Preserve the circlet and jewel
   // on its shared palette and leave Vaati's costume untouched.
   const mesh=hat.children[0],cloth=mesh.material=mesh.material.clone();
   cloth.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',[
     '#include <map_fragment>',
     'if (diffuseColor.b > diffuseColor.r) {',
     '  diffuseColor.rgb = vec3(.16,.018,.002) + diffuseColor.b*vec3(3.2,.56,.05);',
     '}'
    ].join('\n'))
   };
  }
  withCamera(a[0].script)
 }
 function petrify(o){
  o.animation.frozen=true;
  const normal=[];
  o.traverse(m=>{
   if(!m.isMesh)return;
   normal.push([m,m.material]);m.material=m.material.clone();
   m.material.color.setHex(0x9588a4);m.material.map=null;m.material.roughness=1
  });
  return ()=>{
   for(const [m,source] of normal){m.material.dispose();m.material=source}
   o.animation.frozen=false
  }
 }
 function populateFilm(){
  film();
  const page=story().page??6;
  hero.visible=page===6||page===15;
  cap=true;companion.visible=page===6;
  if(page===6){duo('outro');return}
  if(page===15){
   duo(15);
   if(rolls()){
    // A replay of chapter 161 resumes after the farewell. Restore the
    // same courtyard behind the choice as on a continuous playthrough.
    sage.visible=false;cap=false;sanctuary.state().gate=false;
    placeAt(hero,...farewellPosition());
    hero.rotation.y=escort.rotation.y=pi;
    const [x,y]=spot('Npc4EFixedEverything',1);camera(x,y-32)
   }
   return
  }
  const a=R.lists[page];
  withCamera(a[0].script);
  if(page===11)aim.offsetZ=0;
  if(page===7||page===9)rocks(a);
  for(const e of a.slice(1)){
   if(page===11){
    const o=e.subtype===22?role(actor('Castle Maid','CastleMaid',e.x,e.y),'Castle Maid',e):soldier(e);
    const [[signal]]=ops(e.script,'WaitForSyncFlagAndClear');
    const [[pause],[turn]]=ops(e.script,'Wait');
    o.rotation.y=pi-ops(e.script,'SetAnimationState')[0][0]*pi/4;
    cast.push({o,signal,pause,turn,thaw:petrify(o)})
   }else if(page===12||page===13){
    const [parent,x,z,y]=standing(e);
    const o=page===12?asset('EnemyOctorok',parent,x,z,1.04,y):asset('EnemyTektight',parent,x,z,.81,y);
    o.userData.rom=e.addr;o.userData.script=e.script;
    const [[signal]]=ops(e.script,'WaitForSyncFlagAndClear');
    o.rotation.y=pi-ops(e.script,'SetAnimationState')[0][0]*pi/4;
    cast.push({o,signal})
   }
  }
 }
 function* filmPage(page){
  const e=transition(page),target=sceneName(e);
  story().page=page;
  if(darkCastle.here(target))sky.state().arriving=e.layer;
  if(target==='sanctuaryGate')sanctuary.state().gate=true;
  yield* fadeTo(target,e.tx,e.ty,populateJourney)
 }
 // Three fast pulses and a slower final expansion use the two radius
 // and rotation rates from WhiteTriangleEffect. Face the gameplay view.
 function* wishPulse(slow=false){
  const frames=slow?126:32;
  const triangle=new T.Mesh(new T.CircleGeometry(1,3,pi/2),new T.MeshBasicMaterial({
   color:0xf4ffff,depthTest:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending
  }));
  active.add(triangle);triangle.position.copy(escort.position);triangle.position.y+=.8;
  triangle.rotation.x=-cameraPitch;triangle.renderOrder=10;
  sound('portalSpell');
  yield {...wait(frames),step(t){
   triangle.scale.setScalar(t*frames*(slow?.25:1));
   triangle.rotation.z=2*pi*t*frames/(slow?32:16);
   triangle.material.opacity=.6*(1-t)**2
  }};
  triangle.removeFromParent();triangle.material.dispose();triangle.geometry.dispose()
 }
 function* shatter(script){
  // Split the actual cap mesh into eight pieces around its vertical axis.
  const mesh=hat.children.find(o=>o.isMesh),g=mesh.geometry,p=g.attributes.position;
  const cuts=Array.from({length:8},()=>[]);
  for(let i=0;i<g.index.count;i+=3){
   const id=g.index.getX(i);
   const j=Math.floor(4*Math.atan2(p.getX(id),p.getZ(id))/pi+8)%8;
   cuts[j].push(...g.index.array.subarray(i,i+3))
  }
  const pieces=cuts.map(ids=>{
   const part=new T.Mesh(g.clone().setIndex(ids),mesh.material);
   const box=new T.Box3(),v=new V();
   for(const id of ids)box.expandByPoint(v.fromBufferAttribute(p,id));
   const center=box.getCenter(new V());
   part.geometry.translate(-center.x,-center.y,-center.z);
   part.scale.copy(mesh.scale);hat.add(part);
   return {part,center:center.multiply(mesh.scale).add(mesh.position)}
  });
  mesh.visible=false;flash=.4;sound('crack');
  yield {...delay(script),step(t){
   mesh.material.emissive.setRGB(1.45*t,.83*t,.26*t);
   pieces.forEach(({part,center},i)=>{
    const a=pi*(i+.5)/4,d=4*t/hat.scale.x;
    part.position.set(center.x+d*sin(a),center.y+d*(1.9-2.25*t),center.z+d*cos(a));
    part.rotation.x=t*(i+4);part.rotation.z=sin(a)*t*5;
    part.scale.copy(mesh.scale).multiplyScalar(1-t)
   })
  }};
  hat.visible=false;
  for(const {part} of pieces){part.removeFromParent();part.geometry.dispose()}
 }
 function staffLight(){
  const tip=sage.userData.staff?.userData.tip;
  return tip?light(tip,0,1.3):light(sage,1.15,2.4)
 }
 function* castSpell(){
  cue(sage,'serious_talk',null,72/60);sound('portalNote');
  const spark=staffLight();
  yield wait(72);dim(spark);release(sage)
 }
 function* dismount(b){
  companion.visible=false;equip();
  bonnet=group(active);bonnet.userData.name=E;
  const flying=makeBonnet();groundBonnet(bonnet,flying);
  bonnet.position.copy(hero.position);bonnet.position.y+=1.4;
  const halo=light(bonnet,.3,1.75);
  sound('portalSpell');
  yield {...delay(b),step(t,dt){playBonnet(flying,dt)}};
  const drift=motion(bonnet,point(b),speed(b));
  yield {...drift,step(t,dt){drift.step(t);bonnet.position.y+=.48*sin(t*pi);playBonnet(flying,dt)}};
  yield {...delay(b,1),step(t,dt){playBonnet(flying,dt)}};
  dim(halo);sound('portalNote');
  const top=bonnet.position.y,base=groundHeight(bonnet.position.x,bonnet.position.z);
  yield {...wait(17),step(t,dt){bonnet.position.y=top+(base-top)*t*t;playBonnet(flying,dt)}};
  hero.rotation.y=escort.rotation.y=pi;
  bonnet.rotation.y=0;
  yield {...delay(b,2),step(t,dt){playBonnet(flying,dt)}};
  mark(bonnet,60);yield delay(b,3);
  bonnet.visible=false;sage.visible=true;
  const veil=light(sage,.84,3.2);
  const normal=[];
  sage.traverse(o=>{
   if(!o.isMesh)return;
   normal.push([o,o.material]);o.material=o.material.clone();o.material.color.setScalar(.015)
  });
  sound('portalSpell');
  yield {...wait(173),step(t){
   const k=T.MathUtils.smoothstep(t,.75,1);
   for(const [o,source] of normal)o.material.color.setScalar(.015).lerp(source.color,k);
   veil.material.opacity=.15+.32*sin(t*pi)**2
  }};
  for(const [o,source] of normal){o.material.dispose();o.material=source}
  dim(veil)
 }
 function* magic(){
  const m='Npc4EOutro',z='ZeldaOutro',b='EzloCapOutro',c='CutsceneMiscObjectMinishCapOutro';
  darkCastle.set(0x7f);music('beat');
  yield delay(m);
  for(const [i,[dir]] of ops('PlayerAtOutro','SetAnimationState').entries()){
   hero.rotation.y=pi-dir*pi/4;yield delay('PlayerAtOutro',i)
  }
  cue(escort,'surprise_st','surprise_lp');
  mark(escort,60);mark(hero,60);
  yield delay(z);release(escort);
  yield motion(escort,[escort.position.x*16+ops(z,'WalkEast')[0][0]*speed(z),escort.position.z*16],speed(z));
  release(hero);face(hero,escort);face(escort,hero);
  yield* message(Z,m);yield delay(m,1);
  yield* dismount(b);
  for(const o of [hero,escort,sage])mark(o,60);
  cue(escort,'surprise_st','surprise_lp');yield delay(z,1);release(escort);
  yield* message(E,m,1);yield delay(m,2);
  yield* message(E,m,2);yield* castSpell();
  // Raise the Wishing Cap first, then carry it level to Zelda. The
  // second signal lowers it only after she has turned to face south.
  const halo=light(hat,.4,2.2),floor=hat.position.y;
  yield {...wait(32),step(t){hat.position.y=floor+2*t}};
  const [x,y]=point(c),start=hat.position.clone(),finish=new V(x/16,start.y,y/16);
  yield {...wait(start.distanceTo(finish)*16/speed(c)),step(t){hat.position.lerpVectors(start,finish,t)}};
  yield delay(m,3);hero.rotation.y=-pi/2;escort.rotation.y=0;
  const blessing=light(escort,.7,2.7);
  yield delay(m,4);
  yield {...wait((32-13)*2),step(t){hat.position.y=finish.y+(escort.position.y+1.38-finish.y)*t}};
  dim(halo);dim(blessing);sound('portalNote');yield wait(8);
  yield* message(E,m,3);soundtrack.cue(null);
  yield* message(E,m,4);yield* castSpell();
  escort.userData.praying=true;cue(escort,'wait');
  const prayer=light(escort,1,3.5),magic=staffLight();
  const ring=new T.Mesh(new T.RingGeometry(.86,.91,48),new T.MeshBasicMaterial({
   color:0x61ffdc,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending
  }));
  ring.rotation.x=-pi/2;ring.position.copy(escort.position);ring.position.y+=.08;active.add(ring);
  sound('portalNote');yield delay(z,2);
  for(const i of [3,4,5]){yield* wishPulse();yield delay(z,i)}
  yield* wishPulse(true);dim(prayer);dim(magic);
  ring.removeFromParent();ring.geometry.dispose();ring.material.dispose();
  yield* shatter(c);escort.userData.praying=false;music('wish')
 }
 function* restoreHyrule(){
  function react(frame){
   for(const a of cast){
    const {o,start,pause,turn}=a,age=frame-start;
    if(age<0||!o.visible)continue;
    if(!a.thaw){
     // CreateDeathFx removes the actor on the signal, skipping the
     // combat animation's lead-in to the first puff.
     const p=o.position;
     o.visible=false;burst('enemy',p.x,p.y,p.z,.8).age=.24;
     sound('octoDead');continue
    }
    if(!a.marked){
     a.marked=true;mark(o,pause);
     if(o.animation.clips.brace)cue(o,'brace')
    }
    if(age<pause)continue;
    if(o.animation.cue)release(o);
    o.rotation.y=Math.floor((age-pause)/turn)%2?-pi/2:pi/2
   }
  }
  let page=syncTarget('Npc4EOutro');
  while(page!==15){
   yield* filmPage(page);
   const name=R.lists[page][0].script;
   const signals=ops(name,'SetSyncFlag');
   const soundCue=ops(name,'PlaySound')[0]?.[0];
   if(soundCue==='SFX_APPARATE')sound('portalNote');
   yield delay(name);
   if(soundCue==='SFX_EVAPORATE')sound('portalSpell');
   if(page===11){
    // SetFade7/6 advance a 256-step white fade. Flag 1 restores everyone
    // at its peak. Only the exclamations and glances are staggered.
    const [[out],[back]]=ops(name,'SetFadeTime');
    yield {...wait(256/out),step(t){flash=.5*t}};
    for(const a of cast)a.thaw();
    sound('portalNote');
    yield {...wait(256/back),step(t){flash=.5*(1-t)}};
   }else if(soundCue==='SFX_EVAPORATE')flash=.34;
   if(signals.length){
    // Keep every reaction on the same clock, including the first
    // monster's immediate disappearance after the opening wait.
    const waits=ops(name,'Wait');
    let duration=0;
    for(const [i,[flag]] of signals.entries()){
     if(page===11&&!i)continue;
     if(i)duration+=waits[i][0];
     cast.find(a=>a.signal===flag).start=duration
    }
    duration+=waits.at(-1)[0];
    react(0);
    yield {...wait(duration),step(t){react(Math.floor(t*duration+1e-8))}}
   }
   page=syncTarget(name)
  }
  yield* filmPage(page);sound('portalNote')
 }
 function greenCap(){
  const {mesh,g,p,ids}=linkCapSurface(original);
  const box=new T.Box3(),v=new V();
  for(const i of ids)box.expandByPoint(v.fromBufferAttribute(p,i));
  const center=box.getCenter(new V()),span=box.getSize(new V());
  g.translate(-center.x,-center.y,-center.z);
  const hat=new T.Mesh(g,mesh.material);hat.scale.setScalar(.85/Math.max(span.x,span.y,span.z));
  hat.name='Little green cap';active.add(hat);return hat
 }
 function lightDoor(){
  const e=R.lists[15].find(a=>a.subtype===62);
  glow=light({position:new V(e.x/16,0,e.y/16)},1.05,3);
  glow.userData.rom=e.addr;glow.material.opacity=.67
 }
 function* closeDoor(m){
  yield delay(m,4);
  sanctuary.state().gate=false;flash=.52;sound('portalNote');
  const frames=ops(m,'Wait')[5][0];
  yield {...wait(frames),step(t){
   glow.material.opacity=.67*Math.max(0,1-Math.floor(t*frames/4)/16)
  }};
  dim(glow);glow=null
 }
 function* giveCap(m,p,x,y){
  yield* castSpell();
  // The little hat is created one pixel south of the player. Keep it
  // overhead through the line, then descend as the camera follows.
  const gift=greenCap(),height=hero.position.y;
  gift.position.set(hero.position.x,height+3.45,hero.position.z+1/16);
  gift.rotation.y=-pi/6;
  const halo=light(gift,0,1.52,0xffdb79);
  sound('portalNote');yield* message(E,m,2);
  const a=aim.position.clone(),b=new V(x/16,0,y/16);
  yield {...wait(129),step(t){
   aim.position.lerpVectors(a,b,Math.min(1,Math.max(0,(129*t-8)/32)));
   gift.position.y=height+3.45-1.03*t*t
  }};
  hero.rotation.y=0;cue(hero,'item_get_st','item_get_lp',68/60);sound(2);
  dim(halo);yield wait(68);yield delay(p);
  // Lower the gift onto the hair and settle it with three small tugs.
  cue(hero,'item_get_ed',null,32/60);
  yield {...wait(32),step(t){gift.position.y=height+2.42-.96*t;gift.rotation.y=-pi/6*(1-t)}};
  gift.removeFromParent();gift.geometry.dispose();
  cap=false;equip();
  cue(hero,'ev_yes',null,66/60);
  yield {...wait(66),adjustCap:true};
  release(hero);yield wait(14);
  hero.rotation.y=0;yield delay(p,1);hero.rotation.y=pi/2;yield delay(p,2);hero.rotation.y=pi
 }
 function* shrinkSage(s){
  const spark=staffLight();
  cue(sage,'serious_talk',null,136/60);sound('portalSpell');
  yield wait(136);release(sage);yield delay(s,3);
  soundtrack.cue(null);dim(spark);sound('portalNote');flash=.26;
  const full=sage.scale.clone(),start=sage.position.clone();
  // Minish Ezlo squashes, springs upward, shrinks at the apex and falls.
  const phases=[[12,1,1,0,0],[3,1.33,.49,0,6],[15,.344,1.45,15,6],[10,.30,.29,35,6],[25,.30,.29,0,6]];
  for(const [frames,width,height,lift,offset] of phases){
   const size=sage.scale.clone(),to=full.clone().multiply(new V(width,height,width));
   const a=sage.position.clone(),b=start.clone().add(new V(0,lift/16,offset/16));
   yield {...wait(frames),step(t){
    sage.scale.lerpVectors(size,to,t);sage.position.lerpVectors(a,b,b.y<a.y?t*t:t)
   }}
  }
  yield delay(s,4)
 }
 function farewellPosition(){
  const walk='PlayerSayGoodbye',[x,y]=point('PlayerAtEzlo');
  return [x,y-ops(walk,'WalkNorth')[0][0]*speed(walk)]
 }
 function* goodbye(){
  const fixed='Npc4EFixedEverything',m='Npc4EMinishPortalClosing',s='MinishEzloGoodbye',p='PlayerGetGreenCap';
  yield delay(fixed);
  const [x,y]=spot(fixed,1),frames=abs(spot(fixed)[1]-y);
  yield* pan(x,y,frames/60);
  face(hero,escort);face(escort,hero);
  yield* message(Z,fixed);yield* message(E,fixed,1);
  lightDoor();mark(sage,36);sound('crack');
  yield tremor(ops(s,'Wait')[0][0]);sage.rotation.y=pi/2;yield delay(s,1);
  sage.rotation.y=hero.rotation.y=escort.rotation.y=pi;
  yield* pan(x,y-32,32/60);yield tremor(ops(m,'Wait')[0][0]);yield delay(m,1);
  sage.rotation.y=pi/2;yield delay(s,2);sage.rotation.y=0;
  yield* message(E,m);
  // Keep the 47° elevation and orbit a little as Link steps forward.
  // In a straight view the raised green cap covers the sage's face.
  const approach=motion(hero,point('PlayerAtEzlo'),speed('PlayerAtEzlo'));
  yield {...approach,step(t){
   approach.step(t);aim.orbit=.56*T.MathUtils.smoothstep(t,0,1)
  }};
  hero.rotation.y=pi;
  yield* message(E,m,1);yield* giveCap(m,p,x,y);
  yield delay(m,2);yield* message(E,m,3);yield* message(E,m,4);
  yield {...wait(32),step(t){
   aim.position.z=(y-32*t)/16;aim.orbit=.56*(1-T.MathUtils.smoothstep(t,0,1))
  }};
  yield* shrinkSage(s);
  for(const [i,[u,v]] of ops(s,'MoveToOffset').entries()){
   yield motion(sage,[16*sage.position.x+(u<<16>>16),16*sage.position.z+(v<<16>>16)],speed(s));
   if(!i)yield delay(s,5)
  }
  sage.rotation.y=0;
  yield motion(hero,farewellPosition(),speed('PlayerSayGoodbye'));
  yield delay(m,3);yield* message(E,m,5);
  yield motion(sage,point(s),speed(s));
  sage.visible=false;yield* closeDoor(m)
 }
 function* ending(){
  if(!finale()){
   S().boss=true;S().escape=false;S().ended=false;
   S().ending={page:6};darkCastle.milestone(186)
  }
  if(!sage)populateFilm();
  if(story().page!==15){
   if(!archive.starts[186])darkCastle.save();
   yield* magic();yield* restoreHyrule()
  }
  yield* goodbye();yield* credits()
 }
 // Keep the original picture changes and replay length. The two 32-tick
 // fades of each former text block now contribute to the picture's hold.
 const gallery=[];
 for(const {action,entry,frames} of R.staff){
  if(action===1)gallery.push({picture:entry,duration:0});
  gallery.at(-1).duration+=frames+(action===2?64:0)
 }
 function holdCredit(frames,offset=0,total=frames){
  const serial=inputSerial;
  return {...wait(frames),step(t){
   if(serial!==inputSerial){skip=true;action.elapsed=action.duration;return}
   const age=offset+t*frames;
   if(panel.firstElementChild)panel.firstElementChild.style.opacity=Math.min(1,age/32,(total-age)/32)
  }}
 }
 function* staff(){
  skip=false;panel=document.createElement('div');
  panel.className='ending-credits';panel.hidden=false;
  panel.setAttribute('role','region');panel.setAttribute('aria-label','Illustrated credits');
  document.body.prepend(panel);
  const pictures=['A young swordsman carrying a sheathed blade','A princess with a shield',
   'The living cap','The swordsman wearing his companion','A tiny traveler under a clover',
   'The wind mage','Two friends reunited','A tiny hero facing a giant slime',
   'Stained glass with the Four Sword and four Elements'];
  for(const {picture,duration} of gallery){
   panel.dataset.picture=String(picture);
   panel.dataset.side=[0,3,4,7].includes(picture)?'left':'right';
   panel.innerHTML='<div style="opacity:0"><img src="credits/'+picture+'.svg" alt="'+pictures[picture]+'"></div>';
   // The former three-second title now opens directly onto the first print.
   const lead=picture===0?180:0;
   if(lead)yield holdCredit(lead,0,duration+lead);
   if(skip)break;
   yield holdCredit(duration,lead,duration+lead);
   if(skip)break
  }
  panel.remove?.();panel=null
 }
 function homeSnapshot(s){
  // The replay keeps the staff roll. Only the playable copy leaves the film.
  const dark={...s.dungeon.dark,ended:true,escape:false,anchor:null};
  delete dark.ending;delete dark.vaati;delete dark.rematch;
  return {...s,room:'bed',x:93,y:72,tiny:false,shrineLayer:1,hp:undefined,
   dungeon:{...s.dungeon,dark}}
 }
 function legacyHome(s){
  // Older exports resumed at the start of The Bells. Only migrate that
  // exact handoff, never a later position or a selected chapter replay.
  const before=archive.starts[179],end=archive.furthest;
  if(s.stage===179&&s.dungeon?.dark?.ended&&s.dungeon.dark.gameClear&&
     s.room===before?.room&&s.x===before.x&&s.y===before.y&&
     end?.stage===187&&end.dungeon?.dark?.gameClear&&end.dungeon.dark.ending?.roll)
   return homeSnapshot(end)
 }
 function finishGame(chosen){
  runReplay.finish();
  // Chapter replays use historic gear. A rematch reached from the castle
  // uses the live inventory, including changes made during the battle.
  const saved=archive.furthest,replay=gameSnapshot();
  const replaying=!replay.dungeon.dark.rematch&&saved?.stage===187&&saved.dungeon?.dark?.ended&&
   lastCheckpoint?.stage>=185&&!lastCheckpoint.dungeon?.dark?.ended;
  const home=homeSnapshot(replaying?saved:replay);
  replay.dungeon.dark.creditsSeen=replay.dungeon.dark.gameClear=true;
  restore(home);
  // Preserve the staff roll separately. Declining the immediate save keeps
  // the previous slot intact until the player chooses Continue exploring.
  archive.starts[187]??=replay;
  if(chosen)saveGame();
  else if(archive.furthest?.dungeon?.dark?.ended)writeCheckpoint(archive.furthest,false);
  demoScreen.finish(chosen?null:saveGame)
 }
 function* credits(){
  film();
  if(!rolls()){
   darkCastle.milestone(187);story().roll=true;
   goal={label:'The End',auto:false,complete:true};
   hud()
  }
  music('credits',{loop:true});
  yield* staff();
  soundtrack.cue(null);
  const labels=source.groups[0][16].split(/\{Var:\d\}/).slice(1).map(s=>s.trim());
  $('speaker').textContent='Save game';
  const save=(yield* roadOptions(labels))===0;
  finishGame(save)
 }
 return {lines,ops,say,escape,populate,update,reset,open,exit,objective,ending,credits,legacyHome,
  get filming(){return filming},visuals}
})();
