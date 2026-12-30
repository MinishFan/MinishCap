'use strict';
// tmc src/projectile.c (ROCK_PROJECTILE) and src/projectile/rockProjectile.c.
// Q8.8 speed in pixels/frame becomes world tiles/second at 60 Hz.
const rockSpeed=640/256*60/16,rockFlight=48/60;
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
 if(o===scrub){
  // Sample the shared release pose immediately, even between renders.
  cue(o,'attack_ed',null,0,0);
  const mouth=o.animation.bones.find(b=>b.name==='mouth_b');
  const base=mouth.parent.getWorldPosition(new V());
  mouth.getWorldPosition(rock.position);
  // Clear the lip and the radius of the nut.
  rock.position.addScaledVector(rock.position.clone().sub(base).normalize(),.29)
 }else{
  cue(o,'attack_ed',null,0,.015);
  rock.position.set(p.x+x*.8*o.scale.x,p.y+.43*o.scale.x,p.z+z*.8*o.scale.x)
 }
 rock.rotation.set(0,o.rotation.y,0,'YXZ');
 rock.visible=true;
 sound('spit');
 return {x,z,age:0}
}
function* scriptedShot(o,target,rock){
 yield wait(windUp(o,target));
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
 nut.visible=false;reflected=false;windUp(scrub,hero)
}
function shieldNut(dt){
 if(!nut.visible){
  if(scrub.animation.name==='attack_st'&&scrub.animation.frame<scrub.animation.clip.frames)return;
  face(scrub,hero);spit(scrub,nut)
 }
 let p=nut.position,b=reflected?scrub.position:hero.position,dist=hypot(b.x-p.x,b.z-p.z);
 if(!reflected){
  face(hero,scrub);
  if(dist<1.17&&(holding||keys.g||blocking>0)){
   cue(hero,'shieldhit',null,.2,.025);reflected=true;sound('block');return
  }
 }
 const step=dt*4.8;
 if(dist<=step+.2){
  breakShot(nut);
  if(reflected){cue(scrub,'damage');sound('scrubHurt');begin(apology())}
  else{cue(hero,'dmg_b');sound('crack');resetNut();note('Hold Space to raise your shield')}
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
  face(o,ezlo);
  o.attack={side,rock:o.attack?.rock||makeRock(),delay:side==='Right'?0:30/60};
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
   p.x-=f.x*step*.94;p.z-=f.z*step*.94;
   p.y+=step*f.up;f.up-=step*21;
   if(p.y<groundHeight(p.x,p.z)+.04)breakShot(rock);
   continue
  }
  p.x+=f.x*step*rockSpeed;p.z+=f.z*step*rockSpeed;
  const d=distance(p),level=abs(p.y-hero.position.y)<1.12;
  if(!valid(p.x,p.z)||p.y<groundHeight(p.x,p.z)||f.age>=rockFlight){
   f.bounce=true;f.up=1.9
  }else if(level&&d<1.1&&guardIncoming(-f.x,-f.z)){
   // Woods rocks lose their hitbox when deflected. They cannot home back.
   f.bounce=true;f.up=4.7
  }else if(level&&slash&&d<1.3){
   f.bounce=true;f.up=3.6;sound('block')
  }else if(level&&d<.58){
   breakShot(rock);hurtLink()
  }
 }
}
function fight(dt){
 if(!mobs.length){if(Math.max(abs(hero.position.x-ezlo.position.x),abs(hero.position.z-ezlo.position.z))>3)begin(lag());return}
 for(const m of mobs){
  const a=m.attack,p=m.position,d=distance(p);
  if(a.rock.visible)flyRock(a,dt);
  if(m.animation.cue){
   if(m.animation.name==='attack_st'&&m.animation.frame>=m.animation.clip.frames){
    a.flight=spit(m,a.rock);
    a.delay=(24+(Math.floor(Math.random()*8)<<3))/60
   }
   continue
  }
  if(d>8)continue;
  face(m,hero);
  const x=sin(m.rotation.y),z=cos(m.rotation.y);
  if(d<.89&&!slash&&abs(hero.position.y-p.y)<.8){
   if(guardIncoming(-x,-z)){cue(m,'damage');sound('octoHurt');a.delay=.5}
   else hurtLink();
   continue
  }
  // The target angle is locked during the wind-up. Stepping sideways dodges.
  a.delay-=dt;
  if(a.delay<=0&&!a.rock.visible){windUp(m,hero);continue}
  if(d>2.6){
   const step=dt*96/256*60/16;
   if(valid(p.x+x*step,p.z+z*step)){p.x+=x*step;p.z+=z*step;p.y=groundHeight(p.x,p.z)+.04}
  }
 }
}
