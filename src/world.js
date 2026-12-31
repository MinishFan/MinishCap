'use strict';
const T=Viewer3D.THREE,$=id=>document.getElementById(id),scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,6,-6,.1,95);
const renderer=new T.WebGLRenderer({antialias:true});
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.background=new T.Color(0x86bb53);
const sun=new T.DirectionalLight(0xfff0d7,2.02);
sun.position.set(-7,15,7);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-20,right:20,top:18,bottom:-18,near:.1,far:48});
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.027;sun.shadow.bias=-.00035;
const skyLight=new T.HemisphereLight(0xf7faff,0xffdfc5,1.72);
scene.add(sun,skyLight);
const V=T.Vector3,pi=Math.PI,{sin,cos,hypot,abs}=Math;
// Orthographic elevation above the ground. A north/south tile projects
// to viewAxis.y tiles on screen, regardless of the current zoom.
const cameraPitch=47*pi/180,viewAxis=new V(0,sin(cameraPitch),cos(cameraPitch));
const viewOffset=viewAxis.clone().multiplyScalar(28);
const viewHalfDepth=()=>camera.top/(viewAxis.y*camera.zoom);
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,12,8),leaf=new T.IcosahedronGeometry(1,1),cylinder=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,9),dress=new T.CylinderGeometry(.56,1,1,16),mats=new Map();
const gem=new T.BufferGeometry();gem.setAttribute('position',new T.Float32BufferAttribute(gemData[0],3));gem.setIndex(gemData[1]);gem.computeVertexNormals();gem.center();
// eslint-disable-next-line no-unassigned-vars -- game.js creates hero after the scene is ready.
let land,zone,active,hero,companion;
function group(parent,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
function mesh(p,g,c,x,y,z,w=1,h=1,d=1){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.78,side:g===gem?T.DoubleSide:T.FrontSide}));
 const o=new T.Mesh(g,mats.get(c));p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=h>.11;o.receiveShadow=true;return o
}
const box=(p,...a)=>mesh(p,cube,...a),ball=(p,...a)=>mesh(p,round,...a),tube=(p,...a)=>mesh(p,cylinder,...a);
const wood=0x8c4c28,dark=0x57321e,oak=0xc48242,cream=0xffe6ae,gold=0xffc53c,red=0xc23430;
const shadowTex=document.createElement('canvas');shadowTex.width=shadowTex.height=64;
const ctx=shadowTex.getContext('2d'),fade=ctx.createRadialGradient(32,32,1,32,32,32);
fade.addColorStop(0,'rgba(40,24,10,.53)');fade.addColorStop(.52,'rgba(42,34,8,.29)');fade.addColorStop(1,'rgba(30,26,10,0)');
ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
const shadeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowTex),transparent:true,depthWrite:false}),plane=new T.PlaneGeometry();
function shadow(p,x,z,r){let o=new T.Mesh(plane,shadeMat);o.rotation.x=-pi/2;o.position.set(x,.062,z);o.scale.set(2*r,1.54*r,1);p.add(o);return o}
// One world unit is a 16-pixel cartridge metatile.
const rooms={
 field:['HyruleField',1,'South Hyrule Field','LINK’S HOME',0],
 hall:['HouseInteriors2',16,'Link’s Home','ENTRANCE',4],
 smith:['HouseInteriors2',17,'Smith’s Workshop','LINK’S HOME',4],
 bed:['HouseInteriors2',21,'Link’s Room','LINK’S HOME',4],
 returnTown:['HyruleTown',0,'Hyrule Town','HYRULE',1],
 town:['HyruleTown',1,'Picori Festival','HYRULE TOWN',1],
 north:['HyruleField',6,'North Hyrule Field','CASTLE ROAD',0],
 court:['CastleGarden',0,'Hyrule Castle','CASTLE GARDEN',2],
 guest:['HyruleCastle',4,'Guest Room','HYRULE CASTLE',4],
 council:['HyruleCastle',2,'Royal Assembly','HYRULE CASTLE',2],
 center:['HyruleField',3,'Eastern Hills','CENTRAL PATH',0],
 south:['HyruleField',2,'Eastern Hills','SOUTHERN PATH',0],
 east:['HyruleField',4,'Eastern Hills','EASTERN HYRULE',0],
 woods:['MinishWoods',0,'Minish Woods','EASTERN HYRULE',3]
};
let room,W,H,small,people=[],things={},mobs=[],goal,aim;
function actor(name,key,x,y,height=1.54){
 let p=asset(key,active,x/16,y/16,height,groundHeight(x/16,y/16)+.04);p.userData.name=name;
 p.userData.character=true;people.push(p);return p
}
// A cutscene can finish without a room change. Retire only its temporary
// actors and interaction targets, leaving the room's residents in place.
function retireActor(o){
 if(!o)return;
 for(const list of [people,journeyLocks]){
  const i=list.indexOf(o);
  if(i>=0)list.splice(i,1)
 }
 if(near===o)near=null;
 o.visible=false;o.removeFromParent();o.animation?.skeleton.dispose()
}
function sceneFor(id,x,y){
 stopMovingTool();
 flippers.reset();
 townCucco.reset(id);
 if(typeof leaveDungeonRoom==='function')leaveDungeonRoom();
 if(typeof resetRoad==='function')resetRoad();
 resetMotion();resetEffects();resetRocks();
 pads=[];ride=null;boxes=[];journeyLocks=[];
 hero.scale.setScalar(tiny?.23:1);
 feet.scale.set(1.84*hero.scale.x,1.4168*hero.scale.x,1);
 if(land){disposeGround();active.children.forEach(o=>{if(o.isInstancedMesh)o.dispose()});scene.remove(land,active)}
 room=id;let [area,no,title,sub]=rooms[id];
 if(typeof itemDrops!=='undefined')itemDrops.enter(id);
 [,,W,H]=source.bounds[area][no];W/=16;H/=16;small=W<=18;
 land=group(scene);active=group(scene);people=[];mobs=[];things={};aim=null;dest=null;near=null;
 loadTerrain(id);
 $('area').textContent=title;$('region').textContent=sub;
 placeAt(hero,x,y);hero.visible=true;hero.rotation.set(0,0,0);focus.copy(hero.position);
 if(small)focus.set(W/2,0,H/2-.6);
 resize();soundtrack.cue(soundtrack.track(id))
}
