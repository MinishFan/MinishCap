'use strict';
// Combat runs in ROM tiles and seconds. Visual motion lives on the donor
// skeletons and never updates a hurtbox or a room flag.
const shrineFight=(()=>{
 const enemies=[],hidden=[];
 let done=false,revealing=false;
 const clamp=x=>Math.max(0,Math.min(x,1));
 const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const base=p=>groundHeight(p.x,p.z)+.035;

 // Keep the donor maps as the texture detail, using palettes read from
 // the corresponding USA sprites. Every enemy needs its own hit flash.
 // The shrine boss has a round cap and a low, spreading foot. Keep this
 // reshape local to the green actor, preserving the Zol rig and UVs.
 let greenBody;
 function greenShape(source){
  if(greenBody)return greenBody;
  const g=greenBody=source.clone(),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),r=hypot(p.getX(i),p.getZ(i));
   const foot=1-clamp(y/.19),round=Math.sqrt(Math.max(0,.285**2-((y-.731)*.82)**2));
   const blend=clamp((y-.385)*9)*(1-clamp((y-.686)*17));
   // Round the four lobe tips and leave a narrow neck below the cap.
   const lobe=1+.22*foot+.13*foot*sin(y*34)-.19*clamp((y-.12)*8)*clamp((.44-y)*10);
   const width=(1-blend)*lobe+blend*round/Math.max(.001,r);
   p.setXYZ(i,p.getX(i)*width,y,p.getZ(i)*width)
  }
  delete g.morphAttributes.position;
  g.computeVertexNormals();
  return g
 }
 // Keep these markings local to the shrine. Other areas and figurines use
 // the same LA rigs with their own colours and sizes.
 const shrineMarkings={
  Slug:{
   eye:'diffuseColor.rgb=mix(vec3(.08,.02,.004),vec3(1.,.98,.91),smoothstep(.463,.482,rest.z));',
   body:[
    'float band=abs(rest.y-.745-.058*abs(rest.x));',
    'diffuseColor.rgb*=mix(vec3(.48,.22,.07),vec3(1.4,1.26,.94),smoothstep(.11,.76,rest.y));',
    'diffuseColor.rgb=mix(vec3(.004,.012,.19),diffuseColor.rgb,smoothstep(.088,.102,band));',
    'diffuseColor.rgb=mix(vec3(.024,.19,.95),diffuseColor.rgb,smoothstep(.063,.074,band));',
    'float glint=length((rest.xz-vec2(-.136,.055))*vec2(.52,1.));',
    'if(rest.y>.82)totalEmissiveRadiance+=vec3(.86,.67,.24)*(1.-smoothstep(.042,.065,glint));'
   ].join('\n')
  },
  Pesto:{
   eye:[
    'vec2 uv=rest.xy-vec2(sign(rest.x)*.144,.658);',
    'float r=length(uv);',
    'diffuseColor.rgb=mix(vec3(.29,1.,.025),vec3(.008,.11,.015),smoothstep(.063,.103,r));',
    'totalEmissiveRadiance+=vec3(1.-smoothstep(.019,.032,length(uv-vec2(-.026,.036))));'
   ].join('\n'),
   o:'diffuseColor.rgb*=mix(vec3(.36,.16,.28),vec3(1.6,1.94,.37),smoothstep(.12,.79,rest.y));',
   wing:'diffuseColor.rgb*=mix(vec3(.4,.42,.55),vec3(1.25,1.31,1.39),smoothstep(.17,.61,abs(rest.x)));'
  },
  Puff:{
   mushroom:[
    'float rim=rest.y-.053*cos(16.*atan(rest.x,rest.z));',
    'float spots=smoothstep(.19,.42,pigment.r);',
    'diffuseColor.rgb*=mix(vec3(.5,.2,.08),vec3(1.33,1.85,1.32),smoothstep(.42,1.16,rest.y));',
    'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.008,.003),.72*spots);',
    'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.42,.25),.95*smoothstep(.32,.43,pigment.r));',
    'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.8,.61),1.-smoothstep(.48,.54,rim));'
   ].join('\n'),
   o:'diffuseColor.rgb*=mix(vec3(.36,.18,.08),vec3(1.22,1.49,.97),smoothstep(.01,.44,rest.y));'
  },
  Beetle:{
   carapace:[
    'float chevron=abs(rest.z-.21+.46*abs(rest.x));',
    'diffuseColor.rgb=mix(vec3(.013,.029,.26),diffuseColor.rgb,smoothstep(.087,.101,chevron));',
    'diffuseColor.rgb=mix(vec3(1.,.58,.024),diffuseColor.rgb,smoothstep(.05,.064,chevron));',
    'if(rest.y<.4)diffuseColor.rgb=vec3(1.,.37,.006);'
   ].join('\n'),
   antenna:'diffuseColor.rgb=mix(vec3(.025,.01,.03),vec3(1.,.84,.01),smoothstep(.569,.599,rest.z));',
   leg:'diffuseColor.rgb*=mix(vec3(1.,1.,.74),vec3(.035,.02,.08),smoothstep(.05,.36,rest.y));'
  }
 };
 let madderShell,beetleHorns,puffCap;
 function model(key,parent,x,z,h,style){
  const green=style==='green',madder=style==='madder';
  const o=asset('Shrine'+key,parent,x,z,h);
  if(green){o.userData.strain={value:0};o.userData.drain={value:0}}
  for(const s of o.children)if(s.isMesh){
   const part=s.name.split('_')[0],eye=part==='eye';
   const palette={
    Pesto:eye?0x86ff41:part==='wing'?0xfffceb:0xfa4025,
    Slug:eye?0xfff8dd:0xffcb25,
    Puff:eye?0x301730:part==='mushroom'?0xf43e24:0xffc143,
    Beetle:part==='leg'?0xf9aa2f:part==='body'?0x3943ab:0xef4825,
    Head:eye?0x18263e:part==='nail'?0xffd139:0x21cdfa,
    Segment:0x21cdfa,Tail:part==='core'?0xf21913:0xffc740,
    Jelly:eye?0xffea44:part==='pupils'?0x221230:0x5dea20
   };
   const mat=s.material=s.material.clone();
   mat.color.setHex(palette[key]);
   if(key==='Jelly'){
    mat.roughness=.24;
    if(eye||part==='pupils'){
     // Close the eye and pupil around the same eyelid. Keep the morph
     // weights on this instance, independent of the shared skeleton data.
     if(!s.geometry.morphAttributes.position){
      const blink=s.geometry.attributes.position.clone();
      for(let i=0;i<blink.count;i++)blink.setY(i,.837+.085*(blink.getY(i)-.837));
      s.geometry.morphAttributes.position=[blink]
     }
     s.updateMorphTargets();(o.userData.lids??=[]).push(s.morphTargetInfluences)
    }
   }
   if(key==='Beetle'&&part==='carapace'||key==='Segment'||key==='Head'||key==='Tail')mat.roughness=.32;
   // GBA markings belong in bind space. Carry them through the squash,
   // stretch and airborne poses without moving them in screen space.
   let detail='';
   if(key==='Jelly'&&part==='body'){
    if(!green)detail=[
     // Deepen the foot. The body colour also drives blue variants.
     'diffuseColor.rgb*=mix(vec3(.29,.48,.65),vec3(1.2,1.31,1.4),smoothstep(.0,.92,rest.y));',
     'float smile=abs(rest.y-.675-.59*rest.x*rest.x);',
     'if(rest.z>.12&&abs(rest.x)<.19) diffuseColor.rgb=mix(vec3(.042,.002,.023),diffuseColor.rgb,smoothstep(.008,.015,smile));'
    ].join('\n');
    if(green){
     s.geometry=greenShape(s.geometry);
     mat.roughness=.27;
     detail=[
      'vec2 face=vec2(abs(rest.x),rest.y);',
      'float cap=smoothstep(.43,.64,rest.y);',
      'float band=1.-smoothstep(.007,.023,abs(rest.y-.461));',
      'diffuseColor.rgb*=mix(vec3(.18,.58,.68),vec3(1.7,1.42,.51),cap);',
      'diffuseColor.rgb+=vec3(.18,.28,.018)*(band+.8*smoothstep(.04,.13,rest.y)*(1.-smoothstep(.13,.21,rest.y)));',
      'float pull=drain*(1.-smoothstep(.08,.38,rest.y));',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.112,.004),pull);',
      'totalEmissiveRadiance+=vec3(.56,.087,.001)*pull;',
      'if(rest.z>0.){',
      'float smile=abs(rest.y-.686-(.30-1.42*strain)*rest.x*rest.x);',
      'float mouth=(1.-smoothstep(.181,.191,face.x))*(1.-smoothstep(.009,.015,smile));',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.002,.21),mouth);',
      'float streak=length((face-vec2(.237,.632))*vec2(1.,.19));',
      'diffuseColor.rgb+=vec3(.39,.62,.082)*(1.-smoothstep(.006,.026,streak));',
      'float spot=length((face-vec2(.191,.752))*vec2(.78,1.5));',
      'diffuseColor.rgb+=vec3(.48,.16,.03)*(1.-smoothstep(.017,.024,spot));',
      'vec2 glint=rest.xy-vec2(-.105,.942);',
      'glint.y-=.4*glint.x;',
      'float shine=1.-smoothstep(.022,.031,length(glint*vec2(.5,1.3)));',
      'shine+=1.-smoothstep(.009,.017,length(rest.xy-vec2(-.166,.915)));',
      'totalEmissiveRadiance+=vec3(.81,1.,.51)*shine;',
      '}'
     ].join('\n')
    }
    if(!s.geometry.morphAttributes.position){
     const attr=s.geometry.attributes.position.clone();
     for(let i=0;i<attr.count;i++){
      const k=.054+.946*clamp((attr.getY(i)-.23)*2.5);
      attr.setX(i,k*attr.getX(i));attr.setZ(i,k*attr.getZ(i))
     }
     s.geometry.morphAttributes.position=[attr]
    }
    s.updateMorphTargets();o.userData.foot=s.morphTargetInfluences
   }
   if(key==='Jelly'&&eye)detail='if(length(vec2(rest.y-.84,abs(rest.x)-.119))>.074)diffuseColor.rgb=vec3(.9,.02,.28);';
   if(green&&eye)detail=[
    'float r=length(vec2(rest.y-.84,abs(rest.x)-.119));',
    'diffuseColor.rgb=mix(vec3(1.,.78,.008),vec3(.79,.002,.41),smoothstep(.067,.073,r));',
    'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.002,.05),smoothstep(.086,.091,r));'
   ].join('\n');
   if(green&&part==='pupils')detail=[
    'vec2 uv=rest.xy-vec2(sign(rest.x)*.119,.854);',
    'totalEmissiveRadiance+=vec3(1.-smoothstep(.007,.011,length(uv-vec2(-.008,.014))));'
   ].join('\n');
   if(key==='Slug'&&!eye)detail='diffuseColor.rgb*=.55+.9*rest.y;if(rest.y>.68 && rest.y<.81)diffuseColor.rgb=vec3(.02,.13,.69);';
   if(key==='Puff'&&part==='mushroom')detail='if(rest.y<.51 || pigment.r>.34) diffuseColor.rgb=vec3(1.,.86,.75);';
   if(key==='Beetle'&&part==='body')detail='if(tone<.032)diffuseColor.rgb=vec3(.01,.004,.015);';
   if(style==='shrine'){
    detail=shrineMarkings[key][part]??detail;
    if(part==='antenna'){
     if(!beetleHorns){
      beetleHorns=s.geometry.clone();
      const pos=beetleHorns.attributes.position;
      for(let i=0;i<pos.count;i++){
       const tip=clamp((pos.getZ(i)-.535)*8);
       pos.setXYZ(i,pos.getX(i)*(1+1.67*tip),pos.getY(i)+.59*tip,pos.getZ(i))
      }
      beetleHorns.computeVertexNormals()
     }
     s.geometry=beetleHorns
    }
    if(part==='mushroom'){
     if(!puffCap){
      puffCap=s.geometry.clone();
      const pos=puffCap.attributes.position.clone();
      for(let i=0;i<pos.count;i++)
       pos.setXYZ(i,.69*pos.getX(i),.71+.46*(pos.getY(i)-.71),.69*pos.getZ(i));
      puffCap.morphAttributes.position=[pos]
     }
     s.geometry=puffCap;s.updateMorphTargets();o.userData.cap=s
    }
   }
   if(madder&&key==='Segment'){
    // The LA Tail export stores its 16 foot triangles first and its 400
    // shell triangles last. Replace the raised trim with gold markings.
    // The original geometry remains intact for the Temple and Octorok.
    if(!madderShell){
     madderShell=s.geometry.clone();
     const faces=madderShell.index.array;
     madderShell.setIndex([...faces.slice(0,48),...faces.slice(-1200)])
    }
    s.geometry=madderShell;
    detail=[
     'float fleck=length(rest.yz-vec2(.418,.009));',
     'diffuseColor.rgb*=mix(vec3(.23,.36,.6),vec3(1.,1.4,1.3),smoothstep(.23,.53,rest.y));',
     'if(rest.y<.12)diffuseColor.rgb=vec3(1.,.51,.005);',
     'if(abs(rest.x)>.15)diffuseColor.rgb=mix(vec3(1.,.51,.005),diffuseColor.rgb,smoothstep(.047,.063,fleck));'
    ].join('\n')
   }
   if(madder&&key==='Head'&&eye)detail=[
    'float r=length(vec2((rest.z-.518)*.78,rest.y-.517));',
    'diffuseColor.rgb=mix(vec3(.94,.006,.003),vec3(1.,.62,.016),smoothstep(.054,.066,r));',
    'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.004,.02),smoothstep(.088,.098,r));'
   ].join('\n');
   if(madder&&key==='Head'&&part==='body')detail=[
    'float stripe=abs(rest.z-.245-.48*abs(rest.x));',
    'if(rest.y>.42)diffuseColor.rgb=mix(vec3(.77,.91,.89),diffuseColor.rgb,smoothstep(.022,.035,stripe));',
    'if(rest.z>.654&&rest.y>.228&&rest.y<.532)diffuseColor.rgb=vec3(.93,.003,.006);'
   ].join('\n');
   const tint=key==='Pesto'&&part==='wing'?'.83':eye?'1.05':
    key==='Puff'||key==='Pesto'||key==='Beetle'?'(.05+1.53*sqrt(tone))':'(.52+.92*tone)';
   const rim=green&&part==='body'?.24:key==='Jelly'&&part==='body'?.42:key==='Slug'&&!eye?.22:
    key==='Segment'||key==='Head'&&!eye||key==='Tail'&&part==='core'?.21:
    part==='carapace'||part==='mushroom'||part==='wing'?.18:0;
   mat.customProgramCacheKey=()=>tint+detail+rim;
   mat.onBeforeCompile=g=>{
    if(green&&part==='body'){
     g.uniforms.strain=o.userData.strain;
     g.uniforms.drain=o.userData.drain;
     g.fragmentShader='uniform float strain,drain;\n'+g.fragmentShader
    }
    g.vertexShader='varying vec3 rest;\n'+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;');
    g.fragmentShader='varying vec3 rest;\n'+g.fragmentShader.replace('#include <map_fragment>',[
     '#include <map_fragment>',
     'vec3 pigment=diffuseColor.rgb/max(diffuse,vec3(.001));',
     'float tone=dot(pigment,vec3(.333));',
     'diffuseColor.rgb=diffuse*'+tint+';',detail
    ].join('\n'));
    if(rim)g.fragmentShader=g.fragmentShader.replace('#include <normal_fragment_maps>',[
     '#include <normal_fragment_maps>',
     'float edgeLight=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);',
     'totalEmissiveRadiance+=vec3(.74,1.,.92)*edgeLight*edgeLight*'+rim+';'
    ].join('\n'))
   }
  }
  return o
 }
 function paint(o,rgb=0){
  for(const s of o.children)if(s.isMesh)s.material.emissive.setHex(rgb)
 }
 function shrineTune(){soundtrack.cue(soundtrack.track('shrine'))}
 function clear(){
  for(const e of enemies)for(const a of e.parts||[e.actor]){
   for(const s of a.children)if(s.isMesh)s.material.dispose()
  }
  enemies.length=hidden.length=0;
  done=false
 }
 const types={
  0x10:['Sluggula','Slug',.65,3],0x11:['Pesto','Pesto',.89,4],
  0x12:['Puffstool','Puff',1.04,1],0x32:['Mulldozer','Beetle',.64,6],
  0x18:['Madderpillar','Head',1.03,32],0x13:['Chuchu','Jelly',4.38,7]
 };
 function enemy(record){
  const {subtype:type,x,y}=record,[kind,key,h,health]=types[type];
  const a=model(key,active,x/16,y/16,h,type===19?'green':type===24?'madder':'shrine');
  const p=a.position;p.y=base(p);
  const e={kind,record,actor:a,position:p,hp:health,state:'move',ticks:0,age:0,timer:0,turn:0,
   dir:pi/2*(enemies.length%4),hit:0,shield:0,air:0,suck:0,scale:a.scale.x,
   shade:shadow(active,p.x,p.z,type===19?1.13:.47)};
  enemies.push(e);
  if(type===16&&record.type===0){e.state='ceiling';a.visible=e.shade.visible=false}
  if(type===16&&record.type!==0)startSlug(e);
  if(type===17){e.air=1.1;e.bank=1}
  if(type===18){e.shield=240;forage(e)}
  if(type===50)patrol(e);
  if(type===24)initWorm(e);
  if(type===19){
   e.phase=0;e.head={position:p.clone()};e.direction=1;e.yaw=0;
   e.ticks=e.contacts=e.cooldown=e.hops=0;
   pursue(e);
   a.rotation.order='YXZ';a.visible=e.shade.visible=!!dungeon.intro
  }
  return e
 }
 function spawn(){
  clear();
  Object.assign(effects,{
   chuHop:'SE_ENE_DEGUZOL/055_0002_SE_ENE_DEGUZOL_JUMP',
   chuLand:'SE_ENE_DEGUZOL/055_0003_SE_ENE_DEGUZOL_LAND',
   chuFall:'SE_ENE_DEGUZOL/055_0010_SE_ENE_DEGUZOL_FALL',
   chuDeath:'SE_ENE_DEGUZOL/055_0000_SE_ENE_DEGUZOL_DEAD1',
   chuPop:'SE_ENE_DEGUZOL/055_0006_SE_ENE_DEGUZOL_POP',
   chuSplash:'SE_ENE_ANAMONEA/036_0004_SE_ENE_ANAMONEA_SPLASH',
   wormHit:'SE_ENE_DEGTAIL/049_0000_SE_ENE_DEGTAIL_DAMAGE',
   wormDeath:'SE_ENE_DEGTAIL/049_0001_SE_ENE_DEGTAIL_DEAD',
   wormOpen:'SE_ENE_DEGTAIL/049_0004_SE_ENE_DEGTAIL_HIP',
   wormWake:'SE_ENE_DEGTAIL/049_0007_SE_ENE_DEGTAIL_APPEAR'
  });
  for(const rec of terrain.entities){
   if(rec.kind!=='enemy'||!types[rec.subtype])continue;
   if(rec.subtype===24&&dungeon.miniboss||rec.subtype===19&&dungeon.boss)continue;
   if(typeof enemyLife!=='undefined'&&enemyLife.defeated(rec))continue;
   if(rec.subtype===18&&rec.prop>=8){hidden.push(rec);continue}
   if(room==='d8'&&dungeon.cleared.d8)continue;
   enemy(rec)
  }
  if(room==='d0'&&!dungeon.miniboss){soundtrack.cue(soundtrack.fight);sound('wormWake')}
  if(room==='dBoss'&&dungeon.intro&&!dungeon.boss&&!revealing)soundtrack.cue(soundtrack.boss)
 }
 function uncover(x,z){
  const i=hidden.findIndex(a=>hypot(a.x/16-x,a.y/16-z)<.85);
  if(i<0)return false;
  const e=enemy(hidden.splice(i,1)[0]);e.air=.56;
  return true
 }
 function hitHero(damage=1,recovery=1.5){
  if(hurt>0||rolling||!hp)return false;
  if(heldStone)launchRock(true);
  hurt=recovery;takeHeartDamage(damage);cue(hero,'dmg_b');sound('linkHurt');hud();
  if(!hp)shrineEvent('death');
  return true
 }
 function touch(e,radius,point=e.position,guard=true){
  const p=hero.position;
  if(hurt>0||rolling||gap(point,p)>radius||abs(point.y-p.y)>1.17)return false;
  if(guard&&guardIncoming(point.x-p.x,point.z-p.z)){
   e.dir=angle(p,point);e.turn=.65;
   if(e.kind==='Mulldozer'||e.kind==='Pesto'){
    enter(e,'stun',e.kind==='Mulldozer'?200/60:.87);cue(e.actor,'piyo',null,.87)
   }
   return true
  }
  // USA gCollisionMtx, player column. One heart is eight health units.
  // The falling head (0x7b) hits harder than the body (0x7c).
  return hitHero(point===e.head?.position?4/8:2/8,e.kind==='Chuchu'?60/60:30/60)
 }
 function move(e,dist,fly=false){
  const p=e.position,x=p.x+sin(e.dir)*dist,z=p.z+cos(e.dir)*dist;
  const ok=fly?x>.75&&z>.75&&x<W-.75&&z<H-.75:valid(x,z)&&abs(base({x,z})-base(p))<.55;
  if(!ok)return false;
  p.x=x;p.z=z;
  return true
 }
 function enter(e,state,duration=0){
  e.state=state;e.timer=duration;e.age=0
 }
 // Layer anticipation and recovery over native motions without changing
 // any of the coordinates used by touch, suction or the sword.
 function accent(e){
  const {kind,state,age:t,actor:a,scale:s}=e;
  if(state==='thrown'||state==='caught'||state==='ceiling')return;
  const wave=sin(pi*clamp(t/(t+Math.max(0,e.timer)||1)));
  a.rotation.order='YXZ';
  if(kind==='Pesto'){
   const diving=state==='dive';
   a.rotation.x=diving?.61*(1-clamp(t/.34)):state==='windup'?-.5*wave:state==='pull'?-.39:0;
   a.rotation.z=state==='move'?-.26*cos(3*t):state==='bank'?-.61*e.bank*wave:state==='pull'?.22*sin(29*t):0;
   if(!e.hit)a.children.find(m=>m.name.startsWith('eye_')).material.emissive.setHex(state==='windup'?0xb98700:diving?0x387c00:0)
  }else if(kind==='Mulldozer'){
   const brace=state==='windup'?clamp(t/.8):state==='rush'?1-clamp(t/.14):0;
   a.scale.set(s*(1+.12*brace),s*(1-.18*brace),s);
   a.rotation.x=state==='rush'?.09+.035*sin(47*t):-.17*brace;
   a.rotation.z=state==='rush'?.18*e.bank:state==='windup'?.076*sin(53*t)*brace:0;
   if(!e.hit)a.children.find(m=>m.name.startsWith('carapace_')).material.emissive.setHex(
    state==='windup'&&e.timer<=16/60&&Math.round(t*60)%8<4?0xf3680b:0)
  }else if(kind==='Puffstool'){
   const swell=state==='spore'?wave:state==='spread'?-.58*wave:0;
   a.scale.set(s*(1+.15*swell),s*(1-.12*swell),s*(1+.15*swell));
   a.rotation.z=state==='bare'?.16*sin(17*t):state==='spore'?.065*sin(43*t):0;
   // The mushroom cap itself shows how much dust is left.
   const cap=a.userData.cap,remaining=Math.round(e.timer*60);
   const warning=state==='bare'&&remaining<120&&remaining&([1,1,1,3,3,3,7,7][remaining>>4]+1);
   cap.morphTargetInfluences[0]=1-e.shield/240;
   cap.material.color.setHex(0xf43e24).lerp(bareCap,warning?0:1-e.shield/240)
  }else if(kind==='Sluggula'){
   const stretch=state==='fall'?.24*clamp(t/.53):state==='land'?-.37*(1-clamp(t/.27)):
    state==='move'?-.12+.11*sin(60*t*2*pi/29):0;
   a.scale.set(s*(1-.5*stretch),s*(1+stretch),s*(1-.5*stretch));
   const radius=state==='warning'?.6+.39*wave:state==='fall'?.99-.48*clamp(e.air/8):.94;
   e.shade.scale.set(radius,.77*radius,1)
  }
 }
 const bareCap=new T.Color(0xffbe5c);
 const roll=n=>Math.floor(gameRandom()*n);
 const facing=(e,step=pi/4)=>Math.round(angle(e.position,hero.position)/step)*step;
 // Shared, short-lived particles. They never enter collision or drop lists.
 let fleck,slime,dust;
 function trail(e,goo){
  fleck??=new T.SphereGeometry(1,8,5);
  slime??=new T.MeshBasicMaterial({color:0xffe055,transparent:true,opacity:.48,depthWrite:false});
  dust??=new T.MeshBasicMaterial({color:0xfff9e1,transparent:true,opacity:.7,depthWrite:false});
  const marks=e.marks??=[];
  let mark=marks.find(m=>!m.visible);
  if(!mark){mark=new T.Mesh(fleck,goo?slime:dust);active.add(mark);marks.push(mark)}
  const p=e.position,back=goo?.125:.38,side=goo?0:.18*(marks.indexOf(mark)%2?1:-1);
  mark.position.set(p.x-sin(e.dir)*back+side*cos(e.dir),base(p)+.01,p.z-cos(e.dir)*back-side*sin(e.dir));
  mark.visible=true;mark.userData.life=goo?96:16;
  if(goo)mark.scale.set(.18,.015,.15);else mark.scale.setScalar(.05)
 }
 function fadeMarks(e){
  if(!e.marks)return;
  for(const m of e.marks)if(m.visible){
   const t=--m.userData.life;
   if(!t){m.visible=false;continue}
   if(m.material===slime){
    const r=.18*Math.sqrt(t/96);
    m.scale.set(r,.015,r*.85)
   }else{
    m.position.y+=.013;
    m.scale.setScalar(.112*sin(pi*t/16))
   }
  }
 }
 function aimAt(e,range=gust.range,width=.64){
  const h=hero.position,d=gap(e,h);
  return d<range&&abs(base(e)-h.y)<.8&&
   ((e.x-h.x)*sin(hero.rotation.y)+(e.z-h.z)*cos(hero.rotation.y)>=width*d||d<.62)
 }
 function explode(a,scale){
  const p=a.position;
  cue(a,'dead',null,.48,.03);a.animation.hideAtEnd=true;
  burst('enemy',p.x,p.y+.13,p.z,scale,a)
 }
 function kill(e){
  const p=e.position;
  if(typeof enemyLife!=='undefined')enemyLife.kill(e.record);
  enter(e,'dead');e.shade.visible=false;e.hp=0;
  explode(e.actor,.79);
  itemDrops.enemy(e.record,p)
 }
 // USA gCollisionMtx at 0xb7b74, columns 4–6 (gPlayerItemDefinition_0).
 // A regular swing has its own damage, separate from a dash or a projectile.
 function slashDamage(){
  return dungeon.sanctuary?.four?4:dungeon.road?.whiteSword?3:2
 }
 function hit(e,amount=4){
  const p=e.position;
  if(e.hit>0||e.hp<=0)return;
  if(e.shield>0){sound('block');burst('chip',p.x,p.y+.39,p.z,.39);return}
  e.hp-=amount;
  if(e.hp<=0){kill(e);return}
  sound('crack');paint(e.actor,0xff653b);e.hit=12/60;
  // The Sluggula's EnemyZolGreen donor uses piyo for its stunned pose.
  cue(e.actor,e.kind==='Sluggula'?'piyo':'damage',null,.29);
  enter(e,'stun',.38);e.dir=angle(hero.position,p)
 }
 function startSlug(e){
  enter(e,'move',(180+16*roll(4))/60);
  e.dir=pi/2*roll(4);
  e.drip=29;
  release(e.actor)
 }
 function slug(e){
  const a=e.actor,p=e.position;
  if(e.state==='ceiling'){
   if(distance(p)<=2){
    enter(e,'warning',((e.record.type2>>8&255)||8)/60);
    e.shade.visible=true
   }
   return
  }
  if(e.state==='warning'){
   if(e.timer<=0){enter(e,'fall');e.air=8;a.visible=true;cue(a,'fall')}
   return
  }
  if(e.state==='fall'){
   // 128 px drop, Q8.8 gravity 24. Keep the floor contact at the spawn.
   const n=Math.round(e.age*60);
   e.air=Math.max(0,8-n*(n+1)*24/(2*256*16));
   if(!e.air){enter(e,'land',55/60);e.dir=0;release(a);sound('chuSplash')}
   return
  }
  if(e.state==='land'){
   // Fall animation events 1–3, gUnk_080CBDF4.
   const n=Math.round(e.age*60);
   if(n===37||n===45||n===53)move(e,(n===37?1:n===45?2:6)/16);
   if(e.timer<=0)startSlug(e);
   return
  }
  if(!move(e,.125/16))e.dir+=pi/2;
  if(!--e.drip){e.drip=29;trail(e,true)}
  if(e.timer<=0){
   e.timer=(180+16*roll(4))/60;
   e.dir=roll(4)===0?facing(e,pi/2):e.dir+(roll(3)-1)*pi/2
  }
 }
 function pesto(e,dt){
  const a=e.actor,p=e.position;
  if(e.state==='move'){
   e.air=Math.min(e.air+dt*2,1.04+.17*sin(5*e.age));
   e.dir=angle(p,hero.position)+.94*sin(3*e.age);
   move(e,.25/16,true);
   if(e.timer<=0&&distance(p)<=(hurt>0?10:4)){enter(e,'windup',10/60);cue(a,'shot',null,.35)}
  }else if(e.state==='windup'){
   e.air=1.18+e.age*2.35;
   e.dir=angle(p,hero.position);
   if(e.timer<=0){enter(e,'dive',64/60);sound('spit')}
  }else if(e.state==='recoil'){
   e.air=Math.min(1.04,e.air+dt*3);
   if(e.timer<=0){enter(e,'move');release(a)}
  }else{
   // Type 0. Alternate straight passes and banking turns (sub_08024D00).
   e.air=Math.max(.22,e.air-6.4*dt);
   if(distance(p)>5||!move(e,.75/16,true)){enter(e,'move',32/60);release(a);return}
   if(e.state==='dive'){
    if(e.timer<=0){
     e.bank*=-1;e.dir+=e.bank*pi/4;
     enter(e,'bank',(32+roll(16))/60);cue(a,'avoid',null,e.timer)
    }
   }else if(e.timer<=0){
    enter(e,'dive',(32+roll(32))/60);release(a)
   }else if(Math.round(e.age*60)%16===0)e.dir-=e.bank*pi/16
  }
 }
 // gUnk_080CC000 and gUnk_080CC020. Search four neighbouring 2x2
 // footprints per tick, skipping the current square in the 5x5 scan.
 const waits=[30,30,90,90,180,180,180,180,180,240,240,240,240,240,300,300];
 function forage(e){
  enter(e,'move',waits[roll(waits.length)]/60);
  e.scan=roll(24);e.dir=roll(8)*pi/4;
  release(e.actor)
 }
 function findPatch(e){
  const p=e.position;
  for(let i=0;i<4;i++){
   const index=e.scan+(e.scan>=12?1:0);
   e.scan=(e.scan+1)%24;
   const x=Math.round(p.x)+Math.floor(index/5)-2,z=Math.round(p.z)+index%5-2;
   if(!valid(x,z))continue;
   for(const dx of [-1,0])for(const dz of [-1,0]){
    const tile=(z+dz)*W+x+dx;
    if(!groundCodes[tile]&&landTypes[tile]===11&&!fixtures.some(o=>o.slot===room+'dust'+tile&&o.visible)){
     e.patch={x,z};enter(e,'approach',4);return
    }
   }
  }
 }
 // sub_08025A54. On the second landing a Puffstool dusts a square
 // of four tiles. Types 11 and 97 map to ACT_TILE_10 and ACT_TILE_22
 // in the USA ROM at gMapTileTypeToActTile (0x0b37a0).
 function spreadDust(p){
  for(const dx of [-.5,.5])for(const dz of [-.5,.5]){
   const x=Math.floor(p.x+dx)+.5,z=Math.floor(p.z+dz)+.5,i=(z|0)*W+(x|0);
   if(!valid(x,z)||groundCodes[i]||![11,97].includes(landTypes[i]))continue;
   const slot=room+'dust'+i;
   let dust=fixtures.find(o=>o.slot===slot);
   if(!dust){dust=fixture('dust',x,z);dust.slot=slot}
   if(!dust.visible)delete dungeon.flags[slot];
   dust.sucked=0;dust.visible=true;dust.scale.setScalar(1)
  }
 }
 function puff(e){
  if(e.state==='bare'){
   if(e.timer<=0){e.shield=240;forage(e)}
   return
  }
  if(e.state==='settle'){
   if(e.timer<=0)forage(e)
  }else if(e.state==='move'){
   if(!move(e,.68/60))e.dir+=pi/2;
   if(e.timer<=0)findPatch(e)
  }else if(e.state==='approach'){
   const p=e.position,d=gap(e.patch,p);
   e.dir=angle(p,e.patch);
   if(e.timer<=0||!move(e,Math.min(.68/60,d)))forage(e);
   else if(d<=.68/60){
    e.dir=angle(p,hero.position);
    enter(e,'spore',.5);cue(e.actor,'shot',null,.55)
   }
  }else if(e.state==='spore'){
   if(e.timer<=0)enter(e,'hop',24/60)
  }else{
   const second=e.state==='spread',t=clamp(e.age*60/(second?32:24));
   e.air=(second?4:2.25)*t*(1-t);
   if(e.timer<=0){
    if(!second){enter(e,'spread',32/60);return}
    const p=e.position;spreadDust(p);
    trail(e,false);
    sound('spit');enter(e,'settle',.5);release(e.actor)
   }
  }
 }
 function patrol(e){
  e.dir=roll(4)*pi/2;
  enter(e,'move',[30,45,60,90][roll(4)]/60);
  cue(e.actor,'walk')
 }
 function beetlePause(e){
  enter(e,'pause',(24+8*roll(8))/60);release(e.actor)
 }
 function beetleMove(e,speed){
  const step=speed/(256*16),dir=e.dir;
  if(move(e,step))return;
  // Reflect on the blocked axis. A corner reverses both axes.
  e.dir=-dir;
  if(!move(e,step)){e.dir=pi-dir;if(!move(e,step))e.dir=dir+pi}
 }
 function beetle(e){
  const a=e.actor,p=e.position;
  const n=Math.round(e.age*60);
  if(e.state==='move'){
   const h=hero.position;
   if(e.timer<=0)beetlePause(e);
   else if(abs(h.x-p.x)<=3.5&&abs(h.z-p.z)<=3.5&&cos(facing(e)-e.dir)>.999){
    enter(e,'windup',48/60);e.bank=roll(2)?1:-1;cue(a,'move_st',null,e.timer)
   }else beetleMove(e,0x60)
  }else if(e.state==='pause'){
   if(e.timer<=0)patrol(e)
  }else if(e.state==='windup'){
   if(e.timer<=0){
    const r=roll(8);
    enter(e,'rush',(r&4?60:r&1?75:r&2?45:30)/60);
    e.dir+=e.bank*pi/4;cue(a,'walk');a.animation.rate=2
   }else if(n%8===0){
    e.dir=facing(e);
    if(n%16===0||n>32)trail(e,false)
   }
  }else if(e.state==='rush'){
   if(e.timer<=0){enter(e,'recover',(24+8*roll(4))/60);cue(a,'walk');return}
   if(n%16===8){e.bank*=-1;e.dir+=e.bank*pi/2}
   if(n%8===0)trail(e,false);
   beetleMove(e,0x1e0)
  }else{
   if(e.timer<=0)beetlePause(e);
   else beetleMove(e,0xa0)
  }
 }

 // Madderpillar: head, five body sections, then the armored tail.
 // Record corners in distance space. Each segment follows the same turns
 // on the ROM grid, including when the head accelerates after a stun.
 const step=.72;
 // USA 0xCCDC8. The order of the three allowed directions depends on
 // the current heading. Neither the patrol nor the rush homes in on Link.
 const exits=[[1,0,3],[0,2,1],[2,1,3],[0,3,2]];
 const rippleAt=[0,36,48,58,65,69,71];
 function initWorm(e){
  const p=e.position;
  e.parts=[e.actor];e.trail=[];e.moved=0;e.dir=pi/2;e.heading=1;e.last=-1;
  for(let i=1;i<=6;i++){
   const a=model(i===6?'Tail':'Segment',active,p.x-i*step,p.z,i===6?.79:.69,'madder');
   a.position.y=p.y;
   if(i!==6)a.scale.setScalar(1.11);
   e.parts.push(a)
  }
  e.plates=e.parts.map(s=>s.children.find(m=>m.name.startsWith('body_'))?.material);
  e.plates[0].color.setHex(0x133758);
  e.tail=e.parts[6];
  e.core=e.tail.children.find(m=>m.name.startsWith('core_')).material;
  cue(e.tail,'closed');
  e.trail.push({x:p.x-6*step,z:p.z,d:-6*step});
  chooseTurn(e)
 }
 function chooseTurn(e){
  const p=e.position;
  e.trail.push({x:p.x,z:p.z,d:e.moved});
  while(e.trail.length>2&&e.trail[1].d<e.moved-6*step)e.trail.shift();
  const order=exits[e.heading],sign=gameRandom()<.5?-1:1;
  const start=Math.floor(gameRandom()*16)%3;
  let next=null;
  for(let i=0;i<4;i++){
   if(i===3&&next)break;
   const heading=i===3?(e.heading+2)%4:order[(start+sign*i+3)%3];
   const dir=pi-heading*pi/2,x=p.x+Math.round(sin(dir)),z=p.z+Math.round(cos(dir));
   if(!valid(x,z)||x<4||x>14||z<4||z>11)continue;
   next={x,z,dir,heading};
   if(e.heading-e.last!==heading-e.heading)break
  }
  if(e.heading!==e.last)e.last=e.heading;
  if(next)e.heading=next.heading;
  e.target=next;e.dir=next?.dir??e.dir
 }
 function crawl(e,meters){
  let p=e.position;
  while(meters>0&&e.target){
   const d=gap(e.target,p),travel=Math.min(d,meters);
   e.moved+=travel;meters-=travel;
   p.x+=sin(e.dir)*travel;p.z+=cos(e.dir)*travel;
   if(d<=travel+.0001){
    p.x=e.target.x;p.z=e.target.z;chooseTurn(e)
   }
  }
  p.y=base(p);e.actor.rotation.y=e.dir;
  for(let i=1,j=e.trail.length-1;i<=6;i++){
   const d=e.moved-i*step,a=e.parts[i],q=a.position;
   while(j>0&&e.trail[j].d>d)j--;
   const from=e.trail[j],to=e.trail[j+1]||p,dir=angle(from,to);
   q.x=from.x+(d-from.d)*sin(dir);q.z=from.z+(d-from.d)*cos(dir);
   q.y=base(q)+.055*abs(sin(e.moved*5-i*1.2));
   a.rotation.y=dir+(i===6?pi:0)
  }
 }
 function worm(e,dt){
  const a=e.actor;
  if(e.state==='dying'){
   while(e.next>=0&&e.age>=(6-e.next)*.25){
    explode(e.parts[e.next],e.next===0?1.29:.75);sound('wormHit');e.next--
   }
   if(e.age>1.99&&!done){done=true;shrineTune();shrineEvent('miniboss',e)}
   return
  }
  // The tail opens after its 71-tick delay. The USA unfurling and
  // closing frame streams add 16 and 8 ticks outside the damage window.
  if(e.state==='stagger'&&!e.opening&&e.age*60>=71-1e-8){
   e.opening=true;cue(e.tail,'open','wait',16/60)
  }
  if(e.state==='stagger'&&e.timer<=1e-8){
   enter(e,'open',2);sound('wormOpen');cue(a,'piyo')
  }else if(e.state==='open'&&e.timer<=1e-8){
   enter(e,'closing',8/60);cue(e.tail,'close','closed',8/60)
  }else if(e.state==='closing'&&e.timer<=1e-8){
   enter(e,'rage',6);release(a);sound('wormWake')
  }else if(e.state==='rage'&&e.timer<=1e-8)enter(e,'move');
  if(e.state==='move'||e.state==='rage')crawl(e,dt*(e.state==='move'?2.34375:3.8671875));
  const rush=e.state==='rage',hit=e.hit>0;
  const heat=[0xd71722,0xfa2819,0xff4821,0xfa2819][Math.floor(e.timer*15)&3];
  e.parts.forEach((s,i)=>{
   const ripple=e.state==='stagger'&&e.age*60>=rippleAt[i]-1e-8;
   const open=e.state==='open'&&i===6;
   const lift=open?.34+.07*sin(e.age*17):i===6&&e.opening&&e.state==='stagger'?.34*clamp((e.age*60-71)/16):
    i===6&&e.state==='closing'?.34*clamp(e.timer*60/8):0;
   s.position.y=base(s.position)+lift;
   // Send a contraction down the same six joints as the red signal.
   // Curling the shell exposes the donor's red core rather than washing
   // every petal out to the same colour.
   const pressure=ripple?sin(pi*clamp((e.age*60-rippleAt[i])/16)):
    open?.13+.15*sin(e.age*10):.19*sin(e.moved*5-i*1.2);
   s.userData.restScale??=s.scale.x;
   const k=s.userData.restScale;
   s.scale.set(k*(1-.08*pressure),k*(1+.23*pressure),k);
   const warm=ripple||rush||e.state==='closing'||e.state==='open';
   if(e.plates[i])e.plates[i].color.setHex(hit?0xff6515:warm?(i?rush?heat:0xe32917:0x70182b):i?0x14eaff:0x133758);
   paint(s,hit?0xdf4c02:open?0x381100:ripple?0x541000:0);
   if(open&&!hit){
    e.core.emissive.setRGB(.8+.34*sin(e.age*10),.018,.001)
   }
   if(e.state==='move'||e.state==='rage')touch(e,i?.57:.68,s.position,!i)
  })
 }
 function strikeWorm(e){
  const q=e.tail.position,p=e.position;
  if(e.state==='open'&&e.hit<=0&&inSwordReach(q.x,q.z,1.96)){
   e.hit=12/60;e.hp-=slashDamage();sound('wormHit');burst('chip',q.x,q.y+.48,q.z,.65);cue(e.tail,'damage',null,.21);
   if(e.hp<=0){
    enter(e,'dying');e.next=6;sound('wormDeath');e.shade.visible=false
   }
  }else if(e.state==='move'&&inSwordReach(p.x,p.z,1.88)){
   e.opening=false;enter(e,'stagger',87/60);sound('block');cue(e.actor,'damage','piyo');
   burst('chip',p.x,p.y+.5,p.z,.71)
  }else if(e.parts.some(a=>inSwordReach(a.position.x,a.position.z,1.73)))sound('block')
 }

 // Big Green Chuchu. The weak point belongs to the head, not the root.
 // The foot returns to its starting column before the head falls.
 function jellyPose(e,lean=0,air=0){
  const a=e.actor,p=e.position,h=e.head.position;
  const s=sin(lean),f=e.age*60;
  const landing=e.state==='land'?sin(pi*clamp(f/20)):0;
  const brace=e.state==='crouch'?sin(pi*clamp(f/20)):0;
  const wave=e.state==='move'&&e.timer>1?sin(pi*2*(e.timer-1)*60/e.pulse):0;
  const exposed=e.state==='down',dizzy=e.state==='wobble'||e.state==='fall';
  const recoil=e.state==='rise'&&f<45?sin(f*pi/8)*.055:0;
  const stretch=1-.075*e.suck-.12*landing-.08*brace+.047*wave+recoil;
  a.userData.foot[0]=e.suck;e.lean=lean;
  a.userData.strain.value=dizzy||exposed||e.state==='rise'?1:Math.max(brace,landing,e.suck*.64);
  a.userData.drain.value=e.cooldown>0?.5+.5*cos(e.contacts*pi/2):0;
  // Keep the eyes in view as it rolls onto its side. These local turns
  // affect only the mesh. The 56-pixel head offset stays in room space.
  a.rotation.set(0,e.yaw,lean,'YXZ');
  a.rotateY(lean*.63);a.rotateX(-.32*(1-abs(s)));
  const width=1+.13*landing+.09*brace+.046*e.suck*sin(e.age*17)-.03*wave-recoil;
  a.scale.set(e.scale*width,e.scale*stretch,e.scale*width);
  const squint=exposed?.89+.08*sin(e.age*8):dizzy?.42+.28*sin(e.age*13):
   Math.max(.56*brace,.96*landing,clamp(1-abs(f-59)/4));
  for(const lids of a.userData.lids)lids[0]=squint;
  const radius=1.13*(1-.44*e.suck+.49*s*s)*(1+.53*landing-.43*clamp(air/6));
  e.shade.scale.set(radius*2,radius*1.54,1);
  p.y=base(p)+air+abs(s)**3*.97;
  h.set(p.x-3.5*s*cos(e.yaw),p.y+3.5*cos(lean)*stretch,p.z+3.5*s*sin(e.yaw))
 }
 function jumpSplash(e,scale=1,p=e.position){
  sound('chuLand');burst('chip',p.x,p.y,p.z,1.56*scale);
  flash=.105
 }
 function rise(e){
  // sub_08026C40 starts the recovery with 45 ticks of trembling.
  enter(e,'rise',65/60);cue(e.actor,'wait');sound('chuPop')
 }
 function insideArena(p){
  p.x=Math.max(4.21,Math.min(W-4.21,p.x));
  p.z=Math.max(4.21,Math.min(H-4.21,p.z))
 }
 // USA 0xCC24F sets the number of pulses before a 60-tick pause.
 // The last phase doubles the pulse count and shortens each stroke.
 const pursuit=[2,2,4,4,4,6,6,8],openings=[150,180,210,250];
 function pursue(e){
  const fast=e.phase===2;
  e.pulse=fast?22:64;
  const beats=(1+pursuit[Math.floor(gameRandom()*8)])*(fast?2:1);
  enter(e,'move',(60+(fast?7:16)+(beats-1)*e.pulse)/60);
  e.dir=angle(e.position,hero.position);
  // The Zol walk contains a second, purely visual jump. Keep the
  // breathing loop grounded while the foot pulses towards Link.
  cue(e.actor,'wait')
 }
 function windUp(e){
  enter(e,'crouch',20/60);cue(e.actor,'crouch',null,20/60)
 }
 function jelly(e,sucking){
  const a=e.actor,p=e.position;
  if(e.state==='dead')return;
  if(e.cooldown)e.cooldown--;
  if(e.state==='move'||e.state==='crouch'||e.state==='land'){
   // sub_08027AA4 counts contacts, not time spent holding the jar.
   // Three ticks of immunity per contact, one width step every three hits.
   if(!e.cooldown&&sucking&&aimAt(p,gust.range,.61)&&clearGustLine(p)){
    e.cooldown=3;e.contacts++;
    e.suck=Math.floor(e.contacts/3)/16;
    if(e.contacts===48){
     e.hops=0;e.direction=p.x>e.record.x/16?1:-1;e.yaw=0;
     enter(e,'wobble',1);cue(a,'wait');sound('chuFall')
    }
   }
  }
  if(e.state==='move'||e.state==='crouch'){
   if(e.state==='move'){
    if(Math.round(e.age*60)%128===0)e.dir=angle(p,hero.position);
    if(e.timer>1&&Math.round((e.timer-1)*60)%e.pulse<e.pulse/2){
     move(e,(e.phase===2?1:.75)/16);
     insideArena(p)
    }
    if(e.timer<=1e-8){
     if(e.phase===2&&gameRandom()<.75)e.hops=4;
     windUp(e)
    }
   }else if(e.timer<=1e-8){
    enter(e,'leap',56/60);e.dir=angle(p,hero.position);
    sound('chuHop');cue(a,'leap',null,56/60)
   }
   e.yaw=.59*sin(angle(p,hero.position));
   jellyPose(e,sin(e.age*7)*(.055+e.suck*.104));
   touch(e,1.21-.48*e.suck,p,false)
  }else if(e.state==='leap'){
   const t=clamp(e.age*60/56);
   // 0x180 horizontal speed, vertical speed 7 and gravity 0x4000.
   // Lock the heading at launch and let a close target be overshot.
   if(e.timer>1e-8){move(e,1.5/16,true);insideArena(p)}
   jellyPose(e,0,24.5*t*(1-t));
   if(e.timer<=1e-8){
    jumpSplash(e);enter(e,'land',20/60);cue(a,'land',null,20/60);
    touch(e,1.84,p,false)
   }
  }else if(e.state==='land'){
   jellyPose(e);
   if(e.timer<=1e-8){
    if(e.hops){e.hops--;windUp(e)}
    else pursue(e)
   }
  }else if(e.state==='wobble'){
   // sub_08027064 recentres first, then tracks Link north or south.
   const home=e.record.x/16,d=home-p.x,step=3/128;
   if(abs(d)>step){p.x+=Math.sign(d)*step;e.timer=1}
   else{
    p.x=home;p.z+=Math.max(-step,Math.min(step,hero.position.z-p.z));insideArena(p)
   }
   jellyPose(e,sin(8*e.age)*(.17+.42*clamp(1-e.timer)));
   if(e.timer<=1e-8){
    e.direction=hero.position.x<home?1:-1;
    enter(e,'fall',37/60);e.startLean=e.lean
   }
  }else if(e.state==='fall'){
   const f=e.age*60,t=clamp((f-15)/22);
   const draw=e.startLean*(1-clamp(f/15))-.24*e.direction*clamp(f/15);
   jellyPose(e,draw+(e.direction*pi/2-draw)*t*t);
   if(e.timer<=1e-8){
    enter(e,'down',openings[Math.floor(gameRandom()*4)]/60);
    jumpSplash(e,.81,e.head.position);cue(a,'damage',null,.59);
    touch(e,1.17,e.head.position,false)
   }
  }else if(e.state==='down'){
   jellyPose(e,e.direction*pi/2+sin(e.age*11)*(e.timer<.68?.071:.017));
   if(e.timer<=1e-8)rise(e)
  }else if(e.state==='rise'){
   const t=clamp((e.age*60-45)/20);e.suck=1-t;
   jellyPose(e,e.direction*(1-t*t*(3-2*t))*pi/2);
   if(e.timer<=1e-8){e.contacts=0;e.suck=0;windUp(e)}
  }
 }
 function strikeJelly(e){
  const p=e.position,h=e.head.position;
  if(e.state==='down'&&inSwordReach(h.x,h.z,2.33)){
   if(e.hit>0)return;
   // The downed head has a fixed two-damage response to all three blades.
   e.hit=30/60;e.hp-=2;
   paint(e.actor,0xff7963);sound('crack');burst('chip',h.x,h.y,h.z,1.22);
   cue(e.actor,'damage',null,.25);
   if(e.hp<=0){
    if(++e.phase>2){
     e.hp=0;done=true;enter(e,'dead');shrineEvent('boss',e)
    }else{
     e.hp=[7,9,7][e.phase];rise(e)
    }
   }
  }else if(inSwordReach(p.x,p.z,2.03)&&p.y-hero.position.y<1.6){
   sound('block');burst('chip',p.x,p.y+.48,p.z,.57)
  }
 }

 function dustOff(e,amount){
  if(e.shield<=0)return;
  e.shield=Math.max(0,e.shield-amount);
  if(e.shield===0){
   trail(e,false);
   sound('crack');enter(e,'bare',0x294/60);cue(e.actor,'piyo')
  }
 }
 function releasePesto(e){
  e.suck=0;e.air=1.1;e.actor.scale.setScalar(e.scale);
  enter(e,'move',32/60);release(e.actor)
 }
 const pestoHooks={cancel:releasePesto,impact:kill};
 function inhale(e,dt){
  if(e.state!=='pull'){e.suck=0;enter(e,'pull');cue(e.actor,'piyo')}
  e.suck+=dt;e.dir=angle(e.position,hero.position);
  e.actor.rotation.y=e.dir;
  if(e.suck<.55){
   move(e,Math.min(dt*3,Math.max(0,distance(e.position)-1.5)),true);
   e.air=Math.max(.31,e.air-dt);
   e.position.y=base(e.position)+e.air
  }else gustShot.draw(e,dt,pestoHooks);
  e.shade.position.set(e.position.x,base(e.position)+.014,e.position.z)
 }
 function gustHit(s){
  for(const e of enemies){
   if(e.parts||e.state==='ceiling'||e.state==='warning'||!gustShot.touches(s,e))continue;
   if(s.body){
    if(e.kind!=='Chuchu')hit(e,8);
    return true
   }
   if(e.kind==='Chuchu'&&e.state!=='move')continue;
   if(e.kind==='Puffstool'){
    dustOff(e,s.power>=1?240:s.power>=.765?120:40);
    if(!e.shield)return true;
    enter(e,'settle',1);cue(e.actor,'damage',null,1)
   }
   e.dir=s.a;
   for(let i=0;i<5;i++)if(!move(e,.29*s.power,e.kind==='Pesto'))break;
   if(e.kind==='Chuchu')insideArena(e.position);
   return true
  }
  return false
 }
 function boomerang(p,seen){
  for(const e of enemies){
   const q=e.position;
   if(!e.hp||e.parts||e.kind==='Chuchu'||!e.actor.visible||gustShot.busy(e)||
      seen.has(e)||abs(q.y+.4-p.y)>.9||!boomerangContact(p,q))continue;
   seen.add(e);
   // Only the jar strips a Puffstool's coat. Keep its existing bare
   // countdown intact, including the eventual return of the shield.
   if(e.state!=='bare'){
    enter(e,'stun',3);cue(e.actor,'piyo')
   }
   burst('chip',q.x,q.y+.46,q.z,.31);sound('crack');
   return true
  }
  return false
 }
 function dash(contact){
  for(const e of enemies){
   if(!e.hp||e.parts||e.kind==='Chuchu'||gustShot.busy(e))continue;
   contact(e.actor,e.shade,()=>{
    const hp=e.hp;hit(e);return e.hp<hp
   })
  }
 }
 function sword(){
  for(const e of enemies){
   const p=e.position;
   if(e.hp<=0||gustShot.busy(e)||!e.actor.visible)continue;
   if(e.parts)strikeWorm(e);
   else if(e.kind==='Chuchu')strikeJelly(e);
   else if(e.air<1.38&&inSwordReach(p.x,p.z,1.82))hit(e,slashDamage())
  }
 }
 function updateOne(e,dt,sucking){
  const p=e.position,a=e.actor;
  fadeMarks(e);
  if(e.state==='dead'||gustShot.busy(e))return;
  e.timer-=dt;e.age+=dt;e.turn-=dt;
  if(e.hit>0&&(e.hit-=dt)<=1e-10){e.hit=0;paint(a)}
  if(e.parts)worm(e,dt);
  else if(e.kind==='Chuchu')jelly(e,sucking);
  else {
   if(abs(e.timer)<1e-10)e.timer=0;
   const suck=sucking&&gustShot.available()&&aimAt(p)&&clearGustLine(p);
   if(e.kind==='Pesto'&&suck){inhale(e,dt);return}
   if(e.state==='stun'&&!(suck&&e.kind==='Puffstool')){
    if(e.kind==='Sluggula'||e.kind==='Puffstool')e.air=Math.max(0,e.air-.30);
    if(e.hit>0)move(e,dt*1.98);
    if(e.timer<=0){
     if(e.kind==='Sluggula')startSlug(e);
     else if(e.kind==='Mulldozer'){enter(e,'recover',(24+8*roll(4))/60);cue(a,'walk')}
     else{enter(e,'move',.87);release(a)}
    }
   }else if(e.kind==='Sluggula')slug(e);
   else if(e.kind==='Pesto'){
    if(e.state==='pull')releasePesto(e);
    a.scale.setScalar(e.scale);pesto(e,dt)
   }else if(e.kind==='Puffstool'){
    e.air=Math.max(0,e.air-dt*1.7);
    if(suck&&e.shield){
     if(e.state!=='pull'){enter(e,'pull');cue(a,'piyo')}
     dustOff(e,3);e.dir=angle(p,hero.position)
    }else if(e.state==='pull')forage(e);
    else puff(e)
   }else if(e.kind==='Mulldozer')beetle(e);
   if(!e.hp)return;
   p.y=base(p)+e.air;a.rotation.y=e.dir;
   accent(e);
   if(a.visible&&e.state!=='thrown'&&e.state!=='stun'&&
      (e.kind!=='Pesto'||(e.state==='dive'||e.state==='bank')&&!suck)&&
      (e.kind!=='Puffstool'||e.shield>0&&!suck)){
    if(touch(e,.65)&&e.kind==='Pesto'&&e.state!=='stun'){
     enter(e,'recoil',48/60);cue(a,'avoid',null,e.timer)
    }
   }
  }
  // The head casts the contact shadow once the body lies on its side.
  const at=e.kind==='Chuchu'&&e.lean?e.head.position:p;
  e.shade.position.set(at.x,base(at)+.014,at.z)
 }
 function update(dt,sucking=false){
  if(room==='dBoss'&&!dungeon.intro&&!dungeon.boss&&enemies.length){
   shrineEvent('intro',enemies[0]);return
  }
  for(const e of enemies){
   if(e.parts){updateOne(e,dt,sucking);continue}
   // Keep ROM contact and motion counters at 60 Hz across display rates.
   e.ticks+=dt*60;
   while(e.ticks>=1-1e-8){e.ticks--;updateOne(e,1/60,sucking)}
  }
  if(room==='d8'&&!done&&!dungeon.cleared.d8&&enemies.every(e=>e.hp<=0)){
   done=true;shrineEvent('clear')
  }
 }
 // ChuchuBossStartParticle_Type0. gUnk_080CC234 at USA offset 0xcc234
 // gives the delays after each drop. Post-decrement adds one frame.
 function rain(p){
  const gaps=[60,30,30,30,30,15,15,15,4,4,4,4,4,4,10,10,10,15,15,15,30,30,45,10,90,30];
  let end=0;
  const drops=gaps.map(gap=>{
   const start=end;end+=gap+1;
   const x=p.x+(Math.floor(gameRandom()*64)/16)*(gameRandom()<.5?1:-1);
   const z=p.z+(Math.floor(gameRandom()*32)/16)*(gameRandom()<.5?1:-1);
   return {x,z,start}
  });
  const duration=(end+121)/60;
  return {duration,step(t){
   for(const drop of drops){
    const {x,z,start}=drop,f=t*duration*60-start;
    if(f<0||drop.done)continue;
    if(!drop.actor){
     const a=drop.actor=asset('ShrineSlug',active,x,z,.32);
     a.getObjectByName('eye_low__MI_body').visible=false;
     drop.shade=shadow(active,x,z,.21)
    }
    const a=drop.actor,y=base(a.position);
    if(f<56){
     a.position.y=y+Math.max(0,12-f*f/256);
     a.scale.set(.24,.45,.24)
    }else{
     if(!drop.landed){drop.landed=true;sound('chuSplash')}
     const k=clamp((f-56)/38),r=.56*(1-k);
     a.position.y=y;a.scale.set(r,.17*(1-k),r);
     drop.shade.visible=false;
     if(k===1){
      drop.done=true;active.remove(drop.shade,a);a.animation.skeleton.dispose()
     }
    }
   }
  }}
 }
 // src/object/chuchuBossCutscene.c. Leave the room through the same
 // transition as any other visit, then restore its ROM actors and flags.
 function* intro(){
  const entry=hero.position.clone();
  for(const action of fadeTo('woods',456,614)){
   if(room==='woods')hero.visible=feet.visible=false;
   yield action
  }
  hero.visible=feet.visible=false;
  const small=model('Jelly',active,456/16,648/16,1.1),p=small.position;
  small.rotation.y=pi;small.visible=false;p.y=base(p);aim=small;
  yield wait(60);small.visible=true;sound('chuPop');
  cue(small,'pop');yield wait(small.animation.clip.frames);yield wait(120);
  for(let i=0;i<3;i++){
   const z=p.z;
   sound('chuHop');cue(small,'leap',null,32/60);
   yield {duration:32/60,step(t){
    p.z=Math.max(560/16,z-2*t);
    p.y=base(p)+4*t*(1-t)
   }};
   cue(small,'land',null,8/60);yield wait(8)
  }
  yield wait(120);cue(small,'crouch',null,.41);
  const height=small.scale.y;
  yield {duration:.42,step(t){small.scale.y=height*(1-t*.982)}};
  small.visible=false;yield wait(60);yield wait(120);
  for(const s of small.children)if(s.isMesh)s.material.dispose();
  // Restore the shutter and surviving jars under the curtain. Only the
  // Chuchu and its shadow wait for the landing cue after Link looks up.
  yield* fadeTo('dBoss',entry.x*16,entry.z*16,()=>{
   revealing=true;
   try{spawnDungeon()}finally{revealing=false}
   hero.visible=feet.visible=true;hero.rotation.y=pi;
   const boss=enemies[0];
   boss.actor.visible=boss.shade.visible=false
  });
  const e=enemies[0],a=e.actor,q=e.position;
  // sub_08026358: turn east when the 120-frame timer hits 96,
  // south at 91, then face the arena at zero.
  yield wait(24);
  hero.rotation.y=pi/2;yield wait(5);
  hero.rotation.y=0;yield wait(91);
  hero.rotation.y=pi;aim=a;yield wait(31);
  yield rain(q);a.visible=e.shade.visible=true;
  sound('chuFall');cue(a,'leap',null,39/60);
  yield {duration:39/60,step(t){jellyPose(e,0,12*(1-t*t))}};
  jumpSplash(e,1.44);cue(a,'land',null,.55);
  yield wait(33);release(a);soundtrack.cue(soundtrack.boss);
  yield wait(60);aim=null
 }
 function* defeat(){
  const e=enemies.find(o=>o.kind==='Chuchu');
  if(!e)return;
  const a=e.actor,p=e.position,h=e.head.position;
  aim=e.head;sound('chuDeath');cue(a,'damage',null,2.1);
  yield {duration:250/60,step(t){
   const f=Math.floor(t*250);
   if(f<120){
    const count=Math.floor(f/8);
    if(e.pop===count)return;
    e.pop=count;
    paint(a,count%2?0xb94618:0xfee8c0);
    const k=sin(count*1.7)*.5+.5;
    burst('enemy',p.x+(h.x-p.x)*k,p.y+.25*sin(count*4),p.z+.49*cos(count*2),.55+k*.57);
    if(count%3===0)sound('crack')
   }else if(a.visible&&!e.end){
    e.end=true;flash=.59;explode(a,2.13);e.shade.visible=false;
    burst('enemy',h.x,h.y,h.z,1.72);sound('chuDeath')
   }
  }};
  a.visible=false;aim=null;shrineTune()
 }
 return {enemies,spawn,clear,update,sword,dash,boomerang,uncover,gustHit,hurt:hitHero,intro,defeat,model,
  get captive(){return enemies.includes(gust.captive)?gust.captive:null}}
})();
