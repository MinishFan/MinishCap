'use strict';
// Follow a live actor, not the centre of its encounter trigger.
function guideOpponent(actors,accept){
 let best,range=Infinity;
 for(const a of actors){
  if(!(a.hp>0)||accept&&!accept(a))continue;
  const p=a.position||a.p,d=distance(p);
  if(d<range){range=d;best=p}
 }
 if(best)return [best.x*16,best.z*16]
}
function guideFort(){
 const s=dungeon.fort||{},f=s.flags||{};
 const fallback=goal.complete?null:[goal.x*16,goal.z*16];
 if(room==='fort22'&&!s.boss&&mazaal.state){
  const b=mazaal.state;
  if(tiny&&s.mazaal?.down)return [b.x,b.z+13];
  if(tiny||s.mazaal?.down||s.mazaal?.fall)return [hero.position.x*16<184?56:312,56];
  // The head and eyes move between changes of the objective label.
  const hand=b.hands.find(h=>h.state==='stun')||b.hands.find(h=>h.state==='guard')||
   b.hands.find(h=>h.state!=='broken');
  if(hand){const eye=mazaal.eye(hand);return [eye.x,eye.z]}
 }
 if(room==='fort3'&&!f[34])return fortPuzzles.nextEye(34)||fallback;
 if(room==='fort17'&&!f[40])return fortPuzzles.nextEye(40)||fallback;
 if(room==='fort16'&&!f[39]&&s.engaged?.fort16)
  return guideOpponent(windCombat.targets,a=>a.id===5)||fallback;
 if(room==='fort23'&&!f[48]&&s.engaged?.fort23&&hero.position.z>=5)
  return guideOpponent(fortEnemies.actors,a=>a.id===66)||fallback;
 if(room==='fort19'&&!f[42])return guideOpponent(fortEnemies.actors,a=>a.id===26||a.id===35)||fallback;
 if(room==='fort35'&&!f[66])return guideOpponent(fortEnemies.actors,a=>a.id===39)||fallback;
 if(sanctuary.clone)return fortPuzzles.pairTarget()||fallback;
 if(room==='fort2'&&!tiny&&!f[30]&&!sanctuary.clone&&hero.position.x<20){
  const guard=guideOpponent(windCombat.targets,a=>a.id===42&&a.slot===10);
  if(guard)return guard
 }
 // The first occupied panel determines which partner can form the pair.
 const i=dungeon.sanctuary?.lit?.[0];
 if(i!==undefined&&!sanctuary.clone){
  const x=i%W*16+8,y=(i/W|0)*16+8;
  if(room==='fort0'&&!f[26])return [x<128?x+64:x-64,56];
  if(room==='fort2'&&!f[30])return [x===200?264:200,264];
  if(room==='fort4'&&!f[36])return s.moves?.['fort4:653']?.[0]===13?[x===56?72:56,y]:[x,y===136?152:136];
  if(room==='fort20'&&!f[43])return x===200?[168,104]:[200,40]
 }
 return fallback
}

