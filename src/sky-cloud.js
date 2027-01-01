'use strict';
// Clouds, wind tribe and the first Palace room. Positions are kept in USA
// pixels until the corresponding actor, camera target or prop is placed.
const skyCloud=(()=>{
 // BEGIN cloudTops commands. Regenerate with node src/sky-cloud-scripts.cjs
 const cues={"messages":{"1":[2,14,20],"2":[5,17],"3":[3,10,21,15],"4":[18,19],"6":[4,16],"10":[25,22],"11":[24,23]},"spin":[30,25,20,15,10,5],"timers":[120,90,120,120,30],"reveal":30};
 Object.assign(source.commands,{
  CutsceneMiscObjectMysteriousCloud:[["BeginBlock"],["DoPostScriptAction",7],["DoPostScriptAction",17],["Call","SetCollisionLayer1"],["Call","sub_0807F738"],["EndBlock"],["EndScript"]],
  CutsceneOrchestratorGreatWhirlwindRevealed:[["BeginBlock"],["Call","SetPriorityHighest"],["SetEntitySpeed",1792],["SetScrollSpeed",7],["CameraTargetEntity"],["Call","sub_0807FBC4"],["EndBlock"],["SetSyncFlag",8],["WaitForSyncFlagAndClear",16],["SetSyncFlag",2],["WaitForSyncFlagAndClear",4],["SetSyncFlag",10],["WaitForSyncFlagAndClear",4],["MoveToPlayer"],["SetScrollSpeed",4],["CameraTargetPlayer"],["Call","sub_0807FBCC"],["EnablePlayerControl"],["Call","EnablePauseMenu"],["DoPostScriptAction",6],["EndScript"]],
  EzloTalkPoW:[["SetPlayerIdle"],["Call","DisablePauseMenuAndPutAwayItems"],["EzloMessage","TEXT_EZLO_ELEMENTS_DONE",5],["WaitUntilTextboxCloses"],["SetLocalFlagByBank","FLAG_BANK_1",5],["Call","EnablePauseMenu"],["EnablePlayerControl"],["DoPostScriptAction",6],["EndScript"]],
  GregalHealthy:[["BeginBlock"],["Call","Gregal_MakeInteractable"],["DoPostScriptAction",10],["SetAnimationState",4],["SetAnimation",6],["EndBlock"],["CheckEntityInteractType"],["JumpIfNot","script_08014C42"],["SetPlayerIdle"],["FacePlayer"],["Call","sub_0806CCD0"],["JumpIfNot","script_08014C4C"],["Call","sub_0806CCB4"],["JumpIfNot","script_08014C56"],["CheckLocalFlag","SORA_ELDER_TALK2ND"],["JumpIf","script_08014C7C"],["SetLocalFlag","SORA_ELDER_TALK2ND"],["MessageNoOverlap","TEXT_WIND_TRIBE",13],["WaitUntilTextboxCloses"],["GivePlayerItem","ITEM_LIGHT_ARROW"],["WaitPlayerGetItem"],["Jump","script_08014C82"],["MessageNoOverlap","TEXT_WIND_TRIBE",9],["WaitUntilTextboxCloses"],["Wait",15],["EnablePlayerControl"],["SetAnimationState",4],["SetAnimation",6],["Jump","script_08014C42"]],
  GregalSick:[["BeginBlock"],["DoPostScriptAction",10],["SetAnimation",0],["EndBlock"],["CheckLocalFlag","SORA_ELDER_RECOVER"],["JumpIf","script_08014BE8"],["EndBlock"],["BeginBlock"],["CheckRoomFlag",0],["JumpIf","script_08014B70"],["CheckEntityInteractType"],["JumpIfNot","script_08014B48"],["EndBlock"],["SetPlayerIdle"],["FacePlayer"],["MessageNoOverlap","TEXT_WIND_TRIBE",1],["WaitUntilTextboxCloses"],["Wait",15],["EnablePlayerControl"],["Jump","script_08014B48"],["EndBlock"],["SetPlayerIdle"],["Call","DisablePauseMenuAndPutAwayItems"],["SetSyncFlag",1],["DoPostScriptAction",4],["WaitForSyncFlagAndClear",2],["SetAnimation",16],["Call","sub_0806CCF8"],["Wait",20],["Call","sub_0806CD04"],["Wait",20],["Call","sub_0806CD14"],["Wait",20],["Call","sub_0806CD20"],["Wait",20],["Call","sub_0806CD30"],["Wait",20],["Call","sub_0806CD3C"],["Wait",20],["Call","sub_0806CD4C"],["PlaySound","SFX_SECRET"],["SetSyncFlag",1],["WaitForSyncFlagAndClear",2],["Call","EnablePauseMenu"],["EnablePlayerControl"],["SetAnimation",16],["Call","sub_0806CD4C"],["CheckEntityInteractType"],["JumpIfNot","script_08014BF2"],["SetPlayerIdle"],["CheckLocalFlag","SORA_ELDER_TALK1ST"],["JumpIf","script_08014C1C"],["SetLocalFlag","SORA_ELDER_TALK1ST"],["MessageNoOverlap","TEXT_WIND_TRIBE",7],["WaitUntilTextboxCloses"],["SetIntVariable",100],["GivePlayerItem","ITEM_SHELLS"],["WaitPlayerGetItem"],["Jump","script_08014C22"],["MessageNoOverlap","TEXT_WIND_TRIBE",8],["WaitUntilTextboxCloses"],["Wait",15],["EnablePlayerControl"],["Jump","script_08014BF2"]],
  HiddenWhirlwind1:[["BeginBlock"],["CheckLocalFlag","KUMOUE_02_00"],["JumpIf","script_0800D6E8"],["DoPostScriptAction",8],["EndBlock"],["CheckLocalFlag","KUMOUE_02_00"],["JumpIfNot","script_0800D6E0"],["DoPostScriptAction",7],["EndScript"]],
  HiddenWhirlwind2:[["BeginBlock"],["CheckLocalFlag","KUMOUE_02_02"],["JumpIf","script_0800D6E8"],["DoPostScriptAction",8],["EndBlock"],["CheckLocalFlag","KUMOUE_02_02"],["JumpIfNot","script_0800D700"],["DoPostScriptAction",7],["EndScript"]],
  Npc4EFirstCloud:[["BeginBlock"],["SetAnimationState",4],["DoPostScriptAction",11],["DoPostScriptAction",8],["Call","NPC4E_IsKinstoneFused"],["JumpIf","script_0800D6AE"],["Call","NPC4E_MakeFuserInteractable"],["CallWithArg","NPC4E_ChangeInteractableHitbox",2],["EndBlock"],["WaitForFusion"],["UpdateFusion"],["Call","NPC4E_IsKinstoneFused"],["JumpIf","script_0800D650"],["Call","EnablePauseMenu"],["EnablePlayerControl"],["Jump","script_0800D636"],["SetPlayerIdle"],["Call","DisablePauseMenuAndPutAwayItems"],["Call","sub_0807FBC4"],["Call","sub_0807FBA0"],["SetEntitySpeed",1792],["SetScrollSpeed",7],["CameraTargetEntity"],["MoveTo",488,440],["Wait",60],["Call","NPC4E_SetPinwheelFlag"],["Wait",120],["Call","NPC4E_IsEveryPinwheelActivated"],["JumpIfNot","script_Npc4EKinstoneFused"],["LoadRoomEntityList","gUnk_080DD730"],["DoPostScriptAction",6],["EndScript"]],
  Npc4EKinstoneFused:[["MoveToPlayer"],["SetScrollSpeed",4],["CameraTargetPlayer"],["Call","sub_0807FBCC"],["EnablePlayerControl"],["Call","EnablePauseMenu"],["DoPostScriptAction",6],["EndScript"]],
  PlayerAtSiroc:[["BeginBlock"],["SetEntitySpeed",256],["EndBlock"],["MoveTo",120,64],["SetAnimationState",0],["DoPostScriptAction",0],["SetSyncFlag",1],["Call","SetPlayerActionNormal"],["EndScript"]],
  Siroc:[["BeginBlock"],["Call","WindTribespeople_MakeInteractable"],["DoPostScriptAction",10],["EndBlock"],["FacePlayerAndCheckDist"],["JumpIfNot","script_08014AD2"],["SetPlayerIdle"],["FacePlayer"],["StartPlayerScript","script_PlayerAtSiroc"],["WaitForSyncFlagAndClear",1],["FacePlayer"],["CheckLocalFlag",100],["JumpIf","script_08014AFE"],["SetLocalFlag",100],["MessageNoOverlap","TEXT_WIND_TRIBE",11],["Jump","script_08014B02"],["MessageNoOverlap","TEXT_WIND_TRIBE",12],["WaitUntilTextboxCloses"],["Wait",15],["EnablePlayerControl"],["Jump","script_08014AD2"]],
  WindTribespeople1:[["BeginBlock"],["Call","WindTribespeople_MakeInteractable"],["DoPostScriptAction",10],["CheckGlobalFlag","WARP_EVENT_END"],["JumpIf","script_08014976"],["SetAnimationState",4],["SetEntityPositionRelative",120,296],["EndBlock"],["FacePlayerAndCheckDist"],["JumpIfNot","script_08014978"],["SetPlayerIdle"],["FacePlayer"],["Call","sub_0806C90C"],["WaitUntilTextboxCloses"],["Wait",15],["EnablePlayerControl"],["Jump","script_08014978"]],
  WindTribespeople2:[["BeginBlock"],["Call","WindTribespeople_MakeInteractable"],["DoPostScriptAction",10],["CheckGlobalFlag","WARP_EVENT_END"],["JumpIfNot","script_080149C6"],["EndBlock"],["FacePlayerAndCheckDist"],["JumpIfNot","script_080149AA"],["SetPlayerIdle"],["FacePlayer"],["Call","sub_0806C90C"],["WaitUntilTextboxCloses"],["Wait",15],["EnablePlayerControl"],["Jump","script_080149AA"],["DoPostScriptAction",6],["EndScript"]],
  WindTribespeople3:[["BeginBlock"],["SetEntitySpeed",128],["Call","WindTribespeople_MakeInteractable"],["DoPostScriptAction",10],["EndBlock"],["FacePlayerAndCheckDist"],["JumpIfNot","script_080149DE"],["SetPlayerIdle"],["FacePlayer"],["Call","sub_0806C90C"],["WaitUntilTextboxCloses"],["CheckLocalFlag",100],["JumpIfNot","script_08014A20"],["CheckLocalFlag",177],["JumpIf","script_08014A20"],["SetLocalFlag",177],["DoPostScriptAction",11],["DoPostScriptAction",1],["MoveTo",104,248],["PlaySound","SFX_SECRET"],["FacePlayer"],["DoPostScriptAction",0],["DoPostScriptAction",10],["EnablePlayerControl"],["Jump","script_080149DE"]],
  WindTribespeople4:[["BeginBlock"],["Call","WindTribespeople_MakeInteractable"],["DoPostScriptAction",10],["EndBlock"],["FacePlayerAndCheckDist"],["JumpIfNot","script_08014A36"],["SetPlayerIdle"],["FacePlayer"],["Call","sub_0806C90C"],["WaitUntilTextboxCloses"],["Wait",15],["EnablePlayerControl"],["Jump","script_08014A36"]],
  WindTribespeople5:[["BeginBlock"],["Call","WindTribespeople_MakeInteractable"],["DoPostScriptAction",10],["EndBlock"],["FacePlayerAndCheckDist"],["JumpIfNot","script_08014A62"],["SetPlayerIdle"],["FacePlayer"],["Call","sub_0806C90C"],["WaitUntilTextboxCloses"],["Wait",15],["EnablePlayerControl"],["Jump","script_08014A62"]],
  WindTribespeople6:[["BeginBlock"],["DoPostScriptAction",10],["EndBlock"],["WaitForSyncFlagAndClear",1],["FacePlayer"],["DoPostScriptAction",4],["SetSyncFlag",2],["WaitForSyncFlagAndClear",1],["MessageNoOverlap","TEXT_WIND_TRIBE",10],["WaitUntilTextboxCloses"],["SetSyncFlag",2],["FacePlayerAndCheckDist"],["JumpIfNot","script_08014AAC"],["SetPlayerIdle"],["FacePlayer"],["MessageNoOverlap","TEXT_WIND_TRIBE",10],["WaitUntilTextboxCloses"],["EnablePlayerControl"],["Jump","script_08014AAC"]],
  WindTribespeople7:[["BeginBlock"],["CheckGlobalFlag","KUMOTATSUMAKI"],["JumpIf","script_08014CD4"],["Call","WindTribespeople_MakeInteractable"],["DoPostScriptAction",10],["DoPostScriptAction",0],["EndBlock"],["EndBlock"],["BeginBlock"],["CheckGlobalFlag","KUMOTATSUMAKI"],["JumpIf","script_08014CD4"],["FacePlayerAndCheckDist"],["JumpIfNot","script_08014CAE"],["EndBlock"],["SetPlayerIdle"],["FacePlayer"],["Call","sub_0806C90C"],["WaitUntilTextboxCloses"],["EnablePlayerControl"],["Jump","script_08014CAE"],["DoPostScriptAction",6],["EndScript"]],
  WindTribespeopleGreatWhirlwindRevealed1:[["BeginBlock"],["Call","SetPriorityHighest"],["DoPostScriptAction",11],["SetEntitySpeed",512],["SetAnimationState",4],["DoPostScriptAction",0],["EndBlock"],["WaitForSyncFlagAndClear",8],["DoPostScriptAction",4],["Wait",60],["PlaySound","SFX_123"],["CallWithArg","sub_0807F464",480],["MoveTo",480,472],["SetAnimationState",2],["DoPostScriptAction",0],["SetSyncFlag",16],["PlaySound","SFX_PLY_JUMP"],["Fall",384,48],["PlaySound","SFX_PLY_JUMP"],["Fall",384,48],["SetAnimationState",2],["DoPostScriptAction",1],["WaitForSyncFlagAndClear",8],["Jump","script_0800D80C"]],
  WindTribespeopleGreatWhirlwindRevealed2:[["BeginBlock"],["Call","SetPriorityHighest"],["DoPostScriptAction",11],["SetEntityPositionRelative",616,472],["SetEntitySpeed",256],["EndBlock"],["WaitForSyncFlagAndClear",2],["MoveTo",496,472],["SetSyncFlag",4],["WaitForSyncFlagAndClear",2],["SetEntitySpeed",256],["MoveToOffset",0,-32],["DoPostScriptAction",14],["Call","sub_0806CA5C"],["SetEntityVelocity",262144],["PlaySound","SFX_F5"],["CallWithArg","DoGravity",-8192],["Call","CheckEntityOnScreen"],["JumpIf","script_0800D82A"],["SetSyncFlag",4],["DoPostScriptAction",6],["EndScript"]],
 });
 // END cloudTops commands
 const speed=(script,i=0)=>ops(script,'SetEntitySpeed')[i][0]/256;
 const pause=(script,i=0)=>wait(ops(script,'Wait')[i][0]);
 const R=skyROM,BOTTOM='h8_2',MIDDLE='h8_1',TOP='h8_0',ROOF='h49_0',PALACE='h112_49';
 const here=(id=room)=>[8,48,49,112].includes(R.rooms[id]?.area);
 const state=()=>sky.state().cloud??={};
 const records=()=>R.entities[room];
 const objects=n=>records().filter(e=>e.kind==='object'&&e.subtype===n);
 const flag=k=>!!state().flags?.[k];
 const set=k=>(state().flags??={})[k]=true;
 const index=(x,y)=>(y>>4)*W+(x>>4);
 const soil=t=>t>=663&&t<=677;
 const border=t=>t>=436&&t<=447;
 const pit=t=>t>=803&&t<=822||t===1061||t===1147;
 const X=()=>sky.X(),Y=()=>sky.Y();
 const close=(e,r=12)=>abs(e.x-X())<r&&abs(e.y-Y())<r;
 const fused=n=>flag('pair'+n);
 const count=()=>[1,2,3,4,5].filter(fused).length;
 const ready=()=>count()===5;
 const digArt=new Map(),icons=new Map(),wheels=[],drafts=[],piles=[],gifts=[],tribe=[],guards=[];
 let arrival,flight,delayed,upper,types,blocked,warp;
 function reset(){
  if(flight)windCap.reset();
  arrival=flight=delayed=upper=types=blocked=warp=null;
  for(const a of [wheels,drafts,piles,gifts,tribe,guards])a.length=0;
  digArt.clear()
 }
 function save(n){
  if(n&&stage<n)sky.milestone(n);
  journeyGoal()
 }
 function objective(){
  if(room===PALACE)return 'Palace of Winds entrance';
  if(room===ROOF&&dungeon.palace?.wind)return 'Return to the Elemental Sanctuary';
  if(room===ROOF)return 'Ride the whirlwind to the Palace of Winds';
  if(room.startsWith('h48_')){
   if(!state().tower)return 'Investigate the upstairs bedroom';
   return !state().siroc?'Meet Siroc on the fourth floor':state().stairs?'Climb to the roof':'Speak to the girl blocking the stairs'
  }
  if(room===TOP)return 'Enter the tower of the Wind Tribe';
  if(ready())return 'Ride the great whirlwind to the tower';
  return 'Mysterious Clouds  ·  '+count()+'/5 fused  ·  '+(state().pieces?.length||0)+' gold pieces'
 }
 function prepare(id,codes,top,mask){
  upper=codes;types=top;blocked=mask;
  if(id===MIDDLE||id===BOTTOM){
   for(const i of state().dug?.[id]||[])clear(i);
   // Cloud_Type0 uses the nine replacement tiles at sub_0809F814.
   if(id===BOTTOM)for(const e of objects(0xa3)){
    if(e.type2?flag(e.type2&255):ready())clearPile(e)
   }
  }
  if(id==='h48_0'&&ready()&&flag(220))state().tower=true
 }
 function clearPile(e){
  const i=index(e.x,e.y);
  for(let j=0;j<9;j++){
   const k=i+(j%3-1)+((j/3|0)-1)*W;
   landTypes[k]=599+j;groundCodes[k]=0
  }
 }
 function clear(i){
  function free(j){
   landTypes[j]=756;groundCodes[j]=0;upper[j]=types[j]=0;
   const o=digArt.get(j);if(o)o.visible=false
  }
  free(i);
  if(landTypes[i-W]===754)free(i-W);
  // One of the single-tile descents is hidden under the eastern bank.
  const h=R.holes[room]?.find(h=>h.w===1&&h.h===1&&i===h.x+h.y*W);
  if(h){landTypes[i]=1147;groundCodes[i]=0}
 }
 function open(x,z){
  const i=sky.index(x,z),t=landTypes[i];
  if(room.startsWith('h48_')&&upper[i]>0&&upper[i]<16&&blocked(upper[i],Math.floor(x*16),Math.floor(z*16),false))return false;
  if(room==='h48_3'&&!state().stairs&&i===14*W+8)return false;
  if(!state().tower&&room==='h48_1'&&i===14*W+8)return false;
  if(!state().tower&&room==='h48_0'&&x>=7&&x<8&&z>=19)return false;
  if(room===ROOF&&t===0)return false;
  if(soil(t)||t===115||types[i]===115||t>=590&&t<=598)return false;
  if(t===962||t===1147||t===756)return true;
  if(pit(t))return !!holeAt(x*16,z*16);
  if(border(t))return false
 }
 function nav(x,z){
  if(pit(landTypes[sky.index(x,z)])||drafts.some(a=>a.o.visible&&abs(a.e.x-x*16)<12&&abs(a.e.y-z*16)<12))return false
 }
 function ground(x,z){
  if(room===ROOF&&z<10&&x>=6&&x<9)return shrineStep*Math.min(1,(10-z)/3)
 }
 function exit(e){
  if(e.to===ROOF&&!state().stairs||!state().tower&&room==='h48_1'&&e.to==='h48_2')return false
 }
 function holeAt(x,y){
  const u=x>>4,v=y>>4;
  return R.holes[room]?.find(h=>u>=h.x&&v>=h.y&&u<h.x+h.w&&v<h.y+h.h)
 }
 function contact(x,y){
  const h=holeAt(x,y);
  if(!h||!pit(landTypes[index(x,y)]))return;
  return {to:h.to,tx:h.dx+(h.mode?x|0:0),ty:h.dy+(h.mode?y|0:0),layer:h.layer,direction:4,drop:true}
 }
 function pass(e){
  if(e.drop)return drop(e);
  if(room===TOP&&e.to==='h48_0'&&!flag(220))return enterTower(e)
 }
 function* enterTower(e){
  // The door can also be reached by skirting the rectangular hint zone.
  // Resolve its pending story flag before roomInit chooses the indoor cast.
  yield* hint(records().find(a=>a.kind==='ezlo_hint'));
  yield* sky.go(e.to,e.tx,e.ty,e.layer,e.direction)
 }
 function* drop(e){
  cue(hero,'fall_batabata');sound('jarFly');
  yield {duration:.31,step(t){hero.position.y=.04-1.6*t*t}};
  release(hero);yield* sky.go(e.to,e.tx,e.ty,e.layer,e.direction);
  const target=hero.position.y;
  cue(hero,'fall_batabata');
  yield {duration:.46,step(t){hero.position.y=target+3*(1-t*t)}};
  release(hero);
  // Dropping through a shaft places Link over a red whirlwind below.
  // Leave the returning current disabled until he walks off its hitbox.
  arrival=drafts.find(a=>close(a.e));
  if(e.to===MIDDLE&&contact(X(),Y()))yield* drop(contact(X(),Y()))
 }
 function canDig(){return !!dungeon.fort?.mitts&&!tiny&&!flight&&(room===MIDDLE||room===BOTTOM)}
 function dig(){
  if(!canDig()||sequence)return false;
  useMovingTool(excavate());return true
 }
 function* excavate(){
  const p=hero.position,a=Math.round(hero.rotation.y/(pi/2))*pi/2;
  const dx=Math.round(sin(a)),dz=Math.round(cos(a)),x=Math.floor(p.x)+dx,z=Math.floor(p.z)+dz;
  const hit=soil(landTypes[x+z*W]);
  hero.rotation.y=a;
  yield* fortRoute.shovel(hit,()=>{
   if(hit){
    for(const k of [0,-1,1]){
     const i=x+dz*k+(z+dx*k)*W;
     if(!soil(landTypes[i]))continue;
     ((state().dug??={})[room]??=[]).push(i);clear(i);
     burst('chip',i%W+.5,.33,(i/W|0)+.5,.9)
    }
    for(const a of gifts){
     const t=landTypes[index(a.e.x,a.e.y)];
     a.o.visible=!soil(t)&&t!==754&&!(t>=590&&t<=598)&&!flag(a.key)
    }
    sound('crack')
   }else sound('block');
  },.17*60,.24*60);
  save()
 }
 function sprite(n,key,parent,size,overlay=false){
  const label=n+key+overlay;
  if(!icons.has(label)){
   const map=albedoMap(R.fusions[n][key]);map.flipY=true;map.magFilter=T.NearestFilter;
   icons.set(label,new T.SpriteMaterial({map,depthTest:!overlay,depthWrite:false}))
  }
  const o=new T.Sprite(icons.get(label));o.scale.setScalar(size);
  if(overlay)o.renderOrder=42;
  parent.add(o);return o
 }
 function* piece(n,fromChest=false){
  if(n<=105){
   (state().pieces??=[]).push(n);
   yield* item(92,'KinstoneBag',undefined,sprite(n-100,'gift',hero,1.58,true));
   if(stage<146)sky.milestone(146)
  }else if(fromChest)yield* townFusion.chestPiece(n);
  else if(townFusion.give(n))yield* townFusion.award(n)
 }
 function chest(e){
  const x=(e.paramC&63)+.5,z=(e.paramC>>6)+.5;
  const o=shrineProp('chest',x,z),key='chest'+e.addr;
  o.setOpen(+flag(key));o.userData.rom=e.addr;journeyLocks.push(o);
  if(flag(key))return;
  const a=roadPoint('Open chest',x*16,z*16,function*(){
   if(flag(key))return;
   a.visible=false;face(hero,o);sound(3);
   yield {duration:.42,step(t){o.setOpen(t)}};
   set(key);const n=e.paramB&255,amount=e.paramB>>>8;
   if(n===92)yield* piece(amount,true);
   else yield* reward(n,amount);
   save()
  });
  a.userData.reach=1.6
 }
 function loose(e,key,n){
  if(flag(key))return;
  const o=n===102?sprite(2,'gift',active,1.16):townRent.stone(townFusionData.shapes[n],0,active,1.16);
  const t=landTypes[index(e.x,e.y)];
  o.visible=t!==754&&!soil(t)&&!(t>=590&&t<=598);
  o.position.set(e.x/16,.7,e.y/16);o.userData.rom=e.addr;
  const gift={o,e,key,n};
  gifts.push(gift);
  // The two golden halves only become available after their guards
  // are defeated and the cloud pile has been scattered.
  itemDrops.trackPickup(o,sky.ground(e.x/16,e.y/16),()=>take(gift),
   ()=>!flag(key)&&(e.kind!=='manager'||flag(e.pointer>>>16)))
 }
 function* take(g){
  set(g.key);g.o.visible=false;yield* piece(g.n);save()
 }

 // NPC4E fuses by shape. The two pairs of interchangeable pieces remain
 // independent inventory entries, including when reloading at a cloud.
 const shape=n=>R.fusions[n].gift;
 function matching(n){return state().pieces?.findIndex(p=>shape(p-100)===shape(n))??-1}
 function fuser(e){
  const n=e.type;
  const cloud=objects(106).find(a=>a.type2===n);
  const o=skyArt.cloud(cloud.x/16,cloud.y/16,.02,1.67);o.userData.rom=cloud.addr;
  if(fused(n))return;
  const marker=sprite(n,'offer',o,.99);marker.position.y=1.22;
  const a=roadPoint('Fuse Kinstones',e.x,e.y,()=>join(n,a,marker));
  a.userData.rom=e.addr;a.userData.reach=1.52
 }
 function* join(n,a,marker){
  if(fused(n))return;
  const i=matching(n);face(hero,a);
  if(i<0){
   sound('block');note('Find a matching golden Kinstone piece');
   yield {duration:.53,step(t){marker.scale.setScalar(.99+.35*sin(t*pi))}};
   return
  }
  const p=group(active,a.position.x,2.4,a.position.z);
  marker.visible=false;
  const left=sprite(n,'gift',p,2.52,true),right=sprite(n,'offer',p,2.52,true);
  left.position.x=-1.24;right.position.x=1.24;
  $('speaker').textContent='Kinstone Fusion';
  if(!(yield* roadChoice('Fuse','Cancel'))){
   marker.visible=true;p.removeFromParent();return
  }
  yield {duration:.52,step(t){left.position.x=-1.24*(1-t*t);right.position.x=-left.position.x}};
  left.visible=right.visible=false;
  const both=sprite(n,'filled',p,2.52,true);sound(7);
  yield {duration:.8,step(t){both.scale.setScalar(2.52+.58*sin(pi*t));both.position.y=.38*sin(pi*t)}};
  p.removeFromParent();retireActor(a);
  const pile=piles.find(p=>!p.e.type2),wheel=wheels.find(w=>w.n===n);
  const script=records().find(e=>e.addr===a.userData.rom).script;
  const [x,y]=moves(script)[0],distance=hypot(X()-x,Y()-y);
  yield* pan(x,y,distance/(60*speed(script)));
  yield pause(script);state().pieces.splice(i,1);set('pair'+n);
  burst('chip',wheel.o.position.x,1,wheel.o.position.z,.95);sound(7);
  yield pause(script,1);
  if(ready()){
   yield* scatter(pile);
   yield wait(cues.timers[1]);sound(7);
   yield* depart()
  }
  const back=ready()?'CutsceneOrchestratorGreatWhirlwindRevealed':script;
  yield* pan(X(),Y(),distance/(60*speed(back)));
  aim=null;save(ready()?147:146)
 }
 function* scatter(p){
  const k=p.e.type2&255,frames=cues.timers[k?2:0];
  yield {...wait(frames),step(t){
   if(k&&frames*(1-t)<=cues.reveal)set(k);
   p.o.rotation.y=t*4*pi;
   p.o.scale.setScalar(1.93*(1-t*t));
   if(t>=p.puff){burst('chip',p.e.x/16,.58,p.e.y/16,1.4);p.puff+=8/frames}
  }};
  clearPile(p.e);p.o.visible=false;sound(6);
  for(const a of drafts)if(activeDraft(a.e))a.o.visible=true
 }
 function* depart(){
  // The departure scripts replace the two fusers. Neither the old
  // interactions nor their airborne doubles belong on this island after.
  for(const o of tribe)retireActor(o);
  tribe.length=0;
  const [girl,uncle]=[1,2].map(n=>windPerson(records().find(e=>e.script==='WindTribespeopleGreatWhirlwindRevealed'+n),true));
  // Both event scripts continue into the same MoveToOffset after their sync.
  const a=girl.userData.script,b=uncle.userData.script;
  placeAt(uncle,...spots(b)[0]);
  yield pause(a);sound('jarFly');
  yield motion(girl,moves(a)[0],speed(a));girl.rotation.y=pi/2;
  const walk=motion(uncle,moves(b)[0],speed(b)),base=girl.position.y;
  const falls=ops(a,'Fall');
  yield {...walk,step(t){
   walk.step(t);let frame=t*walk.duration*60;
   girl.position.y=base;
   for(const [velocity,gravity] of falls){
    const length=1+2*velocity/gravity;
    if(frame<=length){
     girl.position.y+=frame*(velocity-gravity*(frame-1)/2)/4096;
     break
    }
    frame-=length
   }
  }};
  const [dx,dy]=ops(b,'MoveToOffset')[0];
  const lift=o=>motion(o,[o.position.x*16+dx,o.position.z*16+dy],speed(b,1));
  const u=lift(girl),v=lift(uncle);
  yield {...u,step(t){u.step(t);v.step(t)}};
  sound(6);
  for(const frames of cues.spin){
   yield {...wait(frames),step(t){girl.rotation.y=2*pi*t;uncle.rotation.y=pi+2*pi*t}}
  }
  const velocity=ops(b,'SetEntityVelocity')[0][0]/65536;
  const acceleration=-ops(b,'CallWithArg').find(row=>row[0]==='DoGravity')[1]/65536;
  yield {duration:.5,step(t){
   const f=t*30;
   girl.position.y=uncle.position.y=base+f*(velocity+(f-1)*acceleration/2)/16
  }};
  retireActor(girl);retireActor(uncle)
 }
 function activeDraft(e){
  if(e.subtype===130)return room===ROOF||ready();
  if(!e.script)return true;
  return flag(e.script==='HiddenWhirlwind1'?243:245)
 }
 function draft(e){
  const large=e.subtype===130;
  const o=skyArt.funnel(e.x/16,e.y/16,room===MIDDLE?1.3:groundHeight(e.x/16,e.y/16),large?1.56:1);
  o.userData.rom=e.addr;o.visible=activeDraft(e);drafts.push({o,e})
 }
 function guardPile(p){
  const group=(p.e.type2>>8)?11:10;
  const pair=records().filter(e=>e.kind==='enemy'&&e.prop===group);
  const encounter={p,pair};guards.push(encounter);
  for(const e of pair)if(!flag('enemy'+e.addr))skyActors.spawn(e,()=>set('enemy'+e.addr))
 }
 function* clearGuard({p}){
  const key=p.e.type2&255;
  yield* pan(p.e.x,p.e.y,.4);
  yield* scatter(p);
  const g=gifts.find(a=>a.key===key+1);
  if(g)g.o.visible=true;
  yield wait(cues.timers[3]);sound(7);yield* pan(X(),Y(),.4);aim=null;
  yield wait(cues.timers[4]);save()
 }
 function* hop(x,y,dir=4){
  delayed=null;
  const dx=dir===6?-1:0,dy=dir===4?1:0;
  const a=x+dx*32,b=y+dy*32;
  hero.rotation.y=pi-dir*pi/4;
  const duration=51/60,p=hero.position;
  cue(hero,'float');windCap.settle(duration);
  yield {duration,step(t){
   windCap.settle(duration*(1-t));
   p.set((x+(a-x)*t)/16,.04+2.9*t*(1-t),(y+(b-y)*t)/16)
  }};
  windCap.reset();release(hero);arrival=drafts.find(a=>close(a.e));
  delete state().hop;
  if(room===PALACE)sky.state().palace=true;
  save(room===PALACE?151:room===BOTTOM?145:0)
 }
 function* rise(e){
  cancelGust();sound(6);face(hero,{position:new V(e.x/16,0,e.y/16)});
  const p=hero.position.clone();
  windCap.fill(2);
  yield {duration:1.55,step(t,dt){
   const f=Math.min(t*6,1);
   windCap.advance(dt);
   hero.position.set(p.x+(e.x/16-p.x)*f,p.y+f+7*t**4,p.z+(e.y/16-p.z)*f);
   hero.rotation.y=pi*12*t*t
  }};
  windCap.reset();release(hero);
  // gameUtils.c InitParachuteRoom truncates the local coordinates to
  // multiples of eight. Giant currents select gUnk_0813AD88 instead.
  const a=e.subtype===130?R.whirlwinds[e.type2]:{to:MIDDLE,tx:e.x&0x3f8,ty:e.y&0x3f8,layer:1,direction:4};
  state().hop=a;
  yield* sky.go(a.to,a.tx,a.ty,a.layer,a.direction);
  yield* hop(a.tx,a.ty,a.direction)
 }
 // Only a jump can catch a white current. Its center is at most three
 // tiles beyond the lip. A wall, bank or uncleared soil blocks takeoff.
 function takeoff(dx,dz){
  if(room!==MIDDLE||!dx&&!dz)return;
  const x=X(),y=Y();
  for(const a of drafts){
   if(!a.o.visible)continue;
   const u=a.e.x-x,v=a.e.y-y;
   const d=hypot(u,v);
   if(d>52||d<1||u*dx+v*dz<.93*d*hypot(dx,dz))continue;
   let edge=false,clear=true;
   for(let j=2;j<d;j+=3){
    const t=landTypes[index(x+u*j/d,y+v*j/d)];
    if(border(t)){edge=true;continue}
    if(!pit(t)&&t!==11&&t!==756){clear=false;break}
   }
   if(edge&&clear)return a
  }
 }
 // Only let the Cape cross a cloud lip on a clear approach to a white
 // current. Keep the route on the jump itself so turning away, landing
 // or changing rooms cannot leave a permanent path across the void.
 function capeStep(x,z,jump){
  if(room!==MIDDLE)return false;
  const tile=landTypes[sky.index(x,z)];
  if(!border(tile)&&!pit(tile))return false;
  if(!jump.approach){
   const a=takeoff(jump.vx,jump.vz);
   if(!a)return false;
   jump.approach={a,x:X(),y:Y()}
  }
  const from=jump.approach,dx=from.a.e.x-from.x,dy=from.a.e.y-from.y;
  const u=x*16-from.x,v=z*16-from.y,along=u*dx+v*dy;
  return along>=0&&along<=dx*dx+dy*dy&&abs(u*dy-v*dx)<12*hypot(dx,dy)
 }
 function glide(a,origin,target){
  flight={origin,current:a,target};
  windCap.fill(8)
 }
 function liftAtPlayer(){
  if(arrival&&!close(arrival.e))arrival=null;
  if(room!==MIDDLE)return drafts.find(a=>a.o.visible&&a!==arrival&&close(a.e))
 }
 function catchCape(jump){
  if(delayed||!drafts.length)return false;
  if(room===MIDDLE){
   const a=drafts.find(a=>a.o.visible&&close(a.e));
   if(a){
    palaceMotion.releaseCape();
    glide(a,jump.origin,jump.target);return true
   }
   if(jump.approach&&jump.h<=1e-8&&!valid(hero.position.x,hero.position.z)){
    palaceMotion.releaseCape();
    begin(touchDown(jump.origin));return true
   }
  }else{
   const a=liftAtPlayer();
   if(a){
    palaceMotion.releaseCape();
    begin(rise(a.e));return true
   }
  }
  return false
 }
 function* leap(a){
  const p=hero.position.clone(),q=a.o.position;
  cue(hero,'jump');sound('jarFly');
  yield {windOrigin:p,duration:.5,step(t){hero.position.lerpVectors(p,q,t);hero.position.y+=1.3*sin(t*pi)}};
  glide(a,p)
 }
 function land(){if(flight)flight.land=true}
 function steer(dt){
  const p=hero.position;
  let dx=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0);
  let dz=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0);
  if(dx||dz)flight.target=null;
  const t=flight.target;
  if(t){dx=t.x-p.x;dz=t.z-p.z}
  const d=hypot(dx,dz),step=Math.min(d,dt*60/16);
  if(d>.001&&!flight.land&&windCap.remaining){
   const x=p.x+dx/d*step,z=p.z+dz/d*step;
   const clear=(x,z)=>{
    const i=sky.index(x,z),k=landTypes[i];
    return k!==427&&k!==115&&!soil(k)&&k!==undefined
   };
   if(clear(x,p.z))p.x=x;
   if(clear(p.x,z))p.z=z;
   hero.rotation.y=Math.atan2(dx,dz)
  }
  if(t&&d<=step+.02&&!pit(landTypes[sky.index(p.x,p.z)])&&valid(p.x,p.z))flight.land=true;
  const a=drafts.find(a=>a.o.visible&&close(a.e));
  if(!flight.land&&a&&a!==flight.current)windCap.fill(8);
  flight.current=a;
  windCap.advance(dt);p.y=windCap.active?windCap.altitude(.04):.04;
  if(flight.land||!windCap.active){
   const origin=flight.origin;
   flight=null;
   begin(touchDown(origin))
  }
  return true
 }
 function* touchDown(origin){
  const p=hero.position,start=p.y,duration=.29;
  const miss=!valid(p.x,p.z);
  // Keep the floating pose while the bonnet folds. An expired current
  // already brought Link down to the surface during its fall animation.
  yield {windOrigin:origin,duration,step(t,dt){
   if(windCap.active)windCap.advance(dt,duration*(1-t));
   p.y=start+((miss?-1:.04)-start)*t*t
  }};
  windCap.reset();
  if(miss){
   sound('block');yield {...wait(10),windOrigin:origin};p.copy(origin)
  }
  p.y=.04;release(hero);save()
 }
 function tap(p){
  if(flight){if(p)flight.target={x:p.x,z:p.z};return true}
  if(room===MIDDLE&&!sequence&&p){
   const a=takeoff(p.x-hero.position.x,p.z-hero.position.z);
   if(a&&hypot(p.x-a.o.position.x,p.z-a.o.position.z)<1.02){begin(leap(a));return true}
   // The raised funnel projects north of its floor target. Pick the visible
   // column too, but keep airborne taps free to land just behind a current.
   for(const b of drafts){
    const q=b.o.position,h=(q.z-p.z)*viewAxis.y/viewAxis.z+(p.y||0)-q.y;
    if(h<0||h>2.5||abs(p.x-q.x)>.26+.24*h)continue;
    if(takeoff(q.x-hero.position.x,q.z-hero.position.z)===b){begin(leap(b));return true}
   }
  }
 }

 // Wind Tribe text indices and script branches from windTribespeople.c.
 const skins=['FestivalTown0','FestivalTown6','FestivalTown7','FestivalKid6','FestivalStoryteller','FestivalKid4'];
 function windPerson(e,scene=false){
  const n=e.type2&255,key=skins[e.type];
  const name=({1:'Wind Tribe',2:'Gale',3:'Caprice',4:'Hailey',5:'Siroc',6:'Strato',10:'Hailey',11:'Gale'})[n];
  const o=roadActor(name,key,e,[1.52,1.48,1.48,1.06,1.49,1.04][e.type],scene?null:p=>talk(p,n));
  o.userData.script=e.script;o.userData.role=n;o.rotation.y=0;
  // WindTribespeople7 calls MakeInteractable before the great vortex.
  // The USA fuser table matches subtype 73 by type, regardless of type2.
  // Share the tower residents' cursors, including after a cancelled match.
  if(e.script==='WindTribespeople7')o.userData.fuser=48+e.type;
  if(n===1&&!state().tower)placeAt(o,...spots(e.script)[0]);
  if(!scene)tribe.push(o);
  return o
 }
 function* speakTo(o,n){
  face(o,hero);
  for(const page of sky.say(o.userData.name,0x2f00+n))yield {...page,actor:o}
 }
 function* talk(o,n){
  const s=state(),tower=!!s.tower,script=o.userData.script;face(hero,o);face(o,hero);
  if(n===5){
   const player=ops(script,'StartPlayerScript')[0][0].replace(/^script_/,'');
   yield* follow(hero,moves(player),speed(player));hero.rotation.y=pi-ops(player,'SetAnimationState')[0][0]*pi/4;
   yield* speakTo(o,lines(script)[+!!s.siroc]);s.siroc=true;
   yield pause(script);save(149);return
  }
  const branch={
   1:tower?(s.healed?1:2):0,2:+tower,3:2*tower+(+!!s.healed),
   4:+!s.siroc,6:+tower,10:+!s.girl,11:+!s.sister
  }[n];
  yield* speakTo(o,cues.messages[n][branch]);
  if(n===10)s.girl=true;
  if(n===11)s.sister=true;
  if(n===4&&s.siroc&&!s.stairs){
   yield* follow(o,moves(script),speed(script));s.stairs=true;
   // Keep the speaking actor, now at the alternate tower spawn.
   o.userData.rom=records().find(e=>e.list===0xf6584&&e.script===script).addr;
   sound(7);face(o,hero)
  }else if(ops(script,'Wait').length)yield pause(script);
  save()
 }
 function fieldWarp(){
  warp=null;
  if(!townFusion.done(15))return;
  const e=townFusionData.events[15].actor;
  warp={e,locked:close(e,10)};
  roadPoint('Wind Tribe Tower',e.x,e.y,()=>teleport(0))
 }
 function fieldUpdate(){
  if(!warp||!townFusion.done(15)||sequence||tiny||rolling||heldStone||roadItems.holding||gust.active)return false;
  const {e}=warp;
  if(!close(e,10)){warp.locked=false;return false}
  if(warp.locked)return false;
  begin(teleport(room==='field'?0:1));return true
 }
 function* teleport(i){
  const a=R.teleports[i];
  placeAt(hero,warp.e.x,warp.e.y);
  function* spin(period){
   const base=hero.rotation.y;
   yield {...wait(30),step(t){hero.rotation.y=base+Math.floor(t*30/period)*pi/2}}
  }
  sound(6);yield wait(30);
  for(const period of [8,4,2])yield* spin(period);
  townFusion.claim(15);
  if(!i)yield* sky.go(a.to,a.tx,a.ty,a.layer,a.direction);
  else{
   yield* fadeTo(a.to,a.tx,a.ty,()=>{hero.rotation.y=0;populateJourney()});save()
  }
  sound(6);
  for(const period of [2,4,8])yield* spin(period);
  hero.rotation.y=0
 }
 let spirit,elder;
 // Keep the script and conversation centred on (160,56). The LA bed has
 // a mattress at .84 and a raised pillow at its north end. Pose the rig
 // above them without lifting the NPC's interaction point off the floor.
 function restOnBed(p){
  const body=p.children.slice(),k=1/p.scale.x;
  const rest=group(p,0,1.29*k,.81*k);
  rest.rotation.x=-pi/2;
  for(const part of body)rest.add(part)
 }
 function towerActors(){
  const s=state();
  for(const e of records().filter(e=>e.kind==='npc')){
   if(e.script==='WindTribespeople2'&&!s.tower)continue;
   if(e.list===0xf62e4&&s.tower||e.list===0xf6324&&(!s.tower||!s.healed))continue;
   if(e.list===0xf6564&&s.stairs||e.list===0xf6584&&!s.stairs)continue;
   if(e.subtype===73)windPerson(e);
   if(e.subtype===74){
    elder=roadActor('Gregal','FestivalTown8',e,1.52,gregal);
    elder.userData.script=e.script;
    if(e.script==='GregalSick')restOnBed(elder);
    if(e.script==='GregalHealthy')elder.userData.fuser=54;
    if(!s.tower&&!s.healed){
     const g=objects(24)[0],o=asset('NpcGhost',active,g.x/16,g.y/16,.93,1.05);
     o.userData.rom=g.addr;
     spirit={o,g,angle:0,tolerance:240,speed:0};
     o.position.z-=1
    }
   }
  }
  if(room==='h48_0'&&townFusion.done(15)){
   const e=objects(184)[0];shrineProp('warp',e.x/16,e.y/16);
   warp={e,locked:close(e,10)};
   roadPoint('South Hyrule Field',e.x,e.y,()=>teleport(1))
  }
 }
 function* gregal(o){
  const s=state(),script=o.userData.script;face(hero,o);
  yield* speakTo(o,lines(script)[s.tower?+!!s.arrow:s.healed?(s.thanks?2:1):0]);
  if(s.tower&&!s.arrow){
   s.arrow=true;yield* item(10,'ItemArrow')
  }else if(!s.tower&&s.healed&&!s.thanks){
   const amount=ops(script,'SetIntVariable')[0][0];
   s.thanks=true;dungeon.shells=Math.min(999,dungeon.shells+amount);yield* item(63,'ItemSecretSeashell',amount)
  }
  yield wait(ops(script,'Wait').at(s.healed?-1:0)[0]);save()
 }
 function* heal(){
  const o=spirit.o,woman=tribe.find(o=>o.userData.role===3);
  cancelGust();sound(6);
  yield {duration:.34,step(t){o.scale.multiplyScalar(1-t*.37)}};
  o.visible=false;spirit=null;state().healed=true;
  face(woman,hero);
  for(const [frames] of ops(elder.userData.script,'Wait').slice(1,-1))yield wait(frames);
  sound(7);yield* speakTo(woman,lines('WindTribespeople6')[0]);save()
 }
 function haunt(dt){
  // EvilSpirit_Action1 orbits the spawn point at 2/256 turn per tick.
  // Suction halves the rate. Check the moving head, even while turning.
  const {o,g}=spirit,p=hero.position,q=o.position,ticks=dt*60;
  const dx=sin(hero.rotation.y),dz=cos(hero.rotation.y),u=q.x-p.x,v=q.z-p.z;
  const d=hypot(u,v),pull=gust.active&&d<4.25&&u*dx+v*dz>d*.83;
  if(!pull){
   spirit.tolerance=240;spirit.speed=0
  }
  if(spirit.tolerance>0){
   if(pull)spirit.tolerance=Math.max(0,spirit.tolerance-ticks);
   spirit.angle+=ticks*(pull?1:2)*pi/128;
   const a=spirit.angle;
   q.x=g.x/16+2*sin(a);q.z=g.y/16-cos(a);
   q.y=1.2+.18*sin(2*a);
   o.rotation.y=Math.atan2(2*cos(a),sin(a));
   return
  }
  // Action2 uses the charged jar acceleration (0xc0) and a 5 px/tick
  // terminal speed. Releasing before the mouth resets the rescue.
  spirit.speed=Math.min(5,spirit.speed+.75*ticks);
  const x=dx*.8-u,z=dz*.8-v,r=hypot(x,z);
  const step=Math.min(1,spirit.speed*ticks/(16*r||1));
  q.x+=x*step;q.z+=z*step;q.y+=(.72-q.y)*step;
  if(r*(1-step)<=.25)begin(heal())
 }
 function populate(){
  spirit=elder=null;
  for(const e of R.tileEntities[room])if(e.type===2)chest(e);
  if(room.startsWith('h48_'))towerActors();
  if(room===TOP)spawnWindCrest(objects(187)[0]);
  if(room===BOTTOM||room===MIDDLE){
   for(let i=0;i<landTypes.length;i++)if(soil(landTypes[i])){
    // The same shovel stroke clears the south half of the cell above
    // a bank. Cover the whole footprint with one removable cloud.
    const lip=landTypes[i-W]===754;
    digArt.set(i,skyArt.cloud(i%W+.5,(i/W|0)+(lip?.25:.5),.04,1.04,lip?1.5:undefined))
   }
   for(const e of objects(94))draft(e);
   for(const e of objects(0))if(e.type===92)loose(e,e.pointer>>>16,e.type2&255)
  }
  if(room===BOTTOM){
   for(const e of objects(190)){
    const o=skyArt.pinwheel(e.x/16,e.y/16,0,true);o.userData.rom=e.addr;wheels.push({n:e.type2+1,o})
   }
   for(const e of records())if(e.kind==='npc'&&e.prop===9){
    if(e.subtype===78)fuser(e);
    else if(!ready())windPerson(e)
   }
   for(const e of objects(163)){
    const key=e.type2&255;
    const visible=key?!flag(key):!ready();
    if(visible){
     const p={e,o:skyArt.cloud(e.x/16,e.y/16,.03,1.93),puff:0};
     p.o.userData.rom=e.addr;piles.push(p);if(key)guardPile(p)
    }
   }
   for(const e of records())if(e.kind==='manager'&&e.subtype===23)loose(e,e.pointer&65535,e.type2&255)
  }
  for(const e of objects(130))draft(e);
  arrival=drafts.find(a=>close(a.e));
  const h=state().hop;
  if(h&&h.to===room)delayed=h;
  else if(room===BOTTOM&&close({x:400,y:448},3))delayed=R.whirlwinds[1];
  else if(room===PALACE&&close({x:616,y:88},3))delayed=R.whirlwinds[3]
 }
 function animate(dt){
  for(const a of gifts)if(a.o.visible&&!itemDrops.carried(a.o))a.o.position.y=.77+.11*sin(time*3);
  for(const w of wheels)if(fused(w.n))w.o.children[0].rotation.z-=dt*5
 }
 function* hint(e){
  yield wait(30);
  yield* sky.say(E,e.msg);set(e.flag);save()
 }
 function update(dt){
  if(delayed){const a=delayed;delayed=null;begin(hop(a.tx,a.ty,a.direction));return true}
  if(flight)return steer(dt);
  if(room==='h48_0'&&state().tower&&stage<148)save(148);
  if(room==='h48_0'&&fieldUpdate())return true;
  if(room===ROOF&&dungeon.palace?.wind&&!dungeon.palace.roofHint){
   begin((function*(){yield* textPages(E,28,5);dungeon.palace.roofHint=true;save(167)})());return true
  }
  if(room===ROOF&&stage<150)save(150);
  if(spirit)haunt(dt);
  if(sequence)return true;
  const a=liftAtPlayer();
  if(!rolling&&!heldStone&&!roadItems.holding){
   if(a){begin(rise(a.e));return true}
   if(room===MIDDLE){
    const dx=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0);
    const dz=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0);
    const air=takeoff(dx,dz);
    if(air){begin(leap(air));return true}
   }
   for(const a of gifts)if(a.o.visible&&!itemDrops.carried(a.o)&&close(a.e,11)){begin(take(a));return true}
   const e=records().find(e=>e.kind==='ezlo_hint'&&!flag(e.flag)&&abs(e.x-X())<e.rx&&abs(e.y-Y())<e.ry);
   if(e){begin(hint(e));return true}
  }
  if(room===BOTTOM)for(const g of guards){
   if(g.p.o.visible&&g.pair.length===2&&g.pair.every(e=>flag('enemy'+e.addr))){begin(clearGuard(g));return true}
  }
 }
 return {here,reset,prepare,populate,ground,open,nav,contact,exit,pass,objective,animate,update,
  canDig,dig,hop,busy:()=>!!flight,land,tap,fieldWarp,fieldUpdate,capeStep,catchCape,savePosition:()=>flight?.origin}
})();
