'use strict';
// Hyrule Town, Lake Hylia and the Water Element. These flags travel with a
// chapter's story snapshot. Room switches and bag contents remain separate.
const dropletsQuest=(()=>{
 const town=()=>dungeon.town??={};
 const island=wildROM.entities.lake.find(e=>e.kind==='manager'&&e.subtype===3&&e.type===6);
 let clover,hole;
 function milestone(id){
  stage=dungeon.road.progress=Math.max(stage,dungeon.road.progress||0,id)
 }
 function objective(save){
  if(!dungeon.fort?.ocarina||room==='h96_3'||room==='h68_0'||fortRoute.here()||flames.here())return false;
  const s=town(),books=s.booksReturned||0,lake=room==='lake',street=room==='returnTown';
  const terrace=lake&&hero.position.x>=8&&hero.position.x<14&&hero.position.z>=25&&hero.position.z<34;
  const roof=street&&hero.position.x>=17&&hero.position.x<26&&hero.position.z<6.5;
  const r=dungeon.road,water=bootsQuest.waterSlot();
  const fallen=s.fallen?.[books]||books===1&&s.bookFell;
  if(lake)dungeon.fort.lakeArrival=true;
  const n=s.flippers?(lake?114:113):s.trapOpen?112:books>=3?111:s.book===59?110:books===2?109:
   s.book===58?108:books===1?(s.bracelets?107:106):s.book===57?105:s.bookHint?104:s.libraryQuest?103:
   dungeon.fort.lakeArrival?102:101;
  milestone(n);
  function mark(label,x,y){
   goal=x===undefined?{label,complete:true,auto:false}:{label,x:x/16,z:y/16,r:0,auto:false}
  }
  function library(){
   if(room==='h33_3')mark('Speak to the librarian',168,168);
   else if(roof&&tiny)mark('Grow at the library jar • R',368,62);
   else if(roof)mark('Go back inside the library',312,72);
   else if(street)mark('Visit Hyrule Town Library',360,168);
   else if(lake&&tiny)mark('Grow at the stump • R',s.book===59?680:184,s.book===59?736:496);
   else if(lake&&r.crests?.returnTown)mark('Play the Ocarina of Wind • Hyrule Town');
   else mark(s.book?'Return the book to Hyrule Town Library':'Find the library in Hyrule Town')
  }
  const detour=woodsIce.woodsGoal();
  // The eastern Lake cave opens onto a closed shelf. Neither a normal
  // path to town nor the Ocarina is available until Link crosses back.
  if(lake&&tiny&&hero.position.x>=27&&hero.position.x<34&&hero.position.z>=26&&hero.position.z<29){
   if(townRoute.progress()>8&&!s.librariHeart)mark('Enter Librari’s house',488,424);
   else mark('Return through the small hole',440,456)
  }else if(lake&&tiny&&terrace&&townRoute.progress()>8&&townFusion.done(18)&&!s.librariHeart)
   mark('Enter the Minish cave beside the stump',152,520);
  else if(dungeon.temple?.water)sky.outsideGoal(mark);
  else if(detour)mark(...detour);
  else if(s.flippers){
   if(lake&&tiny)mark('Grow at a stump • R');
   else if(terrace)mark('Cut the shrubs and jump north',152,408);
   else if(lake)mark('Swim to the island • Shrink with R',island.x,island.y);
   else if(room.startsWith('h98_'))mark('Swim south to Hyrule Town');
   else if(tiny&&street)mark('Grow at the library jar • R',368,62);
   else if(tiny)mark('Grow at a Minish portal • R');
   else mark('Play the Ocarina of Wind • Lake Hylia')
  }else if(!s.libraryQuest){
   if(room==='h32_39')mark('Speak to the Forest Minish',120,64);
   else if(lake)tiny?mark('Visit the lakeside Minish',200,408):mark('Shrink at the stump • R',184,496);
   else mark('Play the Ocarina of Wind • Lake Hylia')
  }else if(room==='h98_16'||room==='h98_3'){
   const trial=s.trials?.[room];
   if(s.bracelets&&room==='h98_3')mark('Return to Dr. Left through the west door',2,136);
   else if(trial?.cleared)mark('Open the treasure chest');
   else if(trial?.active)mark('Defeat the guardians');
   else mark('Step into the chamber')
  }else if(room==='h98_20')mark('Pull the mushroom with the Gust Jar',88,88);
  else if(room==='h98_17')mark('Move the ice and follow the passage');
  else if(room==='h98_19')mark('Take the north passage',216,8);
  else if(books>=3){
   if(room==='h45_17')mark('Speak to Elder Librari',120,88);
   else if(room==='h45_16')mark('Climb the returned books',256,200);
   else if(room==='h33_2'&&tiny)mark('Enter the Minish doorway',72,52);
   else if(street&&tiny)mark('Return upstairs as a Minish',292,80);
   else if(roof)mark('Shrink at the library jar • R',368,62);
   else if(street)mark('Find Elder Librari upstairs',360,168);
   else mark('Shrink on the library roof • R')
  }else if(!s.jotori){
   if(room==='h45_16')mark('Talk to Jotori',128,356);
   else if(room==='h32_39'||lake&&tiny)mark('Grow at the stump, then return to town');
   else if(lake&&r.crests?.returnTown)mark('Play the Ocarina of Wind • Hyrule Town');
   else if(terrace&&!dungeon.road.crests.returnTown)mark('Cut the shrubs and jump west toward town',136,440);
   else if(!street&&!room.startsWith('h33_'))mark('Visit Hyrule Town Library');
   else if(roof&&!tiny)mark('Shrink at the library jar • R',368,62);
   else if(street&&!tiny)mark('Climb to the library roof',360,168);
   else if(street)mark('Return upstairs as a Minish',292,80);
   else if(room==='h33_2'&&tiny)mark('Visit the Minish bookshelf',72,52);
   else mark('Shrink on the library roof and visit the bookshelf')
  }else if(s.book||(s.bookHint||0)<=books)library();
  else if(room==='h33_3')mark('Leave the library to find the book',232,254);
  else if(room==='h46_2'&&s.bookFell)mark('Return to Dr. Left’s house',232,24);
  else if(fallen&&tiny)mark('Grow to pick up the fallen book • R');
  else if(fallen&&room===['h34_7','h34_4','h40_5'][books]){
   const book=townRoomsData.entities[room].find(e=>e.kind==='object'&&e.subtype===140);
   mark('Pick up the fallen book',book.x,book.y+(books===1?0:48))
  }
  else if(s.fallen?.[0]&&books===0&&street)mark('Collect the book in Julietta’s house',840,760);
  else if(s.fallen?.[2]&&books===2&&lake)mark('Enter the cabin at full size',672,888);
  else if(!tiny&&!water&&bootsQuest.openBottle()&&
          (books===0&&!s.fireOut||books===1&&!s.leftFireOut)&&street)mark('Fill the bottle by the water',262,486);
  else if(books===0){
   if(room==='h34_7')mark('Push the book from the shelf',108,54);
   else if(street&&tiny&&s.fireOut)mark('Cross the washing line to Julietta’s house',850,700);
   else if(street)mark('Find the girl with a cat',744,752);
   else mark(s.fireOut?'Cross the washing line as a Minish':'Use water on the fireplace')
  }else if(books===1){
   if(room.startsWith('h98_'))mark(s.bracelets?'Return to Dr. Left':'Find the Power Bracelets');
   else if(room==='h35_1'){
    if(!tiny&&!dungeon.wild?.dogPassed)mark('Shrink at the café jar',192,142);
    else if(!tiny)mark('Leave the café',120,206);
    else if(!dungeon.wild?.dogPassed)mark('Leave through the small opening',56,176);
    else mark('Grow at the café jar',192,142)
   }
   else if(street&&!s.leftOpen&&!dungeon.wild?.dogPassed){
    if(tiny)mark('Talk to the dog in the west alley',120,544);
    else mark('Enter the café to reach the alley',408,744)
   }
   else if(street&&tiny&&!s.leftOpen)mark('Return to the café to grow',384,752);
   else if(room==='h40_0'&&tiny)mark('Use the north crack',104,64);
   else if(room==='h40_0')mark('Shrink at the carpenter’s jar • R',192,110);
   else if(room==='h34_0'&&tiny){
    if(s.bracelets)mark('Return south to the chimney path',64,128);
    else mark('Use the north opening',120,32)
   }
   else if(street&&tiny&&!s.bracelets){
    const x=hero.position.x*16,y=hero.position.z*16;
    if(y>548)mark('Enter Dr. Left’s house',84,584);
    else if(x<125)mark('Follow the path to the upper house',124,360);
    else mark('Enter the fountain',372,402)
   }
   else if(street&&tiny&&s.bracelets&&hero.position.z*16<548){
    if(hero.position.x*16>150)mark('Return to the red-roofed house',156,302);
    else mark('Enter Dr. Left’s chimney',42,525)
   }else if(street&&s.leftFireOut&&!s.bracelets)mark('Visit the carpenter to shrink',144,712);
   else if(street)mark('Visit Dr. Left',56,584);
   else if(room==='h34_4'&&!s.leftFireOut)mark('Use water on the fireplace',72,74);
   else if(room==='h34_4'&&!tiny&&!s.bracelets)mark('Shrink at the carpenter’s house');
   else if(room==='h34_4'&&tiny&&!s.bracelets)mark('Climb out through the fireplace',72,74);
   else if(room==='h46_2')mark('Clear the dust and split in two',56,184);
   else mark(s.bracelets?'Move the shelves and climb to the rafters':'Find the passage to the fountain')
  }else if(room==='h12_0')mark('Dig to the north ladder',584,392);
  else if(room==='woods')mark('Use the Mole Mitts at the cave',504,243);
  else if(room==='ranch')mark('Take the southeast shortcut to Lake Hylia');
  else if(lake){
   if(hero.position.z*16<608)mark('Reach Minish Woods from the south of the ranch');
   else if(hero.position.x*16<302)mark('Follow the south exit to Minish Woods');
   else if(hero.position.x*16<535)mark('Follow the shore east to the steps',536,888);
   else if(!s.cabinStump)mark('Dash into the tree above the cabin',680,720);
   else if(!tiny)mark('Shrink at the stump • R',680,736);
   else mark('Enter the lakeside passage',680,798)
  }else if(room==='h17_4')mark('Ride the lily pads to the cabin');
  else if(room==='h40_5')mark('Move the shelf and climb to the book');
  else if(room==='h33_0'&&s.mayorHint&&!s.cabinMarked){
   const mask=libraryBooks.nextMask();
   if(mask&&!tiny)mark('Dash north into the wall beneath the masks',...mask);
   else if(mask)mark('Grow to knock down the masks with the Boots');
   else mark('Ask the Minish above the mayor’s desk')
  }
  else if(street&&!s.cabinMarked)mark('Ask Mayor Hagen about the last book',712,312);
  else mark(s.cabinMarked?'Reach the lake cabin through Minish Woods':'Ask Mayor Hagen about the last book');
  hud();if(save)saveGame();return true
 }
 function* advice(){
  const s=town(),offset=s.flippers?4:s.booksReturned===3?3:s.bookHint?2:s.libraryQuest?1:0;
  const index=(s.ezloHint||0)%3;s.ezloHint=index+1;
  yield* textPages(E,12,0x48+offset*3+index)
 }
 function* librari(p){
  const s=town();
  if(s.flippers||!s.libraryQuest){
   yield* townSpeech(p,74,s.flippers?39:s.metLibrari?26:25);s.metLibrari=true;saveGame();return
  }
  yield* townSpeech(p,74,34);yield motion(hero,[120,128],1);
  yield* townSpeech(p,74,36);yield wait(20);yield* townSpeech(p,74,37);
  hero.rotation.y=-pi/2;yield wait(20);hero.rotation.y=pi/2;yield wait(20);
  hero.rotation.y=0;yield wait(60);
  sound(3);if(clover)clover.visible=false;if(hole)hole.visible=true;
  yield wait(240);yield* townSpeech(p,74,38);yield wait(15);
  s.trapOpen=true;
  yield* townRoute.pass(townRoomsData.exits.h45_17.find(e=>e.shape==='HOLE'))
 }
 function checkHint(){
  if(room!=='h98_16'||sequence||!town().flippers||flippers.swimming||rolling||!town().libraryQuest)return false;
  const e=townRoomsData.entities[room].find(e=>e.kind==='ezlo_hint');
  const u=Math.floor(hero.position.x*16)-e.x,v=Math.floor(hero.position.z*16)-e.y;
  if(town().hints?.[e.flag]||u<-e.rx||u>=e.rx||v<-e.ry||v>=e.ry)return false;
  begin((function*(){yield* hint();journeyGoal()})());return true
 }
 function* hint(){
  const s=town(),e=townRoomsData.entities[room]?.find(e=>e.kind==='ezlo_hint');
  if(!s.libraryQuest||!e||e.flag2&&!s.flippers||s.hints?.[e.flag])return;
  (s.hints??={})[e.flag]=true;
  yield wait(30);yield* textPages(E,e.msg>>8,e.msg&255);yield wait(30)
 }
 function* arrival(){
  if(room==='h98_17'||room==='h98_0')yield* hint()
 }
 function portal(){
  if(room!=='lake'||tiny||!town().flippers||flippers.diving)return;
  if(abs(hero.position.x*16-island.x)<32&&abs(hero.position.z*16-island.y)<32)return island
 }
 function* arriveLake(){
  const x=island.x/16,z=island.y/16,y=groundBase(x,z);
  flippers.reset();tiny=false;hero.visible=true;hero.rotation.y=0;
  const end=footing(x,z+2)+.04;cue(hero,'h_jump','land',.95);sound('portalSpell');
  yield {duration:57/60,step(t){
   const a=Math.max(0,(57*t-24)/33);
   hero.scale.setScalar(Math.min(1,.23+1.85*t));
   hero.position.set(x,(y+1.04)*(1-a)+end*a+3*a*(1-a),z+5/16+(2-5/16)*a)
  }};
  hero.scale.setScalar(1);feet.visible=true;feet.scale.set(1.84,1.4168,1);
  roadStart=[island.x,island.y+32];release(hero);equip()
 }
 function populate(){
  clover=hole=null;
  if(room==='h45_17'){
   const s=town();
   hole=shrineModel('RanchFieldHole',active,7.5,8,1.7,0,1.7,.084);hole.visible=!!s.trapOpen;
   clover=group(active);clover.visible=!s.trapOpen;
   for(let i=0;i<4;i++){
    const a=pi*i/2;
    shrineModel('LAGrassSingle',clover,7.5+sin(a)*.38,8+cos(a)*.38,.83,.19,.86,.087,a)
   }
  }
  if(room==='h98_20'){
   const e=townRoomsData.entities[room].find(e=>e.kind==='object'&&e.subtype===50);
   fixture('mushroom',e.x/16,e.y/16,e)
  }
  if(room==='lake'){
   const x=island.x/16,z=island.y/16,y=groundBase(x,z);
   portalArt.ice(x,z+5/16,y);
   for(let i=0;i<14;i++){
    const a=pi*i/7;
    const chunk=shrineModel('ObjIceBlock',active,x+sin(a)*1.35,z+.13+cos(a)*1.15,
     .56+.12*cos(5*a),.57+.12*sin(3*a),.54,y-.11,a,0xd4faff,0x2d6792);
    chunk.rotation.x=.24+.15*cos(a*3)
   }
  }
 }
 return {objective,milestone,advice,librari,portal,arriveLake,arrival,checkHint,populate}
})();
