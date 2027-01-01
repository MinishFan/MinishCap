'use strict';
// Visual relief only. The ROM controls all movement and groundBase still
// follows the original mountain grade, including under the climbing wall.
const crenelScenery=(()=>{
 // Inset from the collision boundary, relative elevation, reflected light.
 // The darker seam beneath the lip runs continuously around both kinds of turn.
 const ledgeHeights=new Map();
 const profile=[[.004,0,.40],[.023,.085,.74],[.061,.19,1.08],[.096,.55,.92],
  [.108,.72,.72],[.087,.785,.99],[.107,.89,1.29],[.161,.967,2.25],[.254,1,2.68]];
 // A deeper seam under the light-catching lip separates cave walls
 // from walkable paths, including the near side facing away from view.
 const caveLight=[.26,.48,1.24,1.14,.46,.63,1.64,3.52,3.28];
 const exposed=new WeakSet();
 const corners=[[0,0,1,0,0,1],[1,0,0,1,-1,0],[1,1,-1,0,0,-1],[0,1,0,-1,1,0]];
 function relief(x,z,t){
  const low=t===112||t===991;
  return (low?.53:1.13)+.061*sin(.95*x+.49*z)+.045*cos(1.43*z-.64*x)
 }
 function sand(quad,row,climb=false,shelves=null){
  const uv=row.flatMap(([x,,z])=>climb?[x/3.6,z/3.4]:[(x+.32*sin(.84*z))/3.75,(z+.21*cos(.86*x))/3.75]);
  // Sample the four tiles sharing a corner, so both faces agree on the
  // shaded foot of a cliff. Leave the paths through cut openings sunlit.
  const light=row.map(([x,,z])=>{
   const day=climb?1.18+.09*cos(x):2.32+.19*sin(.85*x+.57*z)+.14*cos(.93*z-.34*x);
   if(!shelves)return day;
   let shade=0;
   for(let v=Math.max(0,z-1);v<=z&&v<H;v++)for(let u=Math.max(0,x-1);u<=x&&u<W;u++){
    const i=u+v*W;
    if(shelves[i])shade+=landTypes[i]===112?.16:.23
   }
   return day*((climb?1.08:1.28)-shade*(1-entrances.cut(x,z)))
  });
  quad(climb?'crenelCliff':'crenelOchre',...row,uv,climb?0xf9c2a2:shelves?0xe8ffff:0xfffaff,light)
 }
 function contour(x,z,blocked,point,turn=.444){
  const chain=[];
  // Each corner contributes either one shared point, a convex quarter
  // circle, or an inner fillet. Only edges facing a free cell need a wall.
  for(const [u,v,ax,az,bx,bz] of corners){
   const left=!blocked(x-ax,z-az),right=!blocked(x-bx,z-bz);
   const outer=left&&right,inner=!left&&!right&&!blocked(x-ax-bx,z-az-bz);
   const steps=outer?6:inner?4:0;
   for(let n=0;n<=steps;n++){
    const angle=steps?n*pi/(2*steps):0;
    const vertex=([inset,f])=>{
     let a=left?inset:0,b=right?inset:0;
     if(outer){
      const radius=turn-inset;
      a=turn-radius*cos(angle);b=turn-radius*sin(angle)
     }else if(inner){a=inset*sin(angle);b=inset*cos(angle)}
     return point(u+a*ax+b*bx,v+a*az+b*bz,f)
    };
    chain.push({vertex,face:n>0||left,top:vertex(profile.at(-1)),start:n===0,u,v})
   }
  }
  return chain
 }
 // Shape the exposed lip and the shaded rock below it inside a chasm.
 // Adjoining drops share their rim, and retain the original floor grade.
 function drop(quad,x,z,open,height,bottom,key,tint,cap){
  const abyss=(u,v)=>u<0||u>=W||v<0||v>=H||open(u+v*W);
  if(abyss(x-1,z)&&abyss(x+1,z)&&abyss(x,z-1)&&abyss(x,z+1)&&
     abyss(x-1,z-1)&&abyss(x+1,z-1)&&abyss(x-1,z+1)&&abyss(x+1,z+1))return;
  const point=(u,v,offset)=>[x+u,offset===null?bottom:height(x+u,z+v)+offset,z+v];
  const chain=contour(x,z,abyss,point,.49);
  const lip=[.115,.019],seam=[.179,-.068],foot=[.234,null];
  const uv=([u,h,v])=>[(u+.82*v)/3.48,(v-.63*u+2*h)/3.48];
  const band=(k,row,light)=>quad(k,...row,row.flatMap(uv),tint,light);
  let prev=chain.at(-1);
  for(const p of chain){
   if(p.face){
    const start=point(prev.u,prev.v,0),a=prev.vertex(lip),b=p.vertex(lip);
    const c=prev.vertex(seam),d=p.vertex(seam);
    const rim=[start,a,b,p.start?point(p.u,p.v,0):start];
    if(cap)cap(rim);
    else band(key,rim,[1.12,1.63,1.63,1.12]);
    band('rock',[a,c,d,b],[1.23,.89,.89,1.23]);
    band('rock',[c,prev.vertex(foot),p.vertex(foot),d],[.82,.095,.095,.82])
   }
   prev=p
  }
 }
 // Anchor the bevel, submerged skirt and wash to one contour. The
 // shoreline is decoration only, including along walkable shallows.
 function shore(quad,x,z,wet,water,level,bank){
  if(wet(x-1,z)&&wet(x+1,z)&&wet(x,z-1)&&wet(x,z+1)&&
     wet(x-1,z-1)&&wet(x+1,z-1)&&wet(x-1,z+1)&&wet(x+1,z+1))return;
  const chain=contour(x,z,wet,(u,v,y)=>[x+u,y,z+v]);
  const rim=p=>[x+p.u,level(x+p.u,z+p.v),z+p.v];
  const uv=([u,,v])=>[u/3.75,v/3.75];
  const lip=[.09,water+.043],toe=[.153,water-.04];
  const wash=[level?.102:.006,water+.021],fade=[.438,water+.021];
  const cap=bank?.style||'crenelOchre',wall=bank?.wall||bank?.style||'crenelCliff';
  let prev=chain.at(-1);
  for(const p of chain){
   if(p.face){
    if(level){
     const a=prev.vertex(lip),b=p.vertex(lip),start=rim(prev);
     const edge=[start,a,b,p.start?rim(p):start];
     quad(cap,...edge,edge.flatMap(uv),bank?.tint||0xfffaff,[2.32,1.58,1.58,2.32]);
     quad(wall,a,prev.vertex(toe),p.vertex(toe),b,[0,.8,0,.7,.25,.7,.25,.8],bank?.tint||0xffdea6,
      bank?[1.22,.47,.47,1.22]:undefined)
    }
    const foam=[prev.vertex(wash),prev.vertex(fade),p.vertex(fade),p.vertex(wash)];
    quad('surf',...foam,foam.flatMap(uv),0xffffff,[1,0,0,1])
   }
   prev=p
  }
 }
 // Codes 81–95 are gravel that grown Link steps over. Each Minish
 // collision bit marks an 8 × 8 patch. Join touching patches into a
 // low, rounded ridge so the path stays visible at either player size.
 function gravel(quad,heightAt){
  const pitch=W*2,patches=new Set();
  for(const [i,c] of groundCodes.entries()){
   if(c<81||c>95)continue;
   const mask=cartridge.tinyLookup[c-16];
   for(let j=0;j<4;j++)if(mask&(8>>j))
    patches.add(2*(i%W)+(j&1)+(2*Math.floor(i/W)+(j>>1))*pitch)
  }
  const raised=(u,v)=>u>=0&&u<pitch&&patches.has(u+v*pitch);
  for(const k of patches){
   const u=k%pitch,v=Math.floor(k/pitch),x=u*.5,z=v*.5;
   const tx=u>>1,tz=v>>1,i=tx+tz*W;
   // Follow the same two sand triangles even where the base changes
   // grade part way across a tile at the foot of the mountain.
   const nw=heightAt(tx,tz),ne=heightAt(tx+1,tz),sw=heightAt(tx,tz+1),se=heightAt(tx+1,tz+1);
   const floor=(X,Z)=>{
    const a=X-tx,b=Z-tz;
    return nw+(ne-nw)*a+(sw-nw)*b+(nw-ne-sw+se)*Math.min(a,b)
   };
   const point=(a,b,f)=>{
    const X=x+a*.5,Z=z+b*.5;
    const h=.092+.014*sin(7*X+5*Z)+.012*cos(4*X-3*Z);
    return [X,floor(X,Z)+.003+h*f,Z]
   };
   const center=point(.5,.5,1.08),chain=contour(u,v,raised,point);
   const face=(a,b,c,d,light,cap=false)=>quad(cap?'crenelOchre':'crenelCliff',a,b,c,d,
    [a,b,c,d].flatMap(([X,,Z])=>[(X-.47*Z)/1.93,(Z+.52*X+.12*sin(5*X))/1.93]),
    cap?0xffc7a2:0xffe6c6,light);
   let prev=chain.at(-1);
   for(const p of chain){
    face(center,p.top,prev.top,center,[1.94,1.66,1.66,1.94],true);
    if(p.face){
     const a=prev.vertex([.003,0]),b=p.vertex([.003,0]);
     const c=prev.vertex([.105,.67]),d=p.vertex([.105,.67]);
     face(a,c,d,b,[.38,1.16,1.16,.38]);
     face(c,prev.top,p.top,d,[.88,1.66,1.66,.88],true)
    }
    prev=p
   }
   // Seat native LA pebbles in the ridge, never in the reserved
   // entrance approaches or overhanging a walkable quadrant.
   if(entrances.omit(i)||(u+v)%2&&raised(u-1,v)&&raised(u+1,v))continue;
   const turn=1.84*u+3.43*v;
   const width=.30+.04*sin(turn),drift=.247-.685*width;
   const cx=x+.25+drift*cos(turn),cz=z+.25+drift*sin(turn);
   stone('Lively_rock_03',cx,cz,width,floor(cx,cz)-heightAt(cx,cz)+.096-width*.16,turn,0xffebce,0x4c1b07)
  }
 }
 // Warm mineral layers follow the existing rounded wall profile. Interiors
 // and other areas that borrow this contour keep their own stone finishes.
 const strata=[0,0xb77398,0xdc807f,0xffedc2,0xec946b,0xb16678,0xf4b288,0xffedb5,0xfff5dd];
 function crest(i,point,heightAt){
  if(groundCodes[i]!==15||entrances.omit(i))return;
  // Drift the edge of each pocket across the high shelves. Leave at
  // least .445 of a cell around the centre for the rotated native mesh.
  const turn=i*2.39;
  const [x,y,z]=point(.5+.055*sin(turn),.5+.055*cos(turn),1);
  const pocket=sin(1.34*x-.43*z)+cos(.56*x+1.79*z)+.27*sin(turn);
  if(pocket<.94)return;
  const h=y-heightAt(x,z);
  if(pocket>1.48+.38*cos(turn))shrineModel('ShrineIvy',active,x,z,.55+.075*sin(turn),0,0,h-.045,turn,0xdbff90,0x1e2805);
  else stone('Lively_rock_03',x,z,.53+.11*sin(turn),h-.10,turn,0xffe6c6,0x562311)
 }
 function banks(quad,heightAt,solid,tint,cap){
  ledgeHeights.clear();
  const mountain=!cap&&(room==='crenel'||terrain.area==='MtCrenel');
  if(!cap)gravel(quad,heightAt);
  const blocked=(x,z)=>x<0||x>=W||z<0||z>=H||solid[x+z*W];
  // Interpolate heights from the same four samples as the original floor.
  // Cache a shared rim elevation at each corner and blend across spur joins.
  const rises=new Float32Array((W+1)*(H+1));
  const pinned=new Uint8Array(rises.length);
  for(let z=0;z<=H;z++)for(let x=0;x<=W;x++){
   let total=0,n=0;
   for(let v=Math.max(0,z-1);v<=Math.min(H-1,z);v++)for(let u=Math.max(0,x-1);u<=Math.min(W-1,x);u++){
    const i=u+v*W;
    if(solid[i]){
     total+=relief(x,z,landTypes[i]);n++;
     if(entrances.omit(i))pinned[x+z*(W+1)]=1
    }
   }
   if(n)rises[x+z*(W+1)]=total/n
  }
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){
   const i=x+z*W,t=landTypes[i];
   if(!solid[i])continue;
   const green=!cap&&(t===1058||t===427&&z===11&&x>50&&x<58);
   // Keep the banded rock on the vertical face. The fine-grained LA
   // sandstone across the crown reads differently from the floor.
   const key=cap?.key==='rock'?'crenelOchre':cap?.key||'crenelOchre';
   const col=cap?.color||(mountain?0xeeb4ba:0xffc49a);
   const tile=[[x,heightAt(x,z),z],[x,heightAt(x,z+1),z+1],
    [x+1,heightAt(x+1,z+1),z+1],[x+1,heightAt(x+1,z),z]];
   const r=x+z*(W+1);
   const mix=(a,b,c,d,u,v)=>(1-u)*((1-v)*a+v*b)+u*((1-v)*d+v*c);
   function point(u,v,f,edge=false){
    const y=mix(tile[0][1],tile[1][1],tile[2][1],tile[3][1],u,v);
    const rim=mix(rises[r],rises[r+W+1],rises[r+W+2],rises[r+1],u,v);
    const lift=f*(1-entrances.cut(x+u,z+v));
    // Let long ledges drift gently within the solid tiles. Adjacent
    // faces sample the same world coordinates. Pin the foot, the cave
    // cuts and the outer room limits to their original positions.
    const X=x+u,Z=z+v;
    const pin=mix(pinned[r],pinned[r+W+1],pinned[r+W+2],pinned[r+1],u,v);
    const drift=edge?.058*lift*Math.min(1,X,Z,W-X,H-Z)*(1-pin):0;
    return [X+drift*sin(.83*X+1.81*Z),y+rim*lift-.014*(1-lift),Z+drift*cos(1.71*X-.56*Z)]
   }
   const center=point(.5,.5,1),chain=contour(x,z,blocked,(u,v,f)=>point(u,v,f,true),.49);
   if(!cap&&t===112)ledgeHeights.set(i,center[1]);
   if(mountain&&t===428)crest(i,point,heightAt);
   // A narrow opening can sit halfway along a straight edge. Sample
   // inside the span so the wall follows the arch instead of bridging it.
   if(entrances.omit(i))for(let j=chain.length-1;j>=0;j--){
    const b=chain[j],a=chain.at(j-1);
    if(!b.start)continue;
    const samples=[];
    for(const f of [.25,.5,.75]){
     const vertex=level=>{
      const [x0,,z0]=a.vertex(level),[x1,,z1]=b.vertex(level);
      return point(x0+(x1-x0)*f-x,z0+(z1-z0)*f-z,level[1])
     };
     const top=vertex(profile.at(-1));
     if(b.face||entrances.cut(top[0],top[2])>0)samples.push({vertex,face:b.face,top})
    }
    if(samples.length)chain.splice(j,0,...samples)
   }
   if(chain.some(p=>p.face)||entrances.omit(i)){
    if(cap)quad(cap.key,...tile,[0,0,0,.33,.33,.33,.33,0],cap.color,[.76,.76,.76,.76]);
    else sand(quad,tile,false,mountain?solid:null)
   }
   const uv=([u,,v])=>cap?[(u+.4*v)/3.2,(v-.4*u)/3.2]:[u/3.5,v/3.5];
   const shade=([u,,v])=>mountain?
    1.72+.36*cos(.72*u+.95*v)+.27*sin(1.48*v-.57*u)+.21*cos(3.21*u-1.6*v):
    cap?1.39+.22*cos(.91*u+.77*v)+.14*sin(1.54*v-.45*u):1.55+.095*cos(.91*u+.77*v);
   // The narrow bean-cave channel runs north to south through three
   // otherwise solid cells. Continue each quarter-tile sample along its
   // length so the side slopes never pinch together at a fan centre.
   const channel=room==='crenel'&&(t===1002||t===1063);
   if(channel){
    const south=blocked(x,z+1)?1:1-profile.at(-1)[0];
    for(let u=0;u<1;u+=.25)for(const [a,b] of [[0,.5],[.5,south]]){
     const strip=[point(u,a,1),point(u,b,1),point(u+.25,b,1),point(u+.25,a,1)];
     quad(key,...strip,strip.flatMap(uv),col,strip.map(shade))
    }
   }
   let previous=chain.at(-1);
   for(const p of chain){
    const row=[center,p.top,previous.top,center];
    if(!channel)quad(key,...row,row.flatMap(uv),col,row.map(shade));
    if(green){
     const alpha=row.map(([u,,v])=>{
      let n=0;
      for(const dz of [-.11,.11])for(const dx of [-.11,.11]){
       const a=Math.floor(u+dx),b=Math.floor(v+dz),type=landTypes[a+b*W];
       if(type===1058||type===427&&b===11&&a>50&&a<58)n++
      }
      return n===4?1:0
     });
     const grass=row.map(([x,y,z])=>[x,y+.006,z]);
     quad('path_grass',...grass,row.flatMap(uv),0xbcfc76,[1.3,1.26,1.26,1.3],alpha)
    }
    if(p.face){
     let a=previous.vertex(profile[0]),b=p.vertex(profile[0]);
     for(let j=1;j<profile.length;j++){
      const c=previous.vertex(profile[j]),d=p.vertex(profile[j]);
      const wallUV=([u,,v],level)=>[(u+.82*v)/3.48,.06+profile[level][1]*.83];
      const lower=cap?caveLight[j-1]:profile[j-1][2],upper=cap?caveLight[j]:profile[j][2];
      quad('crenelStrata',a,c,d,b,[...wallUV(a,j-1),...wallUV(c,j),...wallUV(d,j),...wallUV(b,j-1)],
       mountain?strata[j]:!cap&&j>=7?0xffefb8:tint,[lower,upper,upper,lower]);
      a=c;b=d
     }
    }
    previous=p
   }
  }
  return solid
 }
 // The terrain batch keeps UV seams separate. Average the normal on each
 // side of those seams within a single band, keeping the cap independent.
 function smooth(geometry,crease=-1){
  const {position:p,normal:n}=geometry.attributes;
  // Most indoor floors are entirely flat. Only join vertices on a
  // surface that actually turns, and retain sharp wall-to-floor cuts.
  if(crease>0&&!n.array.some(v=>v!==0&&Math.abs(v)<.99999))return;
  const joined=new Map(),vertices=[];
  for(let i=0;i<p.count;i++){
   const k=Math.round(p.getX(i)*2048)*2**34+Math.round(p.getZ(i)*2048)*2**16+Math.round(p.getY(i)*2048);
   let v=joined.get(k);
   if(!v){v=new V();joined.set(k,v)}
   v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i);vertices.push(v)
  }
  for(const v of joined.values())v.normalize();
  for(let i=0;i<vertices.length;i++){
   const v=vertices[i];
   if(crease>0&&n.getX(i)*v.x+n.getY(i)*v.y+n.getZ(i)*v.z<crease)continue;
   n.setXYZ(i,v.x,v.y,v.z)
  }
 }
 // Never stretch the axes of a stone separately. Width is the only size input.
 function stone(key,x,z,width,y,angle,tint=0xffc08a,glow=0x451b09,parent=active){
  const o=shrineModel(key,parent,x,z,width,0,0,y,angle,tint,glow);
  // These LA rocks use a dark, baked albedo. Lift it in linear colour
  // space while preserving the original highlights and shadow response.
  if(key.startsWith('Lively_rock'))o.traverse(m=>{
   if(!m.isMesh||exposed.has(m.material))return;
   m.material.color.multiplyScalar(3.35);
   exposed.add(m.material)
  });
  return o
 }
 function hold(x,z){
  const odd=(Math.floor(z)&1)!==0;
  stone('Lively_rock_01',x+(odd?.2:-.2),z,.56,-.055,odd?.14:-.14,0xfffbc1,0x70371d)
 }
 function root(x,z,i){
  if(landTypes[i-1]===983&&i%W)return;
  const trunk=group(active,x+(landTypes[i+1]===983?.5:-.5),-.09,z-.55);
  const wood=shrineModel('LATrunk',trunk,0,0,1.76,1.48,1.63,.02,.14,0xd18c60);
  wood.rotation.y=(z%2)*.34;
  shrineModel('WoodFenceSingle',trunk,0,0,.87,.17,.87,1.4,0,0xf6be83);
  for(const d of [-1,1]){
   const limb=shrineModel('WoodFenceSingle',trunk,d*.22,0,.27,.87,.27,1.09,0,0xbc7544);
   limb.rotation.z=-d*.84
  }
 }
 // A spur follows a run of low mountain tiles in the source map. Seat one
 // cluster on its crest, aligned with the longer axis. Leave the sand bare.
 function spurs(){
  const reserved=new Set();
  const spur=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&landTypes[x+z*W]===112&&!entrances.omit(x+z*W);
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){
   const i=x+z*W;
   if(!spur(x,z)||reserved.has(i))continue;
   const across=spur(x+1,z)&&spur(x+2,z),along=spur(x,z+1)&&spur(x,z+2);
   if(!across&&!along)continue;
   const cx=x+.5+(across?1:0),cz=z+.5+(across?0:1);
   // Keep the side stones on the same ROM ridge. The cap at a
   // higher neighbour is often above the nominal height of a low spur.
   const put=(offset,key,width,turn)=>{
    const u=cx+(across?offset:0),v=cz+(across?0:offset);
    const h=ledgeHeights.get(Math.floor(u)+Math.floor(v)*W);
    if(h===undefined)return;
    const base=groundBase(u,v);
    stone(key,u,v,width,h-base-.12,turn,0xffe6c6,0x562311)
   };
   put(0,'Lively_rock_02',1.02,across?.23:1.55);
   put(.64,'Lively_rock_03',.72,across?.94:.14);
   if(along||spur(x-1,z))put(-.58,'Lively_rock_03',.55,1.73);
   for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)reserved.add(Math.floor(cx)+u+(Math.floor(cz)+v)*W)
  }
 }
 return {banks,sand,shore,drop,contour,smooth,stone,hold,root,spurs,relief}
})();
