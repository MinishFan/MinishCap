'use strict';
// Hyrule Castle uses the supplied EOW cast. Coordinates are cartridge pixels.
function daltus(x,y){return actor(K,'CastleKing',x,y,2.04)}
function potho(x,y){return actor(M,'CastleMinister',x,y,1.58)}
function soldier(entry){
 const guard=actor('Guard','CastleGuard',entry.x,entry.y,1.67);
 guard.userData.script=entry.script;guard.userData.rom=entry.addr;
 return guard
}
function formation(script){
 return cartridge.actors.filter(a=>a.script===script).map(soldier)
}
function marchTogether(actions){
 const duration=Math.max(...actions.map(a=>a.duration));
 return {duration,step(t){
  for(const a of actions)a.step(Math.min(1,t*duration/a.duration))
 }}
}
function relativeMarch(actor,dx,dy,speed=1){
 const p=actor.position;
 return motion(actor,[p.x*16+dx,p.z*16+dy],speed)
}
const escortScripts=['GuardCarryingChest','GuardBottomRight','GuardTopLeft','GuardTopRight'];
function* bringChest(guards,chest,sword){
 const march=ops('GuardCarryingChest','WalkSouth'),pauses=ops('GuardCarryingChest','Wait');
 for(const [i,[step]] of march.entries()){
  yield marchTogether([...guards,chest,sword].map(o=>relativeMarch(o,0,step)));
  if(i+1<march.length)yield wait(pauses[i][0])
 }
 yield* lowerSeal(chest,sword);
 // Leave the chest on the carpet and take up the four prescribed positions.
 yield marchTogether(guards.map((g,i)=>{
  const left=i%2===0;
  const [distance]=ops(escortScripts[i],left?'WalkWest':'WalkEast')[0];
  return relativeMarch(g,left?-distance:distance,0)
 }));
 yield marchTogether(guards.slice(2).map((g,i)=>relativeMarch(g,0,ops(escortScripts[i+2],'WalkSouth')[0][0])));
 for(const g of guards)g.rotation.y=0
}
function* openRanks(chest){
 const gate=['GuardEntryLeft','GuardEntryRight'].map(s=>formation(s)[0]);
 gate.forEach((g,i)=>g.rotation.y=i?-pi/2:pi/2);
 // The garden is 528 px high. The champion's ROM spawn at y=560 is
 // below the stairs. Pan to the entrance before he steps into view.
 const gateView=spots('Npc4EIntroCastle')[2];
 yield* pan(...gateView,1.52);
 yield wait(28);
 yield marchTogether(gate.map((g,i)=>{
  const [step]=ops(g.userData.script,i?'WalkEast':'WalkWest')[0];
  return relativeMarch(g,i?step:-step,0)
 }));
 gate.forEach((g,i)=>g.rotation.y=i?-pi/2:pi/2);
 vaati.visible=true;aim=vaati;
 yield motion(vaati,moves('VaatiIntroCeremony')[0],ops('VaatiIntroCeremony','SetEntitySpeed')[0][0]/256);
 face(vaati,chest);
 for(const g of gate)g.visible=false;
 // Keep the royal party, the seal and Vaati above the dialogue box.
 aim={position:vaati.position.clone().lerp(chest.position,.5),offsetZ:0,viewHeight:15.5};
 yield wait(60)
}
function* repelGuards(guards,king){
 // Each spear remains bound to its owner's hand, including on impact.
 for(const g of guards)cue(g,'brace');
 yield wait(36);
 for(const g of guards)release(g);
 yield marchTogether(guards.map((g,i)=>motion(g,moves(escortScripts[i])[0])));
 yield marchTogether(guards.map((g,i)=>i<2?motion(g,moves(escortScripts[i])[1]):relativeMarch(g,0,16,.25)));
 for(const g of guards){face(g,vaati);cue(g,'brace')}
 yield wait(20);
 cue(vaati,'shot');flash=.22;sound(5);
 cue(king,'surprise_st','surprise_lp');cue(minister,'surprise_st','surprise_lp');
 const start=guards.map(g=>g.position.clone());
 for(const g of guards)cue(g,'down_st','down_lp');
 // The EOW fall leaves the spear pointing inward. Throw each guard four
 // tiles away from the centre so the second cast at x=472 stays clear.
 const lateralRecoil=4;
 yield {duration:1.35,step(t){
  const u=1-(1-Math.min(1,t*1.6))**2;
  guards.forEach((g,i)=>{
   const p=start[i],side=Math.sign(p.x-vaati.position.x);
   const x=p.x+side*lateralRecoil*u,z=p.z-u*.6;
   g.position.set(x,groundHeight(x,z)+.04+.04*u,z)
  })
 }}
}
function assemblyCast(restored){
 const [x,y]=fromCast('KingDaltusAtAssembly');
 const [step]=ops('KingDaltusAtAssembly','WalkSouth')[0];
 const king=daltus(x,restored?y+step:y);
 minister=potho(...fromCast('MinisterPothoAtAssembly'));
 smith=actor(S,'MasterSmith',...(restored?moves('SmithAtAssembly')[0]:fromCast('SmithAtAssembly')));
 zelda=princess(...fromCast('StoneZelda'));frozen(zelda);
 npc(zelda,()=>speak(Z,113));npc(king,()=>speak(K,88));
 npc(minister,()=>speak(M,90));npc(smith,()=>speak(S,94));
 journeyLocks.push(king,minister,smith,zelda);
 if(restored)return;
 const guards=formation('GuardAtAssembly');
 for(const g of guards)g.rotation.y=pi;
 return {king,guards,step}
}
function* dismissGuards(guards){
 const [[turn],[pause]]=ops('GuardAtAssembly','Wait');
 const [delay]=ops('Npc4EIntroAssembly','Wait').at(-1);
 for(const g of guards)cue(g,'salute',null,(turn+pause)/60);
 yield {duration:turn/60,step(t){
  for(const g of guards)g.rotation.y=pi+(g.position.x<8.5?-1:1)*pi*t
 }};
 yield wait(pause);
 // On flag 0x10 the formation leaves at two pixels per frame.
 const starts=guards.map(g=>g.position.z),frames=delay-turn-pause;
 yield {duration:frames/60,step(t){
  guards.forEach((g,i)=>{
   g.position.z=starts[i]+t*frames*2/16;
   g.visible=g.position.z<H-2
  })
 }};
 for(const g of guards)g.visible=false
}

