'use strict';
// A tile is 16 US cartridge pixels. The two grids describe the floor and
// upper walkways. Heights stay independent of animation and prop placement.
const shrineStep=.91,shrineRailWidth=.23;
let shrineArtId='',shrineUpper,shrineFloorIds,shrineArtClock=0;
const shrineEffects=[],shrinePaints=new Map();
function shrineDeck(id,x,z){
 const inside=(l,t,r,b)=>x>=l&&z>=t&&x<r&&z<b;
 switch(id){
 case 'd1':return inside(12,0,17,8);
 case 'd2':return inside(10,7,15,15);
 case 'd5':return inside(6,0,10,17);
 case 'd6':return inside(0,9,6,16)||inside(23,9,29,16);
 case 'd7':return inside(6,0,11,6);
 case 'd20':return inside(3,9,18,16);
 case 'd21':return inside(0,0,9,6)
 }
 return false
}
function shrineRamp(id,x,z){
 if(id==='d5'&&z>=3&&z<4&&x>=5&&x<7)return (x-5)/2;
 if(id==='d6'&&(x>=3&&x<4||x>=25&&x<26)&&z>=15&&z<17)return (17-z)/2;
 if((id==='d7'&&x>=8&&x<9||id==='d21'&&x>=6&&x<7)&&z>=5&&z<7)return (7-z)/2;
 if(id==='d20'&&x>=6&&x<9&&z>=16&&z<18)return (18-z)/2;
 return null
}
function shrineGroundHeight(x,z){
 if(shrinePassage(shrineArtId,x,z)&&typeof shrineLayer!=='undefined'&&shrineLayer===1)return 0;
 if(shrineArtId==='d6'&&(x>=11&&x<12||x>=17&&x<18)&&(z>=6&&z<9||z>=16&&z<19)){
  const radius=abs(z-12.5);
  return Math.max(.02,.212*Math.sqrt(6.5*6.5-radius*radius)-.21+Math.max(0,5-radius)*.13)
 }
 return shrineStep*(shrineRamp(shrineArtId,x,z)??Number(shrineDeck(shrineArtId,x,z)))
}
function shrinePassage(id,x,z){
 return id==='d5'&&x>=6&&x<10&&z>=8&&z<9||id==='d2'&&x>=10&&x<15&&z>=9&&z<10
}
function shrineCell(x,z){
 if(x<0||x>=W||z<0||z>=H)return 0;
 const index=z*W+x;
 return shrineDeck(shrineArtId,x,z)?shrineUpper[index]:landTypes[index]
}
// The same Field_11M atlas supplies the floor, pillar caps and wall trim.
// Keep the worn versions of the sanctuary's relief in their cartridge cells.
const shrineReliefs=new Set([23,24,25,43,44,330,331,332,345,346,347]);
const pavingTones={
 stone:[.69,1.27,1.86],ledge:[.69,1.44,2.52],moss:[.54,1.13,1.83],
 relief:[.29,.94,1.94],blue:[.41,.84,3.8],amber:[1.28,1.43,1.35],
 brass:[1.59,1.74,1.32],portal:[.4,1.16,2.32]
};
// Dress one side of a dungeon drop. Each tile contributes half of both
// bends, so the two faces meet on the bisector even on a one-tile island.
// The small overhang covers the square floor corner without moving the
// landing, its collision or the full-size face used by the lighting pass.
function dungeonLip(quad,x,z,y,dx,dz,open,key,tint,base=y-.13){
 const u=x+.5+dx*.5,v=z+.5+dz*.5;
 const point=(s,t,n,h)=>[u+dz*s*t+dx*n,h,v-dx*s*t+dz*n];
 const ends=s=>{
  const a=x+s*dz,b=z-s*dx,side=open(a,b),diagonal=open(a+dx,b+dz);
  const section=(t,n,r,m)=>[point(s,t,n,y+.005),point(s,r,m,y+.013),point(s,r,m,base)];
  // Keep the trim straight between turns. Two diagonally touching
  // platforms stop at the common corner instead of bridging the gap.
  if(side!==diagonal)return [side?section(.42,-.08,.5,0):section(.5,-.08,.5,.085)];
  const arc=[],sign=side?1:-1,r=side?.185:.32;
  for(let i=0;i<=3;i++){
   const a=pi*i/12,c=cos(a),q=sin(a);
   const inner=r-sign*(side?.08:.14),outer=r+sign*.085;
   arc.push(section(.5-r+inner*q,sign*(inner*c-r),.5-r+outer*q,sign*(outer*c-r)))
  }
  return arc
 };
 const path=ends(-1).reverse().concat(ends(1));
 for(let i=1;i<path.length;i++){
  const [a,b,c]=path[i-1],[d,e,f]=path[i];
  const along=([x,,z])=>(x*dz-z*dx)*.5;
  const l=along(b),r=along(e);
  // Keep the cut stone horizontal on all four sides of the hole.
  quad(key,a,b,e,d,[l,.24,l,.29,r,.29,r,.24],tint,[.64,1,1,.64]);
  const t=(y-base)*.5;
  quad(key,b,c,f,e,[l,0,l,t,r,t,r,0],tint,[.38,.075,.075,.38])
 }
}
function shrinePaving(quad,x,z,y,tile,deck,shade,at){
 const relief=shrineReliefs.has(tile);
 const crest=room==='shrine'&&x>=9&&x<=11&&z>=11&&z<=13;
 const seed=(Math.imul(x+23,73856093)^Math.imul(z+37,19349663))>>>0;
 const split=seed%23===1||tile>=198&&tile<=204,moss=seed%8===1;
 const tone=crest?'portal':tile===23?'blue':tile===24?'amber':relief?'relief':
            deck?'ledge':moss?'moss':'stone';
 const color=new T.Color().setRGB(...pavingTones[tone]).multiplyScalar(.92+(seed%13)*.009);
 const pattern=crest?3:relief?(tile>=330||tile===44?4:3):split?2:moss?1:0;
 const [cx,cz]=shrinePatterns[pattern];
 // Vary the crop of plain limestone to break up repeated light flecks.
 const plain=pattern===0&&seed%5!==0;
 const size=relief||crest?60:split||moss?53:plain?25+seed%8:42;
 const offX=plain?(seed>>>5)%37-18:0,offZ=plain?-20:0;
 // The entrance emblem spans the entire 3 by 3 panel. Other carvings
 // repeat once per metatile, right up to the water and wall boundaries.
 const u=crest?cx-size+(x-9)*size*2/3:cx-size+offX;
 const v=crest?cz-size+(z-11)*size*2/3:cz-size+offZ;
 const span=crest?size*2/3:size*2;
 const uv=[u,v,u,v+span,u+span,v+span,u+span,v].map(q=>q/768);
 if(!crest&&!relief)uv.push(...uv.splice(0,2*((seed>>>8)%4)));
 const rim=crest?.006:relief?.021:.013;
 const corners=(inset,h)=>[[x+inset,h,z+inset],[x+inset,h,z+1-inset],
                            [x+1-inset,h,z+1-inset],[x+1-inset,h,z+inset]];
 const face=corners(rim,y),joint=corners(0,y-.014);
 quad('shrinePaving',...face,uv,color,shade);
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  const edge=[...uv.slice(i*2,i*2+2),...uv.slice(j*2,j*2+2)];
  const shadow=relief?.39:.54;
  quad('shrinePaving',joint[i],joint[j],face[j],face[i],edge.concat([...edge.slice(2),...edge.slice(0,2)]),color,
       [shade[i]*shadow,shade[j]*shadow,shade[j],shade[i]]);
  if(!relief&&!crest)continue;
  const dx=[-1,0,1,0][i],dz=[0,1,0,-1][i];
  const next=at(x+dx,z+dz);
  if(crest?next>=731&&next<=765:shrineReliefs.has(next))continue;
  // A continuous woven edge follows the outside of each inlaid area.
  const a=corners(.023,y+.002),b=corners(crest?.139:.093,y+.002);
  quad('shrinePaving',a[i],a[j],b[j],b[i],[6,482,176,482,176,514,6,514].map(q=>q/768),
       new T.Color().setRGB(...pavingTones.brass),[shade[i],shade[j],shade[j],shade[i]])
 }
}
function shrineSurfaces(id,{top,skirt,quad}){
 shrineArtId=id;
 shrineUpper=new Uint16Array(raw64(terrain.top.types));
 shrineFloorIds=new Uint16Array(raw64(terrain.bottom.tiles));
 const upperIds=new Uint16Array(raw64(terrain.top.tiles));
 const tileAt=(x,z)=>x<0||x>=W||z<0||z>=H?-1:(shrineDeck(id,x,z)?upperIds:shrineFloorIds)[z*W+x];
 const water=t=>t===57||t===60||t===1224;
 const shallow=t=>t===56||t===58||t===1207;
 const shelf=new T.Color(0xa8ffff).multiplyScalar(1.32);
 const edges=[[0,-1],[1,0],[0,1],[-1,0]];
 function face(corners,y,style,color,scale,shade){
  const [[x,z],,[right,bottom]]=corners;
  const u=x/scale,v=z/scale,r=right/scale,b=bottom/scale;
  quad(style,[x,y[0],z],[x,y[1],bottom],[right,y[2],bottom],[right,y[3],z],[u,v,u,b,r,b,r,v],color,shade)
 }
 // One waterline per floor, including the walkable shelves. Matching
 // the swimming plane keeps a vertical rock skirt out of the river.
 function depth(t){return t===991?-1.35:water(t)||shallow(t)?-.17:0}
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const t=shrineCell(x,z),tile=tileAt(x,z),deck=shrineDeck(id,x,z),wet=water(t);
  // Use the lighter water texture on the walkable shelf around the
  // barrel landing, boarding lip and mushroom banks.
  const damp=shallow(t);
  const ledge=deck?shrineStep:0,ramp=shrineRamp(id,x+.5,z+.5)!==null;
  const h=(dx,dz)=>(ramp?shrineStep*shrineRamp(id,x+dx,z+dz):ledge)+depth(t);
  const ys=[h(.001,.001),h(.001,.999),h(.999,.999),h(.999,.001)];
  const outside=(t===784||t===0)&&!deck;
  let style='shrinePaving',color=0xffffff,scale=4;
  if(id==='d32'){style='barrelFloor';color=0xffd692;scale=4}
  else if(wet||damp){style='shallows';color=damp?shelf:t===60?0xbbf8ff:0x4caafa;scale=5}
  else if(t===991){style='rock';color=0x1d333e}
  else if(outside){style=tile===30?'grass':'forest';color=0x456751;scale=5}
  else if([54,55].includes(t)){style='step';color=0xd7d3a9;scale=2}
  else if(ramp||[145,146,157,961,979,980,981].includes(t)){style='shrineStone';color=0x516960;scale=2}
  else if(t>=916&&t<=960){style='abbeyFloor';color=0x8199a7}
  else if(t===1226||t===1227){style='shrineStone';color=0x637b71}
  const shade=[1,1,1,1];
  // Paint contact shadows into the buffered vertex colors at the wall foot.
  for(let i=0;i<4;i++){
   const [dx,dz]=edges[i],n=shrineCell(x+dx,z+dz),j=(3-i+4)%4,k=(4-i)%4;
   if(n>=916&&n<=960||n===112||n>=897&&n<=915){shade[j]*=.73;shade[k]*=.73}
   else if((wet||damp)&&!water(n)&&!shallow(n)){shade[j]*=1.37;shade[k]*=1.37}
   // Darken the foot of the raised galleries, keeping the river,
   // stair treads and both ends of a ramp at their original brightness.
   if(!deck&&!wet&&!damp&&!ramp&&shrineDeck(id,x+dx,z+dz)&&shrineRamp(id,x+dx+.5,z+dz+.5)===null){
    shade[j]*=.74;shade[k]*=.74
   }
  }
  if(shrinePassage(id,x,z)){
   shrinePaving(quad,x,z,0,shrineFloorIds[z*W+x],false,shade.map(v=>v*.7),tileAt);
   continue
  }
  // Sink only the visible backing below the stair mesh. The two
  // collision layers and the analytical walking surface stay intact.
  const recess=t===145||t===157&&shrineCell(x,z+1)===145;
  const drop=recess?.85:ramp&&!wet?.068:0;
  // Recess the blocked deck edge behind the sloping rail. Otherwise
  // the top of the terrace cuts through the middle of the balustrade.
  let left=x,right=x+1,back=z,front=z+1;
  if(deck&&(t===937||t===938||t===939)){
   if(shrineCell(x-1,z)===942)left+=shrineRailWidth;
   if(shrineCell(x+1,z)===942)right-=shrineRailWidth;
   if(shrineCell(x,z-1)===942)back+=shrineRailWidth;
   if(shrineCell(x,z+1)===942)front-=shrineRailWidth
  }
  const corners=[[left,back],[left,front],[right,front],[right,back]];
  if(style==='shrinePaving')shrinePaving(quad,x,z,ledge,tile,deck,shade,tileAt);
  else if(style==='shallows'&&!ramp){
   // Share the rounded bank and depth blend on both river levels. The
   // six sloping tiles in d20 carry the continuous waterfall instead.
   top('shallows',x,z,x+1,z+1,ys[0],color,scale,null,shade);
   top('caustic',x,z,x+1,z+1,ys[0]+.008,0xd9faff,3.3,null,shade)
  }else{
   face(corners,drop?ys.map(y=>y-drop):ys,style,color,scale,shade);
   if(t===60)face(corners,ys.map(y=>y+.008),'caustic',0xffffff,1.2,shade)
  }
  for(let i=0;i<4;i++){
   const [dx,dz]=edges[i],nx=x+dx,nz=z+dz,n=shrineCell(nx,nz);
   const lo=(shrineDeck(id,nx,nz)?shrineStep:0)+depth(n);
   const a=(3-i+4)%4,b=(4-i)%4,hi=Math.max(ys[a],ys[b]);
   if(shrineRamp(id,nx+.5,nz+.5)!==null&&((id==='d5'&&dx)||(id!=='d5'&&dz)))continue;
   if(shrinePassage(id,nx,nz)&&dz)skirt('rock',...corners[a],...corners[b],0,hi,0x6a8fa2,2);
   if(hi>lo+.012)skirt(wet?'shallows':'rock',...corners[a],...corners[b],lo-.015,hi,wet?0x67daeb:0x6a8fa2,2);
  }
 }
}
function setBarrelTravel(zInTiles){
 const floor=land.children.find(o=>o.name==='Terrain barrelFloor');
 if(floor)floor.material.map.offset.y=zInTiles*.25
 const staves=land.getObjectByName('Moving staves');
 if(staves)for(const [i,board] of staves.children.entries()){
  board.position.z=.5+((i-zInTiles)%10+10)%10;
  board.visible=board.position.z<9.78
 }
}
function shrineTint(mesh,color,emission=0){
 const mat=mesh.material,key=mat.uuid+' '+color+' '+emission;
 if(!shrinePaints.has(key)){
  const next=mat.clone();
  next.color.setHex(color);
  next.emissive.setHex(emission);
  shrinePaints.set(key,next)
 }
 mesh.material=shrinePaints.get(key)
}
function shrineModel(name,p,x,z,w,h,d,y=0,turn=0,tint=0,emission=0){
 const o=asset(name,p,x,z,-w,y),s=cache[name].size;
 o.scale.set(w/s.x,h? h/s.y:w/s.x,d&&s.z?d/s.z:w/s.x);
 o.rotation.y=turn;
 if(tint||emission)o.traverse(m=>{if(m.isMesh)shrineTint(m,tint||0xffffff,emission)});
 return o
}
// Round the spinning warp rim around its circular plate. Other props
// share the LA pool mesh, so keep its original geometry and UVs intact.
let warpRim;
function warpPool(parent,x,z,w,h,d,y,tint,emission){
 const pool=shrineModel('ShrinePool',parent,x,z,w,h,d,y,0,tint,emission);
 const mesh=pool.children[0];
 if(!warpRim){
  warpRim=mesh.geometry.clone();
  const p=warpRim.attributes.position,size=cache.ShrinePool.size;
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getZ(i);
   p.setX(i,u*Math.sqrt(1-2*(v/size.z)**2));
   p.setZ(i,v*Math.sqrt(1-2*(u/size.x)**2))
  }
  warpRim.computeVertexNormals();warpRim.computeBoundingBox();warpRim.computeBoundingSphere()
 }
 mesh.geometry=warpRim;
 return pool
}
// Shop_01A has two wick tips below the top of its wall bracket.
// Transform their actual mesh coordinates, but keep the flames upright
// and sample the floor at the bracket so both sit on the same ledge.
function lightSconce(o,size=.38){
 o.updateMatrix();
 const base=o.userData.bridge?0:groundBase(o.position.x,o.position.z);
 for(const side of [-.25,.25]){
  const {x,y,z}=new V(side,.687,.135).applyMatrix4(o.matrix);
  shrineFire(o.parent,x,y+base,z,size).userData.bridge=true
 }
 return o
}
// Set a small lamp on an existing stone post. FlameLantern carries the LA
// stand lamp and the EOW brass loop together. The lit quartz sits inside
// the loop. These fixtures are batched with the surrounding architecture.
function shrineBeacon(x,z,y,cool){
 const o=shrineModel('FlameLantern',active,x,z,.46,.62,.46,y-.055);
 for(const m of o.children)if(m.name==='Carry loop')shrineTint(m,0xffdc92,0x854313);
 shrineFire(active,x,y+.264,z+.04,.61,cool)
}
// Bake the light cast by fixed lamps and the shadow of each wall into
// the existing stone and sand. Share corner samples across the joints.
// The colours depend on the permanent architecture, never the positions
// of the movable blocks, shutters or Link. No per-frame lights are added.
function shrineVaultLight(cell,fort=false){
 const stride=W+1,points=stride*(H+1);
 const warm=new Float32Array(points),cool=new Float32Array(points),walls=new Uint8Array(points);
 function source(grid,x,z,r){
  for(let j=Math.max(0,Math.ceil(z-r));j<=Math.min(H,z+r);j++)
   for(let i=Math.max(0,Math.ceil(x-r));i<=Math.min(W,x+r);i++){
    const fall=Math.max(0,1-((x-i)**2+(z-j)**2)/(r*r)),q=j*stride+i;
    grid[q]=Math.max(grid[q],fall*fall)
   }
 }
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const t=cell(x,z);
  if(t===118)source(warm,x+.5,z+.5,3.2);
  if(t===1174||t===157||t===961||t===145||t===146)
   source(fort?warm:cool,x+.5,z+.5,3.75);
  if(t>=916&&t<=927||t===949||t===953||t===956||t===1174||fort&&(t===427||t===428)){
   const q=z*stride+x;
   walls[q]++;walls[q+1]++;walls[q+stride]++;walls[q+stride+1]++
  }
 }
 // Let the raised limestone catch more light than the cool jade below.
 const jade=new T.Color().setRGB(.67,1.11,1.37),balcony=new T.Color().setRGB(1.09,1.51,1.69);
 for(const mesh of land.children){
  if(!mesh.name.startsWith('Terrain '))continue;
  const {position:p,color:c}=mesh.geometry.attributes;
  const shrineFloor=!fort&&mesh.name==='Terrain shrinePaving';
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),q=Math.round(z)*stride+Math.round(x);
   if(x<0||x>W||z<0||z>H)continue;
   if(shrineFloor){
    const hue=p.getY(i)>.45?balcony:jade;
    c.setXYZ(i,c.getX(i)*hue.r,c.getY(i)*hue.g,c.getZ(i)*hue.b)
   }
   const gold=warm[q],aqua=cool[q];
   const light=1-.12*Math.min(3,walls[q])+.085*sin(x*.83+z*.44)*cos(z*1.14-x*.25);
   c.setXYZ(i,c.getX(i)*(light+gold*1.62+aqua*.08),
    c.getY(i)*(light+gold*.54+aqua*.79),c.getZ(i)*(light+gold*.09+aqua*1.68))
  }
 }
}
// Retain the original castle lights and spell effects. Moving fireballs
// and burning enemies have their own transforms and lifetimes.
function shrineEmber(p,x,y,z,size=1,blue=false){
 const f=group(p,x,y,z);
 const flame=shrineModel('ObjBlueQuartz',f,0,0,.39,.56,.39,0,0,blue?0x59d1ff:0xff9745,blue?0x188eff:0xff5d03);
 shrineModel('ObjBlueQuartz',f,.035,.064,.26,.38,.26,-.04,.8,0xfffcbb,blue?0x96ffff:0xffe26e);
 f.scale.setScalar(size);
 if(p!==active)shrineEffects.push(time=>{
  f.scale.y=size*(1+.11*sin(time*12+x)+.06*cos(time*21+z));
  flame.rotation.y=time*2.7
 });
 return f
}
// The same LA quartz shell and pale core as the castle lamps. Most
// candles are instanced with the furniture, so bend each tip in its own
// local space before applying its instance matrix. Both puzzle torches
// and scenery use one clock, with a different phase at each wick.
const torchClock={value:0},torchMaterials=new Map();
function torchMaterial(layer,blue,map){
 const key=layer+(blue?'Ice':'Gold');
 if(torchMaterials.has(key))return torchMaterials.get(key);
 const halo=layer==='halo',core=layer==='core';
 const mat=new T.ShaderMaterial({
  name:'Torch '+key,side:halo?T.FrontSide:T.DoubleSide,transparent:halo,depthWrite:!halo,
  blending:halo?T.AdditiveBlending:T.NormalBlending,
  uniforms:{clock:torchClock,facets:{value:map},height:{value:cache.ObjBlueQuartz.size.y},
   base:{value:new T.Color(blue?(core?0xffffff:0x56faff):(core?0xffffe8:0xffc530))},
   tip:{value:new T.Color(blue?(core?0x9bffff:0x1273ff):(core?0xffdb52:0xff3806))}},
  vertexShader:`
   uniform float clock,height;
   varying vec2 tex;
   varying float heat,pulse;
   void main(){
    mat4 world=modelMatrix;
    #ifdef USE_INSTANCING
     world=world*instanceMatrix;
    #endif
    float phase=dot(world[3].xz,vec2(4.3,6.7));
    float t=clock*10.+phase;
    pulse=.10*sin(t)+.055*cos(clock*17.-phase);
    vec3 p=position;
    tex=uv;
    ${halo?`
     heat=0.;
     // Spread the wick's light in the camera plane, even if a lantern
     // turns. The source stays at the depth and width of the flame.
     vec4 center=viewMatrix*world[3];
     center.xy+=p.xy*length(world[0].xyz)*5.6*(1.+pulse*.42);
     gl_Position=projectionMatrix*center;`:`
     float h=clamp(p.y/height,0.,1.);
     float bend=sin(t-3.1*h);
     p.y*=1.+pulse;
     p.xz*=1.08-.54*h*h;
     p.xz+=height*h*h*vec2(.13*bend,.06*cos(t*1.23-h));
     heat=h+.09*bend;
     gl_Position=projectionMatrix*viewMatrix*world*vec4(p,1.);`}
   }`,
  fragmentShader:`
   uniform sampler2D facets;
   uniform vec3 base,tip;
   varying vec2 tex;
   varying float heat,pulse;
   void main(){
    ${halo?`
     float fall=max(0.,1.-2.*length(tex-.5));
     gl_FragColor=vec4(mix(tip,base,.26),(.46+pulse)*fall*fall*fall);`:`
     float facet=texture2D(facets,tex).b;
     float h=smoothstep(.04,.94,heat+.15*(facet-.5));
     gl_FragColor=vec4(mix(base,tip,h)*(.93+.14*facet),1.);`}
    #include <colorspace_fragment>
   }`
 });
 // Expose the actual tint to the same scenery tools as the lamp bases.
 mat.color=mat.uniforms.base.value;
 torchMaterials.set(key,mat);
 return mat
}
function shrineFire(p,x,y,z,size=1,blue=false){
 const f=group(p,x,y,z);
 f.name='Torch flame';f.scale.setScalar(size);
 const shell=shrineModel('ObjBlueQuartz',f,0,0,.4,.59,.39);
 const core=shrineModel('ObjBlueQuartz',f,.022,.097,.25,.39,.255,-.01,.8);
 for(const part of [shell,core])for(const mesh of part.children){
  mesh.material=torchMaterial(part===core?'core':'shell',blue,mesh.material.map);
  mesh.castShadow=mesh.receiveShadow=false
 }
 // Keep the glow on the same switch, timer and dousing scale as the wick.
 const glow=new T.Mesh(plane,torchMaterial('halo',blue));
 glow.position.set(0,.27,.03);glow.scale.setScalar(.4);f.add(glow);
 return f
}
function updateShrineArt(dt){
 shrineArtClock+=dt;
 for(const effect of shrineEffects)effect(shrineArtClock)
}


