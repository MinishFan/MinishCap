'use strict';
// A chapter is a sequence of blocking actions separated by playable checkpoints.
// Script positions remain in GBA pixels until placed in the scene.
const Z='Zelda',S='Master Smith',K='King Daltus',M='Minister Potho',E='Ezlo',Vt='Vaati';
const ops=(name,op)=>source.commands[name].filter(a=>a[0]===op).map(a=>a.slice(1));
const moves=name=>ops(name,'MoveTo'),spots=name=>ops(name,'SetEntityPositionRelative'),regions=name=>ops(name,'CheckPlayerInRegion');
const lines=name=>source.commands[name].filter(a=>/Message/.test(a[0])&&String(a[1]).startsWith('TEXT_')).map(a=>a[2]);
const fromCast=name=>{let e=cartridge.actors.find(o=>o.script===name)||source.cast.find(o=>o.script===name);return [e.x,e.y]};
const chase=spots('ZeldaOutsideLinksHouse'),stops=spots('ZeldaIntroTown'),townMoves=moves('ZeldaIntroTown'),ezRegions=regions('Npc4EEzloCutscene');
let tiny=false,inputSerial=0,maidVisits=0;
// eslint-disable-next-line no-unassigned-vars -- castle-road.js and castle.js assign minister when staging the court.
let zelda,smith,ezlo,capGround,prince,minister,vaati,scrub,nut,stage=0,sequence=null,action=null,dialog=null,ack=false,shield=false,blade=false,cap=false,phase=0,flash=0;
function placeAt(o,x,y,h=.04){o.position.set(x/16,h+groundHeight(x/16,y/16),y/16);return o}
function face(o,other){o.rotation.y=Math.atan2(other.position.x-o.position.x,other.position.z-o.position.z)}
function wait(frames){return {duration:frames/60}}
function motion(o,[x,y],speed=1,hop=0){
 const start=o.position.clone(),finish=new V(x/16,start.y,y/16),delta=finish.clone().sub(start);
 const grounded=o===hero||!!o.userData?.name;
 const base=grounded?groundHeight(start.x,start.z):0;
 if(o.rotation)o.rotation.y=Math.atan2(delta.x,delta.z);
 return {duration:Math.max(.025,delta.length()*16/(speed*60)),step(t){
 o.position.lerpVectors(start,finish,t);
 if(grounded)o.position.y+=groundHeight(o.position.x,o.position.z)-base;
 if(o.rotation&&hop)o.position.y+=sin(pi*t)*hop
 }}
}
function* follow(o,points,speed=1){for(let pt of points)yield motion(o,pt,speed)}
function* pan(x,y,time){
 let point={position:(aim?.position||hero.position).clone()};aim=point;
 let move=motion(point,[x,y]);move.duration=time;yield move
}
function* fadeTo(id,x,y,stageActors){
 yield {duration:.27,step(t){$('curtain').style.opacity=t}};
 sceneFor(id,x,y);stageActors?.();
 if(id==='bed'&&stage===0||id==='guest'){
  // The LA bed clip faces along local X. The free side of both beds is west.
  hero.rotation.y=pi/2;original.scale.z=-original.scale.x;
  hero.position.y=.13;cue(hero,'ev_sleep_lp',null,0,0)
 }
 yield {duration:.31,step(t){$('curtain').style.opacity=1-t}}
}
function* wakeUp(landing){
 cue(hero,'ev_wakeup_st','ev_wakeup_lp');
 yield wait(70);
 cue(hero,'ev_outbed',null,0,.033);
 yield wait(85);
 // Transfer the clip's final hip translation into the gameplay root once.
 hero.position.x-=1.49*original.scale.x;hero.position.y=.04;
 original.scale.z=original.scale.x;hero.rotation.y=-pi/2;
 release(hero);selectMotion(hero.animation,'idle_bare',0);
 yield motion(hero,landing,1.3)
}
// USA shoulder-button glyphs stand for different actions in different
// lessons. Resolve those actions on display, leaving the ROM text intact.
function dialogueControls(raw,id){
 switch(id){
  case '5:16':
   return raw.replace('equip it to either\n{Key:A} or {Key:B}','equip it,\nthen press {Key:Quick}');
  case '5:17':
   return raw.replace('Set it to {Key:A} or {Key:B}','Equip it for {Key:Quick}');
  case '5:80':
   return raw.replace('Press Up or Down on {Key:Dpad}','Use the floor buttons');
  case '5:81':
   return raw.replace('and then {Key:Left} or {Key:Right}','and choose Dungeon map');
  case '11:50':
   return raw.replace('to grab it, then press {Key:DDown} to pull.', 'to grab it and pull.');
  case '11:51':
   return raw.replace('Once you take hold of something with\n{Key:Right}, use {Key:Dpad} to', 'Stand in front of it and press\n{Key:Right} to')
    .replace(' or {Color:Blue}pull', ' or {Key:Pull} to {Color:Blue}pull');
  case '11:59':case '34:2':case '34:3':
   return raw.replaceAll('{Key:Right}','{Key:Resize}');
  case '16:94':
   return raw.replace('and then {Key:Left} or\n{Key:Right} to open the map.', 'and choose\nWorld map.');
  case '16:99':
   return raw.replace('{Key:Right}','{Key:Roll}').replace('choose SAVE from the {Color:Blue}Items\nscreen{Color:White} or the {Color:Blue}Quest Status screen{Color:White}.',
    'choose {Color:Blue}Export save{Color:White} from\nthe {Color:Blue}Chapters{Color:White} tab.');
  case '18:4':
   return raw.replace('Use {Key:Dpad} to choose a {Color:Red}Kinstone piece{Color:White},\nand press {Key:A} to',
    'Choose {Color:Red}Fuse{Color:White} for your Kinstone piece\nand {Key:Confirm} to');
  case '44:34':
   return raw.replace('{Key:Right}','{Key:Quick}');
  case '70:36':case '70:100':
   return raw.replace('{Key:Right}','{Key:Roll}');
  default:return raw
 }
}
function dialogueBinding(token){
 if(token==='Dpad')return gameControls.usingTouch?'the D-pad':gameControls.usingPad?'the left stick':'the arrow keys';
 if(token==='Pull')return gameControls.usingTouch?'Pull':gameControls.promptName('e',true);
 if(token==='Confirm')return gameControls.usingTouch?'tap it':'press '+gameControls.interactName();
 if(token==='Left'&&gameControls.usingTouch)return 'Fuse';
 const action={Left:'fuse',Right:'e',A:'e',B:' ',Resize:'r',Roll:'x',Quick:'quick',START:'i',SELECT:'q'}[token];
 return action?gameControls.promptName(action):token
}
function refreshDialogBindings(){
 if(!dialog)return;
 for(const tag of $('speech').querySelectorAll('[data-dialog-key]'))tag.textContent=dialogueBinding(tag.dataset.dialogKey)
}
function* textPages(name,group,number,amount,amount2){
 let raw=source.groups[group][number];if(!raw)throw Error('Missing message '+group+'/'+number);
 if(amount!==undefined)raw=raw.replaceAll('{Var:1}',String(amount));
 if(amount2!==undefined)raw=raw.replaceAll('{Var:2}',String(amount2));
 if(group===6)raw=raw.replace(/\{Symbol:(07|08|09|0A)\}/g,(_,s)=>({'07':'↑','08':'↓','09':'←','0A':'→'}[s]));
 let links=Array.from(raw.matchAll(/\{07:([\dA-F]{2}):([\dA-F]{2})\}/gi));
 // The USA answer controls live in the current string or a linked
 // labels-only string. They are buttons, never another page of prose.
 const enquiry=raw.includes('{Choice:')||links.some(([,g,n])=>
  source.groups[parseInt(g,16)]?.[parseInt(n,16)]?.trimStart().startsWith('{Choice:'));
 if(raw.includes('{Choice:'))raw=raw.split('{Choice:')[0].trimEnd();
 const clean=dialogueControls(raw,group+':'+number).replaceAll('{Player}','Link')
  .replace(/\{(?!Color:|Key:)[^}]+\}/g,'').trim();
 let color='White',rows=clean.split('\n').map(s=>s.split(/(\{Color:\w+\})/).map(piece=>{
 if(piece.startsWith('{Color:')){color=piece.slice(7,-1);return ''}
 return '<span class="ink'+color+'">'+piece.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</span>'
 }).join(''));
 if(clean||!enquiry)while(rows.length){
  // Resolve each page when reached, including a device change between
  // pages. Keyboard bindings may contain punctuation such as < and &.
  const html=rows.splice(0,2).join('<br>').replace(/\{Key:(\w+)\}|\b(?:START|SELECT)\b/g,(word,key)=>{
   const token=key||word;
   const text=dialogueBinding(token).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
   return '<span data-dialog-key="'+token+'">'+text+'</span>'
  });
  yield {speaker:name,html,id:group+':'+number,question:enquiry&&!rows.length}
 }
 for(let link of links)if(!(group===16&&number===4))yield* textPages(name,parseInt(link[1],16),parseInt(link[2],16),amount,amount2)
}
function* speak(who,...ids){for(let id of ids)yield* textPages(who,16,id)}
function* fair(who,...ids){for(let id of ids)yield* textPages(who,37,id)}
function* hat(...ids){for(let id of ids)yield* textPages(E,17,id)}
function* item(id,model,amount,display){
 sound(2);hero.rotation.y=0;
 const key=model||(id===53?'PicoriHilt':id===91?'ItemGuardianAcorn':id===13?'ItemShield':id===71?'ItemDungeonMap':'ItemSwordLv1');
 const gift=display||asset(key,hero,0,.24,id===53?1.02:key==='ItemSwordLv1'?1.09:.9,1.8);
 gift.userData.award=true;
 gift.rotation.x=-.87;
 const turn=id===53?-.92:key==='ItemSwordLv1'?-.57:0;
 const size=gift.scale.x;
 gift.visible=false;
 cue(hero,'item_get_st','item_get_lp');
 // Keep the award in Link's local space while the hands rise toward it.
 yield {duration:hero.animation.clip.frames/60,step(t){
  const u=Math.min(1,Math.max(0,(t-.48)/.52));
  gift.visible=u>0;
  gift.scale.setScalar(size*u);
  gift.position.y=1.55+u*.88+.21*sin(pi*u);
  // Present the broken edge above Link's raised hand, clear of the king.
  if(id===53)gift.position.x=.54*u;
  gift.rotation.z=turn+(1-u)*pi
 }};
 if(id===53)active.userData.picoriHilt=true;
 if(id===64||id===65){
  soundtrack.cue(soundtrack.element);yield* shrineElementLight(gift,id===65)
 }
 if(id===66)yield* templeBoss.light(gift);
 if(id===67)yield* gyorg.light(gift);
 yield* textPages('Link',5,id,amount);
 gift.removeFromParent();
 cue(hero,'item_get_ed',null,.32);
 yield {duration:.32};
 if(id===64||id===65)soundtrack.cue(soundtrack.track(room))
}
// A timed hand motion can share the script clock without taking over
// movement, enemies or room triggers. Only its follow-up (e.g. an award
// or a flight) gets the usual cutscene lock.
let movingTool=null;
function useMovingTool(gen){
 if(sequence||movingTool)return;
 roadItems.cancel();cancelGust();
 movingTool=gen;pump(0)
}
function stopMovingTool(){
 if(!movingTool)return;
 movingTool.return();movingTool=action=null;
 if(/^(shovel|bottle_swing|ocarina_)/.test(hero.animation.name))release(hero)
}
function begin(gen){
 if(sequence)return;
 stopMovingTool();
 roadItems.cancel();cancelGust();
 if(heldStone){launchRock(true);release(hero)}
 dest=null;keys={};sequence=gen;pump(0)
}
function pump(dt){
 if(!sequence&&!movingTool)return;
 if(action?.key&&action.serial===inputSerial)return;
 const previous=dialog;
 if(dialog){if(!ack)return;ack=false;dialog=null;$('dialog').hidden=true;sound(0)}
 if(action){
 action.elapsed+=dt;action.step?.(Math.min(1,action.elapsed/action.duration),dt);
 if(action.elapsed<action.duration)return;
 action=null
 }
 const result=(sequence||movingTool).next();
 if(movingTool&&result.done){
  movingTool=null;
  if(result.value)begin(result.value);
  return
 }
 if(result.done){sequence=null;dest=result.value?.walkTo??null;keys={};return}
 let a=result.value;
 if(previous?.question&&a.id==='choice'){
  a.prompt=previous.html;a.select(0)
 }
 if(a.speaker){
  dialog=a;$('speaker').textContent=a.speaker;$('speech').innerHTML=a.html;
  $('dialog').hidden=false;a.mount?.()
 }
 else{action=a;action.elapsed=0;if(a.key){action.serial=inputSerial;note('Press any key or tap to wake up')}}
}
function setGoal(n,label,x,y,auto=true,r=1.44){
 stage=n;goal={label,x:x/16,z:y/16,auto,r};aim=null;
 shield=n>=12&&!dungeon.town?.shieldThief&&dungeon.road?.goronTimer===undefined;blade=n>=18;cap=n>=26;equip();hud();saveGame()
}
function princess(x,y){
 const p=actor(Z,'Zelda',x,y,1.68);
 if(room==='town'&&stage<12){p.userData.contactRadius=.74;journeyLocks.push(p)}
 return p
}
function npc(o,gen){
 if((room==='town'||room==='returnTown')&&['Brocco','BeedleIntro','PinaIntro','Pina'].includes(o.userData.script)){
  o.userData.stall=true;
 }
 o.userData.talk=gen;return o
}
// A portal changes Link's size in the existing room. Keep each actor's
// current position and stock, and refresh only the size-dependent parts.
function bindPlayerSize(o,refresh){
 o.userData.onPlayerResize=refresh;
 refresh()
}
function fullSizeNpc(o,gen){
 bindPlayerSize(o,()=>npc(o,!tiny&&o.visible?gen:null))
}
// Old saves can occupy a vendor, Epona or the milk cart. Only correct
// a blocked market position, after all actors and terrain are in place.
function restoreMarketPosition(){
 const {x,z}=hero.position;
 if(valid(x,z))return;
 for(const o of journeyLocks){
  if(!(o.userData.stall||o.userData.milkStand||o.userData.marketDisplay)||!o.visible)continue;
  const p=o.position;
  if(abs(p.x-x)<.49&&abs(p.z-z)<.49&&valid(x,p.z-.75)){
   placeAt(hero,x*16,p.z*16-12);return
  }
 }
}
function makeHome(intro){
 smith=actor(S,'MasterSmith',...(intro?[184,80]:fromCast('SmithIntro2')),1.62);
 zelda=princess(...(intro?[22,96]:fromCast('ZeldaTalkToSmith')));
 face(smith,zelda);face(zelda,smith)
}
function* opening(){
 sceneFor('field',576,376);hero.visible=false;
 let route=moves('ZeldaMoveToLinksHouse'),start=spots('IntroCameraTarget')[0];
 aim={position:new V(start[0]/16,0,start[1]/16)};focus.copy(aim.position);
 zelda=princess(...spots('ZeldaMoveToLinksHouse')[0]);
 yield wait(ops('IntroCameraTarget','Wait')[1][0]);
 let tracking=motion(aim,moves('IntroCameraTarget')[0],.5),run=motion(zelda,route[0],.75);
 yield {duration:run.duration,step(t){run.step(t);tracking.step(Math.min(1,t*run.duration/tracking.duration))}};
 yield* follow(zelda,route.slice(1,4),.75);aim=zelda;
 yield* follow(zelda,route.slice(4,6),.75);yield motion(zelda,route[6],.5);yield motion(zelda,route[7],.75);
 yield wait(30);yield motion(zelda,route[8],.75);
 yield* fadeTo('smith',40,96,()=>{hero.visible=false;makeHome(true)});
 yield motion(zelda,moves('ZeldaIntro')[0],.75);face(smith,zelda);
 yield* speak(Z,lines('ZeldaIntro')[0]);yield wait(30);yield* speak(S,lines('SmithIntro')[0]);yield* speak(Z,lines('ZeldaIntro')[1]);
 yield motion(smith,moves('SmithIntro')[0],.64);face(smith,zelda);cueOnce(smith,'call');yield* speak(S,lines('SmithIntro')[1]);
 yield* fadeTo('bed',144,50);yield wait(30);
 yield* speak(S,...lines('PlayerIntro'));yield wait(60);
 yield* wakeUp([93,72]);hero.rotation.y=0;
 setGoal(1,...homeTask(1),false)
}
// HouseInteriors2 rooms 21 and 16 use the same north stair in both
// directions. The hall and workshop instead share an east/west seam.
function visitingHome(){return stage===187||!!dungeon.elderReported}
// HouseInteriors2 21 loads the one-shot bed script at 0x08009dec only
// while Link has Ezlo. CheckPlayerInRegion excludes the low pixel edges.
function bedroomRest(x,z){
 if(room!=='bed'||!cap||things.askedToRest||tiny||rolling||slash||roadItems.holding)return;
 const u=Math.floor(x*16),v=Math.floor(z*16);
 if(u>112&&u<=208&&v>32&&v<=80)begin(restWithEzlo())
}
function* restWithEzlo(){
 things.askedToRest=true;
 yield wait(8);
 yield* textPages(E,50,7);
 if(!(yield* roadChoice()))return yield* textPages(E,50,8);
 // PlayerWakeAfterRest is separate from the prologue. Preserve the active
 // quest, use the sleep rig and restore the worn bonnet on waking.
 yield {duration:.42,step(t){$('curtain').style.opacity=t}};
 placeAt(hero,144,56,.13);
 hero.rotation.y=pi/2;original.scale.z=-original.scale.x;
 companion.visible=false;cue(hero,'ev_sleep_lp',null,0,0);
 hp=maxHearts();hud();yield wait(30);
 yield {duration:.42,step(t){$('curtain').style.opacity=1-t}};
 yield* wakeUp([93,72]);hero.rotation.y=0;companion.visible=true;
 yield wait(30);yield* textPages(E,50,9);
 saveGame()
}
function homeTask(n){
 if(room==='bed')return ['Take the stairs',88,24];
 if(room==='smith')return [visitingHome()?'Return to the hall':'Follow Zelda out',4,88];
 return n<3?['Find Master Smith',236,88]:['Head outside',120,156]
}
function homeExit(x,z){
 const u=Math.floor(x*16),v=Math.floor(z*16);
 // scroll.c IsPosInTransitionRect includes both six-pixel limits.
 if(room!=='smith'&&abs(u-88)<=6&&abs(v-24)<=6)return room==='bed'?'hall':'bed';
 if(room==='hall'&&!homeDoorClosed()&&u>=112&&u<128&&v>=154)return 'field';
 if(v>=80&&v<96){
  if(room==='hall'&&u>=234)return 'smith';
  if(room==='smith'&&u<=6)return 'hall'
 }
}
// HouseInteriors2, room 17. SPECIAL_CHEST checks a 6px half-extent
// against the full-size player's north probe, 18px ahead of his feet.
function smithChestFront(){
 const p=hero.position;
 return !tiny&&p.x*16>=82&&p.x*16<94&&p.z*16>=52&&p.z*16<64
}
function tapSmithChest(e){
 const chest=things.smithChest,p=chest.position;
 const [x,y]=project(p.x,p.y+.4,p.z);
 if(hypot(e.clientX-x,e.clientY-y)>innerWidth*camera.zoom/(camera.right*3))return false;
 if(smithChestFront()){
  hero.rotation.y=pi;begin(chest.userData.talk())
 }else dest={x:p.x,z:p.z+18/16,facing:pi};
 return true
}
function* openSmithChest(chest){
 if(dungeon.smithChest)return;
 sound(3);
 yield {duration:.42,step(t){chest.setOpen(t)}};
 // Local flag 0x16 belongs to bank 2, separate from Deepwood's flags.
 dungeon.smithChest=true;delete things.smithChest;
 yield* reward(0x56);
 hud();saveGame()
}
function smithAfterDelivery(){
 if(visitingHome()){
  // SmithAtLinksHouse calls sub_0806622C. After departure the dialogue
  // table is indexed by global progress minus two, bounded at zero.
  const progress=stage===187?9:townRoute.progress();
  const message=[1,1,2,3,4,5,6,6][Math.max(0,Math.min(7,progress-2))];
  smith=actor(S,'MasterSmith',184,96,1.62);npc(smith,()=>textPages(S,50,message));
  if(typeof fuserRooms!=='undefined')fuserRooms.populate();
  return
 }
 // A save made before leaving the workshop resumes at the last MoveTo
 // in SmithIntro2. A later visit still starts at the room-list mark.
 const mark=stage===3?moves('SmithIntro2').at(-1):fromCast('SmithIntro2');
 smith=actor(S,'MasterSmith',...mark,1.62);smith.rotation.y=-pi/2;
 npc(smith,()=>speak(S,14))
}
function guardHomeArrival(){
 // Both stair arrivals face the same north trigger. Consume only the
 // direction back across the seam, keeping sideways movement available.
 const p=hero.position;
 if(room!=='smith'&&p.z<3&&p.x>=5&&p.x<6)gameControls.releaseStick('w');
 if(room==='hall'&&p.x>=13)gameControls.releaseStick('d');
 if(room==='smith'&&p.x<2)gameControls.releaseStick('a')
}
function resumeHome(){
 const p=hero.position;
 if(room==='smith')smithAfterDelivery();
 // Earlier checkpoints used a southeast storage box as the stairs,
 // landed beside the other box, or left Link inside the workshop jamb.
 const oldHall=homeDoorClosed()&&(p.z>=8||p.x*16===56&&p.z*16===50);
 if(!valid(p.x,p.z)||homeExit(p.x,p.z)||oldHall){
  const pos=room==='bed'?[93,72]:room==='smith'?moves('PlayerMoveToSmith').at(-1):stage===2?[88,40]:[218,88];
  placeAt(hero,...pos)
 }
 guardHomeArrival();
 const [label,x,y]=homeTask(stage);
 return {label,x:x/16,z:y/16,auto:false}
}
function* homePassage(to){
 if(to==='bed'||room==='bed'){
  yield* fadeTo(to,88,40);
  const n=Math.max(stage,2);
  setGoal(n,...homeTask(n),false)
 }else if(visitingHome()&&to==='field'){
  yield* fadeTo('field',656,412,populateJourney);
  gameControls.releaseStick('w');journeyGoal()
 }else if((stage===4||visitingHome())&&to!=='field'){
  // Smith already gave the sword. A return visit must not replay it
  // or make Zelda leave the building again.
  yield* fadeTo(to,to==='smith'?8:218,88,to==='smith'?smithAfterDelivery:null);
  setGoal(stage,...homeTask(stage),false)
 }else yield* events[stage]();
 if(homeMasks)guardHomeArrival()
}
function* homeVisit(){
 yield* fadeTo('smith',8,88,()=>makeHome(false));
 yield* follow(hero,moves('PlayerMoveToSmith').slice(0,2),.75);face(hero,smith);
 yield motion(smith,moves('SmithIntro2')[0]);face(smith,hero);
 yield* speak(S,9);yield motion(hero,moves('PlayerMoveToSmith')[2],.75);face(zelda,hero);
 yield* speak(Z,10);yield* speak(S,11);
 yield* follow(smith,moves('SmithIntro2').slice(1));face(smith,hero);
 cue(smith,'give');yield* item(52);release(smith);yield* speak(S,12);yield* speak(Z,13);
 yield* follow(zelda,moves('ZeldaTalkToSmith'));retireActor(zelda);
 npc(smith,()=>speak(S,14));setGoal(3,...homeTask(3),false)
}
function* leaveHome(){
 yield* fadeTo('hall',218,88,()=>{zelda=princess(171,96)});
 yield* follow(zelda,moves('ZeldaLeaveLinksHouse'));retireActor(zelda);
 setGoal(4,...homeTask(4),false)
}
function* outside(){
 yield* fadeTo('field',656,412,()=>{zelda=princess(...chase[0])});aim=zelda;
 yield wait(25);yield* speak(Z,lines('ZeldaOutsideLinksHouse')[0]);setGoal(5,'Catch up with Zelda',...regions('ZeldaOutsideLinksHouse')[0].slice(0,2),true,2.1)
}
function* lead(n){
 let pos=chase[n-5];yield* speak(Z,lines('ZeldaOutsideLinksHouse')[n-4]);
 if(n<7){yield motion(zelda,[pos[0],pos[1]-96],1.5);yield motion(zelda,chase[n-4],1.5);zelda.rotation.y=0;
 setGoal(n+1,n===5?'Between the trees':'Follow Zelda north',...chase[n-4]);return}
 yield motion(zelda,[488,4],1.5);yield* festival()
}
// The delayed actor list includes two placements for each child who moves
// after the drawing. Match by role and type, never by order in the scene.
function festivalRole(a){
 const t=a.type;
 switch(a.script){
  case 'GuardIntro':return ['Guard','CastleGuard',29];
  case 'Brocco':return ['Brocco','FestivalBrocco',16];
  case 'BeedleIntro':return ['Beedle','FestivalBeedle',17];
  case 'PinaIntro':return ['Pina','FestivalPina',18];
  case 'PercyIntro':return ['Percy','FestivalPercy',25];
  case 'WindtribespeopleIntro':return ['Traveler','FestivalTraveler'+a.type2,a.type2===9?39:27];
  case 'KidIntro1':case 'KidIntro2':case 'KidIntro3':
   return ['Child','FestivalKid'+t,({0:15,4:14,6:20,7:19,8:30})[t]];
  case 'TownsperonIntro':
   return [t===1?'Storyteller':'Townsfolk',t===1?'FestivalStoryteller':'FestivalTown'+t,cartridge.townText[t]&255]
 }
}
function populate(){
 for(const a of cartridge.actors){
  const role=festivalRole(a);
  if(!role)continue;
  const [name,key,id]=role;
  const p=key==='CastleGuard'?soldier(a):actor(name,key,a.x,a.y,name==='Child'?1.04:1.38);
  p.userData.script=a.script;p.userData.rom=a.addr;
  if(name==='Child'||a.script==='TownsperonIntro'||name==='Traveler')p.rotation.y=(4-a.paramD)*pi/4;
  if(a.script==='KidIntro2'||a.script==='KidIntro3')p.visible=(a.script==='KidIntro3')===shield;
  // Both placements remain registered. The raffle swaps visibility and
  // the corresponding collision without reloading the festival.
  p.userData.contactRadius=name==='Child'?.63:.74;
  journeyLocks.push(p);
  npc(p,function*(){
   face(p,hero);
   // Labelled "Child" and "Townsfolk" actors can stand side by side.
   for(const page of fair(name,name==='Pina'&&shield?31:id))yield {...page,actor:p}
  })
 }
}
function* festival(){
 yield* fadeTo('town',...spots('PlayerIntro1')[0],()=>{
  populate();zelda=princess(...stops[0])
 });
 const views=spots('Npc4EIntroTown');
 aim={position:new V(views[0][0]/16,0,views[0][1]/16)};focus.copy(aim.position);
 yield* pan(...views[1],1.42);yield wait(100);yield* pan(...views[2],1.65);aim=null;
 face(hero,zelda);face(zelda,hero);yield* fair(Z,1);yield motion(zelda,townMoves[0],2);yield* townStop(8)
}
function* townStop(n){
 // Stay in the opening between the two stands until clear of the stalls.
 if(n===8)yield motion(zelda,[184,664],2);
 yield motion(zelda,stops[n-7],2);zelda.rotation.y=n===10?pi/2:pi;
 setGoal(n,['Find the storyteller','Catch up with Zelda','Follow Zelda east','Talk to Zelda at the drawing'][n-8],...stops[n-7],n!==11,1.52)
}
function* fairStop(n){
 yield motion(hero,moves('PlayerIntro'+(n-6))[0]);face(zelda,hero);face(hero,zelda);
 yield* fair(Z,lines('Npc4EIntroTown')[n-7]);yield* follow(zelda,n===8?townMoves.slice(1,4):[townMoves[n-5]],2);
 yield* townStop(n+1)
}
function* announceRaffle(host){
 // Use Pina's animated hand socket and the supplied Sea Lily's Bell.
 // Npc4EIntroTown waits 30 frames, then shows Link's reaction for 60.
 const hand=host.animation.bones.find(b=>b.name==='attach_R'),grip=group(hand);
 const bell=asset('DarkBell',grip,0,0,.42,-.39),swing=new T.Quaternion(),axis=new V(0,0,1);
 bell.name='Raffle bell';host.rotation.y=0;
 cue(host,'ring',null,1.5);sound('bell');
 function shake(){
  const f=host.animation.frame;
  hand.getWorldQuaternion(grip.quaternion).invert();
  grip.quaternion.multiply(swing.setFromAxisAngle(axis,-1.67+.78*cos(f*pi/6)))
 }
 yield {...wait(30),step:shake};
 hero.rotation.y=pi;
 yield {...wait(60),step:shake,exclamation:true};
 grip.removeFromParent();release(host)
}
function* raffle(){
 const p='Pina',host=people.find(o=>o.userData.script==='PinaIntro');
 yield* announceRaffle(host);
 yield* speak(p,33);yield motion(hero,moves('PlayerIntro5')[0]);hero.rotation.y=pi;
 const [x,y]=spots('Npc4EIntroTown').at(-1);
 aim={position:new V(x/16,0,y/16)};
 const prizes=['ItemHeartPiece','ItemRupeeBlue','ItemShield'].map((key,i)=>{
 const prop=asset(key,active,14+i,37.5,.86,.82+groundBase(15,37.5));prop.visible=false;return prop
 });
 for(let id of lines('Npc4EIntroTown').filter(id=>id>=34&&id<=38)){
 if(id>=35&&id<=37){let prop=prizes[id-35];prop.visible=true;sound(3);
 yield {duration:.5,step(t){prop.position.y=.82+groundBase(15,37.5)+sin(t*pi)*.38;prop.rotation.y=2*pi*t}}}
 yield* speak(p,id)
 }
 yield motion(zelda,[256,624],.36);cue(zelda,'exciting');yield* speak(Z,39);yield* speak(p,40);yield* speak(Z,41);yield* speak(p,42);
 prizes[2].removeFromParent();
 release(zelda);yield motion(zelda,stops[4],.36);face(zelda,hero);face(hero,zelda);
 // cutsceneMiscObject.c removes the heart and gem as Pina puts them away.
 for(const prize of prizes.slice(0,2)){prize.removeFromParent();yield wait(30)}
 yield {...wait(60),exclamation:true};
 yield* speak(Z,43);shield=true;equip();
 cue(host,'applause');yield* item(13);release(host);
 hero.rotation.y=pi/2;cue(hero,'shield_st','shield_lp');yield wait(79);
 hero.rotation.y=-pi/2;cue(hero,'shieldhit','shield_lp');yield wait(88);
 cue(hero,'shield_ed');yield wait(16);yield* speak(Z,44);
 for(let p of people){
 if(p.userData.script==='KidIntro2')p.visible=false;
 if(p.userData.script==='KidIntro3')p.visible=true
 }
 journeyLocks=journeyLocks.filter(p=>p!==zelda);
 escortZelda();setGoal(12,'Leave town to the north',200,14)
}
function* assembly(){
 let cast;
 yield* fadeTo('council',216,152,()=>{cast=assemblyCast(false);aim=cast.king});
 const {king,guards,step}=cast;
 yield motion(hero,moves('PlayerEnters')[0]);face(smith,hero);cue(smith,'surprise_st');yield* speak(S,91);
 yield relativeMarch(king,0,step);
 yield* speak(K,80);yield* speak(S,81);yield* speak(K,82);
 // The native startled clip already includes Potho's hop.
 minister.rotation.y=pi/2;cue(minister,'surprise_st','surprise_lp');yield wait(41);
 yield* speak(M,83);king.rotation.y=-pi/2;
 yield* speak(K,84);king.rotation.y=minister.rotation.y=0;cue(minister,'surprise_ed');
 yield* speak(S,85);yield motion(hero,moves('PlayerEnters')[1]);hero.rotation.y=pi;
 yield* speak(K,86);cue(hero,'ev_yes');yield wait(50);yield* item(53);blade=true;equip();yield* item(1);
 cue(king,'order_st','order_lp');yield* speak(K,87);
 yield* dismissGuards(guards);release(king);yield* speak(K,88);
 yield motion(smith,moves('SmithAtAssembly')[0]);yield* speak(S,89);yield* item(71);
 yield {speaker:'Map of Hyrule',html:mapGraphic(false),id:'map'};
 yield* speak(K,92);
 setGoal(18,...castleDeparture.objective(),false)
}
function* returnRoad(){
 yield* earlyRoadEntry()
}
// TABIDACHI before the Gust Jar. The festival road is closed. The two
// open seams meet Lon Lon Ranch at its northwest and southern edges.
const earlyRoadStage={castleNorth:19,ranch:20,east:22,center:22,south:22};
function earlyRoadSpawn(id=room){
 const entry=sanctuaryROM.exits.castleGarden.find(e=>e.to==='castleNorth');
 return {castleNorth:[entry.tx,entry.ty],ranch:[10,152],east:[312,10],
  center:[248,12],south:[168,12],field:[488,22],returnTown:[504,28]}[id]
}
function earlyRoadActors(){
 const src=room==='castleNorth'?sanctuaryROM:room==='ranch'?wildROM:crenelROM;
 if(room==='castleNorth'||room==='ranch')earlyTownRoadblock();
 if(room==='ranch'){
  wildArt.moving(room);bootsQuest.populate();
  spawnSplitStones(wildROM.tileEntities.ranch)
 }
 if(room==='castleNorth')spawnSplitStones(sanctuaryROM.tileEntities.castleNorth);
 for(const e of src.tileEntities[room]||[])if(e.type===5){
  roadPoint('Read sign',16*(e.paramC%64)+8,16*(e.paramC>>6)+8,()=>textPages('Sign',e.paramD>>8,e.paramD&255))
 }
 // roomInit.c substitutes the smaller eastern roster and worksite only
 // after the shrine. Keep the pre-Jar Octoroks and fourth Acro-Bandit.
 roadEnemies.spawn(room==='east'?crenelROM.firstEastEnemies:src.entities[room])
}
function earlyRoadObjective(){
 const x=hero.position.x*16,y=hero.position.z*16;
 if(room==='castleNorth'){
  if(x<944&&[38,39,40,41].every(row=>groundCodes[row*W+59]===29))
   return ['Cut the small trees southeast of the castle',952,632];
  return ['Head east to Lon Lon Ranch',1004,632]
 }
 if(room==='ranch')return ['Go south to the Eastern Hills',312,956];
 if(room==='east'){
  if(x<224&&y>=144&&y<352)return ['Go up the western steps',152,124];
  if(y<192)return ['Descend the eastern steps toward the bridge',280,200];
  if(x<256&&y>352&&roomRocks.has(27*W+16))return ['Lift and throw a rock to open the path',264,440];
  return ['Cross the bridge to Minish Woods',476,424]
 }
 return ['Return north toward the bridge',room==='south'?168:248,4]
}
function earlyRoadGoal(save=false){
 const [label,x,y]=earlyRoadObjective();
 if(save)return setGoal(stage,label,x,y,false);
 if(goal?.label===label&&goal.x===x/16&&goal.z===y/16&&!goal.auto)return;
 goal={label,x:x/16,z:y/16,auto:false};hud()
}
function* earlyRoadEntry(to='castleNorth',x,y,direction=4){
 if(x===undefined)[x,y]=earlyRoadSpawn(to);
 stopRoll();
 yield* fadeTo(to,x,y,()=>{
  stage=earlyRoadStage[to];hero.rotation.y=pi-direction*pi/4;
  earlyRoadActors()
 });
 earlyRoadGoal(true)
}
function earlyRoadUpdate(dt){
 const x=hero.position.x*16,y=hero.position.z*16;
 if(room==='castleNorth'){
  const e=sanctuaryROM.exits.castleNorth.find(e=>e.to==='castleGarden'&&e.rx);
  if(abs(x-e.x)<e.rx&&abs(y-e.y)<e.ry)return begin(castleDeparture.enter(e))
 }
 if(room==='ranch')bootsQuest.update(dt);
 if(room==='east'){
  const e=crenelROM.exits.east.find(e=>e.to==='woods');
  if(roadBorder(e.shape,x,y)){stopRoll();return begin(woods(e.tx,y))}
 }
 for(const seams of [wildROM.seams,crenelROM.seams])for(const e of seams[room]||[]){
  if(!earlyRoadStage[e.to]||!roadBorder('BORDER_'+e.side,x,y))continue;
  const {w,h}=cartridge.rooms[e.to],u=x+e.dx,v=y+e.dy;
  const d={NORTH:0,EAST:2,SOUTH:4,WEST:6}[e.side];
  // The other west exit of the ranch leads back to the closed town.
  if(d%4===0?(u<0||u>=w):(v<0||v>=h))continue;
  return begin(earlyRoadEntry(e.to,d===2?10:d===6?w-10:u,d===0?h-10:d===4?10:v,d))
 }
 earlyRoadGoal()
}
// Older saves may already be on the other side of the road closure.
function* returnField(){
 yield* fadeTo('field',488,22);setGoal(21,'Cut the shrubs • head east',992,120)
}
function* eastern(){
 yield* earlyRoadEntry('east',16,440,2)
}
function* woods(x=16,y=424){
 yield* fadeTo('woods',x,y,firstWoodsActors);setGoal(23,'Explore the woods',...ezRegions[0].slice(0,2),true,2)
}
function firstWoodsActors(){
 // The room's ordinary items and enemies predate the cry for help.
 // Neither list includes the two scripted Octoroks that harass Ezlo.
 fieldHearts.populate();
 if(stage<=23)roadEnemies.spawn()
}
const rescueBarriers=new Set([0x047a,0x047b,0x05af,0x05ef,0x0738,0x0739,0x073a,0x073b]);
const stumpLessonRegion=regions('08012C98')[0];
function woodsEventReached(){
 // USA CheckPlayerInRegion, 0800293E. Compare whole pixels. The
 // west and north limits are exclusive, the east and south inclusive.
 const [x,y,size]=stage===26?stumpLessonRegion:ezRegions[stage-23];
 const dx=Math.floor(hero.position.x*16)-x,dy=Math.floor(hero.position.z*16)-y;
 return dx>-(size&255)&&dx<=(size&255)&&dy>-(size>>8)&&dy<=(size>>8)
}
function makeEzlo(){
 ezlo=group(active);placeAt(ezlo,...fromCast('EzloCap'));ezlo.userData.name=E;
 people.push(ezlo);capGround=ezlo;
 groundBonnet(ezlo,companion)
}
function* cries(){
 soundtrack.cue(null);
 cue(hero,'ev_kyoro');yield* hat(1);release(hero);
 // script_Npc4EEzloCutscene calls DeleteAllEnemies before showing Ezlo.
 // This does not mark the ordinary enemies as defeated for later visits.
 roadEnemies.reset();makeEzlo();
 spawnOctoroks();
 aim=ezlo;yield wait(60);soundtrack.cue(soundtrack.ezloTheme);
 // script_Npc4EEzloCutscene signals the right Octorok first, then the left.
 for(const i of [1,0]){yield* scriptedShot(mobs[i],ezlo,mobs[i].attack.rock);yield* hat(3-i)}
 soundtrack.cue(soundtrack.track(room));
 setGoal(24,'Find the source of the cries',...ezRegions[1].slice(0,2),true,1.55)
}
function* bullying(){
 soundtrack.cue(null);aim=ezlo;yield wait(50);yield* hat(5);
 soundtrack.cue(soundtrack.ezloTheme);
 for(const i of [0,1]){
  yield* scriptedShot(mobs[i],ezlo,mobs[i].attack.rock);
  yield* hat(6+i*2,7+i*2)
 }
 for(const m of mobs)release(m);
 npc(ezlo,()=>hat(20));setGoal(25,'Defeat both Octoroks',904,360,false)
}
function* rescued(){
 soundtrack.cue(null);sound(2);yield motion(hero,moves('PlayerDefeatedOctoroks')[0],1.5);hero.rotation.y=pi;
 soundtrack.cue(soundtrack.ezloTheme);
 yield* hat(10,11,12,13,14);npc(ezlo,()=>hat(21));phase=0;
 dungeon.rescued=true;
 goal={label:'Set off with Ezlo',x:32.5,z:44.5,auto:false};hud();saveGame()
}
function* lag(){
 yield* hat(15+phase);
 let a=hero.position,b=ezlo.position;
 if(++phase<3){
 let d=hypot(a.x-b.x,a.z-b.z);
 yield motion(ezlo,[(a.x+(b.x-a.x)/d)*16,(a.z+(b.z-a.z)/d)*16],1.5,.73)
 }else{
 yield* joinEzlo();
 yield wait(50);yield* hat(18);setGoal(26,'Find the Minish portal',...regions('08012C98')[0].slice(0,2),true,1.92);note('Ezlo joined you')
 }
}
const events=[opening,null,homeVisit,leaveHome,outside,()=>lead(5),()=>lead(6),()=>lead(7),()=>fairStop(8),()=>fairStop(9),()=>fairStop(10),raffle,()=>north(),()=>ambush(),null,()=>enterGarden(),assembly,null,returnRoad,null,returnField,eastern,woods,cries,bullying];


const portalPos=regions('EzloTalkMinishPortal')[0].slice(0,2);
function* lesson(){
 yield* textPages(E,34,lines('08012C98')[0]);
 setGoal(27,'Step on the stump • R',...portalPos,false)
}
function nearbyPortal(){return flames.here()?flames.portal():portalFilm.nearby()}
function atStump(){return !!nearbyPortal()}
function* transform(){if(flames.here())yield* flames.resize();else yield* portalFilm.run()}
events[26]=lesson;