// The two projectiles follow different scripts. A charge stays between the
// moving gloves, then travels independently of the cast animation.
function darkMagic(name){
 const models=impactModels??=buildImpactModels(),orb=group(active);
 orb.name=name;orb.visible=false;
 const heart=ball(orb,0x651eab,0,0,0,.32,.32,.32);
 const light=new T.PointLight(0xb756ff,2.1,3.8);orb.add(light);
 const halo=new T.Sprite(models.puffs[1]);orb.add(halo);
 const motes=Array.from({length:9},(_,i)=>{
  const s=new T.Sprite(models.puffs[1+i%2]);
  s.scale.setScalar(.115);orb.add(s);return s
 });
 orb.pulse=(charge,age)=>{
  const k=.74+.26*sin(age*12);
  orb.scale.setScalar(.14+.86*charge);
  halo.scale.setScalar(.76+.18*k);
  heart.rotation.set(age*4,age*3,0);
  light.intensity=charge*(2+k);
  motes.forEach((s,i)=>{
   const a=age*4.25+i*2*pi/motes.length,r=.44+.26*(1-charge);
   s.position.set(r*cos(a),r*sin(a)*.64,r*cos(a*3)*.74)
  })
 };
 return orb
}
function* chargeMagic(orb,target,frames){
 face(vaati,target);cue(vaati,'shot');
 const a=vaati.animation,hand=name=>a.bones.find(b=>b.name===name);
 const left=hand('finger_L_a'),right=hand('finger_R_a'),v=new V();
 const forward=new V(sin(vaati.rotation.y),0,cos(vaati.rotation.y));
 const origin=vaati.position.dot(forward);
 orb.launchPoint=new V();
 // Stretch the raised-arm part of the one-shot until the release cue.
 const charge=frames/60;
 yield {duration:charge,step(t){
  orb.visible=true;
  a.rate=t*frames<20?1:10/(frames-20);
  left.getWorldPosition(orb.position);right.getWorldPosition(v);
  orb.position.lerp(v,.5);
  orb.position.y+=.21;
  // Keep the original launch point for timing. The Wizzrobe hands swing
  // behind the head on the windup, then pass close to the long fringe.
  orb.launchPoint.copy(orb.position);orb.launchPoint.z-=.18;
  const reach=orb.position.dot(forward)-origin;
  orb.position.addScaledVector(forward,Math.max(.43,1.04+.48*t-reach));
  orb.pulse(t,charge*t)
 }};
 a.rate=1;
 effects.vaatiShot='SE_ENE_WIZROBE/120_0005_SE_ENE_WIZROBE_SHOT';sound('vaatiShot')
}
function magicFlight(orb,point,speed){
 const from=orb.position.clone(),duration=(orb.launchPoint||from).distanceTo(point)*16/(speed*60);
 orb.launchPoint=null;
 return {duration,step(t){
  orb.position.lerpVectors(from,point,t);orb.pulse(1,time)
 }}
}
function* unsealChest(chest,seal){
 // 08011890 aims at (504,136), the final chest position. Keep the impact
 // anchored to the model after its escort and the drop onto the paving.
 const orb=darkMagic('Seal spell');
 const target=chest.position.clone();target.y+=1.15;
 yield* chargeMagic(orb,chest,ops('08011890','Wait')[0][0]);
 soundtrack.cue(soundtrack.reborn);
 yield magicFlight(orb,target,ops('08011890','SetEntitySpeed')[0][0]/256);
 orb.removeFromParent();
 yield* breakPicoriSeal(chest,seal)
}
function* releaseMonsters(chest,king){
 const beasts=cartridge.actors.filter(a=>a.script==='CutsceneMiscObjectMonsterFromChest')
  .map(()=>asset('EnemyZolRed',active,chest.position.x,chest.position.z,.9,chest.position.y+.6));
 for(const b of beasts)cue(b,'jump',null,1.35);
 // The king flees east and Potho northwest when the monsters escape.
 release(king);release(minister);
 const flight=marchTogether([relativeMarch(king,218,0,3.4),relativeMarch(minister,-182,-65,3)]);
 const start=chest.position;
 yield {duration:1.35,step(t){
  flight.step(Math.min(1,t*1.35/flight.duration));
  beasts.forEach((o,i)=>{
   o.position.set(start.x+sin(i*2.4)*14*t,start.y+.65+sin(t*pi)*2.5,start.z+cos(i*2.4)*14*t);
   o.rotation.y=8*t
  })
 }};
 for(const b of beasts)b.visible=false;
 king.visible=minister.visible=false
}
function* protectZelda(){
 const spell=darkMagic('Stone spell'),points=moves('VaatiDarkMagic');
 yield motion(hero,moves('PlayerProtectingZelda')[0],2);face(hero,vaati);
 yield* speak(Vt,71);
 cue(hero,'shield_st','shield_lp');yield wait(30);
 yield* chargeMagic(spell,zelda,60);
 const point=([x,z])=>new V(x/16,groundHeight(x/16,z/16)+1,z/16);
 yield magicFlight(spell,point(points[0]),2);flash=.24;sound(5);
 const start=hero.position.clone(),shot=magicFlight(spell,point(points[1]),2);
 cue(hero,'dmg_air',null,.36,.025);
 yield {duration:.36,step(t){
  hero.rotation.z=t*1.5;hero.position.x=start.x-2*t;hero.position.y=start.y+.2*t+sin(pi*t);
  shot.step(Math.min(1,.36*t/shot.duration))
 }};
 spell.removeFromParent();flash=.45;frozen(zelda);yield wait(60)
}
function* ceremony(){
 stopRoll();zelda.trail=null;
 const z=hero.position.z;
 // Start from the follower's last footstep. 504,184 is the script's
 // fallback when there was no follower, never a new position for Link.
 aim=minister;
 yield marchTogether([
  motion(hero,moves('PlayerIntroCastle')[0],Math.max(.5,(z-5)*.11)),
  motion(zelda,moves('ZeldaIntroCastle')[0],1)
 ]);
 face(hero,minister);face(zelda,hero);face(minister,hero);
 yield* speak(M,54);yield* speak(Z,55);
 yield motion(zelda,moves('ZeldaIntroCastle')[1]);zelda.visible=false;
 yield* speak(M,56);
 soundtrack.cue(null);
 yield marchTogether([motion(hero,spots('PlayerAtIntroCeremony')[0]),motion(minister,spots('MinisterPothoIntroCastle')[0])]);
 // Only the ceremony formation changes under the original fade. Keep the
 // same garden, Link, princess and minister, with their current poses.
 yield {duration:.32,step(t){$('curtain').style.opacity=t}};
 for(const g of people)if(g.userData.name==='Guard')g.visible=false;
 $('region').textContent='AWARD CEREMONY';
 const king=daltus(...fromCast('KingDaltusIntroCeremony'));king.visible=false;
 const guards=formation('GuardCarryingChest');
 const chest=asset('ObjTreasureBox',active,31.5,5.5,1.02),sword=picoriSeal(chest);
 chest.name='Bound Chest';
 vaati=actor(Vt,'Vaati',...fromCast('VaatiIntroCeremony'),1.76);vaati.visible=false;
 aim=chest;
 yield {duration:.44,step(t){$('curtain').style.opacity=1-t}};
 yield* bringChest(guards,chest,sword);
 face(hero,minister);face(minister,hero);yield* speak(M,57);hero.rotation.y=minister.rotation.y=0;
 soundtrack.cue(soundtrack.tournament);
 king.visible=zelda.visible=true;
 yield marchTogether([motion(king,moves('KingDaltusIntroCeremony')[0],.25),motion(zelda,moves('ZeldaIntroCastle')[2],.25)]);
 king.rotation.y=zelda.rotation.y=0;
 yield wait(300);yield relativeMarch(minister,0,ops('MinisterPothoIntroCastle','WalkSouth')[0][0]);
 yield* speak(M,58);yield* openRanks(chest);
 soundtrack.cue(null);
 yield* speak(Vt,67);soundtrack.cue(soundtrack.vaati);
 yield* repelGuards(guards,king);
 face(vaati,chest);yield* speak(Vt,68);
 soundtrack.cue(null);yield* unsealChest(chest,sword);
 yield* releaseMonsters(chest,king);
 // Move to the second casting mark only once the chest has opened.
 aim={position:zelda.position.clone().lerp(vaati.position,.5),offsetZ:.5,viewHeight:12.1};
 yield marchTogether([motion(zelda,moves('ZeldaIntroCastle')[3]),motion(vaati,moves('VaatiIntroCeremony')[1],.5)]);
 face(zelda,vaati);face(vaati,zelda);
 cueOnce(zelda,'tremble');yield wait(zelda.animation.clip.frames);
 yield* speak(Z,69);yield* speak(Vt,70);
 yield* protectZelda();
 yield* speak(Vt,lines('Npc4EVaatiAttacking')[1]);aim=vaati;
 yield motion(vaati,moves('VaatiIntroCeremony')[2]);face(vaati,chest);
 yield* speak(Vt,lines('Npc4EVaatiAttacking')[2]);cue(vaati,'vanish_st');
 effects.vaatiVanish='SE_ENE_WIZROBE/120_0002_SE_ENE_WIZROBE_DEPOP';sound('vaatiVanish');
 yield wait(51);vaati.visible=false;
 yield* guestRoom()
}