// Interior stones share the outdoor shrine's mesh and carvings. Cache the
// finishes separately so a room change never tints an outdoor stone.
const shrineFinishes=new Map();
function stoneFinish(mesh,finish){
 const key=mesh.material.uuid+' '+finish;
 if(!shrineFinishes.has(key)){
  const mat=mesh.material.clone();
  const colors={
   slate:[.24,.79,2.14],jade:[.38,1.15,2.42],leaf:[.72,1.68,3.08],
   braid:[1.22,1.58,1.51],shaft:[2.18,4.71,5.23],steps:[1.55,1.72,1.37],
   grille:[1.33,2.38,2.53],brass:[2.66,1.92,.93],
   cornice:[2.61,1.94,.94],turquoise:[.29,1.64,3.54],
   moss:[.17,1.63,2.52],root:[.093,.39,.83],fern:[.72,2.04,2.44],weave:[2.41,2.32,1.37]
  };
  mat.color.setRGB(...colors[finish]);shrineFinishes.set(key,mat)
 }
 mesh.material=shrineFinishes.get(key)
}
// Positions here are absolute heights. packScenery adds the height of the
// deck below each part, which can differ even within one stair or parapet.
function shrineMasonry(deepwood=false){
 function slab(x,z,w,d,y,h,pattern,finish,turn=0,drop=0){
  const o=shrineModel('ObjDungeonCollapseTileLv01',active,x,z,w,h,d,y-groundBase(x,z),turn);
  entranceStone(o,pattern,drop/h);
  stoneFinish(o.children[0],finish)
 }
 function pillar(x,z,w,d,y,h,pattern=3){
  const foot=Math.min(.18,h*.16),cap=Math.min(.24,h*.23);
  const shaft=shrineModel('StonePillar',active,x,z,w*.94,h-foot-cap+.03,d*.94,y+foot-.02-groundBase(x,z));
  stoneFinish(shaft.children[0],'shaft');
  slab(x,z,w,d,y,foot,0,deepwood?'root':'jade');
  const badge=Math.min(w,d);
  if(badge<=.55)slab(x,z,w,d,y+h-cap,cap,pattern,'leaf');
  else{
   slab(x,z,w,d,y+h-cap,cap,0,deepwood?'moss':'jade');
   const side=badge*(badge>1.5?.73:.86);
   slab(x,z,side,side,y+h-cap*.08,cap*.42,pattern,deepwood?'fern':'leaf')
  }
 }
 function wall(x,z,length,width,y,h,turn,side,thin,seed,braid=true){
  const count=Math.ceil(length/(thin?1.26:1.55)),span=length/count;
  const cap=thin?.13:.245;
  const crown=deepwood?'moss':'jade';
  // A recessed bed darkens the seams between adjacent stones.
  if(count>1)slab(x,z,length-.04,width*.88,y-.02,h-.04,6,deepwood?'root':'slate',turn);
  if(deepwood&&!thin)slab(x,z,length,width*.988,y+h-cap-.076,.095,0,'root',turn);
  for(let i=0;i<count;i++){
   const shift=span*((i+.5)-count/2);
   const u=x+cos(turn)*shift,v=z-sin(turn)*shift;
   const stone=(seed+i)%9,pattern=stone===1?2:stone%3===0?1:0;
   // Recess the courses beneath an overhanging rim. The woven strip
   // faces the walking surface, including along the two diagonal cuts.
   slab(u,v,span-.008,width*.95,y-.045,h-cap+.065,6,'slate',turn);
   if(!thin)slab(u,v,span-.013,width-.014,y-.016,Math.min(.2,h*.2),0,deepwood?'root':'jade',turn);
   slab(u,v,span-.006,width,y+h-cap,cap,pattern,crown,turn);
   if(!thin&&width>=.85&&braid){
    const shift=side*(width*.5-.19);
    slab(u+sin(turn)*shift,v+cos(turn)*shift,span-.012,.245,y+h-.037,.105,5,deepwood?'weave':'braid',turn)
   }
  }
 }
 function stairs(x,z,across){
  // Eight treads follow the unmodified two-tile ramp. The centres of
  // their top faces sit on the same continuous slope used by the hero.
  const turn=across?-pi/2:0,rise=shrineStep/8;
  for(let i=0;i<8;i++){
   const offset=.875-i*.25;
   slab(x+sin(turn)*offset,z+cos(turn)*offset,1,.249,i*rise-.14,rise/2+.145,i%2?7:8,'leaf',turn)
  }
  for(const s of [-1,1]){
   const u=x+s*cos(turn)*.61,v=z-s*sin(turn)*.61;
   slab(u,v,shrineRailWidth+.006,2,shrineStep/2-.57,.77,0,'jade',turn,shrineStep);
   slab(u,v,.25,1.98,shrineStep/2+.18,.08,0,'leaf',turn,shrineStep*.99);
   slab(u+sin(turn)*.85,v+cos(turn)*.85,.288,.298,-.02,.42,3,'leaf',turn);
   slab(u-sin(turn)*.85,v-cos(turn)*.85,.288,.298,shrineStep-.2,.53,3,'leaf',turn)
  }
 }
 return {slab,pillar,wall,stairs}
}

