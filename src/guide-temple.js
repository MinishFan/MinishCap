'use strict';
// USA pixels in area 96. Read the active plane, moving pieces and room flags
// directly, so a saved puzzle needs no separate guide progress.
function guideTemple(){
 const map=templeROM.rooms[room],s=dungeon.temple;
 if(!map||!s)return null;
 const n=map.no,x=hero.position.x*16,y=hero.position.z*16,F=temple.flag;
 const upper=temple.layer()===2,clone=sanctuary.clone;
 const events=templeROM.entities[room],stones=templeObjects.stones,pad=s.pad;
 const pos=b=>[b.x*16,b.z*16],leaf=pad?.id===room?pos(pad):null;
 const selected=(u,v)=>dungeon.sanctuary?.lit?.includes((v>>4)*W+(u>>4));
 const split=(u,v,vertical=true)=>!selected(u,v)?[u,v]:vertical?[u,v+16]:[u+16,v];
 const chest=()=>{const c=templeObjects.chests.find(c=>!F(c.e.paramA));return c?pos(c):null};
 // Prefer an exposed weak point to a closer invulnerable body.
 const fight=(u,v)=>{
  let best=Infinity,point=[u,v];
  for(const e of templeEnemies.targets){
   if(!(e.hp>0)||e.actor?.visible===false)continue;
   const weak=e.mode==='down'?e.head:e.mode==='open'||e.mode==='stagger'?e.tail:null;
   const p=weak?.position||e.position;
   const score=distance(p)+(weak?-W:e.mode==='rage'?W:0);
   if(score<best){point=pos(p);best=score}
  }
  return point
 };
 const ice=(u,v)=>{
  const e=events.find(e=>e.subtype===132&&e.x===u&&e.y===v);
  const piece=s.puzzle?.blocks[e?.addr];
  return piece?pos(piece):[u,v]
 };
 switch(n){
  case 3:{
   if(s.water)return [264,200];
   if(F(44))return F(112)&&!F(55)?[312,232]:F(156)&&!F(52)?[216,232]:[264,410];
   if(s.bigKey)return [264,376];
   if(upper)return [264,328];
   if(y>184&&x<336){
    const moved=dungeon.town.dropletsEntry?.blocks;
    for(const v of [248,216,200]){
     const b=events.find(e=>e.x===136&&e.y===(v===216?248:v));
     const p=moved?.[b.addr]||[b.x/16,b.y/16];
     if(p[0]===8.5&&p[1]===v/16)return [136,v]
    }
   }
   return [264,4]
  }
  case 1:return F(79)?[136,204]:F(42)?[4,104]:F(82)?[40,104]:[268,104];
  case 2:return F(82)?[4,104]:F(81)?[136,104]:[216,40];
  case 33:
   if(!F(81))return [216,88];
   if(x>184&&!F(82))return [216,40]; // Return upstairs to drop through the shaft.
   if(!F(82))return ice(72,72);
   return stones[0]&&!stones[0].moved?pos(stones[0]):[216,40];
  case 0:return F(79)?[268,104]:F(78)?[136,104]:[88,40];
  case 32:{
   if(F(79))return F(78)?[88,88]:[88,40];
   const a=ice(280,72),key=ice(296,104);
   return a[0]===280||key[0]===200&&key[1]===88&&a[0]!==200?a:key
  }

  // Distinguish the low channel, stair landing and the return on the leaf.
  case 8:{
   if(upper){
    const east=x>264,u=east?440:88;
    if(F(east?52:54))return [east?392:136,104];
    if(!east&&!F(52))return [4,72];
    return clone?[u,72]:split(u,168)
   }
   if(F(55))return [264,414];
   return F(52)?[524,296]:[4,296]
  }
  case 7:
   if(y<96&&x>=128)return [268,72];
   if(leaf)return x<78?[88,232]:[88,412];
   if(F(122))return F(48)?[4,360]:[24,360];
   if(upper)return [56,412];
   return s.map?[4,136]:[184,412];
  case 6:
   if(leaf)return y>324?[72,310]:x<130?[142,310]:y>248?[142,232]:[236,232];
   if(F(48))return [152,412];
   return upper?[236,232]:[88,232];
  case 12:return !F(59)?[152,88]:pad?.aboard?[72,4]:leaf;
  case 13:
   if(leaf)return y<94?[88,104]:y<170?[120,184]:[120,412];
   if(F(122))return stones[0]&&!stones[0].moved?pos(stones[0]):[88,4];
   if(!upper&&!F(61)&&x>=160)return s.map?[184,4]:chest();
   if(!F(61))return x<152?[168,152]:[200,120];
   return [120,184];
  case 49:
   if(!F(114))return [56,392];
   if(F(122)&&!pad?.aboard)return leaf||[56,4];
   if(leaf&&y<332)return [148,350];
   return [268,344];
  case 52:
   if(!F(122))return [152,152];
   if(!leaf)return [4,136];
   if(!F(121))return y>72&&x<120?[72,58]:[296,104];
   return !pad.aboard?leaf:x<400?[418,58]:[418,4];
  case 40:{
   if(!F(88))return [456,440];
   if(!temple.local(0)&&!F(89)&&pad?.source!==events.find(e=>e.subtype===20)?.addr){
    const first=ice(200,328);
    return first[1]===328?first:ice(232,392)
   }
   if(!leaf||x>=448&&y<140)return [524,104];
   if(!pad.aboard)return leaf;
   // Follow the channel around the ice island. Pick the next bend
   // from Link's position so a reload needs no guide-specific state.
   const route=[[407,484],[407,396],[296,396],[296,536],[72,536],[72,312],[104,312],
    [104,226],[196,226],[196,104],[286,104],[286,226],[392,226],[392,104],[432,104],[524,104]];
   let best=Infinity,next;
   for(let i=1;i<route.length;i++){
    const [u,v]=route[i-1],[a,b]=route[i],dx=a-u,dz=b-v;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dz)/(dx*dx+dz*dz)));
    const gap=hypot(x-u-t*dx,y-v-t*dz);
    if(gap<=best){best=gap;next=hypot(x-a,y-b)<7&&route[i+1]||route[i]}
   }
   return next
  }
  case 45:return upper&&F(102)?[136,4]:[268,104];
  case 41:return x<128?[120,4]:[200,4];
  case 37:return F(99)&&!F(55)?[4,104]:[200,24];
  case 5:return F(46)?[88,204]:fight(136,104);
  case 9:return upper?[4,72]:[268,104];
  case 10:return [4,552];

  // Lower shutter, upper shutter, then reopen the lower one.
  case 11:return F(76)?[200,204]:s.visited?.h96_15?[200,40]:[88,4];
  case 46:return F(76)?[136,24]:F(108)?[200,24]:F(75)?[184,104]:[184,136];
  case 17:
   if(F(76)||!F(108)&&!F(75))return [88,40];
   return !F(108)?[120,152]:F(75)?chest():[120,136];
  case 15:
   if(s.lantern)return F(69)?[88,88]:[128,144];
   return !F(76)?[200,4]:F(65)?[200,204]:[200,168];
  case 16:
   if(!F(70))return [152,168];
   return !F(72)?fight(136,104):s.lantern?[200,4]:chest();
  case 50:
   if(x>144&&y>=128)return s.compass?[168,204]:[224,136];
   if(x<72&&!F(116))return [4,120];
   if(!F(116))return [144,112];
   if(!F(117))return [176,112];
   return s.compass?[268,56]:[224,136];
  case 53:
   if(!F(123))return fight(168,88);
   if(!s.compass)return [168,4];
   return leaf&&!pad.aboard?leaf:[4,72];
  case 51:return F(120)?[236,120]:fight(88,56);
  case 43:
   if(!F(101))return [200,568];
   if(!F(100))return [136,408];
   if(!F(111))return F(96)?[4,312]:[24,312];
   if(!F(98))return [168,184];
   if(!F(97))return [40,152];
   return F(99)?[4,104]:[24,104];
  case 47:return !F(109)?fight(120,104):F(111)?[236,104]:[120,104];
  case 42:return [4,104];

  // The same bridge in room 36 is visited from below and then above.
  case 35:{
   const [right,left,bottom]=stones;
   if(!right||!left||!bottom)return null;
   if(left.z>=6)return right.x>=10?[136,4]:clone?.dz?pos(right):split(104,120);
   if(right.x>9)return clone?.dz?pos(right):split(168,120);
   if(bottom.z<8)return clone?.dx?pos(bottom):split(168,120,false);
   return clone?.dx?pos(left):split(104,120,false)
  }
  case 34:
   if(F(84))return [120,204];
   if(!temple.local(2))return ice(184,120);
   if(ice(328,152)[0]===328)return [328,152];
   return clone?[88,104]:selected(424,88)?[424,136]:[424,88];
  case 54:return !F(85)&&stones[0]?pos(stones[0]):[4,120];
  case 36:
   if(upper&&x>=64)return [136,24];
   if(!F(86))return [80,112];
   if(stones[0]?.x<10)return clone?pos(stones[0]):split(72,104);
   return [4,296];
  case 39:{
   if(F(87))return [4,120];
   const wicks=events.filter(e=>e.kind==='manager'&&e.subtype===35);
   for(const i of [8,5,2,1,0,3,6,7,4]){
    const e=wicks[i];
    if(e&&!F(e.pointer>>>16))return [e.x,e.y]
   }
   return null
  }
  case 38:return [236,536];
  case 48:return !F(112)?[184,152]:F(113)?[120,4]:[120,40];
  case 44:return !F(103)?[120,168]:F(102)?[236,104]:fight(120,152);
  case 4:return [168,204];
  case 14:{
   if(s.water)return s.heart?[264,168]:[264,88];
   const b=templeBoss.battle;
   if(!b)return [264,136];
   if(b.frozen&&b.mode!=='burn')return [b.tx,b.tz];
   const rock=b.shots.find(q=>q.kind===0&&!q.returned);
   return rock?[rock.x,rock.z]:[b.x,b.z]
  }
  default:return null
 }
}
