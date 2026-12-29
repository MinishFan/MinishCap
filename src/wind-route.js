'use strict';
const windRoute=(()=>{
 const R=windROM,state=()=>dungeon.wind??={};
 const here=(id=room)=>id==='wilds'||Object.hasOwn(R.rooms,id);
 const outdoor=id=>/^ruins\d$/.test(id);
 const crack=id=>/^(?:castorCrack\w+|ruinsCrack|tektiteCrack|bowCave|bowNext)$/.test(id);
 const large=id=>heartRooms.large(id)||crack(id)||/^h138_[01]$/.test(id)||/^mazaal[01]$/.test(id)||/^(?:armos\d|castorPath|castorMinish2?|ruinsMinish|fieldMinishHeart)$/.test(id);
 function title(id){
  const ruins=/^(ruins|tektite|armos)/.test(id),name=ruins?'Wind Ruins':'Castor Wilds';
  if(id==='fortress')return ['Fortress of Winds','WIND RUINS',2];
  return [outdoor(id)?name:id.startsWith('armos')?'Inside an Armos':id==='castorPath'?'Minish Passage':name,
   outdoor(id)?'WEST HYRULE':name.toUpperCase(),outdoor(id)?3:6]
 }
 function reset(){castorPads.reset();windFusion.reset();windCombat.reset()}
 function tiles(id){
  state();
  if(id==='castorPath')roadTiles(R.changes[id].decorations);
  windSide.tiles(id);windFusion.tiles(id);windCombat.tiles(id)
 }
 function passable(i){
  return [455,456].includes(landTypes[i])
 }
 function blocked(x,z){return windSide.blocked(x,z)||windCombat.blocked(x,z)}
 function special(x,y){
  if(outdoor(room))return windCombat.armosPortal(x,y);
  if(room.startsWith('armos'))return windCombat.armosExit(x,y)
 }
 function populate(){
  if(room==='wilds')roadEnemies.spawn(wildROM.entities.wilds);
  if(room==='ruins0')state().enteredRuins=true;
  windSide.populate();
  castorPads.populate();windFusion.populate();windCombat.populate()
 }
 function update(dt){
  if(room==='castorPath')return castorPads.update(dt);
  if(room==='fortress')fortPuzzles.collect();
  windSide.update(dt);
  if(windFusion.update(dt)||sequence)return true;
  return windCombat.update(dt)
 }
 function objective(mark,n){
  const s=state(),f=s.fused||{},p=s.pieces||{},x=hero.position.x*16,y=hero.position.z*16;
  const eye=u=>windCombat.targets.some(e=>e.id===43&&e.record.x===u&&e.hp);
  if(room==='ruins4'&&dungeon.fort?.ocarina){
   setRoadEnd('Play the Ocarina of Wind from Inventory');return Math.max(101,n)
  }
  const found=[s.bow,p[106],p[107],p[108]].filter(Boolean).length;
  const matched=[6,7,8].filter(k=>f[k]).length;
  n=Math.max(n,84+found+matched);
  if(outdoor(room))n=Math.max(n,room==='ruins0'?92:93);
  if(room==='fortress')n=Math.max(n,94);
  switch(room){
   case 'wilds':
    if(tiny){
     if(s.bow)mark(y<136?'Return through the passage':'Grow at the stump • R',y<136?40:152,y<136?112:192);
     else if(y>=136)mark('Enter the Minish passage',40,160);
     else mark('Enter the cave to the north',40,72)
    }else if(!s.bow)mark('Shrink at the northwest stump • R',152,192);
    else if(!p[108])mark('Enter the cave under the central island',424,418);
    else if(!p[106]){
     if(eye(960))mark('Shoot the eastern Eyegore from below • V',960,328);
     else mark('Enter the right cave in the north',648,50)
    }
    else if(!p[107]){
     if(y>=884&&x>=690)mark('Enter the southern cave',728,898);
     else if(x>790&&y>=621&&y<745)mark('Jump south into the whirlwind',920,776);
     else if(x>585&&y>=784&&eye(632))mark('Shoot the southern Eyegore from below • V',632,872);
     else if(x>585&&y>=730)mark('Cross the raised bridge to the east',823,712);
     else if(y>=784&&x<560&&groundCodes[49*W+33]===32)mark('Push the boulder north to open a shortcut',536,808);
     else if(y>=784)mark('Go east to the southern vine',632,900);
     else if(x<490&&y>=555)mark('Dash southeast through the swamp',496,872);
     else if(x<298&&y>=408)mark('Jump down from the south ledge',216,540);
     else if(eye(408))mark('Shoot the northern Eyegore from below • V',408,136);
     else mark('Leap south into the whirlwind',344,184)
    }else if(x>=690&&y>884&&groundCodes[57*W+42]===32)mark('Push the boulder west',696,920);
    else if(s.opened)mark('Head south to the Wind Ruins',40,957);
    else mark('Fuse a golden Kinstone',!f[6]?64:!f[7]?112:160,852);
    break;
   case 'castorPath':{
    const north=castorPads.aboard?roadStart[1]>400:y<80;
    if(castorPads.aboard)mark('Aim backward and release the Gust Jar • F',120,north?4:796);
    else if(north===!!s.bow)mark('Board the lily pad • E',120,north?72:728);
    else mark('Leave the water passage',120,north?4:796);
    break
   }
   case 'bowCave':
    if(s.bow)mark('Return to Castor Wilds',152,32);
    else mark(s.bowReady?'Open the chest':'Defeat the Mulldozers',120,72);
    break;
   case 'castorPassage':if(p[108])mark('Return to Castor Wilds',136,156);else mark('Descend the stairs',104,24);break;
   case 'darknutHall':if(p[108])mark('Return up the stairs',392,24);else mark('Take the north passage',136,4);break;
   case 'darknut':
    if(p[108])mark('Return to the passage',136,204);
    else mark(s.darknut==='active'?'Defeat the Darknut':'Approach the chest',136,104);
    break;
   case 'castorSouth':case 'castorNorth':{
    const north=room==='castorNorth';
    if(north&&x<176)mark('Leave the Scrub’s cave',56,156);
    else if(p[north?106:107])mark('Return to Castor Wilds',north?296:120,H*16-4);
    else mark('Find the golden Kinstone',north?264:120,40);
    break
   }
   case 'ruins0':
    if(tiny&&!windCombat.armed(1))mark('Enter the sleeping Armos from below',136,414);
    else if(tiny)mark('Grow at the stump • R',56,480);
    else if(y<280&&windCombat.targets.some(e=>e.slot===0&&e.hp))mark('Awaken the Armos',120,232);
    else if(!windCombat.armed(1))mark('Shrink at the southern stump • R',56,480);
    else if(windCombat.targets.some(e=>e.slot===1&&e.hp))mark('Defeat the awakened Armos',136,408);
    else if(x<197&&groundCodes[30*W+10]===32)mark('Push the boulder west from the far side',184,488);
    else mark('Follow the path east',236,488);
    break;
   case 'ruins3':mark('Climb the northern ladder',136,4);break;
   case 'ruins2':mark(s.gates?.tektites?'Continue north':'Clear the Tektites',88,4);break;
   case 'ruins1':mark('Go east toward the fortress',236,40);break;
   case 'ruins4':
    if(tiny&&!windCombat.armed(7))mark('Enter the Armos from below',168,158);
    else if(tiny)mark('Grow at the stump • R',72,64);
    else if(!windCombat.armed(7))mark('Shrink at the stump • R',72,64);
    else if(x<200&&windCombat.targets.some(e=>e.slot===7&&e.hp))mark('Defeat the awakened Armos',168,152);
    else if(x<320||x<385&&y>65)mark('Take the path south',296,252);
    else mark('Enter the Fortress of Winds',408,4);
    break;
   case 'ruins5':
    if(tiny&&windCombat.armed(2))mark('Switch off the west Armos',72,94);
    else if(tiny)mark('Grow at the stump • R',168,48);
    else if(windCombat.armed(2))mark('Shrink on the east side of the stump • R',184,48);
    else if(!s.gates?.armos)mark('Clear the three eastern Armos',264,88);
    else if(x<385&&y<176)mark('Go south past the sleeping statue',72,184);
    else if(x<385)mark('Follow the lower path east',444,209);
    else mark(s.gates?.beetles?'Return north to the fortress':'Clear the path to the north',440,4);
    break;
   case 'fortress':fortRoute.hallGoal(mark);break;
   default:
    if(room.startsWith('armos')){
     const slot=+room.slice(5);
     if(windCombat.armed(slot)===(slot!==2))mark('Leave the statue',120,157);
     else mark('Strike the switch inside the Armos',120,56)
    }
    else if(crack(room))mark('Leave through the north opening',R.entities[room].find(a=>a.kind==='object'&&a.subtype===77&&a.type===11)?.x??120,32);
    else mark('Return to the surface',room==='ruinsMinish'?328:120,H*16-4)
  }
  return n
 }
 return {here,outdoor,large,crack,title,reset,tiles,passable,blocked,special,populate,update,objective}
})();
