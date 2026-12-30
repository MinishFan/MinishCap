'use strict';
// Combat runs in ROM tiles and seconds. Visual motion lives on the donor
// skeletons and never updates a hurtbox or a room flag.
const shrineFight=(()=>{
 const enemies=[],hidden=[];
 let captive=null,done=false,revealing=false;
 const clamp=x=>Math.max(0,Math.min(x,1));
 const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const base=p=>groundHeight(p.x,p.z)+.035;

 // Keep the donor maps as the texture detail, using palettes read from
 // the corresponding USA sprites. Every enemy needs its own hit flash.
 function model(key,parent,x,z,h){
  const o=asset('Shrine'+key,parent,x,z,h);
  for(const s of o.children)if(s.isMesh){
   const part=s.name.split('_')[0],eye=part==='eye';
   const palette={
    Pesto:eye?0x86ff41:part==='wing'?0xfffceb:0xfa4025,
    Slug:eye?0xfff8dd:0xffcb25,
    Puff:eye?0x301730:part==='mushroom'?0xf43e24:0xffc143,
    Beetle:part==='leg'?0xf9aa2f:part==='body'?0x3943ab:0xef4825,
    Head:eye?0x18263e:part==='nail'?0xffd139:0x21cdfa,
    Segment:0x21cdfa,Tail:part==='core'?0xf21913:0xffc740,
    Jelly:eye?0xffea44:part==='pupils'?0x221230:0x5dea20
   };
   const mat=s.material=s.material.clone();
   mat.color.setHex(palette[key]);
   if(key==='Jelly'){
    mat.roughness=.24;
    if(eye||part==='pupils'){
     // Close the eye and pupil around the same eyelid. Keep the morph
     // weights on this instance, independent of the shared skeleton data.
     if(!s.geometry.morphAttributes.position){
      const blink=s.geometry.attributes.position.clone();
      for(let i=0;i<blink.count;i++)blink.setY(i,.837+.085*(blink.getY(i)-.837));
      s.geometry.morphAttributes.position=[blink]
     }
     s.updateMorphTargets();(o.userData.lids??=[]).push(s.morphTargetInfluences)
    }
   }
   if(key==='Beetle'&&part==='carapace'||key==='Segment'||key==='Head'||key==='Tail')mat.roughness=.32;
   // GBA markings belong in bind space. Carry them through the squash,
   // stretch and airborne poses without moving them in screen space.
   let detail='';
   if(key==='Jelly'&&part==='body'){
    detail=[
     // Deepen the foot. The body colour also drives blue variants.
     'diffuseColor.rgb*=mix(vec3(.29,.48,.65),vec3(1.2,1.31,1.4),smoothstep(.0,.92,rest.y));',
     'float smile=abs(rest.y-.675-.59*rest.x*rest.x);',
     'if(rest.z>.12&&abs(rest.x)<.19) diffuseColor.rgb=mix(vec3(.042,.002,.023),diffuseColor.rgb,smoothstep(.008,.015,smile));'
    ].join('\n');
    if(!s.geometry.morphAttributes.position){
     const attr=s.geometry.attributes.position.clone();
     for(let i=0;i<attr.count;i++){
      const k=.054+.946*clamp((attr.getY(i)-.23)*2.5);
      attr.setX(i,k*attr.getX(i));attr.setZ(i,k*attr.getZ(i))
     }
     s.geometry.morphAttributes.position=[attr]
    }
    s.updateMorphTargets();o.userData.foot=s.morphTargetInfluences
   }
   if(key==='Jelly'&&eye)detail='if(length(vec2(rest.y-.84,abs(rest.x)-.119))>.074)diffuseColor.rgb=vec3(.9,.02,.28);';
   if(key==='Slug'&&!eye)detail='diffuseColor.rgb*=.55+.9*rest.y;if(rest.y>.68 && rest.y<.81)diffuseColor.rgb=vec3(.02,.13,.69);';
   if(key==='Puff'&&part==='mushroom')detail='if(rest.y<.51 || pigment.r>.34) diffuseColor.rgb=vec3(1.,.86,.75);';
   if(key==='Beetle'&&part==='body')detail='if(tone<.032)diffuseColor.rgb=vec3(.01,.004,.015);';
   const tint=key==='Pesto'&&part==='wing'?'.83':eye?'1.05':
    key==='Puff'||key==='Pesto'||key==='Beetle'?'(.05+1.53*sqrt(tone))':'(.52+.92*tone)';
   const rim=key==='Jelly'&&part==='body'?.42:key==='Slug'&&!eye?.22:
    key==='Segment'||key==='Head'&&!eye||key==='Tail'&&part==='core'?.21:
    part==='carapace'||part==='mushroom'||part==='wing'?.18:0;
   mat.customProgramCacheKey=()=>tint+detail+rim;
   mat.onBeforeCompile=g=>{
    g.vertexShader='varying vec3 rest;\n'+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;');
    g.fragmentShader='varying vec3 rest;\n'+g.fragmentShader.replace('#include <map_fragment>',[
     '#include <map_fragment>',
     'vec3 pigment=diffuseColor.rgb/max(diffuse,vec3(.001));',
     'float tone=dot(pigment,vec3(.333));',
     'diffuseColor.rgb=diffuse*'+tint+';',detail
    ].join('\n'));
    if(rim)g.fragmentShader=g.fragmentShader.replace('#include <normal_fragment_maps>',[
     '#include <normal_fragment_maps>',
     'float edgeLight=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);',
     'totalEmissiveRadiance+=vec3(.74,1.,.92)*edgeLight*edgeLight*'+rim+';'
    ].join('\n'))
   }
  }
  return o
 }
 function paint(o,rgb=0){
  for(const s of o.children)if(s.isMesh)s.material.emissive.setHex(rgb)
 }
 function tune(track){
  if(!songs.includes(track))songs.push(track);
  zone=songs.indexOf(track);play()
 }
 function shrineTune(){tune('23_Dangeon1_TailCave')}
 function clear(){
  for(const e of enemies)for(const a of e.parts||[e.actor]){
   for(const s of a.children)if(s.isMesh)s.material.dispose()
  }
  enemies.length=hidden.length=0;
  captive=null;done=false
 }
 const types={
  0x10:['Sluggula','Slug',.65,3],0x11:['Pesto','Pesto',.89,4],
  0x12:['Puffstool','Puff',1.04,1],0x32:['Mulldozer','Beetle',.64,6],
  0x18:['Madderpillar','Head',1.03,32],0x13:['Chuchu','Jelly',4.38,7]
 };
 function enemy(record){
  const {subtype:type,x,y}=record,[kind,key,h,health]=types[type],a=model(key,active,x/16,y/16,h);
  const p=a.position;p.y=base(p);
  const e={kind,record,actor:a,position:p,hp:health,state:'move',age:0,timer:0,turn:0,
   dir:pi/2*(enemies.length%4),hit:0,shield:0,air:0,suck:0,scale:a.scale.x,
   shade:shadow(active,p.x,p.z,type===19?1.13:.47)};
  enemies.push(e);
  if(type===16&&record.type===0){e.state='ceiling';a.visible=e.shade.visible=false}
  if(type===17){e.air=1.1;e.timer=.4}
  if(type===18)e.shield=240;
  if(type===24)initWorm(e);
  if(type===19){
   e.phase=0;e.timer=2.2;e.head={position:p.clone()};e.direction=1;e.yaw=0;
   a.rotation.order='YXZ';a.visible=e.shade.visible=!!dungeon.intro
  }
  return e
 }
 function spawn(){
  clear();
  Object.assign(effects,{
   chuHop:'SE_ENE_DEGUZOL/055_0002_SE_ENE_DEGUZOL_JUMP',
   chuLand:'SE_ENE_DEGUZOL/055_0003_SE_ENE_DEGUZOL_LAND',
   chuFall:'SE_ENE_DEGUZOL/055_0010_SE_ENE_DEGUZOL_FALL',
   chuDeath:'SE_ENE_DEGUZOL/055_0000_SE_ENE_DEGUZOL_DEAD1',
   chuPop:'SE_ENE_DEGUZOL/055_0006_SE_ENE_DEGUZOL_POP',
   chuSplash:'SE_ENE_ANAMONEA/036_0004_SE_ENE_ANAMONEA_SPLASH',
   wormHit:'SE_ENE_DEGTAIL/049_0000_SE_ENE_DEGTAIL_DAMAGE',
   wormDeath:'SE_ENE_DEGTAIL/049_0001_SE_ENE_DEGTAIL_DEAD',
   wormOpen:'SE_ENE_DEGTAIL/049_0004_SE_ENE_DEGTAIL_HIP',
   wormWake:'SE_ENE_DEGTAIL/049_0007_SE_ENE_DEGTAIL_APPEAR'
  });
  for(const rec of terrain.entities){
   if(rec.kind!=='enemy'||!types[rec.subtype])continue;
   if(rec.subtype===24&&dungeon.miniboss||rec.subtype===19&&dungeon.boss)continue;
   if(typeof enemyLife!=='undefined'&&enemyLife.defeated(rec))continue;
   if(rec.subtype===18&&rec.prop>=8){hidden.push(rec);continue}
   if(room==='d8'&&dungeon.cleared.d8)continue;
   enemy(rec)
  }
  if(room==='d0'&&!dungeon.miniboss){tune('25_Dangeon_BossMiddle');sound('wormWake')}
  if(room==='dBoss'&&dungeon.intro&&!dungeon.boss&&!revealing)tune('26_Dangeon_Boss')
 }
 function uncover(x,z){
  const i=hidden.findIndex(a=>hypot(a.x/16-x,a.y/16-z)<.85);
  if(i<0)return false;
  const e=enemy(hidden.splice(i,1)[0]);e.air=.56;
  return true
 }
 function hitHero(damage=1,recovery=1.5){
  if(hurt>0||rolling||!hp)return false;
  if(heldStone)launchRock(true);
  hurt=recovery;takeHeartDamage(damage);cue(hero,'dmg_b');sound('linkHurt');hud();
  if(!hp)shrineEvent('death');
  return true
 }
 function touch(e,radius,point=e.position,guard=true){
  const p=hero.position;
  if(hurt>0||rolling||gap(point,p)>radius||abs(point.y-p.y)>1.17)return false;
  if(guard&&guardIncoming(point.x-p.x,point.z-p.z)){
   e.dir=angle(p,point);e.turn=.65;
   if(e.kind==='Mulldozer'||e.kind==='Pesto'){
    enter(e,'stun',.87);cue(e.actor,'piyo',null,.87)
   }
   return true
  }
  // USA gCollisionMtx, player column. One heart is eight health units.
  // The falling head (0x7b) hits harder than the body (0x7c).
  return hitHero(point===e.head?.position?4/8:2/8,e.kind==='Chuchu'?60/60:30/60)
 }
 function move(e,dist,fly=false){
  const p=e.position,x=p.x+sin(e.dir)*dist,z=p.z+cos(e.dir)*dist;
  const ok=fly?x>.75&&z>.75&&x<W-.75&&z<H-.75:valid(x,z)&&abs(base({x,z})-base(p))<.55;
  if(!ok)return false;
  p.x=x;p.z=z;
  return true
 }
 function enter(e,state,duration=0){
  e.state=state;e.timer=duration;e.age=0
 }
 // Layer anticipation and recovery over native motions without changing
 // any of the coordinates used by touch, suction or the sword.
 function accent(e){
  const {kind,state,age:t,actor:a,scale:s}=e;
  if(state==='thrown'||state==='caught'||state==='ceiling')return;
  const wave=sin(pi*clamp(t/(t+Math.max(0,e.timer)||1)));
  a.rotation.order='YXZ';
  if(kind==='Pesto'){
   const diving=state==='dive';
   a.rotation.x=diving?.61*(1-clamp(t/.34)):state==='windup'?-.37*wave:0;
   a.rotation.z=state==='move'?-.26*cos(3*t):0;
   if(!e.hit)a.children.find(m=>m.name.startsWith('eye_')).material.emissive.setHex(state==='windup'?0xcffd27:diving?0xff6914:0)
  }else if(kind==='Mulldozer'){
   const brace=state==='windup'?clamp(t/.32):state==='rush'?1-clamp(t/.14):0;
   a.scale.set(s*(1+.12*brace),s*(1-.18*brace),s);
   a.rotation.x=state==='rush'?.09+.035*sin(47*t):-.17*brace;
   a.rotation.z=state==='rush'?.065*sin(34*t):0
  }else if(kind==='Puffstool'){
   const swell=state==='spore'?wave:state==='spread'?-.58*wave:0;
   a.scale.set(s*(1+.15*swell),s*(1-.12*swell),s*(1+.15*swell));
   a.rotation.z=state==='bare'?.16*sin(17*t):state==='spore'?.065*sin(43*t):0;
   // The mushroom cap itself shows how much dust is left.
   const cap=a.children.find(m=>m.name.startsWith('mushroom_'));
   cap.material.color.setHex(0xf43e24).lerp(bareCap,1-e.shield/240)
  }else if(kind==='Sluggula'){
   const stretch=state==='fall'?.28*clamp(t/.53):state==='move'?-.27*sin(pi*clamp(t/.24)):0;
   a.scale.set(s*(1-.5*stretch),s*(1+stretch),s*(1-.5*stretch));
   const radius=state==='warning'?.6+.39*wave:state==='fall'?.99-.48*clamp(e.air/8):.94;
   e.shade.scale.set(radius,.77*radius,1)
  }
 }
 const bareCap=new T.Color(0x986c3b);
 function wander(e,speed,dt){
  if(e.turn<=0){e.dir=Math.random()*2*pi;e.turn=.65+1.3*Math.random()}
  if(!move(e,speed*dt)){e.turn=.22;e.dir+=pi*.53}
 }
 function aimAt(e,range=gust.range,width=.64){
  const h=hero.position,d=gap(e,h);
  return d<range&&abs(base(e)-h.y)<.8&&
   ((e.x-h.x)*sin(hero.rotation.y)+(e.z-h.z)*cos(hero.rotation.y)>=width*d||d<.62)
 }
 function explode(a,scale){
  const p=a.position;
  cue(a,'dead',null,.48,.03);a.animation.hideAtEnd=true;
  burst('enemy',p.x,p.y+.13,p.z,scale,a)
 }
 function kill(e){
  const p=e.position;
  if(typeof enemyLife!=='undefined')enemyLife.kill(e.record);
  enter(e,'dead');e.shade.visible=false;e.hp=0;
  explode(e.actor,.79);
  itemDrops.enemy(e.record,p)
 }
 // USA gCollisionMtx at 0xb7b74, columns 4–6 (gPlayerItemDefinition_0).
 // A regular swing has its own damage, separate from a dash or a projectile.
 function slashDamage(){
  return dungeon.sanctuary?.four?4:dungeon.road?.whiteSword?3:2
 }
 function hit(e,amount=4){
  const p=e.position;
  if(e.hit>0||e.hp<=0)return;
  if(e.shield>0){sound('block');burst('chip',p.x,p.y+.39,p.z,.39);return}
  e.hp-=amount;
  if(e.hp<=0){kill(e);return}
  sound('crack');paint(e.actor,0xff653b);e.hit=12/60;
  // The Sluggula's EnemyZolGreen donor uses piyo for its stunned pose.
  cue(e.actor,e.kind==='Sluggula'?'piyo':'damage',null,.29);
  enter(e,'stun',.38);e.dir=angle(hero.position,p)
 }
 function slug(e,dt){
  const a=e.actor,p=e.position;
  if(e.state==='ceiling'){
   if(distance(p)<2.05){
    enter(e,'warning',((e.record.type2>>8&255)||8)/60);
    e.shade.visible=true
   }
   return
  }
  if(e.state==='warning'){
   if(e.timer<=0){enter(e,'fall');e.air=8;a.visible=true;cue(a,'fall')}
   return
  }
  if(e.state==='fall'){
   e.air=Math.max(0,8-10.55*e.age*e.age);
   if(!e.air){burst('chip',p.x,p.y,p.z,.4);enter(e,'move');release(a)}
  }else wander(e,.47,dt)
 }
 function pesto(e,dt){
  const a=e.actor,p=e.position;
  if(e.state==='move'){
   e.air=Math.min(e.air+dt*2,1.04+.17*sin(5*e.age));
   e.dir=angle(p,hero.position)+.94*sin(3*e.age);
   move(e,1.1*dt,true);
   if(e.timer<=0&&distance(p)<4.4){enter(e,'windup',.44);cue(a,'shot',null,.56)}
  }else if(e.state==='windup'){
   e.air=1.18+e.age*1.1;
   e.dir=angle(p,hero.position);
   if(e.timer<=0){enter(e,'dive',.74);sound('spit')}
  }else{
   e.air=Math.max(.15,1.62-6.4*e.age);
   if(!move(e,6.6*dt,true)||e.timer<=0)enter(e,'move',1.1)
  }
 }
 // sub_08025A54. On the second landing a Puffstool dusts a square
 // of four tiles. Types 11 and 97 map to ACT_TILE_10 and ACT_TILE_22
 // in the USA ROM at gMapTileTypeToActTile (0x0b37a0).
 function spreadDust(p){
  for(const dx of [-.5,.5])for(const dz of [-.5,.5]){
   const x=Math.floor(p.x+dx)+.5,z=Math.floor(p.z+dz)+.5,i=(z|0)*W+(x|0);
   if(!valid(x,z)||groundCodes[i]||![11,97].includes(landTypes[i]))continue;
   const slot=room+'dust'+i;
   let dust=fixtures.find(o=>o.slot===slot);
   if(!dust){dust=fixture('dust',x,z);dust.slot=slot}
   if(!dust.visible)delete dungeon.flags[slot];
   dust.sucked=0;dust.visible=true;dust.scale.setScalar(1)
  }
 }
 function puff(e,dt){
  if(e.state==='bare'){
   wander(e,1.2,dt);
   if(e.timer<=0){e.shield=240;paint(e.actor);enter(e,'move',2)}
   return
  }
  if(e.state==='move'){
   wander(e,.68,dt);
   if(e.timer<=0&&distance(e.position)<3.7){
    enter(e,'spore',.5);cue(e.actor,'shot',null,.55);e.dir=angle(e.position,hero.position)
   }
  }else if(e.state==='spore'){
   if(e.timer<=0)enter(e,'hop',24/60)
  }else{
   const second=e.state==='spread',t=clamp(e.age*60/(second?32:24));
   e.air=(second?4:2.25)*t*(1-t);
   if(e.timer<=0){
    if(!second){enter(e,'spread',32/60);return}
    const p=e.position;spreadDust(p);
    burst('chip',p.x,base(p)+.25,p.z,.85);
    sound('spit');enter(e,'move',2.45)
   }
  }
 }
 function beetle(e,dt){
  const a=e.actor,p=e.position;
  if(e.state==='move'){
   wander(e,1.3,dt);
   if(e.timer<=0&&distance(p)<4.7){
    enter(e,'windup',.32);e.dir=angle(p,hero.position);cue(a,'move_st',null,.32)
   }
  }else if(e.state==='windup'){
   if(e.timer<=0){enter(e,'rush',.72);cue(a,'walk')}
  }else if(!move(e,7.03125*dt)||e.timer<=0){
   burst('chip',p.x,p.y,p.z,.36);enter(e,'move',1.4);release(a);e.turn=0
  }
 }

 // Madderpillar: head, five body sections, then the armored tail.
 // Record corners in distance space. Each segment follows the same turns
 // on the ROM grid, including when the head accelerates after a stun.
 const step=.72;
 function initWorm(e){
  const p=e.position;
  e.parts=[e.actor];e.trail=[];e.moved=0;e.dir=pi/2;
  for(let i=1;i<=6;i++){
   const a=model(i===6?'Tail':'Segment',active,p.x-i*step,p.z,i===6?.79:.69);
   a.position.y=p.y;
   e.parts.push(a)
  }
  e.tail=e.parts[6];cue(e.tail,'closed');
  e.trail.push({x:p.x-6*step,z:p.z,d:-6*step});
  chooseTurn(e)
 }
 function chooseTurn(e){
  const p=e.position;
  e.trail.push({x:p.x,z:p.z,d:e.moved});
  while(e.trail.length>2&&e.trail[1].d<e.moved-6*step)e.trail.shift();
  const options=[];
  for(const turn of [0,1,-1,2]){
   if(turn===2&&options.length)break;
   const dir=e.dir+turn*pi/2,x=p.x+Math.round(sin(dir)),z=p.z+Math.round(cos(dir));
   if(!valid(x,z)||x<4||x>14||z<4||z>11)continue;
   const priority=Math.random()*2+(e.state==='rage'?distance({x,z}):0);
   options.push({x,z,dir,priority})
  }
  const next=options.sort((a,b)=>a.priority-b.priority)[0];
  e.target=next;e.dir=next?.dir??e.dir
 }
 function crawl(e,meters){
  let p=e.position;
  while(meters>0&&e.target){
   const d=gap(e.target,p),travel=Math.min(d,meters);
   e.moved+=travel;meters-=travel;
   p.x+=sin(e.dir)*travel;p.z+=cos(e.dir)*travel;
   if(d<=travel+.0001){
    p.x=e.target.x;p.z=e.target.z;chooseTurn(e)
   }
  }
  p.y=base(p);e.actor.rotation.y=e.dir;
  for(let i=1,j=e.trail.length-1;i<=6;i++){
   const d=e.moved-i*step,a=e.parts[i],q=a.position;
   while(j>0&&e.trail[j].d>d)j--;
   const from=e.trail[j],to=e.trail[j+1]||p,dir=angle(from,to);
   q.x=from.x+(d-from.d)*sin(dir);q.z=from.z+(d-from.d)*cos(dir);
   q.y=base(q)+.055*abs(sin(e.moved*5-i*1.2));
   a.rotation.y=dir+(i===6?pi:0)
  }
 }
 function worm(e,dt){
  const a=e.actor;
  if(e.state==='dying'){
   while(e.next>=0&&e.age>=(6-e.next)*.25){
    explode(e.parts[e.next],e.next===0?1.29:.75);sound('wormHit');e.next--
   }
   if(e.age>1.99&&!done){done=true;shrineTune();shrineEvent('miniboss',e)}
   return
  }
  if(e.state==='stagger'&&e.timer<=0){
   enter(e,'open',2);sound('wormOpen');cue(e.tail,'open');cue(a,'piyo')
  }else if(e.state==='open'&&e.timer<=0){
   enter(e,'rage',6);cue(e.tail,'close','closed');release(a)
  }else if(e.state==='rage'&&e.timer<=0)enter(e,'move');
  if(e.state==='move'||e.state==='rage')crawl(e,dt*(e.state==='move'?2.34375:3.8671875));
  e.parts.forEach((s,i)=>{
   const ripple=e.state==='stagger'&&i<e.age*6;
   const open=e.state==='open'&&i===6;
   s.position.y=base(s.position)+(open?.11+.09*sin(e.age*17):0);
   // Send a contraction down the same six joints as the red signal.
   // Curling the shell exposes the donor's red core rather than washing
   // every petal out to the same colour.
   const pressure=ripple?sin(pi*clamp((e.age-i/6)*3)):
    open?.13+.15*sin(e.age*10):.19*sin(e.moved*5-i*1.2);
   s.userData.restScale??=s.scale.x;
   const k=s.userData.restScale;
   s.scale.set(k*(1-.08*pressure),k*(1+.23*pressure),k);
   paint(s,open?(e.hit>0?0xffffcc:0x471300):ripple||e.state==='rage'?0xcd1404:0);
   if(open&&!e.hit){
    const glow=s.children.find(m=>m.name.startsWith('core_')).material.emissive;
    glow.setRGB(1+.36*sin(e.age*10),.038,.003)
   }
   if(e.state==='move'||e.state==='rage')touch(e,i?.57:.68,s.position,!i)
  })
 }
 function strikeWorm(e){
  const q=e.tail.position,p=e.position;
  if(e.state==='open'&&e.hit<=0&&inSwordReach(q.x,q.z,1.96)){
   e.hit=12/60;e.hp-=slashDamage();sound('wormHit');burst('chip',q.x,q.y+.48,q.z,.65);cue(e.tail,'damage',null,.21);
   if(e.hp<=0){
    enter(e,'dying');e.next=6;sound('wormDeath');e.shade.visible=false
   }
  }else if(e.state==='move'&&inSwordReach(p.x,p.z,1.88)){
   enter(e,'stagger',71/60);sound('block');cue(e.actor,'damage','piyo');
   burst('chip',p.x,p.y+.5,p.z,.71)
  }else if(e.parts.some(a=>inSwordReach(a.position.x,a.position.z,1.73)))sound('block')
 }

 // Big Green Chuchu. The weak point belongs to the head, not the root.
 // Depleting the foot lets gravity roll the head towards the room centre.
 function jellyPose(e,lean=0,air=0){
  const a=e.actor,p=e.position,h=e.head.position;
  const s=Math.sin(lean),stretch=1-.075*e.suck;
  a.userData.foot[0]=e.suck;e.lean=lean;
  // Keep the eyes in view as it rolls onto its side. These local turns
  // affect only the mesh. The 56-pixel head offset stays in room space.
  a.rotation.set(0,e.yaw,lean,'YXZ');
  a.rotateY(lean*.63);a.rotateX(-.32*(1-abs(s)));
  const landing=e.state==='land'?sin(Math.min(pi,e.age*13)):0;
  const width=1+.13*landing+.046*e.suck*sin(e.age*17);
  a.scale.set(e.scale*width,e.scale*stretch,e.scale*width);
  const squint=e.state==='crouch'?.48:e.state==='down'?.58+.26*sin(e.age*8):
   Math.max(.96*landing,clamp(1-abs(e.age*60-59)/4));
  for(const lids of a.userData.lids)lids[0]=squint;
  p.y=base(p)+air+abs(s)*.97;
  h.set(p.x-3.5*s*cos(e.yaw),p.y+3.5*cos(lean)*stretch,p.z+3.5*s*sin(e.yaw))
 }
 function jumpSplash(e,scale=1){
  const p=e.position;
  sound('chuLand');burst('chip',p.x,p.y,p.z,1.56*scale);
  flash=.105
 }
 function rise(e){
  enter(e,'rise',.76);cue(e.actor,'pop',null,.76);sound('chuPop')
 }
 function insideArena(p){
  p.x=Math.max(4.21,Math.min(W-4.21,p.x));
  p.z=Math.max(4.21,Math.min(H-4.21,p.z))
 }
 function jelly(e,dt,sucking){
  const a=e.actor,p=e.position;
  if(e.state==='dead')return;
  if(e.state==='move'||e.state==='crouch'){
   const pull=sucking&&aimAt(p,5.55,.61);
   e.dir=angle(p,hero.position);
   if(pull){
    e.suck=clamp(e.suck+dt*60/144);
    if(e.suck>=1){
     enter(e,'wobble',1.04);release(a);e.direction=p.x<=W*.5?-1:1;
     sound('chuFall');e.yaw=0;return
    }
   }else e.suck=clamp(e.suck-.125*dt);
   if(e.state==='move'){
    const speed=(.47+.19*e.phase)*(1+.84*sin(e.age*4));
    if(distance(p)>.7)move(e,dt*speed*(pull?.29:1));
    insideArena(p);
    if(e.timer<=0){enter(e,'crouch',.56);cue(a,'crouch',null,.56)}
   }else if(e.timer<=0){
    enter(e,'leap',56/60);e.jumpDir=e.dir;
    e.speed=Math.min(5.625,(distance(p)+.42)*60/56);
    sound('chuHop');cue(a,'leap',null,56/60)
   }
   e.yaw=e.dir;
   jellyPose(e,sin(e.age*7)*(.055+e.suck*.104));
   touch(e,1.21-.48*e.suck,p,false)
  }else if(e.state==='leap'){
   const t=clamp(e.age*60/56);
   e.dir=e.jumpDir;move(e,e.speed*dt,true);insideArena(p);
   jellyPose(e,0,24.5*t*(1-t));
   if(e.timer<=0){
    jumpSplash(e);enter(e,'land',.55);cue(a,'land',null,.55);
    touch(e,1.84,p,false)
   }
  }else if(e.state==='land'){
   jellyPose(e);
   if(e.timer<=0){release(a);enter(e,'move',[3.6,2.52,1.94][e.phase])}
  }else if(e.state==='wobble'){
   jellyPose(e,sin(11*e.age)*(.17+.49*e.age));
   if(e.timer<=0){enter(e,'fall',.46);e.startLean=e.lean}
  }else if(e.state==='fall'){
   const t=clamp(e.age/.46);
   jellyPose(e,e.startLean+(e.direction*pi/2-e.startLean)*t*t);
   if(e.timer<=0){
    enter(e,'down',3.56);jumpSplash(e,.81);cue(a,'damage',null,.59);
    touch(e,1.17,e.head.position,false)
   }
  }else if(e.state==='down'){
   jellyPose(e,e.direction*pi/2+sin(e.age*11)*(e.timer<.68?.071:.017));
   if(e.timer<=0)rise(e)
  }else if(e.state==='rise'){
   const t=clamp(e.age/.76);e.suck=1-t;
   jellyPose(e,e.direction*(1-t*t*(3-2*t))*pi/2);
   if(e.timer<=0){enter(e,'move',[2.7,1.93,1.32][e.phase]);release(a)}
  }
 }
 function strikeJelly(e){
  const p=e.position,h=e.head.position;
  if(e.state==='down'&&inSwordReach(h.x,h.z,2.33)){
   if(e.hit>0)return;
   // The downed head has a fixed two-damage response to all three blades.
   e.hit=30/60;e.hp-=2;
   paint(e.actor,0xff7963);sound('crack');burst('chip',h.x,h.y,h.z,1.22);
   cue(e.actor,'damage',null,.25);
   if(e.hp<=0){
    if(++e.phase>2){
    e.hp=0;done=true;enter(e,'dead');shrineEvent('boss',e)
    }else{
     e.hp=[7,9,7][e.phase];rise(e)
    }
   }
  }else if(inSwordReach(p.x,p.z,2.03)&&p.y-hero.position.y<1.6){
   sound('block');burst('chip',p.x,p.y+.48,p.z,.57)
  }
 }

 function dustOff(e,amount){
  if(e.shield<=0)return;
  e.shield=Math.max(0,e.shield-amount);
  if(e.shield===0){
   const p=e.position;burst('chip',p.x,p.y+.74,p.z,.8);
   sound('crack');paint(e.actor,0xe7dabe);enter(e,'bare',0x294/60)
  }
 }
 function inhale(e,dt){
  e.suck+=dt;e.dir=angle(e.position,hero.position);
  move(e,Math.min(dt*4.77,Math.max(0,distance(e.position)-.39)),true);
  e.air=Math.max(.31,e.air-dt);
  e.actor.scale.setScalar(e.scale*(1-.82*clamp(e.suck)));
  if(e.suck>=1&&distance(e.position)<1.02){
   captive=e;enter(e,'caught');e.actor.visible=e.shade.visible=false
  }
 }
 function eject(e,dt){
  if(!move(e,dt*11)||e.age>.65){kill(e);return}
  for(const other of enemies){
   if(other===e||!other.hp||other.state==='ceiling'||other.state==='warning')continue;
   if(gap(other.position,e.position)<.77){
    if(!other.parts&&other.kind!=='Chuchu')hit(other,8);
    kill(e);return
   }
  }
  e.actor.rotation.z+=dt*14
 }
 function blast(power=1){
  if(captive){
   const e=captive;captive=null;
   e.position.copy(hero.position);e.dir=hero.rotation.y;e.air=.49;
   e.actor.scale.setScalar(e.scale);e.actor.visible=e.shade.visible=true;
   enter(e,'thrown');move(e,.5)
  }
  for(const e of enemies){
   if(e.hp<=0||e.parts||e.state==='thrown'||e.state==='ceiling'||e.state==='warning')continue;
   if(!aimAt(e.position,3.8+1.75*power,.73))continue;
   if(e.kind==='Chuchu'&&e.state!=='move')continue;
   if(e.kind==='Puffstool')dustOff(e,Math.max(36,power*96));
   e.dir=hero.rotation.y;
   for(let i=0;i<5;i++)if(!move(e,.29*power))break;
   if(e.kind==='Chuchu')insideArena(e.position)
  }
 }
 function dash(contact){
  for(const e of enemies){
   if(!e.hp||e.parts||e.kind==='Chuchu'||e.state==='caught'||e.state==='thrown')continue;
   contact(e.actor,e.shade,()=>{
    const hp=e.hp;hit(e);return e.hp<hp
   })
  }
 }
 function sword(){
  for(const e of enemies){
   const p=e.position;
   if(e.hp<=0||e.state==='caught'||!e.actor.visible)continue;
   if(e.parts)strikeWorm(e);
   else if(e.kind==='Chuchu')strikeJelly(e);
   else if(e.air<1.38&&inSwordReach(p.x,p.z,1.82))hit(e,slashDamage())
  }
 }
 function updateOne(e,dt,sucking){
  const p=e.position,a=e.actor;
  if(e.state==='dead'||e.state==='caught')return;
  e.timer-=dt;e.age+=dt;e.turn-=dt;
  if(e.hit>0&&(e.hit-=dt)<=1e-10){e.hit=0;paint(a)}
  if(e.parts)worm(e,dt);
  else if(e.kind==='Chuchu')jelly(e,dt,sucking);
  else {
   const suck=sucking&&aimAt(p)&&clearGustLine(p);
   if(e.state==='thrown')eject(e,dt);
   else if(e.kind==='Pesto'&&suck&&!captive)inhale(e,dt);
   else if(e.state==='stun'){
    if(e.hit>0)move(e,dt*1.98);
    if(e.timer<=0){enter(e,'move',.87);release(a)}
   }else if(e.kind==='Sluggula')slug(e,dt);
   else if(e.kind==='Pesto'){
    e.suck=Math.max(0,e.suck-dt*1.7);
    a.scale.setScalar(e.scale*(1-.82*e.suck));pesto(e,dt)
   }else if(e.kind==='Puffstool'){
    e.air=Math.max(0,e.air-dt*1.7);
    if(suck){dustOff(e,180*dt);e.dir=angle(p,hero.position)}
    else puff(e,dt)
   }else if(e.kind==='Mulldozer')beetle(e,dt);
   if(!e.hp)return;
   p.y=base(p)+e.air;a.rotation.y=e.dir;
   accent(e);
   if(a.visible&&e.state!=='thrown'&&e.state!=='stun'&&
      (e.kind!=='Pesto'||e.state==='dive'&&!suck)&&
      (e.kind!=='Puffstool'||e.shield>0&&!suck))
    touch(e,.65)
  }
  e.shade.position.set(p.x,base(p)+.014,p.z)
 }
 function update(dt,sucking=false){
  if(room==='dBoss'&&!dungeon.intro&&!dungeon.boss&&enemies.length){
   shrineEvent('intro',enemies[0]);return
  }
  for(const e of enemies)updateOne(e,dt,sucking);
  if(room==='d8'&&!done&&!dungeon.cleared.d8&&enemies.every(e=>e.hp<=0)){
   done=true;shrineEvent('clear')
  }
 }
 // ChuchuBossStartParticle_Type0. gUnk_080CC234 at USA offset 0xcc234
 // gives the delays after each drop. Post-decrement adds one frame.
 function rain(p){
  const gaps=[60,30,30,30,30,15,15,15,4,4,4,4,4,4,10,10,10,15,15,15,30,30,45,10,90,30];
  let end=0;
  const drops=gaps.map(gap=>{
   const start=end;end+=gap+1;
   const x=p.x+(Math.floor(Math.random()*64)/16)*(Math.random()<.5?1:-1);
   const z=p.z+(Math.floor(Math.random()*32)/16)*(Math.random()<.5?1:-1);
   return {x,z,start}
  });
  const duration=(end+121)/60;
  return {duration,step(t){
   for(const drop of drops){
    const {x,z,start}=drop,f=t*duration*60-start;
    if(f<0||drop.done)continue;
    if(!drop.actor){
     const a=drop.actor=asset('ShrineSlug',active,x,z,.32);
     a.getObjectByName('eye_low__MI_body').visible=false;
     drop.shade=shadow(active,x,z,.21)
    }
    const a=drop.actor,y=base(a.position);
    if(f<56){
     a.position.y=y+Math.max(0,12-f*f/256);
     a.scale.set(.24,.45,.24)
    }else{
     if(!drop.landed){drop.landed=true;sound('chuSplash')}
     const k=clamp((f-56)/38),r=.56*(1-k);
     a.position.y=y;a.scale.set(r,.17*(1-k),r);
     drop.shade.visible=false;
     if(k===1){
      drop.done=true;active.remove(drop.shade,a);a.animation.skeleton.dispose()
     }
    }
   }
  }}
 }
 // src/object/chuchuBossCutscene.c. Leave the room through the same
 // transition as any other visit, then restore its ROM actors and flags.
 function* intro(){
  const entry=hero.position.clone();
  for(const action of fadeTo('woods',456,614)){
   if(room==='woods')hero.visible=feet.visible=false;
   yield action
  }
  hero.visible=feet.visible=false;
  const small=model('Jelly',active,456/16,648/16,1.1),p=small.position;
  small.rotation.y=pi;small.visible=false;p.y=base(p);aim=small;
  yield wait(60);small.visible=true;sound('chuPop');
  cue(small,'pop');yield wait(small.animation.clip.frames);yield wait(120);
  for(let i=0;i<3;i++){
   const z=p.z;
   sound('chuHop');cue(small,'leap',null,32/60);
   yield {duration:32/60,step(t){
    p.z=Math.max(560/16,z-2*t);
    p.y=base(p)+4*t*(1-t)
   }};
   cue(small,'land',null,8/60);yield wait(8)
  }
  yield wait(120);cue(small,'crouch',null,.41);
  const height=small.scale.y;
  yield {duration:.42,step(t){small.scale.y=height*(1-t*.982)}};
  small.visible=false;yield wait(60);yield wait(120);
  for(const s of small.children)if(s.isMesh)s.material.dispose();
  yield* fadeTo('dBoss',entry.x*16,entry.z*16);
  revealing=true;
  try{spawnDungeon()}finally{revealing=false}
  hero.visible=feet.visible=true;
  const e=enemies[0],a=e.actor,q=e.position;
  a.visible=e.shade.visible=false;
  // sub_08026358: turn east when the 120-frame timer hits 96,
  // south at 91, then face the arena at zero.
  hero.rotation.y=pi;yield wait(24);
  hero.rotation.y=pi/2;yield wait(5);
  hero.rotation.y=0;yield wait(91);
  hero.rotation.y=pi;aim=a;yield wait(31);
  yield rain(q);a.visible=e.shade.visible=true;
  sound('chuFall');cue(a,'leap',null,39/60);
  yield {duration:39/60,step(t){jellyPose(e,0,12*(1-t*t))}};
  jumpSplash(e,1.44);cue(a,'land',null,.55);
  yield wait(33);release(a);tune('26_Dangeon_Boss');
  yield wait(60);aim=null
 }
 function* defeat(){
  const e=enemies.find(o=>o.kind==='Chuchu');
  if(!e)return;
  const a=e.actor,p=e.position,h=e.head.position;
  aim=e.head;sound('chuDeath');cue(a,'damage',null,2.1);
  yield {duration:250/60,step(t){
   const f=Math.floor(t*250);
   if(f<120){
    const count=Math.floor(f/8);
    if(e.pop===count)return;
    e.pop=count;
    paint(a,count%2?0xb94618:0xfee8c0);
    const k=sin(count*1.7)*.5+.5;
    burst('enemy',p.x+(h.x-p.x)*k,p.y+.25*sin(count*4),p.z+.49*cos(count*2),.55+k*.57);
    if(count%3===0)sound('crack')
   }else if(a.visible&&!e.end){
    e.end=true;flash=.59;explode(a,2.13);e.shade.visible=false;
    burst('enemy',h.x,h.y,h.z,1.72);sound('chuDeath')
   }
  }};
  a.visible=false;aim=null;shrineTune()
 }
 return {enemies,spawn,clear,update,sword,dash,uncover,blast,hurt:hitHero,intro,defeat,model,get captive(){return captive}}
})();
