'use strict';
// A single surface batch per material. The US backgrounds are comparison
// images only. The visible borders come from the same grids as movement.
const templeArt=(()=>{
 let lamp,veil,water,number;
 // Mirror the central, frost-covered region of the extracted LA ice face.
 const iceUV=(x,z)=>[.044+.022*abs(x%8-4),.803+.025*abs(z%10-5)];
 const R=templeROM;
 // LA's Angler's Tunnel marble follows the original floor vertices. Sample
 // the four adjacent cells on the deck being drawn, including underpasses.
 const stone=new T.Color(1.38,1.66,2.1),deck=new T.Color(1.93,2.04,2.49);
 const frost=new T.Color(2.56,4.35,6.12);
 function shade(x,z,codes){
  const corner=(u,v)=>{
   let count=0;
   for(let b=v-1;b<=v;b++)for(let a=u-1;a<=u;a++){
    const c=codes[b*W+a];
    if(a<0||a>=W||b<0||b>=H||c===15||c===33)count++
   }
   return (1-.15*count)*(1+.09*sin(u*.87+v*.45)+.06*cos(v*1.14-u*.37))
  };
  return [corner(x,z),corner(x,z+1),corner(x+1,z+1),corner(x+1,z)]
 }
 function marble(top,x,z,y,codes,colour){
  top('shrineMarble',x,z,x+1,z+1,y,colour||(y>0?deck:stone),5,null,shade(x,z,codes))
 }
 function ice(top,x,z,y,codes){
  top('dropletsIce',x,z,x+1,z+1,y,frost,1,[...iceUV(x,z),...iceUV(x+1,z+1)],shade(x,z,codes))
 }
 function reset(){
  if(veil){veil.material.dispose();veil.geometry.dispose()}
  if(water){water.material.dispose();water.geometry.dispose()}
  if(lamp||number!==undefined)shrineEffects.length=0;
  number=undefined;veil=lamp=water=null
 }
 function build({top,put,skirt,quad}){
  const n=terrain.no,hi=new Uint16Array(raw64(terrain.top.types)),masks=new Uint8Array(raw64(terrain.top.collision));
  const edge=new T.Color(.54,.75,1.84),dark=new T.Color(.035,.042,.12);
  const actors=R.entities[room],walls=[new Set(),new Set()];
  const tile=(x,z,y,color)=>marble(top,x,z,y,y>0?masks:groundCodes,color);
  const lip=(x,z,y,codes)=>{
   const pit=(a,b)=>a>=0&&a<W&&b>=0&&b<H&&codes[b*W+a]===33;
   for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]])if(pit(x+dx,z+dz))
    dungeonLip(quad,x,z,y,dx,dz,pit,'masonry',frost,-2)
  };
  const layers=n===36||n===37?[1,2]:[0];
  const rendered=new Set();
  for(const forced of layers)for(let i=0;i<W*H;i++){
   const x=i%W,z=Math.floor(i/W),u=x+.5,v=z+.5;
   const l=forced||temple.layer(u,v),k=l===2?hi[i]:landTypes[i],c=l===2?masks[i]:groundCodes[i],y=l===2?shrineStep:0;
   if(!k||k===784)continue;
   if(n===8&&z>=26)continue;
   if(n===13&&x===11&&z>=5&&z<12&&l===1){
    tile(x,z,0,stone);tile(x,z,shrineStep,deck);continue
   }
   if(n===36&&l===2&&(k===19&&!(x<2&&z>=17&&z<20)||k===942))continue;
   if(n===37&&l===2&&(x<6||z>=7||k===942))continue;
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
    if(k===137?landTypes[i-1]!==k:landTypes[i-W]!==k)
     put('PanelUpstairs',k===137?x+1:u,k===137?v:z+1,k===137?1:1.04,shrineStep+.04,2,-.05,k===135?0:k===136?pi:pi/2,0xdbe5ff);
    continue
   }
   tile(x,z,y,c===15&&k>=897?edge:l===2?deck:stone);
   lip(x,z,y,l===2?masks:groundCodes);
   if(l===2&&z+1<H&&temple.layer(u,v+1)===1)skirt('masonry',x,z+1,x+1,z+1,0,y,edge);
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
   if(c>0&&c<15){
    for(let j=0;j<4;j++)if(c&(8>>j))
     put('StonePillar',x+.25+.5*(j%2),z+.25+.5*(j>>1),.47,.37,.47,y-.018,0,0xbdc7ee)
   }else if(c===38||c===24){
    put('StoneWall',u,v,1.005,.34,.92,y-.09,0,0x93a4de)
   }else if(c===15&&k>=897||c===15&&k>=160&&k<=250||k===112&&!actors.some(e=>[123,131].includes(e.subtype)&&e.x>>4===x&&e.y>>4===z)){
    walls[l-1].add(i)
   }
  }
  for(const [which,wall] of walls.entries()){
   const used=new Set(),y=which*shrineStep;
   const visible=i=>wall.has(i)&&[-1,1,-W,W].some(d=>rendered.has(i+d)&&!wall.has(i+d));
   for(const i of wall){
    if(used.has(i)||!visible(i))continue;
    const x=i%W,z=Math.floor(i/W);
    function run(d){
     let len=1;
     while(len<7&&visible(i+len*d)&&!used.has(i+len*d)&&(d!==1||x+len<W))len++;
     return len
    }
    const a=run(1),b=run(W),side=b>a,len=Math.max(a,b),turn=side?pi/2:0;
    const X=x+(side?.5:len/2),Z=z+(side?len/2:.5);
    const height=(n===36||n===37)&&!which?.56:z>=H-3||!side&&wall.has(i+W)&&!wall.has(i-W)?.72:n===38?.93:1.46;
    for(let j=0;j<len;j++)used.add(i+j*(side?W:1));
    put('StoneWall',X,Z,len+.008,height,1.01,y-.055,turn,0x597fc9,0x041333);
    put('StoneWall',X,Z,len+.017,.17,1.035,y+height-.09,turn,0xaff4ff,0x1e4b74);
    if((n!==36&&n!==37||which)&&(len>=3||i%4===0)){
     for(let j=0;j<3;j++){
      const d=(j-1)*.21;
      const tall=j===1;
      put('ObjBlueQuartz',X+(side?0:d),Z+(side?d:0),.32,(tall?.58:.31)+.12*sin(14*i+j),.39,
       y+height+.03,i+j,0xbeffff,tall?0x1680bc:0x0d4895)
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
   if(lamp)lamp.visible=false;
   return
  }
  if(!lamp){
   lamp=group(active);lamp.name='Flame Lantern';
   shrineModel('FlameLantern',lamp,0,0,.37,.53,.37,0,0,0xffd184,0x5a2103);
   shrineFire(lamp,0,.33,0,.54);
   const light=new T.PointLight(0xffaf42,2.7,4.45);light.position.y=.6;lamp.add(light)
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
 return {build,populate,darkness,lantern,animate,reset,iceUV,marble,ice}
})();
