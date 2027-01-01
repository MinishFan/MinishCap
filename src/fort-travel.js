'use strict';
// OcarinaUse, Bird_Type8/9 and the USA fast-travel subtask. Link can walk
// through the tune. Zeffa takes over movement when the flight begins.
const fortTravel=(()=>{
 for(const e of fortROM.travel)if(e.area===8||e.area===10)e.to='h'+e.area+'_'+e.room;
 const outside=new Set(['CloudTops','VeilFalls','VeilFallsTop','RoyalValley','WindTribeRoof','MinishWoods','HyruleTown','HyruleField','CastorWilds','Ruins','MtCrenel','CastleGarden','LakeHylia']);
 const name=e=>source.groups[7][[11,23,26,20,27,13,21,28][e.index]];
 const destinations=()=>fortROM.travel.filter(e=>e.to&&dungeon.road.crests[e.to]);
 function* select(){
  const list=destinations();
  let index=0;
  const picker={speaker:'Ocarina of Wind',id:'windcrest',html:'',select(v){
   index=typeof v==='number'?v:(index+(v?-1:1)+list.length+1)%(list.length+1);
   const selected=list[index];
   let html='<div class="hyrule" style="width:min(300px,64vw,47dvh)"><img alt="Map of Hyrule" width="160" height="128" src="data:image/png;base64,'+hyruleMap+'">';
   for(const [i,e] of list.entries()){
    // Same map projection as sub_080A6EE0, with its screen margins removed.
    const x=100*e.mapX/0xf90,y=100*e.mapY/0xc60,on=i===index;
    html+='<button type="button" aria-label="'+name(e)+'" title="'+name(e)+'" data-answer="'+i+'" style="position:absolute;left:'+x+'%;top:'+y+'%;transform:translate(-50%,-50%);padding:0;margin:0;min-width:0;width:1.55em;height:1.55em;border:2px solid #fff4bf;background:'+(on?'#fece64;color:#1b3d34;box-shadow:0 0 0 3px #8f4918,0 0 15px #fff3a4':'#244e4c;color:#fff4bf')+'">✦</button>'
   }
   html+='</div><div style="text-align:center;margin-top:.4em">';
   if(selected)html+='<button data-answer="'+index+'" aria-pressed="true">'+name(selected)+'</button>';
   html+='<button data-answer="'+list.length+'" aria-pressed="'+(!selected)+'">Cancel</button></div>';
   picker.html=$('speech').innerHTML=html
  },cancel(){index=list.length;ack=true}};
  while(true){
   choiceOpen=true;picker.select(index);yield picker;choiceOpen=false;
   const e=list[index];if(!e)return null;
   // Keep the ROM question and choices together, including the USA No path.
   const line=source.groups[7][4].replace(/\{[^}]*\}/g,'').trim().split('\n');
   yield {speaker:name(e),id:'7:4',html:line[0],question:true};
   if(yield* roadChoice(...line[1].trim().split(/\s+/)))return e
  }
 }
 // This is a one-shot item sound. Leave the room track, including its loop
 // position, alone whether the player flies, cancels or plays indoors.
 let melody;
 function updateVolume(){
  if(melody)melody.volume=muted?0:.34*effectsVolume
 }
 function* play(){
  if(!muted){
   melody??=new Audio('audio/music/'+songs[soundtrack.ocarina]+'.mp3');
   melody.currentTime=0;
   updateVolume();melody.play().catch(()=>{})
  }
  const horn=asset('ItemOcarina',hero,0,.42,-.49,.78);
  const hands=['hand_L','hand_R'].map(name=>hero.animation.bones.find(b=>b.name===name));
  const left=new V(),right=new V();
  function grip(){
   hands[0].getWorldPosition(left);hands[1].getWorldPosition(right);
   hero.worldToLocal(left);hero.worldToLocal(right);
   horn.position.lerpVectors(left,right,.5);horn.position.z+=.08;horn.position.y-=.03;
   horn.rotation.set(-.27,-.28,.19)
  }
  let finished=false;
  try{
   for(const name of ['ocarina_st','ocarina_lp','ocarina_ed']){
    // The supplied short call decays at four seconds. Keep the playing
    // motion looping between the quarter-second raise and lower clips.
    cue(hero,name);grip();yield {duration:name==='ocarina_lp'?3.8:hero.animation.clip.frames/60,step:grip}
   }
   finished=true
  }finally{
   if(!finished)melody?.pause();
   horn.removeFromParent()
  }
  release(hero);
  if(outdoors(room))return call();
  note('Zeffa can only reach you outdoors.')
 }
 function* fly(arrival){
  const p=hero.position.clone(),originalAim=aim;
  const bird=asset('NpcBirdOrange',active,p.x-8,p.z,1.05,p.y+4.4);
  bird.name='Zeffa';bird.rotation.y=pi/2;
  cue(bird,'walk');sound('jarFly');
  // Keep the collision root and its shadow at the crest. Translate Link's
  // animated body with the carrier until it releases him on the far side.
  const body=original.position.clone();
  aim={position:p};hero.visible=!arrival;
  yield {duration:1.15,step(t){
   const offset=16*(t-.5),lift=3.35*(2*t-1)**2;
   bird.position.set(p.x+offset,p.y+1.6+lift+.055*sin(t*16*pi),p.z);
   bird.rotation.z=.22*(2*t-1);
   const held=arrival?t<.5:t>.5;
   hero.visible=true;
   original.position.copy(body);
   if(held){original.position.x+=offset;original.position.y+=lift}
  }};
  hero.visible=arrival;original.position.copy(body);aim=originalAim;
  bird.removeFromParent();bird.animation.skeleton.dispose()
 }
 function* call(){
  const heading=hero.rotation.y;
  // Bird_Type8 grants the Lake Hylia bit before opening the map.
  yield* fly(false);
  dungeon.road.crests.lake=true;
  const target=yield* select();
  if(!target){
   hero.visible=true;hero.rotation.y=heading;saveGame();return
  }
  tiny=false;
  if(sky.here(target.to))sky.state().arriving=target.layer;
  if(target.to==='lake')dungeon.fort.lakeArrival=true;
  if(target.to==='woods')dungeon.road.west=true;
  delete dungeon.road.pushes;
  yield* fadeTo(target.to,target.tx,target.ty,()=>{
   hero.rotation.y=pi-target.direction*pi/4;
   populateJourney();hero.visible=false
  });
  yield* fly(true);
  if(!dungeon.fort.firstFlight){
   yield* textPages(E,11,95);dungeon.fort.firstFlight=true
  }
  journeyGoal()
 }
 function use(){
  if(!toolsAvailable()||darkEnemies.cursed()||room==='h68_0')return false;
  if(!dungeon.fort?.ocarina||sequence||movingTool||dialog||rolling||windCap.active||hp<=0)return false;
  if(tiny){note('Play the Ocarina at full size.');return false}
  if(ride||heldStone||rockBusy()||gust.active||roadItems.holding||flippers.falling||
     slash||roadItems.charging||roadItems.spinning||windCombat.aiming||flames.casting)return false;
  useMovingTool(play());return true
 }
 function outdoors(id){return outside.has(rooms[id][0])}
 return {use,destinations,updateVolume,outdoors}
})();
