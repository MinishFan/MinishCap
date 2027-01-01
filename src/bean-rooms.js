'use strict';
// Area 13's five fields and five ladders share the same room geometry,
// but keep their own USA exit lists, local flags and actor addresses.
const beanRooms=(()=>{
 const B=beanROM,shore='h11_1',labels={[shore]:['Lake Hylia','NORTH SHORE',0]};
 const regions=['MOUNT CRENEL','LAKE HYLIA','WIND RUINS','EASTERN HILLS','WESTERN WOOD'];
 for(let i=0;i<5;i++){
  labels['h13_'+i]=['Above the Clouds',regions[i],0];
  labels['h13_'+(i+16)]=['Beanstalk',regions[i],0]
 }
 const column=id=>B.rooms[id]?.areaId===13&&B.rooms[id].index>=16;
 const openFlags=()=>dungeon.road.beanTreasures??={};
 const ready=id=>B.stalks[id]&&townFusion.done(B.stalks[id].fusion);
 const bodies=[],coins=[],segments=[];
 let ladder=null,preview=null;
 function prepare(id){
  bodies.length=coins.length=segments.length=0;
  const found=B.stalks[id];
  ladder=found?(ready(id)?found.base:null):B.entities[id]?.find(e=>e.kind==='object'&&e.subtype===44);
  if(!ladder)return;
  // Beanstalk_Action1Type7 installs SPECIAL_TILE_23 all the way up.
  // Type 8 only changes the single tile under the topmost leaves.
  for(let z=ladder.type===8?ladder.y>>4:0;z<H&&z<=ladder.y>>4;z++){
   const i=(ladder.x>>4)+z*W;
   groundCodes[i]=B.ladder.collision;landTypes[i]=B.ladder.type
  }
 }
 function climbing(){
  const p=hero.position;
  return !tiny&&!!ladder&&(room in labels||room in B.stalks)&&
   landTypes[Math.floor(p.z)*W+Math.floor(p.x)]===B.ladder.type
 }
 const passable=i=>!tiny&&landTypes[i]===B.ladder.type;
 function blocked(x,z){
  if(column(room))return Math.floor(x)!==(ladder.x>>4);
  if(room===shore&&z<1)return !passable(Math.floor(x));
  return bodies.some(b=>abs(b.x-x)<b.r&&abs(b.z-z)<b.r)
 }
 function transfer(x,y){
  if(tiny)return;
  const e=B.stalks[room]?.warp;
  if(e&&ready(room)&&specialWarpContact(e,x,y))return e;
  for(const path of B.exits[room]||[]){
   if(roadContact(path,x,y))return path;
   // The north lip of the stairwell is one pixel wide. A route on
   // the four-pixel walking grid stops at the cell centre before it.
   if(room===shore&&abs(x-path.x)<path.rx&&y>=path.y-path.ry-1&&y<=path.y-path.ry&&
      cos(hero.rotation.y)>.5)return path
  }
 }
 // The climb DMA contains BG3 scenery, not traversable tiles. Keep the
 // distant river, mountain silhouettes and clouds entirely below Link.
 function vista({top,quad}){
  const hill=(x,z,w,h,d,y,tint,glow,i=0)=>{
   const o=shrineModel('Lively_rock_0'+(1+i%3),active,x,z,w,h,d,y,i,tint,glow);
   for(const p of o.children)p.castShadow=p.receiveShadow=false
  };
  top('forest',-20,-2.8,W+20,H+12,-5.95,0x71d2b7,17);
  for(let i=0;i<14;i++){
   const x=-4+i*1.83,z=-2.3+.38*sin(i*1.7),d=2.79+.65*cos(i);
   const h=1.02+.83*abs(sin(i*1.22));
   hill(x,z,d,h,2.4,-5.96,0x669ccd,0x386fb5,i);
   if(h>1.54)hill(x,z,d*.51,.46,1.15,h-6.28,0xc0e7f2,0x99ccff,i)
  }
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=7.5+s*(6.1+1.6*sin(i)),z=-1+i*1.89;
   hill(x,z,7.1,1.17+.28*cos(i),5,-6,0x237c54,0x156553,i)
  }
  const bank=(i,s,rise=0)=>[7.5+sin(i*.28)*(1.02+i*.026)+s*(.091+i*.016),-5.92+rise,-1.7+i*.23];
  for(let i=0;i<52;i++){
   quad('shallows',bank(i,-1),bank(i+1,-1),bank(i+1,1),bank(i,1),[0,0,0,.2,1,.2,1,0],0x87c9ff);
   // Scale down the distant wash with the narrowing river.
   for(const s of [-1,1])quad('surf',bank(i,s,.012),bank(i,s*.74,.012),bank(i+1,s*.74,.012),bank(i+1,s,.012),
    [0,0,0,1,1,1,1,0],0xffffff,[.7,0,0,.7])
  }
  for(const side of [-1,1])for(let j=0;j<3;j++)
   shrineModel('SkyBillow',active,7.5+side*(4+j*1.45),-5+.31*sin(j),2.71,1,.81,-5.2,j,0xb4cdf5,0x426eac)
 }
 function floor(id,api){
  const {top}=api;
  if(id===shore){
   for(let i=0;i<landTypes.length;i++){
    const x=i%W,z=i/W|0,t=landTypes[i],hole=t===413||t===416;
    top(hole?'earth':'grass',x,z,x+1,z+1,hole?-.24:0,hole?0x49332b:0xc9ef99)
   }
   return true
  }
  groundBitmaps.cloudCotton??=library.SkyBillow[1].MI_Bed_01_alb;
  const uv=[.082,.04,.45,.27];
  top('cloudCotton',-20,-20,W+20,H+20,-6,new T.Color(.12,.43,1.47),1,uv,[.78,1.95,1.95,.78]);
  if(column(id)){vista(api);return true}
  // Floats below the island are independent of the playable cloud edge.
  const bands=B.entities[id].filter(e=>e.kind==='object'&&e.subtype===74);
  for(let i=0;i<10;i++){
   const e=bands[i%bands.length],u=(i*8.23)%W,v=e?e.y/16:(i*11.37)%H,d=2.28+sin(i);
   const o=shrineModel('SkyBillow',active,u,v,d*2.15,d*.61,d*1.55,-5.69+.22*sin(i),i*.31,0xb4cdf5,0x2d6694);
   for(const p of o.children)p.castShadow=p.receiveShadow=false
  }
  const cotton=new T.Color(1.21,1.74,2.64);
  // Use one fold at a shared corner, including where two slopes meet.
  const fold=([u,,v])=>{
   let x=u,z=v;
   for(const a of [-1,1])for(const b of [-1,1]){
    if(groundCodes[Math.floor(u+a*.5)+Math.floor(v+b*.5)*W]!==15)continue;
    x+=.10*a;z+=.10*b
   }
   return [x,-.32,z]
  };
  for(let i=0;i<landTypes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i],c=groundCodes[i];
   if(t===427||t===991)continue;
   // The four diagonal masks leave a triangular walking surface.
   // Follow its edge with a blue underside and seat the billows
   // below the rim so they cannot suggest a wider landing.
   const corners=[[x,0,z],[x,0,z+1],[x+1,0,z+1],[x+1,0,z]];
   if(c>=16&&c<=19){
    corners.splice([2,1,3,0][c-16],1);
    const row=[...corners,corners[0]];
    api.quad('cloudCotton',...row,row.flatMap(([u,,v])=>[uv[u===x?0:2],uv[v===z?1:3]]),cotton)
   }else top('cloudCotton',x,z,x+1,z+1,0,cotton,1,uv);
   let rim=false;
   for(let j=0;j<corners.length;j++){
    const a=corners[j],b=corners[(j+1)%corners.length],dx=b[0]-a[0],dz=b[2]-a[2];
    if((!dx||!dz)&&groundCodes[i-dz+W*dx]!==15)continue;
    rim=true;
    api.quad('cloudCotton',a,fold(a),fold(b),b,[uv[0],uv[1],uv[0],uv[3],uv[2],uv[3],uv[2],uv[1]],
     cotton,[1.09,.61,.61,1.09])
   }
   if(rim&&!(x===5&&z===8))
    shrineModel('SkyBillow',active,x+.5,z+.5,1.59,.68+.13*cos(i),1.52,corners.length===3?-.79:-.62,i,0xdaefff,0x6982ba)
  }
  return true
 }
 function segment(x,z,y,i){
  const v=group(active,x,y+.07,z),side=i%2?1:-1;
  const stem=shrineModel('WoodFenceSingle',v,-side*.09,.53,.27,1.17,.23,0,0,0x98f84e,0x328c11);
  stem.rotation.x=-1.52;stem.rotation.z=-side*.16;
  for(const s of [-1,1]){
   const leaf=shrineModel('LotusLeaf',v,s*.45,side*s*.21,.92,.17,.81,.11,s*.63,0xa9ff6e,0x408211);
   leaf.rotation.x=.44+.17*sin(i+s);leaf.rotation.z=s*.28
  }
  v.userData.rom=ladder.addr;v.userData.bridge=true;segments.push(v);return v
 }
 function vine(){
  if(!ladder)return;
  const x=ladder.x/16,z=ladder.y/16,top=ladder.type===8;
  for(let j=top?0:Math.max(0,Math.floor(z)-H-1);j<=(top?1:Math.floor(z)+1);j++){
   const v=z+(top?j:-j);
   const h=groundHeight(x,Math.max(.25,Math.min(v,H-.25)));
   segment(x,v,h,j)
  }
 }
 function art(id){
  if(id===shore){
   for(let i=0;i<landTypes.length;i++){
    const x=i%W,z=i/W|0,t=landTypes[i];
    // The north edge blocks the grass in front of the forest. The
    // beanstalk replaces its own column and must stay open to the warp.
    if(z===0&&t===9&&groundCodes[i+W]===0||t===428||t===926){
     roadModel('ObjCaveRock',x+.5,z+.5,1.03,.63+.12*sin(i),.98,-.12,i%4*pi/2,0xa9a584);
     if(i%3===0)roadModel('ShrineIvy',x+.5,z+.46,.83,.33,.79,.32,i,0xadd579)
    }
    // The stair cheeks occupy the inner half of each side and the
    // matching quarter of the next row. Leave the outside half walkable.
    if(t===412||t===414)roadModel('StoneWall',x+(t===412?.75:.25),z+.75,1.48,.36,.46,-.08,pi/2,0xd1c4a4);
    if((t===427||t===991)&&(!(x%2)&&!(z%2)||[1,-1,W,-W].some(d=>groundCodes[i+d]===0))){
     const w=!(x%2)&&!(z%2)?2.23:1.55;
     asset('Tree2',active,x+.5,z+.5,-w,-.16).rotation.y=i*.81
    }
    if(t===63)roadModel('LAGrassSingle',x+.5,z+.5,1.04,.73,1.04,-.033,i).userData.cutIndex=i;
    if(t===413)roadModel('PanelDownstairs',x+.5,z+1,1.52,.41,1.78,-.26)
   }
  }
  if(preview===id)return;
  vine()
 }
 function* reveal(id){
  const entry=Object.entries(B.stalks).find(([,e])=>e.fusion===id);
  if(!entry)return;
  const [to,{base}]=entry,e=townFusionData.events[id];
  const from=room,here=hero.position.clone(),angle=hero.rotation.y,size=tiny,deck=townBridge.current();
  const {layer,room:lastRoom}=dungeon.town;
  townRent.preview(true);preview=to;
  try{
   tiny=false;
   yield* fadeTo(to,base.x,base.y,()=>{
    hero.visible=false;
    aim={position:new V((e.scrollX+120)/16,0,(e.scrollY+80)/16),offsetZ:0,zoom:Math.max(1,camera.right/7.5)}
   });
   vine();
   for(const v of segments)v.visible=false;
   yield wait(30);
   for(const v of segments){
    v.visible=true;
    sound('block');
    yield {...wait(17),step(t){v.scale.set(.4+.6*t,t,.1+.9*t)}}
   }
   yield wait(60)
  }finally{townRent.preview(false);preview=null;tiny=size}
  dungeon.town.layer=layer;dungeon.town.room=lastRoom;
  yield* fadeTo(from,here.x*16,here.z*16,()=>{
   townBridge.sync(deck);populateJourney();hero.rotation.y=angle
  })
 }
 function chest(e){
  const big=e.type===3,x=big?e.paramC/16:(e.paramC&63)+.5,z=big?e.paramD/16:(e.paramC>>6)+.5;
  const o=shrineProp(big?'bigChest':'chest',x,z);
  const flag=e.paramA,opened=!!openFlags()[flag];
  o.userData.rom=e.addr;o.setOpen(+opened);bodies.push({x,z,r:big?.75:.5,e});
  if(opened)return;
  const a=roadPoint('Open chest',x*16,z*16,function*(){
   if(openFlags()[flag])return;
   a.visible=false;face(hero,o);sound(3);
   yield {duration:.42,step(t){o.setOpen(t)}};
   openFlags()[flag]=true;
   const id=e.paramB&255,n=e.paramB>>>8;
   if(id===89){creditRupees(200);yield* item(89,'ItemRupeeGold')}
   if(id===63){dungeon.shells=Math.min(999,dungeon.shells+n);yield* item(63,'ItemSecretSeashell',n)}
   if(id===92)yield* townFusion.chestPiece(n);
   if(id===102){
    const w=dungeon.wind??={};w.quiver=Math.min(3,(w.quiver||0)+1);
    windCombat.addArrows(99);yield* item(102,'ItemArrow')
   }
   journeyGoal()
  });
  a.userData.reach=big?1.83:1.55
 }
 function populate(){
  if(!B.rooms[room])return;
  for(const e of B.tileEntities[room])if(e.type===2||e.type===3)chest(e);
  for(const e of B.entities[room]){
   if(e.kind!=='object'||e.subtype!==0||e.type!==86||openFlags()[e.addr])continue;
   const o=asset('ItemRupeeRed',active,e.x/16,e.y/16,.58,.21);
   o.userData.rom=e.addr;coins.push({o,e});
   itemDrops.trackPickup(o,0,()=>collect(o,e),()=>!rolling)
  }
 }
 function collect(o,e){
  o.visible=false;openFlags()[e.addr]=true;
  creditRupees(20);sound(2);hud();saveGame()
 }
 function update(dt){
  for(const {o,e} of coins){
   if(!o.visible||itemDrops.carried(o))continue;
   o.rotation.y+=dt*2;o.position.y=.23+.064*sin(time*4+e.x);
   if(distance(o.position)>.62||rolling)continue;
   collect(o,e)
  }
 }
 function objective(save){
  const exits=B.exits[room],piece=B.entities[room].find(e=>e.kind==='object'&&e.subtype===0&&e.type===99);
  const chest=bodies.find(b=>!openFlags()[b.e.paramA]);
  let x=88,y=136,label='Descend the beanstalk';
  if(room===shore){
   const p=hero.position.x*16,back=exits.find(e=>e.x>p-100&&e.x<p+100)||exits[0];
   if(ready(room)&&back===exits[0]&&hero.position.z>2){x=ladder.x;y=4;label='Climb the beanstalk'}
   else{x=back.x;y=back.y;label='Return to the dig cave'}
  }else if(column(room)){
   const up=hero.position.z>H/2;
   x=120;y=up?4:156;label=up?'Climb to the clouds':'Descend to the ground'
  }else if(piece&&!dungeon.fieldHearts?.[piece.addr]){
   x=piece.x;y=piece.y;label='Collect the Piece of Heart'
  }else if(chest){x=chest.x*16;y=chest.z*16;label='Open the chest'}
  goal={label,x:x/16,z:y/16,r:0,auto:false};hud();if(save)saveGame()
 }
 heartRooms.register({rooms:B.rooms,entities:B.entities,tileEntities:B.tileEntities,hosts:Object.keys(B.stalks),
  labels,prepare,art,open:(x,z)=>passable(Math.floor(x)+W*Math.floor(z)),passable,blocked,transfer,
  outdoor:()=>true,populate,floor,objective,update});
 return {reveal,climbing}
})();