// Extract maximal wall rectangles from the native collision-material grid.
// End caps, buttresses, cut corners and railings have separate footprints.
function buildShrineScenery(id){
 shrineEffects.length=0;
 buildGround(id);
 shrineVaultLight(shrineCell);
 const model=(name,x,z,w,h,d,y=0,turn=0,tint=0)=>shrineModel(name,active,x,z,w,h,d,y,turn,tint);
 const variation=(x,z)=>Math.abs(sin(x*92.07+z*13.4));
 if(id==='d32'){
  // Interior cutaway. Stationary steel rims frame the travelling staves.
  const staves=group(land);staves.name='Moving staves';
  for(let i=0;i<10;i++){
   const plank=shrineModel('ShrineBoard',staves,7.5,i+.5,11.27,.1,.986,-.09,0,i%2?0xcc7743:0xf8af66);
   plank.children[0].castShadow=false
  }
  for(const x of [1,14]){
   const sign=x<7?-1:1;
   for(let j=0;j<7;j++){
    const t=j/6,b=1.65*(1-t*t);
    const stave=model('ShrineBoard',x+sign*(t-.5)*1.9,5,10,.18,.4,b,pi/2,0xd18d59);
    stave.rotation.order='YXZ';stave.rotation.x=sign*(1.55-t*.94)
   }
   for(const z of [1.1,8.9]){
    model('ShrineBoard',x,z,2.1,1.76,.33,0,0,0x50687b);
    shrineBeacon(x,z,1.76,false)
   }
  }
  for(const z of [.35,9.65]){
   model('ShrineBoard',7.5,z,11,.42,.76,0,0,0x754a39);
   const band=model('ShrineBoard',7.5,z,11,.12,.43,.4,0,0x899aa4);
   stoneFinish(band.children[0],'shaft');
   // Rivets stay on the fixed hoops as the floor rolls under Link.
   for(const x of [2.28,4.89,7.5,10.11,12.72])
    model('ObjPedestal',x,z,.24,.082,.24,.502,0,0xffd697,0x743506)
  }
  return
 }
 const busy=new Uint8Array(W*H);
 const railMasks=new Uint8Array(raw64(terrain.top.collision));
 const {slab,pillar,wall,stairs}=shrineMasonry(true);
 // These two gallery exits lead down to the lower walk. Other parapets
 // with the same tile codes have no jump and must stay unmarked.
 if(id==='d2')flameArt.dropArrow({x:12.5,z:9.16,dx:0,dz:-1,size:.87},shrineStep);
 if(id==='d5')flameArt.dropArrow({x:8,z:15.42,dx:0,dz:1,size:.94},shrineStep);
 function classify(x,z){
  const t=shrineCell(x,z);
  if(!t)return 0;
  if(t===916||t===1174)return 1;
  if(t===949)return 2;
  if(t===953)return 3;
  if(t===956)return 4;
  if(t>=920&&t<=927)return 5;
  if(t===938||t===939||(t===167||t===170)&&!shrinePassage(id,x,z))return 6;
  if(t===936||t===937)return 7;
  if(t>=897&&t<=899||t===912||t===913||t===115)return 8;
  if(t>=900&&t<=911||t===914||t===915)return 9;
  return 0
 }
 // Only cut down the row in front of a lane. Keep the lamp supports
 // and the walls behind elevated decks at their full height.
 const foreground=(x,z)=>{
  if(z<=0||shrineCell(x,z)===1174||shrineDeck(id,x,z-1)&&!shrineDeck(id,x,z))return false;
  const t=shrineCell(x,z-1);
  return t&&t!==784&&t!==991&&!classify(x,z-1)&&groundCodes[(z-1)*W+x]!==15
 };
 const ivy=(x,z,y,size,rot=0)=>model('ShrineIvy',x,z,size,size*.37,size,y,rot,0x99ec9b);
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const t=shrineCell(x,z),cx=x+.5,cz=z+.5,index=z*W+x,n=variation(x,z);
  if(shrinePassage(id,x,z)){
   slab(cx,cz,1,1,shrineStep-.12,.12,0,'jade');
   // Lower the side rails to a woven strip directly above Link's
   // passage. Full-height blocks would hide his head at either end.
   if(t===167||t===170)slab(cx,cz,.995,.53,shrineStep,.1,5,'weave',pi/2)
  }
  const level=groundBase(cx,cz);
  // 942 marks the high end of each solid ramp. The underground river
  // uses the same slope for its waterfall and must remain open water.
  if(t===942){
   const across=id==='d5';
   stairs(across?x:cx,across?cz:z+1,across)
  }
  if(t===157||t===961){
   const north=t===157,side=north?(z<H*.5?1:-1):(x<W*.5?1:-1);
   const inner=shrineCell(x+(north?0:side),z+(north?side:0));
   if(inner!==145&&inner!==146){
    slab(cx,cz,.995,.995,level-.115,.13,0,'jade',north?0:pi/2);
    if(inner!==t)for(const s of [-1,1]){
     const u=cx+(north?s*.83:side*.41),v=cz+(north?side*.41:s*.83);
     const h=north&&side===-1?1.13:2.06;
     pillar(u,v,.62,.62,level,h);
     const top=level+h-groundBase(u,v);
     shrineBeacon(u,v,top,true)
    }
   }
  }
  if(t>=979&&t<=981)slab(cx,cz,.998,.998,level-.123,.14,t===980?3:0,'leaf');
  // The open boss doorway retains a half-tile jamb on each side.
  if(t===979||t===981)slab(cx+(t===979?-.25:.25),cz,.49,.995,level,.31,0,'moss');
  if(t===118){
   model('ObjDungeonStandLamp',cx,cz,.84,.83,.84);
   palaceArt.lampRim(cx,cz,level,1);
   shrineFire(active,cx,.77,cz)
  }
  if(t===1174){
   model('ObjDungeonFaceLamp',cx,cz+.38,.89,.73,.85,1.88);
   shrineFire(active,cx,2.52,cz+.38,.88,true)
  }
  if(t===145||t===146){
   // One opening spans the stair tile and the door behind it. Keep
   // the original up/down profiles and leave the web's centre clear.
   const up=t===146;
   const panel=model(up?'PanelUpstairs':'PanelDownstairs',cx,z,1.14,up?.77:.86,2,up?0:-.796);
   stoneFinish(panel.children[0],'steps');
   for(const s of [-1,1]){
    pillar(cx+s*.857,cz+.41,.69,.69,level,1.97);
    slab(cx+s*.62,z,.225,1.94,level+.2,.37,0,'jade',0,.76)
   }
   slab(cx,z-.87,1.22,.29,level-.05,1.56,6,'slate');
   slab(cx,z-.87,1.31,.33,level+1.49,.18,5,'braid')
  }
  if(t===112&&!busy[index]){
   const pair=shrineCell(x+1,z)===112&&shrineCell(x,z+1)===112;
   if(pair){
    busy[index+1]=busy[index+W]=busy[index+W+1]=1;
    slab(x+1,z+1,1.92,1.91,level-.02,.18,3,'jade');
    model('ObjDungeonOwlStatue',x+1,z+1,1.68,1.74,1.44,.15,0,0xaae1db)
   }else pillar(cx,cz,.87,.87,level,1.18)
  }
  if(t===54||t===55)model('ObjDungeonCollapseTileLv01',cx,cz,.99,.1,.97,-.04,t===55?pi*.5:0);
  if(t===957||t===958){
   const s=t===957?1:-1;
   wall(cx,cz,Math.SQRT2,1.42,level,1.07,-s*pi/4,-1,false,x+z);
   if(n>.72)ivy(cx-.36*s,cz+.25,1.04,.93,n*5)
  }
  if((t===986||t===963)&&shrineRamp(id,cx,cz)===null)pillar(cx,cz,.84,.83,level,1.16);
  if(t>=965&&t<=977||t===929){
   const deck=shrineDeck(id,x,z),mask=(deck?railMasks:groundCodes)[index];
   for(let q=0;q<4;q++)if(mask&(8>>q))
    pillar(x+.25+(q&1)*.5,z+.25+(q>>1)*.5,.34,.34,deck?shrineStep:level,.46)
  }
  if(t===1227){
   const dir=cz<12.5?1:-1;
   model('ShrineBoard',cx,cz,1.13,.14,1.14,-.04).rotation.x=-dir*.26;
   for(const side of [-.54,.54])model('ShrineBoard',cx+side,cz,.12,.27,1.14,.02,0,0x8f6749).rotation.x=-dir*.26
  }
  const k=classify(x,z);
  if(!k||busy[index])continue;
  // Keep the side stair visible above its southern wall in the west gallery.
  const stairEnd=(i,j)=>id==='d5'&&shrineRamp(id,i+.5,j-.5)!==null;
  const low=k<=4&&foreground(x,z);
  const same=(i,j)=>classify(i,j)===k&&!busy[j*W+i]&&stairEnd(i,j)===stairEnd(x,z)&&
   (k>4||low===foreground(i,j));
  let w=1,d=1;
  while(x+w<W&&same(x+w,z))w++;
  next:while(z+d<H){
   for(let i=0;i<w;i++)if(!same(x+i,z+d))break next;
   d++
  }
  for(let j=0;j<d;j++)for(let i=0;i<w;i++)busy[(z+j)*W+x+i]=1;
  const mx=x+w/2,mz=z+d/2;
  const vertical=k===3||k===4||k===6||k===8;
  const length=vertical?d:w,breadth=vertical?w:d;
  // The statues travel on the single row behind this divider. A full
  // pillar hides both Link and the plate while he pulls the right statue.
  const divider=id==='d9'&&z===5&&x>=4&&x<=12;
  if(k===5){
   const size=Math.min(Math.max(w,d),2.27),h=divider?.54:z>H*.66?1.25:1.96;
   pillar(mx,mz,w-.02,d-.02,groundBase(mx,mz),h,n>.57?4:3);
   if(n>.51&&!divider){
    const u=mx+(mx<W/2?-1:1)*w*.36,v=mz-.31*d;
    ivy(u,v,h+.02,size*.64,n*5);
    if(size>=1.5)model('LivelyFlowersFl17_03',u,v,.65,.46,.6,h+.08,n*3,0xddfaff)
   }
   if((mx<3||mx>W-3)&&size>1){
    const out=mx<W/2?-1:1;
    model('LACanopy',mx+out*w*.54,mz-.22*d,size*1.14,1.07,size*1.17,h-.19,n*5,0xa7ffc1)
   }
   continue
  }
  const thin=k>5;
  const deckWall=k===1&&shrineDeck(id,x,z-1)&&!shrineDeck(id,x,z);
  const height=divider?.39:thin?(k>7?.63:.36):deckWall?.97:low?.53:stairEnd(x,z)?.66:k===1?1.73:k===2?.94:1.55;
  const width=thin?(k>7?.62:.53):breadth;
  const side=k===2||k===4?-1:1;
  // Recess the cut ends over the blocked cells to receive the stair rails.
  const rail=(i,j)=>id!=='d20'&&shrineRamp(id,i+.5,j+.5)!==null?shrineRailWidth:0;
  const a=vertical?rail(x,z-1):rail(x-1,z),b=vertical?rail(x,z+d):rail(x+w,z);
  const offset=(a-b)/2;
  const braid=k!==2||classify(x,z-1)!==k;
  wall(mx+(vertical?0:offset),mz+(vertical?offset:0),length-a-b,width,groundBase(mx,mz),height,vertical?pi/2:0,side,thin,x+z,braid);
  // Clusters grow along the outside edge, leaving the carved trim visible.
  if(!thin&&!divider&&length>2){
   const patches=Math.ceil(length/4.5);
   for(let i=0;i<patches;i++){
    const t=variation(mx+i*2,mz+i);
    const along=length*((i+.35+.3*t)/patches-.5);
    const u=mx+(vertical?-side*width*.3:along),v=mz+(vertical?along:-side*width*.3);
    const extent=low?.63+t*.27:.82+t*.71;
    ivy(u,v,height-.08,extent,t*5);
    if(width>1&&t>.32&&!low){
     const u1=u+(vertical?-.31*side:.64),v1=v+(vertical?.64:-.31*side);
     const leaves=model('BushLeaves',u1,v1,1.25,.57,1.22,height-.17,t*5);
     villageDye(leaves,'BushLeaves');
     if(t>.72){
      const flowers=model('FieldFlower1',u1,v1,.83,.21,.76,height+.30,t*6);
      villageDye(flowers,'FieldFlower1')
     }
    }
   }
  }
 }
}


