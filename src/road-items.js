'use strict';
// Positions are in metatiles. Projectiles and animation state belong to the
// current room only. The save holds the ability flags and ammunition.
const roadItems=(()=>{
 const live=[];
 let carried=null,sword=null;
 const sounds={
  bombSet:'SE_MAPOBJ/008_0039_SE_MAP_BOMB_SET',
  bombBounce:'SE_MAPOBJ/008_0047_SE_MAP_BOMB_BOUND',
  bombFuse:'SE_MAPOBJ/008_0038_SE_MAP_BOMB_FUSE',
  bombBoom:'SE_MAPOBJ/008_0037_SE_MAP_BOMB_EXPLO',
  bladeReady:'SE_PLAYER/005_0021_SE_PL_CHARGE_COMP',
  bladeSpin:'SE_PLAYER/005_0014_SE_PL_SWORD_SWING_360'
 };
 function playFx(id){effects[id]=sounds[id];sound(id)}
 function busy(swordInput=false){
  return sequence||windCap.active||!$('shade').hidden||!toolsAvailable()||rolling||gust.active||inLily()||heldStone||rockBusy()||hurt||tiny&&!(swordInput&&(room==='h46_2'||room==='h17_2'))
 }
 function spark(parent){
  const m=impactModels??=buildImpactModels(),root=group(parent);
  for(let i=0;i<4;i++){
   const ray=m.flashes[i%2].clone();
   ray.rotation.z=i*pi/2;ray.scale.set(.07,.38,.07);root.add(ray)
  }
  const core=new T.Sprite(m.puffs[2]);
  core.scale.setScalar(.24);root.add(core);
  return root
 }
 function clearGround(x,z,radius,blast){
  const base=groundHeight(x,z);
  for(let row=Math.max(0,Math.floor(z-radius));row<Math.min(H,z+radius);row++){
   for(let col=Math.max(0,Math.floor(x-radius));col<Math.min(W,x+radius);col++){
    const i=row*W+col,u=col+.5,v=row+.5;
    if(hypot(u-x,v-z)>radius||abs(groundHeight(u,v)-base)>.79)continue;
    if(blast&&roomRocks.has(i)){
     const rock=roomRocks.get(i);
     if(rock.userData.beetle)continue; // Handled by the covered enemy in roadBlast.
     burst('stone',...rock.position.toArray());rock.removeFromParent();
     roomRocks.delete(i);groundCodes[i]=0
     if(typeof bombCaves!=='undefined')bombCaves.brokenTile(i)
    }
    if(cutInstances.has(i)&&(room==='village'||groundCodes[i]===29)){
     if(room!=='village')groundCodes[i]=0;
     removeCuttable(i);burst('leaf',u,groundHeight(u,v),v,landTypes[i]===372?1.26:1);
     itemDrops.leaves(landTypes[i],u,v)
    }
   }
  }
 }

 // itemBomb.c permits three standard bombs. In playerItemBomb.c the
 // 150-frame fuse is followed by 80 frames of accelerating flashes.
 const life=(150+80)/60,warning=80/60,diameter=.88,reach=1.62;
 function create(){
  const r=dungeon.road;
  if(!r?.bag||!(r.bombs>0)){note('Out of bombs');return}
  if(live.filter(b=>!b.enemy).length>=3){note('Three bombs are already lit');return}
  const p=hero.position,root=group(active,p.x,p.y,p.z);
  root.name='Lit bomb';
  const body=asset('ItemBomb',root,0,0,diameter),mesh=body.children[0];
  // Never flash the shared inventory model or another bomb's material.
  const mat=mesh.material=mesh.material.clone();
  const b={root,body,mat,light:spark(root),shade:shadow(active,p.x,p.z,.47),remote:!!r.remoteBombs,
   fuse:life,phase:'rest',vy:0,bounces:0};
  root.kind='playerBomb';root.userData.name='Lift bomb';
  root.userData.promptHeight=2.65;
  root.userData.lift=()=>lift(b);
  if(b.remote){
   root.name='Remote bomb';b.light.visible=false;
   mat.color.setHex(0x71bfff);mat.emissive.setHex(0x061745)
  }
  b.light.position.y=diameter;
  live.push(b);r.bombs--;saveGame();hud();playFx('bombSet');
  return b
 }
 function remove(b){
  live.splice(live.indexOf(b),1);
  if(near===b.root)near=null;
  if(!b.enemy){b.mat.dispose();b.root.removeFromParent();b.shade.removeFromParent()}
  if(carried===b){
   carried=null;
   if(/carry|throw/.test(hero.animation.name))release(hero)
  }
 }
 function explode(b){
  const {x,y,z}=b.root.position;
  remove(b);
  if(b.enemy)b.explode();
  else detonate(x,y,z)
 }
 // Bob-ombs and the Bomb Bag share one impact, radius and chain reaction.
 function detonate(x,y,z){
  playFx('bombBoom');
  const m=impactModels??=buildImpactModels(),root=group(active,x,y+.31,z),parts=[];
  // Use LA's impact rays with a hot core and a rising ring of dust.
  for(let i=0;i<14;i++){
   const a=i*pi/7,ray=m.flashes[i%2].clone(),smoke=new T.Sprite(m.puffs[0]);
   const dir=new V(sin(a),.12+.32*(i%3),cos(a)).normalize();
   ray.quaternion.setFromUnitVectors(new V(0,1,0),dir);
   root.add(ray,smoke);
   const step=t=>{
    const u=Math.min(1,t/.27),v=Math.min(1,t/.68);
    ray.position.copy(dir).multiplyScalar(reach*Math.sqrt(u));
    const s=sin(pi*Math.sqrt(u));
    ray.scale.set(.22*s,(1+.39*(i%2))*s,.22*s);
    smoke.position.copy(dir).multiplyScalar(.18+reach*.78*Math.sqrt(v));
    smoke.position.y+=v*v*(.59+.2*(i%4));
    smoke.scale.setScalar((.86+.25*(i%3))*sin(pi*Math.sqrt(v)))
   };
   parts.push({step});step(.01)
  }
  effectBursts.push({kind:'bomb',root,age:0,duration:.68,parts});
  for(const other of live)if(root.position.distanceTo(other.root.position)<reach)other.fuse=Math.min(.09,other.fuse);
  clearGround(x,z,reach,true);roadBlast(x,z,reach);
  return reach
 }
 function forward(b,length){
  // Keep the hand socket from pushing a close throw through the first
  // wall. Both a placed bomb and its shade follow the live floor.
  const p=hero.position,d=b.root.position;
  b.dx=sin(hero.rotation.y);b.dz=cos(hero.rotation.y);
  d.x=p.x;d.z=p.z;
  for(let step=.05;step<=length;step+=.05){
   const x=p.x+step*b.dx,z=p.z+step*b.dz;
   if(!ascent.flight(x,z)&&(!valid(x,z)||groundHeight(x,z)>p.y+.56))break;
   d.x=x;d.z=z
  }
 }
 function place(b){
  if(carried===b){carried=null;if(/carry|throw/.test(hero.animation.name))release(hero)}
  const p=b.root.position;
  forward(b,.86);
  p.y=groundHeight(p.x,p.z)+.035;b.phase='rest';b.shade.visible=true;
  rockShadow(b.shade,p,p.y)
 }
 // itemBomb.c permits one Remote Bomb. Its next item press is the
 // trigger, including with an empty bag. Enemy bombs keep their timers.
 function remote(){
  if(carried)return false;
  const b=live.find(o=>o.remote);
  if(b)explode(b);
  else{const next=create();if(next)place(next)}
  return true
 }
 function bombBlocked(){
  return busy()||slash||sword||!dungeon.road?.bag||!carried&&darkEnemies.cursed()
 }
 function clearReach(q){
  const p=hero.position;
  for(const t of [.25,.5,.75]){
   if(!valid(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t))return false
  }
  return true
 }
 // Up to three lit bombs can be on the ground. Both pickup controls
 // choose the closest one on this floor without reaching through a wall.
 function looseBomb(){
  let best,range=1.23;
  for(const b of live){
   if(b.phase!=='rest')continue;
   const p=b.root.position,d=distance(p);
   if(d>=range||abs(p.y-hero.position.y)>=.56||!b.enemy&&!clearReach(p))continue;
   best=b;range=d
  }
  return best
 }
 function liftTarget(){
  if(!live.length||carried||bombBlocked()||sky.busy()||palaceMotion.fieldJump())return;
  const b=looseBomb();
  if(b&&!b.enemy)return b.root
 }
 function bombPrompt(){
  if(carried||!live.length&&!flames.here()||bombBlocked()||movingTool||sky.busy()||palaceMotion.fieldJump())return;
  // A Remote Bomb still responds from anywhere. Show its cue only
  // nearby, with enough room to step outside the blast radius.
  if(dungeon.road.remoteBombs){
   const target=live.find(o=>o.remote)?.root;
   if(target&&distance(target.position)<4&&abs(target.position.y-hero.position.y)<.56)
    return {key:'b',label:'Detonate',target};
   return
  }
  if(near?.kind==='playerBomb')return;
  const target=looseBomb()?.root||(flames.here()&&flameEnemies.bombTarget()?.actor);
  if(target)return {key:'b',label:'Lift bomb',target}
 }
 function drop(){
  if(bombBlocked())return;
  if(dungeon.road.remoteBombs&&remote())return;
  const b=carried||create();
  if(b)place(b)
 }
 function toss(b){
  b.phase='throw';
  cueToolThrow(0,.025)
 }
 function bomb(){
  if(bombBlocked())return;
  if(dungeon.road.remoteBombs&&remote())return;
  if(carried){
   if(carried.phase==='hold')toss(carried);
   else if(carried.phase==='lift')carried.queued=true;
   return
  }
  // A bomb on the ground can be picked back up without resetting its fuse.
  let b=looseBomb();
  if(!b&&flames.here()){
   b=flameEnemies.pickupBomb();
   if(b)live.push(b)
  }
  if(!b){
   b=create();
   if(!b)return;
   place(b)
  }
  lift(b)
 }
 function lift(b){
  if(distance(b.root.position)>.12)face(hero,b.root);
  b.start=b.root.position.clone();b.phase='lift';b.queued=false;
  carried=b;holding=false;blocking=0;hero.animation.guarding=false;
  cue(hero,'carry','idle_carry',.32,.035);sound('lift')
 }
 function carry(b){
  const p=b.root.position,a=hero.animation;
  if(hurt||!['carry','idle_carry','throw'].includes(a.name)){place(b);return}
  if(b.phase==='lift'&&a.name==='idle_carry'){
   b.phase='hold';
   if(b.queued)toss(b)
  }
  const blend=b.phase==='lift'?T.MathUtils.smoothstep(a.frame,15,23):1;
  original.getObjectByName('itemA_L').getWorldPosition(p);
  if(cap){p.x+=sin(hero.rotation.y)*.34;p.z+=cos(hero.rotation.y)*.34}
  p.lerp(b.start,1-blend);
  if(b.phase==='throw'&&a.frame>=3){
   carried=null;b.phase='flight';forward(b,.85);
   b.speed=6.9;b.vy=2.9;b.bounces=0;sound('throwStone')
  }
 }
 function fly(b,dt){
  const p=b.root.position;
  while(dt>0){
   const step=Math.min(dt,1/120);dt-=step;
   const x=p.x+b.speed*b.dx*step,z=p.z+b.speed*b.dz*step;
   if(!ascent.flight(x,z)&&!(room==='h112_21'&&palacePuzzles.crystalLane(x,z))&&
      (!valid(x,z)||groundHeight(x,z)>p.y+.15))b.speed=0;
   else{p.x=x;p.z=z}
   p.y+=step*(b.vy-11*step);b.vy-=22*step;
   const floor=groundHeight(p.x,p.z)+.035;
   if(p.y<=floor&&b.vy<0){
    p.y=floor;
    if(b.bounces++||b.vy>-2){b.phase='rest';break}
    b.vy=-b.vy*.24;b.speed*=.23;playFx('bombBounce')
   }
  }
 }
 function updateBomb(b,dt){
  if(b===carried)carry(b);
  if(b.phase==='flight')fly(b,dt);
  const p=b.root.position;
  rockShadow(b.shade,p,groundHeight(p.x,p.z));
  if(b.remote&&b.fuse===life)return;
  b.fuse-=dt;
  if(b.fuse<1e-8){explode(b);return}
  if(b.enemy){b.pulse(dt);return}
  const urgent=b.fuse<warning;
  if(urgent&&b.fuse+dt>=warning)playFx('bombFuse');
  const pulse=urgent&&Math.floor(b.fuse*(b.fuse<.5?19:10))%2;
  b.mat.emissive.setHex(pulse?0xff3205:0);
  b.root.scale.setScalar(pulse?1.12:1);
  b.light.rotation.z+=dt*14;b.light.scale.setScalar(.48+.19*sin(b.fuse*37))
 }

 // A normal slash still has its original hit frame. Hold for the 0x50
 // frames in itemSword.c AFTER that slash to unlock the circular hit.
 const chargeTime=()=>dojoRooms.learned(8)?40/60:80/60,spinReach=2.05;
 function charge(){
  const r=dungeon.road;
  if(!(r?.spin||r?.training)||sword||!blade||busy(true)||carried)return;
  sword={phase:'slash',age:0}
 }
 function startCharge(demo=false){
  sword={phase:'charge',age:0,demo,tip:original.getObjectByName('itemA_L_top'),light:spark(active)};
  sword.light.scale.setScalar(0);
  cue(hero,'slash_hold_st','slash_hold_lp',.38,.05)
 }
 // playerUtils.c, sub_08078008 and sub_08078070. The spin attack
 // becomes available earlier than the two-element split.
 function splitCharge(){
  if(sword?.phase!=='charge')return 0;
  return Math.min(800,Math.max(0,Math.floor(sword.age*60+.0001)-21)*(dojoRooms.learned(9)?12:6))
 }
 function charging(dt){
  const s=sword;
  s.age+=dt;
  if(dungeon.sanctuary?.infused&&splitCharge()===800&&!s.split){s.split=true;playFx('bladeReady')}
  if(s.age+1e-8>=chargeTime()&&!s.ready){s.ready=true;playFx('bladeReady')}
  const a=hero.animation;
  if(a.name!=='slash_hold_st'){
   const walking=keys.w||keys.a||keys.s||keys.d||keys.arrowleft||keys.arrowright||keys.arrowup||keys.arrowdown||dest;
   const next=walking?'slash_hold_f':'slash_hold_lp';
   if(a.name!==next)cue(hero,next)
  }
  s.tip.getWorldPosition(s.light.position);
  s.light.rotation.z+=dt*(s.ready?11:6);
  s.light.scale.setScalar(s.ready?1.5+.34*sin(s.age*26):.22+.56*s.age/chargeTime())
 }
 function startSpin(){
  const s=sword;
  if(s.split)sanctuary.cancelPreviews();
  dest=null;s.phase='spin';s.age=0;s.hit=false;
  cue(hero,'slash_hold_ed',null,0,.02);playFx('bladeSpin')
 }
 function swordUp(){
  if(!sword||sword.demo||sword.phase==='spin')return;
  if(sword.ready&&!busy(true))startSpin();else stopSword()
 }
 function repeatSpin(){
  if(sword?.phase==='spin'&&!sword.demo&&!busy(true)&&dojoRooms.learned(7))sword.again=true
 }
 function stopSword(){
  if(!sword)return;
  if(sword.split)sanctuary.cancelPreviews();
  sword.light?.removeFromParent();sword=null;
  if(hero.animation.name.startsWith('slash_hold'))release(hero)
 }
 function spin(dt,demonstration=false){
  const s=sword,p=hero.position;
  s.age+=dt;
  // Playerlink's release motion passes behind Link at frame 7 and
  // completes one turn at 14. Drive the trail from its actual blade tip.
  s.tip.getWorldPosition(s.light.position);
  s.light.scale.setScalar(Math.max(0,1.35-3*s.age));
  if(s.age<.33){
   // Fill gaps between sampled poses on slower screens.
   const from=s.last??=s.light.position.clone(),to=s.light.position;
   const samples=Math.max(1,Math.ceil(from.distanceTo(to)/.24));
   for(let i=1;i<=samples;i++){
    const puff=new T.Sprite(impactModels.puffs[2]);
    puff.position.lerpVectors(from,to,i/samples);puff.scale.setScalar(.46);
    active.add(puff);
    effectBursts.push({kind:'spin',root:puff,age:0,duration:.18,
     parts:[{step:t=>puff.scale.setScalar(.46*(1-t/.18))}]})
   }
   from.copy(to)
  }
  if(!demonstration&&!s.hit&&s.age>=7/60){
   s.hit=true;
   cutSignposts(spinReach,true);
   clearGround(p.x,p.z,spinReach,false);
   roadStrike(p.x,p.z,spinReach,true)
  }
  // An additional sword press queues one further revolution. Match the
  // ten and fifteen turn limits from itemSword.c, including the first.
  if(!demonstration&&s.again&&s.age>=14/60&&(s.turns||1)<(dojoRooms.learned(10)?15:10)){
   s.turns=(s.turns||1)+1;s.again=false;s.hit=false;s.age=0;
   cue(hero,'slash_hold_ed',null,0,.02);playFx('bladeSpin');
   dojoRooms.performed(7)
  }else if(s.age>=.48)stopSword()
 }
 function* demo(){
  cancel();cue(hero,'slash',null,.32,.035);sound(4);yield wait(20);
  startCharge(true);
  yield {duration:chargeTime()+.13,step:(_,dt)=>charging(dt)};
  startSpin();yield {duration:.48,step:(_,dt)=>spin(dt,true)};
  stopSword()
 }
 function cancel(){
  if(!sword?.demo)stopSword();
  if(carried)place(carried)
 }
 function reset(){
  swordSkills.reset();
  stopSword();
  while(live.length)remove(live.at(-1))
 }
 function update(dt){
  if(sequence)return;
  if(sword){
   if(busy(true)||keys.g)stopSword();
   else if(sword.phase==='slash'){if(!slash)startCharge()}
   else if(sword.phase==='charge')charging(dt);
   else spin(dt)
  }
  for(let i=live.length-1;i>=0&&!sequence;i--)updateBomb(live[i],dt)
 }
 return {bomb,bombPrompt,liftTarget,drop,charge,repeatSpin,release:swordUp,demo,cancel,reset,update,detonate,spark,fuseSound:()=>playFx('bombFuse'),
  get great(){return sword?.turns||0},
  get holding(){return !!carried},get charging(){return !!sword&&sword.phase!=='spin'},
  get ready(){return sword?.phase==='charge'&&!!sword.ready},get spinning(){return sword?.phase==='spin'},
  get splitCharge(){return splitCharge()},get splitReady(){return !!sword?.split},
  get count(){return live.length}}
})();