// Local USA pixels for the library quest. A transfer, movable shelf or
// fallen book may have a different target from the chapter description.
function guideLibrary(){
 const s=dungeon.town||{},r=dungeon.road||{},n=s.booksReturned||0;
 if(!dungeon.fort?.ocarina||dungeon.temple?.water)return null;
 const x=hero.position.x*16,y=hero.position.z*16,upper=s.room===room&&s.layer===2;
 const map=townRoomsData.rooms[room],actors=townRoomsData.entities[room]||[];
 const south=u=>[u,map.h-2],point=e=>e?[e.x,e.y]:null;
 const object=id=>point(actors.find(e=>e.kind==='object'&&e.subtype===id));
 const fallen=s.fallen?.[n]||n===1&&s.bookFell;
 const library=s.book||(s.bookHint||0)<=n;
 const stacks=!s.jotori||n===3;
 const water=bootsQuest.waterSlot();
 if(room==='h40_0'&&n===1&&s.bookFell&&!s.book)return tiny?[192,110]:[120,190];
 if(room==='h34_7'&&n===0&&!library&&!fallen&&tiny)return upper?[108,54]:[60,56];
 if(room==='h46_2'){
  if(s.bookFell)return [232,24];
  if(sanctuary.clone)return [340,88];
  const i=dungeon.sanctuary?.lit?.[0];
  return i===undefined?[56,184]:[(i%W)*16+8,(i/W|0)===11?200:184]
 }
 if(room==='h98_20'&&x<=88)return [2,88];
 if(room==='h33_0'&&s.mayorHint&&!s.cabinMarked&&libraryBooks.nextMask())
  return tiny?upper?[228,40]:object(56):libraryBooks.nextMask();
 if(room==='lake'&&!tiny&&n===2&&!library&&!fallen&&x>=535&&y>=608)
  return s.cabinStump?[680,736]:[680,720];
 if(!goal.complete)return null;
 function shelf(ladder,door){
  if(upper)return door;
  const e=townPeopleData.furniture[room].find(a=>(s.furniture?.[a.flag]||0)!==a.move);
  if(!e)return [ladder,56];
  // Reach the right side of the second case through the Minish room.
  if(e.child&&x<e.x)return [168,64];
  return [e.x+(s.furniture?.[e.flag]||0)-16*Math.sign(e.move),e.y]
 }
 switch(room){
  case 'h32_39':return s.libraryQuest?south(120):[120,64];
  case 'lake':
   if(tiny)return x>=512&&y>608?[680,736]:[184,496];
   if(!s.libraryQuest||s.flippers||s.book||!s.jotori&&r.crests?.returnTown)return null;
   return y<608?[3,440]:[168,956];
  case 'ranch':
   if(n===2&&!library)return [716,760];
   if(!r.crests?.returnTown)return x>374?[392,644]:[4,560];
   return null;
  case 'ranchEast':return [4,88];
  case 'ranchHouse':return [104,156];
  case 'returnTown':
   if(tiny&&fallen)return n===0?[762,700]:[140,670];
   if(n===2&&s.cabinMarked&&!library&&!fallen)return [1004,240];
   return null;
  case 'h33_3':return stacks?[104,24]:library?[168,168]:south(232);
  case 'h33_2':
   if(tiny)return stacks?[72,52]:[72,144];
   return stacks?south(120):[120,24];
  case 'h45_16':return !s.jotori?[128,344]:n===3?[248,200]:south(168);
  case 'h45_17':return s.trapOpen?[120,128]:[120,88];

  // Romio, Julietta and Dr. Left. Fallen volumes require full-size Link.
  case 'h34_6':
   if(!tiny&&(library||fallen||!s.fireOut&&!water))return south(120);
   if(!s.fireOut)return object(141);
   return tiny&&!fallen?[152,42]:object(56);
  case 'h34_7':
   if(!tiny)return fallen&&!library?[108,102]:south(120);
   return upper?[60,40]:[184,74];
  case 'h34_4':
   if(!tiny)return fallen&&!library?[152,88]:south(120);
   if(fallen)return upper?[44,40]:[176,160];
   return s.bracelets?shelf(44,[136,40]):[72,74];
  case 'h45_2':return south(120);
  case 'h40_0':return !tiny&&fallen?south(120):object(56);
  case 'h98_0':return s.bracelets?south(264):[382,184];
  case 'h98_1':return x>=304?[264,136]:[264,238];
  case 'h98_2':
   if(s.bracelets)return y<64?[136,120]:[3,184];
   return y<64?[136,2]:[136,104];
  case 'h98_4':return [238,120];

  // Mayor Hagen and the cabin. The lily-pad crossing reverses after the push.
  case 'h33_0':
   if(s.cabinMarked)return !tiny?south(104):upper?[228,40]:object(56);
   if(!s.mayorHint)return point(actors.find(e=>e.script==='Mayor'));
   return !tiny?object(56):upper?[56,40]:[228,56];
  case 'h45_0':return s.cabinMarked?south(120):point(actors.find(e=>e.script==='TownMinish4'));
  case 'h35_0':return south(120);
  case 'h17_4':return fallen?[120,y>696?696:2]:[120,y<88?88:798];
  case 'h40_5':
   if(!tiny)return fallen&&!library?[120,102]:south(120);
   return fallen?upper?[68,40]:[176,56]:shelf(68,[120,54]);

  // Both fights are started by a rectangular manager and reveal a chest.
  case 'h98_3':case 'h98_16':{
   const trial=s.trials?.[room];
   if(room==='h98_16'&&s.flippers)return south(96);
   if(trial?.active)return guideOpponent(room==='h98_3'?roadEnemies.enemies:windCombat.targets);
   if(trial?.cleared){
    const chest=townRoomsData.tileEntities[room][0];
    return [chest.paramC,chest.paramD]
   }
   const a=actors.find(e=>e.kind==='manager'&&e.subtype===30);
   return [a.x+(a.type2&65535)/2,a.y+(a.type2>>>16)/2]
  }
  case 'h98_17':
   if(x>=144&&y<88){
    if(landTypes[4*W+9]===867)return [152,72];
    if(landTypes[5*W+9]===866)return [152,88]
   }
   return south(200);
  case 'h98_18':return [238,152];
  case 'h98_19':return s.flippers?south(96):[216,2];
  case 'h98_20':return [2,88];
  case 'h98_21':return south(96);
  default:return null
 }
}
