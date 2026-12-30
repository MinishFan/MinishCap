'use strict';
// Record game actions after binding resolution. A tap and a release can both
// happen before the next simulation step, so keep their original order.
const replayInput=(()=>{
 const directions=new Set(['w','a','s','d']);
 const commands=new Set([...directions,'arrowleft','arrowright','arrowup','arrowdown',
  'shift','x','e','enter',' ','g','f','b','c','r','q','v','n','l','j','u','o','bottle']);
 const gallery=new Set(['figClose','figBrowse','figNext','figPrev','fig3d','fig2d','figLeft','figRight','figConfirm']);
 const figureButton=id=>gallery.has(id)||Number.isInteger(id)&&id>=0&&id<136;
 let serial,power,tool,aim;
 function reset(){
  serial=0;power=1;tool=undefined;aim=null
 }
 function equip(id){
  if(id===tool)return;
  tool=id;runReplay.record('equip',id)
 }
 function sample(){
  // The wake-up prompt and escape struggles count taps and even unbound
  // presses. Only the counter is needed, never the text or physical key.
  if(inputSerial!==serial)runReplay.record('serial',serial=inputSerial);
  if(gameControls.speed!==power)runReplay.record('power',power=gameControls.speed);
  const angle=gust.stickAim??gust.pointerAim??null;
  if(angle!==aim)runReplay.record('aim',aim=angle);
  if(typeof backpack!=='undefined')equip(backpack.quickItem())
 }
 function down(key,shift){
  if(dialog?.cancel&&(key==='i'||key==='escape'))return runReplay.record('back');
  if(key==='tab'&&flames.inPit)return runReplay.record('hop');
  if(!commands.has(key)||key==='j'&&!dungeon.palace?.cape)return;
  if(key==='bottle')equip(backpack.quickItem());
  const stick=directions.has(key)&&gameControls.stickHeld(key);
  runReplay.record('down',key,!!shift,stick)
 }
 function up(key){
  if(!commands.has(key))return;
  // A final touch drag can turn the nozzle and release it between ticks.
  if(key==='f'&&gust.active){runReplay.record('aim',hero.rotation.y);aim=null}
  runReplay.record('up',key)
 }
 function cancel(key){
  if(key==='f')aim=null;
  if(commands.has(key))runReplay.record('cancel',key)
 }
 function tap(e){
  if(sequence&&!flames.inPit)return runReplay.record('interact');
  // Keep the exact screen hit for projected actors, and the world point for
  // walks recorded after the window changed size or the phone rotated.
  const p=pickFloor(e);
  runReplay.record('tap',e.clientX,e.clientY,gameControls.modifier(e),innerWidth,innerHeight,p.x,p.y,p.z)
 }
 // Once a tap has resolved to a walk, keep the exact world destination.
 // Repeating screen hit tests at a different zoom can select a nearby actor.
 function walk(point){
  if(point)runReplay.record('walk',point.x,point.z,point.y??0,point.bridgeLayer??null);
  else runReplay.record('walk');
  dest=point
 }
 function figure(id){
  if(figureButton(id))runReplay.record('figure',id)
 }
 function apply(command){
  const [event,a,b,c]=command;
  switch(event){
   case 'down':
    if(commands.has(a)&&(a!=='j'||dungeon.palace?.cape))gameControls.replayPress(a,!!b,!!c&&directions.has(a));
    break;
   case 'up':case 'cancel':
    if(commands.has(a))gameControls.replayRelease(a,event==='cancel');
    break;
   case 'axis':
    if(directions.has(a)&&Number.isFinite(b)&&b>0&&b<=1)keys[a]=b;
    break;
   case 'power':
    if(Number.isFinite(a)&&a>0&&a<=1)gameControls.replayPower(a);
    break;
   case 'aim':
    if(a===null||Number.isFinite(a)){
     gust.stickAim=a;
     if(a!==null)hero.rotation.y=a
    }
    break;
   case 'serial':
    if(Number.isSafeInteger(a)&&a>=0)inputSerial=a;
    break;
   case 'pause':
    gameControls.pause();roadItems.cancel();cancelGust();keys={};dest=null;holding=false;
    break;
   case 'equip':backpack.replayEquip(a);break;
   case 'walk':{
    const [,u,v,elevation,layer]=command;
    if(u===undefined)dest=null;
    else if(Number.isFinite(u)&&Number.isFinite(v)){
     dest=new V(u,Number.isFinite(elevation)?elevation:0,v);
     if(layer===1||layer===2)dest.bridgeLayer=layer
    }
    break;
   }
   case 'tap':{
    const [,,,,width,height,x,y,z]=command;
    if(![a,b,x,y,z].every(Number.isFinite))break;
    const [clientX,clientY]=width===innerWidth&&height===innerHeight?[a,b]:project(x,y,z);
    renderer.domElement.onpointerdown({clientX,clientY,recordedModifier:!!c});
    break
   }
   case 'dialog':
    if(dialog?.select&&a!=null&&Number.isInteger(Number(a)))dialog.select(Number(a));
    interact();break;
   case 'interact':interact();break;
   case 'back':dialog?.cancel?.();break;
   case 'pull':keys.shift=true;interact();keys.shift=gameControls.stillHeld('shift');break;
   case 'fuseTown':townFusion.fuse();break;
   case 'skip':portalFilm.skip();break;
   case 'hop':flames.pitKey('');break;
   case 'figure':
    if(figureButton(a)){
     const selector=typeof a==='number'?'button[data-index="'+a+'"]':'#'+a;
     $('figGallery')?.querySelector(selector)?.click()
    }
  }
 }
 reset();
 return {apply,reset,sample,down,up,cancel,tap,walk,equip,figure}
})();
