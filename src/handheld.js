'use strict';
// On-screen layout. Keep the physical controller and remappable keyboard
// independent of the four letters printed on the touch controls.
const handheld=(()=>{
 const pad=$('padWalk');
 if(!pad?.addEventListener)return {refresh(){},cancel(){}};
 const directions=[...pad.querySelectorAll('button')];
 // Keep capture even in the D-pad's neutral center. A canceled pointer
 // must not steer again until its next pointerdown.
 const captures=new Map(),fingers=new Map();
 function change(pointer,commands,modify=false){
  const before=fingers.get(pointer)||[];
  if(typeof commands==='string')commands=[...commands];
  if(before.length===commands.length&&commands.every((key,i)=>before[i]===key))return;
  if(commands.length)fingers.set(pointer,commands);else fingers.delete(pointer);
  for(const key of before)if(!commands.includes(key))gameControls.touch(pointer,key,false);
  for(const key of commands)if(!before.includes(key))gameControls.touch(pointer,key,true,modify);
  paint()
 }
 function paint(){
  for(const b of directions)b.classList.toggle('pressed',gameControls.stillHeld(b.dataset.dir));
  $('guard').classList.toggle('pressed',gameControls.stillHeld('quick'));
  $('shieldTool').classList.toggle('pressed',gameControls.stillHeld('g'));
  $('swing').classList.toggle('pressed',gameControls.stillHeld(' '))
 }
 function steer(e){
  const r=pad.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  const ax=Math.abs(x),ay=Math.abs(y);
  // A neutral hub, four cardinal directions and the four diagonals.
  const horizontal=ax>.09&&ax>ay*.48,vertical=ay>.09&&ay>ax*.48;
  change(e.pointerId,(horizontal?(x<0?'a':'d'):'')+(vertical?(y<0?'w':'s'):''))
 }
 function enabled(el){
  return !el.disabled&&(!gameControls.connected||el.id==='resizePrompt'||el.parentElement===$('actionsPrompt'))&&!sequence&&$('shade').hidden&&!demoScreen.active
 }
 function end(id,canceled){
  const el=captures.get(id);
  if(!el)return;
  captures.delete(id);
  if(canceled){
   gameControls.cancelTouch(id);fingers.delete(id);paint();
   if(el.hasPointerCapture(id))el.releasePointerCapture(id)
  }else change(id,'')
 }
 function capture(el,press){
  el.onpointerdown=e=>{
   if(e.button!==0||!enabled(el))return;
   e.preventDefault();
   el.setPointerCapture(e.pointerId);
   captures.set(e.pointerId,el);press(e)
  };
  el.onpointerup=e=>{if(captures.get(e.pointerId)===el)end(e.pointerId,false)};
  el.onlostpointercapture=el.onpointercancel=e=>{
   if(captures.get(e.pointerId)===el)end(e.pointerId,true)
  };
  el.oncontextmenu=e=>e.preventDefault()
 }
 capture(pad,steer);
 pad.onpointermove=e=>{if(captures.get(e.pointerId)===pad)steer(e)};
 // Secondary touches may never produce a click. Start every gameplay
 // button on contact, keeping clicks for keyboard and assistive activation.
 const commands={roll:'x',talk:'e',swing:' ',resizePrompt:'r',guard:'quick',shieldTool:'g',dash:'dash',askEzlo:'q',
  gust:'f',cane:'c',cape:'j',lantern:'l',dig:'n',bow:'v',boomerang:'u',bomb:'b'};
 const activate=e=>!e?.detail&&!e?.pointerType;
 for(const [id,key] of Object.entries(commands)){
  const el=$(id);
  capture(el,e=>{
   if(key==='f'||key==='quick'&&backpack.quickItem()==='jar'){gust.x=e.clientX;gust.y=e.clientY}
   change(e.pointerId,[key])
  });
  el.onclick=e=>{
   if(!activate(e)||!enabled(el))return;
   const source='activate:'+id;
   change(source,[key]);change(source,'')
  }
 }
 // These two context actions have their own handlers. Emulating a left
 // direction or holding Shift here would interfere with ongoing movement.
 const context={};
 for(const id of ['pull','fuseTown']){
  const el=$(id),action=el.onclick;
  const use=context[id]=e=>{runReplay.record(id);action(e)};
  capture(el,use);
  el.onclick=e=>{if(activate(e)&&enabled(el))use(e)}
 }
 // Keep the command from pointerdown even if the action removes the
 // target or changes this button from Lift to Throw before pointerup.
 for(const id of ['prompt','alternatePrompt','fusionPrompt']){
  const el=$(id);
  function use(e){
   const {key,modify}=el.dataset;
   if(key==='fuse')return context.fuseTown(e);
   if(key==='e'&&modify==='true')return context.pull(e);
   if(key)change(e.pointerId,[key],modify==='true')
  }
  capture(el,use);
  el.onclick=e=>{
   if(!activate(e)||!enabled(el))return;
   const pointerId='activate:'+id;
   use({pointerId});change(pointerId,'')
  }
 }
 // The equipped Jar replaces its tray button, including drag-to-aim.
 $('guard').onpointermove=e=>{
  if($('guard').dataset.id==='jar')$('gust').onpointermove(e)
 };
 for(const b of directions)b.onclick=e=>{
  if(!activate(e)||!enabled(b))return;
  const id='activate:'+b.dataset.dir;
  change(id,b.dataset.dir);requestAnimationFrame(()=>change(id,''))
 };
 function cancel(){
  for(const id of captures.keys())end(id,true);
  for(const id of fingers.keys())change(id,'')
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
 const items={
  shieldTool:['shield','ItemShield'],dash:['boots','ItemPegasusBoots'],
  gust:['jar','GustJar'],cane:['cane','ItemMagicRod'],cape:['cape','PalaceCape'],
  lantern:['lantern','FlameLantern'],dig:['mitts','ItemMoleMitts'],
  bow:['bow','ItemBow'],boomerang:['boomerang','ItemBoomerang'],bomb:['bomb','ItemBomb'],fuseTown:['bag','KinstoneBag']
 };
 const toolButtons={shield:'shieldTool',boots:'dash',jar:'gust',cane:'cane',cape:'cape',lantern:'lantern',
  mitts:'dig',bow:'bow',boomerang:'boomerang',bombs:'bomb'};
 function art(el,id,model){
  if(el.dataset.model===model)return;
  el.style.removeProperty('--item');el.classList.remove('hasItem');
  if(!model){delete el.dataset.model;return}
  el.dataset.model=model;
  backpack.hudIcon(id,model).then(url=>{
   if(el.dataset.model!==model)return;
   el.style.setProperty('--item',url);el.classList.add('hasItem')
  })
 }
 const buttons=[...$('controls').querySelectorAll('#facePad button,#padTools button')];
 let lastState='';
 function refresh(){
  paint();
  const quick=$('guard'),id=backpack.quickItem(),tool=toolButtons[id];
  const busy=flippers.swimming||!!heldStone||roadItems.holding;
  quick.hidden=!id||busy&&!(id==='bombs'&&roadItems.holding);
  $('shieldTool').hidden=!shield||busy||id==='shield';
  quick.disabled=!!tool&&id!=='shield'&&$(tool).hidden;
  // Sword, shield and items can block a roll. Only a roll presses B.
  $('roll').classList.toggle('pressed',!!rolling);
  // In portrait rooms the camera can stop with Link just above the pads.
  // Move only the hint. Leave every button under its original finger.
  const quest=$('quest');
  if(innerWidth<=615&&!quest.hidden){
   const p=hero.position;
   const y=project(p.x,p.y,p.z)[1];
   const raised=quest.classList.contains('raised');
   const threshold=Math.min(innerHeight*.65,innerHeight-Math.min(171,Math.max(130,innerWidth*.4))-143);
   if(raised?y<threshold-34:y>threshold)quest.classList.toggle('raised',!raised)
  }
  const swing=$('swing'),label=swing.dataset.label;
  const guardModel=items.shieldTool[1]=dungeon.road.mirrorShield?'ItemMirrorShield':'ItemShield';
  const model=blade?backpack.swordModel():guardModel;
  const bottle=backpack.isBottle(id)?backpack.bottleKind(id):'';
  const state=id+'|'+model+'|'+guardModel+'|'+bottle+'|'+label+'|'+$('talk').dataset.label+'|'+$('pull').dataset.mode+'|'+gameControls.keyName('quick')+'|'+
   buttons.map(b=>+b.hidden).join('')+'|'+dungeon.road.bombs+'|'+dungeon.wind?.arrows+'|'+
   +!!dungeon.temple?.lit+'|'+ +roadItems.holding+'|'+gameControls.usingPad;
  if(state===lastState)return;
  lastState=state;
  if(id){
   const content=bottle&&backpack.bottleInfo(id,bottle);
   const caption=id==='bombs'&&roadItems.holding?'Throw':content?content.label||content.name:backpack.quickLabel(id);
   quick.dataset.id=id;quick.innerHTML=gameControls.tag('quick')+' '+caption;
   art(quick,...(tool?items[tool]:content?[id,content.model]:id==='sword'?['sword',model]:['ocarina','ItemOcarina']))
  }
  for(const b of $('padTools').children)b.classList.toggle('equipped',b.id===tool&&b.id!=='shieldTool'&&!quick.hidden);
  for(const b of buttons){
   if(b.hidden)continue;
   const letter=b.parentElement.dataset.letter;
   const title=b.lastChild.textContent.trim();
   const key=b.querySelector('kbd')?.textContent;
   const name=(letter?letter+' · ':'')+title;
   b.setAttribute('aria-label',name);
   b.title=key?name+' ('+key+')':name;
   if(b===swing){
    if(['Slash','Shield','Charge','Walk','Release'].includes(label))art(b,blade?'sword':'shield',model);
    else art(b)
   }else if(items[b.id])art(b,...items[b.id])
  }
 }
 return {refresh,cancel,invalidate(){lastState=''}}
})();
