'use strict';
// Keep material textures shared across instanced scenery and room changes.
const daylight=(()=>{
 const loaded=new Map();
 function surface(mat,key,strength,roughness){
  if(!daylightMaps[key])return;
  if(!loaded.has(key)){
   loaded.set(key,daylightMaps[key].map(encoded=>{
    const tex=albedoMap(encoded);
    tex.colorSpace=T.NoColorSpace;tex.flipY=mat.map.flipY;
    return tex
   }))
  }
  const [normal,mask]=loaded.get(key);
  mat.normalMap=normal;
  // The BFRES mesh UVs run down the atlas. Ground textures flip on load.
  mat.normalScale.set(strength,normal.flipY?strength:-strength);
  mat.roughnessMap=mat.aoMap=mask;
  mat.roughness=roughness
 }
 function prop(mat,model,id){
  const key=daylightMaps[id]?id:model+':'+id;
  if(!daylightMaps[key])return;
  const canopy=id==='MI_Tree_01_alb'||id==='MI_RiverTree_02_alb';
  surface(mat,key,canopy?1.65:.9,canopy?.8:1);
  if(id==='MI_Tree_01_alb')mat.color.setRGB(1,1.42,1.46);
  if(id==='MI_Grass_01_alb')mat.color.setRGB(1.18,1.15,1.05)
 }
 function terrain(mat,key){
  const roughness=key==='forest'?1.75:key==='grass'?1.24:1;
  surface(mat,key,key==='grass'?1.12:.85,roughness);
  if(key==='grass')mat.color.setRGB(2.33,1.72,1.45);
  if(key==='forest')mat.color.setRGB(1.65,1.38,1.1);
  if(key==='dirt')mat.color.setRGB(1.07,1.11,1.15)
 }

 const outdoorSun=new V(7.5,15,-9),indoorSun=new V(-7,15,7);
 // Keep the key light direction fixed between maps. Open water returns
 // blue light, while the woods let in much less direct sun than a meadow.
 const meadow=[0xfff3dd,3.55,0xc6e4ff,0xffdbb9,1.14,0];
 const indoor=[0xfff0d7,2.02,0xf7faff,0xffdfc5,1.72,0];
 const regions={
  woods:[0xe6f4ff,2.65,0xace1ff,0x97d7c6,1.42,.19],
  wilds:[0xffe9bd,3.08,0xb5e1e2,0xdfc38c,1.26,.105],
  lake:[0xfff7e9,3.48,0xbde9ff,0xabe7fa,1.24,.055],
  ranch:[0xffefd1,3.62,0xcbe4ff,0xffda9b,1.1,0]
 };
 let outside=false,palette;
 function follow(point){
  const open=!!(land.visible&&land.userData.daylight);
  const next=open?(regions[room]||meadow):indoor;
  if(palette!==next){
   outside=open;
   palette=next;
   const [key,power,sky,bounce,fill,haze]=next;
   sun.color.setHex(key);sun.intensity=power;
   skyLight.color.setHex(sky);skyLight.groundColor.setHex(bounce);skyLight.intensity=fill;
   uniforms.haze.value=haze;
   $('sky').style.opacity=open?'.55':''
  }
  sun.target.position.copy(point);
  sun.position.copy(point).add(open?outdoorSun:indoorSun)
 }

 // A caster outside the screen can still shadow it. In an orthographic
 // view the possible casters lie in the screen rectangle extended towards
 // the sun. Test its two trailing edges and the two edges parallel to the
 // projected light, in addition to the sun's normal six clipping planes.
 const shadows=sun.shadow.getFrustum(),inShadowMap=shadows.intersectsSphere;
 const light=new V();
 let halfWidth,halfHeight,side,signX,signY;
 function castsIntoView(sphere){
  if(!inShadowMap.call(this,sphere))return false;
  const m=camera.matrixWorldInverse.elements,{x,y,z}=sphere.center;
  const u=m[0]*x+m[4]*y+m[8]*z+m[12],v=m[1]*x+m[5]*y+m[9]*z+m[13];
  // Leave room for normal bias and the shadow filter footprint.
  const r=sphere.radius+.25;
  return signX*u>=-halfWidth-r&&signY*v>=-halfHeight-r&&abs(light.y*u-light.x*v)<=side+r
 }
 function renderWorld(){
  if(!outside&&room!=='h10_0')return renderer.render(scene,camera);
  light.subVectors(sun.position,sun.target.position).transformDirection(camera.matrixWorldInverse);
  light.z=0;
  // Veil Falls uses a different sun direction from the town.
  signX=Math.sign(light.x);signY=Math.sign(light.y);
  light.normalize();
  halfWidth=camera.right/camera.zoom;halfHeight=camera.top/camera.zoom;
  side=abs(light.y)*halfWidth+abs(light.x)*halfHeight;
  shadows.intersectsSphere=castsIntoView;
  try{renderer.render(scene,camera)}finally{shadows.intersectsSphere=inShadowMap}
 }

 // Soften the nearest and furthest strips of the miniature landscape.
 // Sample the resolved canvas in display space, before the HTML interface.
 const screen=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const projected=new V(),uniforms={frame:{value:null},radius:{value:new T.Vector2()},playerY:{value:.5},haze:{value:0}};
 const material=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,uniforms,
  vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D frame;
   uniform vec2 radius;
   uniform float playerY,haze;
   varying vec2 v;
   void main(){
    vec3 c=texture2D(frame,v).rgb;
    float blur=smoothstep(.275,.52,abs(v.y-.5))*smoothstep(.085,.20,abs(v.y-playerY));
    if(blur>.01){
     vec2 d=radius*blur;
     vec3 sum=c*2.;
     for(int i=0;i<12;i++){
      float a=float(i)*2.399963;
      vec2 p=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.);
      sum+=texture2D(frame,v+p*d).rgb;
     }
     c=sum/14.;
     // Keep the play area and the hero in focus. Only the receding
     // strip catches the cooler skylight in humid areas.
     c=mix(c,vec3(.55,.78,.85),haze*blur*step(.5,v.y));
    }
    gl_FragColor=vec4(c,1.);
   }`
 });
 // The centre 55% has exactly zero blur and haze. Leave its resolved
 // pixels in place. Both strips still sample the full frame, including
 // across the inner edge. Extend slightly past the smoothstep boundary.
 const strips=new T.BufferGeometry();
 strips.setAttribute('position',new T.Float32BufferAttribute([
  -1,-1,0,1,-1,0,-1,-.54,0,1,-.54,0,
  -1,.54,0,1,.54,0,-1,1,0,1,1,0
 ],3));
 strips.setAttribute('uv',new T.Float32BufferAttribute([
  0,0,1,0,0,.23,1,.23,
  0,.77,1,.77,0,1,1,1
 ],2));
 strips.setIndex([0,1,2,2,1,3,4,5,6,6,5,7]);
 const quad=new T.Mesh(strips,material);
 quad.frustumCulled=false;screen.add(quad);
 function render(){
  renderWorld();
  if(!outside)return;
  const {width:w,height:h}=renderer.domElement;
  let frame=uniforms.frame.value;
  if(!frame||frame.image.width!==w||frame.image.height!==h){
   frame?.dispose();
   frame=uniforms.frame.value=new T.FramebufferTexture(w,h);
   frame.minFilter=frame.magFilter=T.LinearFilter;
   const r=Math.min(w,h)*.009;
   uniforms.radius.value.set(r/w,r/h)
  }
  projected.copy(hero.position);
  projected.y+=.8*hero.scale.y;
  uniforms.playerY.value=.5+.5*projected.project(camera).y;
  renderer.copyFramebufferToTexture(frame);
  const clear=renderer.autoClear;
  renderer.autoClear=false;
  try{renderer.render(screen,lens)}finally{renderer.autoClear=clear}
 }
 return {prop,terrain,follow,render}
})();
