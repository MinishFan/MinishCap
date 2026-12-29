'use strict';
// A single sequence owns the outdoor actor, the iris and the falling scene.
// The passage from one set to the other never reloads a gameplay room.
const portalFilm=(()=>{
 const clamp=T.MathUtils.clamp,ease=t=>T.MathUtils.smoothstep(t,0,1);
 let current,spell;
 const dust={x:280,y:200,type:1,type2:258};
 // The playable clear save keeps the green cap from the farewell.
 // This grants the portal action alone, leaving Ezlo and his advice off.
 const greenCap=()=>stage===187&&!!dungeon.dark?.ended;
 function nearby(){
  if(stage<27||!cap&&!greenCap())return;
  if(typeof fuserMinish!=='undefined'){const stump=fuserMinish.portal?.();if(stump)return stump}
  if(darkCastle.here())return darkCastle.portal();
  if(palace.here())return palacePuzzles.portal?.();
  if(room==='lake'){
   const island=dropletsQuest.portal();if(island)return island
  }
  if(room==='h34_20'||townRoute.active()&&room!=='lake')return townRoute.portal();
  if(fortRoute.here())return fortPuzzles.portal();
  if(wildRoute.here())return wildRoute.portal();
  // Manager type2 packs the exit direction in its low byte. The south
  // field's tree has a dormant manager until the Pegasus Boots event.
  for(const e of crenelROM.entities[room]||[]){
   if(e.kind!=='manager'||e.subtype!==3||e.type>1)continue;
   if(room!=='woods'&&!onCrenelRoad())continue;
   if(room==='woods'&&stage===27&&e.x!==920)continue;
   if(!e.type&&landTypes[(e.y>>4)*W+(e.x>>4)]!==401)continue;
   if(distance({x:e.x/16,z:e.y/16})<2&&onHeroLevel(groundHeight(e.x/16,e.y/16,1)))return e
  }
  if(room==='crenel'&&dungeon.road.portal&&distance({x:dust.x/16,z:dust.y/16})<2&&onHeroLevel(groundHeight(dust.x/16,dust.y/16)))return dust
 }
 function prepSpell(){
  const root=new T.Group();root.name='Shrinking hieroglyphs';
  const letters=portalGlyphs.glyphs.map(seq=>{
   const frames=seq.map(data=>{
    const pixels=new Uint8Array(raw64(data));
    const map=portalChamber.colorMap(8,16,(u,v)=>{
     const i=(15-(v*16|0))*8+(u*8|0),color=(pixels[i>>1]>>(i%2*4))&15;
     return !color?[255,206,62,0]:color===14?[255,255,215,255]:[255,160+10*color,19,238]
    });
    map.magFilter=T.NearestFilter;return map
   });
   const pivot=group(root);
   const glyph=new T.Mesh(plane,new T.MeshBasicMaterial({map:frames[0],transparent:true,depthWrite:false,side:T.DoubleSide}));
   glyph.scale.set(.51,1.02,1);glyph.renderOrder=5;pivot.add(glyph);
   const light=portalChamber.glow(pivot,0xffbb33,1.47);light.material.opacity=.7;
   return {pivot,glyph,frames}
  });
  const lamp=new T.PointLight(0xffcd6b,0,4);lamp.position.y=1.39;root.add(lamp);
  const motes=Array.from({length:28},()=>portalChamber.glow(root,0xffee8d,.38));
  return {root,letters,lamp,motes}
 }
 function cast(s,n){
  const {letters,lamp,motes}=spell;
  const spin=clamp(n-66,0,257),phi=(spin*8192+spin*(spin-1)*160)/65536;
  const rise=clamp((n+22)/55,0,1),fade=1-ease((n-313)/18);
  const syllable=clamp(Math.floor(n/11),0,6);
  if(s.syllable!==syllable){
   if(syllable>0&&syllable<7)sound('portalNote');
   s.syllable=syllable
  }
  if(spin>0&&!s.enchant){sound('portalSpell');s.enchant=true}
  const angle=[20,24,28,4,8,12];
  const frames=spin?portalGlyphs.spell:portalGlyphs.appear;
  const cell=frames[Math.floor(spin?spin/6:Math.max(n,0)/5)%frames.length][0];
  const radius=1.25+.32*sin(spin*pi/257);
  for(const [i,{pivot,glyph,frames}] of letters.entries()){
   const a=(angle[i]+phi)*pi/16;
   pivot.visible=i<syllable&&n<323;
   pivot.position.set(radius*sin(a),1.55-spin*5/1024+.18*sin(2*a),-cos(a)*radius);
   pivot.scale.setScalar(.78*ease((n-11*(i+1))/5)*fade);
   glyph.material.map=frames[cell]
  }
  s.chant=!s.greenCap&&n>=0&&n<323;
  if(!s.greenCap){
   companion.rotation.y=.398+(.37*sin(n*.137)+.11*sin(n*.32))*rise*fade;
   liftBeak(companion,.48*rise*fade)
  }
  lamp.intensity=(1.34+.36*sin(n*.125)+spin/90)*rise*fade;
  for(const [i,o] of motes.entries()){
   const t=(n/85+i*.39+4)%1,a=i*1.713+phi*.106+t*3;
   o.position.set(sin(a)*(.55+.97*t),2.58*t,cos(a)*(.55+.97*t));
   o.material.opacity=sin(t*pi)*rise*fade
  }
 }
 function finishChant(s){
  s.chant=false;
  if(s.greenCap)return;
  companion.rotation.y=.398;liftBeak(companion,0)
 }
 function frameOutside(s,span,raise=1){
  s.look.set(s.x,s.top+raise,s.z);s.view.copy(viewOffset);
  s.span=span;s.width=span*.94
 }
 function iris(s,t){
  const radius=128-108*clamp(t/54,0,1),zoom=1+ease((t-54)/16);
  frameOutside(s,5.25/zoom,.01);
  const px=Math.min(innerHeight,innerWidth)*radius*zoom/160;
  const curtain=$('curtain').style;
  curtain.background='radial-gradient(circle at center, transparent '+px+'px, #090913 '+(px+1.6)+'px)';
  curtain.opacity=Math.min(1,t/7)
 }
 function clearIris(){
  const curtain=$('curtain').style;curtain.opacity=0;curtain.background=''
 }
 function stand(s){
  hero.rotation.set(0,0,0);hero.position.set(s.x,s.top+.02,s.z);hero.scale.setScalar(1);
  cue(hero,'idle_bare',null,0,.03)
 }
 function stepShrink(s,n){
  const start=s.start,spellFrame=n-32,fall=spellFrame-323;
  const plunge=fall-portalROM.shrink.length,inside=plunge-8-84;
  const phaseEnd=inside-s.duration;
  if(phaseEnd>=0){
   if(s.phase!=='emerge'){
    clearIris();portalChamber.leave(s);s.phase='emerge';$('portalSkip').hidden=true;
    spell.root.removeFromParent();finishChant(s);
    tiny=true;hero.visible=true;hero.scale.setScalar(.23);
    if(windRoute.outdoor(room))windCombat.shrinkRuins();
    hero.rotation.set(0,pi-s.dir*pi/2,0);cue(hero,'walk_bare',null,0,0)
   }
   const t=clamp(phaseEnd/24,0,1),exit=portalROM.exit[s.dir],k=.41+.59*t;
   const x=s.x+exit.dx*k/16,z=s.z+(exit.dy-3)*k/16;
   hero.position.set(x,groundHeight(x,z)+.04,z);
   frameOutside(s,3.8+.84*ease(t),-.19);s.look.x+=(x-s.x)*.42;s.look.z+=(z-s.z)*.42;
   s.white=1-ease(phaseEnd/14);return
  }
  if(inside>=0){
   if(!s.hall){clearIris();portalChamber.enter(s)}
   portalChamber.update(s,inside);s.white=ease(1+phaseEnd/15);return
  }
  if(plunge>=8){
   s.phase='iris';hero.visible=false;iris(s,plunge-8);return
  }
  if(n<32){
   const t=n/32;
   hero.position.set(T.MathUtils.lerp(start.x,s.x,t),T.MathUtils.lerp(start.y,s.top+.02,t)+3.6*t*(1-t),T.MathUtils.lerp(start.z,s.z,t));
   frameOutside(s,T.MathUtils.lerp(s.initial,5.6,ease(t)),.54);
   s.look.lerp(s.initialLook,1-ease(t));return
  }
  if(s.phase==='hop'){
   stand(s);s.phase='spell';scene.add(spell.root);
   spell.root.position.set(s.x,s.top,s.z)
  }
  if(fall<0){
   frameOutside(s,5.6-.81*ease(spellFrame/320),.54);cast(s,spellFrame);return
  }
  if(s.phase==='spell'){
   finishChant(s);
   spell.root.removeFromParent();cue(hero,'fall_batabata',null,0,.12);sound('portalShrink');s.phase='shrink'
  }
  const i=clamp(Math.floor(fall),0,portalROM.shrink.length-1);
  const f=portalROM.shrink[i],t=ease((fall-38)/29);
  hero.scale.set(f.sx,f.sy,f.sx);
  // The sprite's six-pixel vertical offset becomes a settling movement
  // along the shaft. Keep the 3D feet centred over the open crack.
  hero.position.set(s.x,s.top+.025-f.z/16-.77*clamp(plunge/7,0,1),s.z-(6-f.dy)*.006);
  if(fall>=49&&s.phase==='shrink'){s.phase='drop';sound('portalFall')}
  frameOutside(s,4.79+.46*t,.54-f.z/50-.54*t);
  if(plunge>=6)hero.visible=false
 }
 function stepGrow(s,n){
  const t=n-s.travel,up=t-30;
  if(t<0){
   const a=n/s.travel;
   hero.position.lerpVectors(s.start,s.entry,a);hero.visible=a<.57;
   frameOutside(s,s.initial+(4.5-s.initial)*ease(a),-.19);
   s.look.lerp(s.initialLook,1-ease(a));return
  }
  if(up<0){
   s.phase='wait';hero.visible=false;frameOutside(s,4.5,-.19);
   cast(s,up);return
  }
  if(s.phase==='wait'||s.phase==='return'){
   spell.root.removeFromParent();hero.visible=true;hero.rotation.y=0;s.phase='rise';
   cue(hero,'fall_batabata',null,0,0);sound(6);finishChant(s)
  }
  frameOutside(s,4.5+1.77*ease(up/40),-.19+1.43*ease(up/30));
  if(up<69){
   const k=clamp(up-20,0,28),d=Math.max(0,up-48);
   const h=up<20?up*(41-up)/256:1.640625-d*(d-1)/256;
   hero.position.set(s.x,s.top+.025+h-.39*(1-ease(up/4)),s.z);
   hero.scale.setScalar(256/(1152-32*k));
   if(up>=20&&s.phase==='rise'){tiny=false;s.phase='grow';sound('portalSpell')}
  }else if(up<79){
   if(s.phase!=='stand'){stand(s);cue(hero,'h_land','idle_bare',.18);s.phase='stand'}
  }else{
   if(s.phase!=='jumpOff'){cue(hero,'h_jump','land',.55);s.phase='jumpOff';sound(6)}
   const a=clamp((up-79)/33,0,1);
   hero.position.lerpVectors(s.lip,s.landing,a);hero.position.y+=2.78*a*(1-a);
   s.look.lerp(s.landing,a);s.span+=a*2.7
  }
 }
 function cameraStep(){
  const s=current;if(!s)return false;
  feet.visible=false;
  for(const g of spell.letters)g.glyph.quaternion.copy(camera.quaternion);
  const zoom=Math.min(2*camera.top/s.span,2*camera.right/s.width);
  if(s.hall){
   // Preserve the source frame in portrait and on ultrawide displays.
   const w=Math.min(innerWidth,innerHeight*1.5)/2,h=w/1.5;
   const mask=(axis,a)=>'linear-gradient(to '+axis+',#090913 calc(50% - '+a+'px),transparent calc(50% - '+(a-1)+'px),transparent calc(50% + '+(a-1)+'px),#090913 calc(50% + '+a+'px))';
   $('curtain').style.background=mask('right',w)+','+mask('bottom',h);
   $('curtain').style.opacity=1
  }
  camera.zoom=zoom;camera.updateProjectionMatrix();focus.copy(s.look);
  camera.position.copy(focus).add(s.view);camera.lookAt(focus);camera.updateMatrixWorld();
  daylight.follow(focus);
  $('flash').style.opacity=s.white;prompts();return true
 }
 function clear(){
  const s=current;if(!s)return;
  portalChamber.leave(s);spell.root.removeFromParent();
  clearIris();$('flash').style.opacity=0;
  $('portalSkip').hidden=true;$('sky').dataset.portal='';
  hero.visible=feet.visible=true;
  finishChant(s);
  current=null;release(hero);equip()
 }
 function skip(){
  const s=current;
  if(s?.canSkip&&s.phase!=='emerge'){
   action.elapsed=Math.max(action.elapsed,s.end/60);return true
  }
  return false
 }
 function* run(){
  const e=nearby();if(!e)return;
  if(dungeon.road.bean){note('Plant the bean in the hole first.');return}
  spell??=prepSpell();
  const temple=e.type===6;
  if(temple)flippers.reset();
  const x=e.x/16,z=(e.y+(temple?5:0))/16,top=groundBase(x,z)+(temple?1:portalArt.height(room)),type=e.type,dir=e.type2&3;
  const shrinking=!tiny,first=stage===27,exit=portalROM.exit[dir];
  const s=current={x,z,dir,top,type,shrinking,greenCap:greenCap(),entry:new V(x,groundBase(x,z)+.04,z),
   start:hero.position.clone(),lip:new V(x,top+.025,z),travel:Math.max(1,Math.ceil(distance({x,z})*16)),
   look:new V(),view:new V(),initialLook:focus.clone(),white:0,initial:Math.min(2*camera.top,2*camera.right)/camera.zoom,
   phase:shrinking?'hop':'return',canSkip:shrinking&&!!(archive.portalSeen&(1<<type))};
  s.duration=portalROM.motion.length+exit.walk.length;
  s.end=32+323+portalROM.shrink.length+8+84+s.duration;
  // PT_TOD transfers directly as Link falls through the island.
  if(temple)s.end=32+323+portalROM.shrink.length+7;
  const length=temple?s.end:shrinking?s.end+27:s.travel+30+112;
  $('sky').dataset.portal='playing';$('portalSkip').hidden=!s.canSkip;
  $('portalSkip').onclick=skip;
  flash=hurt=slash=0;hero.visible=true;
  if(shrinking){
   hero.rotation.y=Math.atan2(x-s.start.x,z-s.start.z);
   cue(hero,'h_jump','idle_bare',32/60);sound(6)
  }else{
   hero.rotation.y=Math.atan2(x-s.start.x,z-s.start.z);cue(hero,'walk_bare');
   scene.add(spell.root);spell.root.position.set(x,top,z);
   s.landing=new V(x,0,z+19/16);s.landing.y=groundHeight(x,s.landing.z)+.04
  }
  const update=shrinking?stepShrink:stepGrow;
  update(s,0);
  yield {duration:length/60,step(t){update(s,t*length)}};
  if(shrinking)archive.portalSeen=(archive.portalSeen||0)|(1<<type);
  tiny=shrinking;hero.scale.setScalar(tiny?.23:1);
  clear();
  if(temple){yield* dropletsEntry.enter();return}
  hero.position.y=footing(hero.position.x,hero.position.z)+.04;
  if(!tiny)cue(hero,'land');
  feet.scale.set(1.84*hero.scale.x,1.4168*hero.scale.x,1);
  // Never reuse a Minish entrance as the grown Link's death checkpoint.
  if(room==='lake'){
   const island=dropletsQuest.portal();if(island)return island
  }
  if(townRoute.active()&&room!=='lake')townRoute.resized();
  if(fortRoute.here())fortRoute.landSafe();
  if(onCrenelRoad())roadStart=[hero.position.x*16,hero.position.z*16];
  if(first){yield* textPages(E,34,lines('EzloTalkMinishPortal')[0]);populateJourney()}
  journeyGoal()
 }
 return {nearby,run,skip,cameraStep,clear,get state(){return current}}
})();
