'use strict';
// Return local USA pixels. A room may be entered several times from
// opposite sides. Use the live fixtures and puzzle flags.
function guideShrinePalace(){
 const x=hero.position.x*16,y=hero.position.z*16;
 const point=o=>o?[o.position.x*16,o.position.z*16]:null;
 if(isShrineRoom()){
  const d=dungeon,f=flag,upper=shrineLayer===2;
  const find=(kind,test)=>point(fixtures.find(o=>o.kind===kind&&o.visible&&!o.used&&(!test||test(o))));
  const edge=to=>{const e=terrain.edges.find(e=>e.to===to);return e?[e.x,e.y]:null};
  const button=n=>find('switch',o=>switchFlag(o.record)===n);
  const object=(kind,u,v)=>find(kind,o=>o.position.x*16===u&&o.position.z*16===v);
  const lily=()=>find('lily');
  // Keep the objective on a living enemy and follow the part Link can
  // actually hit. Reacquire it after each defeat or encounter restart.
  const enemy=()=>shrineFight.enemies.filter(e=>e.hp>0).reduce((a,b)=>
    !a||distance(b.position)<distance(a.position)?b:a,null);
  switch(room){
   case 'shrine':
    if(d.earth)return [168,268];
    if(d.jar&&f(84)&&!f(79))return find('warp',o=>o.record.to==='d1');
    if(f(63))return f(74)?[264,104]:[72,104];
    return object('statue',168,72)||edge('d16');
   case 'd16':
    return find('switch',o=>!f(o.record.flag))||find('chest')||find('lockedDoor')||edge('d10');
   case 'd10':return find('lever')||(x<80||y<80&&x<224?edge('d6'):find('mushroom'));
   case 'd6':
    if(!f(22))return button(22);
    if(!f(21)){
     if(x>150&&y>170)return [280,264];
     return object('statue',56,184)||button(f('westA')?'westB':'westA')
    }
    // Releasing the vines opens the northwest hatch. Roll to the
    // southwest for the first key, then northeast for the locked door.
    if(!d.barrel)return [184,136];
    if(y>210)return f(39)?[184,264]:edge('d5');
    return d.jar||!f(39)?[280,136]:find('lockedDoor')||edge('d7');
   case 'd32':{
    const angle=!f(21)?160:d.jar?286:!f(39)?72:240;
    if(abs(d.angle-angle)>(d.jar?6:16))return [120,d.angle>angle?20:136];
    if(d.jar)return [terrain.hole.x,terrain.hole.y];
    return find('hatch',o=>o.record.rects&&angle>=o.record.minAngle&&angle<=o.record.maxAngle)
   }
   case 'd5':
    if(d.jar&&x>154&&y<120)return find('piece')||edge('d0');
    if(upper||y<78)return find('bigChest')||[120,254];
    if(f(39))return y<176?find('mushroom'):edge('d6');
    return y>176?find('mushroom'):edge('d3');
   case 'd3':return f(39)?edge('d5'):f('bridge')?edge('d4'):find('pushPot');
   case 'd4':
    if(!f('twins'))return find('statue',o=>o.position.x<8?!f('twinA'):!f('twinB'));
    if(x>112&&x<160&&y>=80)return find('chest')||object('statue',168,104)||object('statue',184,104)||edge('d3');
    if(x>168)return object('statue',168,104)||object('statue',184,104)||find('chest')||edge('d3');
    return find('chest')||edge('d3');
   case 'd7':
    if(f(47))return edge('d2');
    if(y<168)return object('mushroom',200,136);
    if(!f(45))return button(45);
    return y<260?object('mushroom',72,216):edge('d9');
   case 'd9':{
    if(f(47)||f(46)&&x<144)return edge('d8');
    const clear=fixtures.some(o=>o.kind==='statue'&&o.position.x>10);
    return find('statue',o=>clear?o.position.x<10:o.position.x>=7)||edge('d8')
   }
   case 'd8':return !f(47)?point(enemy())||[136,88]:find('key')||edge('d7');
   case 'd2':return upper?[200,130]:edge('d1');
   case 'd1':
    if(upper)return find('piece')||find('warp');
    if(!f(28))return button(28);
    if(!d.jar)return find('lockedDoor')||edge('d0');
    return !f(84)?button(29):edge('d6');
   case 'd0':{
    if(d.miniboss){
     if(!d.jar)return find('bigChest');
     if(!f(82))return !f(26)?[200,184]:edge('d5');
     return !f(25)?[232,152]:[264,152]
    }
    const worm=enemy();
    return point(worm?.state==='stagger'||worm?.state==='open'?worm.tail:worm)||[144,120]
   }
   case 'd20':
    if(f(65)){
     if(!inLily())return x>160?lily():find('lockedDoor')||edge('d17');
     return y>99?[352,80]:[126,80]
    }
    if(!inLily())return lily();
    if(x<170&&y<296)return [120,316];
    return y>180?(x<342?[352,316]:[352,152]):[460,152];
   case 'd21':
    if(!inLily())return f(68)?lily():find('pushPot');
    if(!f(68))return [104,120];
    if(f(65))return y<128?[200,152]:[4,152];
    return x<176?[200,152]:[200,4];
   case 'd18':{
    if(!lily())return [200,40];
    if(inLily()){
     if(f(65))return x<148?[168,136]:y<160?[168,184]:x<240?[264,184]:[264,236];
     if(f(67))return x>188?[168,168]:y>144?[168,136]:[120,136];
     return [264,168]
    }
    if(f(65))return lily();
    if(f(67))return x<128&&y>=128?find('chest'):lily();
    // Move the right stone north before moving the left one east.
    const stone=u=>find('block',o=>o.slot&&!d.objects[o.slot]&&o.position.z===7.5&&o.position.x===u);
    return stone(16.5)||stone(15.5)||find('bigChest')||find('pushPot');
   }
   case 'd17':
    if(f(63))return f(62)?find('warp'):button(62);
    if(x<112)return y>96?[72,120]:[152,56];
    if(x>248)return [264,120];
    return y<90?[296,56]:find('bigChest');
   case 'd23':
    if(!f(63))return x<168?[72,104]:[264,104];
    if(x>=224)return find('mushroom');
    if(y>111){
     if(x<80)return object('block',72,168)||find('chest')||[72,104];
     return x<112?[168,200]:find('mushroom')
    }
    return find('bossDoor')||[168,4];
   case 'dBoss':{
    if(d.boss)return find('element')||find('heart')||find('warp');
    const chu=enemy();
    return point(chu?.state==='down'?chu.head:chu)||[136,104]
   }
  }
 }
 if(!palace.here())return null;
 const p=dungeon.palace;
 if(!p)return null;
 const f=palace.flag,upper=dungeon.sky?.layer===2,clones=sanctuary.clones.length===2;
 const chest=k=>point(palaceItems.chests.find(b=>b.a.visible&&(k===undefined||b.e.paramA===k))?.o);
 const block=(u,v,l=1)=>p.puzzles?.blocks?.[l+'_'+((v>>4)*W+(u>>4))];
 const firstBlock=(tiles,l)=>tiles.find(([u,v])=>block(u,v,l)===undefined);
 const cloud=(u,v)=>[u,v-36*(p.motion?.step?.[1]||0)];
 const split=(panels,finish)=>clones?finish:
  panels.find(([u,v])=>!dungeon.sanctuary?.lit?.includes((v>>4)*W+(u>>4)))||finish;
 if(room==='h113_0')return guideGyorg(p.gyorg,split);
 const supply=palacePuzzles.bombSupply();
 if(supply)return supply.slice(1);
 if(palaceEnemies.fighting()){
  let best=Infinity,foe;
  for(const a of palaceEnemies.actors){
   if(!a.owner||!(a.hp>0))continue;
   const score=distance(a.p)+(a.o.visible?0:W+H);
   if(score<best){best=score;foe=a}
  }
  if(foe)return [foe.p.x*16,foe.p.z*16]
 }
 switch(palaceROM.rooms[room].no){
  case 49:
   if(p.wind)return [616,88];
   return f(134)?[472,88]:f(132)?[520,88]:[376,4];
  case 48:
   if(y<124){
    if(f(0x8000))return [280,56];
    if(x>368&&y<85)return [376,4];
    return split([[120,40],[136,40],[152,40]],[376,104])
   }
   if(x>315)return f(0x8000)?[296,168]:[392,264];
   if(x>176)return f(0x8000)?[248,280]:[72,216];
   return !f(0x8000)?[72,168]:[152,60];
  case 46:return y>500?[136,520]:y>180?[136,180]:[4,152];
  case 45:
   if(p.cape&&y<250){
    if(!upper)return chest(118)||[272,108];
    return f(118)?[4,216]:x<192?[216,216]:[272,96]
   }
   return x>392?[376,354]:!upper?[374,424]:x>114?[88,376]:y>250?[88,216]:[4,216];
  case 44:
   if(p.cape)return cloud(320,224);
   if(f(112))return chest(116);
   if(upper)return [440,248];
   if(x<192)return f(0x800a)?[120,232]:[120,360];
   if(!f(0x800a)&&roadItems.count&&!roadItems.holding)return [184,408];
   if(y<390&&x>=336&&f(0x800a))return [376,392];
   return y<330&&f(0x800a)?[312,376]:[296,360];
  case 33:
   if(!f(133))return x<430?[440,186]:x<540?[562,186]:[716,185];
   if(y<320)return cloud(128,224);
   if(upper)return x>500?[576,384]:x>170?[240,384]:[74,248];
   return x>320?[432,396]:[104,384];
  case 34:
   if(!f(103)&&!f(0x8004))return firstBlock([[40,184],[56,168],[72,152],[104,152]])||
    split([[104,200],[136,200],[168,200]],[136,330]);
   if(upper)return [4,424];
   if(y>390)return [280,424];
   return x<365?(y>230?[296,184]:[410,144]):[354,444];
  case 22:{
   const moved=block(120,152,2);
   if(moved?.[0]<=4.5)return [88,316];
   if(upper)return [16*(moved?.[0]??8.5),168];
   if(y<160&&x<240)return split([[216,72],[216,88],[216,104]],[248,104]);
   if(y<245&&x>=240)return x<370&&y<160?[394,104]:[366,284];
   return [232,248]
  }
  case 24:
   if(upper)return [236,568];
   if(y<96&&block(184,72)===undefined)return [184,72];
   return y<140?[88,164]:y<255?[184,266]:y<334?[88,342]:y<504?[168,524]:[176,588];
  case 25:
   if(y<200)return cloud(352,152);
   if(!upper)return x<260?[208,256]:[400,256];
   return x<170?[96,256]:x<360?[304,256]:[476,256];
  case 26:
   if(f(89))return x>150?[184,72]:f(83)?[4,72]:[24,72];
   if(tiny){
    if(x>264){
     if(y<207)return [424,216];
     for(const [u,v] of [[424,232],[424,248],[424,264],[392,264],[392,232],[376,216],
      [360,232],[344,232],[344,216],[328,232],[312,216],[296,232]]){
      if(u<=x+16&&palace.potAt(u/16,v/16))return [u,v]
     }
    }
    return [88,4]
   }
   if(x<158)return upper?[112,240]:[136,72];
   return f(82)?[392,72]:split([[296,88],[296,56],[328,72]],[328,80]);
  case 32:
   if(tiny)return [184,4];
   if(x<160&&y<112)return [136,4];
   if(!f(88))return y<50?[184,76]:[104,72];
   return f(89)?[236,56]:[200,56];
  case 29:return tiny?[184,120]:x>152?[184,156]:[4,72];
  case 23:return x<140?[176,216]:[176,316];
  case 20:return x>80&&y>126?[56,162]:[4,72];
  case 19:
   if(x<85)return [48,4];
   if(y<114&&x>194)return [152,104];
   if(y<220)return firstBlock([[136,104],[152,120]],2)||[408,184];
   return [80,264];
  case 17:return [64,4];
  case 15:
   // The north bridge out of 18 runs beneath the grate, on the heart's
   // plane. The eastern chest can only be reached on the grate itself.
   if(!upper&&y>=248&&x>=400&&x<448)return f(128)?[424,316]:[424,276];
   if(upper&&y>=248&&x>330)return chest(71)||[264,276];
   if(x<174)return y<60||x>68?[238,145]:cloud(48,144);
   if(x<492)return y<70||x>420&&y<230?[592,192]:cloud(400,192);
   return cloud(640,192);
  case 2:return [120,220];
  case 8:
   if(p.bigKey)return f(66)?[120,316]:[120,280];
   return !f(65)?[120,168]:f(63)?[4,88]:[40,88];
  case 7:
   if(p.bigKey)return [236,88];
   if(f(62))return f(60)?[120,4]:[120,40];
   if(!f(129))return [4,88];
   if(y>240)return f(61)?[128,136]:[184,440];
   return chest(62);
  case 6:
   if(y>240)return [236,408];
   if(f(59))return [4,88];
   if(!f(0x8002))return point(palace.potAt(4.5,8.5)||palace.potAt(4.5,7.5))||[72,104];
   return split([[152,72],[184,72],[184,104]],[104,104]);
  case 5:return y>255?[236,408]:!f(56)?[72,56]:[128,392];
  case 1:return chest(52)||[120,156];
  case 10:return [120,184];
  case 12:return f(126)?[120,4]:[120,116];
  case 47:return [120,24];
  case 50:
   if(y<130&&upper)return chest(122)||[360,152];
   return chest(121)||[184,216];
  case 40:return f(122)?[120,156]:[72,4];
  case 37:return [236,72];
  case 38:return [120,72];
  case 35:
   if(!f(105))return split([[136,40],[168,40],[200,40]],[136,204]);
   if(!f(111))return [4,184];
   return f(106)?[236,72]:[216,72];
  case 43:return chest(111)||(upper?[120,56]:[236,184]);
  case 36:{
   if(!palaceMotion.gliding())return x<160?[88,208]:[344,4];
   const next=palaceMotion.winds.find(a=>a.e.x>x+4);
   return next?[next.e.x,next.e.y]:[344,64]
  }
  case 42:return [56,56];
  case 28:return chest(87)||[4,72];
  case 27:return f(84)?[72,156]:[120,20];
  case 30:return [184,56];
  case 21:
   if(x>=160&&x<208&&y<96)return f(128)?[144,72]:[184,4];
   if(x<128&&y<100&&!f(128))return block(120,72)===undefined?[120,72]:[184,72];
   if(y<130&&x>580&&!f(134))return f(77)?[680,72]:[616,72];
   if(y<130&&x>480&&x<576)return f(74)?[536,4]:[536,24];
   if(y<98&&x>=304&&x<496)return chest(79)||[296,72];
   if(y>=98&&y<192&&x>408&&x<464&&!f(76))return [440,56];
   if(f(76)&&!f(79))return x>375?(y<230?[428,246]:[296,248]):y>106?[296,72]:[472,56];
   if(!f(80)||!f(81))return [408,248];
   if(x<352)return x<292||y<230?[312,248]:[440,248];
   return [536,216];
  case 13:return f(69)?[236,56]:[216,56];
  case 14:return f(70)?[4,88]:[24,88];
  case 11:
   if(f(53))return [56,72];
   return !f(67)?[120,56]:!f(68)?[120,72]:[56,4];
  case 9:return f(0x8000)?[56,156]:firstBlock([[72,56],[56,56]])||(f(53)?[56,156]:[56,4]);
  case 3:
   if(x>480)return f(55)?[584,98]:[716,88];
   if(x<240)return chest(53)||[56,156];
   return f(54)?[360,4]:[360,40];
  case 16:
   if(x>500||!f(55)&&x>=405&&y>=220&&y<280)return f(55)?[420,264]:cloud(552,256);
   if(x>=296)return cloud(360,256);
   if(!f(73)&&x>=192&&x<=240&&y>=288)return block(232,296)===undefined?[232,296]:chest(73);
   return firstBlock([[280,248],[280,280],[280,264]])||cloud(360,256);
  case 0:
   if(!p.boss)return x<432&&y>288?[472,360]:[472,200];
   return !p.wind?[472,200]:p.heart?[440,264]:[504,264];
  // Optional rooms reached through side doors and floor openings.
  case 4:return chest(55)||[4,88];
  case 18:return f(128)?[184,156]:[184,4];
  case 31:return f(110)?[236,104]:[120,112];
  case 39:return f(107)?[168,156]:[96,56];
  case 41:return f(109)?chest(110)||[236,104]:[120,72];
 }
 return null
}

