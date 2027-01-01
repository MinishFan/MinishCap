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
  return [v&65535,v>>>16]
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
 let escort,path=[],bonnet,sage,hat,glow,cast=[],panel,skip;
 const rolls=()=>stage===187&&!S().ended&&!!S().ending?.roll;
 const finale=()=>stage===186&&S().boss&&!S().ended;
 function reset(){
  if(escort&&zelda===escort)zelda=null;
  escort=bonnet=sage=hat=null;path=[];cast=[];
  if(original?.ezlo)original.ezlo.visible=true;
  if(glow){glow.removeFromParent();glow.material.dispose();glow=null}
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
   hat=darkArt.cap(...standing(h));hat.userData.rom=h.addr;hat.visible=false;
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
  const page=story().page??6;
  hero.visible=page===6||page===15;
  cap=true;companion.visible=page===6;
  if(page===6){duo('outro');return}
  if(page===15){duo(15);return}
  const a=R.lists[page];
  withCamera(a[0].script);
  if(page===7||page===9)rocks(a);
  for(const e of a.slice(1)){
   if(page===11){
    const maid=e.subtype===22;
    const o=role(actor(maid?'Castle Maid':'Guard',maid?'CastleMaid':'CastleGuard',e.x,e.y,maid?1.54:1.75),maid?'Castle Maid':'Guard',e);
    o.rotation.y=0;cast.push({e,o,thaw:petrify(o)})
   }else if(page===12||page===13){
    const [parent,x,z,y]=standing(e);
    const o=asset(page===12?'EnemyOctorok':'EnemyTektight',parent,x,z,.98,y);
    o.userData.rom=e.addr;
    const dir=ops(e.script,'SetAnimationState')[0]?.[0]??4;
    o.rotation.y=pi-dir*pi/4;cast.push({o,e})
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
 function pulse(o,r=.8){
  flash=.24;const p=o.position;
  burst('chip',p.x,p.y+.91,p.z,r);sound(6)
 }
 function* magic(){
  const m='Npc4EOutro',z='ZeldaOutro',b='EzloCapOutro',c='CutsceneMiscObjectMinishCapOutro';
  darkCastle.set(0x7f);music('beat');
  yield delay(m);
  for(const [i,[dir]] of ops('PlayerAtOutro','SetAnimationState').entries()){
   hero.rotation.y=pi-dir*pi/4;yield delay('PlayerAtOutro',i)
  }
  cue(escort,'surprise_st','surprise_lp');
  yield delay(z);release(escort);
  yield motion(escort,[escort.position.x*16+ops(z,'WalkEast')[0][0],escort.position.z*16],speed(z));
  release(hero);face(hero,escort);face(escort,hero);
  yield* message(Z,m);yield delay(m,1);
  // Keep the capless Link duplicate. Move a separate animated Exelo
  // from his head to the scripted position of the restored sage.
  companion.visible=false;equip();
  bonnet=group(active);bonnet.userData.name=E;
  const flying=makeBonnet();groundBonnet(bonnet,flying);
  bonnet.position.copy(hero.position);bonnet.position.y+=1.4;
  pulse(hero);yield delay(b);
  const drift=motion(bonnet,point(b),speed(b));
  yield {...drift,step(t,dt){drift.step(t);bonnet.position.y+=.62*sin(t*pi);playBonnet(flying,dt)}};
  face(hero,bonnet);face(escort,bonnet);yield delay(b,1);
  const top=bonnet.position.y,base=groundHeight(bonnet.position.x,bonnet.position.z);
  yield {...wait(24),step(t,dt){bonnet.position.y=top+(base-top)*t*t;playBonnet(flying,dt)}};
  pulse(bonnet);yield delay(b,2);yield delay(b,3);
  bonnet.visible=false;sage.visible=true;
  pulse(sage,1.35);cue(escort,'surprise_st','surprise_lp');
  yield delay(z,1);release(escort);face(escort,sage);face(sage,escort);
  yield* message(E,m,1);yield delay(m,2);
  yield* message(E,m,2);yield delay(m,3);
  hero.rotation.y=-pi/2;escort.rotation.y=0;
  // sub_08094B0C raises the cap one pixel per frame. sub_08094B3C
  // lowers it half as fast to the top of Zelda's head.
  const floor=hat.position.y;
  hat.visible=true;pulse(hat);
  yield {...wait(32),step(t){hat.position.y=floor+2*t}};
  yield motion(hat,point(c),speed(c));
  yield delay(m,4);
  const high=hat.position.y;
  yield {...wait((32-13)*2),step(t){hat.position.y=high+(escort.position.y+1.48-high)*t}};
  yield delay(c);yield* message(E,m,3);
  cue(sage,'serious_talk');yield* message(E,m,4);release(sage);
  cue(escort,'exciting');yield delay(z,2);
  for(const i of [3,4,5]){pulse(escort,1.55);yield delay(z,i)}
  flash=.44;music('wish')
 }
 function* restoreHyrule(){
  let page=syncTarget('Npc4EOutro');
  while(page!==15){
   yield* filmPage(page);
   const name=R.lists[page][0].script;
   const waits=ops(name,'Wait');
   yield delay(name);
   if(page===11){
    flash=.45;sound(6);yield wait(32);
    for(const [i,n] of [2,4,8,16,32].entries()){
     yield delay(name,i+1);
     for(const a of cast)if(ops(a.e.script,'WaitForSyncFlagAndClear')[0][0]===n){
      a.thaw();pulse(a.o);a.o.rotation.y=pi/2
     }
    }
    const duration=waits.at(-1)[0];
    yield {...wait(duration),step(t){
     for(const {o,e} of cast){
      const [a,b]=ops(e.script,'Wait').map(([v])=>v);
      const n=t*duration;
      o.rotation.y=n<a?0:n<a+b?pi/2:-pi/2
     }
    }}
   }else if(page===12||page===13){
    for(let i=0;i<cast.length;i++){
     const a=cast.find(a=>ops(a.e.script,'WaitForSyncFlagAndClear')[0][0]===1<<i);
     const o=a.o;burst('chip',o.position.x,o.position.y+.31,o.position.z,.72);
     o.visible=false;sound('crack');yield delay(name,i+1)
    }
   }else {flash=.34;sound(6)}
   page=syncTarget(name)
  }
  yield* filmPage(page)
 }
 function greenCap(){
  const {mesh,g,p,ids}=linkCapSurface(original);
  const box=new T.Box3(),v=new V();
  for(const i of ids)box.expandByPoint(v.fromBufferAttribute(p,i));
  const center=box.getCenter(new V()),span=box.getSize(new V());
  g.translate(-center.x,-center.y,-center.z);
  const hat=new T.Mesh(g,mesh.material);hat.scale.setScalar(.85/Math.max(span.x,span.y,span.z));
  active.add(hat);return hat
 }
 function* closeDoor(m){
  const e=R.lists[15].find(a=>a.subtype===62);
  const models=impactModels??=buildImpactModels();
  glow=new T.Sprite(new T.SpriteMaterial({
   color:0x9fe5ff,map:models.puffs[2].map,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }));
  glow.position.set(e.x/16,1.05,e.y/16);glow.userData.rom=e.addr;active.add(glow);
  // MinishVillageObject_Type1 runs its palette cycle every two frames
  // after sub_0808D2CC, then drops one alpha step every four frames.
  for(const i of [4,5]){
   const frames=ops(m,'Wait')[i][0];
   if(i===5){sanctuary.state().gate=false;flash=.52;sound(6)}
   yield {...wait(frames),step(t){
    const level=6-abs(6-(Math.floor(t*frames/2)%13));
    glow.scale.set(3.2+.22*level,2.1+.18*level,1);
    glow.material.opacity=(.54+.064*level)*(i===4?1:Math.max(0,1-Math.floor(t*frames/4)/16))
   }}
  }
  glow.removeFromParent();glow.material.dispose();glow=null
 }
 function* goodbye(){
  const fixed='Npc4EFixedEverything',m='Npc4EMinishPortalClosing',s='MinishEzloGoodbye',p='PlayerGetGreenCap';
  yield delay(fixed);
  const [x,y]=spot(fixed,1),frames=abs(spot(fixed)[1]-y);
  yield* pan(x,y,frames/60);
  face(hero,escort);face(escort,sage);
  yield* message(Z,fixed);yield* message(E,fixed,1);
  cue(escort,'surprise_st','surprise_lp');sound('crack');
  yield tremor(ops(s,'Wait')[0][0]);sage.rotation.y=pi/2;yield delay(s,1);
  sage.rotation.y=hero.rotation.y=pi;
  yield* pan(x,y-32,32/60);yield tremor(ops(m,'Wait')[0][0]);yield delay(m,1);
  release(escort);yield delay(s,2);face(sage,hero);
  yield* message(E,m);
  yield motion(hero,point('PlayerAtEzlo'),speed('PlayerAtEzlo'));hero.rotation.y=pi;
  yield* message(E,m,1);pulse(sage);yield* message(E,m,2);
  const gift=greenCap();
  gift.position.copy(sage.position);gift.position.y+=1.36;
  yield* pan(x,y,32/60);
  cue(hero,'item_get_st','item_get_lp');sound(2);
  const fly=motion(gift,[X(),Y()],.5);
  yield {...fly,step(t){fly.step(t);gift.position.y+=sin(t*pi)*.68+.98*t;gift.rotation.y=t*2*pi}};
  yield delay(p);
  gift.removeFromParent();gift.geometry.dispose();
  cap=false;equip();pulse(hero);cue(hero,'item_get_ed',null,.32);
  hero.rotation.y=0;yield delay(p,1);hero.rotation.y=pi/2;yield delay(p,2);release(hero);hero.rotation.y=pi;
  yield delay(m,2);yield* message(E,m,3);yield* message(E,m,4);
  yield* pan(x,y-32,32/60);
  cue(sage,'serious_talk');yield delay(s,3);release(sage);pulse(sage);
  const full=sage.scale.clone();
  yield {...delay(s,4),step(t){sage.scale.copy(full).multiplyScalar(1-.7*t)}};
  const travel=ops(s,'MoveToOffset');
  for(const [i,[u,v]] of travel.entries()){
   yield motion(sage,[16*sage.position.x+(u<<16>>16),16*sage.position.z+(v<<16>>16)],speed(s));
   if(!i)yield delay(s,5)
  }
  sage.rotation.y=0;
  yield motion(hero,[X(),Y()-ops('PlayerSayGoodbye','WalkNorth')[0][0]],speed('PlayerSayGoodbye'));
  yield delay(m,3);yield* message(E,m,5);
  yield motion(sage,point(s),speed(s));
  pulse(sage);sage.visible=false;
  yield* closeDoor(m)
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
 const creditColor={White:'#fffbdf',Green:'#9fffd6',Red:'#ffada3',Blue:'#9cdcff'};
 function showCard(e){
  const value=R.groups[e.entry>>>8][e.entry&255];
  const html=value.trim().replaceAll('{Player}','Link')
   .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
   .replace(/\{Color:(\w+)\}/g,(_,name)=>'</span><span style="color:'+(creditColor[name]||'white')+'">')
   .replace(/\{[^}]+\}/g,'').replaceAll('\n','<br>');
  panel.dataset.message=String(e.entry);
  panel.innerHTML='<div style="font:500 clamp(13px,min(3.55vh,3.8vw),34px)/1.31 Georgia,serif;text-align:center;letter-spacing:.025em;max-width:96vw;color:#fffbdf;text-shadow:0 2px 6px #051128;padding:4vh 5vw;border-block:1px solid #d5b67288"><span>'+html+'</span></div>'
 }
 function holdCredit(frames,fade=false){
  const serial=inputSerial;
  return {...wait(frames),step(t){
   if(serial!==inputSerial){skip=true;action.elapsed=action.duration;return}
   if(fade&&panel.firstElementChild)panel.firstElementChild.style.opacity=Math.min(1,t*frames/32,(1-t)*frames/32)
  }}
 }
 function* staff(){
  // A section inherits the dialogue box width and horizontal offset.
  skip=false;panel=document.createElement('div');
  panel.setAttribute('role','region');
  panel.className='ending-credits';panel.hidden=false;
  panel.style.cssText='position:fixed;inset:0;display:grid;place-items:center;z-index:15;pointer-events:auto;background:radial-gradient(ellipse at 50% 46%,#173055d8,#061425f5 77%);color:#fffce2';
  panel.setAttribute('aria-label','Credits');document.body.prepend(panel);
  const title='<div style="text-align:center;letter-spacing:.18em;color:#ffe794;text-shadow:0 2px 10px #13142b;font:600 clamp(28px,6.5vw,84px) Georgia,serif">Credits</div>';
  panel.innerHTML=title;
  yield holdCredit(180);
  for(const entry of R.staff){
   if(skip)break;
   const {action,frames}=entry;
   if(action===1)panel.dataset.picture=String(entry.entry);
   if(action===2){
    showCard(entry);yield holdCredit(frames+64,true);panel.innerHTML=''
   }else yield holdCredit(frames)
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
  if(!rolls()){
   darkCastle.milestone(187);story().roll=true;
   goal={label:'The End',auto:false,complete:true};
   hud()
  }
  music('credits',{loop:true});
  yield* staff();
  soundtrack.cue(null);
  const labels=source.groups[0][16].split(/\{Var:\d\}/).slice(1).map(s=>s.trim());
  $('speaker').textContent='THE END';
  const save=(yield* roadOptions(labels))===0;
  finishGame(save)
 }
 return {lines,ops,say,escape,populate,update,reset,open,exit,objective,ending,credits,legacyHome}
})();
