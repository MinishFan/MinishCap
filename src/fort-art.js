'use strict';
// Recessed earth and raised courses follow the active metatile layer.
// Scenery uses native LA stone, plants, panels and metal fittings.
const fortArt=(()=>{
 const pads=[];
 const reset=()=>{pads.length=0};
 const pit=i=>groundCodes[i]===33;
 const height=(x,z)=>fortRoute.ground(x,z);
 const desert=id=>id.startsWith('fortOuter')||id.startsWith('mazaal');
 const limestone=0xeed29d,bronze=0xca894d;
 const model=(key,x,z,w,h,d,y,angle=0,col=limestone,glow=0)=>shrineModel(key,active,x,z,w,h,d,y-height(x,z),angle,col,glow);
 function floor(id,api){
  if(id.startsWith('armos'))return windArt.floor(id,api);
  const {top,skirt,quad,block}=api,sand=desert(id),sky=id==='fortTop',boss=id==='fort22';
  const at=(x,z)=>landTypes[z*W+x],open=(x,z)=>x>=0&&x<W&&z>=0&&z<H&&
   (pit(z*W+x)||id==='fort17'&&x>=5&&x<11&&z>=4&&z<11);
  const moss=new T.Color().setRGB(.78,1.09,1.21),ochre=new T.Color().setRGB(1.91,1.18,.64);
  // Sample the same four neighbours at each shared corner. Darken the
  // foot of the upper walk and the blocked side of the carved wall.
  const lightAt=(u,v,y)=>{
   let shade=1;
   for(let b=v-1;b<=v;b++)for(let a=u-1;a<=u;a++){
    if(a<0||b<0||a>=W||b>=H)continue;
    const i=b*W+a;
    if(height(a+.5,b+.5)>y+.14)shade-=.135;
    else if(groundCodes[i]===15)shade-=.075
   }
   return shade
  };
  // The same LA relief atlas as Deepwood, with olive stone in the lower
  // galleries and sunlit sandstone above. Tint the beveled edges as well.
  let tone;
  const pave=(k,a,b,c,d,uv,col,shade)=>quad(k,a,b,c,d,uv,new T.Color(col).multiply(tone),shade);
  top('rock',0,0,W,H,-2.36,sky?0x83cee5:0x160f20);
  for(let i=0;i<landTypes.length;i++){
   const x=i%W,z=i/W|0,t=landTypes[i],y=height(x+.5,z+.5);
   if(open(x,z))continue;
   if(sky&&z<4)continue;
   if(id==='fort20'&&t===114){
    // Cut the circular shelter into the upper floor so the player
    // and the rollers can pass below and above its lip independently.
    const lip=n=>{
     const u=cos(n*pi/8),v=sin(n*pi/8),r=.5/Math.max(abs(u),abs(v));
     return [[x+.5+r*u,y,z+.5+r*v],[x+.5+.4*u,y-.05,z+.5+.4*v]]
    };
    for(let n=0;n<16;n++){
     const [a,b]=lip(n),[d,c]=lip(n+1);
     quad('shrineStone',a,b,c,d,[0,0,0,.2,.3,.2,.3,0],0xfed884);
     skirt('shrineStone',b[0],b[2],c[0],c[2],-2.36,y-.05,0x70432a)
    }
    continue
   }
   if(sky){
    // Interpolate across shared corners instead of a checkerboard of
    // grass squares where roots intrude on the processional walk.
    const turf=(u,v)=>[at(u,v),at(u-1,v),at(u,v-1),at(u-1,v-1)].filter(n=>n===9).length;
    const p=(u,v)=>[u,0,v],corners=[p(x,z),p(x,z+1),p(x+1,z+1),p(x+1,z)];
    const values=corners.map(([u,_,v])=>turf(u,v));
    const uv=corners.flatMap(([u,_,v])=>[u/4,v/4]);
    tone=ochre;
    const light=values.map(v=>1.53-.10*v);
    shrinePaving(pave,x,z,y,0,false,light,at);
    if(values.some(Boolean))quad('grass',...corners.map(([u,_,v])=>[u,.004,v]),uv,0xb7d877,[1.4,1.4,1.4,1.4],values.map(v=>v*.25));
   }else if(sand){
    const dug=t===756||t===755;
    if(groundCodes[i]===15&&!fortRoute.soil(t))
     top('shrineStone',x,z,x+1,z+1,y,0x966437,3);
    else top('flameSand',x,z,x+1,z+1,y,dug?0xe5b78b:0xfff2d4,4,null,[2.23,2.23,2.23,2.23]);
   }else if(t>=135&&t<=138){
    for(let n=0;n<5;n++){
     const a=n/5,b=(n+1)/5,side=t>=137,u=x+(side?a:0),v=z+(side?0:a);
     const h=height(u+.099,v+.099),endX=x+(side?b:1),endZ=z+(side?1:b);
     block('shrineStone',u,v,endX,endZ,h,h-.10,0xffe7a9,2);
     // Raking light alone does not distinguish the lateral treads.
     // Inlay the downhill edge on every step, in either direction.
     const lip=t%2?.15:0;
     top('shrineStone',u+(side?lip:0),v+(side?0:lip),side?u+lip+.05:endX,side?endZ:v+lip+.05,
      h+.006,0xffedb5,2,null,[2.3,2.3,2.3,2.3])
    }
   }else{
    tone=y>.31||boss?ochre:moss;
    // Keep the fill behind a solid return in shadow. Otherwise a wide
    // wall has a strip of apparently walkable gold paving down its centre.
    const l=groundCodes[i]===15&&(t>=916&&t<=927||t===949||t===953||t===956||t===982)?.46:t===990?.74:1.24;
    const light=[lightAt(x,z,y),lightAt(x,z+1,y),lightAt(x+1,z+1,y),lightAt(x+1,z,y)];
    shrinePaving(pave,x,z,y,t===786?330:t===990?24:0,false,light.map(v=>v*l),at)
   }
   // Each exposed side gets its own vertical return. Never span a tile
   // diagonally or close the space under a moving platform.
   if(!sky&&!sand&&!(t>=135&&t<=138)){
    const rim=(dx,dz,u,v,r,b)=>{
     const a=x+dx,c=z+dz;
     if(a<0||c<0||a>=W||c>=H)return;
     const hole=open(a,c),stair=at(a,c)>=135&&at(a,c)<=138;
     const bottom=hole?-2.36:stair?0:height(a+.5,c+.5);
     if(y-bottom<.12)return;
     if(hole)dungeonLip(quad,x,z,y,dx,dz,open,'shrineStone',0xf6d88e,bottom-.01);
     else skirt('shrineStone',u,v,r,b,bottom-.01,y-.012,0x8d683e)
    };
    rim(0,1,x,z+1,x+1,z+1);rim(0,-1,x+1,z,x,z);
    rim(-1,0,x,z,x,z+1);rim(1,0,x+1,z+1,x+1,z)
   }
   if(t===789||t===119){
    top('altarSeal',x,z,x+1,z+1,y+.018,0xf6d479,1,[0,0,1,1])
   }
  }
  if(sky){
   // Cut the wind seal out of the round motif on the LA altar atlas.
   const point=(a,r)=>[10+cos(a)*r,.014,11.5+sin(a)*r];
   const uv=a=>[.5+.487*cos(a),.5+.487*sin(a)];
   for(let j=0;j<48;j++){
    const a=pi*j/24,b=pi*(j+1)/24,p=point(a,1.88);
    quad('altarSeal',p,point(a,0),point(b,1.88),p,[...uv(a),.5,.5,...uv(b),...uv(a)],0xffdda0,[2,2,2,2]);
    quad('shrineStone',point(a,2),p,point(b,1.88),point(b,2),[0,0,0,.2,.3,.2,.3,0],0xfed884)
   }
  }
  if(boss){
   top('altarStone',7.4,1.9,15.6,10.1,.008,0xb27540);
   top('altarSeal',7.54,2.04,15.46,9.96,.016,0xe39c51,1,[0,0,1,1])
  }
 }
 function soil(x,z,i){
  const o=group(active,x,0,z);
  const edge=[-W,W,-1,1].some(j=>!fortRoute.soil(landTypes[i+j]));
  const h=(edge?.64:.74)+.05*cos(i*7.3);
  // A continuous bank, with independently removable clods above it.
  // Use the rounded LA stone course underneath the loose outcrops.
  shrineModel('StoneWall',o,0,0,1.018,h+.08,1.018,-.08,(i%4)*pi/2,0xffb56b,0x72330c);
  shrineModel('ObjCaveRock',o,.09*sin(i),.08*cos(i),1.15,.42,1.12,h-.24,i*1.82,0xffdc9a,0x874818);
  if(landTypes[i-W]===754)shrineModel('StoneWall',o,0,-.7,.98,h*.93,.53,-.075,0,0xe29b62,0x623319);
  return o
 }
 function trim(x,z,w,d,y,rot,pattern,finish,h=.087){
  const o=model('ObjDungeonCollapseTileLv01',x,z,w,h,d,y,rot);
  entranceStone(o,pattern);stoneFinish(o.children[0],finish);
  return o.children[0]
 }
 // Keep the carved braid on the top of the sandstone, with a turquoise
 // seam and an inset plinth behind the joins between the facing stones.
 function course(x,z,n,side,y,h){
  const turn=side?pi/2:0;
  const bed=(depth,bottom,rise,finish)=>trim(x,z,side?depth:n,side?n-1+depth:depth,y+bottom,0,0,finish,rise);
  bed(.89,-.105,h-.04,'slate');
  bed(.981,-.07,Math.min(.24,h*.38),'brass');
  bed(.988,h-.208,.102,'turquoise');
  const count=Math.ceil(n/1.6),span=n/count;
  for(let j=0;j<count;j++){
   const offset=(j+.5)*span-n/2,u=x+(side?0:offset),v=z+(side?offset:0);
   trim(u,v,side?.945:span-.012,side?span-.055:.945,y+.031,0,6,'brass',h-.193);
   trim(u,v,span-.009,1,y+h-.131,turn,0,'cornice',.152);
   if(n===1)trim(u,v,.62,.62,y+h+.006,0,3,'turquoise');
   else trim(u,v,span-.028,.378,y+h+.006,turn,5,'cornice',.058)
  }
 }
 // Fit the parapet to the blocked half tiles and isolated corners.
 function stoneEdge(x,z,mask,y,low=false){
  const stone=(u,v,w,d)=>{
   const base=low?.04:.24;
   trim(u,v,w-.03,d-.03,y-.05,0,6,'brass',base+.07);
   trim(u,v,w-.012,d-.012,y+base,0,0,'cornice',.11)
  };
  if(mask===15){stone(x,z,1,1);return}
  if(mask===10||mask===5){
   stone(x+(mask===10?-.25:.25),z,.5,1);
   return
  }
  for(const [row,dz] of [[mask>>2,-.25],[mask&3,.25]]){
   if(row)stone(x+(row===3?0:row===2?-.25:.25),z+dz,row===3?1:.5,.5)
  }
 }
 const wedges=new WeakMap();
 function bevel(x,z,y,c){
  const dx=c===16||c===18?1:-1,dz=c<18?1:-1,turn=Math.atan2(dx,dz),h=dz>0?.53:.35;
  // The bevel faces the open side of the diagonal collision mask.
  for(const [bottom,rise,pattern,tone] of [[-.055,h+.05,6,'brass'],[h-.024,.125,0,'cornice']]){
   const part=trim(x+dx*.25,z+dz*.25,1.368,.684,y+bottom,turn,pattern,tone,rise);
   if(!wedges.has(part.geometry)){
    const g=part.geometry.clone(),p=g.attributes.position,depth=cache.ObjDungeonCollapseTileLv01.size.z;
    for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*Math.max(.018,.5-p.getZ(i)/depth));
    g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();wedges.set(part.geometry,g)
   }
   part.geometry=wedges.get(part.geometry)
  }
 }
 function pier(x,z,w,h,y){
  model('StonePillar',x,z,w,h,w,y-.08,0,bronze,0x542a15);
  model('ObjPedestal',x,z,w*1.09,.21,w*1.09,y+h-.17,0,0xffdc92,0x9e5e26);
  trim(x,z,w*.76,w*.76,y+h+.014,0,3,'turquoise')
 }
 function arch(x,z,y,w=1.6){
  model('ObjCaveRock',x,z,w*1.32,1.32,.56,y-.03,0,0x1e1323);
  for(const d of [-1,1]){
   const u=x+d*w*.58;
   pier(u,z,.42,1.52,y);
   shrineBeacon(u,z,y+1.86-height(u,z),false)
  }
  trim(x,z,w*1.49,.62,y+1.39,0,6,'brass',.264);
  trim(x,z,w*1.54,.72,y+1.625,0,0,'cornice',.114);
  trim(x,z,w*1.47,.31,y+1.726,0,5,'turquoise',.05);
  model('ObjPedestal',x,z+.35,.43,.128,.43,y+1.51,pi/2,0xffad39).rotation.x=pi/2
 }
 function build(id){
  if(id.startsWith('armos'))return windArt.build(id);
  // Torch traps supply their own timed flame. A permanent second fire
  // or a baked light would remain after winning the fight.
  const traps=new Set();
  for(const e of fortROM.entities[id])if(e.kind==='enemy'&&e.subtype===73)
   traps.add((e.y&63)+(e.y>>6&63)*W);
  shrineVaultLight((x,z)=>traps.has(z*W+x)?0:landTypes[z*W+x],true);
  for(const d of fortRoute.drops)flameArt.dropArrow(d,height(d.x,d.z)+.03);
  const sand=desert(id),sky=id==='fortTop',wall=new Set(),used=new Set();
  for(let i=0;i<landTypes.length;i++){
   const t=landTypes[i],x=i%W+.5,z=(i/W|0)+.5,y=height(x,z);
   if(id==='fort17'&&x>=5&&x<11&&z>=4&&z<11)continue;
   if((sky||t===1084||t===929)&&groundCodes[i]>0&&groundCodes[i]<15){
    stoneEdge(x,z,groundCodes[i],y,t===929&&!sky);continue
   }
   // The solid shoulders continue the parapet alongside the stairs.
   // Keep the jumpable lips low and the arrows on the approach clear.
   if(!sky&&!sand&&t===940&&groundCodes[i]===38){
    stoneEdge(x,z,15,y);continue
   }
   if(!sky&&!sand&&t>=936&&t<=939&&groundCodes[i]===24){
    const side=t>=938,offset=(t===936||t===938?1:-1)*.39;
    trim(x+(side?offset:0),z+(side?0:offset),.99,.21,y-.035,side?pi/2:0,5,'cornice',.14);
    continue
   }
   if(sky&&groundCodes[i]===15){
    // Reserve all four pillar bases before joining adjacent wall runs.
    // A course starting to the west must not absorb a corner post.
    const u=i%W,v=i/W|0;
    if((u===3||u===4||u===15||u===16)&&[9,10,14,15].includes(v)){
     if((u===3||u===15)&&(v===9||v===14)){
      model('ObjPedestal',u+1,v+1,1.95,.32,1.95,0);
      pier(u+1,v+1,1.43,v===9?1.34:1.87,.29)
     }
     continue
    }
    if(t===991&&u!==1&&u!==18){
     // Overgrowth fills the broken stretches of the rooftop garden.
     model('LACanopy',x,z,1.07,.59+.09*sin(i),1.07,-.055,i%4*pi/2,0xd1df87);
     continue
    }
   }
   // Unlike excavatable banks, the Minish return has a permanent sill.
   // Keep the walk-up and arrival at (88,164) clear of the two jambs.
   if(id==='fortOuter4'&&t===754&&[652,654].includes(landTypes[i+W])){
    const opening=x===5.5;
    trim(x,z+.25,.99,.47,-.04,0,opening?3:6,opening?'slate':'brass',opening?.1:.34);
    if(!opening)trim(x,z+.25,.99,.48,.28,0,0,'cornice',.093);
    continue
   }
   if(id==='fort20'&&t===114){
    for(let n=0;n<8;n++){
     const a=pi*n/4;
     model('ObjCaveRock',x+.445*cos(a),z+.445*sin(a),.28,.116,.17,y-.04,a,0xd4a468)
    }
    continue
   }
   if(t===789){
    const glow=model('ObjBlueQuartz',x,z,.44,.13,.44,y+.03,.79,0x68eaff,0x08789b);
    glow.userData.bridge=true;glow.userData.animatedPanel=true;glow.position.y+=y;
    pads.push({i,glow});continue
   }
   if(t===145||t===146){
    model(t===145?'PanelUpstairs':'PanelDownstairs',x,z,1.3,.57,1.27,y-.07);
    arch(x,z-.58,y,1.42);continue
   }
   // The paired 869s in room 27 are the chest's own backing tiles.
   // Their solid mask stays active. Other 869s are stationary blocks.
   if(id==='fort27'&&t===869)continue;
   if(t===869||t===112&&!sky){
    shrineProp('block',x,z,{w:.97,h:.86,d:.97});continue
   }
   if(t===118){
    if(traps.has(i)){
     model('ObjDungeonStandLamp',x,z,.77,.85,.77,y,0,bronze);
     palaceArt.lampRim(x,z,y,1)
    }else cavernLamp(x,z);
    continue
   }
   if(t===115||t===116||t===144||t===159||t>=16384||fortRoute.soil(t)||t===652||t===654)continue;
   if(id==='fort24'&&Math.abs(x-8.5)<2&&z<2||id==='fort26'&&x===7.5&&z<2)continue;
   if(groundCodes[i]===20||t===1239){
    // The tiny lane occupies pixels 4–11. Keep its near sill low
    // enough to see the player between the two runs of carved stone.
    for(const d of [-1,1]){
     const v=z+d*.38,h=d<0?.42:.134;
     trim(x,v,1,.21,y-.051,0,6,'brass',h+.047);
     trim(x,v,1,.23,y+h-.017,0,0,'turquoise',.07)
    }
    continue
   }
   if((t===975||t===976||t===977||t===969||t===968)&&!sand){
    const side=t!==968&&t!==969;
    const u=x+(t===976?-.334:t===977?.334:0),v=z+(t===969?.334:t===968?-.334:0),turn=side?pi/2:0;
    trim(u,v,1,.274,y-.036,turn,6,'brass',.284);
    trim(u,v,1,.304,y+.216,turn,0,'cornice',.09);
    trim(u,v,.98,.109,y+.299,turn,0,'turquoise',.032);
    continue
   }
   if(groundCodes[i]>=16&&groundCodes[i]<=19)bevel(x,z,y,groundCodes[i]);
   else if(groundCodes[i]===15)wall.add(i)
  }
  // Expose only wall faces next to a lane. Split long runs at changes
  // of floor level, so the parapets follow the steps.
  // Earth is removable. Build the permanent wall behind it on the
  // first visit so a freshly dug tunnel has the same edge as a reload.
  const exposed=i=>wall.has(i)&&[-W,W,-1,1].some(d=>i+d>=0&&i+d<W*H&&
   (abs(d)===W||Math.floor((i+d)/W)===Math.floor(i/W))&&!wall.has(i+d));
  const rise=i=>{
   const north=i-W;
   if(groundCodes[north]===20||landTypes[north]===1239)return .35;
   if(sky)return .63;
   if(north>=0&&!wall.has(north)&&!pit(north))return .51;
   if(groundCodes[north-W]===20||landTypes[north-W]===1239)return 1.08;
   return sand?.94:i>=W*(H-2)?.64:1.34
  };
  for(const i of wall){
   if(used.has(i)||!exposed(i))continue;
   const x=i%W,z=i/W|0,y=height(x+.5,z+.5);
   const h=rise(i),run=d=>{
    let n=1;
    while(n<4&&(d!==1||x+n<W)&&exposed(i+n*d)&&rise(i+n*d)===h&&!used.has(i+n*d)&&height(x+.5+(d===1?n:0),z+.5+(d===W?n:0))===y)n++;
    return n
   };
   const a=run(1),b=run(W),side=a<b,n=Math.max(a,b);
   for(let j=0;j<n;j++)used.add(i+j*(side?W:1));
   const u=x+(side?.5:n/2),v=z+(side?n/2:.5);
   course(u,v,n,side,y,h);
   if(n>1&&i%4===0&&h>.8)model('ShrineIvy',u,v,.78,.34,.8,y+h-.089,i,0x98b966)
  }
  if(id==='fort26'){
   arch(7.5,1.79,.61,.7);
   model('ObjCaveRock',7.5,2,.48,.56,.4,.61,0,0x180f13);
   model('StoneWall',7.5,2.1,1.08,.44,.43,1.15)
  }
  if(sand)for(const e of fortROM.exits[id]){
   if(e.shape==='SPECIAL'||!e.rx)continue;
   if(e.to.startsWith('fortOuter')){
    model('PanelDownstairs',e.x/16,e.y/16,1.58,.46,1.2,-.04,0,0xffcd86)
   }else arch(e.x/16,e.y/16-.18,0,1.93)
  }
  if(sky){
   for(const z of [18.5,22.5]){
    for(const x of [7.6,12.4]){
     pier(x,z,.92,1.9,0);
     shrineBeacon(x,z,2.34,false)
    }
    model('StoneWall',10,z,5.75,.41,.83,1.8);
    model('StoneWall',10,z,5.96,.14,1.01,2.2,0,0xffdf93)
   }
   model('ObjPedestal',10,5.5,2.62,.39,1.35,0,0,0xffedb5);
   model('StoneWall',10,5.46,2.25,1.54,.72,.27,0,limestone);
   model('ObjPedestal',10,5.9,1.04,.18,1.04,1.1,0,0xf5c758).rotation.x=pi/2;
   for(const x of [8.44,11.56]){
    pier(x,5.5,.65,1.35,0);
    model('ObjDungeonOwlStatue',x,5.5,.82,1,.71,1.28);
    shrineBeacon(x<10?9.21:10.79,5.46,1.81,false)
   }
   for(let i=0;i<landTypes.length;i++)if(landTypes[i]===9&&i%5===1&&wildflowerAt(i))
    model('FieldFlower3',i%W+.5,(i/W|0)+.5,.52,.33,.52,.02,i,0xffe2a5);
   model('PanelDownstairs',10,25.79,2,.48,1.81,-.13)
  }
 }
 function animate(dt){
  for(const {i,glow} of pads){
   glow.rotation.y+=dt*1.8;
   glow.scale.y=(sanctuary.clone||dungeon.sanctuary?.lit?.includes(i)?2.6:1)*(.18+.05*sin(time*4))
  }
 }
 return {reset,floor,build,soil,animate}
})();