function guideGyorg(g,split){
 const center=[512,528];
 if(!g||!g.hp||g.phase<0)return center;
 if(g.phase&1){
  const m=g.male;
  if(!m?.rideable)return center;
  const [u,v]=m.eye?gyorgROM.maleEyes[m.heading*4+Math.log2(m.eye)]:[0,0];
  return [m.x+u,m.y+v]
 }
 if(!g.mask)return center;
 const n=g.orientation,eyes=gyorgROM.eyes.slice(n*8,n*8+8);
 const open=eyes.filter((_,i)=>g.mask&(1<<i));
 // Match Link to the eye whose neighbors are aligned with the two copies.
 const row=open.filter(([u,v])=>sanctuary.clones.every(c=>
  open.some(([a,b])=>a===u+16*c.dx&&b===v+16*c.dz)));
 const gap=([u,v])=>hypot(sky.X()-u,sky.Y()-v);
 const eye=(row.length?row:open).sort((a,b)=>gap(a)-gap(b))[0]||center;
 if(g.mask===255)return eye;
 // The split panels are four tiles behind the matching eyes on each turn.
 const panels=[];
 for(const i of [4,1,2,7])if(g.mask&(1<<i)){
  const [u,v]=eyes[i];
  panels.push([u+[0,-64,0,64][n],v+[64,0,-64,0][n]])
 }
 return split(panels,eye)
}
