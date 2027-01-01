'use strict';
// A single surface batch per material. The US backgrounds are comparison
// images only. The visible borders come from the same grids as movement.
const templeArt=(()=>{
 let lamp,lampLight,veil,water,number;
 // Mirror the central, frost-covered region of the extracted LA ice face.
 const iceUV=(x,z)=>[.044+.022*abs(x%8-4),.803+.025*abs(z%10-5)];
 const R=templeROM;
 // LA's Angler's Tunnel marble follows the original floor vertices. Sample
 // the four adjacent cells on the deck being drawn, including underpasses.
 const stone=new T.Color(1.38,1.66,2.1),deck=new T.Color(1.86,2.34,2.76);
 const frost=new T.Color(2.56,4.35,6.12);
 function shade(x,z,codes,overhead){
  const corner=(u,v)=>{
   let count=0,cover=0;
   for(let b=v-1;b<=v;b++)for(let a=u-1;a<=u;a++){
    if(a<0||a>=W||b<0||b>=H){count++;continue}
    const i=b*W+a,c=codes[i];
    if(c===15||c===33)count++;
    if(overhead?.[i])cover++
   }
   return (1-.15*count)*(1-.13*cover)*(1+.09*sin(u*.87+v*.45)+.06*cos(v*1.14-u*.37))
  };
  return [corner(x,z),corner(x,z+1),corner(x+1,z+1),corner(x+1,z)]
 }
 function marble(top,x,z,y,codes,colour,overhead){
  top('shrineMarble',x,z,x+1,z+1,y,colour||(y>0?deck:stone),5,null,shade(x,z,codes,overhead))
 }
 function ice(top,x,z,y,codes){
  top('dropletsIce',x,z,x+1,z+1,y,frost,1,[...iceUV(x,z),...iceUV(x+1,z+1)],shade(x,z,codes))
 }
 // The carved LA dungeon tile has a bevel on all four sides. Keep the
 // Armos Shrine's surface maps, with a colder finish only on this stone.
 const finishes={base:[.08,.32,1.58],face:[.37,1.51,5.27],cap:[.38,1.86,5.49]};
 const tints=new Map();
 function block(put,x,z,w,d,y,h,key){
  const o=put('ObjDungeonCollapseTileLv01',x,z,w,h,d,y);
  entranceStone(o,key==='face'?6:0);
  const mesh=o.children[0];
  if(!tints.has(key)){
   const m=mesh.material.clone();
   m.color.setRGB(...finishes[key]);m.emissiveMap=m.map;
   m.emissive.copy(m.color).multiplyScalar(key==='cap'?.31:.11);
   tints.set(key,m)
  }
  mesh.material=tints.get(key)
 }
 function course(put,x,z,length,side,width,y,h){
  const bar=(offset,len,depth,bottom,height,key)=>
   block(put,x+(side?0:offset),z+(side?offset:0),side?depth:len,side?len:depth,y+bottom,height,key);
  // Recess the continuous bedding behind the dressed face. Face the
  // brick texture south even where the course turns an inside corner.
  bar(0,length-.048,width-.074,-.13,h+.04,'base');
  bar(0,length-.022,width-.028,-.136,.235,'base');
  const count=Math.ceil(length/1.49),span=length/count;
  for(let j=0;j<count;j++){
   const along=(j+.5)*span-length/2;
   bar(along,span-.018,width-.039,.062,h-.196,'face');
   bar(along,span-.009,width-.006,h-.16,.16,'cap')
  }
 }
 function rail(put,x,z,c,y){
  // The mask, including its half-open corners, owns the whole footprint.
  // Join paired quadrants into a single low rail instead of two posts.
  const part=(u,v,w,d)=>{
   block(put,x+u,z+v,w-.035,d-.035,y-.043,.253,'base');
   block(put,x+u,z+v,w-.01,d-.01,y+.18,.105,'cap')
  };
  for(const [bits,u,v,w,d] of [[12,.5,.25,1,.5],[3,.5,.75,1,.5],[10,.25,.5,.5,1],[5,.75,.5,.5,1]]){
   if((c&bits)!==bits)continue;
   part(u,v,w,d);c&=~bits
  }
  for(let j=0;j<4;j++)if(c&(8>>j))part(.25+.5*(j%2),.25+.5*(j>>1),.5,.5)
 }
 function reset(){
  if(veil){veil.material.dispose();veil.geometry.dispose()}
  if(water){water.material.dispose();water.geometry.dispose()}
  if(lamp||number!==undefined)shrineEffects.length=0;
  number=undefined;veil=lamp=lampLight=water=null
 }
 function build({top,put,skirt,quad}){
  const n=terrain.no,hi=new Uint16Array(raw64(terrain.top.types)),masks=new Uint8Array(raw64(terrain.top.collision));
  const edge=new T.Color(.54,.75,1.84),dark=new T.Color(.035,.042,.12);
  const actors=R.entities[room],walls=[new Set(),new Set()];
  // The crossing casts a soft shadow on the lower run, fading out at
  // its entrances. Use the fixed upper grid even after a layer change.
  const overhead=hi.map((t,i)=>t===61||t===19&&(n===13||n===37)||t===942||masks[i]===24||masks[i]===38?1:0);
  const tile=(x,z,y,color)=>marble(top,x,z,y,y>0?masks:groundCodes,color,y===0?overhead:null);
  const lip=(x,z,y,codes)=>{
   const pit=(a,b)=>a>=0&&a<W&&b>=0&&b<H&&codes[b*W+a]===33;
   for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]])if(pit(x+dx,z+dz))
    dungeonLip(quad,x,z,y,dx,dz,pit,'masonry',frost,-2)
  };
  const layers=n===36||n===37?[1,2]:[0];
  // The lower corridor runs under a fixed deck. Use the same underside
  // and shadow on a reload from either entrance, regardless of Link's floor.
  const bridge=(x,z)=>{
   const i=z*W+x,k=hi[i];
   if(n===13)return x===11&&z>=5&&z<12;
   if(!k||k===784||k===942)return false;
   if(n===37)return x>=6&&z<7;
   return (k!==19||x<2&&z>=17&&z<20)&&
    !(masks[i]===15&&(groundCodes[i]===35||groundCodes[i-W]===35))
  };
  const rendered=new Set();
  for(const forced of layers)for(let i=0;i<W*H;i++){
   const x=i%W,z=Math.floor(i/W),u=x+.5,v=z+.5;
   let l=forced||temple.layer(u,v);
   // A blank upper map cell can still have a solid lower return beside
   // the stairs. The waterfall tunnel also has a wall across its roof.
   if(!forced&&l===2&&!hi[i]&&groundCodes[i]===15&&landTypes[i]>=897)l=1;
   if(n===13&&bridge(x,z)){
    tile(x,z,0,stone);l=2
   }
   if(n===13&&z===4&&hi[i]===901&&landTypes[i]===784)l=2;
   const k=l===2?hi[i]:landTypes[i],c=l===2?masks[i]:groundCodes[i],y=l===2?shrineStep:0;
   if(!k||k===784)continue;
   if(n===8&&z>=26)continue;
   // The prepared upper plane clears both sides of the breakable
   // wall. Only the removable cracked rock should close the passage.
   if(l===2&&c===15&&temple.type(u,v,l)===157){tile(x,z,y,deck);continue}
   // Keep the side transfer open beneath the east return of the bridge.
   // Its south edge already has a parapet on the lower plane.
   if(forced===2&&!bridge(x,z))continue;
   if(l===2&&k===942&&landTypes[i]>=135&&landTypes[i]<=137)continue;
   if(n===37&&l===1&&k===112&&x>=6&&z<6)continue;
   rendered.add(i);
   if(k===61){
    ice(top,x,z,y,l===2?masks:groundCodes);
    lip(x,z,y,l===2?masks:groundCodes);
    if(n===36&&l===2&&hi[i+W]!==61)skirt('masonry',x,z+1,x+1,z+1,y-.2,y,edge);
    continue
   }
   if(k===56||k===57||k===58||k===60){
    // Keep a continuous surface from the wading shelf to the swim
    // lane. A vertical face between them casts a dark line across it.
    const h=y-.13;
    // Both deep types require swimming. Keep the two shallow beds
    // turquoise, including the boss pool when the ice thaws.
    const deep=k===57||k===60,light=shade(x,z,l===2?masks:groundCodes);
    top('shallows',x,z,x+1,z+1,h,deep?0x448cea:0x8cfff3,3,null,light);
    top('caustic',x,z,x+1,z+1,h+.019,deep?0x75baff:0xbaffff,3.6,null,light);
    continue
   }
   if(c===33){
    tile(x,z,-2,dark);
    if(z>0&&groundCodes[i-W]!==33){
     for(const d of [-.26,.19])put('ObjBlueQuartz',u+d,z,.31,.39+.14*sin(i),.3,y-.055,0,0x9fe5ff,0x1e3671).rotation.z=pi
    }
    continue
   }
   if(k===145||k===146){
    put(k===145?'PanelUpstairs':'PanelDownstairs',u,v,1.08,.56,1.13,y-(k===145?.06:.56),0,0xbdd7fc);
    continue
   }
   if(k===135||k===136||k===137){
    if(k===137?landTypes[i-1]!==k:landTypes[i-W]!==k){
     const a=k===137?x+1:u,b=k===137?v:z+1,turn=k===135?0:k===136?pi:pi/2;
     put('PanelUpstairs',a,b,k===137?1:1.04,shrineStep+.04,2,-.05,turn,0xdbe5ff);
     for(let j=0;j<4;j++){
      const step=.822-.442*j;
      block(put,a+sin(turn)*step,b+cos(turn)*step,k===137?.09:.96,k===137?.96:.09,
       (j+1)*(shrineStep+.04)/4-.082,.047,'cap')
     }
    }
    continue
   }
   tile(x,z,y,c===15&&k>=897?edge:l===2?deck:stone);
   lip(x,z,y,l===2?masks:groundCodes);
   const underpass=forced||n===13&&x===11;
   if(l===2&&z+1<H&&(underpass?!bridge(x,z+1):temple.layer(u,v+1)===1)){
    // Keep the passage under the waterfall walk and the ice bridge
    // open. Their thin stone rim ends above the lower floor.
    skirt('masonry',x,z+1,x+1,z+1,underpass&&groundCodes[i]!==15?y-.2:0,y,edge)
   }
   if(k===789||k===786&&n!==5){
    put('ShrinePlate',u,v,.93,.046,.93,y+.008,0,k===789?0x7aff96:0xbdb7fa,k===789?0x2d9a51:0x201c39);
    if(k===789)put('ObjBlueQuartz',u,v,.32,.073,.32,y+.056,.76,0xffffa7,0x99cc33)
   }
   if(k===118){
    put('StonePillar',u,v,.87,.49,.87,y,0,0x8495b5);
    put('FlameLantern',u,v,.71,1.05,.71,y+.46,0,0xffd686,0x401c09);
    shrineFire(active,u,y+1.12,v,.91)
   }
   if(k===869||k===878){
    const w=k===878?2:1;
    const block=shrineProp('block',x+w/2,z+w/2,{tileType:k,w:w-.04,h:w===1?.79:1.08,d:w-.04});
    block.position.y=y
   }
   if(k===1275||k===1276){
    put('WoodFenceSingle',x+.14,v,.107,.095,1.01,y+.007,0,0x99bcdd);
    put('WoodFenceSingle',x+.86,v,.107,.095,1.01,y+.007,0,0x99bcdd);
    for(const d of [-.24,.24])put('WoodFenceSingle',u,v+d,.71,.08,.105,y+.024,0,0xddddff)
   }
   // The edge of the bridge is not a continuous wall. Sample the active
   // quadrants separately, keeping all uncovered half tiles walkable.
   if(n===13&&x===11&&z===11){
    // The upper parapet spans a usable lower doorway. Keep its cap
    // below the lower traveller's head at the gameplay camera angle.
    block(put,u,v,.994,.994,y-.046,.13,'cap')
   }else if(c>0&&c<15)rail(put,x,z,c,y);
   else if(c===38||c===24){
    course(put,u,v,1,false,.92,y,.29)
   }else if(c===15&&k>=897||c===15&&k>=160&&k<=250||k===112&&!actors.some(e=>[123,131].includes(e.subtype)&&e.x>>4===x&&e.y>>4===z)){
    walls[l-1].add(i)
   }
  }
  for(const [which,wall] of walls.entries()){
   const spans=new Map(),y=which*shrineStep;
   const open=i=>rendered.has(i)&&!wall.has(i);
   for(const i of wall){
    const x=i%W,z=i/W|0;
    // Include the corner where two walls meet diagonally. Never look
    // through the map boundary into the opposite end of the next row.
    const returns=dx=>open(i+dx)||wall.has(i+dx)&&(open(i+dx-W)||open(i+dx+W));
    if(!open(i-W)&&!open(i+W)&&!(x&&returns(-1))&&!(x+1<W&&returns(1)))continue;
    const low=open(i-W)||z>=H-3;
    spans.set(i,(n===36||n===37)&&!which?.51:low?.46:n===38?.86:1.39)
   }
   for(const [i,height] of spans){
    const x=i%W,z=Math.floor(i/W);
    function run(d){
     let len=1;
     while(len<7&&spans.get(i+len*d)===height&&(d!==1||x+len<W))len++;
     return len
    }
    const a=run(1),b=run(W),side=b>a,len=Math.max(a,b);
    const X=x+(side?.5:len/2),Z=z+(side?len/2:.5);
    for(let j=0;j<len;j++)spans.delete(i+j*(side?W:1));
    course(put,X,Z,len,side,1,y,height);
    if(height>.6&&(len>=3||i%4===0)){
     for(let j=0;j<3;j++){
      const d=(j-1)*.21;
      const tall=j===1;
      put('ObjBlueQuartz',X+(side?0:d),Z+(side?d:0),.32,(tall?.58:.31)+.12*sin(14*i+j),.39,
       y+height-.032,i+j,0xbeffff,tall?0x1680bc:0x0d4895)
     }
    }
   }
  }
 }
 function darkness(){
  // Project world-space lamps in the active camera. This keeps the pools
  // of light on the wicks through zooms, scrolling and portrait rotation.
  const centers=Array.from({length:16},()=>new T.Vector3(0,0,0));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
   uniforms:{spots:{value:centers},ratio:{value:1},opacity:{value:1}},
   vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(p,0.,1.);}',
   fragmentShader:`varying vec2 p;uniform vec3 spots[16];uniform float ratio,opacity;
    void main(){float a=1.;for(int i=0;i<16;i++){
     vec3 s=spots[i];if(s.z>0.)a=min(a,smoothstep(.35*s.z,s.z,length((p-s.xy)*vec2(ratio,1.))));
    }gl_FragColor=vec4(.008,.015,.045,.925*a*opacity);}`});
  veil=new T.Mesh(new T.PlaneGeometry(2,2),mat);
  veil.frustumCulled=false;veil.renderOrder=900;active.add(veil);
  veil.onBeforeRender=(_,scene,camera)=>{
   const p=hero.position,u=mat.uniforms;
   const points=[[p.x,p.z,lamp?.visible?5.8:1.83]];
   if(!sky.here()&&number!==14){
    for(const e of R.entities[room])if(e.kind==='object'&&e.subtype===188&&(!e.pointer||temple.flag(e.pointer>>>16)))
     points.push([e.x/16,e.y/16,3]);
    for(const [x,z] of templePuzzles.lights())points.push([x,z,4])
   }
   u.opacity.value=room==='h9_0'?skyValley.darkness()/256:room==='h96_14'?templeBoss.darkness():1;
   u.ratio.value=(camera.right-camera.left)/(camera.top-camera.bottom);
   for(let i=0;i<centers.length;i++){
    const c=centers[i],spot=points[i];
    if(!spot){c.z=0;continue}
    const [x,z,r]=spot;
    c.set(x,groundHeight(x,z)+.54,z).project(camera);c.z=r*camera.zoom/camera.top
   }
  }
 }
 function populate(n){
  number=n;
  if(R.tileEntities[room].some(e=>e.type===9))darkness();
  if(n===14){
   // The same arena freezes under the Octorok. Use the extracted ice
   // surface on the exact shallow-water cells and leave the beach intact.
   const vertices=[],uv=[];
   for(let i=0;i<W*H;i++)if(landTypes[i]===56){
    for(const [x,z] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
     vertices.push(i%W+x,-.003,Math.floor(i/W)+z);uv.push(...iceUV(i%W+x,Math.floor(i/W)+z))
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
   const map=albedoMap(groundBitmaps.dropletsIce);
   water=new T.Mesh(geo,new T.MeshStandardMaterial({map,color:new T.Color(1.13,1.71,2.14),emissive:0x295696,roughness:.36}));
   water.visible=false;water.receiveShadow=true;active.add(water)
  }
  lantern()
 }
 function lantern(){
  if(!temple.state().lantern||!temple.state().lit||flippers.swimming||!hero.visible){
   // Hiding the whole lamp during a hit or dive would remove a light
   // from the scene and recompile every lit terrain and prop shader.
   // Keep the same light count until room exit, with no light emitted.
   if(lamp?.visible){
    lamp.visible=false;
    lampLight.intensity=0;
    active.add(lampLight)
   }
   return
  }
  if(!lamp){
   lamp=group(active);lamp.name='Flame Lantern';
   shrineModel('FlameLantern',lamp,0,0,.37,.53,.37,0,0,0xffd184,0x5a2103);
   shrineFire(lamp,0,.33,0,.54);
   lampLight=new T.PointLight(0xffaf42,2.7,4.45);lampLight.position.y=.6;lamp.add(lampLight)
  }else if(!lamp.visible){
   lamp.add(lampLight);lampLight.intensity=2.7
  }
  const p=hero.position,a=hero.rotation.y;
  lamp.visible=true;lamp.rotation.y=a;
  const scale=hero.scale.x;
  lamp.scale.setScalar(scale);
  // Free Link's hands while using another tool or opening the Cape.
  const hip=gust.active||action?.kind==='bottle'||flames.casting||palaceMotion.airborne()||
   windCombat.aiming||fortRoute.digging||hero.animation.name.startsWith('ocarina_');
  const forward=hip?-.12:.65,side=hip?-.41:.21;
  lamp.position.set(p.x+scale*(forward*sin(a)+side*cos(a)),p.y+(hip?.24:.39)*scale,
   p.z+scale*(forward*cos(a)-side*sin(a)))
 }
 function animate(dt){
  lantern();
  if(veil)veil.visible=number!==14||templeBoss.dark();
  if(water)water.visible=!!templeBoss.battle?.frozen
 }
 return {build,populate,darkness,lantern,animate,reset,iceUV,marble,ice,course,rail}
})();
