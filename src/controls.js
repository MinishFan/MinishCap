'use strict';
// Translate physical input into the same actions used by the game and
// inventory. The action names stay stable when a player rebinds a key.
const gameControls=(()=>{
 const actions={
  w:'Move up',s:'Move down',a:'Move left',d:'Move right',
  shift:'Run / dash / modify',x:'Roll',e:'Interact / lift',' ':'Slash / charge',
  g:'Shield',f:'Gust Jar',b:'Bomb',c:'Cane of Pacci',
  r:'Resize',q:'Ask Ezlo',i:'Inventory',m:'Sound',v:'Bow',n:'Mole Mitts',l:'Flame Lantern',j:'Roc’s Cape',u:'Boomerang',
  quick:'X item'
 };
 // Standard Gamepad positions. Menus keep their familiar physical controls.
 const primary=['e','x','quick',' ','g','shift','f','b','q','i','v','r'];
 const padNames=['A','B','X','Y','LB','RB','LT','RT','View','Start','L3','R3'];
 const arrows=['arrowup','arrowdown','arrowleft','arrowright'];
 const aliases={escape:'i',start:'i',enter:'enter',tab:'tab' };
 const defaults=()=>Object.fromEntries(Object.keys(actions).map(k=>[k,k==='quick'?'h':k]));
 // A chord follows its base action when the player moves either button.
 // Keep run + interact and run + bomb free for pulling and placing bombs.
 const secondary={c:'quick',n:' ',u:'f',l:'v',j:'x'};
 const chordBase=k=>primary.includes(k)&&!['shift','e','b','i'].includes(k);
 const padDefaults=()=>({buttons:[...primary],chords:{...secondary}});
 const held=new Map(),cells=new Map(),padCells=new Map();
 let map=defaults(),layout=padDefaults(),reverse,editing=null,showPad=false,padMode=false,connected=null;
 let touchMode=!!window.matchMedia?.('(pointer:coarse)').matches;
 let previous=new Set(),neutral=true,focused=true,repeatAt=0,repeatKey='',power=1;
 const label=k=>k===' '?'Space':k==='shift'?'Shift':k.toUpperCase();
 const padButton=k=>padNames[layout.buttons.indexOf(k)]||'Stick';
 const padName=k=>layout.chords[k]?padButton('shift')+' + '+padButton(layout.chords[k]):padButton(k);
 const keyName=k=>padMode&&k!=='m'?padName(k):label(map[k]);
 const touchControls=()=>touchMode&&connected===null;
 const combo=k=>keyName('shift')+' + '+keyName(k);
 // Touch uses the letters printed on the face pad. Equipping a tool
 // moves it from the tray to X. Neither follows keyboard or pad swaps.
 const touchNames={e:'A',x:'B',' ':'Y',quick:'X',g:'Shield',f:'Gust Jar',b:'Bomb',shift:'Dash',
  c:'Cane',v:'Bow',n:'Dig',l:'Lantern',j:'Jump',u:'Boomerang',q:'?',i:'Inventory',m:'Sound'};
 function promptName(k,modify=false){
  if(k==='fuse')return touchControls()?'Tap':padMode?'D-pad left':'←';
  if(!touchControls())return modify?combo(k):keyName(k);
  if(modify)return 'Tap';
  if(k==='e'&&windCap.active)return 'Tap';
  // On the lake Y dives. The floating resize button remains tappable.
  if(k==='r')return flippers.swimming?'Tap':'Y';
  if(!['e','x',' ','quick'].includes(k)&&typeof backpack!=='undefined'&&backpack.quickAction()===k)return 'X';
  return touchNames[k]||'Tap'
 }
 const interactName=()=>touchControls()?'Tap':keyName('e');
 const tag=(k,modify=false)=>'<kbd>'+promptName(k,modify).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</kbd>';
 const legal=k=>typeof k==='string'&&(k==='shift'||k===' '||/^[\p{L}\p{N}\p{P}\p{S}]$/u.test(k))&&k===k.toLowerCase();
 function apply(saved){
  const next=defaults();
  // Only fill new actions. A saved player may already use their default keys.
  if(saved&&saved.v===undefined){
   const taken=new Set(Object.values(saved));
   saved={...saved,v:[...'vynulopzhtk0123456789'].find(k=>!taken.has(k))}
  }
  if(saved&&saved.n===undefined){
   const taken=new Set(Object.values(saved));
   saved={...saved,n:[...'nhuztyplok0123456789'].find(k=>!taken.has(k))}
  }
  if(saved&&saved.l===undefined){
   const taken=new Set(Object.values(saved));
   saved={...saved,l:[...'luhzptyknvo0123456789'].find(k=>!taken.has(k))}
  }
  if(saved&&saved.j===undefined){
   const taken=new Set(Object.values(saved));
   saved={...saved,j:[...'jkhuvyntop0123456789azxc'].find(k=>!taken.has(k))}
  }
  if(saved&&saved.u===undefined){
   const taken=new Set(Object.values(saved));
   saved={...saved,u:[...'uhykoptz0123456789abcdefghijklmnopqrstuvwxyz'].find(k=>!taken.has(k))}
  }
  if(saved&&saved.quick===undefined){
   const taken=new Set(Object.values(saved));
   saved={...saved,quick:[...'hykoptz0123456789abcdefghijklmnopqrstuvwxyz'].find(k=>!taken.has(k))}
  }
  if(saved&&Object.keys(actions).every(k=>legal(saved[k]))&&
     new Set(Object.keys(actions).map(k=>saved[k])).size===Object.keys(actions).length)
   for(const k of Object.keys(actions))next[k]=saved[k];
  map=next;reverse=new Map(Object.entries(map).map(([k,v])=>[v,k]))
 }
 function applyPad(saved){
  layout=padDefaults();
  if(!Array.isArray(saved?.buttons)||saved.buttons.length!==primary.length||!primary.every(k=>saved.buttons.includes(k)))return;
  const chords=Object.keys(secondary).map(k=>saved.chords?.[k]);
  if(!chords.every(chordBase)||new Set(chords).size!==chords.length)return;
  layout.buttons=[...saved.buttons];
  for(const k of Object.keys(secondary))layout.chords[k]=saved.chords[k]
 }
 // Translate interface instructions at display time only. Checkpoints
 // and USA dialogue scripts keep their original, device-neutral content.
 function hint(s){
  if(padMode||touchControls())s=s.replace('movement keys',padMode?'left stick':'D-pad');
  if(touchControls()){
   s=s.replace('Fuse Kinstones with ← or Interact','Tap Fuse or press E')
    .replace('Shift + E for a long mushroom jump','Tap Long jump at the mushroom')
    .replace('Shift + E pulls the right statue past the switch','Tap Pull to move the right statue past the switch')
    .replace('Press J or tap Jump','Press J')
    .replace('Drag the Jar button or use the right stick','Drag the held button')
  }
  // Match once. A remapped key can itself be the default for another action.
  return s.replace(/[Hh]old Shift|Shift \+ [BE]\b|\bSpace\b|←(?: or (?:Interact|E\b|tap Fuse))?|Shrink with R\b|(\b[Pp]ress|\b[Hh]old|\b[Rr]elease|\b[Uu]se|\b[Tt]hen|\b[Oo]r|•) ([BEFGHQRCVNLJU])\b/g,(word,verb,k)=>{
   if(word==='Shrink with R')return touchControls()?'Tap Shrink':'Shrink with '+promptName('r');
   if(verb)return (touchControls()&&verb==='Press'?'Tap':verb)+' '+promptName(k==='H'?'quick':k.toLowerCase());
   if(word.endsWith('Shift'))return 'Hold '+promptName('shift');
   if(word.startsWith('←')){
    const fuse=touchControls()?'Fuse':promptName('fuse');
    return word==='←'||word.endsWith('tap Fuse')?fuse:fuse+' or '+promptName('e')
   }
   if(word==='Space')return promptName(' ');
   if(touchControls())return word.endsWith('B')?'Place bomb':'Pull';
   return combo(word.at(-1).toLowerCase())
  })
 }
 function refresh(){
  if(!document.querySelector)return;
  if(typeof handheld!=='undefined')handheld.invalidate?.();
  const tags={
   '#introSkip':touchControls()?'':padMode?'B':'Esc',
   '#talk':promptName('e'),'#dialog aside':interactName(),'#figConfirm':interactName(),'#roll':promptName('x'),'#dash':promptName('shift'),
   '#boomerang':promptName('u'),
   '#gust':promptName('f'),'#guard':promptName('quick'),'#shieldTool':promptName('g'),'#cane':promptName('c'),'#bomb':promptName('b'),'#bow':promptName('v'),'#dig':promptName('n'),'#lantern':promptName('l'),'#cape':promptName('j'),
   '#pull':promptName('e',true),'#fuseTown':promptName('fuse'),'#portalSkip':touchControls()?'Tap':keyName('r'),'#resizePrompt':promptName('r'),
   '#swing':promptName(['Grow','Shrink'].includes($('swing').dataset.label)?'r':' ')
  };
  for(const id of ['prompt','alternatePrompt','fusionPrompt']){
   const data=$(id).dataset;
   if(data.key)tags['#'+id]=promptName(data.key,data.modify==='true')
  }
  for(const [selector,name] of Object.entries(tags)){
   const tag=document.querySelector(selector+' kbd');
   if(tag)tag.textContent=name
  }
  $('journal').title=touchControls()?'Inventory':'Inventory ('+keyName('i')+')';
  $('audio').title=touchControls()?'Toggle sound':'Toggle sound ('+keyName('m')+')';
  $('controls').classList.toggle('usingTouch',touchControls());
  $('book').classList.toggle('usingPad',padMode);
  $('resume').querySelector('kbd').textContent=touchControls()?'Tap':padMode?'B':'Esc';
  if(typeof refreshDialogBindings==='function')refreshDialogBindings();
  if(typeof backpack!=='undefined')backpack.refreshBindings?.();
  if(typeof refreshTask==='function')refreshTask();
  const toast=$('toast');
  if(toast.textContent&&toast.dataset.source)toast.textContent=hint(toast.dataset.source);
  if(!$('shade').hidden){
   $('invQuest').textContent=hint(goal?.label||'Opening scene');
   const detail=$('invDetail');
   if(detail.dataset.source)detail.textContent=hint(detail.dataset.source)
  }
 }
 function usePad(on){
  if(on===padMode)return;
  padMode=on;refresh()
 }
 function useTouch(on){
  if(on===touchMode)return;
  touchMode=on;refresh()
 }
 function draw(message){
  if(!cells.size)return;
  $('bindKeys').setAttribute('aria-pressed',!showPad);
  $('bindPad').setAttribute('aria-pressed',showPad);
  $('bindGrid').hidden=showPad;$('padGrid').hidden=!showPad;
  const reset=$('bindReset');
  if(reset.lastChild)reset.lastChild.textContent=showPad?'Reset pad':'Reset keys';
  reset.title=showPad?'Restore default gamepad buttons':'Restore default keys';
  $('bindStatus').textContent=message||(showPad?'Select an action and press a button to swap. Move with the stick or D-pad.':
   'Select an action and press a key. Assigned keys swap places.');
  const name=showPad?padName:k=>label(map[k]);
  const control=showPad?'button':'key';
  for(const [k,btn] of showPad?padCells:cells){
   const pending=k===editing;
   btn.setAttribute('aria-pressed',pending);
   btn.lastChild.textContent=pending?'…':name(k);
   btn.setAttribute('aria-label',actions[k]+(pending?', waiting for a '+control:', '+name(k)+', change '+control))
  }
  const mod=name('shift');
  $('bindTips').textContent=mod+' + '+name('e')+' to push or pull. '+mod+' + '+name('b')+
   ' to place a bomb. '+(showPad?'In menus A selects, B goes back.':'Arrows, Enter and Esc always work.')
 }
 function cancel(){if(editing){editing=null;draw()}}
 function panel(gamepad){editing=null;showPad=gamepad;draw()}
 function save(next,message){
  editing=null;apply(next);persist('minishControls',map);refresh();draw(message)
 }
 function savePad(message){
  editing=null;persist('minishPadControls',layout);refresh();draw(message)
 }
 function bindPad(index){
  const action=editing,base=layout.buttons[index];
  let owner;
  if(secondary[action]){
   if(base==='shift')return;
   if(!chordBase(base))return draw('That combination is reserved. Press another button or D-pad to cancel.');
   owner=chordFor(base);
   if(owner)layout.chords[owner]=layout.chords[action];
   layout.chords[action]=base
  }else{
   owner=base;
   layout.buttons[layout.buttons.indexOf(action)]=owner;
   layout.buttons[index]=action
  }
  savePad(actions[action]+' uses '+padName(action)+'.'+(owner&&action!==owner?' '+actions[owner]+' now uses '+padName(owner)+'.':''))
 }
 function bind(k){
  if(k==='escape')return cancel();
  if(!legal(k)){draw('Choose a letter, number, symbol, Space or Shift. Esc cancels.');return}
  const action=editing,owner=reverse.get(k),next={...map};
  if(owner)next[owner]=map[action];
  next[action]=k;
  save(next,actions[action]+' uses '+label(k)+'.'+(owner&&action!==owner?' '+actions[owner]+' now uses '+label(map[action])+'.':''))
 }
 function status(){
  // HUD visibility follows hardware presence. Keyboard input can still
  // change the prompt labels without bringing back the touch controls.
  $('controls').classList?.toggle('padConnected',connected!==null);
  const el=$('controllerState');
  el.dataset.connected=String(connected!==null);
  el.textContent=connected!==null?'Gamepad connected':typeof navigator!=='undefined'&&navigator.getGamepads?
   'Press a gamepad button.':'Gamepad input unavailable.'
 }
 function init(){
  apply(stored('minishControls'));applyPad(stored('minishPadControls'));
  selectPad(readPad());
  if(!$('bindGrid').append)return;
  for(const [k,name] of Object.entries(actions)){
   const add=(parent,grid,isPad)=>{
    const row=document.createElement('button'),caption=document.createElement('span'),key=document.createElement('kbd');
    row.dataset.action=({' ':'sword',c:'cane',q:'ezlo'})[k]||k;
    caption.textContent=k==='shift'?'Run / dash':name;
    key.textContent=isPad?padName(k):label(map[k]);
    row.append(caption,key);parent.append(row);grid.set(k,row);
    row.onclick=()=>{
     if(editing===k)return cancel();
     editing=k;
     const chord=isPad&&secondary[k]?' '+padButton('shift')+' is added automatically.':'';
     draw('Press a '+(isPad?'button':'key')+' for '+name+'.'+chord+(isPad?' D-pad cancels.':' Esc cancels.'))
    }
   };
   add($('bindGrid'),cells,false);
   if(secondary[k]||primary.includes(k))add($('padGrid'),padCells,true)
  }
  $('bindKeys').onclick=()=>panel(false);
  $('bindPad').onclick=()=>panel(true);
  $('bindReset').onclick=()=>{
   if(!showPad)return save(defaults(),'Default keyboard controls restored.');
   layout=padDefaults();savePad('Default gamepad buttons restored.')
  };
  $('book').addEventListener('pointerdown',e=>{if(editing&&!(showPad?padCells:cells).get(editing).contains(e.target))cancel()});
  draw();status();refresh()
 }
 function synthetic(key,extra={}){
  return {key,shiftKey:modifier(),repeat:false,preventDefault(){},...extra}
 }
 function stillHeld(key){
  for(const press of held.values())if(press.action===key||press.command===key)return true;
  return false
 }
 // Keep the action resolved on the first frame, even when the item changes
 // or the modifier is released first. Two controls can own the same hold.
 function press(source,command,extra){
  // The touch Boots run without acting as a chord modifier, like Boots on X.
  const action=command==='quick'?(typeof backpack==='undefined'?'g':backpack.quickAction()):
   command==='dash'?'shift':command;
  if(!action||held.has(source))return;
  const active=stillHeld(action);
  held.set(source,{command,action});
  if(!active)dispatch(action,extra)
 }
 function dispatch(action,extra){
  const event=synthetic(action,extra);
  const running=keys.shift&&!event.shiftKey&&stillHeld('shift'),before=keys;
  gameKeyDown(event);
  // Interact uses the event modifier for a push/pull. Restore a held pair
  // of Boots unless the action changed rooms or paused the game.
  if(running&&keys===before&&stillHeld('shift'))keys.shift=true
 }
 function modifier(e){
  let boots=false;
  for(const {command,action} of held.values()){
   if(command==='shift')return true;
   if(action==='shift')boots=true
  }
  return !boots&&(e&&map.shift==='shift'?!!e.shiftKey:!!keys.shift)
 }
 function down(e){
  const k=e.key.toLowerCase();
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  useTouch(false);usePad(false);
  if(editing){
   e.preventDefault();
   if(showPad){if(k==='escape')cancel();return}
   if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)bind(k);
   return
  }
  const number=e.shiftKey&&/^Digit[0-9]$/.test(e.code)?e.code.at(-1):'';
  const command=reverse.get(k)??reverse.get(number)??(arrows.includes(k)?k:Object.hasOwn(aliases,k)?aliases[k]:null);
  if($('introDialog')?.open)return chapterIntro.key(e,command);
  if(!command){
   // Wake-up and the small-hole hop also accept an unbound key.
   if(!demoScreen.active&&!e.repeat&&$('shade').hidden){
    unlock();inputSerial++;
    if(flames.inPit){runReplay.record('hop');flames.pitKey(k)}
   }
   return
  }
  if(command!=='tab')e.preventDefault?.();
  const extra={repeat:e.repeat,shiftKey:modifier(e),preventDefault:()=>e.preventDefault?.()};
  if(e.repeat){
   if(command!=='quick')gameKeyDown(synthetic(command,extra))
  }else if(command!=='quick'||$('shade').hidden)press(e.code||k,command,extra)
 }
 function release(source){
  const action=held.get(source)?.action;
  held.delete(source);
  if(action==='f'&&source.startsWith('touch:'))gust.pointerAim=null;
  if(action&&!stillHeld(action))gameKeyUp(action)
 }
 // Use logical commands, independently of any keyboard rebindings.
 // A second finger or a physical key may still own the same action.
 function touch(source,action,pressed,modify=false){
  const token='touch:'+source+':'+action;
  if(!pressed)return release(token);
  press(token,action,modify?{shiftKey:true}:undefined)
 }
 function cancelTouch(source){dropHolds('touch:'+source+':')}
 // Keep the stick direction in 'previous' until it crosses neutral. Its
 // continuous strength must not reassert a consumed arrival input.
 function releaseStick(key){release('pad:'+key)}
 // Rebuild logical holds without applying the viewer's button bindings.
 // Stick directions must still be consumed on the original room transfers.
 function replayPress(key,shiftKey,stick){
  held.set((stick?'pad:':'replay:')+key,{command:key,action:key});
  dispatch(key,{shiftKey})
 }
 function replayRelease(key,canceled){
  held.delete('replay:'+key);held.delete('pad:'+key);
  if(canceled)cancelAction(key);else gameKeyUp(key)
 }
 function up(e){release(e.code||e.key.toLowerCase())}
 function pause(){
  held.clear();previous.clear();neutral=true;repeatKey='';power=1;cancel()
  if(typeof handheld!=='undefined')handheld.cancel()
 }
 function blur(){
  runReplay.record('pause');
  focused=false;pause();roadItems.cancel();cancelGust();keys={};dest=null;holding=false
 }
 function cancelAction(k){
  if(k===' '){holding=false;roadItems.cancel()}
  if(k==='f')cancelGust();
  if(k==='u')fortEnemies.releaseBoomerang();
  keys[k]=false
 }
 function dropHolds(prefix){
  // Avoid firing a charged sword or launching a mushroom when a device
  // goes away. A key held on another device keeps ownership of the action.
  const lost=new Set();
  for(const [key,{action}] of held)if(key.startsWith(prefix)){
   lost.add(action);held.delete(key)
  }
  if(lost.has('f')&&prefix.startsWith('touch:'))gust.pointerAim=null;
  for(const k of lost)if(!stillHeld(k)){
   replayInput.cancel(k);cancelAction(k)
  }
 }
 function readPad(skip=null){
  // Keep the current controller when another one connects at a lower index.
  if(typeof navigator==='undefined')return null;
  let pads;
  try{pads=navigator.getGamepads?.()}catch{return null}
  if(!pads)return null;
  const live=p=>p&&p.connected!==false&&p.axes&&p.buttons&&p.index!==skip;
  if(connected!==null&&live(pads[connected]))return pads[connected];
  return Array.from(pads).find(live)
 }
 function selectPad(pad){
  // Hardware changes in the viewer must not cancel recorded stick holds.
  if(typeof runReplay!=='undefined'&&runReplay.child)return;
  const index=pad?.index??null;
  if(index===connected)return;
  if(connected!==null){
   dropHolds('pad:');
   previous.clear();neutral=true;power=1;repeatKey='';
   if(showPad)cancel()
  }else{
   dropHolds('touch:');
   if(typeof handheld!=='undefined')handheld.cancel()
  }
  // The connecting press can be held through neutral. Show the pad's
  // bindings immediately, while still waiting for a fresh gameplay press.
  connected=index;padMode=index!==null;status();
  if(typeof handheld!=='undefined')refresh()
 }
 function menu(k,repeat=false){
  if(editing){if(k==='x'||k==='i')cancel();return}
  if(k==='i')return journal();
  if(k==='x'){
   if(!$('invMap').hidden)$('invBack').click();
   else journal();
   return
  }
  if(k==='g'||k==='shift'){
   if($('savePrompt').open||$('pwaDialog').open)return;
   const tabs=Array.from($('invTabs').children);
   const i=tabs.findIndex(t=>t.getAttribute('aria-selected')==='true');
   tabs[(i+(k==='g'?-1:1)+tabs.length)%tabs.length].click();return
  }
  if(k==='e'||arrows.includes(k))inventoryKey(synthetic(k==='e'?'enter':k,{repeat}))
 }
 function stick(pad,i){
  let x=pad.axes[i]||0,z=pad.axes[i+1]||0;
  const length=Math.hypot(x,z);
  if(length<.23)return [0,0,0];
  if(Math.abs(x)<.16*length)x=0;
  if(Math.abs(z)<.16*length)z=0;
  const d=Math.hypot(x,z);
  return [x/d,z/d,Math.min(1,(length-.23)/.73)]
 }
 function chordFor(base){
  return Object.keys(secondary).find(k=>layout.chords[k]===base)
 }
 function modified(base){
  const k=chordFor(base);
  if(k==='u'&&fortEnemies.canThrow()||k==='j'&&canUseCape()||
     k==='l'&&dungeon.temple?.lantern||k==='n'&&fortRoute.canDig()||k==='c'&&flames.caneAvailable())return k;
  return base
 }
 function poll(ms){
  gust.stickAim=null;
  if(!focused)return;
  const pad=readPad();
  selectPad(pad);
  if(!pad)return;
  const now=new Set(),intro=$('introDialog')?.open,inMenu=intro||!$('shade').hidden;
  const buttons=inMenu?primary:layout.buttons;
  for(let i=0;i<primary.length+arrows.length;i++){
   const b=pad.buttons[i];
   if(b?.pressed||b?.value>.5||b>.5)now.add(buttons[i]||arrows[i-primary.length])
  }
  const [x,z,strength]=arrows.some(k=>now.has(k))?[0,0,0]:stick(pad,0);
  const [rx,rz]=stick(pad,2);
  if(strength&&(!inMenu&&!dialog?.select||strength>.21)){
   if(!inMenu&&!dialog?.select&&!flames.inPit){
    if(x)now.add(x<0?'a':'d');
    if(z)now.add(z<0?'w':'s')
   }else now.add(Math.abs(x)>Math.abs(z)?x<0?'arrowleft':'arrowright':z<0?'arrowup':'arrowdown')
  }
  if(neutral){neutral=now.size>0;return}
  if(!now.size&&!previous.size&&!rx&&!rz)return;
  if(now.size||rx||rz)usePad(true);
  for(const k of previous)if(!now.has(k))release('pad:'+k);
  const intent=[...now].filter(k=>!previous.has(k));
  previous=now;
  if(intro)return chapterIntro.pad(intent);
  const dir=[...now].find(k=>arrows.includes(k));
  if(dir!==repeatKey){repeatKey=dir;repeatAt=ms+365}
  if(inMenu&&editing&&showPad){
   if(intent.some(k=>arrows.includes(k)))return cancel();
   for(const k of intent){
    bindPad(primary.indexOf(k));
    if(!editing)break
   }
   return
  }
  if(inMenu&&dir&&ms>=repeatAt){menu(dir,true);repeatAt=ms+105}
  // Once Run has selected a tool chord it must not also charge the Boots.
  // Release a previously held modifier through the normal replay path.
  const chords=new Map();
  if(!inMenu&&now.has('shift')){
   for(const base of intent){
    const tool=modified(base);
    if(tool!==base)chords.set(base,tool)
   }
   if(chords.size)release('pad:shift')
  }
  // A modifier and a face button can arrive in the same frame.
  for(const k of ['shift','g','w','a','s','d',...arrows,'e','x','quick',' ','f','b','q','v','r','i']){
   if(!intent.includes(k)||k==='shift'&&chords.size)continue;
   if(inMenu)menu(k);
   // The USA question handler accepts Start as well as A. Keep the
   // mapped inventory action everywhere else, including number pickers.
   else press('pad:'+k,k==='i'&&dialog?.id==='choice'?'enter':chords.get(k)??k);
   if(editing||inMenu===$('shade').hidden)return
  }
  power=1;
  if(inMenu||sequence)return;
  if(strength){
   power=.35+.65*strength;
   for(const [k,value] of [['a',-x],['d',x],['w',-z],['s',z]]){
    if(value>0&&held.has('pad:'+k)&&keys[k]!==value){
     runReplay.record('axis',k,value);keys[k]=value
    }
   }
  }
  if((rx||rz)&&(gust.active||inLily()))gust.stickAim=hero.rotation.y=Math.atan2(rx,rz)
 }
 window.addEventListener('pointerdown',e=>useTouch(e.pointerType==='touch'),true);
 window.addEventListener('focus',()=>{focused=true;selectPad(readPad())});
 window.addEventListener('gamepadconnected',e=>{if(connected===null)selectPad(e.gamepad)});
 window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===connected)selectPad(readPad(connected))});
 return {init,down,up,blur,poll,pause,cancel,refresh,hint,keyName,padName,promptName,interactName,tag,stillHeld,releaseStick,modifier,touch,cancelTouch,panel,openBindings:()=>panel(padMode),
  get usingTouch(){return touchControls()},
  readPad,replayPress,replayRelease,stickHeld:key=>held.has('pad:'+key),replayPower:value=>{power=value},
  get speed(){return power},get usingPad(){return padMode},get connected(){return connected!==null}}
})();
