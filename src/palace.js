'use strict';
// Palace of Winds. The two planes share a metatile coordinate, but a
// platform on the upper plane must not close off the passage underneath.
const palace=(()=>{
 const R=palaceROM,here=(id=room)=>Object.hasOwn(R.rooms,id),state=()=>dungeon.palace??={};
 const flag=k=>k!==65535&&!!(k&0x8000?state().local?.[k&255]:state().flags?.[k]);
 function set(k,value=true){
  if(k===65535)return;
  const s=state();if(k&0x8000)(s.local??={})[k&255]=!!value;else(s.flags??={})[k]=!!value
 }
 const save=()=>journeyGoal();
 function milestone(n){
  if(n===166||n===167)dungeon.town.globalProgress=Math.max(dungeon.town.globalProgress||0,8);
  dropletsQuest.milestone(n)
 }
 const index=(x,z)=>Math.floor(x)+W*Math.floor(z);
 const X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const P=palacePuzzles,M=palaceMotion,F=palaceEnemies,G=gyorg,A=palaceArt;
 let n,top,upper,mask,arena,actors=[],modules=[],anchor,landing;
 function reset(){
  for(const a of modules)a.reset?.();
  palaceItems.reset();modules=[];actors=[];anchor=landing=null
 }
 function prepare(id,codes,types,blocked){
  n=R.rooms[id].no;top=types;upper=codes;mask=blocked;
  arena=id==='h113_0';
  const s=state();s.keys??=0;s.visited??={};s.visited[id]=true;s.flags??={};
  if(id!==s.room){s.local={};s.room=id;s.anchor=null}
  s.local??={};
  if(arena)sky.layerTo(2);
  actors=arena?[G,M]:n===0?[G,M,F,P]:[M,F,P];
  modules=arena?[A,M,G]:n===0?[A,P,M,F,G]:[A,P,M,F];
  for(const a of modules)a.prepare?.(id,codes,types,blocked)
 }
 function layer(x=hero.position.x,z=hero.position.z){
  if(arena)return 2;
  const l=M.layer?.(x,z)??P.layer?.(x,z);if(l)return l;
  const i=index(x,z),a=top[i],b=landTypes[i];
  if(!a||a===784||b>=135&&b<=138)return 1;
  if(!b||b===784)return 2;
  if(a>=161&&a<=170||a===112)return 1;
  return sky.state().layer===2?2:1
 }
 function type(x,z,l=layer(x,z)){return(l===2?top:landTypes)[index(x,z)]}
 function code(x,z,l=layer(x,z)){return(l===2?upper:groundCodes)[index(x,z)]}
 function stair(x,z){
  const i=index(x,z),t=landTypes[i];if(t<135||t>138)return;
  const vertical=t<=136,axis=vertical?z:x;
  const a=(axis%1+(landTypes[i-(vertical?W:1)]===t?1:0))/2;
  return shrineStep*((t&1)?1-a:a)
 }
 function ground(x,z){
  if(x<0||x>=W||z<0||z>=H)return 0;
  if(!arena&&n===0&&x>=26&&x<33&&z>=10&&z<17){
   if(z<14)return 2*shrineStep;
   return shrineStep+(stair(x,z)??0)
  }
  return (arena?G.ground?.(x,z):P.ground?.(x,z))??M.ground?.(x,z)??stair(x,z)??(layer(x,z)===2&&!arena?shrineStep:0)
 }
 function crosses(x,z,u,v){
  for(const a of actors){const c=a.crosses?.(x,z,u,v);if(c!==undefined)return c}
  return layer(x,z)!==layer(u,v)&&stair(x,z)===undefined&&stair(u,v)===undefined
 }
 function floor(x,z,l=layer(x,z)){
  if(x<0||z<0||x>=W||z>=H)return false;
  const t=type(x,z,l),c=code(x,z,l);
  if(!t||t===784)return false;
  // palaceArchway.c installs SPECIAL_TILE_105 on the recessed ladders.
  if(n===47&&abs(x*16-120)<8&&z*16>=20&&z*16<=40||
     n===50&&abs(x*16-360)<8&&z*16>=280&&z*16<=308)return true;
  if(t===145||t===146)return R.exits[room].some(e=>e.rx&&index(e.x/16,e.y/16)===index(x,z));
  if(t===105||t===119||t===789||t>=979&&t<=981||[33,35,39,41,43,103].includes(c))return true;
  if(c===24||c===38)return false;
  return !mask(c,Math.floor(x*16),Math.floor(z*16),tiny)
 }
 function open(x,z){
  if(x<0||x>=W||z<0||z>=H||palaceItems.blocked(x,z))return false;
  for(const a of actors){const b=a.open?.(x,z);if(b!==undefined)return b}
  return floor(x,z)
 }
 function supported(x,z){return !!M.supported?.(x,z)}
 function pit(x,z){return !arena&&!supported(x,z)&&(P.cracked?.(x,z)||(M.pit?.(x,z)??(code(x,z)===33)))}
 function hole(x,y){
  const u=x>>4,v=y>>4;
  const a=R.holes[room]||[];
  return a.find(h=>u>=h.x&&v>=h.y&&u<h.x+h.w&&v<h.y+h.h)??a.find(h=>!h.w&&!h.h)
 }
 function contact(x,y){
  for(const a of actors){const e=a.contact?.(x,y);if(e!==undefined)return e}
  if(!arena&&n===49&&hole(x,y)&&code(x/16,y/16)===33)return skyCloud.contact(x,y)
 }
 function exit(e,x,y){
  for(const a of actors){const v=a.exit?.(e,x,y);if(v!==undefined)return v}
 }
 function nav(x,z){
  for(const a of actors)if(a.nav?.(x,z)===false)return false;
  return !pit(x,z)&&!sky.contact(16*x,16*z)
 }
 function pass(e){
  if(e.to==='h49_0'&&e.drop)return skyCloud.pass(e);
  for(const a of actors){const gen=a.pass?.(e);if(gen)return gen}
 }
 const busy=()=>actors.some(a=>a.busy?.());
 const splitRoom=()=>arena||!!P.splitRoom?.();
 function panel(x,z){return (arena?G.panel?.(x,z):P.panel?.(x,z))??type(x,z)===789}
 function* fall(h){
  const p=hero.position,scale=hero.scale.x,x=Math.floor(X()),y=Math.floor(Y()),base=p.y;
  stopRoll();dest=null;sanctuary.dispel();roadItems.cancel();cancelGust();
  cue(hero,'fall_batabata');sound('portalFall');
  yield {duration:.39,step(t){p.y=base-2*t*t;hero.scale.setScalar(scale*(1-.86*t))}};
  hero.scale.setScalar(scale);release(hero);
  if(h){
   tiny=false;
   yield* sky.go(h.to,h.dx+(h.mode?x:0),h.dy+(h.mode?y:0),h.layer,4);
   const end=p.y;cue(hero,'fall_batabata');
   yield {duration:.43,step(t){p.y=end+3*(1-t*t)}};
   cue(hero,'land');return
  }
  anchor=dryAnchor();
  sky.layerTo(anchor[2]);placeAt(hero,anchor[0],anchor[1]);cue(hero,'land');payFallDamage();
  if(!hp){
   enemyLife.revive();hp=maxHearts();
   const [x,y,plane=anchor[2]]=roadStart;
   yield* sky.go(room,x,y,plane)
  }
  else save()
 }
 function remember(){
  if(anchor&&[8,54,55].includes(type(hero.position.x,hero.position.z)))return;
  anchor=state().anchor=[X(),Y(),layer()]
 }
 // A save made on a rail can outlive that platform's position. Recover
 // only a stale landing, and leave the mapped floor-to-floor falls intact.
 function dryAnchor(){
  const safe=(x,y)=>open(x/16,y/16)&&!pit(x/16,y/16)&&!supported(x/16,y/16)&&
   ![8,54,55,113,788].includes(type(x/16,y/16))&&!sky.contact(x,y);
  if(anchor){
   const current=sky.state().layer;
   sky.layerTo(anchor[2]);
   const usable=safe(anchor[0],anchor[1]);
   sky.layerTo(current);
   if(usable)return anchor
  }
  let best,score=Infinity;
  for(let y=8;y<H*16;y+=16)for(let x=8;x<W*16;x+=16){
   const d=hypot(X()-x,Y()-y);
   if(d<score&&safe(x,y)){best=[x,y,layer(x/16,y/16)];score=d}
  }
  return best||anchor
 }
 function repairSeamLanding(p){
  // Older deaths restored the entrance coordinates on the plane of
  // the last hit. Repair only a ten-pixel scroll arrival inside a wall
  // or over an unmapped pit. Keep valid lower paths and mapped drops.
  const {x,z}=p,plane=sky.state().layer,other=3-plane;
  const edge={WEST:x,EAST:W-x,NORTH:z,SOUTH:H-z};
  if(!R.seams[room]?.some(e=>edge[e.side]===10/16))return;
  if(floor(x,z,plane)&&(!pit(x,z)||hole(X(),Y())))return;
  if(code(x,z,other)!==0||!floor(x,z,other))return;
  sky.layerTo(other);
  if(layer()!==other||!open(x,z)||pit(x,z)){sky.layerTo(plane);return}
  p.y=ground(x,z)+.04
 }
 function populate(){
  for(const a of modules)a.populate?.();
  if(!arena){
   palaceItems.populate();
   flames.outdoorPacci.install({
    open:i=>!tiny&&landTypes[i]===113&&layer(i%W+.5,Math.floor(i/W)+.5)===1,
    target:(x,z,[dx,dz],high)=>{
     const u=x+dx*(high?3:1),v=z+dz*(high?3:1);
     // Room 34's west return is a Pacci launch over the fan wall.
     // As in the Cave of Flames, require the matching upper lip and
     // an empty upper collision byte at the landing beyond it.
     if(high&&layer(u,v)===2){
      const lip=dx===1?938:dx===-1?939:dz===1?936:937;
      if(code(x+dx,z+dz,1)&&type(x+2*dx,z+2*dz,2)===lip&&
         code(u,v,2)===0&&open(u,v)&&!pit(u,v))return [u,v];
      return
     }
     if(open(u,v)&&!pit(u,v)&&type(u,v)!==113&&layer(u,v)===1)return [u,v]
    }
   })
  }
  const p=hero.position,s=state(),recover=!arena&&F.recover?.(X(),Y());
  if(recover)placeAt(hero,...recover);
  else if(!arena)repairSeamLanding(p);
  if(!arena&&n===49&&X()===616&&Y()===88)landing=true;
  const last=s.anchor;anchor=last;
  if(!arena&&n===31){
   const o=palaceItems.potAt(p.x,p.z);
   if(o&&onHeroLevel(o.position.y))breakJar(o,p.x,o.position.y,p.z)
  }
  if(!arena&&!landing&&!busy()&&pit(p.x,p.z)&&!hole(X(),Y())){
   const dry=dryAnchor();
   if(dry){sky.layerTo(dry[2]);placeAt(hero,dry[0],dry[1])}
  }
  if(!arena&&!landing&&!pit(p.x,p.z)&&(!anchor||!supported(p.x,p.z)))remember();
  else if(!anchor)anchor=[X(),Y(),layer()];
  // The dry fall anchor follows Link. Death returns to this entry,
  // including its original plane, even after turning a grate.
  if(!arena&&!F.fighting?.())roadStart=anchor.slice();
  if(!arena)progress()
 }
 function* hint(e){set(e.flag);yield wait(30);yield* sky.say(E,e.msg);save()}
 function update(dt){
  if(landing){
   landing=false;
   if(X()===616&&Y()===88){begin(skyCloud.hop(616,88,6));return true}
  }
  if(!arena&&!busy()&&flames.outdoorPacci.update(dt))return true;
  for(const a of actors)if(a.update?.(dt)||sequence)return true;
  if(arena||busy())return true;
  const {x,z}=hero.position;
  if(palaceItems.update(dt)||sequence)return true;
  if(type(x,z)===788&&!supported(x,z)&&!hurt){roadHurt();if(sequence)return true}
  if(pit(x,z)&&!(n===49&&hole(X(),Y()))){begin(fall(hole(X(),Y())));return true}
  if(!pit(x,z)&&!rolling&&!supported(x,z)&&!sky.contact(X(),Y()))remember();
  if(!rolling&&!heldStone&&!roadItems.holding){
   for(const e of R.entities[room])if(e.kind==='ezlo_hint'&&!e.type&&!flag(e.flag)&&(!e.flag2||flag(e.flag2))&&abs(X()-e.x)<e.rx&&abs(Y()-e.y)<e.ry){
    if(n===49&&sky.state().cloud?.flags?.[e.flag]){set(e.flag);continue}
    begin(hint(e));return true
   }
  }
 }
 function animate(dt){for(const a of modules)a.animate?.(dt)}
 function strike(x,z,radius,kind){
  for(const a of actors)a.strike?.(x,z,radius,kind);
  palaceItems.strike(x,z,radius,kind)
 }
 function dash(contact){for(const a of actors)a.dash?.(contact)}
 function arrow(x,z){return actors.some(a=>a.arrow?.(x,z))}
 function flame(x,z,r){for(const a of actors)a.flame?.(x,z,r)}
 function tap(p){return actors.some(a=>a.tap?.(p))}
 function prompt(){for(const a of actors){const p=a.prompt?.();if(p)return p}}
 function progress(){
  // The railing in 32 separates the arrow switch from the map route.
  // Return with its key via 23 to the west door in 26. The map in 28
  // is reached after descending from the Darknut, well past this point.
  if((n===23||n===26)&&flag(0x59))milestone(158);
  const target=({44:152,33:154,34:155,22:156,32:157,20:159,8:160,10:162,12:163,3:164})[n];
  if(target)milestone(target)
 }
 function objective(){
  for(const a of actors){const v=a.objective?.();if(v)return v}
  if(state().wind)return 'Wind Element recovered';
  if(n===49&&!state().cape)return 'Cross the bridges to the west';
  if(n===44)return state().cape?'Jump onto the clouds with Roc’s Cape':'Open the large chest';
  if(n===10)return 'Drop through the floor to the room below';
  if(n===0)return 'Climb the stairs and ride the whirlwind';
  return R.rooms[room].label
 }
 return {here,state,flag,set,save,milestone,layer,type,code,floor,ground,crosses,open,reset,prepare,populate,
  contact,exit,nav,pass,splitRoom,panel,busy,tap,prompt,update,animate,strike,arrow,dash,flame,objective,
  hurt:()=>roadHurt(),potAt:(x,z)=>palaceItems.potAt(x,z),pit,hole}
})();
