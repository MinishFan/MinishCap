'use strict';
// Dark Hyrule Castle, its outside towers, bridge and the Vaati maps.
// Room flags only live for a single visit. Dungeon flags are independent
// of their counterparts in the Palace and the Elemental Sanctuary.
const darkItems=createSkyTreasures(darkROM,()=>darkCastle);
const darkCastle=(()=>{
 const R=darkROM,M=palaceMotion,F=darkEnemies,P=darkPuzzles,B=vaatiBoss,A=darkArt,S=darkStory,Epilogue=darkEnding;
 const here=(id=room)=>Object.hasOwn(R.rooms,id),state=()=>dungeon.dark??={};
 const flag=k=>k!==65535&&!!(k&0x8000?state().local?.[k&255]:state().flags?.[k]);
 function set(k,value=true){
  if(k===65535)return;
  const s=state();if(k&0x8000)(s.local??={})[k&255]=!!value;else(s.flags??={})[k]=!!value
 }
 const save=()=>journeyGoal(),milestone=n=>dropletsQuest.milestone(n);
 const index=(x,z)=>Math.floor(x)+W*Math.floor(z);
 const X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const airborne=()=>M.airborne(),shielding=()=>shield&&(holding||keys.g||blocking>0);
 let upper,top,mask,modules=[],actors=[],anchor,arena,film;
 function reset(){
  for(const a of modules)a.reset?.();
  darkItems.reset();actors=[];modules=[];anchor=null
 }
 function prepare(id,codes,types,blocked){
  upper=codes;top=types;mask=blocked;
  const s=state(),r=R.rooms[id];s.keys??=0;s.visited??={};s.visited[id]=true;s.flags??={};
  if(id!==s.room){s.local={};s.room=id;s.anchor=null}
  s.local??={};
  if(r.area===136)set(r.no+1);
  if(R.charts[id])s.lastChart=id;
  F.prepareRematch(id);
  film=stage>=186&&!s.ended;
  arena=!film&&B.here(id);
  const scene=s.escape||film;
  actors=film?[Epilogue]:arena?[B,M,Epilogue]:scene?[Epilogue,M,F,P]:[S,M,F,P,Epilogue];
  modules=film?[A,Epilogue]:arena?[A,M,B,Epilogue]:[A,P,M,F,S,Epilogue];
  for(const a of modules)a.prepare?.(id,codes,types,blocked)
 }
 function layer(x=hero.position.x,z=hero.position.z){
  for(const a of actors){const l=a.layer?.(x,z);if(l)return l}
  const i=index(x,z),a=top[i],b=landTypes[i];
  if(!a||a===784||b>=135&&b<=138)return 1;
  if(!b||b===784)return 2;
  if(a>=161&&a<=170||a===112)return 1;
  return sky.state().layer===2?2:1
 }
 function type(x,z,l=layer(x,z)){return(l===2?top:landTypes)[index(x,z)]}
 function code(x,z,l=layer(x,z)){return(l===2?upper:groundCodes)[index(x,z)]}
 function stairs(x,z){
  const i=index(x,z),t=landTypes[i];if(t<135||t>138)return;
  const vertical=t<=136,axis=vertical?z:x;
  const f=(axis%1+(landTypes[i-(vertical?W:1)]===t?1:0))/2;
  return shrineStep*((t&1)?1-f:f)
 }
 function ground(x,z){
  if(x<0||x>=W||z<0||z>=H)return 0;
  for(const a of actors){const h=a.ground?.(x,z);if(h!==undefined)return h}
  return stairs(x,z)??(layer(x,z)===2?shrineStep:0)
 }
 function crosses(x,z,u,v){
  for(const a of actors){const c=a.crosses?.(x,z,u,v);if(c!==undefined)return c}
  return layer(x,z)!==layer(u,v)&&stairs(x,z)===undefined&&stairs(u,v)===undefined
 }
 function floor(x,z,l=layer(x,z)){
  if(x<0||z<0||x>=W||z>=H)return false;
  const t=type(x,z,l),c=code(x,z,l);
  if(!t||t===784)return false;
  if(t>=143&&t<=146||t===153||t===154||room==='h137_1'&&t===916)return R.exits[room].some(e=>e.rx&&index(e.x/16,e.y/16)===index(x,z));
  if(t===105||t===119||t===789||t>=979&&t<=981||[33,35,39,41,43,103].includes(c))return true;
  if(c===24||c===38)return false;
  return !mask(c,Math.floor(x*16),Math.floor(z*16),tiny)
 }
 function open(x,z){
  if(x<0||x>=W||z<0||z>=H||darkItems.blocked(x,z))return false;
  for(const a of actors){const b=a.open?.(x,z);if(b!==undefined)return b}
  return floor(x,z)
 }
 function pit(x,z){
  if(film||M.supported(x,z))return false;
  if(arena&&B.pit)return B.pit(x,z);
  return !arena&&P.cracked?.(x,z)||M.pit(x,z)
 }
 function hole(x,y){
  const u=x>>4,v=y>>4,a=R.holes[room]||[];
  return a.find(h=>u>=h.x&&v>=h.y&&u<h.x+h.w&&v<h.y+h.h)??a.find(h=>!h.w&&!h.h)
 }
 function contact(x,y){for(const a of actors){const e=a.contact?.(x,y);if(e!==undefined)return e}}
 function exit(e,x,y){
  for(const a of actors){const v=a.exit?.(e,x,y);if(v!==undefined)return v}
 }
 function nav(x,z){
  for(const a of actors)if(a.nav?.(x,z)===false)return false;
  return !pit(x,z)&&!sky.contact(16*x,16*z)
 }
 function pass(e){for(const a of actors){const gen=a.pass?.(e);if(gen)return gen}}
 const busy=()=>actors.some(a=>a.busy?.()||a.shocked?.());
 const splitRoom=()=>actors.some(a=>a.splitRoom?.())||!arena&&!film&&landTypes.includes(789);
 function panel(x,z){return (arena?B.panel?.(x,z):P.panel?.(x,z))??type(x,z)===789}
 function* fall(h){
  const p=hero.position,scale=hero.scale.x,x=Math.floor(X()),y=Math.floor(Y()),base=p.y;
  stopRoll();dest=null;sanctuary.dispel();roadItems.cancel();cancelGust();
  cue(hero,'fall_batabata');sound('portalFall');
  yield {duration:.39,step(t){p.y=base-2*t*t;hero.scale.setScalar(scale*(1-.86*t))}};
  hero.scale.setScalar(scale);release(hero);
  if(h){
   yield* sky.go(h.to,h.dx+(h.mode?x:0),h.dy+(h.mode?y:0),h.layer,4);
   const end=p.y;cue(hero,'fall_batabata');
   yield {duration:.43,step(t){p.y=end+3*(1-t*t)}};
   release(hero);return
  }
  recover();cue(hero,'land');payFallDamage();
  if(!hp){
   enemyLife.revive();hp=maxHearts();
   // An encounter may have sealed the original door since entry.
   const retry=!arena&&F.recover?.(...roadStart);
   yield* sky.go(room,...(retry||roadStart),layer())
  }else save()
 }
 function remember(){
  if(anchor&&[8,54,55,788].includes(type(hero.position.x,hero.position.z)))return;
  anchor=state().anchor=[X(),Y(),layer(),tiny]
 }
 function recover(){
  const safe=(x,y)=>open(x/16,y/16)&&!pit(x/16,y/16)&&!M.supported(x/16,y/16)&&
   ![8,54,55,113,788].includes(type(x/16,y/16))&&!sky.contact(x,y);
  const l=sky.state().layer;
  if(anchor&&tiny===anchor[3]){
   sky.layerTo(anchor[2]);
   if(safe(...anchor)){placeAt(hero,anchor[0],anchor[1]);return}
   sky.layerTo(l)
  }
  let best,score=Infinity;
  for(let y=8;y<H*16;y+=16)for(let x=8;x<W*16;x+=16){
   const d=hypot(X()-x,Y()-y);
   if(d<score&&safe(x,y)){best=[x,y];score=d}
  }
  if(best){placeAt(hero,...best);remember()}
 }
 function populate(){
  if(!film&&!arena&&!state().escape){
   const n=R.rooms[room].no;
   const stageId=room==='h137_1'?171:room.startsWith('h137_')?175:room.startsWith('h136_')?
    ({28:171,57:172,31:174,23:176,1:177,2:177,3:177,4:177})[n]:0;
   if(stageId)milestone(stageId)
  }
  for(const a of modules)a.populate?.();
  if(film)return;
  if(!arena||room==='h136_6')darkItems.populate();
  if(room.startsWith('h138_')){hero.scale.setScalar(1);feet.scale.set(1.84,1.4168,1)}
  flames.outdoorPacci.install({open:i=>false});
  const p=hero.position,repair=!arena&&F.recover?.(X(),Y());
  if(repair)placeAt(hero,...repair);
  anchor=state().anchor;
  if(!arena&&!busy()&&pit(p.x,p.z)&&!hole(X(),Y()))recover();
  if(!pit(p.x,p.z)&&(!anchor||!M.supported(p.x,p.z)))remember();
  if(!anchor)anchor=[X(),Y(),layer(),tiny];
  if(!arena&&!F.fighting?.())roadStart=anchor.slice(0,2)
 }
 function* hint(e){set(e.flag);yield wait(30);yield* sky.say(E,e.msg);save()}
 function* reveal(e){
  aim={position:new V(e.x/16,ground(e.x/16,e.y/16),e.y/16)};
  yield wait(e.wait);set(e.flag);sound(3);yield wait(e.hold);aim=null;save()
 }
 function update(dt){
  if(!film&&!busy()&&flames.outdoorPacci.update(dt))return true;
  for(const a of actors)if(a.update?.(dt)||sequence)return true;
  if(film||busy())return true;
  if(!arena&&(darkItems.update(dt)||sequence))return true;
  const {x,z}=hero.position;
  if(type(x,z)===788&&!M.supported(x,z)&&!hurt){roadHurt();if(sequence)return true}
  if(pit(x,z)){begin(fall(hole(X(),Y())));return true}
  if(!rolling&&!M.supported(x,z)&&!sky.contact(X(),Y()))remember();
  if(arena||state().escape||rolling||heldStone||roadItems.holding)return;
  if(['h136_23','h136_38','h136_52','h136_57'].includes(room)){
   const pan=R.pans[room].find(e=>flag(e.trigger)&&!flag(e.flag));
   if(pan){begin(reveal(pan));return true}
  }
  for(const e of R.entities[room])if(e.kind==='ezlo_hint'&&!e.type&&!flag(e.flag)&&(!e.flag2||flag(e.flag2))&&abs(X()-e.x)<e.rx&&abs(Y()-e.y)<e.ry){
   begin(hint(e));return true
  }
 }
 function animate(dt){for(const a of modules)a.animate?.(dt)}
 function strike(x,z,radius,kind){
  for(const a of actors)a.strike?.(x,z,radius,kind);
  darkItems.strike(x,z,radius,kind)
 }
 function dash(contact,kind){for(const a of actors)a.dash?.(contact,kind)}
 function arrow(x,z,dx,dz){return actors.some(a=>a.arrow?.(x,z,dx,dz))}
 function cane(x,z){return actors.some(a=>a.cane?.(x,z))}
 function flame(x,z,r){for(const a of actors)a.flame?.(x,z,r)}
 function tap(p){return actors.some(a=>a.tap?.(p))}
 function portal(){for(const a of actors){const e=a.portal?.();if(e)return e}}
 function prompt(){for(const a of actors){const p=a.prompt?.();if(p)return p}}
 function* advice(){
  for(const a of actors)if(a.advice)return yield* a.advice();
  const h=R.entities[room].find(e=>e.kind==='ezlo_hint');
  if(h)return yield* sky.say(E,h.msg);
  yield* textPages(E,12,flag(113)?117:114)
 }
 function objective(){
  for(const a of actors){const v=a.objective?.();if(v)return v}
  return R.rooms[room].label
 }
 return {here,state,flag,set,save,milestone,layer,type,code,floor,ground,crosses,open,reset,prepare,populate,
  contact,exit,nav,pass,splitRoom,panel,busy,tap,prompt,update,animate,strike,arrow,dash,flame,objective,advice,
  hurt:()=>roadHurt(),potAt:(x,z)=>darkItems.potAt(x,z),pit,hole,cane,portal,airborne,shielding,equipLight:()=>!!dungeon.temple?.lit}
})();
