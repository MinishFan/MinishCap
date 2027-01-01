'use strict';
// tmc src/projectile.c (ROCK_PROJECTILE) and src/projectile/rockProjectile.c.
// Q8.8 speed in pixels/frame becomes world tiles/second at 60 Hz.
const rockSpeed=640/256*60/16,rockFlight=48/60;
// USA projectile entries at 0x13211C (rock) and 0x13214C (Deku seed).
const seedSpeed=768/256*60/16;
// Only the rescue pair and the hostile Deku actors use these materials.
// The shared LA and EOW skins and the socket used by spit stay at rest.
const shotCue=(()=>{
 const variants=new WeakMap();
 function dress(o,kind){
  if(o.userData.shotSignal)return o.userData.shotSignal;
  const signal=o.userData.shotSignal={value:new V()};
  for(const s of o.children)if(s.isMesh){
   const m=s.material=s.material.clone(),leaf=s.name.startsWith('leaf');
   const style=leaf?'leaf':kind;
   m.customProgramCacheKey=()=> 'encounter-'+style;
   m.onBeforeCompile=g=>{
    g.uniforms.shotSignal=signal;
    g.vertexShader='uniform vec3 shotSignal;varying vec3 rest;\n'+g.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;')
     .replace('#include <skinning_vertex>','#include <skinning_vertex>\ntransformed.yz+=shotSignal.yz;');
    const details={
     leaf:[
      'float high=smoothstep(.22,.58,length(rest.xz));',
      'diffuseColor.rgb*=mix(vec3(.74,1.08,.55),vec3(3.1,1.98,.49),high);',
      'totalEmissiveRadiance+=vec3(.033,.077,.002)*high*(1.+shotSignal.x);'
     ],
     scrub:[
      'float eyes=smoothstep(.14,.37,diffuseColor.g)*smoothstep(.24,.48,diffuseColor.r);',
      'float lip=smoothstep(.36,.5,rest.z);',
      'diffuseColor.rgb*=mix(vec3(1.43,1.32,1.),vec3(2.07,1.6,.89),lip);',
      'totalEmissiveRadiance+=vec3(.71,.4,.014)*eyes*(.72+shotSignal.x);',
      'totalEmissiveRadiance+=diffuseColor.rgb*(.18+shotSignal.x*lip*.94);'
     ],
     octo:[
      'float cap=smoothstep(.52,.9,rest.y);',
      'float lip=smoothstep(.34,.44,rest.z)*smoothstep(.1,.45,diffuseColor.r);',
      'diffuseColor.rgb*=mix(vec3(1.1,.94,.81),vec3(1.34,1.71,1.49),cap);',
      'float glint=length((rest.xz-vec2(-.157,.08))*vec2(.55,1.));',
      'totalEmissiveRadiance+=vec3(.89,.38,.16)*cap*(1.-smoothstep(.021,.071,glint));',
      'totalEmissiveRadiance+=vec3(.49,.071,.003)*shotSignal.x*(cap+lip);'
     ]
    };
    g.fragmentShader='uniform vec3 shotSignal;varying vec3 rest;\n'+g.fragmentShader
     .replace('#include <map_fragment>', ['#include <map_fragment>',...details[style]].join('\n'))
   }
  }
  return signal
 }
 // 0xD1A3E moves the prologue sprite by up to seven pixels. The cave
 // merchants lean back along the firing direction instead (sub_080290FC).
 function aim(o,t){
  const story=o===scrub,deku=o.animation.key==='BusinessScrub';
  const n=Math.max(0,Math.min(15,Math.round(15*t))),height=Math.min(n,15-n);
  dress(o,deku?'scrub':'octo').value.set(t*t,story?height/(16*o.scale.x):0,
   !story&&deku?-Math.ceil(height/2)/(16*o.scale.x):0)
 }
 function projectile(o,style){
  const mesh=o.children[0],source=o.userData.source??=mesh.material;
  let set=variants.get(source);
  if(!set){set={};variants.set(source,set)}
  if(!set[style]){
   const mat=set[style]=source.clone();
   mat.color.setHex(style==='stone'?0xcbecff:0xffcb71);
   mat.emissive.setHex(style==='return'?0xfc8a21:style==='seed'?0x733604:0x241815);
   mat.roughness=.38
  }
  mesh.material=set[style]
 }
 function sparks(p,size){
  const models=impactModels??=buildImpactModels(),root=group(active,p.x,p.y+.13,p.z);
  const parts=[];
  for(let i=0;i<7;i++){
   const ray=models.flashes[i%2].clone(),a=i*2*pi/7;
   const d=new V(sin(a),.78*cos(a),-.63*cos(a));
   root.add(ray);ray.quaternion.setFromUnitVectors(new V(0,1,0),d);
   const step=age=>{
    const t=age/.27,r=size*Math.sin(pi*Math.sqrt(t));
    ray.position.copy(d).multiplyScalar(size*(.22+.56*Math.sqrt(t)));
    ray.scale.set(.069*r,.39*r,.069*r)
   };
   parts.push({step});step(0)
  }
  effectBursts.push({kind:'deflect',root,parts,age:0,duration:.27})
 }
 return {aim,projectile,sparks}
})();
function makeRock(){
 const rock=asset('ObjOctorokRock',active,0,0,.43);
 rock.visible=false;
 return rock
}
function breakShot(rock){
 if(!rock.visible)return;
 const p=rock.position;
 burst('chip',p.x,p.y,p.z,.48);
 rock.visible=false
}
function windUp(o,target){
 face(o,target);
 cue(o,'attack_st');
 return o.animation.clip.frames
}
function spit(o,rock){
 const x=sin(o.rotation.y),z=cos(o.rotation.y),p=o.position;
 if(o.animation.key==='BusinessScrub'){
  shotCue.aim(o,0);shotCue.projectile(rock,'seed');
  // Sample the shared release pose immediately, even between renders.
  cue(o,'attack_ed',null,0,0);
  const mouth=o.animation.bones.find(b=>b.name==='mouth_b');
  const base=mouth.parent.getWorldPosition(new V());
  mouth.getWorldPosition(rock.position);
  // Clear the lip and the radius of the nut.
  rock.position.addScaledVector(rock.position.clone().sub(base).normalize(),.29)
 }else{
  if(o.attack?.side){shotCue.aim(o,0);shotCue.projectile(rock,'stone')}
  cue(o,'attack_ed',null,0,.015);
  rock.position.set(p.x+x*.8*o.scale.x,p.y+.43*o.scale.x,p.z+z*.8*o.scale.x)
 }
 rock.rotation.set(0,o.rotation.y,0,'YXZ');
 rock.visible=true;
 sound('spit');
 return {x,z,age:0}
}
function* scriptedShot(o,target,rock){
 yield {duration:windUp(o,target)/60,step(t){shotCue.aim(o,t)}};
 spit(o,rock);
 const start=rock.position.clone(),end=target.position.clone();
 end.y+=.4;
 yield {duration:start.distanceTo(end)/rockSpeed,step(t){
  rock.position.lerpVectors(start,end,t);rock.rotation.x=2*pi*t
 }};
 breakShot(rock);sound('crack');
 target.userData.hitAt=time
}

