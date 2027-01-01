'use strict';
// A Temple pixel is 1/16 of a world unit. Keep the two USA layers separate,
// including the ice bridge in B2 and the tunnel under the waterfall crossing.
const temple=(()=>{
 const R=templeROM,here=(id=room)=>Object.hasOwn(R.rooms,id);
 for(const [id,m] of Object.entries(R.rooms)){
  const n=m.no;
  source.bounds.TempleOfDroplets[n]=[...m.origin,m.w,m.h];
  rooms[id]=['TempleOfDroplets',n,m.title,R.charts[id].floor+'  ·  '+m.label,4];
  cartridge.rooms[id]=townRoomsData.rooms[id]=m;
  for(const k of ['entities','tileEntities','exits','seams'])townRoomsData[k][id]=R[k][id]
 }
 const state=()=>dungeon.temple??={};
 const X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const index=(x,z)=>Math.floor(x)+W*Math.floor(z);
 const splitRoom=()=>['h96_8','h96_34','h96_35','h96_36'].includes(room);
 const local=i=>!!state().local?.[i&255];
 const mark=(i,v=true)=>(state().local??={})[i&255]=!!v;
 const flag=i=>i!==65535&&(i&0x8000?local(i):!!state().flags?.[i]);
 const set=(i,v=true)=>i&0x8000?mark(i,v):(state().flags??={})[i]=!!v;
 const milestone=id=>dropletsQuest.milestone(id);
 let n,top,upper,mask,anchor,arrival,exits;
 function reset(){
  templeObjects.reset();templeEnemies.reset();templeBoss.reset?.();templeArt.reset();arrival=null
 }
 function prepare(id,codes,types,blocked){
  n=R.rooms[id].no;top=types;upper=codes;mask=blocked;
  const s=state();s.flags??={};s.keys??=0;s.visited??={};s.visited[id]=true;
  if(s.room!==id){
   s.local={};s.moves={};s.room=id;s.anchor=null;
   // Like other loose dungeon pots, restore the container on a new visit.
   // A type-2 pot's reward has a separate flag set only on collection.
   for(const e of R.entities[id])if(e.kind==='object'&&e.subtype===5)delete dungeon.objects[id+'.j'+e.addr];
   if(n===16&&!flag(72))set(70,false);
   if([0,17,46].includes(n)&&!flag(41)){set(41);set(75);set(78)}
   if(n===17&&!flag(75))set(73,false)
  }
  s.layer=s.arriving||s.layer||1;delete s.arriving;
  dungeon.town.layer=s.layer;
  exits=[...R.exits[id],...R.seams[id]];
  if(n===3)return;
  // Split panels may be on either plane. Only the clone code reads the
  // mirrored type, collision continues to come from the original plane.
  if(n===8)for(let i=0;i<top.length;i++)if(top[i]===789)landTypes[i]=789;
  if(splitRoom())sanctuary.state().lit=[];
  templeObjects.prepare(n,upper,top);
  templePuzzles.prepare(id,upper,top)
 }
 const fixedUpper=new Set([5,12,38,39,44,48]);
 function layer(x=hero.position.x,z=hero.position.z){
  if(fixedUpper.has(n))return 2;
  switch(n){
   case 3:return dropletsEntry.height(x,z)>=shrineStep*.5?2:1;
   case 4:return z>=7?2:1;
   case 6:return z>=11?2:1;
   case 7:return z<6&&x>=8||z>=12&&x<8?2:1;
   case 8:return z<15&&(x<8||x>=25)?2:1;
   case 9:return z<6&&x<7?2:1;
   case 13:return z<12&&(x<10||z>=5&&!(x>=11&&x<12&&state().layer===1))?2:1;
   case 36:
    // The short western stair is disconnected from the overhead bridge.
    if(x<4&&z>=17&&z<20)return x<3?2:1;
    return state().layer===2?2:1;
   case 37:return x>=6&&z<7&&!(state().layer===1&&(landTypes[index(x,z)]===11||x>=13&&x<14&&z>=3))?2:1;
   case 45:return x<10?2:1;
   default:return 1
  }
 }
 function type(x,z,l=layer(x,z)){return (l===2?top:landTypes)[index(x,z)]}
 function stair(x,z){
  const k=landTypes[index(x,z)];
  if(k===135||k===136){
   const start=Math.floor(z)-(landTypes[index(x,z)-W]===k?1:0);
   return (k===135?1-(z-start)/2:(z-start)/2)*shrineStep
  }
  if(k===137)return shrineStep*(1-(x-Math.floor(x)+(landTypes[index(x,z)-1]===137?1:0))/2);
 }
 function ground(x,z){
  if(n===3)return dropletsEntry.height(x,z);
  const k=type(x,z);
  const y=stair(x,z)??((layer(x,z)===2?shrineStep:0)-(k===57||k===58||k===60?.13:0));
  return templePuzzles.height(x,z,y)
 }
 function depth(x,z){
  if(n===3||templePuzzles.riding(x,z)||templePuzzles.covered(x,z))return 0;
  const t=type(x,z);
  if(t===57||t===60)return 2;
  return t===58||t===56&&!(n===14&&templeBoss.battle?.frozen)?1:0
 }
 function water(x,z){
  const d=depth(x,z);
  return d===2||tiny&&d===1&&!!dungeon.town.flippers
 }
 function crosses(x,z,u,v){
  if(n!==3&&templePuzzles.shore(x,z,u,v))return true;
  if(n===13&&(x>=3&&x<4&&u>=3&&u<4&&z>=11&&v>=11||[60,1275,1276].includes(type(x,z))&&[60,1275,1276,818].includes(type(u,v))))return false;
  if(n===3||layer(x,z)===layer(u,v))return false;
  return stair(x,z)===undefined&&stair(u,v)===undefined
 }
 function pit(x,z){
  const i=index(x,z);
  return (n!==3?(layer(x,z)===2?upper:groundCodes)[i]===33&&!templePuzzles.covered?.(x,z):groundCodes[i]===33)
 }
 function open(x,z){
  if(x<0||x>=W||z<0||z>=H)return false;
  if(n===3){
   const t=landTypes[index(x,z)];
   if(t===157)return true;
   if(t===784&&layer(x,z)===1)return false;
   return dropletsEntry.open(x,z,mask)
  }
  const i=index(x,z),l=layer(x,z),k=type(x,z,l),c=(l===2?upper:groundCodes)[i];
  if(templeObjects.blocked(x,z)||templeEnemies.blocked(x,z)||templeBoss.blocked(x,z))return false;
  if(n===8&&z>=21&&templeBoss.exitLocked())return false;
  if(n===36&&l===2&&k===19)return x<2&&z>=17&&z<20;
  if(n===39&&x>=W-1&&k===19)return z>=5&&z<8;
  // Walkable banks next to the deep-water seams share the same type as
  // unused upper floor around the outside of the dungeon.
  if(k===19&&((n===6&&z>=H-1||n===12&&z<1)&&x>=9&&x<11||
      (n===7&&z>=H-1||n===13&&z<1)&&x>=2&&x<4))return true;
  const override=templePuzzles.open(x,z);
  if(override!==undefined)return override;
  if(k===145||k===146)return exits.some(e=>e.rx&&index(e.x/16,e.y/16)===i);
  if(k===0||k===784||k===19&&(x<1||z<1||x>=W-1||z>=H-1)&&!((n===8&&x>=W-1||n===9&&x<1)&&z>=3&&z<5))return false;
  // Resolve equipment and falls in the shared player step. Keep physical
  // space here open for wading and the first step into a deep channel.
  if(k===56||k===57||k===58||k===60)return true;
  if(c===33||c===35||c===39||c===41||c===43||k>=979&&k<=981)return true;
  if(c===24||c===38)return false;
  return !mask(c,Math.floor(x*16),Math.floor(z*16),false)
 }
 function match(e,x,y){
  if(e.side)return roadBorder('BORDER_'+e.side,x,y);
  if(e.shape==='SPECIAL')return specialWarpContact(e,x,y);
  if(!e.rx)return roadBorder(e.shape,x,y);
  return abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry
 }
 function contact(x,y){
  for(const e of exits){
   if(arrival?.has(e)||!match(e,x,y))continue;
   const dest=R.rooms[e.to];
   const dx=e.dx??16*(terrain.origin[0]-dest.origin[0]),dy=e.dy??16*(terrain.origin[1]-dest.origin[1]);
   const direction=e.direction??{NORTH:0,EAST:2,SOUTH:4,WEST:6}[e.side];
   let tx=e.tx===4095?x+dx:e.tx,ty=e.ty===4095?y+dy:e.ty;
   if(e.side){
    tx=direction===2?10:direction===6?dest.w-10:x+dx;
    ty=direction===4?10:direction===0?dest.h-10:y+dy
   }
   if(tx<0||ty<0||tx>=dest.w||ty>=dest.h)continue;
   if(n===8&&dest.no===14&&templeBoss.exitLocked()||n===14&&templeBoss.exitLocked())continue;
   if(templeObjects.closed(e,x/16,y/16))continue;
   // Border exits along the high balconies are still on the upper deck.
   let l=e.layer||layer(x/16,y/16);
   if((n===8||dest.no===8)&&y<144&&direction%4===2)l=2;
   if(dest.no===36)l=n===54?1:2;
   if(dest.no===37)l=n===5?2:1;
   if(dest.no===13)l=n===7?layer(x/16,y/16):1;
   return {...e,tx,ty,layer:l,direction}
  }
 }
 function nav(x,z){return !pit(x,z)&&!contact(x*16,z*16)}
 // 936..939 are the four high-side jump edges. Only an unrailed
 // approach with a dry lower landing permits a one-way crossing.
 function tryDrop(target=dest){
  if(sequence||rolling||heldStone||rockBusy()||roadItems.spinning||roadItems.holding||gust.active||layer()!==2)return false;
  const {x,z}=hero.position,i=index(x,z);
  if(top[i]!==19)return false;
  for(const [t,dx,dz,key] of [[936,0,-1,keys.w||keys.arrowup],[937,0,1,keys.s||keys.arrowdown],
   [938,-1,0,keys.a||keys.arrowleft],[939,1,0,keys.d||keys.arrowright]]){
   const edge=i+dx+dz*W;
   if(top[edge]!==t||upper[edge]!==24)continue;
   const back=dx?(dx>0?1-x%1:x%1):(dz>0?1-z%1:z%1);
   if(target){
    if(back>.85||(target.x-x)*dx+(target.z-z)*dz<back-.08||abs((target.z-z)*dx+(target.x-x)*dz)>1.1)continue
   }else if(!key||back>.25||dx*sin(hero.rotation.y)+dz*cos(hero.rotation.y)<.45)continue;
   const u=x+(back+2.5)*dx,v=z+(back+2.5)*dz;
   if(layer(u,v)!==1||!valid(u,v)||pit(u,v)||water(u,v))continue;
   begin(drop(u,v));return true
  }
  return false
 }
 function* drop(x,z){
  const p=hero.position,a=p.clone(),b=new V(x,ground(x,z)+.04,z);
  sanctuary.dispel();dest=null;hero.rotation.y=Math.atan2(x-a.x,z-a.z);
  cue(hero,'h_jump','idle_bare');sound(6);
  yield {duration:.49,step(t){p.lerpVectors(a,b,t);p.y+=6.4*t*(1-t)}};
  state().layer=dungeon.town.layer=1;
  placeAt(hero,x*16,z*16);release(hero);anchor=state().anchor=[X(),Y()];journeyGoal()
 }
 function tap(p){
  if(tryDrop(p))return true;
  if(n!==3&&templePuzzles.tap(p))return true;
  return false
 }
 function* go(number,x,y,l=1,dir=4){
  const id=typeof number==='number'?'h96_'+number:number;
  state().arriving=l;stopRoll();dest=null;tiny=false;
  yield* fadeTo(id,x,y,()=>{hero.rotation.y=pi-dir*pi/4;populateJourney()});
  journeyGoal()
 }
 function* pass(e){yield* go(e.to,e.tx,e.ty,e.layer,e.direction)}
 function* fall(){
  const target=R.holes[room],p=hero.position.clone(),scale=hero.scale.x;
  stopRoll();dest=null;cue(hero,'fall_batabata');sound('portalFall');
  yield {duration:.39,step(t){hero.position.y=p.y-2*t*t;hero.scale.setScalar(scale*(1-.86*t))}};
  hero.scale.setScalar(scale);release(hero);
  if(target){
   const x=target.dx+(target.mode?Math.floor(X()):0),y=target.dy+(target.mode?Math.floor(Y()):0);
   if(n===13&&state().pad?.aboard)set(115);
   yield* go(target.to,x,y,target.layer);cue(hero,'land')
  }else{
   placeAt(hero,...anchor);cue(hero,'land');payFallDamage();
   if(!hp){enemyLife.revive();hp=maxHearts();yield* go(n,...roadStart,state().layer)}
   else journeyGoal()
  }
 }
 function* hint(e){
  set(e.flag);yield wait(30);yield* textPages(E,e.msg>>8,e.msg&255);yield wait(30);journeyGoal()
 }
 function* advice(){
  const m=templeEnemies.hint?.()||(n===14?0xb07:0xb3e);
  yield* textPages(E,m>>8,m&255)
 }
 function* award(id,v){
  const s=state(),model={15:'FlameLantern',80:'ItemDungeonMap',81:'ItemCompass',82:'ItemNightmareKey',83:'ItemSmallKey',87:'ItemRupeePurple',88:'ItemRupeeSilver'};
  if(id===83)s.keys++;
  if(id===82)s.bigKey=true;
  if(id===15)s.lantern=true;
  if(id===80)s.map=true;
  if(id===81)s.compass=true;
  if(id===87||id===88)creditRupees((id===87?50:100));
  if(id===92)yield* townFusion.chestPiece(v);
  else if(id===63)yield* reward(id,v);
  else yield* item(id,model[id]);
  const chapter=({15:122,82:117})[id]||(id===83&&n===33?116:0);
  if(chapter)milestone(chapter);
  journeyGoal()
 }
 function populate(){
  const s=state();
  if(n===3)dropletsEntry.populate();
  templeObjects.populate(n);
  if(n!==3){
   templePuzzles.populate();
   if(n!==14)templeEnemies.populate();
   if(n===8||n===14)templeBoss.populate()
  }
  const p=hero.position;
  if(n!==3&&(!open(p.x,p.z)||pit(p.x,p.z))){
   // Preserve the actual landing unless a closed shutter or puzzle object
   // occupies it on restore. Search the same plane from the nearest pixel.
   const a=p.clone();
   outer:for(let r=1;r<=64;r++)for(let d=-r;d<=r;d++)for(const [u,v] of [[d,r],[d,-r],[r,d],[-r,d]]){
    const x=a.x+u/16,z=a.z+v/16;
    if(layer(x,z)===layer(a.x,a.z)&&open(x,z)&&!pit(x,z)){placeAt(hero,x*16,z*16);break outer}
   }
  }
  s.layer=dungeon.town.layer=layer();p.y=ground(p.x,p.z)+.04;
  anchor=s.anchor=[X(),Y()];
  if(n!==14&&!templeEnemies.locked)roadStart=anchor;
  arrival=new Set(exits.filter(e=>match(e,X(),Y())));
  templeArt.populate(n);flippers.sync(true);
  if(n===8&&!flag(52))milestone(118);
  if(n===49)milestone(119);
  if(n===16)milestone(121);
  if(n===34)milestone(123)
 }
 function objective(save){
  const s=state();
  if(n===8&&flag(52))milestone(flag(54)?124:120);
  const label=s.water?'Water Element recovered':s.boss?'Claim the Water Element':n===14?'Big Octorok':
   flag(52)&&flag(54)?'Follow the Octorok':!flag(44)?s.bigKey?'Unlock the south door':flag(42)?'Melt the Big Key':'Find the key frozen in ice':
   !flag(52)?stage<119?'Follow the water to the west':'Open the eastern shutter':
   !s.lantern?'Find the Flame Lantern':n===39&&!flag(87)?'Light all nine torches':'Open the western shutter';
  goal={label,complete:true,auto:false};hud();if(save)saveGame()
 }
 function toggle(){
  const s=state();
  if(!s.lantern||sequence||!toolsAvailable()||darkEnemies.cursed()||rolling||heldStone||!$('shade').hidden)return;
  if(typeof dojoRooms!=='undefined'&&dojoRooms.light?.())return;
  s.lit=!s.lit;sound(s.lit?'lift':'block');hud();templeArt.lantern()
 }
 function strike(x,z,radius,kind){
  if(n===3)return;
  if(n===14){if(kind!=='bomb')templeBoss.strike(x,z,radius,kind==='spin');return}
  templeObjects.strike(x,z,radius,kind);
  templePuzzles.strike(x,z,radius,kind);templeEnemies.strike(x,z,radius,kind)
 }
 function arrow(x,z){return templeEnemies.arrow(x,z)||templePuzzles.strike(x,z,.36,'arrow')}
 function update(dt){
  const p=hero.position,s=state();
  if(n===3){
   dropletsEntry.update(dt);
   if(!sequence&&pit(p.x,p.z)){begin(fall());return true}
   if(!sequence&&!contact(X(),Y()))anchor=s.anchor=[X(),Y()]
  }
  else{
   s.layer=dungeon.town.layer=layer();
   if(gust.active)vacuum(dt);
   if(splitRoom())sanctuary.outdoorSplit(dt);
   if((n===8||n===14)&&templeBoss.update(dt)||sequence)return true;
   if(templePuzzles.update(dt)||sequence)return true;
   if(n!==14&&templeEnemies.update(dt)||sequence)return true;
   if(pit(p.x,p.z)){begin(fall());return true}
   if(!rolling&&!sequence&&!contact(X(),Y()))anchor=s.anchor=[X(),Y()];
   for(const e of R.entities[room]){
    if(e.kind==='ezlo_hint'&&!e.type&&!flag(e.flag)&&(!e.flag2||flag(e.flag2))&&abs(X()-e.x)<e.rx&&abs(Y()-e.y)<e.ry){
     begin(hint(e));return true
    }
   }
  }
  if(sequence||tryDrop())return true;
  for(const e of arrival)if(!match(e,X(),Y()))arrival.delete(e);
  if(templeObjects.update(dt)||sequence)return true;
  if(!rolling&&!gust.active&&!roadItems.holding&&!roadItems.spinning){
   const e=contact(X(),Y());if(e)begin(pass(e))
  }
  return true
 }
 function animate(dt){
  if(!here()){
   if(dungeon.temple?.lantern)templeArt.lantern();
   return
  }
  templeArt.animate(dt);updateShrineArt(dt);
  if(n!==3&&state().lit&&!flippers.swimming&&!sequence){
   const p=hero.position,x=p.x+.76*sin(hero.rotation.y),z=p.z+.76*cos(hero.rotation.y);
   if(n===14)templeBoss.flame(x,z,.8);else templePuzzles.lantern(x,z,.73)
  }
 }
 return {here,state,reset,prepare,layer,type,ground,crosses,open,pit,depth,water,contact,nav,tap,go,pass,
  flag,set,local,mark,splitRoom,milestone,objective,award,populate,update,toggle,animate,advice,strike,arrow}
})();
