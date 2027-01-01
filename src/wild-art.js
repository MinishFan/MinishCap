'use strict';
// Visual geometry only. Room PNGs are kept for the comparison page.
const wildArt=(()=>{
 const put=(...args)=>roadModel(...args);
 function lamp(x,z){
  put('StonePillar',x,z,.54,.73,.54);
  put('ObjDungeonStandLamp',x,z,.69,1.12,.68,.59);
  palaceArt.lampRim(x,z,groundBase(x,z)+.59,1.08);
  shrineFire(active,x,1.64,z,.79)
 }
 const post=(x,z,h=.8,d=.28,y=-.04)=>put('WoodFenceSingle',x,z,d,h,d,y);
 function rail(x,z,u,v,h=.48,r=.115){
  const p=post(x,z,hypot(u-x,v-z),r,h);
  p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(u-x,0,v-z).normalize());return p
 }
 // Walkways start at tiles 784/942. Flood each of their eight islands
 // through the contiguous ground on that terrace, stopping at cliff faces.
 // Give the worn cap the same headroom as the Town underpass.
 const deckHeight=2.46;
 let islands;
 function terraces(){
  islands=new Float32Array(W*H);
  const surface=new Set([9,63,112,115,134,353,784,942,1083]),queue=[];
  for(let i=0;i<landTypes.length;i++)if(landTypes[i]===942)queue.push(i);
  while(queue.length){
   const i=queue.pop();if(islands[i]||!surface.has(landTypes[i]))continue;
   islands[i]=deckHeight;
   queue.push(i-1,i+1,i-W,i+W)
  }
  // The northwest lip above the first current has no span of its own.
  for(let y=2;y<=8;y++)for(let x=14;x<=27;x++){
   if(x<22||y<=4)islands[y*W+x]=deckHeight
  }
  for(let i=0;i<landTypes.length;i++){
   if(landTypes[i]===458){islands[i]=deckHeight*.72;islands[i+W]=deckHeight*.24}
  }
 }
 function height(id,x,z){
  if(id==='ranch'){
   // The top pasture continues across the narrow Minish plank (1146)
   // to the crack. Its elevated east bank ends before the digging cave.
   if(z===2&&x>=26&&x<=35||z===1&&x===35)return .67;
   if(z<5&&x<=8||z<5&&x>=13&&x<26||z<9&&x>=13&&x<20)return .67;
   // The high pasture wraps around the two gullies. Its west spur
   // reaches the cave, while the path behind its east rim stays low.
   if(x>=9&&x<40&&z>=(x>=39?15:x>=29||x>=14&&x<17?14:13)){
    const end=x<12?23:x<17?26:x<22||x===29||x===30?19:22;
    if(z<end)return .78
   }
   // The southern road passes *between* two different bluffs.
   if(z>=47&&(x>=5&&x<16&&z<52||x>=23&&x<37&&z<(x<27?51:54)))return .62
  }
  if(id==='lake'){
   // The Ocarina lands on top of the Minish stump terrace. Its north
   // and west faces drop to the boardwalk road and the ranch exit.
   if(x>=8&&x<14&&z>=25&&z<34)return 1.39;
   if(x>=7&&x<14&&z>=24&&z<34)return .67;
   // The boardwalk links the upper banks. The road at the foot of
   // the east stairs and the water alongside it are on the lower bank.
   if(x>=7&&x<23&&z<14||x>=23&&x<28&&z<8||
      x>=10&&x<13&&z>=14&&z<20||x<15&&z>=20&&z<24)return .65;
   if(x<7&&z>=24&&z<31)return .65*(31-z)/7
  }
  if(id==='wilds')return islands[z*W+x]||0;
  return 0
 }
 // Use the same wood grain across the join between boards. Only the
 // colours change at the room edge and under each lamp. The planks
 // stay on the original floor plane, below all walking overlays.
 function boards(top,id,x0,z0,x1,z1,tint,lamps){
  const tree=id==='syrup',east=id==='ranchEast',frame=id==='ranchHouse'||east||id==='shoeShop';
  const right=id==='ranchHouse'?11.42:13.33;
  const shade=(x,z)=>{
   let light=0;
   for(const [u,v] of lamps)light=Math.max(light,Math.max(0,1-((x-u)**2+(z-v)**2)/14)**2);
   const rim=tree?1.7*(1-((x-7.5)/5.2)**2-((z-5)/4.3)**2):
    frame?Math.min(x-1.42,z-1.13,right+.24-x,8.65-z):Math.min(x-x0,z-z0,x1-x,z1-z);
   const inside=Math.min(1,Math.max(0,rim*.68));
   return .12+inside*(.95+1.5*light)
  };
  for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){
   const u=Math.min(x1,x+1),v=Math.min(z1,z+1);
   const straw=east&&x>=6&&x<13&&z<5;
   top(straw?'flameSand':'wood',x,z,u,v,0,straw?0xffbe66:tint,4,null,
    [shade(x,z),shade(x,v),shade(u,v),shade(u,z)])
  }
 }
 function floor(id,{top,skirt,block,quad}){
  if(wildRoute.outside(id))return false;
  function rug(x,z,w,d,c,border,base=0){
   const r=x+w,b=z+d;
   top('paving',x,z,r,b,base+.012,border,2,null,[1.55,1.8,1.8,1.55]);
   top('paving',x+.09,z+.09,r-.09,b-.09,base+.02,c,3,null,[.86,1.34,1.34,.86]);
   for(let j=0;j<w-.29;j+=.3)for(const y of [z+.13,b-.2])
    top('ceramic',x+.13+j,y,x+.22+j,y+.06,base+.024,border)
  }
  if(id==='ranchCave'){
   // The blank area southwest of the switch chamber is outside the
   // cave. End both the sand and its backing at the enclosing rock.
   const light=cavernLight(id);
   for(let i=0;i<landTypes.length;i++){
    const x=i%W,z=Math.floor(i/W),t=landTypes[i];
    if(t===784)continue;
    if(groundCodes[i]===15&&t!==115&&t!==116&&!(t>=874&&t<=881)){
     top('earth',x,z,x+1,z+1,-.08,0x806544);
     continue
    }
    top('flameSand',x,z,x+1,z+1,0,0xe6c591,5,null,light(x,z));
    if(t===11)passageArt.wallDust(quad,x,z,0xc28355);
    if(t===789){
     top('stone',x+.02,z+.02,x+.98,z+.98,.024,0x194765);
     top('ceramic',x+.08,z+.08,x+.92,z+.92,.029,0x5efadf);
     top('stone',x+.26,z+.26,x+.74,z+.74,.03,0x3086aa)
    }
   }
   return true
  }
  if(id==='shoeBench'){
   top('wood',0,0,W,H,0,0xe9a861,7,null,[.55,1.22,1.22,.55]);
   rug(.72,4.7,18.5,12.25,0xdf8743,0x82411f);
   // The pattern sheet rests on top of the leather, including its
   // edging. The two inlays must never share a depth plane.
   rug(4.05,5,12.6,6.6,0xfff0c8,0xffbe61,.014);
   for(let i=0;i<5;i++)top('wood',16.6,17+i*.58,18.4,17.4+i*.58,.033,0x994818);
   return true
  }
  const right=id==='ranchHouse'?11.42:13.33;
  boards(top,id,0,0,W,H,id==='syrup'?0xa5776e:0xfedcaf,
   id==='syrup'?[[3.5,5.5],[11.5,5.5]]:[[1.67,4.54],[right,4.54]]);
  if(id==='syrup'){
   rug(3.2,3.2,8.6,3.52,0xbd6ee4,0xffdc89);
   rug(6,1.25,3,2.4,0x8cdfa9,0xecd36c)
  }else if(id==='shoeShop'){
   top('carpet',2,2,13,8,.009,new T.Color(1.24,2.24,1.76),3,null,[.8,1.28,1.28,.8]);
   rug(4.28,1.4,4.6,5,0xec4066,0xffd18a);
   rug(9.12,3,2.3,1.81,0x638fa5,0xffd68c)
  }else if(id==='ranchHouse')rug(1.7,1.27,6.1,3.5,0xd13d42,0xffcd6e);
  return true
 }
 function frame(id){
  const shop=id==='shoeShop',east=id==='ranchEast';
  const right=id==='ranchHouse'?11.42:13.33;
  const left=1.67,back=1.39,front=8.43,high=shop?1.82:east?1.29:1.53;
  const color=shop?0xfbc478:east?0xd5935d:0xefad66;
  // Fit each LA panel between its posts. Repeating fixed-length panels
  // left false doorways beside the stairs and overran the shop corner.
  const wall=(x,z,w,h,turn=0)=>finishHomeWall(put('HomeWall',x,z,w,h,.49,-.05,turn,color));
  const sill=(a,b)=>wall((a+b)/2,front,b-a,.48,pi);
  wall((left+right)/2,back,right-left,high);
  rail(left,1.77,right,1.77,.12,.43);
  // Carry the boards into the side transfer. The west doorway of the
  // stable and the east doorways of the shop and ranch are a tile wide.
  for(const z of [4.76,6.24])rail(east?0:right,z,east?left:W,z,.09,.43);
  for(const x of [left,right]){
   const span=(a,b)=>wall(x,(a+b)/2,b-a,1.17,x===left?pi/2:-pi/2);
   if(x===(east?left:right)){
    span(back,4.61);span(6.39,front)
   }else span(back,front);
   for(const z of [back,4.54,6.44,front])shadeCavernWall(post(x,z,z===back?high+.09:z===front?.84:1.49,.46));
   shrineBeacon(x,4.54,1.45)
  }
  if(shop)sill(left,right);
  else{
   // The two small passages are centred at (56,128) and (200,128).
   // Recess the dark opening behind the sill so tiny Link stays visible.
   const x=east?7.5:6.5,v=east?12.5:3.5;
   if(east){
    sill(left,x-.82);sill(x+.82,v-.4);sill(v+.4,right)
   }else{
    sill(left,v-.4);sill(v+.4,x-.82);sill(x+.82,right)
   }
   for(const n of [-1,1]){
    post(x+n*.82,8.43,1.16,.41);
    rail(x+n*.74,8.43,x+n*.74,H,.11,.44)
   }
   put('PanelUpstairs',x,8.87,1.55,.09,1.79,-.025);
   put('ObjCaveRock',v,8.51,.94,.18,.67,-.03,0,0x291e21)
  }
  if(!east){
   const z=shop?3:6;
   put('ObjBigPot',3,z,1,1.11,1,0,0,0x68979a);
   put('LAGrassSingle',3,z,.72,.28,.7,1.01,0,0x99ff66)
  }
 }
 // The leather and paper are thin overlays. A rolled edge marks where
 // the work surface actually ends without adding any walking height.
 function benchEdges(){
  const roll=(x,z,u,v)=>rail(x,z,u,v,.078,.43);
  const closed=groundCodes[5*W+4]===15;
  if(closed){
   roll(3.96,5.75,7.24,5.75);roll(12.76,5.75,16.51,5.75)
  }
  else{
   roll(3.8,4.76,7.24,4.76);roll(12.76,4.76,15.46,4.76);
   roll(15.46,4.76,16.7,5.99)
  }
  roll(3.76,closed?5.76:4.76,3.76,9.76);
  roll(3.76,9.76,2.25,9.76);roll(2.26,9.76,2.26,13.47);
  roll(.76,14,.76,17.22);
  roll(16.74,5.92,16.74,7);roll(17.23,7,17.23,9);
  roll(16.74,9,16.74,10.76);roll(16.74,10.76,19.24,10.76);
  roll(19.24,10.76,19.24,17.22);
  for(const x of [16.74,18.26])roll(x,16.54,x,H);
  if(closed)roll(16.55,16.25,18.45,16.25);
  // Pegged shoe trays follow the same active pairs as the quest. Never
  // leave the outline of a removed pair across the helpers' route.
  for(const e of wildROM.entities.shoeBench)if(e.kind==='object'&&e.subtype===124){
   const x=e.x/16,z=e.y/16;
   if(!bootsQuest.benchBlocked(x,z))continue;
   const w=(e.type?3:3.25)-.23,d=(e.type?1:2)-.23;
   for(const s of [-1,1]){
    roll(x-w,z+s*d,x+w,z+s*d);
    roll(x+s*w,z-d,x+s*w,z+d)
   }
  }
 }
 function indoors(id){
  if(id==='ranchCave'){
   // Keep the natural rock crowns and the lanterns over the upper stair.
   // A narrow sandstone foot closes the dark gaps under the boulders.
   const solid=i=>groundCodes[i]===15&&!(landTypes[i]>=874&&landTypes[i]<=881)&&
    ![115,116,784].includes(landTypes[i])&&!(i%W===3&&i<2*W);
   for(let z=0;z<H;z++)for(let x=0;x<W;x++){
    const i=z*W+x;if(!solid(i))continue;
    const back=z>0&&!solid(i-W),front=z+1<H&&!solid(i+W);
    const side=x>0&&!solid(i-1)||x+1<W&&!solid(i+1);
    const torch=z===1&&(x===2||x===4),rise=torch?.53:back?.45:front?.98:side?.76:.59;
    const lip=put('ObjDungeonCollapseTileLv01',x+.5,z+.5,.964,rise*.49+.07,.964,-.093);
    entranceStone(lip,6);stoneFinish(lip.children[0],'slate');
    const tint=back?0xd39b69:front||side?0xffbf89:0xb57d4f;
    cavernWallRock('ObjCaveRock',x+.5,z+.5,1.24,rise*.77+.079*cos(i*2.7),1.24,rise*.21,i*.43,tint)
   }
   put('PanelUpstairs',3.5,1.32,1.16,.327,1.92,-.077);
   for(const x of [2.4,4.63])put('StonePillar',x,1.73,.54,.71,.54);
   put('PanelDownstairs',10.5,14.8,1.06,.31,1.57,-.09);
   return
  }
  if(id==='shoeBench'){
   benchEdges();
   for(const [x,z,r] of [[1.63,7.24,1.4],[1.48,10.43,1.18],[1.03,12.76,.25]])
    put('ItemPegasusBoots',x,z,2.19,1.34,1.85,.029,r,z>12?0x89b0ca:0xf9a459);
   for(const z of [5.06,7.19,9.34]){
    post(17.91,z,1.09,1.4);
    put('ObjHousePot',17.91,z,1.17,.71,1.12,.75,0,z>8?0xff3146:0xfccc74)
   }
   // Keep the ledger on the solid left margin, clear of the helpers.
   put('ObjBook',2.92,8.84,1.94,.17,1.24,.039,.08);
   put('ObjWoodenBox',1.22,5.21,1.3,1.11,1.3);
   put('TownLedger',1.22,5.21,1.19,.25,.89,1.11,-.16);
   put('TownEnvelope',3.04,8.84,.93,.057,.59,.22,-.15);
   // The edge of the workbench stops on the two blocked quarters
   // beside the ladder. Keep the centre slot and helpers unobstructed.
   rail(.4,17.23,16.67,17.23,.09,.43);rail(18.33,17.23,19.65,17.23,.09,.43);
   for(const x of [16.67,18.33])shadeCavernWall(post(x,17.1,.36,.29));
   put('PanelDownstairs',17.5,18.48,1.43,.16,2.8,.019);return
  }
  if(id==='syrup'){
   for(let i=0;i<30;i++){
    // Keep the side logs behind the torch bases and out of the
    // half-tile lanes immediately north of them.
    const a=2*pi*i/30,x=7.5+5.22*cos(a),z=5+3.99*sin(a);
    if(z>7.72&&abs(x-7.5)<1.3||z<2&&abs(x-7.5)<2)continue;
    const h=(z>7.5?.68:z>6?.96:z>4?1.23:1.53)+.13*cos(i);
    shadeCavernWall(put('WoodFenceSingle',x,z,1.43,h,1.43,-.04,0,0xe9d2b4));
    if(i%3===0)put('ShrineIvy',x,z,1.29,.57,1.17,h-.19,i,0x92e4b7)
   }
   for(const x of [3.5,11.5])lamp(x,5.5);
   put('Drawer',7.5,1.47,3.54,1.27,.85);
   for(const [i,t] of ['WaterBottle','TownPowder','ItemSleepyMushroom','MineralWaterBottle'].entries())
    put(t,6.01+i*.61,1.52,.44,.58,.41,1.27,.5*i);
   put('TownCauldron',8.73,1.51,.92,.79,.78,1.27);
   // Before fusion 20 the mushroom sits on the rug. Only the red
   // potion's furniture record adds a second solid counter.
   put('MarketTable',5.5,4.5,1.94,.84,.96);
   if(townFusion.done(20))put('MarketTable',9.5,4.5,1.94,.84,.96);
   put('WaterBottle',5.5,4.5,.64,.78,.68,.84);
   for(const s of [-1,1]){
    rail(7.5+s*.75,8.23,7.5+s*.75,H,.12,.46);
    rail(7.5+s*2.59,8.32,7.5+s*4.62,6.29,.15,.51);
    rail(7.5+s*2.61,1.66,7.5+s*4.62,3.67,.16,.51)
   }
   put('PanelUpstairs',7.5,8.7,1.45,.07,2,-.01);return
  }
  frame(id);
  if(id==='shoeShop'){
   // The two runs of top-layer furniture flank the cobbler. Leave
   // the north end of the left bench recessed by the resizing pot.
   put('Drawer',11,2.4,3.97,1.31,1.18);
   put('ItemPegasusBoots',10.16,2.46,1.04,.68,.67,1.29,.35);
   put('TownLedger',11.4,2.4,.84,.16,.68,1.31,-.23);
   put('TownPlant',12.46,2.4,.72,.95,.73,1.31);
   put('MarketTable',4.5,4.65,2.69,.77,1,0,pi/2);
   put('WorkshopTools',4.49,4.28,.8,.71,.67,.77,pi/2);
   put('TownBook',4.53,5.48,.57,.19,.68,.77,-.32);
   put('Drawer',4.82,2.56,.34,.81,1.44);
   // The resizing pot deposits tiny Link under the left display.
   // Keep the landing clear and mark the solid foot below it.
   rail(4.24,3.02,4.24,3.42,.14,.42);
   put('MarketTable',8.5,4,3.99,.77,1,0,-pi/2);
   for(const z of [2.67,3.9,5.13]){
    put('ItemPegasusBoots',8.5,z,.55,.68,.8,.776,-.24)
   }
   // Rem's hands reach pixel 73 when he nods off. Keep the table face
   // below them and the south edge beside the fixed ladder at y=91.
   put('MarketTable',6.5,5.08,2.99,.77,.94);
   put('ObjBook',5.49,5.1,.76,.15,.58,.78,.24);
   rail(4.98,5.76,6.94,5.76,.11,.43);
   rail(7.56,5.76,8,5.76,.11,.43);
   put('PanelUpstairs',7.25,5.69,.61,.49,.62);
  }else if(id==='ranchHouse'){
   for(const x of [3,6])put('ObjBed',x,3.25,1.96,.97,2.48);
   for(const x of indoorFurniture.cabinets[id])put('HomeShelf',x/16,2.5,1.46,1.18,.92);
   put('PotFlowers',7.75,2.5,.72,.59,.65,1.18)
  }else{
   // Only the south half of the stable's fence row is solid.
   for(let i=0;i<5;i++)shadeCavernWall(post(8.5+i,5.75,.71,.42));
   rail(8.06,5.75,12.94,5.75,.47,.16);
   rail(8.06,5.75,12.94,5.75,.13,.36);
   // Match the milk and feed stores to the stable's seven object records.
   // The open aisle in front stays clear for Talon and the cow.
   for(const e of wildROM.entities[id])if(e.kind==='object'&&e.subtype===77){
    const x=e.x/16,z=e.y/16;
    if(e.type===18)put('MilkBottle',(e.x>>4)+.5,z,.76,1.06,.74);
    if(e.type===19){
     put('TownSack',x,z,1.91,.79,.91,0,0,0xffd681);
     for(const dx of [-.47,.47])put('LAGrassSingle',x+dx,z,.78,.26,.7,.55,dx,0xffb027)
    }
    if(e.type===17){
     put('HomeBucket',x,z,1.41,.48,.92);
     put('LAGrassSingle',x,z,1.37,.41,.8,.36,0,0xffc15a)
    }
   }
   // A narrow serving board on the south face of the rear rail keeps
   // the feed sacks clear of the cow and the cross-room path.
   put('MarketTable',9.5,1.52,5.63,.18,.81,1.25);
   for(const x of [7.6,9.3])put('TownSack',x,1.52,.77,.88,.58,1.43,.1);
   put('HomeBucket',11.45,1.52,.78,.62,.63,1.43)
  }
 }
 function bridge(x,z,u,v,width,y=0){
  const length=hypot(u-x,v-z),turn=Math.atan2(u-x,v-z);
  const deck=put('ObjHookBridge',(x+u)/2,(z+v)/2,width,.29,length+.38,y-.195,turn);
  deck.userData.bridge=true;
  for(const s of [-1,1]){
   const ox=s*width*.43*cos(turn),oz=-s*width*.43*sin(turn);
   for(const [a,b] of [[x,z],[u,v]])post(a+ox,b+oz,.78,.22,y-.38).userData.bridge=true;
   rail(x+ox,z+oz,u+ox,v+oz,y+.29,.089).userData.bridge=true
  }
 }
 function foundationHole(x,z,r){
  put('ObjCaveRock',x,z,r*1.41,1.08*r,.59*r,-.14,0,0x0d0a0a);
  for(const side of [-1,1])put('ObjCaveRock',x+side*.65*r,z,.64*r,r,.84*r,-.1,side*.5,0xb8895f);
  put('ObjCaveRock',x,z-.05,1.47*r,.43*r,.79*r,.78*r,0,0xd1a679)
 }
 function opening(x,z,size){
  entrances.stone(active,x,0,z,size,'field')
 }
 // Only the blocked half of 992/993 belongs to the fence. The
 // adjoining half stays usable, including the tight lane by the stable.
 const slats=new Set([132,148,1163,1164,1179,1180,1182,1183]);
 const quay=new Set([1254,1255,1271]);
 function fenceCell(id,t,m){
  return t===992||t===993||t===112&&(slats.has(m)||quay.has(m)||m===149||m===150)
 }
 function fences(id){
  const tiles=new Uint16Array(raw64(terrain.bottom.tiles));
  const vertical=i=>landTypes[i]===992||landTypes[i]===993||
   landTypes[i]===112&&quay.has(tiles[i]);
  const mushroom=i=>id==='lake'&&(tiles[i]===98||tiles[i]===99);
  const horizontal=i=>landTypes[i]===112&&slats.has(tiles[i]);
  const offset=i=>landTypes[i]===993?.25:.75;
  const joints=new Set();
  function stile(x,z){
   const key=x+','+z;if(joints.has(key))return;
   joints.add(key);
   post(x,z,.94,.225);
   post(x,z,.105,.264,.754)
  }
  function section(x,z,u,v){
   // The instancer adds groundBase at each rail's origin. Fit the
   // endpoint to the next post even where the bank changes elevation.
   const rise=groundBase(u,v)-groundBase(x,z);
   for(const h of [.31,.64]){
    const direction=new V(u-x,rise,v-z);
    const bar=post(x,z,direction.length(),.119,h);
    bar.quaternion.setFromUnitVectors(new V(0,1,0),direction.normalize())
   }
  }
  for(let i=0;i<landTypes.length;i++){
   const t=landTypes[i],m=tiles[i];
   if(!fenceCell(id,t,m))continue;
   const x=i%W,z=i/W|0;
   if(vertical(i)){
    const u=x+offset(i);
    if(mushroom(i)){
     for(const dz of [.23,.73])put('ItemSleepyMushroom',u,z+dz,.47,.44+.1*sin(i),.45,-.04,i+dz,0xffae6f);
     continue
    }
    // The stable divider crosses from one blocked half to the next.
    // Join the two runs on their common row, without two parallel rails.
    if(t===993&&landTypes[i-1]===992)continue;
    if(t===992&&landTypes[i+1]===993){
     section(u,z+.5,u+.5,z+.5);stile(u+.5,z+.5);
     section(u+.5,z,u+.5,z+.5)
    }
    const join=j=>vertical(j)&&!mushroom(j)&&offset(i)===offset(j);
    const start=join(i-W)?z:z+.105,end=join(i+W)?z+1:z+.895;
    section(u,start,u,end);
    if(!join(i-W)||z%2===0)stile(u,start);
    if(!join(i+W))stile(u,end);
    continue
   }
   if(horizontal(i)){
    const left=x>0&&horizontal(i-1),right=x+1<W&&horizontal(i+1);
    const start=left?x:vertical(i-1)?x-1+offset(i-1):x+.11;
    const end=right?x+1:vertical(i+1)?x+1+offset(i+1):x+.89;
    section(start,z+.5,end,z+.5);
    if(!left||x%2===0)stile(start,z+.5);
    if(!right)stile(end,z+.5);
    continue
   }
   // The short pairs mark the lip of a drop, with no crossbar.
   posts(x+.5,z+.5)
  }
 }
 function posts(x,z){
  for(const s of [-1,1])post(x+s*.205,z,.74,.30)
 }
 function shoreline(){
  const tiles=new Uint16Array(raw64(terrain.bottom.tiles));
  const david=onCrenelRoad('lake')&&typeof fuserRooms!=='undefined'&&fuserRooms.siblingRecord('lake');
  for(let i=0;i<tiles.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i],m=tiles[i];
   if(t===112&&[115,973,974,989,990].includes(m)){
    // Match the others' stump at David Jr.'s feet. Both decorative
    // shoreline rocks would otherwise project through his legs.
    if(david&&david.x===x*16&&david.y===z*16){
     put('WoodFenceSingle',x,z,.95,.17,.95,-.13);
     continue
    }
    put('ObjCaveRock',x,z,.88,.68,.85,-.22,i,0x829694);
    put('ObjCaveRock',x+.27,z+.21,.46,.39,.45,-.21,i+.6,0xb4bd90)
   }
   if(t===991&&m===75){
    put('Tree2',x,z,3.11,2.88,3.13,.26,i*.43,0x8dbdb2)
   }
   if(t===1082)tunnelSide(x,z,i);
   // The south Minish channel uses the hollow log in entrances.js.
  }
 }
 function tunnelSide(x,z,i){
  // Collision 97 leaves the eastern half for the Minish.
  put('ObjCaveRock',x-.255,z,.48,.68,.91,-.08,0,0xaaa369);
  put('ShrineIvy',x-.24,z,.48,.26,.88,.46,i);
  put('LAGrassSingle',x+.39,z,.21,.23,.71,-.035,0,0xbdca63)
 }
 function ranch(){
  fences('ranch');
  // Fence posts flank the Minish opening. Leave the walking lane clear.
  for(const x of [29.16,30.84]){
   for(const z of [22.25,23.36])post(x,z,.65,.22);
   rail(x,22.25,x,23.36,.5,.13)
  }
  put('BdMarinTarin',21.33,37.75,4.78,3.3,3.91,-.06);
  put('BdUlrira',25.52,37.74,4.9,3.11,3.89,-.06);
  for(const x of [21.5,24.5]){
   put('HomeWall',x,39.32,1.64,1.78,.44,-.05,0,0xc68a50);
   put('ObjCaveRock',x,39.5,1.25,1.49,.28,-.02,0,0x15101a);
   for(const s of [-1,1])post(x+s*.73,39.57,1.71,.19);
   rail(x-.84,39.58,x+.84,39.58,1.65,.24)
  }
  // Both Minish holes fit into the blocked half of the foundation.
  // The active transfers stay at y=632 and Malon stands at y=640.
  for(const x of [316/16,436/16])foundationHole(x,39.25,.46);
  for(const [x,z] of [[15,33],[15,35.45],[18.48,36.16],[15,40],[15,42],[33,36.5],[37,39],[36.4,41],[32,42],[34,42]]){
   const b=put('LAGrassSingle',x,z,1.97,1.55,1.92,-.06,.5*x,0xffdb71);
   b.traverse(o=>{if(o.isMesh)shrineTint(o,0xe3aa49,0x753403)});
   put('LAGrassSingle',x,z,1.31,.91,1.37,.68,z,0xffca59)
  }
  for(const x of [16.79,19.21])post(x,43.49,2.52,.34);
  rail(16.49,43.49,19.51,43.49,2.46,.36);
  // The two Ranch Cave exits share a destination. Only type 962 faces the field.
  for(const e of wildROM.exits.ranch)if(e.to==='ranchCave'&&landTypes[(e.y>>4)*W+(e.x>>4)]===962)
   opening(e.x/16,e.y/16,1);
  put('PanelDownstairs',11.5,20.55,1.51,.19,1.82,-.04);
  bridge(26,2.77,34,2.77,.52,.67)
 }
 function marshEdges(tiles){
  // The tangled logs form runs of two to eight metatiles. Type 1003
  // interrupts one run with a tunnel, so leave a gap between the ends.
  const log=i=>landTypes[i]===112&&tiles[i]>=688&&tiles[i]<=696;
  const stile=i=>landTypes[i]===112&&(tiles[i]===82||tiles[i]===83);
  function timber(x,z,n,hollow){
   const radius=hollow?.47:.36;
   const o=post(x,z,n,2*radius,radius-.028);
   o.rotation.z=-pi/2;
   if(hollow)for(const d of [x,x+n]){
    put('ObjCaveRock',d,z,.073,.51,.51,.17,0,0x211810)
   }
   for(let j=0;j<n;j++){
    const u=x+j+.46;
    const angle=u*1.63+z*.87;
    const vine=put('ShrineIvy',u,z+.08*sin(angle),.69+.22*cos(angle),.33,.79,2*radius-.22,angle,0xaff785);
    vine.rotation.x=.4*cos(angle);
    if((j+Math.floor(x))%2===0){
     put('LAGrassSingle',u+.16,z-.18,.76,.44,.58,2*radius-.12,angle,0xcecd61);
     if((z|0)%3===0)put('FieldFlower3',u+.07,z-.08,.37,.24,.42,2*radius+.15)
    }
   }
  }
  for(let i=0;i<landTypes.length;i++){
   const x=i%W+.5,z=(i/W|0)+.5,t=landTypes[i];
   if(log(i)){
    if(x>1&&log(i-1))continue;
    let n=1;while(x+n<W&&log(i+n))n++;
    timber(x-.49,z,n-.02,false)
   }else if(t===126||t===1003){
    timber(x-.49,z,t===126?1.98:.98,true)
   }else if(t===1082)tunnelSide(x,z,i);
   else if(stile(i)){
    // At the northwest drop the eastern posts start on the lower
    // bank. Extend them to the lip without raising the floor below.
    for(const dx of [-.3,.3])post(x+dx,z,deckHeight-groundBase(x+dx,z)+.74,.30);
    // Join only contiguous solid cells. The gaps lead to drops,
    // hanging bridges and the vines above the cave mouths.
    rail(x-.35,z,x+(stile(i+1)?.7:.35),z,deckHeight+.48,.15).userData.bridge=true
   }else if(t===1085||t===1086||t===1095||t===1096){
    // Low footings stay below the overhead deck. Leave the centre
    // of the size-dependent masks open under the plank ends.
    const s=t===1085||t===1095?1:-1;
    for(const d of [-1,1]){
     put('ObjCaveRock',x+s*d*.297,z+d*.297,.43,.45,.43,-.06,i+d,0xa99e71);
     put('LAGrassSingle',x+s*d*.31,z+d*.31,.46,.32,.49,.235,i,0x97bc68)
    }
   }else if(t===60&&z<1){
    put('ObjCaveRock',x,.115,1.05,.86,.54,-.22,i,0x849e91)
   }
  }
 }
 function marsh(){
  const tiles=new Uint16Array(raw64(terrain.bottom.tiles));
  marshEdges(tiles);
  // Pairs of the type 784 transition tiles locate the six hanging walks.
  for(const [a,b,c,d] of [[34,13,28,19],[40,13,46,19],[28,23,35,30],[15,32,21,38],[36,35,29,42],[51,44,45,50]])
   bridge(a+.5,b+.5,c+.5,d+.5,1.34,deckHeight);
  bridge(61,35.5,63,35.5,2.52);
  windArt.gates('wilds');
  for(const [x,z] of [[21.5,8.48],[13.5,33.48],[57.5,45.48]])
   flameArt.dropArrow({x,z,dx:0,dz:1,size:.92},groundBase(x,z)+.06);
  put('PanelDownstairs',3.5,45.46,1.81,.16,1.88);
  for(let i=0;i<landTypes.length;i++){
   const t=landTypes[i],x=i%W+.5,z=Math.floor(i/W)+.5;
   // Each Wind Lock keeps a solid two-by-two footprint, even as the
   // statue rises. Its native mesh stops a tile short of the south edge.
   if(t===16418&&landTypes[i-1]!==t&&landTypes[i-W]!==t){
    put('ObjHorseNeckPedestal',x+.5,z+.5,1.98,.36,1.98,-.12,0,0xaaa47b);
    for(const dx of [-.21,1.21])put('ShrineIvy',x+dx,z+1.23,.54,.23,.49,.15,i+dx,0xb7d978)
   }
   if(t===112&&!islands[i]&&[460,461,462,463,508,509,510,511].includes(tiles[i]))
    put('ObjCaveRock',x,z,.93,.69,.92,-.1,i,0xb6b46d);
   if(islands[i]&&t===112&&tiles[i]!==82&&tiles[i]!==83)put('ObjCaveRock',x,z,.88,.62,.86,-.1,i,0x927756);
   if(t===124){
    const log=put('WoodFenceSingle',x,z-.47,.93,1.94,.94,.46,0,0xc28b60);
    log.rotation.x=pi/2;
    put('ObjCaveRock',x,z+1.48,.61,.59,.08,.14,0,0x120e11)
   }
   if(t===458){
    for(let n=0;n<6;n++)rail(x-.36,z-.42+.29*n,x+.36,z-.42+.29*n,.16,.12);
    for(const dx of [-.22,.19])put('ShrineIvy',x+dx,z+.47,.56,1.5,.51,-.14,i)
   }
   if(t===134||t===957||t===958)put('LAGrassSingle',x,z,1.04,.8,1.06,0,i,0xaccb56);
   if(t===62&&i%13===1){
    // Both meshes belong to one clump rooted in the swamp.
    put('LAGrassSingle',x,z,.56,.45,.5,-.05,i*.45,0xafca59).userData.cutIndex=i;
    if(i%3===0)put('FieldFlower3',x+.27,z+.07,.36,.15,.37,.025).userData.cutIndex=i
   }
  }
 }
 function build(id){
  if(!wildRoute.outside(id))return indoors(id);
  buildNature(id);
  if(id==='ranch')ranch();
  if(id==='wilds')marsh();
  if(id==='lake'){
   fences(id);shoreline();
   bridge(11.5,13.82,11.5,20.15,2.24,height(id,11,15));
   put('BdLibrary',17.87,2,4.5,3.21,4.18,-.18);
   // The dedicated island model follows the lake portal manager.
  }
  if(id==='westernWood'){
   bridge(.12,5.5,3,5.5,2.52);
   for(const [x,z] of [[12.8,6],[15.73,19.1],[3.77,36.49],[26.78,35.58]])
    put('LATrunk',x,z,2.1,2.71,2.22,-.04,x,0x774938)
  }
 }
 function moving(id){
  const o={};
  if(id==='ranchHouse'&&!dungeon.wild?.ranchOpen){
   for(const e of wildROM.entities[id])if(e.kind==='object'&&e.subtype===93)
    put('ObjClosedDoor',e.x/16,e.y/16,1.52,1.42,.35,0,e.type?0:pi/2)
  }
  if(id==='ranchCave'||id==='tunnel'){
   const i=landTypes.indexOf(876);
   const [u,v]=id==='tunnel'?[i%W+1,(i/W|0)+1]:[11,dungeon.wild?.block?6:8];
   o.block=put('ObjSquareBlock',u,v,1.97,1.21,1.97,.016);
   o.lamps=[];
   for(let i=0;i<landTypes.length;i++)if(landTypes[i]===789){
    const x=i%W+.5,z=(i/W|0)+.5;
    shrineModel('ObjHorseNeckPedestal',active,x,z,.95,.064,.95,.04,0,0x39b8cf,0x094f87);
    const light=shrineModel('ShrinePlate',active,x,z,.6,.078,.6,.067,0,0xffd856,0xfdbc19);
    light.visible=false;o.lamps.push({i,light})
   }
  }
  if(id==='ranch'){
   const door=o.door=group(active);
   for(const x of [21.5,24.5])shrineModel('ObjClosedDoor',door,x,39.71,1.18,1.57,.17,.01);
   door.visible=!dungeon.wild?.ranchOpen
  }
  return o
 }
 return {height,floor,build,moving,terraces,deckHeight,fenceCell,opening,boards}
})();
