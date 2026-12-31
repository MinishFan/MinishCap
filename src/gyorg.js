'use strict';
// GyorgBossObject and the two independent GyorgMale entities. All combat,
// drift and eye timers use room-relative pixels and 60 Hz simulation ticks.
const gyorg=(()=>{
 const R=gyorgROM,area='h113_0',landing='h112_0',here=(id=room)=>id===area;
 const state=()=>palace.state(),X=()=>hero.position.x*16,Y=()=>hero.position.z*16;
 const range=(x,y)=>hypot(X()-x,Y()-y),pick=a=>a[Math.floor(gameRandom()*a.length)];
 const spin=pi/128,life=[8,12,24,12,24,12,12],clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 const frames=(n,step)=>({duration:n/60,step:t=>step(t*n,t)});
 const airborne=()=>!!palaceMotion.airborne?.(),high=()=>(palaceMotion.height?.()||0)>.55;
 const well=()=>palaceROM.entities[landing].find(e=>e.subtype===130);
 const pickup=type=>palaceROM.entities[landing].find(e=>e.subtype===type);
 let b,s,top,codes,frac=0;
 function reset(){
  if(b)for(const m of b.materials)m.dispose();
  b=s=top=codes=null;frac=0
 }
 const female=(x,z)=>R.maps[s.orientation].rows[Math.floor(z*2)-50]?.[Math.floor(x*2)-48]==='1';
 const maleAt=(x,z)=>s.male&&s.male.rideable&&hypot(x*16-s.male.x,z*16-s.male.y)<=32;
 function landed(x,z){return !!s&&(female(x,z)||!!maleAt(x,z))}
 function ground(x,z){if(here()&&s)return maleAt(x,z)?.42:0}
 function panel(x,z){return here()&&!!s&&s.phase>=0&&!(s.phase&1)&&top[Math.floor(z)*W+Math.floor(x)]===789}
 function open(x,z){
  if(here())return true;
  if(room===landing&&state().boss&&!state().wind&&abs(x*16-472)<10&&abs(z*16-216)<19)return true
 }
 function nav(x,z){if(here())return landed(x,z)}
 // The two parents are moving floors. Only the active brood at deck
 // height can block a roll. The airborne shots retain their own rules.
 function rollBlocked(touches){
  return here()&&!!s&&s.phase>=0&&s.brood.some(a=>!a.dead&&!a.wait&&
   touches({x:a.x/16,y:.35,z:a.y/16},12/16))
 }
 function contact(){if(here())return false}
 function mapping(orientation){
  const m=R.maps[s.orientation=orientation];
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
   const k=(25+y)*W+x+24;
   top[k]=m.types[y][x];codes[k]=m.collision[y][x]
  }
 }
 function prepare(id,upperCodes,upperTypes){
  reset();b={materials:[],minions:new Map(),age:0};
  const p=state();
  if(p.wind||palace.flag(palaceROM.flags.LV5_BOSSDIE))p.boss=true;
  if(id!==area||p.boss)return;
  top=upperTypes;codes=upperCodes;
  s=p.gyorg??={phase:-1,clock:0,hp:8,orientation:0,mask:0};
  s.brood??=[];s.shots??=[];s.timer??=0;s.hits??=0;s.cycles??=0;s.flash??=0;s.age??=0;
  mapping(s.orientation??0);
  if(s.phase>0&&s.phase&1&&!s.male)s.male=incoming(s.phase)
 }
 // LA EnemyTail forms the mantle, cheek plates and linked tail. The
 // contrasting shells share the same texture detail, using the red and
 // blue finishes of the two actors. Eyes and fangs keep their own albedo.
 function finish(obj,body,shade,eye=false,mark=''){
  for(const mesh of obj.children){
   const mat=mesh.material=mesh.material.clone();b.materials.push(mat);
   mat.roughness=eye?.21:.44;
   if(eye){
    // Keep the LA Minigler pupil and shade the iris and lower eyelid
    // around its centre in the original eye atlas.
    mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 iris=(vMapUv-vec2(.123,.131))*15.;
      float rim=smoothstep(.58,.82,length(iris));
      vec3 sclera=mix(vec3(1.,.75,.18),vec3(.59,.032,.013),rim);
      float dark=smoothstep(.03,.17,diffuseColor.r);
      float glint=1.-smoothstep(.064,.112,length(iris+vec2(.15,.16)));
      diffuseColor.rgb=diffuse.r>.6?mix(vec3(.006,.002,.013),sclera,dark)+glint:diffuse;
     `)
    };
    mat.customProgramCacheKey=()=> 'gyorg-iris'
   }else{
    mat.color.setHex(shade);
    mat.onBeforeCompile=shader=>{
     const paint=mark==='mantle'?
      'vec2 q=vec2(abs(gyorgUV.x)/120.,gyorgUV.y/80.);'+
      'float rim=smoothstep(.38,.96,q.x);'+
      'float ridge=q.y+.46*q.x; float streak=abs(ridge-.24);'+
      'float scallop=smoothstep(.33,.38,ridge+.084*cos(37.*q.x));'+
      'diffuseColor.rgb*=mix(vec3(1.09,.94,.79),vec3(.38,.18,.51),max(rim,scallop));'+
      'diffuseColor.rgb+=vec3(.87,.21,.062)*rim*(1.-smoothstep(.021,.067,streak));'+
      'diffuseColor.rgb+=vec3(.66,.13,.057)*rim*(1.-smoothstep(.009,.046,abs(ridge-.128)));'
      :mark==='gills'?
      'vec2 q=gyorgUV; float g=abs(q.y+.25+.29*abs(q.x));'+
      'float lines=1.-smoothstep(.014,.049,abs(g-.078));'+
      'float outer=smoothstep(.82,.96,length(q));'+
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.29,.12),outer);'+
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.018,.021),lines*smoothstep(.28,.6,abs(q.x)));'
      :mark==='spiral'?
      'vec2 q=gyorgUV; float r=length(q); float angle=atan(q.y,q.x);'+
      'float spiral=abs(fract(r*1.89-angle/6.283)-.5);'+
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.37,.011,.018),(1.-smoothstep(.086,.18,spiral))*(1.-smoothstep(.68,.87,r)));'
      :mark==='bead'?
      'float r=length(gyorgUV);'+
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.032,.72,1.),1.-smoothstep(.44,.62,r));'+
      'diffuseColor.rgb+=vec3(1.05,1.,.91)*(1.-smoothstep(.15,.36,r));'
      :mark==='deck'?
      'float r=length(gyorgUV);'+
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.04,.31,.73),smoothstep(.72,.91,r));'+
      'diffuseColor.rgb+=vec3(.32,.44,.47)*(1.-smoothstep(.02,.06,abs(r-.67)));'
      :mark==='brood'?
      'vec2 q=vec2(abs(gyorgUV.x),gyorgUV.y); float r=distance(q,vec2(31.,-33.));'+
      'diffuseColor.rgb*=1.-.73*smoothstep(48.,86.,q.x);'+
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.79,.18),1.-smoothstep(14.,17.,r));'+
      'diffuseColor.rgb*=smoothstep(6.,9.,r);':'';
     if(mark){
      shader.vertexShader='varying vec2 gyorgUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n gyorgUV=position.xz;');
      shader.fragmentShader='varying vec2 gyorgUV;\n'+shader.fragmentShader
     }
     if(mark==='mantle'){
      // Flex the thin outside tips. The raised deck, plates, collision
      // mask and eye anchors stay fixed under Link and his copies.
      shader.uniforms.wingStroke=body.stroke;
      shader.vertexShader='uniform float wingStroke;\n'+shader.vertexShader.replace('gyorgUV=position.xz;',
       'gyorgUV=position.xz; float tip=smoothstep(69.,120.,abs(position.x));'+
       'transformed.y+=tip*(5.+7.8*sin(wingStroke-tip*1.28+position.z*.019));'+
       'transformed.z+=tip*tip*9.;')
     }else if(mark==='horn'||mark==='fin'){
      const axis=mark==='horn'?'x':'z';
      shader.vertexShader=shader.vertexShader.replace('gyorgUV=position.xz;',
       'gyorgUV=position.xz; transformed.'+axis+'+=1.75*pow(max(0.,position.y*.5),2.6)-.27*position.y;')
     }
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n diffuseColor.rgb = diffuse * clamp(texture2D(map, vMapUv).r * 1.65 + 0.21, 0.2, 1.18);'+paint)
    };
    mat.customProgramCacheKey=()=> 'gyorg-albedo'+mark;
    body.skins.push(mat)
   }
  }
  return obj
 }
 function body(blue){
  const root=group(active),shell=group(root),skins=[],tail=[],eyes=[],plates=[];
  const o={root,shell,skins,tail,eyes,plates,fins:[],stroke:{value:0}};
  const paint=blue?[0x102e71,0x236ec7,0x79dfee,0xd1f4ee]:[0xa42226,0xe56451,0xffac78,0xffdc98];
  function part(id,parent,x,y,z,w,h,d,c,eye,mark){
   const g=shrineModel(id,parent,x,z,w,h,d,y);
   return finish(g,o,c,eye,mark)
  }
  function horn(side,x,y,z,w,h){
   const tip=part('GyorgFang',shell,x*side,y,z,w,h,w,0xffe2a2,false,'horn');
   tip.scale.x*=-side;tip.rotation.x=-1.24
  }
  if(!blue){
   part('GyorgMantle',shell,0,-.91,-.16,15,.71,9.94,paint[0],false,'mantle');
   part('GyorgJoint',shell,0,-.7,-.48,6.6,.6,9.25,paint[1]);
   part('GyorgJoint',shell,0,-.38,-.24,5.44,.38,8.14,paint[3],false,'gills');
   part('GyorgJoint',shell,0,-.47,-3.04,5.66,.47,3.54,paint[1]);
   for(const side of [-1,1]){
    const cheek=part('GyorgJoint',shell,3.86*side,-.58,-.56,2.56,.54,2.68,paint[1],false,'spiral');
    cheek.scale.x*=side;
    cheek.rotation.z=side*-.04;
    for(let i=0;i<3;i++){
     const thorn=part('GyorgFang',shell,(4.03+i*.85)*side,-.55,2.04-.47*i,.95,1.8-.17*i,.96,0x78152b);
     thorn.rotation.x=1.18;thorn.rotation.y=side*.18
    }
    horn(side,2.18,-.46,-3.62,.92,1.68);
    const point=part('GyorgFang',shell,2.56*side,-.63,2.5,1.06,2.67,.88,paint[1]);
    point.rotation.x=1.6;point.rotation.y=.21*side
   }
   for(let i=0;i<4;i++){
    const plate=group(root);
    shrineModel('ObjSquareBlock',plate,0,0,.96,.14,.96,-.042,0,0x5ef7e4,0x167073);
    const gem=shrineModel('ObjBlueQuartz',plate,0,0,.56,.14,.56,.096,.72);
    for(const mesh of gem.children){
     mesh.material=mesh.material.clone();b.materials.push(mesh.material)
    }
    plates.push({plate,gem})
   }
  }else{
   part('GyorgJoint',shell,0,-.86,0,4.42,1.12,4.48,paint[0]);
   part('GyorgJoint',shell,0,-.44,-.05,4.18,.79,4.18,paint[1]);
   part('GyorgJoint',shell,0,-.29,-.04,3.92,.71,3.91,paint[2],false,'deck');
   for(const side of [-1,1]){
    const fin=part('GyorgFang',shell,side*1.6,-.36,-.09,1.02,2.56,1.74,paint[0],false,'fin');
    // The local fang rises along +Y. Rotate out from the body on both
    // sides so the flippers are visible beyond the blue riding surface.
    fin.scale.x*=side;fin.rotation.z=-side*1.41;fin.rotation.x=.52;
    o.fins.push({side,fin});
    horn(side,1.21,-.37,-1.22,.65,1.46)
   }
  }
  for(let i=0;i<(blue?4:8);i++){
   const eye=part('GyorgEye',root,0,0,0,.9,.52,.86,0,true);
   eye.rotation.x=.25;eyes.push(eye)
  }
  for(let i=0;i<4;i++){
   const tailEnd=i===3,w=blue?1.04:1.26;
   const joint=part(tailEnd?'GyorgFang':'GyorgJoint',root,0,0,0,w,tailEnd?blue?1.31:1.75:w*.82,
    tailEnd?.84:blue?1.17:1.76,tailEnd?paint[2]:blue?paint[0]:paint[i%2],false,blue&&!tailEnd?'bead':'');
   if(blue&&tailEnd){
    for(const side of [-1,1]){
     const prong=part('GyorgFang',joint,.17*side,.26,0,1.49,2.52,1.31,paint[1]);
     prong.scale.x*=side;prong.rotation.z=-side*.39;
     part('GyorgJoint',joint,.56*side,1.12,-.72,.47,.47,.53,paint[0])
    }
   }
   tail.push(joint)
  }
  return o
 }
 function position(o,x,y,l=0){o.position.set(x/16,l,y/16)}
 function syncEyes(o,n,x,y,mask,blue){
  const coords=blue?R.maleEyes:R.eyes;
  for(let i=0;i<o.eyes.length;i++){
   const eye=o.eyes[i],lit=(mask>>i)&1,hit=!!(s.flash>0&&lit);
   const [u,v]=coords[n*o.eyes.length+i];
   position(eye,blue?u:u-x,blue?v:v-y,blue?-.04:-.17);
   const pulse=lit?1+.077*sin(s.age*.17+(mask===255?i*1.91:0)):1;
   const recoil=!blue&&s.recoil&&(s.recoil.mask&1<<i);
   eye.scale.z=.86/cache.GyorgEye.size.z*(recoil?.14:lit?pulse:.33);
   eye.scale.y=.58/cache.GyorgEye.size.y*(recoil?.42:lit?pulse:blue?.36:.44);
   if(blue)eye.position.y=.12;
   eye.rotation.x=lit?.25+.13*sin(s.age*.052):.06;
   eye.rotation.z=lit?.19*sin(s.age*.044+i*.49):0;
   const mat=eye.children[0].material;
   mat.color.setHex(lit&&!recoil?0xfff6d5:blue?0x123763:0x661123);
   mat.emissive.setHex(hit?0xff6e14:recoil?0xf78e21:lit?0x130700:blue?0x071832:0x260507)
  }
 }
 // gyorgTail.c, sub_080AC760 and sub_080AC7C4. The blue tail hinges
 // at the stern. Only the two distal links and the tip swing across
 // the riding surface. Keep their damage independent of rendering.
 function tailPose(x,y,d,blue,visit){
  const m=s.male,whip=blue&&m.whip,base=d+128,limit=R.tailRange[+blue];
  const turn=whip?(m.turn||1)*(Math.max(0,86-whip)*3-limit):limit*sin(s.age*.012);
  const middle=turn-clamp(turn,-8,8);
  const angles=blue?[0,middle,turn,turn]:[0,middle-clamp(middle,-8,8),middle,turn];
  const lengths=blue?[32,16,15,16]:[0,20,18,17];
  for(let i=0;i<4;i++){
   const a=(base+angles[i])*spin,r=lengths[i];
   x+=sin(a)*r;y-=cos(a)*r;
   visit(i,x,y,a)
  }
 }
 function tailContact(m){
  if(!m.rideable||m.whip<=0||m.whip>86||high()||hurt)return;
  let touch=false;
  tailPose(m.x,m.y,m.d,true,(i,x,y)=>{
   if(i&&range(x,y)<12)touch=true
  });
  if(touch)palace.hurt()
 }
 function traceTail(o,x,y,d,blue){
  const whip=blue&&s.male.whip;
  tailPose(x,y,d,blue,(i,u,v,a)=>{
   const joint=o.tail[i];
   joint.visible=!blue||s.phase!==1||s.male.mode!=='sink'||s.male.ticks<30*(3-Math.min(i,2));
   // The fang extends forward from its base, unlike a centred joint.
   if(i===3){u-=sin(a)*14;v+=cos(a)*14}
   const lift=whip?clamp((146-whip)/30,0,1)*clamp(whip/15,0,1):0;
   const h=blue?-.26+.88*lift:i===3?-.34:-.84;
   position(joint,u-o.root.position.x*16,v-o.root.position.z*16,h);
   joint.rotation.set(i===3?-1.35:0,-a,0,'YXZ');
   if(whip>86)joint.position.y+=.09*sin(s.age*.6-i*.54)
  })
 }
 function fins(o,t,windup){
  for(const {side,fin} of o.fins){
   fin.rotation.z=-side*(1.59+.25*sin(t*.097)-.34*windup);
   fin.rotation.x=.47+.23*cos(t*.097)
  }
 }
 function draw(){
  if(!s||!b.red)return;
  const n=s.orientation,red=b.red,m=s.male,blue=b.blue;
  position(red.root,512,528);red.shell.rotation.y=-n*pi/2;
  red.stroke.value=time*3.7;
  if(b.second?.root.visible)fins(b.second,time*60,0);
  for(const mat of red.skins)mat.emissive.setHex(s.flash&&!(s.phase&1)?0xf63404:0);
  syncEyes(red,n,512,528,(s.phase&1)?0:s.mask,false);
  const rows=R.maps[n].types;
  let i=0;
  for(let j=0;j<16;j++)for(let k=0;k<16;k++)if(rows[j][k]===789){
   const {plate,gem}=red.plates[i++],index=(j+25)*W+k+24;
   position(plate,(k-8)*16+8,(j-8)*16+8,-.075);
   const lit=sanctuary.clone||sanctuary.state().lit?.includes(index);
   for(const mesh of gem.children){
    mesh.material.color.setHex(lit?0xbaffbe:0xff7c62);
    mesh.material.emissive.setHex(lit?0x76eba5:0xb91d10)
   }
   gem.position.y=lit?.32+.08*sin(time*6):.11;gem.rotation.y=time*2
  }
  traceTail(red,...R.tails[n],n*64,false);
  blue.root.visible=!!m;
  if(m){
   const shaking=m.mode==='sink'&&m.ticks<120;
   position(blue.root,m.x+(shaking?sin(m.ticks*pi/2):0),m.y,m.below?-2:0);
   blue.shell.rotation.y=-m.d*spin;
   syncEyes(blue,m.eye?m.heading:Math.floor(m.d/32)&7,m.x,m.y,m.eye||0,true);
   traceTail(blue,m.x,m.y,m.d,true);
   const warn=m.whip>86,hit=s.flash&&s.phase&1;
   fins(blue,s.phase<0?time*60:s.age,warn?1:0);
   for(const mat of blue.skins)mat.emissive.setHex(hit?0x982e0a:warn?0x4c1d0c:0);
   // The final orange crest travels from the base to the fang in
   // the 60-tick warning. Never shift the actual whipping arc.
   if(warn&&!hit)for(const [i,joint] of blue.tail.entries()){
    const glow=.5+.5*cos((146-m.whip)*pi/9-i*1.11);
    joint.children[0].material.emissive.setHex(0xff981f).multiplyScalar(.26+.74*glow)
   }
   blue.root.scale.setScalar(m.shrink??1)
  }
 }

 function refresh(){
  if(!sequence)palace.save()
 }
 function incoming(phase){
  const [x,y]=phase===5?[512,464]:R.points[(s.orientation&1)*4+s.orientation];
  return {x,y,d:((s.orientation+2)%4)*64,rideable:true,mode:'pass',ticks:0,eye:0,whip:0}
 }
 function transition(phase){
  sanctuary.dispel();roadItems.cancel();sanctuary.state().lit=[];
  Object.assign(s,{phase,hp:life[phase],clock:0,timer:0,hits:0,mask:0,cycles:0,flash:0,
   waveTime:60,recoil:null});
  s.male=null;
  if(phase&1){
   s.male=incoming(phase);
   sound('block')
  }
  refresh()
 }
 function populate(){
  if(room===landing){
   const p=state();
   if(p.wind){p.boss=true;prizes()}
   else if(!p.boss){
    const e=well();
    b.tornado=skyArt.funnel(e.x/16,e.y/16,groundHeight(e.x/16,e.y/16),1.68);
    b.tornado.userData.rom=e.addr
   }
   return
  }
  if(!s)return;
  palace.milestone(165);
  b.red=body(false);b.blue=body(true);
  if(s.phase<0){
   b.second=body(true);position(b.second.root,608,784);b.second.shell.rotation.y=-pi/4;
   s.male={x:512,y:816,d:0,rideable:true,whip:0};
   roadStart=[512,528];state().bossMusic=null
  }else{
   state().bossMusic='boss';roadStart=checkpoint();
   if(!landed(hero.position.x,hero.position.z))placeAt(hero,...roadStart)
  }
  draw()
 }
 function checkpoint(){
  const m=s.male;
  return m?.rideable&&s.hp&&s.phase!==5&&m.mode!=='pass'?[m.x,m.y]:[512,528]
 }
 function fall(){
  if(sequence||!s)return;
  begin((function*(){
   const p=hero.position,start=p.y,size=hero.scale.x;
   stopRoll();dest=null;sanctuary.dispel();roadItems.cancel();cancelGust();
   cue(hero,'fall_batabata');sound('portalFall');
   yield frames(25,(_,t)=>{hero.scale.setScalar(size*(1-.82*t));p.y=start-3*t*t});
   hero.scale.setScalar(size);release(hero);payFallDamage();
   const safe=checkpoint();roadStart=safe;
   if(hp<=0){
    enemyLife.revive();hp=maxHearts();hurt=1;
    yield* sky.go(area,...safe,2);return
   }
   placeAt(hero,...safe);cue(hero,'land');
   yield wait(12);release(hero);palace.save()
  })())
 }
 function* intro(){
  // gUnk_0813AD88[4] lands Link at y=0x300 in the US version.
  const a=s.male;
  hero.rotation.y=0;cue(hero,'fall_batabata');
  yield frames(20,(k,t)=>{
   a.y=816-48*t;hero.position.y=.46+3*(1-t*t);
   position(b.second.root,608+k*1.77,784-k*1.77);draw()
  });
  cue(hero,'land');
  yield frames(186,(k,t)=>{
   a.y=768-464*t;
   position(b.second.root,643.4+k*1.77,748.6-k*1.77);
   if(a.y>=528){position(hero,512,a.y,.46)}
   else{
    a.below=true;position(hero,512,528,.04+.42*Math.max(0,(a.y-510)/18))
   }
   draw()
  });
  a.d=128;b.second.root.visible=false;release(hero);
  state().bossMusic='boss';soundtrack.cue(soundtrack.track(room));
  yield frames(364,k=>{
   const tail=Math.max(0,k-224);a.y=304+k-.076*tail;a.x=512-.383*tail;a.d=tail?144:128;
   draw()
  });
  yield wait(30);
  transition(0);draw();palace.save()
 }
 function chooseEyes(){
  s.mask=pick(R.patterns);s.cycles=0;s.hits=0;s.timer=0;refresh()
 }
 function damageEyes(bits){
  s.hits|=bits;
  if(!s.hits)return;
  if(!s.timer&&s.mask!==255)s.timer=4;
  if((s.hits.toString(2).match(/1/g)||[]).length<3)return;
  s.hits=s.timer=0;
  if(s.mask!==255)s.clock=1080;
  s.mask=255;
  if(++s.cycles<=12)s.hp--;
  s.flash=7;sound('block');
  if(!s.hp){s.mask=0;flash=.19}
  refresh()
 }
 function strike(x,z,radius,kind){
  if(!here()||sequence||!s||s.phase<0||high())return;
  const u=x*16,v=z*16,dx=sin(hero.rotation.y),dy=cos(hero.rotation.y);
  const sword=kind==='sword',spinHit=kind==='spin';
  const sources=[[u,v]];
  if(sword||spinHit)for(const c of sanctuary.clones)sources.push([u+16*c.dx,v+16*c.dz]);
  const inRange=(x,y)=>sources.some(([a,c])=>hypot(x-a,y-c)<=radius*16&&(!sword||(x-a)*dx+(y-c)*dy>=-8));
  for(const a of s.brood)if(!a.wait&&inRange(a.x,a.y)){
   a.dead=true;burst('enemy',a.x/16,.2,a.y/16,.45);sound('octoDead')
  }
  for(const a of s.shots)if(!a.charge&&inRange(a.x,a.y))a.dead=true;
  if(!s.hp||s.flash||!sword&&!spinHit)return;
  if(s.phase&1){
   const m=s.male;
   if(!m?.eye||!m.rideable)return;
   const index=Math.log2(m.eye),[a,c]=R.maleEyes[m.heading*4+index];
   if(inRange(m.x+a,m.y+c)){
    s.hp=Math.max(0,s.hp-(spinHit?8:4));s.flash=12;sound('block');
    if(!s.hp){m.eye=m.whip=m.ticks=0;m.mode='return';flash=.23;sanctuary.dispel()}
    refresh()
   }
   return
  }
  if(!s.mask)return;
  let bits=0;
  for(let i=0;i<8;i++){
   if(!(s.mask&1<<i))continue;
   const [a,c]=R.eyes[s.orientation*8+i];
   // Target one exposed eye with each blade before the shell opens.
   if(s.mask===255?inRange(a,c):sources.some(([x,y])=>hypot(a-x-dx*16,c-y-dy*16)<10))bits|=1<<i
  }
  if(bits)damageEyes(bits)
 }
 function wave(blue,n){
  const [x,y]=R.origin[n],rows=pick(R.waves);
  for(const [a,c,v] of rows){
   const r=Math.floor(gameRandom()*11),[count,turn]=R.spread[r];
   s.brood.push({x,y,a,c,v:v/256,n,wait:blue?1:0,leaving:!blue,count,turn,d:(n*8+r-5)*8})
  }
 }
 function updateBrood(){
  for(const a of s.brood){
   if(a.dead)continue;
   if(gust.active&&!a.wait){
    const yaw=hero.rotation.y,u=a.x-X(),v=a.y-Y(),r=hypot(u,v);
    if(r<88&&(r<10||u*sin(yaw)+v*cos(yaw)>.76*r)){
     if(r<=11){
      a.dead=true;burst('enemy',a.x/16,.33,a.y/16,.4);sound('octoDead')
     }else{
      a.x-=u*2.7/r;a.y-=v*2.7/r
     }
     continue
    }
   }
   if(a.leaving){
    a.x+=sin(a.d*spin)*2;a.y-=cos(a.d*spin)*2;
    if(a.count&&!(--a.count&15))a.d+=a.turn*8;
    if(abs(a.x-X())>144||abs(a.y-Y())>104){a.leaving=false;a.wait=90}
   }else if(a.wait){
    if(!--a.wait){
     a.x=X()+([a.a,120+a.c,a.a,-120-a.c][a.n]);
     a.y=Y()+([-80-a.c,a.a,80+a.c,a.a][a.n]);
     a.d=(a.n+2)*64
    }
   }else{
    a.x+=sin(a.d*spin)*a.v;a.y-=cos(a.d*spin)*a.v;
    if(abs(a.x-X())>180||abs(a.y-Y())>154)a.dead=true
   }
   if(!a.wait&&range(a.x,a.y)<12&&!high()){palace.hurt();a.dead=true}
  }
  for(const a of s.shots){
   if(a.dead)continue;
   if(a.charge){
    const m=s.male;
    if(!m){a.dead=true;continue}
    a.x=m.x+sin(m.d*spin)*40;a.y=m.y-cos(m.d*spin)*40;
    if(!--a.charge){
     a.d=8*Math.round(Math.atan2(X()-a.x,a.y-Y())/(8*spin));a.life=256;sound('spit')
    }
   }else{
    a.x+=sin(a.d*spin)*R.shot.speed/256;a.y-=cos(a.d*spin)*R.shot.speed/256;
    const dx=a.x-X(),dy=a.y-Y(),yaw=hero.rotation.y;
    const along=clamp(dx*sin(yaw)+dy*cos(yaw),6,20);
    if((roadItems.charging||slash>0)&&hypot(dx-along*sin(yaw),dy-along*cos(yaw))<=9){
     a.dead=true;burst('enemy',a.x/16,.35,a.y/16,.38);sound('block')
    }else if(abs(dx)<5+R.shot.hitbox[0]&&abs(dy)<5+R.shot.hitbox[1]&&!high()){
     palace.hurt();a.dead=true
    }
    if(!--a.life||abs(dx)>150||abs(dy)>124)a.dead=true
   }
  }
  s.shots=s.shots.filter(a=>!a.dead);s.brood=s.brood.filter(a=>!a.dead);
  const live=new Set([...s.brood,...s.shots]);
  for(const [a,o] of b.minions)if(!live.has(a)){o.removeFromParent();b.minions.delete(a)}
  for(const a of live){
   let o=b.minions.get(a);
   if(!o){
    const shot=s.shots.includes(a);
    o=group(active);b.minions.set(a,o);
    if(shot){
     shrineModel('GyorgJoint',o,0,0,.79,.78,.79,0,0,0xffc054,0xf43806);
     shrineModel('GyorgJoint',o,0,.13,.55,.55,.55,.28,0,0xfff796,0xffcc48);
     for(let i=0;i<3;i++)shrineModel('GyorgEye',o,0,.48+.29*i,.45-i*.087,.38-i*.08,.69,.2,0,0xff7c19,0xe22b08)
    }
    else{
     const hull=shrineModel('GyorgMantle',o,0,0,1.76,.46,1.14);
     if(!b.broodSkin){
      finish(hull,{skins:[]},0x83dc4f,false,'brood');
      b.broodSkin=hull.children[0].material
     }else hull.children[0].material=b.broodSkin;
     shrineModel('GyorgFang',o,0,.59,.22,.93,.29,.12,0,0xffde9d).rotation.x=1.36
    }
   }
   o.visible=!a.wait;
   if(o.visible){
    position(o,a.x,a.y,.35);o.rotation.y=-a.d*spin;
    if('charge' in a){
     o.scale.setScalar(1.12-.013*a.charge+.07*sin(s.age*.33));
     for(let i=2;i<5;i++){
      const trail=o.children[i];trail.visible=!a.charge;
      trail.position.x=sin(s.age*.4-i*1.6)*.084
     }
    }else o.rotation.z=.19*sin(s.age*.2)
   }
  }
 }
 function steer(m,x,y,v){
  const d=hypot(x-m.x,y-m.y);
  if(d<=v){m.x=x;m.y=y;return true}
  m.x+=(x-m.x)*v/d;m.y+=(y-m.y)*v/d;return false
 }
 function moveMale(m){
  const x=m.x,y=m.y,aboard=m.rideable&&!airborne()&&range(x,y)<=32;
  function expose(){
   m.eye=1<<Math.floor(gameRandom()*4);
   m.heading=(m.d>>5)&7;sound(3)
  }
  ++m.ticks;
  if(m.mode==='pass'){
   if(s.phase===5){
    m.x=512+142*sin(m.ticks/72);m.y=480+55*sin(m.ticks/36);
    m.d=(Math.atan2(m.x-x,y-m.y)/spin+256)%256;
    if(m.ticks%240===0)expose();
    if(m.ticks%240===45)m.eye=0
   }else{
    if(!m.goal)m.goal=[512,528];
    m.d=(Math.atan2(m.goal[0]-x,y-m.goal[1])/spin+256)%256;
    if(steer(m,...m.goal,1.5)){
     const n=(Math.round(m.d/64)&3)*3;
     const i=pick(R.next.slice(n,n+3))/2;
     m.goal=m.goal[0]===512&&m.goal[1]===528?R.points[(s.orientation&1)*4+i]:[512,528]
    }
    if(aboard){
     m.ticks=0;m.mode='away';m.goal=[m.x<504?168:840,840];sanctuary.dispel();
     m.d=(Math.round(m.d/32)*32)&255;refresh()
    }
   }
  }else if(m.mode==='away'){
   if(steer(m,...m.goal,Math.min(3,.5+m.ticks/32))){
    m.ticks=0;m.mode='ride';mapping(s.phase===1?m.x<512?1:3:0);
    refresh()
   }
  }else if(m.mode==='ride'){
   const t=m.ticks,eyeStart=s.phase===1?120:180;
   if(t>=eyeStart){
    if((t-eyeStart)%240===0)expose();
    if((t-eyeStart)%240===45)m.eye=0
   }
   if(m.whip>0)--m.whip;
   if(t>=60&&(t-60)%(s.phase===1?180:360)===0){
    m.whip=146;m.turn=m.turn?-m.turn:1
   }
   if(m.whip===86)sound('spit');
   tailContact(m);
   if(s.phase===3&&t>=180&&(t-180)%360===0)wave(true,Math.floor(gameRandom()*4))
  }else if(m.mode==='return'){
   const target=s.phase===1?[s.orientation===1?448:576,592]:s.phase===3?[x>512?400:624,416]:[512,528];
   m.goal=m.ticks===1?target:m.goal;
   if(steer(m,...m.goal,2)){
    m.mode='sink';m.ticks=0;m.whip=0
   }
  }else if(m.mode==='sink'){
   // The first blue Gyorg shudders for 120 ticks before it dives.
   // Keep its back solid while Link jumps to the red Gyorg.
   if(s.phase===1&&m.ticks<=90&&!(m.ticks%30)){
    // sub_08047BF0 removes the three beads from tip to root.
    const p=b.blue.tail[3-m.ticks/30].position;
    burst('enemy',m.x/16+p.x,.45,m.y/16+p.z,.78);sound('block')
   }
   if(m.ticks>=120&&m.ticks<182&&(m.ticks-120)%16===0)burst('enemy',m.x/16,.15,m.y/16,.69);
   if(m.ticks>=120){
    m.rideable=false;m.below=true;
    m.shrink=Math.max(.01,1-(m.ticks-120)/60)
   }
   if((!aboard||!m.rideable)&&!airborne()&&female(hero.position.x,hero.position.z)){transition(s.phase+1);return}
  }
  if(aboard){
   hero.position.x+=(m.x-x)/16;hero.position.z+=(m.y-y)/16;
   hero.position.y=.46
  }
  if(m.mode==='ride'&&range(m.x,m.y)>128&&s.hp){m.mode='pass';m.goal=[512,528];m.ticks=0;m.eye=0}
  roadStart=checkpoint()
 }
 function artillery(){
  if(!s.male){
   const [x,y]=R.orbit[s.orientation];
   s.male={x,y,d:((s.orientation+2)&3)*64,rideable:false,ticks:0,whip:0,fire:s.phase===2?1:30}
  }
  const m=s.male,t=++m.ticks;
  if(s.phase===2){
   const w=(t+63)%254,lateral=w<127?1:-1;
   const v=lateral*R.strafe[((127-(w%127))>>3)&15]/256;
   m.x+=v*cos(s.orientation*pi/2);m.y+=v*sin(s.orientation*pi/2)
  }else{
   m.x=512+144*cos(t/89);m.y=528+112*sin(t/89);
   m.d=(Math.atan2(X()-m.x,m.y-Y())/spin+256)%256
  }
  if(!--m.fire){
   s.shots.push({x:m.x,y:m.y,charge:60,d:m.d});
   m.fire=120+(s.phase===2?(Math.floor(gameRandom()*64)&56):0)
  }
 }
 function frame(){
  ++s.age;++s.clock;
  if(s.flash>0)--s.flash;
  // GyorgFemale tracks the children separately from the eye timer.
  // Breaking the shell sets the latter to 1080 and must not skip a wave.
  if((s.phase===5||s.phase===6)&&s.hp){
   s.waveTime??=1+(60-s.clock%360+360)%360;
   if(!--s.waveTime){s.waveTime=360;wave(false,s.orientation)}
  }
  if(s.phase&1){
   moveMale(s.male);
   if((s.phase&1)&&s.clock<36&&s.clock%16===3)burst('enemy',32+.03*(s.clock-16),.15,33,.88)
  }else if(s.hp){
   if(s.phase===2||s.phase===4)artillery();
   if(s.clock===120)chooseEyes();
   if(s.clock===1320){s.mask=0;s.hits=0;s.timer=0}
   if(s.clock>=1440)s.clock=0;
   if(s.timer&&!--s.timer){
    // GyorgFemale_ProcessEyeHit reflects a partial strike for ten ticks.
    // Save the direction once so steering cannot reverse the recoil.
    s.recoil={ticks:10,mask:s.hits,dx:-.048*sin(hero.rotation.y),dz:-.048*cos(hero.rotation.y)};
    s.hits=0;sound('block')
   }
   if(s.recoil){
    const p=hero.position,u=p.x+s.recoil.dx,v=p.z+s.recoil.dz;
    if(female(u,v)){p.x=u;p.z=v}
    if(!--s.recoil.ticks)s.recoil=null
   }
   const [mx,my]=R.mouths[s.orientation];
   for(const [a,c,w,h] of R.fangs.slice(s.orientation*2,s.orientation*2+2)){
    if(abs(X()-mx-a)<w+3&&abs(Y()-my-c)<h+3&&!high())palace.hurt()
   }
  }else if(s.phase===6){if(!airborne())begin(defeat());return}
  else transition(s.phase+1);
  updateBrood()
 }

 function* rise(){
  const e=well(),a=palaceROM.whirlwinds[e.type2],start=hero.position.clone();
  cancelGust();stopRoll();sanctuary.dispel();sound(6);windCap.fill(2);
  yield {duration:1.55,step(t,dt){
   const f=Math.min(t*6,1);
   windCap.advance(dt);
   hero.position.set(start.x+(e.x/16-start.x)*f,start.y+f+7*t**4,start.z+(e.y/16-start.z)*f);
   hero.rotation.y=pi*12*t*t
  }};
  windCap.reset();release(hero);
  yield* sky.go(a.to,a.tx,a.ty,a.layer,a.direction)
 }
 function* defeat(){
  const p=state(),e=palaceROM.gyorgExit;
  sanctuary.dispel();roadItems.cancel();stopRoll();cancelGust();
  // GyorgChild stops attacking when the room battle flag clears.
  // Remove stragglers before the camera follows the descending boss.
  for(const o of b.minions.values())o.removeFromParent();
  b.minions.clear();s.shots=[];s.brood=[];
  sound('octoDead');hero.rotation.y=pi;
  const target=hero.position.clone(),base=target.clone();
  aim={position:target,offsetZ:0,zoom:1};
  let last=0;
  yield frames(660,k=>{
   const t=Math.floor(k);
   if(last<120&&t>=120||last<240&&t>=240){sound('octoDead');flash=.35}
   if(t>240&&Math.floor((t-240)/32)>Math.floor((last-240)/32)){
    const x=512+16*Math.floor(gameRandom()*16)-120,y=528+16*Math.floor(gameRandom()*8)-56;
    burst('enemy',x/16,.24,y/16,1.63);sound('block')
   }
   const jitter=t>240?.19:t>120?.065:0;
   target.x=base.x+jitter*sin(t*.71);
   target.z=base.z+jitter*cos(t*.76)-Math.max(0,k-420)*.375/16;
   b.red.root.position.y=-(Math.max(0,(k-420)/240)**2)*2.7;
   if(t>=600)flash=(t-600)/60;
   last=t
  });
  aim=null;p.boss=true;p.bossMusic=null;palace.set(palaceROM.flags.LV5_BOSSDIE);delete p.gyorg;
  yield* sky.go(e.to,e.tx,e.ty,e.layer,e.direction)
 }
 function* light(gift){
  yield wait(45);
  const glow=new T.PointLight(0x87ffef,0,10),ring=group(hero);
  gift.add(glow);
  const flecks=Array.from({length:12},()=>asset('WindElement',ring,0,0,.14));
  yield frames(420,(n,t)=>{
   const r=sin(pi*t);glow.intensity=9*r;gift.rotation.y=pi*6*t;
   flecks.forEach((v,i)=>{
    const a=pi*(i/6+4*t);
    v.visible=r>.04;v.position.set(r*2.7*sin(a),2.1+.65*sin(3*a),r*2.7*cos(a))
   })
  });
  ring.removeFromParent();glow.removeFromParent()
 }
 function* present(){
  const p=state(),e=pickup(172),x=e.x/16,z=e.y/16,h=groundHeight(x,z);
  const word=i=>R.getElement[i*2]+R.getElement[i*2+1]*256;
  const gem=asset('WindElement',active,x,z,1.3,h+12);
  gem.rotation.x=-.83;
  soundtrack.cue(null);yield wait(word(9));p.bossMusic='element';soundtrack.cue(soundtrack.track(room));
  const start=hero.position.clone(),end=new V(x,h+.04,z+24/16);
  hero.rotation.y=Math.atan2(end.x-start.x,end.z-start.z);cue(hero,'walk');
  yield frames(Math.max(1,start.distanceTo(end)*16*256/word(2)),(k,t)=>hero.position.lerpVectors(start,end,t));
  hero.rotation.y=pi;release(hero);yield wait(word(20));
  yield frames(184,(k,t)=>{gem.position.y=h+12-11.5*t;gem.rotation.z=t*4*pi});
  const bob=k=>gem.position.y=h-R.bob[(k>>3)&7]/16;
  yield frames(word(30),bob);cue(hero,'walk');
  yield frames(word(34),k=>{bob(k+word(30));hero.position.z=end.z-k*word(32)/4096});
  release(hero);gem.removeFromParent();
  yield* item(R.windText&255,'WindElement');
  p.wind=true;p.bossMusic=null;palace.set(0x8000);palace.milestone(166);
  prizes();palace.save()
 }
 function prizes(){
  const p=state(),e=pickup(71),a=palaceROM.warps[landing].find(v=>v.type===2);
  if(palace.flag(e.pointer&65535))p.heart=true;
  if(!p.heart){
   const o=asset('ItemHeartContainer',active,e.x/16,e.y/16,1.18,groundHeight(e.x/16,e.y/16)+.27);
   b.heart={o,e,scale:o.scale.x}
  }
  const x=a.x/16,z=a.y/16,y=groundHeight(x,z);
  // WarpPoint_Init selects palette 2 for the green dungeon exit.
  b.portal=warpPool(active,x,z,2.25,.13,2.25,y+.008,0x64e893,0x118437);
  b.glow=shrineModel('ShrinePlate',active,x,z,1.72,.092,1.72,y+.12,0,0xbaffb5,0x27ce65);
  b.portal.userData.rom=a.addr;
  b.warp=a;b.age=0;b.armed=range(a.x,a.y)>8
 }
 function* container(){
  const {e,o}=b.heart;o.removeFromParent();b.heart=null;
  state().heart=true;palace.set(e.pointer&65535);yield* reward(R.heartText&255,0);palace.save()
 }
 function* leave(){
  const a=b.warp;
  placeAt(hero,a.x,a.y);hero.rotation.y=0;sound(6);
  yield frames(96,(n,t)=>{
   hero.rotation.y=pi/2*(Math.floor(Math.min(32,n)/8)+Math.floor(clamp(n-32,0,32)/4)+Math.floor(Math.max(0,n-64)/2));
   hero.visible=n<80
  });
  hero.visible=true;hero.rotation.y=0;
  yield* sky.go(a.to,a.tx,a.ty,a.layer||1,a.direction);
  if(!state().roofHint){
   yield* textPages(E,28,lines('EzloTalkPoW')[0]);state().roofHint=true
  }
  palace.milestone(167);palace.save()
 }
 function animate(dt){
  if(room!==landing||!b?.portal)return;
  b.age+=dt*60;
  if(b.heart){
   const {o,e,scale}=b.heart;
   o.position.y=groundHeight(e.x/16,e.y/16)+.27+.11*sin(time*4);
   o.rotation.set(-.73,.32*sin(time*2),0);
   o.scale.setScalar(scale*256/Math.max(256,1024-b.age*8))
  }
  b.portal.rotation.y=time*2;
  b.glow.rotation.y=-time*2;b.glow.position.y=b.portal.position.y+.1+.045*sin(time*4)
 }
 function update(dt){
  if(sequence)return;
  if(room===landing){
   const p=state(),e=well();
   if(p.boss&&!p.wind){begin(present());return true}
   if(rolling)return;
   if(!p.boss&&range(e.x,e.y)<14){
    if(airborne())palaceMotion.releaseCape();
    begin(rise());return true
   }
   if(airborne())return;
   if(!b.portal)return;
   if(b.heart&&b.age>=96&&range(b.heart.e.x,b.heart.e.y)<13){begin(container());return true}
   const a=b.warp;
   if(abs(X()-a.x)>5||abs(Y()-a.y)>5)b.armed=true;
   else if(b.armed){begin(leave());return true}
   return
  }
  if(!s){
   // A clear flag takes precedence over an old save's arena position.
   if(here()&&state().boss){
    const e=palaceROM.gyorgExit;
    delete state().gyorg;begin(sky.go(e.to,e.tx,e.ty,e.layer,e.direction));return true
   }
   return
  }
  if(s.phase===-1){begin(intro());return true}
  frac+=dt*60;
  while(frac>=1-1e-8&&!sequence){frac--;frame()}
  if(sequence)return true;
  draw();
  if(!airborne()&&!landed(hero.position.x,hero.position.z)){fall();return true}
 }
 function objective(){
  if(room===landing){
   if(!state().boss)return 'Ride the giant whirlwind';
   if(!state().wind)return 'The Wind Element';
   return state().heart?'Step onto the green warp':'Collect the Heart Container or take the green warp'
  }
  if(!s||s.phase<0)return 'Gyorg Pair';
  if(s.phase&1){
   if(!s.hp)return 'Use Roc’s Cape to return to the red Gyorg';
   if(!maleAt(hero.position.x,hero.position.z))return 'Board the blue Gyorg';
   if(s.male.eye)return 'Strike the open yellow eye';
   return s.male.whip?'Jump over the swinging tail':'Watch for an eye to open'
  }
  if(s.mask===255)return 'Keep striking the open eyes';
  return 'Charge and copy the eye pattern on three panels'
 }
 return {here,reset,prepare,populate,update,animate,panel,open,nav,rollBlocked,contact,ground,landed,fall,
  canFly:()=>true,strike,light,objective}
})();