// The castle tutorial explicitly returns the nut to its shooter.
function resetNut(){
 nut.visible=false;reflected=false;shotCue.aim(scrub,0);windUp(scrub,hero)
}
function shieldNut(dt){
 if(!nut.visible){
  const a=scrub.animation;
  if(a.name==='attack_st'&&a.frame<a.clip.frames){shotCue.aim(scrub,a.frame/a.clip.frames);return}
  face(scrub,hero);spit(scrub,nut);return
 }
 let p=nut.position,b=reflected?scrub.position:hero.position,dist=hypot(b.x-p.x,b.z-p.z);
 if(!reflected){
  face(hero,scrub);
  if(dist<1.17&&(holding||keys.g||blocking>0)){
   cue(hero,'shieldhit',null,.2,.025);reflected=true;sound('block');
   shotCue.projectile(nut,'return');shotCue.sparks(p,.87);return
  }
 }
 // Keep the tutorial's generous outbound window. The return is a Deku seed.
 const step=dt*(reflected?seedSpeed:4.8);
 if(dist<=step+.2){
  breakShot(nut);
  if(reflected){shotCue.sparks(p,1.24);cue(scrub,'damage');sound('scrubHurt');begin(apology())}
  else{cue(hero,'dmg_b');sound('crack');resetNut();note('Hold G or Space to raise your shield')}
  return
 }
 p.x+=(b.x-p.x)*step/dist;p.z+=(b.z-p.z)*step/dist;
 nut.rotation.x+=dt*(reflected?-18:18)
}