// Dynamic props are added after packScenery. Cord endpoints and the base of
// the mushroom stay fixed in room space even when an animated child stretches.
function shrineCord(p,a,b,r=.075,color=0xecc480,glow=0){
 const o=shrineModel('ShrineCord',p,0,0,r,r,1,0,0,color,glow);
 const axis=new V(0,0,1);
 function move(from,to){
  const dir=new V().subVectors(to,from),len=dir.length();
  o.visible=len>.002;
  if(!o.visible)return;
  o.position.addVectors(from,to).multiplyScalar(.5);
  o.scale.z=len/cache.ShrineCord.size.z;
  o.quaternion.setFromUnitVectors(axis,dir.normalize());
  o.translateY(-r/2)
 }
 o.move=move;move(a,b);
 return o
}
function shrineBarrel(p){
 const squeeze=group(p,0,-.21,0),wheel=group(squeeze);
 squeeze.scale.y=.212;
 const barrel=shrineModel('ShrineDrum',wheel,0,0,11,13,13,-6.5);
 const hoop=barrel.children.find(o=>o.name==='hoops');
 shrineTint(hoop,0x546581);
 const staves=barrel.children.find(o=>o.name==='staves');
 if(!staves.geometry.getAttribute('color')){
  // The barrel is compressed in Y to make its two entries readable. Bake
  // reed-to-reed shading into the original bevels before the squash.
  const pos=staves.geometry.getAttribute('position'),colors=[];
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i)-6.5,z=pos.getZ(i);
   const angle=Math.atan2(z,y);
   const bevel=Math.max(0,Math.min(1,(hypot(y,z)-6.39)*8));
   const shade=(.48+.52*bevel)*(.92+.08*cos(12*angle))*(1-.09*abs(x)/5.5);
   colors.push(shade,shade*.9,shade*.7)
  }
  staves.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 }
 staves.material.vertexColors=true;
 barrel.children.find(o=>o.name==='ends').material=hoop.material;
 const ties=[],holes=[];
 for(const sign of [-1,1]){
  const tie=group(p);
  ties.push(tie);
  for(const s of [-1,1]){
   shrineCord(tie,new V(sign*5.2,.39,s*.59),new V(sign*9.61,1.53,s*.14),.17,0xf5c680);
   shrineModel('ObjChainIronBall',tie,sign*5.58,s*.57,.56,.52,.33,.32,pi/2)
  }
  for(const side of [-1,1]){
   const hatch=group(p,sign*3,.905,side*4);
   shrineModel('ShrinePool',hatch,0,0,2.1,.18,1.72,0,0,0xffd770,0x644412);
   shrineModel('ShrinePlate',hatch,0,0,1.51,.05,1.31,.154,0,0x241413);
   hatch.rotation.x=side*.16;
   for(const i of [-1,1])shrineModel('ShrineBoard',hatch,i*.89,0,.2,.13,1.62,.06,0,0xffdb91,0x754512);
   holes.push({hatch,side,sign})
  }
 }
 p.roll=radians=>wheel.rotation.x=radians;
 p.brace=(left,right)=>{ties[0].visible=!!left;ties[1].visible=!!right};
 p.hatches=state=>{
  p.roll(state*pi/3);
  for(const {hatch,side,sign} of holes)hatch.visible=state===0?side===sign:state===2&&side!==sign
 };
 p.hatches(0);p.brace(true,true)
}
// Bake the stone pieces of each moving prop into one mesh. The lock and
// grille keep their native materials. All trim moves with its fixture.
const shrineCarvings=new Map();
function carving(name,build){
 if(!shrineCarvings.has(name)){
  const source=new T.Group();
  function piece(x,y,z,w,h,d,pattern,tone,turn=0,tilt=0){
   const o=shrineModel('ObjDungeonCollapseTileLv01',source,x,z,w,h,d,y,turn);
   entranceStone(o,pattern);o.rotation.x=tilt;
   o.children[0].userData.stoneTone=tone
  }
  build(piece,source);
  source.updateMatrixWorld(true);
  const pos=[],uv=[],rgb=[],idx=[];
  source.traverse(m=>{
   if(!m.isMesh)return;
   const {position,uv:st,color}=m.geometry.attributes,base=pos.length/3;
   const [r,g,b]=m.userData.stoneTone,p=new V();
   for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld);
    pos.push(p.x,p.y,p.z);uv.push(st.getX(i),st.getY(i));
    const shade=color?color.getX(i):1;
    rgb.push(r*shade,g*shade,b*shade)
   }
   for(const i of m.geometry.index.array)idx.push(i+base)
  });
  const geo=new T.BufferGeometry();
  for(const [key,a,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n));
  geo.setIndex(idx);geo.computeVertexNormals();
  const mat=shrineStoneMaterial().clone();mat.vertexColors=true;
  const mesh=new T.Mesh(geo,mat);
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
  shrineCarvings.set(name,mesh)
 }
 return shrineCarvings.get(name).clone()
}
function shrineBlock(type,oneWay=false){
 const fixed=type===869,axis=type===865?'x':type===866?'z':'';
 return carving('Shrine block '+(oneWay?type:fixed?'fixed':axis||'free'),(piece,source)=>{
  // Preserve the LA square block's tapered shoulders. Broaden the neck
  // to support its stone cap and map the four sides to weathered stone.
  const body=shrineModel('ObjSquareBlock',source,0,0,.98,.77,.98,.04).children[0];
  const geometry=body.geometry=body.geometry.clone();
  const {position,uv}=geometry.attributes;
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),z=position.getZ(i),h=position.getY(i);
   const taper=h>.85?1.58:1;
   position.setXYZ(i,x*taper,h,z*taper);
   uv.setXY(i,(352+(Math.abs(x)>Math.abs(z)?z:x)*63)/768,(148-h*95)/768)
  }
  const dark=[.19,.56,1.34],jade=[.4,1.15,2.4],gold=[2.6,2.2,1.34];
  body.userData.stoneTone=fixed?dark:jade;
  piece(0,0,0,1,.135,1,0,dark);
  piece(0,.71,0,.93,.12,.93,0,fixed?jade:gold);
  piece(0,.817,0,.855,.104,.855,0,dark);
  if(fixed){
   piece(0,.91,0,.712,.09,.712,0,[.84,1.6,2.52]);
   piece(0,.992,0,.26,.055,.26,0,dark,pi/4)
  }else{
   piece(0,.91,0,axis?.502:.69,.09,axis?.502:.69,3,[1.36,2.13,3.15]);
   // Two opposed chevrons follow the same axis constraint as pushFixture.
   if(oneWay&&type!==864){
    const a=({865:0,866:pi,867:pi/2,868:-pi/2})[type];
    for(const side of [-1,1]){
     const x=side*.128,z=-.052;
     piece(x*cos(a)+z*sin(a),1.01,z*cos(a)-x*sin(a),.38,.048,.095,0,gold,a-side*.69)
    }
   }else if(axis)for(const s of [-1,1])for(const a of [-1,1]){
    const u=s*.327,v=a*.077;
    piece(axis==='x'?u:v,.919,axis==='x'?v:u,.201,.058,.055,0,gold,
          axis==='x'?pi/2-s*a*.48:s*a*.48)
   }
  }
 })
}
function shrineGate(parent,kind,w,h,d){
 const boss=kind==='bossDoor',locked=kind==='lockedDoor';
 const gate=group(parent);
 gate.scale.set(w,h,d);
 const key=boss?'ObjBossDoor':locked?'ObjLockDoor':'ObjClosedDoor';
 const side=abs(sin(parent.rotation.y))>.5;
 const door=shrineModel(key,gate,0,0,.997,.87,.92,.035);
 for(const m of door.children){
  if(boss)shrineTint(m,0xffedc4,0x211006);
  else if(m.name.startsWith('lock__'))stoneFinish(m,'brass');
  else stoneFinish(m,'grille')
 }
 // With a side entrance the camera sees the crown, edge-on to the lock.
 // Repeat the actual key plate there, facing up from a recessed dark seat.
 if(side&&locked){
  const plate=door.children.find(m=>m.name.startsWith('lock__')).clone();
  plate.rotation.x=-pi/2;
  plate.position.set(0,1.013,.55);plate.scale.set(.425,.69,.14);
  gate.add(plate)
 }
 gate.add(carving('Shrine '+kind+(side?' side':'')+' trim',piece=>{
  const jade=[.39,1.17,2.45],mint=[.78,1.74,2.99],gold=[1.91,1.95,1.56];
  piece(0,0,0,1,.087,.99,0,jade);
  const depth=side?.99:.53,back=side?0:-.215;
  piece(0,.859,back,1,.137,depth,0,jade);
  piece(0,.916,back+depth/2-.012,1,.035,.092,5,gold,0,pi/2);
  if(side&&locked)piece(0,.99,0,.57,.022,.86,0,[.066,.142,.27]);
  else piece(0,.99,back,1,.013,depth*.69,5,gold);
  const rim=boss?.084:.088;
  for(const s of [-1,1]){
   piece(s*(.5-rim*.5),.048,.34,rim,.83,.26,0,jade);
   piece(s*.397,.982,back,.19,.037,depth*.94,3,mint)
  }
  if(!boss&&!locked){
   piece(0,.47,.451,.49,.065,.51,3,mint,0,pi/2)
  }
  if(boss){
   // The sanctum shows the keyhole. The arena faces the reverse side.
   piece(0,.49,-.46,.53,.073,.64,3,mint,0,-pi/2)
  }
 }));
 return gate
}
function chestLid(chest){
 const lid=chest.children.find(m=>m.name.startsWith('huta__')),hinge=group(chest,...sealData.pivot);
 hinge.add(lid);lid.position.copy(hinge.position).negate();
 return t=>{
  const frame=sealData.frames[Math.round(Math.max(0,Math.min(1,t))*(sealData.frames.length-1))];
  hinge.position.fromArray(sealData.pivot);
  hinge.position.add(new V(frame[0],frame[1],frame[2]));
  hinge.rotation.x=frame[3]
 }
}
function shrineProp(kind,x,z,options={}){
 const {parent,w,h,d,turn=0,rise=0,open=false,red=false}=options;
 const p=group(parent||active,x,(parent?0:groundHeight(x,z))+rise,z);
 p.rotation.y=turn;p.name='Shrine '+kind;
 const make=(key,width,height,depth,y=0,tint=0,emission=0)=>shrineModel(key,p,0,0,width,height,depth,y,0,tint,emission);
 const shadowSize=size=>shadow(p,0,0,size);
 switch(kind){
 case 'chest':case 'bigChest':{
  const big=kind==='bigChest',width=w||(big?1.64:1.04);
  const chest=make('ObjTreasureBox',width,h||width*.8,d||width*.9,0,big?0xffdd85:0xffffff);
  p.setOpen=chestLid(chest);
  shadowSize(width*.84);
  break
 }
 case 'door':case 'bossDoor':case 'lockedDoor':{
  const boss=kind==='bossDoor',width=w||(boss?3.04:1.46),height=h||(boss?2.45:1.64);
  const gate=shrineGate(p,kind,width,height,d||.78);
  const y=gate.scale.y;
  p.setOpen=t=>{gate.visible=t<.997;gate.scale.y=y*(1-.98*t)};
  break
 }
 case 'switch':{
  const plate=make('ObjFootSwitch',w||.94,.18,d||.94);
  const y=plate.scale.y,button=plate.children.find(o=>o.name.startsWith('switch_'));
  const initial=button.material;
  p.setOpen=t=>{
   plate.scale.y=y*(1-.66*t);button.material=initial;
   shrineTint(button,t>.5?0x69edbb:0xff7c54,t>.5?0x057c3e:0x9a2412)
  };
  break
 }
 case 'lever':{
  const lever=make('ObjLever',w||1.06,h||.63,1.76,.11);
  const shaft=lever.children.find(m=>m.name.startsWith('Lever1'));
  const box=new T.Box3().setFromBufferAttribute(shaft.geometry.getAttribute('position'));
  // Anchor the retained end of the telescopic shaft at the socket.
  p.setOpen=t=>{
   const scale=1+t*1.6;
   shaft.scale.z=scale;shaft.position.z=box.min.z*(1-scale)
  };
  break
 }
 case 'fire':shrineEmber(p,0,0,0,w||1);break;
 case 'torch':{
  make('ObjDungeonStandLamp',w||.88,h||.94,d||.88);
  palaceArt.lampRim(0,0,0,(h||.94)/.85,false,p);
  const flame=shrineFire(p,0,(h||.94)*.91,0);
  p.setOpen=t=>flame.visible=t>.05;
  break
 }
 case 'bridge':{
  const width=w||1.04,depth=d||3.11,along=width>depth;
  const span=make('ObjHookBridge',Math.min(width,depth),h||.25,Math.max(width,depth),-.16);
  if(along)span.rotation.y=pi/2;
  const axis=w>d?'x':'z',length=span.scale[axis];
  p.setOpen=t=>{span.visible=t>.001;span.scale[axis]=length*t};
  break
 }
 case 'rail':make('WoodFenceSingle',w||1,h||.54,d||.19);break;
 case 'stairs':make('PanelUpstairs',w||1.22,h||.53,d||1.21);break;
 case 'hatch':{
  const width=w||3.5,depth=d||2;
  make('ShrinePool',width,.16,depth,.016,0xc58244,0x775520);
  make('ShrinePlate',width*.79,.04,depth*.76,.13,0x231318,0x231309);
  for(const s of [-1,1]){
   shrineModel('ShrineBoard',p,s*width*.44,0,width*.09,.13,depth*.96,.05,0,0xfecc85,0xb87c28);
   shrineModel('ShrineBoard',p,0,s*depth*.45,width*.81,.13,.14,.05,0,0xeccd8b,0xb87c28)
  }
  break
 }
 case 'warp':{
  const tint=red?0xff7466:0x5bbdff,light=red?0x9a2311:0x143cae;
  const pool=warpPool(p,0,0,w||1.6,h||.19,d||1.6,.01,tint,light);
  const middle=make('ShrinePlate',1.22,.06,1.22,.16,0xffffff,red?0xff7451:0x50cfff);
  const ring=group(p);
  for(let i=0;i<5;i++){
   const a=pi*.4*i;
   shrineModel('ObjBlueQuartz',ring,.55*cos(a),.55*sin(a),.13,.22,.11,.13,0,tint,light)
  }
  shrineEffects.push(time=>{
   ring.rotation.y=time*2;
   ring.position.y=.095+.08*sin(time*4);
   middle.rotation.y=-time*.44;
   pool.rotation.y=time*.33
  });
  break
 }
 case 'web':case 'cobweb':{
  const flat=kind==='cobweb';
  const lift=shrineArtId==='shrine'?.88:.262;
  const web=make('ShrineSilk',w||2,flat?d||w||2:h||1.72,flat?.12:.31,flat?lift:0,0xffffff,0xbbd8e6);
  if(flat){web.rotation.x=-pi/2;web.position.z=(d||w||2)/2}
  break
 }
 case 'pot':case 'pushPot':
  make(kind==='pot'?'ObjDungeonPot':'ObjBigPot',w||.81,h||.85,d||.81,0,kind==='pot'?0xffffff:0xc2f4ff);
  p.jarShadow=shadowSize(.63);break;
 case 'block':{
  const stone=shrineBlock(options.tileType,options.oneWay);
  stone.scale.set(w||.97,h||.84,d||.97);p.add(stone);
  shadowSize(.72);break
 }
 case 'lockBlock':case 'statue':{
  const statue=kind==='statue';
  make(statue?'ObjDungeonOwlStatue':'ObjLockBlock',
       w||.97,h||(statue?1.25:.84),d||.97,0,statue?0xb1dddd:0xeadaad);
  shadowSize(.72);break
 }
 case 'lily':make('LotusLeaf',w||2.31,h||.16,d||2.03,-.099);break;
 case 'dust':{
  const pile=make('ShrineDust',w||1.14,h||.41,d||1.14,.01,0xfff9d1,0x927342);
  pile.rotation.y=sin(x*21+z*13)*pi;
  shadowSize(.62);break
 }
 case 'vine':make('Root',w||.83,h||1.43,d||.69,0,0x85c567);break;
 case 'rope':shrineCord(p,new V(-(w||1)/2,0,0),new V((w||1)/2,h||0,d||0),.128);break;
 case 'mushroom':{
  const start=new V(0,.27,0),tip=new V(0,.3,0);
  const stalk=shrineCord(p,start,tip,.21,0xffea9d,0x766345);
  const cap=make('ItemSleepyMushroom',w||.98,h||1.12,d||.96,.07,0xffb496,0x571a08);
  make('LotusLeaf',.85,.13,.83,-.016);
  p.cap=cap;p.stalk=stalk;
  p.stretch=(dx,dz,dy=0)=>{
   const length=hypot(dx,dz),lean=Math.min(1,length/.52);
   cap.position.set(dx,.07+dy,dz);
   tip.set(dx,.33+dy,dz);stalk.move(start,tip);
   cap.rotation.z=length?-.23*lean*dx/length:0;
   cap.rotation.x=length?.23*lean*dz/length:0
  };
  break
 }
 case 'barrel':shrineBarrel(p);break;
 case 'key':case 'bossKey':case 'compass':
  make(kind==='key'?'ItemSmallKey':kind==='bossKey'?'ItemNightmareKey':'ItemCompass',
       w||(kind==='key'?.49:.66),h,d,.12);
  break;
 default:throw new Error('Unknown Deepwood prop '+kind)
 }
 if(p.setOpen)p.setOpen(open?1:0);
 return p
}

