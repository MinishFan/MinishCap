'use strict';
// Display only. Follow the active room, including both visits to the garden.
function guideSky(){
 const R=skyROM,s=dungeon.sky||{},v=s.valley||{},c=s.cloud||{},k=s.crypt?.flags||{};
 const x=sky.X(),y=sky.Y(),back=dungeon.sanctuary?.triple&&!dungeon.palace?.wind;
 const pos=p=>p?[p.x*16,p.z*16]:null;
 const tile=([a,b])=>(a>>4)+(b>>4)*W;
 const split=(panels,finish)=>sanctuary.clones.length===2?finish:
  panels.find(p=>!dungeon.sanctuary?.lit?.includes(tile(p)))||null;
 if(skyVeil.here()){
  const side=skyVeil.detour();
  if(side)return side.slice(1)
 }
 switch(room){
  case 'h67_0':return back?[104,392]:[238,88];
  case 'h67_1':return back?[4,88]:s.garden?.opened?[238,88]:[168,72];
  case 'h50_1':{
   const b=v.block;
   if(b?.x<=7.5||x<128)return [56,56];
   if(!dungeon.sanctuary?.triple)return v.pieces?.h50_21?[280,56]:[312,152];
   return split([[216,72],[216,88],[216,104]],b?pos(b):[168,88])
  }
  case 'h50_21':return v.pieces?.[room]?[120,56]:[120,132];
  case 'h9_1':{
   const m=v.maze;
   if(m?.step===7&&s.gustaf)return [120,156];
   const dir=m?.clear?0:R.paths[0xd9338][m?.step||1];
   return [[120,4],[236,72],[120,156],[4,72]][dir]||[120,4]
  }
  case 'h34_18':return v.lost||v.key?[120,156]:[120,88];
  case 'h41_0':return v.visitedSpring?[120,284]:[120,184];
  case 'h52_0':
   if(v.pieces?.[room])return [120,156];
   if(v.block?.x<=5.5)return [120,36];
   return split([[200,56],[200,72],[200,88]],v.block?pos(v.block):[120,72]);
  case 'h52_1':return v.gina?[120,316]:[120,88];
  case 'h9_0':{
   const south=y>680||x>=288&&y>=560;
   if(s.gustaf)return south?[476,608]:[120,652];
   if(south)return [120,808];
   if(v.crypt)return [240,40];
   if(v.key===2){
    if(!v.graves?.[89])return [232,248];
    for(const rock of roomRocks.values())return pos(rock.position);
    return split([[360,264],[376,280],[408,280]],[264,168])
   }
   if(v.found)return [216,392];
   if(!v.lost)return [416,408];
   if(v.drop)return [...v.drop];
   // Follow the crow when it changes trees. Use the dash box at the trunk.
   const p=R.paths[0x124132],i=70+4*(v.perch??1);
   return [p[i]+256*p[i+1],p[i+2]+256*p[i+3]]
  }
  case 'h104_8':{
   if(k[197])return [136,3];
   const key=skyCrypt.drops.find(a=>a.item===83);
   return pos(key?.owner?.p||key?.o.position)
  }
  case 'h104_7':return !k[197]?[136,348]:y>200?[88,216]:[136,56];
  case 'h104_4':{
   for(const a of skyCrypt.drops)if(!k[a.flag]&&k[a.e.pointer>>>16])return pos(a.o.position);
   if(!k[182])return split([[88,328],[88,344],[152,344]],[168,136]);
   if(!k[183]){
    if(x<222&&y<200&&Object.keys(s.crypt?.run?.moves||{}).length<2)return [216,152];
    return split([[488,328],[488,344],[424,344]],[424,136])
   }
   return !k[40]?[296,184]:!k[39]?[296,168]:[296,56]
  }
  case 'h104_2':return [168,4];
  case 'h104_1':{
   if(k[25])return [136,3];
   if(skyCrypt.sealed()){
    const foe=skyCrypt.actors.filter(a=>a.hp>0&&a.e.conditional).sort((a,b)=>distance(a.p)-distance(b.p))[0];
    if(foe)return pos(foe.p)
   }
   const lamp=skyCrypt.lamps.filter(a=>!a.on).sort((a,b)=>
    hypot(x-a.e.x,y-a.e.y)-hypot(x-b.e.x,y-b.e.y))[0];
   return lamp?[lamp.e.x,lamp.e.y]:null
  }
  case 'h104_0':return s.gustaf?[280,300]:[280,92];
  case 'h10_0':
   if(!dungeon.temple?.water){
    const south=skyVeil.ranchSide(x,y),piece=skyVeil.fallsHeart(south);
    return piece?[piece.x,piece.y]:south?[88,1004]:[4,632]
   }
   if(skyVeil.ranchSide(x,y))return [88,1004];
   if(!s.gustaf&&!s.source)return [4,632];
   if(y>=460&&x<96)return s.source?[56,482]:[56,509];
   if(y>=440&&x<260)return [280,456];
   if(y>=290&&x>=260)return [280,280];
   if(y>=310)return [216,322];
   if(y<100&&x>310)return [424,3];
   if(x<120||x<196&&y>=140)return [168,194];
   if(y<140&&x<236)return [168,34];
   return dungeon.road?.crests?.[room]?[280,66]:[248,248];
  // The east tunnel runs west as far as x=256. The north gallery
  // is reached from the other entrance, even at its eastern end.
  case 'h22_0':return y>=464&&x>=(y<560?256:352)?[424,616]:[232,648];
  case 'h51_3':return [296,24];
  case 'h51_4':return [152,158];
  case 'h51_8':return [152,24];
  case 'h51_9':return [120,158];
  case 'h51_2':return [3,88];
  case 'h51_1':return [120,24];
  case 'h51_0':return [280,158];
  case 'h26_0':return [88,56];
  case 'h8_0':return [488,344];
  case 'h48_0':case 'h48_2':return [136,232];
  case 'h48_1':return c.tower?[136,232]:c.healed?[184,232]:[160,56];
  case 'h48_3':return c.stairs?[136,232]:c.siroc?[136,248]:[120,40];
  case 'h49_0':return dungeon.palace?.wind?[184,312]:[120,72];
  case 'h8_1':case 'h8_2':break;
  default:return null
 }

 // The two Cloud Tops layers share coordinates. Drop through a hole above
 // each island, then use its updraft to return to the gliding layer.
 const f=c.flags||{},ready=[1,2,3,4,5].every(n=>f['pair'+n]);
 const matching=n=>c.pieces?.some(p=>R.fusions[p-100].gift===R.fusions[n].gift);
 if(room==='h8_2'){
  function offer(n,lift){
   if(f['pair'+n]||!matching(n))return lift;
   const e=R.entities[room].find(a=>a.subtype===78&&a.type===n);
   return [e.x,e.y]
  }
  function guards(group,key,piece,lift){
   const foe=skyActors.foes.find(a=>a.hp&&a.e.prop===group);
   return foe?pos(foe.actor.position):f[key]?lift:piece
  }
  if(x<210&&y<420)return offer(3,[72,328]);
  if(y<210&&x<690)return guards(10,244,[520,56],[584,72]);
  if(y<200)return offer(1,[824,72]);
  if(x>855&&y<500)return [904,280];
  if(y>630){
   if(x<448)return f.chest906964?offer(2,[392,904]):[376,712];
   if(x<720)return guards(11,246,[568,744],[616,728]);
   return y>842?[888,920]:offer(5,[824,744])
  }
  return ready?[488,440]:f.pair3?offer(4,[776,408]):[776,408]
 }
 if(ready)return [488,488];
 const flying=skyCloud.busy();
 // Excavation changes the live tiles, including restored digs. Point at the
 // next face of each bank until the walkable approach to the hole is open.
 const dig=path=>path.find(p=>{const t=landTypes[tile(p)];return t>=663&&t<=677});
 if(!flying&&x>=720&&y>360&&y<540){
  if(!f.chest906956)return [952,456];
  if(f.pair3&&!f.pair4&&matching(4))return [776,408];
  return dig([[840,488],[840,504]])||[920,424]
 }
 if(!f.pair1)return dig([[936,152],[936,136],[936,120],[936,104],
  [920,104],[904,104],[888,104],[872,104]])||[824,72];
 if(!f[244])return !flying&&x>700?[792,160]:flying&&x>620?[600,120]:[584,72];
 if(!f.chest906972){
  if(x>460)return flying?y<208?[524,216]:[392,224]:[544,176];
  if(x>210)return [184,160];
  if(flying)return [184,120];
  return dig([[88,152],[88,168],[88,184]])||[88,200]
 }
 if(!f.pair3){
  if(flying)return y<220?[232,230]:y<350?[232,362]:[166,362];
  return y<240?[184,160]:[72,328]
 }
 if(!f.chest906964){
  if(x>300&&y>580)return [328,680];
  return y<405&&!flying?[168,416]:y<490?[248,504]:[232,872]
 }
 if(!f.pair2)return [376,712];
 if(!f[246])return [488,920];
 if(!f.pair5){
  if(x>820)return [824,744];
  if(flying)return [688,916];
  return y<810?[616,816]:dig([[744,920],[760,920]])||[776,920]
 }
 return y>660&&!flying?[904,672]:y>600?[840,584]:[776,408]
}