// USA 0xf4d80 / 0xf4d90 and 0xf51f0 / 0xf5200 use the same positions.
function spawnOctoroks(defeated=[]){
 const pair=[];
 for(const side of ['Left','Right']){
  if(defeated.includes(side))continue;
  const xy=fromCast('CutsceneMiscObject'+side+'BullyingOctorok');
  const survivor=mobs.find(m=>m.attack.side===side);
  const o=survivor?placeAt(survivor,...xy):actor('Octorok','EnemyOctorok',...xy,1.09);
  shotCue.aim(o,0);
  // Scripted actors face inward. Octorok_Initialize gives type 2 the
  // south-facing animation when the clearing becomes a combat room.
  if(stage===25)o.rotation.y=0;else face(o,ezlo);
  o.attack={side,rock:o.attack?.rock||makeRock(),delay:side==='Right'?0:30/60,firstWalk:true};
  earlyEnemyMotion.bind(o,o.attack);
  pair.push(o)
 }
 mobs=pair
}
function hit(){
 if(windCap.active)return;
 if(roadItems.holding)return roadItems.bomb();
 if(roadItems.spinning)return roadItems.repeatSpin();
 if(gust.active)return;
 if(rolling)return swordSkills.roll();
 if(sequence||!$('shade').hidden)return;
 if(heldStone)return throwRock();
 if(rockBusy())return;
 if(atStump())return begin(transform());
 if(shield&&!blade){blocking=.75;return}
 if(!blade||slash>0||darkEnemies.cursed())return;
 if(palaceMotion.airborne()&&palaceMotion.thrust())return;
 slash=.32;cue(hero,'slash',null,slash,.035);sound(4);if(!palaceMotion.airborne())roadItems.charge()
}
function advanceSword(dt){
 // itemA_L_top passes in front of Link at frame 4 of the 30-frame slash.
 // Process that crossing exactly once, including on slow render frames.
 const t=slash,contact=.32*(1-4/30);
 slash=Math.max(0,slash-dt);
 if(t<=contact||slash>contact||sequence||hero.animation.name!=='slash')return;
 const beam=swordSkills.fire();
 if(isShrineRoom()){shrineStrike();return}
 cutNearby();
 if(onCrenelRoad())roadStrike(hero.position.x,hero.position.z,2.06,false,beam);
 else if(firstRoadFight())roadEnemies.strike(hero.position.x,hero.position.z,2.06);
 if(stage!==25)return;
 for(const m of [...mobs])if(inSwordReach(m.position.x,m.position.z,2.06))defeatEnemy(m)
}
function defeatEnemy(m){
 const i=mobs.indexOf(m);
 if(i<0)return;
 mobs.splice(i,1);
 breakShot(m.attack.rock);
 cue(m,'dead',null,.42,.03);m.animation.hideAtEnd=true;
 burst('enemy',m.position.x,m.position.y,m.position.z,1,m);
 itemDrops.enemy({subtype:0,type:0},m.position);
 sound('octoDead');
 // The rescue cutscene uses both actors before the combat checkpoint.
 // Save the surviving pair with that checkpoint so replaying the story
 // can still stage both shots at Ezlo.
 (dungeon.rescueDefeats??=[]).push(m.attack.side);saveGame();
 if(!mobs.length){hero.visible=true;hurt=0;begin(rescued())}
}
function guardIncoming(dx,dz,projectile=false){
 if(rolling)return false;
 if(heldStone||rockBusy()||!shield||!keys.g||slash||dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)<=0)return false;
 cue(hero,'shieldhit',null,.2,.025);sound('block');
 if(projectile&&dungeon.road?.mirrorShield)swordSkills.reflect(dx,dz);
 return true
}
// Early rooms use chapter triggers, not the post-shrine road objectives.
function firstRoadFight(){
 return stage>=19&&stage<=23
}
function firstRoadHurt(){
 if(hurt||rolling||sequence)return;
 if(heldStone)launchRock(true);
 cue(hero,'dmg_b');hurt=.5;hp=Math.max(0,hp-.25);sound('linkHurt');
 if(!hp)begin(firstRoadRetry());
 hud()
}
function* firstRoadRetry(){
 enemyLife.revive();
 const [x,y]=room==='woods'?[16,424]:earlyRoadSpawn();
 yield {duration:.27,step(t){$('curtain').style.opacity=t}};
 restoreRoom({...gameSnapshot(),x,y,hp:maxHearts()});
 hurt=1;saveGame();
 yield {duration:.31,step(t){$('curtain').style.opacity=1-t}}
}
function hurtLink(){
 if(hurt)return;
 if(heldStone)launchRock(true);
 // USA gCollisionMtx, hurt type 0 against OCTOROK2 (25) and its
 // rock (26). Both deal 2 of 8 units and give 30 invulnerable frames.
 cue(hero,'dmg_b');hurt=30/60;hp=Math.max(0,hp-2/8);sound('linkHurt');
 if(!hp){
  enemyLife.revive();delete dungeon.rescueDefeats;
  hp=maxHearts();placeAt(hero,...ezRegions[1].slice(0,2));dest=null;note('Try again');
  for(const old of people)if(old.attack?.side&&!mobs.includes(old)){
   old.attack.rock.removeFromParent();old.removeFromParent();old.animation.skeleton.dispose()
  }
  people=people.filter(o=>!o.attack?.side||mobs.includes(o));
  spawnOctoroks();
  for(const o of mobs){
   o.attack.rock.visible=false;o.attack.delay=1;release(o)
  }
  saveGame()
 }
 hud()
}
function flyRock({rock,flight:f},dt){
 const p=rock.position;
 // Substep to keep a fast rock from skipping narrow parts of the ROM mask.
 while(dt>0&&rock.visible){
  const step=Math.min(dt,1/60);
  dt-=step;f.age+=step;
  rock.rotation.x+=step*18;
  if(f.bounce){
   // sub_080A8178. Deflections leave the hit test immediately.
   const back=step*60*.25/16;
   p.x-=f.x*back;p.z-=f.z*back;
   p.y+=step*f.up;f.up-=step*24/256*60*60/16;
   if(p.y<groundHeight(p.x,p.z)+.04)breakShot(rock);
   continue
  }
  p.x+=f.x*step*rockSpeed;p.z+=f.z*step*rockSpeed;
  const d=distance(p),level=abs(p.y-hero.position.y)<1.12;
  if(!valid(p.x,p.z)||p.y<groundHeight(p.x,p.z)){
   f.bounce=true;f.up=1.25*60/16
  }else if(f.age>=rockFlight){
   // The unblocked rock carries forward as it falls, never back at Link.
   p.y+=step*(f.up??=.625*60/16);
   f.up-=step*40/256*60*60/16;
   if(p.y<=groundHeight(p.x,p.z)+.04)breakShot(rock)
  }else if(level&&d<1.1&&guardIncoming(-f.x,-f.z)){
   // Woods rocks lose their hitbox when deflected. They cannot home back.
   f.bounce=true;f.up=1.25*60/16;shotCue.sparks(p,.81)
  }else if(level&&slash&&d<1.3&&inSwordReach(p.x,p.z,1.3)){
   f.bounce=true;f.up=1.25*60/16;sound('block');shotCue.sparks(p,.81)
  }else if(level&&d<.58){
   breakShot(rock);hurtLink()
  }
 }
}
// OCTOROK2, type 2 (0xF51F0 and 0xF5200). Keep the staggered opening
// volley. Leave the two marks heading south, then turn toward Link on
// later walks. Each actor uses its own gOctorokWalkDuration roll.
function rescueApproach(m,dt){
 const a=m.attack,p=m.position,h=hero.position;
 const aim=Math.round(Math.atan2(h.x-p.x,h.z-p.z)*2/pi)*pi/2;
 if(!a.walk){
  a.walk=[30,60,60,90][Math.floor(gameRandom()*4)]/60;
  m.rotation.y=a.firstWalk&&h.z>p.z?0:aim;
  a.firstWalk=false
 }
 const step=Math.min(dt,a.walk)*96/256*60/16;
 const x=p.x+sin(m.rotation.y)*step,z=p.z+cos(m.rotation.y)*step;
 if(valid(x,z)&&abs(groundHeight(x,z)-p.y)<.55){
  p.set(x,groundHeight(x,z)+.04,z)
 }
 a.walk-=dt;
 if(a.walk>1e-8)return;
 a.walk=0;
 // Only shoot if Link remains in front. Final aim is locked for the
 // whole LA attack_st clip, so a sidestep after the cue always works.
 if(cos(aim-m.rotation.y)>.99&&!a.rock.visible)windUp(m,hero);
 else a.delay=(24+8*Math.floor(gameRandom()*8))/60
}
// Use the floor under a target, independent of its hover or pickup animation.
function boomerangContact(p,q,floor=groundHeight(q.x,q.z)){
 return abs(floor+.77-p.y)<=.55&&hypot(q.x-p.x,q.z-p.z)<=.53
}
function boomerangRescue(p,seen){
 for(const m of mobs){
  const q=m.position;
  if(!m.visible||seen.has(m)||!boomerangContact(p,q))continue;
  seen.add(m);
  m.attack.stun=3;
  shotCue.aim(m,0);cue(m,'damage',null,.29);
  burst('chip',q.x,q.y+.46,q.z,.31);sound('octoHurt');
  return true
 }
 return false
}
function fight(dt){
 if(!mobs.length){if(Math.max(abs(hero.position.x-ezlo.position.x),abs(hero.position.z-ezlo.position.z))>3)begin(lag());return}
 for(const m of mobs){
  const a=m.attack,p=m.position,d=distance(p);
  if(a.rock.visible){
   flyRock(a,dt);
   if(m.attack!==a)return
  }
  // A stone already fired keeps flying while its owner is stunned.
  if(a.stun>0){a.stun=Math.max(0,a.stun-dt);continue}
  if(m.animation.cue){
   if(m.animation.name==='attack_st'){
    // Keep the first target locked while turning out of the south pose.
    if(!a.flight)m.rotation.y=a.openingAim*Math.min(1,m.animation.frame/10);
    shotCue.aim(m,m.animation.frame/m.animation.clip.frames);
    if(m.animation.frame>=m.animation.clip.frames){
     a.flight=spit(m,a.rock);
     a.delay=(24+(Math.floor(gameRandom()*8)<<3))/60
    }
   }else if(m.animation.name==='attack_ed')a.delay-=dt;
   continue
  }
  if(d>8)continue;
  if(d<.89&&!slash&&abs(hero.position.y-p.y)<.8){
   if(guardIncoming(p.x-hero.position.x,p.z-hero.position.z)){
    cue(m,'damage');sound('octoHurt');a.delay=.5;a.walk=0
   }
   else hurtLink();
   if(m.attack!==a)return;
   continue
  }
  a.delay-=dt;
  if(a.flight){
   if(a.delay<=0)rescueApproach(m,dt)
  }else{
   if(a.delay<=0){windUp(m,hero);a.openingAim=m.rotation.y}
   m.rotation.y=0
  }
 }
}
