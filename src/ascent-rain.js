'use strict';
// Area 0x12, room 2. Run the USA rain manager in cartridge pixels at 60 Hz
// even when the display has a different frame rate or aspect ratio.
const ascentRain=(()=>{
 const cover=new Uint8Array(raw64(rainROM.shelter));
 const covered=(x,y)=>x>=0&&x<128&&y>=0&&y<32&&!!(cover[y*16+(x>>3)]&(1<<(x&7)));
 function scroll(){
  const h=hero.position;
  const x=Math.max(0,Math.min(W*16-240,Math.floor(h.x*16)-120));
  const y=Math.max(0,Math.min(H*16-160,Math.floor(h.z*16)-80));
  // HorizontalMinishPathBackgroundManager loads 32 columns of BG1
  // starting at the previous 16-pixel boundary and offsets the remainder.
  return {x,y,u:(1024-W*16)/2+(x>>2),v:24-(y>>1)}
 }
 function sheltered(x,y,s=scroll()){
  return covered((x+s.u)>>3,(y-10+s.v)>>3)
 }
 function surfaces({top,quad}){
  // The repeated 192-pixel motif is one continuous wet stone bed.
  // Place its cobbles below the level walking surface. Only the two
  // blocked rows at either bank stand above Link's feet.
  top('shallows',0,0,W,H,-.17,0x91b6ff,5,null,[1.34,1.52,1.47,1.38]);
  const stones=[
   [24,51,54,46],[75,41,49,26],[77,65,56,35],[109,48,24,44],
   [135,43,52,30],[174,54,33,49],[35,92,55,43],[132,85,66,79],
   [77,114,58,65],[185,105,47,63],[27,130,48,31],[147,127,71,35],
   [7,150,39,24],[51,150,36,23],[106,150,60,24],[153,151,46,22]
  ];
  for(let offset=0;offset<W*16+40;offset+=192){
   for(const [x,z,w,d] of stones){
    if(x+offset>W*16+25)continue;
    shrineModel('ObjCaveRock',active,(offset+x)/16,z/16,w/14.5,.43,d/14.5,-.45,
     .29*sin(x*3.1),0xb2d9ff,x%2?0x294270:0x202f65)
   }
  }
  for(const z of [.43,H-.43]){
   for(let x=.17;x<W+1;x+=3.8){
    // Keep the near bank below tiny Link at the edge of the wash.
    // The projected shelter and submerged stones are independent.
    const h=z<1?1.52+.22*sin(x):.84+.13*sin(x);
    cavernWallRock('ObjCaveRock',x,z,4.85,h,3.12,-.32,.15*cos(z*x),0x9176ae)
   }
  }
  quad('caustic',[0,.006,2],[0,.006,H-2],[W,.006,H-2],[W,.006,2],
   [0,0,0,2,12,2,12,0],0x7bc7ff);
  // The cobbles are submerged. Break the wash only against the long
  // rows of bank rocks, leaving both ends of the passage open.
  for(const s of [-1,1]){
   const edge=(x,d)=>[x,.017,(s>0?2:H-2)+s*(.27*cos((x-.17)*2*pi/3.8)+.06*sin(x*3.1+s)+d-.3)];
   for(let x=0;x<W;x+=.5)
    quad('surf',edge(x,0),edge(x,.36),edge(x+.5,.36),edge(x+.5,0),[0,0,0,1,1,1,1,0],0xffffff,[1,0,0,1])
  }
  return true
 }
 function overhangs(root){
  // Fit the supplied sandstone mesh to each contiguous cliff in the
  // upper and lower bands of BG1. The pointed ends face the walking lane.
  for(const [first,last,side] of [[0,15,1],[16,31,-1]]){
   const span=x=>{
    for(let j=first;j<=last;j++)if(covered(x,j))return true;
    return false
   };
   for(let x=0;x<128;x++){
    if(!span(x))continue;
    let end=x,lo=32,hi=0;
    while(span(end)){
     for(let j=first;j<=last;j++)if(covered(end,j)){lo=Math.min(lo,j);hi=Math.max(hi,j+1)}
     end++
    }
    const w=(end-x)/2,d=(hi-lo)/2,mid=(x+end)/4;
    const base=(side>0?lo:hi)/2+2.9*viewAxis.z/viewAxis.y;
    for(const k of [-1,0,1]){
     const rock=shrineModel('ObjCaveRock',root,mid+k*w*.245,base-side*.54,
      w*(k?.51:.63),.54+d*(k?.74:1),k?1.12:1.55,2.9+k*.08,0,
      k===0?0xf5917c:k<0?0xcb705f:0xdf7962,k===0?0x4c1c18:0x381314);
     rock.rotation.x=side*pi/2;
     rock.rotation.z=k*.12
    }
    x=end-1
   }
  }
 }
 let droplet;
 function makeDrop(root){
  // Refit just the round LA Zol body. The caustic map is the same one
  // used on the overworld water. Three LA quartz tips form the splash.
  if(!droplet){
   if(!cache.EnemyZolRed)asset('EnemyZolRed',new T.Group()).animation.skeleton.dispose();
   const body=cache.EnemyZolRed.root.children.find(m=>m.name.startsWith('body_'));
   const geo=body.geometry.clone(),v=geo.attributes.position;
   for(let i=0;i<v.count;i++){
    const y=v.getY(i),r=1.09-.68*y*y;
    v.setXYZ(i,v.getX(i)*r,y+.25*y**4,v.getZ(i)*r)
   }
   geo.computeVertexNormals();
   droplet=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x56c2fe,roughness:.08,
    emissive:0x98faff,emissiveMap:albedoMap(groundBitmaps.caustic),emissiveIntensity:1.15,
    transparent:true,opacity:.91}))
  }
  const body=droplet.clone(),shade=shadow(root,0,0,.62),spray=group(root);
  body.name='Rain drop';root.add(body);
  for(let i=0;i<3;i++)shrineModel('ObjBlueQuartz',spray,0,0,.17,.29,.17,0,0,0x88faff,0x5daaff);
  body.visible=shade.visible=spray.visible=false;
  return {body,shade,spray,live:false}
 }
 function populate(seed=Math.floor(gameRandom()*4294967295)+1){
  if(room!=='pm2')return;
  const list=ascentROM.entities.pm2;
  const record=list.find(r=>r.kind==='manager'&&r.subtype===28);
  if(!record||!list.some(r=>r.kind==='manager'&&r.subtype===8))return;
  active.userData.rain?.root.removeFromParent();
  const root=group(active),roof=group(root),s=scroll();
  root.name='Mountain rain';overhangs(roof);
  roof.position.set(-s.u/16,0,-s.v/16);
  // A 36-frame fall plus the 29-frame splash needs five slots.
  active.userData.rain={record,root,roof,seed,elapsed:0,timer:2,drops:Array.from({length:5},()=>makeDrop(root))};
  effects.mountainRain='SE_ENE_ANAMONEA/036_0004_SE_ENE_ANAMONEA_SPLASH'
 }
 function spawn(r,s){
  // Random at 08000E50, with a room-local seed. The browser has no
  // global GBA random stream shared with other subsystems.
  function random(mask){
   const n=Math.imul(r.seed,3);
   r.seed=(n>>>13)|(n<<19);return (r.seed>>>1)&mask
  }
  const d=r.drops.find(o=>!o.live);
  d.x=s.x+120+rainROM.offsetsX[random(7)];
  d.y=s.y+80+rainROM.offsetsY[random(3)];
  const speed=rainROM.speeds[random(3)],[dx,dy]=rainROM.directions[random(3)];
  d.dx=Math.trunc(speed*dx/256)/256;d.dy=Math.trunc(speed*dy/256)/256;
  d.h=200;d.speed=3;d.splash=0;d.live=true;
  d.body.visible=d.shade.visible=true;d.spray.visible=false
 }
 function step(d,s){
  if(d.h>0){
   d.h=Math.max(0,d.h-d.speed);d.speed+=40/256;
   if(d.h>0){d.x+=d.dx;d.y+=d.dy}
   else if(d.x>=0&&d.x<W*16&&abs(d.x-hero.position.x*16)<130)sound('mountainRain')
  }else if(++d.splash>=rainROM.splash){
   d.live=d.body.visible=d.shade.visible=d.spray.visible=false;return
  }
  if(d.h>=8||d.splash>=rainROM.lethal)return;
  // gHitbox_0 and gPlayerHitbox have identical -3 offsets and radii 6.
  const x=Math.floor(hero.position.x*16),y=Math.floor(hero.position.z*16);
  if(abs(x-Math.floor(d.x))<12&&abs(y-Math.floor(d.y))<12&&!sheltered(x,y,s))roadHurt()
 }
 function draw(d,s){
  const x=d.x/16,z=d.y/16,h=groundHeight(x,z);
  const roof=covered((d.x+s.u)>>3,(d.y+s.v)>>3);
  const floor=roof?3.2:h+.03;
  const {shade,body,spray}=d;
  if(d.h>0){
   const k=256/(256+2*Math.max(0,d.h-64));
   shade.position.set(x,floor+.015,z+5/16);
   shade.scale.set(1.86*k,.93*k,1);
   body.position.set(x,floor+d.h/16,z);
   body.scale.set(1,.92,1);return
  }
  shade.visible=false;spray.visible=true;
  const t=d.splash/rainROM.splash,r=1.15+1.1*t;
  body.position.set(x,floor,z);
  body.scale.set(r*(1-t*t),.41*(1-t)**3,r*(1-t*t));
  spray.position.set(x,floor,z);
  spray.children.forEach((tip,i)=>{
   const a=2*pi*i/3+d.x,b=.25+t;
   tip.position.set(b*sin(a),3.7*t*(1-t),b*cos(a));
   tip.rotation.x=t*3;tip.scale.setScalar(.22*(1-t))
  })
 }
 function update(dt){
  const r=active.userData.rain;
  if(!r||sequence||room!=='pm2')return;
  const s=scroll();
  r.roof.position.set(-s.u/16,0,-s.v/16);
  r.elapsed+=dt*60;
  while(r.elapsed>=1){
   r.elapsed--;
   for(const d of r.drops)if(d.live)step(d,s);
   if(sequence)return;
   if(--r.timer===0){spawn(r,s);r.timer=15}
  }
  for(const d of r.drops)if(d.live)draw(d,s)
 }
 return {populate,update,sheltered,scroll,surfaces}
})();
