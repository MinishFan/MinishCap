'use strict';


let hp=3,near,focus=new V(),dest=null,keys={},last=null,hurt=0,slash=0,timeout,holding=false,blocking=0,reflected=false,time=0;
const testing=location.pathname.endsWith('/test.html')||runReplay.child;
let musicVolume=1,effectsVolume=1,easyMode=false,gameSpeed=1,showHud=true;
const hudElements={hearts:true,rupees:true,location:true,quest:true,arrow:true,touch:true};
let speedRemainder=0;
const validSpeed=n=>n===2||n===5?n:1;
function saveSettings(){
 persist('minishSettings',{muted,musicVolume,effectsVolume,easyMode,gameSpeed,showHud,hudElements})
}
function applyHudSettings(){
 $('playfield').classList?.toggle('hudHidden',!showHud);
 $('hearts').hidden=!hudElements.hearts;
 $('wallet').hidden=!hudElements.rupees;
 $('controls').classList?.toggle('touchHidden',!hudElements.touch);
 $('hudToggle').setAttribute('aria-pressed',String(showHud))
}
function setGameOptions(easy,speed){
 easyMode=easy===true;gameSpeed=validSpeed(speed);speedRemainder=0;
 runReplay.record('options',easyMode,gameSpeed);
 updateQuestVisibility();
 if(!easyMode)$('guideArrow').hidden=true;
 saveSettings()
}
function stored(key){
 if(!testing)try{return JSON.parse(localStorage.getItem(key))}catch{}
 return null
}
function persist(key,value){
 if(!testing)try{localStorage.setItem(key,JSON.stringify(value))}catch{}
}
function setMusicLevel(){
 if(music)music.volume=.27*musicVolume*musicLibrary.clips[music.track].gain
}
function applyVolume(){
 setMusicLevel();
 fortTravel.updateVolume();
 saveSettings()
}
// USA area headers choose the role. Share the corresponding local recording
// with the same numbered entry in the town phonograph.
const soundtrack=(()=>{
 const records=musicLibrary.ids;
 const loopStart=musicLibrary.clips.map(c=>(c.start??0)/48000);
 const {1:tournament,5:received,6:greatFairy,8:wish,9:credits,11:rescue,13:vaati,14:ezloTheme,16:approach,17:beat,19:road,20:house,
  21:cucco,22:witch,23:cave,24:element,25:field,26:castle,27:castleNoIntro,28:village,29:woods,30:storm,
  31:wilds,32:town,33:valley,34:clouds,35:dark,36:gate,37:deepwood,38:lava,39:fort,
  40:droplets,41:palaceTheme,42:memory,43:crypt,44:sanctuary,45:fight,46:boss,
  47:reborn,48:transfigured,49:collapse,50:finalBoss,51:ambush,52:digging,53:dojo,
  54:opening,55:mountain,56:festival,58:fairy,59:ruins,94:trained,95:joined,ocarina}=records;
 const areas={
  Beanstalks:clouds,Dojos:dojo,GardenFountains:fairy,GoronCave:cave,17:field,
  19:digging,20:digging,23:digging,25:digging,32:house,36:house,37:dojo,39:house,
  41:greatFairy,47:cave,50:cave,53:cave,66:fairy,
  DarkHyruleCastle:dark,DarkHyruleCastleOutside:dark,DarkHyruleCastleBridge:dark,
  Vaati2:transfigured,Vaati3:finalBoss,VaatisArms:finalBoss,
  CastleUnderground:gate,RoyalValley:valley,RoyalCrypt:crypt,Graves:cave,VeilFalls:field,VeilFallsTop:field,
  VeilFallsCaves:cave,VeilDiggingCave:digging,CloudTops:clouds,WindTribeTower:house,WindTribeRoof:element,
  PalaceOfWinds:palaceTheme,PalaceOfWindsBoss:palaceTheme,TempleOfDroplets:droplets,
  HyruleField:field,LakeHylia:field,HyruleTown:town,CastleGarden:castle,HyruleCastle:castle,
  DiggingCave:digging,LakeWoodsCave:digging,MinishRafters:house,TownUnderground:cave,TownMinishCaves:cave,HouseInteriors1:house,
  HouseInteriors2:house,HouseInteriors3:house,HouseInteriors4:house,TreeInteriors:house,
  MinishHouseInteriors:house,MinishVillage:village,MelarisMine:village,TownMinishHoles:house,
  MinishWoods:woods,DeepwoodShrineEntry:woods,DeepwoodShrine:deepwood,DeepwoodShrineBoss:deepwood,
  MinishPaths:field,CrenelMinishPaths:field,MtCrenel:mountain,GreatFairies:greatFairy,
  Caves:cave,MinishCracks:house,MinishCaves:cave,CrenelCaves:cave,ArmosInteriors:cave,
  CaveOfFlames:lava,CaveOfFlamesBoss:lava,SanctuaryEntrance:castle,Sanctuary:sanctuary,EzloCutscene:memory,
  CastorWilds:wilds,CastorDarknut:cave,CastorCaves:cave,Ruins:ruins,
  OuterFortressOfWinds:fort,FortressOfWinds:fort,FortressOfWindsTop:fort,InnerMazaal:boss
 };
 const special={
  town:festival,north:road,court:road,dojo,cc16:dojo,syrup:witch,h68_0:ambush,
  fieldSpring:fairy,trilbySpring:fairy,h50_18:fairy,h50_22:fairy,pm2:storm
 };
 for(const [id,entry] of Object.entries(rooms))entry[4]=special[id]??areas[entry[0]];
 function track(id){
  const f=dungeon.fort,w=dungeon.wind,c=dungeon.flame;
  const outro=dungeon.dark?.ending?.music;
  if(outro==='credits')return credits;
  if(outro==='wish')return wish;
  if(outro==='beat')return beat;
  if(outro==='wrath')return finalBoss;
  // CASTLE_BGM lasts through the assembly and clears back in North Field.
  if(stage>=15&&stage<=18&&rooms[id][4]===castle)return castleNoIntro;
  // The revelation keeps the collapse cue in all three sanctuary rooms
  // until the first visit to the transformed castle clears SEIIKI_BGM.
  if(stage===170&&rooms[id][0]==='Sanctuary')return collapse;
  if(darkCastle.here(id)){
   if(room===id&&darkEnemies.music?.())return ambush;
   if(dungeon.dark?.escape)return collapse;
   if(id==='h136_6'&&dungeon.dark?.flags?.[119]){
    if(!dungeon.dark.flags[123])return reborn;
    if(!dungeon.dark.ended)return null // V2 defeated, waiting for Zelda's rescue.
   }
  }
  if(palace.here(id)){
   const phase=dungeon.palace?.bossMusic;
   if(phase==='element')return element;
   if(id==='h113_0'&&!dungeon.palace?.boss||id==='h112_0'&&phase==='boss')return boss;
   if(room===id&&palaceEnemies.music())return fight
  }
  switch(id){
   case 'h96_14':if(dungeon.temple?.bossMusic==='element')return element;
    if(!dungeon.temple?.boss)return boss;break;
   case 'h96_16':if(dungeon.temple?.flags?.[70]&&!dungeon.temple?.flags?.[72])return fight;break;
   case 'h98_3':case 'h98_16':if(dungeon.town?.trials?.[id]?.active)return fight;break;
   case 'field':if(stage===0)return opening;if(stage<8)return approach;break;
   case 'bed':case 'hall':case 'smith':if(stage<5)return opening;break;
   case 'woods':if(stage===25&&!dungeon.rescued)return ambush;break;
   case 'd0':if(!dungeon.miniboss&&!dungeon.flags?.[23])return fight;break;
   case 'd8':if(!dungeon.cleared?.d8&&!dungeon.flags?.[47])return fight;break;
   case 'dBoss':if(dungeon.boss&&!dungeon.earth)return element;
    if(dungeon.intro&&!dungeon.boss)return boss;break;
   case 'f1':if(flames.inCaneArena()&&!c?.cleared?.f1&&!c?.flags?.[22])return fight;break;
   case 'gleerok':if(c?.boss&&!dungeon.fire)return element;
    if(c?.gleerokIntro&&!c.boss&&!dungeon.fire)return boss;break;
   case 'darknut':if(w?.darknut==='active')return fight;break;
   case 'bowCave':if(!w?.bowReady&&!w?.bow)return fight;break;
   case 'fort0':if(f?.flags?.[26]&&!f.flags[27])return fight;break;
   case 'fort16':if(f?.engaged?.fort16&&!f.flags?.[39])return fight;break;
   case 'fort23':if(hero.position.z>=5&&f?.engaged?.fort23&&!f.flags?.[48])return fight;break;
   case 'fort35':if(f?.engaged?.fort35&&!f.flags?.[66])return fight;break;
   case 'fort22':if(f?.mazaal?.intro&&!f.boss&&!f.flags?.[49])return boss;break
  }
  return rooms[id][4]
 }
 // Cutscenes use explicit pauses. Dynamic fight changes can also happen
 // without a room transition, including when restoring mid-battle.
 let playback;
 function cue(next,options){
  if(options){
   // Start explicit performances fresh, even after Stop or a chapter replay.
   if(music?.dispose)music.dispose();else music?.pause();
   music=null
  }
  playback=options;
  zone=next;play()
 }
 const dynamic=new Set(['h96_14','h96_16','woods','d8','f1','gleerok','darknut','bowCave','fort0','fort16','fort23','fort35','fort22']);
 function update(){
  if(sequence)return;
  if(!dynamic.has(room)&&!darkCastle.here()&&!palace.here())return;
  const next=track(room);
  if(zone!==next)cue(next)
 }
 return {track,update,cue,loopStart,records,get playback(){return playback},
  fight,boss,digging,vaati,ocarina,cucco,tournament,reborn,rescue,ezloTheme,element,received,trained,joined}
})();
const effects=['0004_SE_SY_MESSAGE_PASS','0005_SE_SY_MESSAGE_END','0007_SE_SY_GET_ITEM','0009_SE_SY_GET_RUPY'].map(n=>'SE_SYSTEM/007_'+n);
effects.push('SE_PLAYER/005_0015_SE_PL_SWORD_SWING','SE_PLAYER/005_0019_SE_PL_SWORD_HIT');
effects.push('SE_PLAYER/005_0155_SE_PL_JUMP','SE_SYSTEM/007_0052_SE_SY_MAP_FIELD_OPEN');
Object.assign(effects,{
 swimEnter:'SE_PLAYER/005_0040_SE_PL_WATER_IN',swimExit:'SE_PLAYER/005_0041_SE_PL_WATER_OUT',
 swimDive:'SE_PLAYER/005_0038_SE_PL_WATER_DIVE',swimStroke:'SE_PLAYER/005_0126_SE_PL_SWIM1',
 cuccoCry:'SE_MAPOBJ/008_0108_SE_MAP_CUCCO_VO1',cuccoGold:'SE_MAPOBJ/008_0109_SE_MAP_CUCCO_VO2',
 cuccoThrow:'SE_MAPOBJ/008_0148_SE_MAP_CUCCO_THROWN',cuccoLand:'SE_MAPOBJ/008_0146_SE_MAP_CUCCO_LANDING',
 portalNote:'SE_SYSTEM/007_0064_SE_AMIIBO_SE_SUCCESS',portalSpell:'SE_MAPOBJ/008_0253_SE_MAP_WARP_FIELD_START',
 portalBounce:'SE_ENVIROMENT/009_0061_SE_ENV_TANUKI_BOUND',portalShrink:'SE_MAPOBJ/008_0096_SE_MAP_WARP_FIELD2',
 bell:'SE_MAPOBJ/008_0136_SE_MAP_BIGTOWER_MOVE_STOP',
 doorOpen:'SE_MAPOBJ/008_0005_SE_MAP_DOOR_OPEN_UP',doorClose:'SE_MAPOBJ/008_0133_SE_MAP_DOOR_CLOSE',
 chestOpen:'SE_MAPOBJ/008_0013_SE_MAP_TBOX_OPEN',
 signBreak:'SE_MAPOBJ/008_0134_SE_MAP_WOODBOX_CRASH',
 rockSlide:'SE_MAPOBJ/008_0012_SE_MAP_ROCK_SLIDE',
 rockCrash:'SE_ENE_ANGLER/037_0013_SE_ENE_ANGLER_ROCK_CRASH',
 dig:'SE_PLAYER/005_0033_SE_PL_ITEM_DIG1',goronEat:'SE_ENE_DODONGO/056_0002_SE_ENE_DODONGO_EAT',
 portalFall:'LINK_VOICE/001_0108_SE_LINK_PV031_FALL_WARP',
 roll:'LINK_VOICE/001_0059_SE_LINK_PV018_JUMP_DASH',
 lift:'SE_PLAYER/005_0104_SE_PL_ITEM_LIFT',carry:'SE_PLAYER/005_0024_SE_PL_ITEM_CARRY',throwStone:'SE_PLAYER/005_0025_SE_PL_ITEM_THROW',
 scrubHurt:'SE_ENE_COMMON/034_0015_SE_ENE_ALL_STUN',
 jarFly:'SE_MAPOBJ/008_0092_SE_MAP_POT_FLY',jarBreak:'SE_MAPOBJ/008_0011_SE_MAP_POT_BREAK',
 jarCut:'SE_PLAYER/005_0023_SE_PL_POT_CUT',
 spit:'SE_ENE_OCTA/090_0001_SE_ENE_OCTA_ATTACK',octoHurt:'SE_ENE_OCTA/090_0002_SE_ENE_OCTA_DAMAGE',
 octoDead:'SE_ENE_OCTA/090_0003_SE_ENE_OCTA_DEAD',crack:'SE_ENE_OCTA/090_0006_SE_ENE_OCTA_CRACK',
 block:'SE_PLAYER/005_0010_SE_PL_SHIELD_ROCK',linkHurt:'LINK_VOICE/001_0117_SE_LINK_PV034_DAMAGE_S'
});
let music,muted=false,unlocked=false;
function sound(i){if(muted)return;let a=new Audio('audio/effects/'+effects[i]+'.wav');a.volume=.34*effectsVolume;a.play().catch(()=>{})}
function play(autoplay=false,denied){
 // Chapter 00 may start before a gesture. Let the browser decide whether
 // it can play, and keep the usual first-input unlock for gameplay.
 if((!unlocked&&!autoplay)||muted||zone==null){music?.pause();return}
 if(!music||music.track!==zone){
  if(music?.dispose)music.dispose();else music?.pause();
  // Prepare Web Audio for the walk after the streamed story finishes.
  if(autoplay)musicPlayer.unlock();
  music=musicPlayer.create(zone,soundtrack.playback);
  setMusicLevel()
 }else if(!music.paused||music.ended)return;
 const player=music;
 player.play().then(()=>{
  // An allowed automatic start can also continue into the opening walk.
  if(autoplay&&music===player&&!player.paused){
   if(player.suspended)denied?.();
   else unlocked=true
  }
 },error=>{
  if(error?.name==='NotAllowedError'&&music===player)denied?.()
 })
}
function unlock(){
 if(!muted)musicPlayer.unlock();
 if(!unlocked){
  unlocked=true;
  // The intro handles gestures itself so a paused film stays silent.
  if(!$('introDialog')?.open)play()
 }
}
function mute(){
 muted=!muted;
 if(!muted)musicPlayer.unlock();
 applyVolume();syncSettings();play()
}
function updateQuestVisibility(){
 const timed=townCucco.playing;
 $('quest').hidden=!easyMode||!hudElements.quest||!!sequence||!goal?.label||timed;
 if(!$('quest').hidden){
  const task=$('task'),hint=guideBossHint();
  if(hint||task.dataset.battle){
   const label=gameControls.hint(hint||goal.label);
   if(task.textContent!==label)task.textContent=label;
   if(hint&&!task.dataset.battle)task.dataset.battle='1';
   if(!hint)delete task.dataset.battle
  }
 }
 $('invObjective').hidden=!easyMode;
 $('cuccoScore').hidden=!timed||!!sequence
}
function refreshTask(){
 const count=skyCrypt.here()?dungeon.sky?.crypt?.keys:temple.here()?dungeon.temple?.keys:
  fortRoute.here()?dungeon.fort?.keys:flames.here()?dungeon.flame?.keys:isShrineRoom()?dungeon.keys:0;
 $('heldKeys').hidden=!count;
 if(count)$('heldKeys').textContent='⚿ '+count;
 $('task').textContent=gameControls.hint(goal?.label||'');
 if(townCucco.playing)$('cuccoScore').textContent=goal?.label||'';
 updateQuestVisibility()
}
// USA player.c: PlayerFallUpdate subtracts 2 of the 8 units per heart
// only after a same-room fall. The caller owns the landing or death warp.
function payFallDamage(){
 takeHeartDamage(2/8);hurt=32/60;hud()
}
// Equipment belongs to Link even in rooms without a puzzle for it.
// Keep activities that need his hands separate from room-specific targets.
function toolsAvailable(){
 return !townCucco.playing&&!flippers.swimming&&!bootsQuest.carrying&&
  !(room==='pm0'&&dungeon.road.bean)&&!(townRoute.here()&&townPeople.carryingStock)
}
function canUseCape(){
 return !!dungeon.palace?.cape&&(!tiny||room==='h53_8')&&toolsAvailable()
}
function hud(){
 const outline='M18 31C15 29 1.7 19 1.7 10.8A8.8 8.8 0 0 1 18 6 8.8 8.8 0 0 1 34.3 10.8C34.3 19 21 29 18 31Z';
 $('hearts').innerHTML=Array.from({length:maxHearts()},(_,i)=>{
  const fraction=Math.max(0,Math.min(1,hp-i));
  const icon='<path d="'+outline+'" fill="'+(fraction===1?'#fb4345':'#593f3d')+'"/>';
  const part=fraction>0&&fraction<1?'<svg width="'+(1.7+32.6*fraction)+'" height="33" overflow="hidden"><path d="'+outline+'" fill="#fb4345"/></svg>':'';
  return '<svg viewBox="0 0 36 33">'+icon+part+'<path d="'+outline+'" stroke="#fff4cc" stroke-width="2.3" fill="none"/><path fill="#9d152d" opacity=".53" d="M4 15Q19 27 32 13Q30 20 18 29Z"/><ellipse fill="#ffd7be" cx="10" cy="8" rx="4" ry="2.5" transform="rotate(-32 10 8)"/></svg>'
 }).join('');
 $('hearts').setAttribute('aria-label',hp+' of '+maxHearts()+' hearts');
 $('swing').dataset.label='';$('cash').textContent=String(dungeon.rupees).padStart(3,'0');
 $('gust').hidden=!jarRoom()||!dungeon.jar;
 $('dash').hidden=!dungeon.wild?.boots;
 $('bow').hidden=!windCombat.available();
 $('boomerang').hidden=!fortEnemies.canThrow();
 $('cape').hidden=!canUseCape();
 $('lantern').hidden=!dungeon.temple?.lantern||!toolsAvailable();
 $('lantern').innerHTML=gameControls.tag('l')+(dungeon.temple?.lit?' Extinguish':' Lantern');
 $('dig').hidden=!fortRoute.canDig();
 $('bow').innerHTML=gameControls.tag('v')+' Bow × '+Number(dungeon.wind?.arrows||0);
 $('cane').hidden=!flames.caneAvailable();
 $('bomb').hidden=!dungeon.road.bag||tiny||!toolsAvailable();
 $('bomb').innerHTML=gameControls.tag('b')+' '+(roadItems.holding?'Throw':'Bomb × '+Number(dungeon.road.bombs));
 refreshTask();
 $('swing').hidden=!shield&&!blade;$('swing').innerHTML=gameControls.tag(' ')+' '+(blade?'Slash':'Shield')
}
let canvasWidth=0,canvasHeight=0,canvasRatio=0;
function resize(){
 let ratio=innerWidth/innerHeight,w=Math.max(11.5,Math.min(23,12.1*ratio));
 if(small)w=Math.min(W+3,Math.max(11.5,ratio*10.8));
 let h=w/ratio;
 camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;
 camera.updateProjectionMatrix();
 // Rooms change the projection, but the WebGL drawing buffer only
 // needs to be reallocated when the viewport or pixel density changes.
 const density=Math.min(1.5,devicePixelRatio);
 if(canvasRatio!==density){
  renderer.setPixelRatio(density);canvasRatio=density
 }
 if(canvasWidth!==innerWidth||canvasHeight!==innerHeight){
  renderer.setSize(innerWidth,innerHeight);canvasWidth=innerWidth;canvasHeight=innerHeight
 }
}
window.onresize=()=>{runReplay.record('viewport',innerWidth,innerHeight);resize()};
function distance(o){return hypot(hero.position.x-o.x,hero.position.z-o.z)}
function project(x,y,z){let a=new V(x,y,z).project(camera);return [(a.x+1)*innerWidth/2,(1-a.y)*innerHeight/2]}
// Undo the camera's north/south foreshortening for drags and taps.
function pointerYaw(dx,dy){return Math.atan2(dx,dy/viewAxis.y)}
function place(el,o,offsetY=0){
 const [x,y]=project(o.x,o.h??o.y,o.z);
 el.style.left=Math.max(38,Math.min(innerWidth-38,x))+'px';
 el.style.top=Math.max(68,Math.min(innerHeight-105,y+offsetY))+'px'
}
hero=group(scene);const feet=shadow(scene,0,0,.92);
const original=makeLink(hero);
hero.animation=original.animation;
companion=original.ezlo;
equip();
function equip(){
 const bottle=showBottleSwing(original,action?.kind==='bottle'?action:null);
 const hands=bottle||darkEnding.filming||fortRoute.digging||windCombat.aiming||windCap.active||sanctuary.placing||flames.casting||portalFilm.state||gust.active||rolling||heldStone||roadItems.holding||/^(ocarina_|ladder_|float|carry|throw|idle_carry|push|item_get|ev_sleep|ev_wakeup|ev_outbed)/.test(hero.animation.name);
 // In the field Ezlo speaks from the ground. During the wish he leaves
 // to become the sage. The earlier rescue in the woods keeps Link's cap.
 const bare=cap ? !companion.visible&&hero.visible : !!capGround&&room==='castleNorth';
 dressLink(original,(cap||windCap.active)&&!bare,blade&&!hands&&!flippers.swimming,shield&&!hands&&!flippers.swimming,bare,townRent.activeCharm())
}
function note(t){
 clearTimeout(timeout);
 const toast=$('toast');
 toast.dataset.source=t;toast.textContent=gameControls.hint(t);
 timeout=setTimeout(()=>toast.textContent='',2400)
}
// The last played checkpoint and the high-water mark are separate. Replaying a
// chapter never discards later chapters. Old single-slot saves bootstrap both.
const archive=stored('minishArchive')||{starts:{},furthest:null};
// Keep the last safe checkpoint available for export even if the browser
// has no persistent storage. Never capture live combat or a partial scene.
let lastCheckpoint=stored('minishChapter3');
function writeCheckpoint(snapshot,record=true){
 lastCheckpoint=record?runReplay.checkpoint(snapshot):snapshot;
 persist('minishChapter3',lastCheckpoint)
}
if(typeof bombCaves!=='undefined')bombCaves.migrate();
// Ordinary enemies follow the current life, even when a chapter restores
// an earlier inventory. A USA placement address distinguishes two enemies
// of the same kind at the same spot. Room IDs isolate shared entity lists.
const enemyLife=(()=>{
 function defeated(record){return !!archive.defeats?.[room]?.includes(record.addr)}
 function kill(record){
  if(hp<=0||record.addr==null||defeated(record))return;
  const rooms=archive.defeats??={};
  (rooms[room]??=[]).push(record.addr);
  // Pico Bloom research counts defeats since a handoff, even across a
  // death. Never count a second hit on the same defeated placement.
  archive.enemyTotal=(archive.enemyTotal||0)+1;
  // Keep the checkpoint where it is. A kill may occur mid-air or during
  // a scripted attack, before the next safe position is available.
  persist('minishArchive',archive)
 }
 function revive(){
  townCucco.calm();
  if(!archive.defeats)return;
  delete archive.defeats;persist('minishArchive',archive)
 }
 return {defeated,kill,revive}
})();
// The inventory numbers rows in order. The first field is the persistent
// story stage, so adding a replay point never renumbers existing save keys.
const chapters=[
 [0,'Link’s home','Zelda’s visit and the delivery'],
 [5,'South Hyrule Field','Follow Zelda through the trees'],
 [8,'Picori Festival','Explore the square and meet Pina'],
 [13,'Hyrule Castle','The Business Scrub and the ceremony'],
 [18,'The king’s request','Set out for the Eastern Hills'],
 [22,'Eastern Hills','Take the eastern steps to the bridge into Minish Woods'],
 [23,'Minish Woods','Find the source of the cries'],
 [27,'The first Minish portal','Step onto the stump with Ezlo'],
 [28,'Through the hollow log','Cross the water at Minish size'],
 [30,'Minish Village','Meet the Forest Minish'],
 [33,'The four elements','Find the elder and return to Festari'],
 [35,'Deepwood Shrine','Take the path north of the abbey'],
 [37,'Rolling barrel','Free the barrel from its vines'],
 [39,'The Gust Jar','Clear the webs in the shrine'],
 [40,'Underground river','Steer the lily pad'],
 [41,'The Big Key','Return to the entrance hall'],
 [42,'Big Green Chuchu','Face the guardian of the shrine'],
 [44,'Earth Element','Return to Minish Village'],
 [45,'Gentari’s passage','The west passage is open'],
 [46,'Beyond the village','Visit Belari in Minish Woods'],
 [47,'The Bomb Bag','Return through the Eastern Hills'],
 [48,'Back in Hyrule Town','Meet the Hurdy-Gurdy Man'],
 [49,'The Spin Attack','Demonstrate your new skill'],
 [50,'The west gate','Leave Hyrule Town'],
 [51,'Trilby Highlands','Find the merchant below the highlands'],
 [52,'Mt. Crenel’s Base','Find water for the bean'],
 [53,'The first vine','Climb the new vine'],
 [54,'Mineral water','Plant the green bean'],
 [55,'The mountain path','Find the Grip Ring'],
 [56,'The Grip Ring','Climb to the summit'],
 [57,'Mt. Crenel Summit','Reach the mining passage'],
 [58,'Melari’s Mines','Find the master smith'],
 [59,'The broken blade','Leave through the west passage'],
 [60,'Cave of Flames','Enter the mine'],
 [61,'The compass','Open the chest and find the cart'],
 [62,'The small key','Change the tracks'],
 [63,'Cane of Pacci','Cross the lava'],
 [64,'The lower mines','Find the Big Key'],
 [65,'The Big Key','Open the boss door'],
 [66,'Gleerok','Defeat the guardian'],
 [67,'The Fire Element','Return to Mt. Crenel'],
 [68,'Back to Melari','Claim the White Sword'],
 [69,'The White Sword','Find the hidden doorway at Hyrule Castle'],
 [70,'Return to Hyrule Castle','Find the path through the cellar'],
 [71,'Elemental Sanctuary','Place the sword in the pedestal'],
 [72,'Earth and Fire','Follow the inscription on the tablet'],
 [73,'Two Links','Stand on both switches'],
 [74,'The infused blade','Leave the sanctuary'],
 [75,'Ezlo’s past','Return through Hyrule Town'],
 [76,'Western Wood','Find the bridge to Castor Wilds'],
 [77,'The swamp','Seek help at Rem’s shoe shop'],
 [78,'The sleeping shoemaker','Visit the Minish at the workbench'],
 [79,'A wake-up mushroom','Take the east gate to Lon Lon Ranch'],
 [80,'The ranch key','Bring the key to Talon'],
 [81,'Across the ranch','Find Syrup beyond Lake Hylia'],
 [82,'Back to Rem','Wake the shoemaker'],
 [83,'Pegasus Boots','Return to Castor Wilds'],
 [84,'Across the swamp','Explore Castor Wilds'],
 [85,'Castor Wilds','Find the Bow and the golden Kinstones'],
 [86,'The search continues','Explore the islands of Castor Wilds'],
 [87,'One treasure left','Complete the search in Castor Wilds'],
 [88,'The three guardians','Bring the golden Kinstones to the statues'],
 [89,'First fusion','Match the remaining two statues'],
 [90,'Second fusion','Find the last matching statue'],
 [91,'The path opens','Leave Castor Wilds to the south'],
 [92,'Wind Ruins','Find a way past the Armos'],
 [93,'The ancient path','Climb to the fortress'],
 [94,'Fortress of Winds','Explore the entrance hall'],
 [95,'The falling keys','Collect the small keys'],
 [96,'The divided hall','Follow the two paths'],
 [97,'Mole Mitts','Dig through the earth'],
 [98,'The Big Key','Return to the top floor'],
 [99,'Mazaal','Enter the guardian'],
 [100,'The rooftop','Read the stone tablet'],
 [101,'Ocarina of Wind','Follow the wind'],
 [102,'Lake Hylia','The lakeside Minish'],
 [103,'The Lost Elder','Hyrule Town Library'],
 [104,'Overdue Books','Find the first borrower'],
 [105,'A Hyrulean Bestiary','Return the first book'],
 [106,'Dr. Left','The secret passage'],
 [107,'Power Bracelets','The rafters'],
 [108,'Legend of the Picori','Return the second book'],
 [109,'Mayor Hagen','The lakeside cabin'],
 [110,'A History of Masks','Return the last book'],
 [111,'The Bookshelf','Find Elder Librari'],
 [112,'Librari’s Test','Beneath the library'],
 [113,'Flippers','Swim back to town'],
 [114,'The Lake Shrine','Shrink at the island'],
 [115,'Temple of Droplets','The frozen entrance'],
 [116,'A Frozen Key','Melt the ice in the east chamber'],
 [117,'The Big Key','Return to the entrance hall'],
 [118,'The Frozen Element','Open the two ceiling shutters'],
 [119,'The Waterfall','Follow the water through the lower floor'],
 [120,'Eastern Shutter','Follow the light through the ice'],
 [121,'Big Blue Chuchu','Bring in the light'],
 [122,'Flame Lantern','Melt the way back'],
 [123,'Two on Ice','Work together on the ice'],
 [124,'Sunlight','Return to the Water Element'],
 [125,'Big Octorok','The stolen element'],
 [126,'Water Element','Claim the heart and take the warp'],
 [127,'Temple Cleared','Return to Lake Hylia'],
 [128,'Gustaf’s Call','Return to the Elemental Sanctuary'],
 [129,'Back to the Sanctuary','Place the White Sword on the pedestal'],
 [130,'Three Links','Take the infused sword outside'],
 [131,'The Western Path','Cross the caves beneath North Hyrule Field'],
 [132,'Royal Valley','Follow the signs through the forest maze'],
 [133,'The Gravekeeper','Find Dampé in his house'],
 [134,'The Stolen Key','Dash into the tree holding the crow'],
 [135,'The Graveyard Gate','Return the key to Dampé'],
 [136,'The Royal Grave','Press all three switches together'],
 [137,'Royal Crypt','Recover a Small Key from the Gibdos'],
 [138,'The Key Blocks','Release the two falling keys with three Links'],
 [139,'The Royal Tomb','Light the torches and defeat the Gibdos'],
 [140,'Gustaf’s Kinstone','Find the source of the flow at Veil Falls'],
 [141,'Source of the Flow','Cross the bridge to the stone seal'],
 [142,'Opening the Falls','Enter the dark cave behind the stone seal'],
 [143,'Wind Crest','Climb the eastern rock face to the Wind Crest'],
 [144,'Veil Falls Summit','Follow the ledge west to the whirlwind'],
 [145,'Cloud Tops','Find five golden Kinstone pieces'],
 [146,'Mysterious Clouds','Fuse the five cloud pairs'],
 [147,'Great Whirlwind','Ride the great whirlwind'],
 [148,'Wind Tribe Tower','Meet Siroc on the fourth floor'],
 [149,'Siroc','Speak to the girl blocking the stairs'],
 [150,'Above the Tower','Ride the current to the Palace'],
 [151,'Palace of Winds','Cross the entrance bridges'],
 [152,'The Wizzrobes','Survive the successive waves'],
 [153,'Roc’s Cape','Leap onto the rising clouds'],
 [154,'Above the Grates','Cross between the two levels'],
 [155,'Four Crystals','Strike the four switches together'],
 [156,'Riding with Copies','Carry the formation across the moving platform'],
 [157,'The Arrow Switch','Release the falling key'],
 [158,'The West Passage','Use the falling key to unlock the west passage'],
 [159,'Wind Corridor','Pass the fans and climb to the fifth floor'],
 [160,'Ball and Chain','Defeat the soldiers and explore the west wing'],
 [161,'The Big Key','Unlock the door in the soldiers’ hall'],
 [162,'The Descent','Drop into the sealed chamber'],
 [163,'The Darknut','Defeat the Darknut and cross the new bridge'],
 [164,'The Last Door','Reach the giant whirlwind'],
 [165,'Gyorg Pair','Defeat both Gyorgs'],
 [166,'Wind Element','Claim the Heart Container and use the warp'],
 [167,'Four Elements','Return to the Wind Tribe roof'],
 [168,'Four Sword','Bring the Wind Element to the pedestal'],
 [169,'Stained Glass','Enter the hidden chamber'],
 [170,'Vaati Revealed','Return through the sanctuary hall'],
 [171,'Dark Hyrule Castle','Break the curse on the castle staff'],
 [172,'The Prison','Find King Daltus in the cells'],
 [173,'The King’s Key','Return to the entrance hall'],
 [174,'The Throne Room','Move the throne to reach the stairs'],
 [175,'Above the Castle','Ride the currents between the towers'],
 [176,'The Upper Floor','Unlock the route to the towers'],
 [177,'Four Towers','Recover the four Small Keys'],
 [178,'The Castle Big Key','Open the sealed gate'],
 [179,'The Bells','Reach Zelda before the third bell'],
 [180,'Three Darknuts','Clear the path to the ritual'],
 [181,'Vaati Reborn','Break through Vaati’s defenses'],
 [182,'Vaati Transfigured','Strike the eyes in formation'],
 [183,'Princess Zelda','Lift the stone curse'],
 [184,'Escape','Lead Zelda to the sanctuary'],
 [185,'Vaati’s Wrath','Defeat Vaati’s final form'],
 [186,'The Wish','Witness the castle’s restoration'],
 [187,'The End','See the closing scenes and credits']
];
function inventoryChapters(){
 const high=archive.furthest?.stage||0;
 return [{id:'resume',title:'Resume furthest progress',description:archive.furthest?.goal.label||'',unlocked:!!high,current:false},
 ...chapters.map(([id,title,description],i)=>({id,title,description,unlocked:id<=high&&(id<128||!!archive.starts[id]),current:stage>=id&&stage<(chapters[i+1]?.[0]??Infinity)}))]
}
function gameSnapshot(){
 const bank=flippers.savePosition();
 const takeoff=palaceMotion.jumpOrigin()||action?.windOrigin||skyCloud.savePosition();
 const p=signSavePosition(takeoff||bank||flames.savePosition());
 return {stage,goal:{...goal},tiny,maidVisits,room,x:p.x*16,y:p.z*16,
  townLayer:p.layer??townBridge.current(),
  ...journeyFlags(),escort:castlePassenger(),dungeon:structuredClone(dungeon),shrineLayer:bank?.shrineLayer??shrineLayer,hp}
}
function saveGame(){
 if(typeof bombCaves!=='undefined')bombCaves.remember(false);
 const snapshot=gameSnapshot();
 writeCheckpoint(snapshot);
 if(chapters.some(([n])=>n===stage)&&!archive.starts[stage])archive.starts[stage]=snapshot;
 if(!archive.furthest||stage>=archive.furthest.stage)archive.furthest=snapshot;
 persist('minishArchive',archive)
}
function legacyStart(n){
 const entry={
  5:['field',656,412,'Catch up with Zelda',...regions('ZeldaOutsideLinksHouse')[0].slice(0,2)],
  8:['town',...spots('PlayerIntro1')[0],'Find the storyteller',...stops[1]],
  13:['north',504,784,'Follow Zelda up the road',...regions('080157AC')[1].slice(0,2)],
  18:['council',...moves('PlayerEnters')[1],'Leave the castle to the south',136,348],
  22:['east',...earlyRoadSpawn('east'),'Descend the eastern steps toward the bridge',280,200],
  23:['woods',16,424,'Explore the woods',...ezRegions[0].slice(0,2)],
  27:['woods',896,944,'Step on the stump • R',...portalPos],
  28:['woods',...portalPos,'Cross the hollow log',540,968]
 }[n];
 if(!entry)return;
 const [room,x,y,label,gx,gy]=entry;
 return {stage:n,room,x,y,tiny:n===28,goal:{x:gx/16,z:gy/16,label,r:n===22?1.44:1.55,auto:n<27}}
}
function loadChapter(id){
 if(!inventoryChapters().some(c=>c.id===id&&c.unlocked))return;
 const s=id==='resume'?archive.furthest:archive.starts[id]||legacyStart(id);
 if(id!==0&&!s)return;
 portalFilm.clear();townRent.preview(false);
 if(!$('shade').hidden)journal();
 const entry=id===0?null:structuredClone(s);
 runReplay.start(entry,true);
 startChapter(entry)
}
function startChapter(s){
 stopRoll();
 for(const gift of [...hero.children])if(gift.userData.award)gift.removeFromParent();
 // Replay can interrupt the rescue, even halfway through the final hop.
 if(capGround){
  original.ezloMount.add(companion);
  liftBeak(companion,0);
  ezlo=null
 }
 sequence=action=dialog=dest=goal=aim=near=capGround=null;
 ack=holding=reflected=false;keys={};hp=3;phase=flash=blocking=hurt=slash=0;
 hero.scale.setScalar(1);original.scale.z=original.scale.x;feet.scale.set(1.84,1.4168,1);
 $('dialog').hidden=true;$('curtain').style.opacity=0;
 clearTimeout(timeout);$('toast').textContent='';
 if(!s){
  dungeon=newDungeon();stage=maidVisits=0;shield=blade=cap=tiny=false;setJourneyFlags({});
  writeCheckpoint(null);begin(opening());equip();hud()
 }else{
  restore(s);writeCheckpoint(s)
 }
}
function restore(s){
 restoreRoom(s);
 flippers.restorePosition()
}
function restoreRoom(s){
 portalFilm.clear();stopRoll();
 const n=s.stage;maidVisits=s.maidVisits||0;tiny=!!s.tiny;setJourneyFlags(s);
 dungeon=Object.assign(newDungeon(),structuredClone(s.dungeon||{}));
 dungeon.road={...newDungeon().road,...dungeon.road};shrineLayer=s.shrineLayer||1;
 fusionRewards.restoreBoomerang();
 if(typeof bombCaves!=='undefined')bombCaves.remember();
 // Older shrine checkpoints may predate the separate village flags.
 if(dungeon.earth||n>=36&&isShrineRoom(s.room))jabberNut=priestTalk=elderTalk=shrineOpen=villageIntro=shrineIntro=true;
 hp=Math.min(maxHearts(),s.hp||maxHearts());
 // Older clears could be autosaved after declining the credits prompt.
 // Restore the playable companion and rewards without touching the film.
 if(n===187&&dungeon.dark?.ended){
  dungeon.dark.creditsSeen=dungeon.dark.gameClear=true;
  companion.visible=true
 }
 if(n>=168&&n<187)darkStory.restore(n);
 stage=n;shield=n>=12&&!dungeon.town?.shieldThief&&dungeon.road?.goronTimer===undefined;blade=n>=18;cap=n>=26;
 // Old saves used the festival version of the same North Field grid.
 if(n===19&&s.room==='north')s={...s,room:'castleNorth'};
 sceneFor(s.room,s.x,s.y);
 indoorFurniture.recover();
 recoverTreeEntrance();
 digPassage.restoreOutside();
 // Old saves could stand over the Southern Path pit. Start on the
 // closer bank, facing the mushroom in the opposite lane.
 if(room==='south'&&groundCodes[(s.y>>4)*W+(s.x>>4)]===33){
  const west=s.x<248;
  placeAt(hero,west?200:296,west?152:168);
  hero.rotation.y=west?pi/2:-pi/2;focus.copy(hero.position)
 }
 if(townBridge.present()){
  townBridge.sync(s.townLayer||1);
  hero.position.y=groundHeight(hero.position.x,hero.position.z)+.04
 }
 if(homeMasks){goal=resumeHome();equip();hud();return}
 if(n>=28){if(s.room==='woods'&&n===28&&s.x===portalPos[0]+19&&s.y===portalPos[1])placeAt(hero,...portalPos);populateJourney();if(room==='returnTown')restoreMarketPosition();journeyGoal(false);equip();return}
 if(n>=5&&n<=7)zelda=princess(...chase[n-5]);
 if(n>=8&&n<=12){populate();restoreMarketPosition();if(n!==12)zelda=princess(...stops[n-7])}
 if(n>=12&&n<=15)restoreEscort(s);
 if(n===16)maid(true);
 if(n===18){
  castleDeparture.populate();
  const [label,x,y]=castleDeparture.objective();
  goal={label,x:x/16,z:y/16,auto:false};equip();hud();return
 }
 if(earlyRoadStage[room]===n){
  earlyRoadActors();
  if(room==='castleNorth'&&!valid(hero.position.x,hero.position.z))placeAt(hero,...earlyRoadSpawn());
  goal=null;earlyRoadGoal();equip();return
 }
 if(n>=23&&n<=27&&room==='woods')firstWoodsActors();
 if(n===24||n===25){
  makeEzlo();spawnOctoroks(n===25?dungeon.rescueDefeats:[]);
  if(n===25){
   // Older saves could leave the clearing while the Octoroks were alive.
   // Keep in-bounds combat positions and restore only stranded players.
   const {x,z}=hero.position;
   if(mobs.length&&!dungeon.rescued&&(x<48||x>=60||z<18||z>=28||!valid(x,z)))
    placeAt(hero,...ezRegions[1].slice(0,2));
   npc(ezlo,()=>hat(dungeon.rescued?21:20));phase=0;
   if(!mobs.length&&!dungeon.rescued)begin(rescued())
  }
 }
 goal=s.goal;equip();hud()
}
function walkDirection(){
 return [+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),
         +(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0)]
}
// Register only movable faces. The room's own action still checks the
// destination, keys, clone formation and other puzzle state at contact.
function registerPush(o,options={}){
 (things.pushables??=new Map()).set(o,options);
 return o
}
function pushOnContact(dx,dz){
 if(!things.pushables||keys.shift||keys.g||blocking||hurt||slash||rolling||movingTool||gust.active||heldStone||
    roadItems.holding||roadItems.charging||roadItems.spinning||windCombat.aiming||rockBusy()||inLily()||
    flippers.swimming||flippers.falling||wildRoute.charging||wildRoute.dashing||wildRoute.sinking||
    windCap.active||flames.inPit||flames.flying||flames.casting||townCucco.playing||dungeon.road.bean)return;
 // Ignore glancing and diagonal movement, but tolerate a little stick drift.
 const [x,z]=walkDirection(),u=abs(x)>abs(z)*3?Math.sign(x):0,v=abs(z)>abs(x)*3?Math.sign(z):0;
 if(dx*u+dz*v<=0)return;
 const p=hero.position;
 for(const [o,{width=1,action,allowTiny}] of things.pushables){
  if(!o.visible||o.used||tiny&&!allowTiny)continue;
  const a=o.position.x-p.x,b=o.position.z-p.z,forward=a*u+b*v,side=abs(a*v-b*u);
  if(side>=width/2||forward<=side||forward>width/2+.56)continue;
  if(o.kind==='pot'){
   if(!reachableJar(o))continue;
   useJar(o,true)
  }else{
   const data=o.userData;
   if(!onHeroLevel(o.floor??o.position.y)||data.approach&&!data.approach())continue;
   const move=action?action(u,v):data.name&&distance(o.position)<(o.range??data.reach??1.76)&&data.talk?.();
   if(!move)continue;
   begin(move)
  }
  // begin() consumes a key or touch until release. Do the same for the
  // analog axis so a held stick cannot repeat a push or a blocked sound.
  gameControls.releaseStick(u?u<0?'a':'d':v<0?'w':'s');
  return !!sequence
 }
}
// A direction and an item can arrive in the same input poll, before the
// next walking step has turned Link. Aim from that input at button-down.
function toolHeading(){
 const [x,z]=walkDirection();
 return x||z?Math.atan2(x,z):hero.rotation.y
}
function update(dt){
 // Advance each shot once, even in homes and shops that have no combat
 // update, and when a room-specific movement handler takes over.
 if(windCombat.aiming||windCombat.arrows.length)windCombat.shootFrame(dt);
 if(fortEnemies.throwing)fortEnemies.boomerangFrame(dt);
 flames.fire(dt);
 if(sequence)return;
 if(room==='h40_5'&&townRoute.cabinRide(dt))return;
 if(palaceMotion.fieldJump()){
  if(room==='returnTown')return townGames.fly(dt);
  palaceMotion.update(dt);palaceMotion.animate(dt);
  if(room==='h53_8')heartRooms.update(dt);
  return
 }
 if(sky.busy())return sky.update(dt);
 const p=hero.position;
 let [dx,dz]=walkDirection(),contactX=0,contactZ=0;
 if(rolling){dx=rolling.x;dz=rolling.z}
 if(dx||dz)dest=null;
 if(dest){
 const path=dest.path??=route(p,dest);
 while(path.length&&distance(path.at(-1))<.002)path.pop();
 if(!path.length){
  // Tapping the arrow under Link has no remaining walking waypoints.
  if(flames.here()&&flames.tryDrop())return;
  if(fortRoute.here()&&fortRoute.tryDrop())return;
  if(ranchCane.tryDrop())return;
  if(room==='lake'&&dropletsLedges.tryDrop())return;
  if(heartRooms.tap(dest)||townRoute.tap(dest))return;
  if(dest.facing!==undefined)hero.rotation.y=dest.facing;
  dest=null
 }
 else{dx=path.at(-1).x-p.x;dz=path.at(-1).z-p.z}
 }
 if(temple.here()&&room!=='h96_3'&&templePuzzles.motion)[dx,dz]=templePuzzles.motion(dt,dx,dz);
 const burn=temple.here()&&templeEnemies.burnMotion(dx,dz);
 if(burn)[dx,dz]=burn;
 let length=hypot(dx,dz);
 const swim=flippers.advance(dt,length>.001);
 const dash=wildRoute.speed(dt,length>.001&&!flippers.swimming&&!roadItems.great);
 // A stick or finger can aim the nozzle independently while walking.
 // On a leaf or braced at a mushroom, directions only turn the jar.
 if(gust.active&&length>.001)hero.rotation.y=gust.stickAim??gust.pointerAim??Math.atan2(dx,dz);
 if(roadItems.spinning&&!roadItems.great){dest=null}
 else if(gust.active?jarBraced():inLily()){
  if(!gust.active&&length>.001)hero.rotation.y=Math.atan2(dx,dz)
 }else if(rolling)advanceRoll(dt);
 else if(length>.001&&(!rockBusy()||hero.animation.toolThrow)){
 let step=Math.min(length,dt*(dest?1:gameControls.speed)*(roadItems.great?1.5*60/16:swim??dash??(wildRoute.sinking?.68:tiny&&!townRoute.macro()&&!windRoute.large(room)&&room!=='shoeBench'?2.8125:flames.flying?6.6:heldStone?3.9:keys.shift&&!wildRoute.charging?8:5.2)));
 if(room==='h68_0'||room==='h15_0'||room==='h19_0')step*=townDream.mobility();
 if(burn)step=Math.min(length,dt*burn[2]);
 let x=p.x+dx/length*step,z=p.z+dz/length*step;
 if(room==='barrel'&&!gust.active&&!dest&&abs(dx)>.01&&!dz){
  const box=boxes.find(o=>abs(o.position.z-p.z)<.47&&abs(o.position.x-p.x)<.84&&
    (o.position.x-p.x)*dx>0&&valid(o.position.x+Math.sign(dx),o.position.z));
  if(box)return begin(pushBox(box))
 }
 if(homeMasks){
  // Sample short steps through the half-tile furniture corners. Stop on
  // contact so a long running frame cannot skip the narrow outside edge.
  const steps=Math.ceil(step*16),u=(x-p.x)/steps,v=(z-p.z)/steps;
  for(let n=0;n<steps;n++){
   // A held Up reaches the chest with Link's hands before his feet.
   // Stop at the first valid probe so his head leaves the lid visible.
   if(things.smithChest&&!dest&&!dx&&dz<0&&smithChestFront())break;
   if(playerStep(p.x+u,p.z+v)){p.x+=u;p.z+=v}
   else if(dest){dest=null;break}
   else{
    if(playerStep(p.x+u,p.z))p.x+=u;
    if(playerStep(p.x,p.z+v))p.z+=v
   }
   if(homeExit(p.x,p.z))break
  }
 }else if(wildRoute.dashing){
  // At three pixels a tick, a slow render can otherwise skip a thin mask.
  const startX=p.x,startZ=p.z,steps=Math.ceil(step*16),u=(x-p.x)/steps,v=(z-p.z)/steps;
  for(let n=0;n<steps;n++){
   if(!bootsStep(p.x+u,p.z+v)){dest=null;break}
   p.x+=u;p.z+=v;
   if(townBridge.present())townBridge.sync();
   if(flippers.unsafe(p.x,p.z))break
  }
  if(!flippers.unsafe(p.x,p.z)){swordSkills.dash();bootsImpact.sweep(startX,startZ)}
 }else if(heroStep(x,z)){p.x=x;p.z=z;if(dest)dest.replanned=false}
 else if(dest){
  // A patrol or roaming animal can step into a clear tap path.
  const movingActors=room==='returnTown'||stage===18&&room==='castleHall'||journeyLocks.some(p=>p.visible&&p.userData.animal);
  // Replan once from this position. A second blocked first step must
  // not restart a full room search on every tick of an unchanged tap.
  if(movingActors&&!dest.replanned&&blockedByActor(x,z)){dest.path=null;dest.replanned=true}
  // Keep a tap through foliage until the first charged step can clear it.
  else if(!wildRoute.charging)dest=null
 }
 else{
  if(heroStep(x,p.z)){p.x=x;if(townBridge.present())townBridge.sync()}
  else contactX=dx;
  if(!flippers.unsafe(p.x,p.z)&&heroStep(p.x,z))p.z=z;
  else contactZ=dz
 }
 if(!gust.active&&!windCombat.aiming)hero.rotation.y=Math.atan2(dx,dz)
 }
 if(townBridge.present())townBridge.sync();
 hero.position.y=footing(p.x,p.z)+.04;
 if(flippers.tryFall())return;
 flippers.sync();
 hero.visible=!hurt||Math.floor(hurt*12)%2===0;
 if(!burn&&(contactX||contactZ)&&pushOnContact(contactX,contactZ))return;

 // Inventory throws use the same clip as a loose rock but leave walking,
 // collisions and room updates running throughout the follow-through.
 if((heldStone||rockBusy()&&!hero.animation.toolThrow)&&!flames.enteringHole()){
  if(stage===25&&mobs.length)fight(dt);
  if(isShrineRoom()){
   shrineLayer=deckLayer(p.x,p.z);
   shrineFight.update(dt)
  }
  return
 }
 if(stage>=8&&stage<=12&&p.z>=59.35){
 return begin(festivalTurnBack())
 }
 if(stage===13||stage===15)return castleRoadTrigger();
 if(stage>=8&&stage<12&&p.z<26.2&&abs(p.x-12.5)<1.12&&p.z>24.4&&dz<0){p.z=26.2;dest=null;if(rolling)rolling.blocked=true}
 if(stage===14)return shieldNut(dt);
 if(stage===18)return castleDeparture.update(dt);
 if(earlyRoadStage[room]===stage)return earlyRoadUpdate(dt);
 if(stage<28&&room==='woods'&&fieldHearts.update())return;
 if(stage===25)fight(dt);
 if(stage===26&&p.x<1.6&&abs(p.z-26.5)<1.3){placeAt(hero,40,424);begin(hat(26));return}
 if(isShrineRoom())return updateDungeon(dt);
 if(homeMasks){
  const to=homeExit(p.x,p.z);
  if(to)begin(homePassage(to));
  else bedroomRest(p.x,p.z);
  return
 }
 if(stage>=28)return journeyUpdate(dt);
 if(goal.auto&&(room==='woods'&&(stage===23||stage===24||stage===26)?woodsEventReached():distance(goal)<goal.r))begin(events[stage]())
}
function footing(x,z){
 const base=groundHeight(x,z);
 if(inLily())return base+.17;
 if(room!=='woods'||stage<27)return base;
 if(tiny&&ridingPad(x,z))return .09;
 const r=hypot(x-57.5,z-59);
 return base+.77*T.MathUtils.smoothstep(1.11-r,0,.4)
}
// A regular deck step is .61 tiles here. Compare the standing surfaces,
// not a held object's bounce or an actor's animated bones.
function onHeroLevel(y){return abs(hero.position.y-.04-y)<.55}
function talkDistance(o){
 // At a staffed counter, measure from its customer side for both the
 // prompt and the choice between the seller and a nearby passerby.
 if(o.userData.stall&&!tiny){
  const dz=hero.position.z-o.position.z-2,dx=hero.position.x-o.position.x;
  if(dz>=0&&dz<.75&&abs(dx)<1.5)return hypot(dx,dz)
 }
 return distance(o.position)
}
function withinReach(o){
 if(o.userData.approach&&!o.userData.approach())return false;
 return onHeroLevel(o.position.y)&&talkDistance(o)<(o.userData.reach??(o.userData.box?1.38:1.76))
}
function nearest(){
 if(movingTool){near=null;return}
 if(flippers.swimming){near=null;return}
 if(rolling||gust.active||heldStone||roadItems.holding||roadItems.spinning||rockBusy()){near=null;return}
 const bomb=roadItems.liftTarget();
 // The Bomb button detonates a remote. For a regular bomb it can still
 // lift the bomb while Interact operates a nearby object.
 if(bomb&&dungeon.road.remoteBombs){near=bomb;return}
 nearestObject();
 if(!near&&bomb)near=bomb
}
function nearestObject(){
 if(things.smithChest&&smithChestFront()&&cos(hero.rotation.y)<-Math.SQRT1_2){near=things.smithChest;return}
 if(townCucco.playing){near=townCucco.near();return}
 if((near=itemDrops.fairyTarget(true)))return;
 if(flames.here()){near=flames.target();return}
 if(room==='h112_26'||dropletsTraps.hasJars()||(room==='ranchHouse'||room==='ranchEast'||room==='castorPassage'||sky.here()||temple.here()||fortRoute.here())&&!tiny){
  if(room==='h112_26'&&tiny){
   const u=sin(hero.rotation.y),v=cos(hero.rotation.y),p=hero.position;
   near=fixtures.filter(o=>{
    if(o.kind!=='pot'||!reachableJar(o))return false;
    const dx=o.position.x-p.x,dz=o.position.z-p.z;
    return dx*u+dz*v>0&&abs(dx*v-dz*u)<.52
   }).sort((a,b)=>distance(a.position)-distance(b.position))[0]
  }else near=fixtures.find(o=>o.kind==='pot'&&reachableJar(o));
  if(near?.palaceJar)near.userData.name=tiny?'Push jar':'Lift jar';
  if(near)return
 }
 if(isShrineRoom()){near=shrineTarget();return}
 if(temple.here()&&(near=templeObjects.pairedTarget()))return;
 const targets=people.filter(o=>o.visible&&(!o.userData.ride||tiny)&&(o.userData.talk||(stage===11&&o===zelda))&&withinReach(o))
 .sort((a,b)=>talkDistance(a)-talkDistance(b));
 // Gale stands two tiles south of a chest. At the shared approach,
 // turning around should switch between speaking and opening the lid.
 if(room==='h48_0'&&targets.length>1){
  const u=sin(hero.rotation.y),v=cos(hero.rotation.y),p=hero.position;
  near=targets.find(o=>(o.position.x-p.x)*u+(o.position.z-p.z)*v>.5);
  if(near)return
 }
 near=targets[0]||townRoute.prompt()||townRoute.ladder()||closestRock()
}
$('fuseTown').onclick=()=>townFusion.fuse();
function resizePoint(){
 if(movingTool||rolling||gust.active||heldStone||rockBusy()||roadItems.holding||roadItems.spinning||
    windCap.active||flames.inPit||flippers.falling||palaceMotion.fieldJump()||sky.busy()||dungeon.road.bean)return;
 const portal=nearbyPortal();
 if(portal)return portal.position??portalFilm.lip(portal)
}
function showResizePrompt(p,label){
 const button=$('resizePrompt'),html=gameControls.tag('r')+' '+label;
 if(button.innerHTML!==html)button.innerHTML=html;
 const [sx,sy]=project(p.x,p.y+.8,p.z);
 const [hx,hy]=project(hero.position.x,hero.position.y+2.35*hero.scale.x,hero.position.z);
 const compact=innerWidth<=760||innerHeight<=530;
 const margin=74,clampX=x=>Math.max(margin,Math.min(innerWidth-margin,x));
 let x=clampX(sx),y=Math.min(sy,innerHeight-(innerWidth<=615?175:compact?155:110));
 if(abs(hx-x)<margin+16)y=Math.min(y,hy-8);
 // Leave the Easy arrow pointing at the portal. Other nearby actions
 // (such as lifting a jar) keep their own prompt and key.
 const actions=$('actionsPrompt');
 for(const [el,width,clearance] of [[$('guideArrow'),94,28],[actions,margin+actions.offsetWidth/2,actions.offsetHeight+6]]){
  if(el.hidden)continue;
  const left=parseFloat(el.style.left),top=parseFloat(el.style.top);
  if(abs(left-x)<width&&abs(top-y)<74)y=Math.min(y,top-clearance)
 }
 // Near a north wall the room title occupies the space above the rim.
 const titleBottom=compact?75:112;
 if(y<titleBottom+52&&abs(x-innerWidth/2)<innerWidth*.25+margin){
  const left=sx>innerWidth-margin-110||sx<innerWidth/2&&sx>=margin+110;
  x=clampX(sx+(left?-110:110));y=titleBottom+52
 }
 button.style.left=x+'px';button.style.top=Math.max(60,y)+'px'
}
// Match the input dispatch order. While carrying or in flight, Interact
// acts on Link even when a conversation or chest would be in reach.
function nearbyActions(){
 if(movingTool||rolling||flippers.falling)return [];
 if(vaatiBoss.busy())return [{key:'e',label:'Break free · press repeatedly'}];
 if(flames.inPit)return flames.canHop?[{key:'e',label:'Hop out'}]:[];
 if(flippers.swimming)return flippers.actions();
 if(palaceMotion.gliding()||skyCloud.busy())return [{key:'e',label:'Land'}];
 if(windCap.active||palaceMotion.airborne())return [];
 if(roadItems.holding)return [{key:'e',label:'Throw'},{key:'b',modify:true,label:'Place bomb'}];
 if(heldStone)return heldStone.phase==='hold'?[{key:'e',label:'Throw'}]:[];
 if(room==='pm0'&&dungeon.road.bean)return [{key:'e',label:'Throw'}];
 const actions=[];
 if(near&&near.kind!=='portal'){
  const data=near.userData,catching=data.drop===96;
  if(data.pour||catching){
   const slot=typeof backpack==='undefined'?'':backpack.quickItem()||'';
   const ready=catching?bootsQuest.empty(slot):bootsQuest.canPour(slot,data.accepts);
   if(!ready){
    const owned=catching||bootsQuest.bottles.some(id=>bootsQuest.canPour(id,data.accepts));
    const label=catching?'Equip an empty bottle':owned?data.equip:data.equip.replace('Equip','Find');
    actions.push({key:owned?'i':'',label,target:near})
   }
   else if(!slash&&itemDrops.canBottle())actions.push({key:'quick',label:data.name,target:near})
  }else{
   const label=typeof data.prompt==='function'?data.prompt():data.prompt??data.name;
   const alternate=data.alternate??(near.kind==='pot'&&!(near.palaceJar&&tiny)?'Push':'');
   if(label)actions.push({key:'e',label,target:near});
   if(alternate)actions.push({key:'e',modify:true,label:alternate,target:near})
  }
 }
 const bomb=roadItems.bombPrompt();
 if(bomb&&actions.length<2)actions.push(bomb);
 return actions
}
function actionButton(id,action){
 const button=$(id);
 button.hidden=!action;
 if(!action)return;
 const {key='',label,modify=false}=action;
 if(button.dataset.key!==key){
  button.dataset.key=key;button.disabled=!key
 }
 if(button.dataset.modify!==String(modify))button.dataset.modify=String(modify);
 if(!key){
  if(button.textContent!==label)button.textContent=label;
  return
 }
 const html=gameControls.tag(key,modify)+' '+label.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 if(button.innerHTML!==html)button.innerHTML=html
}
function showActions(actions,lifting){
 const partner=townFusion.target,group=$('actionsPrompt');
 const target=actions[0]?.target||partner||hero;
 actionButton('prompt',actions[0]);
 actionButton('alternatePrompt',actions[1]);
 actionButton('fusionPrompt',partner&&{key:'fuse',label:partner!==target&&partner.userData.name?'Fuse · '+partner.userData.name:'Fuse'});
 group.hidden=!actions.length&&!partner;
 if(group.hidden)return;
 const p=target.position;
 // Leave the burning fuse visible between the carry animation and the prompts.
 const heroHeight=roadItems.holding?3.4:2.45;
 const height=target.userData.promptHeight??(target===hero?heroHeight*hero.scale.x:lifting?1.31:partner===target?2.55:1.9);
 const [sx,sy]=project(p.x,p.y+height,p.z);
 const compact=innerWidth<=760||innerHeight<=530;
 const margin=(group.offsetWidth||150)/2+8,h=group.offsetHeight||48;
 const x=Math.max(margin,Math.min(innerWidth-margin,sx));
 let y=Math.min(sy,innerHeight-(innerWidth<=615?175:compact?155:110));
 // Leave the room title and north wall visible. Smith's chest sits
 // directly under the title, so place its cue just below Link's feet.
 const titleBottom=innerWidth<=615?93:compact?75:112;
 if(target===things.smithChest||y<titleBottom+h&&abs(x-innerWidth/2)<innerWidth*.22+margin){
  y=project(hero.position.x,hero.position.y,hero.position.z)[1]+h+12
 }
 group.style.left=x+'px';group.style.top=Math.max(h+8,Math.min(innerHeight-64,y))+'px'
}
function prompts(present=true){
 // Keep partner selection and cutscene cancellation synchronous. During
 // catch-up only the last step needs DOM layout and projected prompts.
 townFusion.tick();
 if(!present&&!sequence)return;
 const portal=!sequence&&resizePoint(),resizeLabel=tiny?'Grow':'Shrink';
 $('location').hidden=!hudElements.location||windCap.active||!!aim?.hideLocation||room==='court'&&!!sequence;
 $('controls').hidden=!!sequence;
 updateQuestVisibility();
 $('marker').hidden=true;
 $('guideArrow').hidden=true;
 $('resizePrompt').hidden=!portal;
 if(dialog?.id==='17:38'||action?.exclamation||action?.question){
  $('marker').hidden=false;$('marker').textContent=action?.exclamation?'!':'?';
  place($('marker'),{x:hero.position.x,z:hero.position.z,h:hero.position.y+2.55})
 }
 if(sequence){
  $('actionsPrompt').hidden=$('prompt').hidden=$('alternatePrompt').hidden=$('fusionPrompt').hidden=true;
  $('askEzlo').hidden=true;
  if(typeof handheld!=='undefined')handheld.cancel();
  return
 }
 if(townRoute.active()||room==='woods')$('dig').hidden=!fortRoute.canDig();
 $('roll').disabled=!canRoll();
 const actions=nearbyActions(),primary=actions[0];
 const alternate=actions.find(a=>a.key==='e'&&a.modify)?.label;
 $('pull').hidden=!alternate;
 if(!$('pull').hidden&&$('pull').dataset.mode!==alternate){
  $('pull').dataset.mode=alternate;
  $('pull').innerHTML=gameControls.tag('e',true)+' '+alternate
 }
 const lifting=near?.kind==='pot'||near?.kind==='cucco'||near?.kind==='playerBomb'||near?.userData.rockCell!==undefined;
 $('askEzlo').hidden=!hudElements.touch||!gameControls.usingTouch||!cap||movingTool||flippers.swimming||heldStone||rockBusy()||
  rolling||gust.active||sky.busy()||palaceMotion.airborne()||flames.inPit||darkEnemies.cursed()||windCap.active;
 $('talk').hidden=false;
 if(flippers.swimming)flippers.prompts();
 else{
 const talkLabel=primary?.key==='e'&&!primary.target?(vaatiBoss.busy()?'Escape':primary.label):
  lifting?(near.palaceJar&&tiny?'Push':'Lift'):'Interact';
 if($('talk').dataset.label!==talkLabel){
  $('talk').dataset.label=talkLabel;$('talk').innerHTML=gameControls.tag('e')+' '+talkLabel
 }
 if(!$('bomb').hidden&&$('bomb').dataset.carry!==String(roadItems.holding)){
  $('bomb').dataset.carry=String(roadItems.holding);hud()
 }
 $('gust').hidden=!jarRoom()||!dungeon.jar||!!heldStone||rockBusy();
 $('swing').hidden=!shield&&!blade&&!heldStone;
 let control=blade?'Slash':'Shield';
 if(heldStone||roadItems.holding)control='Throw';
 else if(portal)control=resizeLabel;
 else if(roadItems.charging){
  const split=(room==='sanctuary'||room==='h46_2'||townRoute.splitRoom()||room==='ranchCave'||room==='tunnel'||fortRoute.splitRoom()||temple.splitRoom()||sky.splitRoom())&&dungeon.sanctuary?.infused;
  control=split?(roadItems.splitReady?'Walk':'Charge'):(roadItems.ready?'Release':'Charge')
 }
 if($('swing').dataset.label!==control){$('swing').dataset.label=control;$('swing').innerHTML=gameControls.tag(portal?'r':' ')+' '+(control==='Slash'?'Sword':control)}
 }
 if(typeof handheld!=='undefined')handheld.refresh();
 if(easyMode&&hudElements.arrow&&$('marker').hidden)drawGuide();
 showActions(actions,lifting);
 if(portal)showResizePrompt(portal,resizeLabel)
}
function interact(){
 if(movingTool)return;
 if(!$('shade').hidden||rolling)return;
 if(sequence){
  if(dialog?.confirm)return dialog.confirm();
  if(dialog)ack=true;
  return
 }
 if(flippers.swimming)return flippers.stroke();
 if(canUseCape()&&palaceMotion.airborne())return palaceMotion.land();
 if(sky.busy()&&(!(palace.here()||darkCastle.here())||palaceMotion.gliding()))return (palace.here()||darkCastle.here())?palaceMotion.land():skyCloud.land();
 if(windCap.active)return;
 if(roadItems.holding)return roadItems.bomb();
 if(heldStone)return throwRock();
 if(room==='pm0'&&dungeon.road.bean)return begin(ascent.throwBean());
 nearest();if(!near)return;
 if(near.kind==='playerBomb')return near.userData.lift();
 if(near.userData.drop===96)return note('Equip an empty bottle and press H.');
 if(near.userData.rockCell!==undefined)return liftRock(near);
 if(near.kind==='pot')return useJar(near,keys.shift);
 if(near===things.smithChest||isShrineRoom()||flames.here()||temple.here()||sky.here())return begin(near.userData.talk());
 face(hero,near);if(!ascent.here()||near.animation)face(near,hero);
 if(near===zelda&&stage===11)begin(raffle());else begin(near.userData.talk())
}
function tick(dt,present=true){
 if(gameplayPaused())return;
 if(!runReplay.recording)return simulate(dt,present);
 runReplay.step();
 try{simulate(dt,present)}finally{runReplay.endStep()}
}
function gameplayPaused(){
 return demoScreen.active||!$('shade').hidden||$('introDialog')?.open
}
function simulate(dt,present){
 if(typeof goronRooms!=='undefined')goronRooms.clock?.(dt);
 if(!sequence&&typeof townRent!=='undefined')townRent.tick(dt);
 if(!sequence)townCucco.tick(dt);
 updateGround(dt);time+=dt;flash=Math.max(0,flash-dt);hurt=hurt<=dt+1e-10?0:hurt-dt;blocking=Math.max(0,blocking-dt);
 updateEffects(dt);advanceSword(dt);swordSkills.update(dt);movePads(dt);mushroomJar.tick(dt);
 if(flames.here()){updateShrineArt(dt);flames.animateCharge(dt)}
 if(sequence)pump(dt);
 else{
  if(movingTool)pump(dt);
  if(!sequence)update(dt)
 }
 if(gust.active&&!sequence)advanceGust(dt);
 soundtrack.update();
 if(stage>=12&&stage<=15)advanceEscort(dt);
 updateThrown(dt);
 itemDrops.update(dt,gust.active&&!gustShot.loaded());
 if(isShrineRoom())animateDungeon(dt);
 if(rolling&&(sequence||!hero.visible||hero.animation.name!=='jump'))stopRoll();
 nearest();animateCast(dt);ascent.afterAnimation();updateCarry();roadItems.update(dt);
 if(!sequence&&(firstRoadFight()||onCrenelRoad())&&!flames.here()&&typeof roadEnemies!=='undefined')roadEnemies.update(dt);
 if(!sequence)townCucco.retaliate(dt);
  equip();animateEzlo(dt);sanctuary.animate(dt);wildRoute.animate(dt);fortRoute.animate(dt);temple.animate(dt);sky.animate(dt);
 flippers.pose();
 if(rolling){
  rollPose(original,hero.animation.frame,cap);
  if(rolling.frame>=rollFrames-1e-8)stopRoll()
 }
 if(portalFilm.cameraStep())return;
 feet.visible=hero.visible&&!flippers.swimming&&!flippers.falling&&!windCap.active&&!flames.inPit&&!/^ev_(sleep|wakeup|outbed)/.test(hero.animation.name);feet.position.set(hero.position.x,footing(hero.position.x,hero.position.z)+.034,hero.position.z);
 // Hold a minimum vertical span for the garden cast on wide screens.
 const zoom=aim?.zoom??(aim?.viewHeight?Math.min(1,2*camera.top/(aim.viewHeight+(innerHeight<540?3:0))):tiny&&!townRoute.macro()&&!windRoute.large(room)?1.95:1);
 const cameraDt=dt*(aim?.cameraSpeed??1);
 camera.zoom+=(zoom-camera.zoom)*(1-Math.exp(-4*cameraDt));camera.updateProjectionMatrix();
 const p=aim?.position||hero.position;
 // Centre rooms that fit and follow Link along any axis that overflows.
 const look=small?new V(p.x,0,p.z):new V(p.x,groundHeight(p.x,p.z),p.z+(aim?.offsetZ??-1.42));
 const clampView=(v,max,edge)=>max<=2*edge?max/2:Math.min(max-edge,Math.max(edge,v));
 look.x=clampView(look.x,W,camera.right/camera.zoom);
 look.z=clampView(look.z,H,viewHalfDepth());
 focus.lerp(look,1-Math.exp(-7*cameraDt));
 camera.position.copy(viewOffset);
 if(aim?.orbit)camera.position.applyAxisAngle(camera.up,aim.orbit);
 camera.position.add(focus);camera.lookAt(focus);camera.updateMatrixWorld();
 daylight.follow(focus);
 if(darkEnding.filming)darkEnding.visuals();
 $('flash').style.opacity=flash*2;prompts(present)
}
// Sample controls once per display frame. Run accelerated play in whole
// simulation steps so a fast frame still tests each trigger and collision.
function advanceGame(dt,wall=dt){
 if(document.hidden||gameplayPaused()||runReplay.watching){speedRemainder=0;return}
 if(gameSpeed===1&&!runReplay.recording){tick(dt);return}
 speedRemainder+=dt*60*gameSpeed;
 const count=Math.floor(speedRemainder+1e-8);
 speedRemainder=Math.max(0,speedRemainder-count);
 runReplay.timeFrame(wall,count);
 for(let i=0;i<count;i++)tick(1/60,i===count-1);
 runReplay.showTime()
}
window.addEventListener('visibilitychange',()=>{last=null;speedRemainder=0});
// ?fps=1 replaces the area title's ornament on the device being tested.
// Measure display frames against real time, independently of game speed.
function frameMeter(){
 const label=$('location').querySelector('.trim');
 let start=null,frames=0,area;
 return ms=>{
  if(ms===null||area!==room||start===null){
   start=ms;frames=0;area=room;
   if(label.textContent!=='✦')label.textContent='✦';
   return
  }
  frames++;
  if(ms-start<1000)return;
  label.textContent=(1000*frames/(ms-start)).toFixed(1)+' FPS';
  start=ms;frames=0
 }
}
const measureFrames=location.search&&new URLSearchParams(location.search).get('fps')==='1'?frameMeter():null;
function frame(ms){
 if(testing&&['#controls','#road','#return','#jars','#heart-refill','#castle-road','#rooms','#outside','#actions','#cast','#shrines','#shrinebag','#shrinemap'].includes(location.hash))return;
 if(runReplay.watching){measureFrames?.(null);runReplay.poll();requestAnimationFrame(frame);return}
 const wall=last===null?0:Math.max(0,(ms-last)/1000);last=ms;
 gameControls.poll(ms);
 if(wall&&last!==null)advanceGame(Math.min(.066,wall),wall);
 if(!$('introDialog')?.open)daylight.render();
 if(measureFrames)measureFrames(!wall||gameplayPaused()||document.hidden?null:ms);
 requestAnimationFrame(frame)
}
function journal(){
 if(demoScreen.active||$('introDialog')?.open||runReplay.watching)return;
 if($('savePrompt').open){$('savePrompt').close();return}
 if($('pwaDialog').open){$('pwaDialog').close();return}
 runReplay.record('pause');
 gameControls.pause();
 speedRemainder=0;last=null;
 roadItems.cancel();cancelGust();
 $('shade').hidden=!$('shade').hidden;keys={};dest=null;holding=false;
 $('journal').setAttribute('aria-expanded',String(!$('shade').hidden));
 if(!$('shade').hidden){
  $('restart').textContent='Start over';renderInventory();runReplay.refresh()
 }else document.activeElement?.blur()
}
$('journal').onclick=$('resume').onclick=journal;$('restart').onclick=()=>{
 if($('restart').textContent==='Start over'){$('restart').textContent='Confirm restart';return}
 if(!testing)try{localStorage.removeItem('minishChapter3');localStorage.removeItem('minishArchive');runReplay.clear()}catch{}location.reload()
};
$('audio').onclick=mute;$('talk').onclick=interact;$('swing').onpointerdown=()=>{
 if(sky.busy()&&(!(palace.here()||darkCastle.here())||palaceMotion.gliding()))return (palace.here()||darkCastle.here())?palaceMotion.land():skyCloud.land();
 if(flippers.swimming)return flippers.toggleDive();
 holding=true;hit()
};
$('cane').onclick=()=>flames.cast();
wildRoute.attach();
$('bow').onpointerdown=e=>{
 e.currentTarget.setPointerCapture(e.pointerId);
 keys.v=true;windCombat.shoot()
};
$('bow').onlostpointercapture=()=>keys.v=gameControls.stillHeld('v');
$('bow').onclick=e=>{if(!e?.detail)windCombat.shoot()};
$('boomerang').onclick=()=>fortEnemies.throwBoomerang();
$('dig').onclick=()=>fortRoute.dig();
$('lantern').onclick=()=>temple.toggle();
 $('cape').onpointerdown=e=>{
  e.preventDefault?.();$('cape').setPointerCapture?.(e.pointerId);
  keys.j=true;palaceMotion.jump()
 };
 $('cape').onpointerup=$('cape').onpointercancel=$('cape').onlostpointercapture=()=>{keys.j=false};
$('bomb').onclick=e=>gameControls.modifier(e)?roadItems.drop():roadItems.bomb();
 $('dialog').onclick=e=>{
  runReplay.record('dialog',e.target?.dataset?.answer??null);
  if(dialog?.select&&e.target?.dataset?.answer!==undefined)dialog.select(Number(e.target.dataset.answer));
  interact()
 };
 $('roll').onclick=startRoll;
$('pull').onclick=()=>{keys.shift=true;interact();keys.shift=gameControls.stillHeld('shift')};
$('gust').onpointerdown=e=>{
 e.currentTarget.setPointerCapture(e.pointerId);gust.x=e.clientX;gust.y=e.clientY;startGust()
};
$('gust').onpointermove=e=>{
 const x=e.clientX-gust.x,y=e.clientY-gust.y;
 if(gust.active&&e.currentTarget.hasPointerCapture(e.pointerId)){
  gust.pointerAim=hypot(x,y)>9?pointerYaw(x,y):null;
  if(gust.pointerAim!=null)hero.rotation.y=gust.pointerAim
 }
};
$('gust').onlostpointercapture=()=>{if(!gameControls.stillHeld('f'))releaseGust()};
window.addEventListener('pointerdown',e=>{unlock();if(!gameplayPaused()&&!e.target.closest('nav,#shade,#loading'))inputSerial++});
window.onpointerup=e=>{
 if((!e||e.pointerId==null)&&!gameControls.stillHeld(' ')){holding=false;roadItems.release()}
};
function gameKeyDown(e){
 let k=e.key.toLowerCase();if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.repeat&&$('shade').hidden)return;
 unlock();
 if(demoScreen.active)return demoScreen.key(k);
 if($('shade').hidden)replayInput.down(k,e.shiftKey);
 if(dialog?.cancel&&['x','i','escape'].includes(k))return dialog.cancel();
 if(['escape','i','start'].includes(k)||k==='j'&&(!dungeon.palace?.cape||!$('shade').hidden)){e.preventDefault();if(!e.repeat)journal();return}
 if(k==='m'){if(!e.repeat)mute();return}
 if(!$('shade').hidden)return inventoryKey(e);
 if(k===' '||k.startsWith('arrow'))e.preventDefault();
 inputSerial++;
 if(movingTool){
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))keys[k]=true;
  return
 }
 if(vaatiBoss.struggle(k))return;
 if(flames.inPit)return flames.pitKey(k);
 if(dialog?.select&&['a','d','w','s','arrowleft','arrowright','arrowup','arrowdown'].includes(k))return dialog.select(['a','w','arrowleft','arrowup'].includes(k),k,e.shiftKey);
 if(flippers.key(k))return;
 if(k==='arrowleft'&&townFusion.fuse())return;
 if(k==='g'&&darkEnemies.cursed())return;
 if(portalFilm.state&&(k==='b'||k==='r'))return portalFilm.skip();
 if(k==='j'){if(canUseCape()&&!sequence){keys.j=true;palaceMotion.jump()}return}
 if(!sequence&&palaceMotion.fieldJump()){
  if(['e','enter'].includes(k))return palaceMotion.land();
  if(!['a','w','s','d','arrowleft','arrowup','arrowright','arrowdown',' '].includes(k))return
 }
 if(!sequence&&sky.busy()){
  if(!(palace.here()||darkCastle.here())){if(['e','enter',' '].includes(k))return skyCloud.land()}
  else if(palaceMotion.gliding()&&['e','enter',' '].includes(k))return palaceMotion.land();
  else if(!['a','w','s','d','arrowleft','arrowup','arrowright','arrowdown',' '].includes(k))return
 }
 if(windCap.active&&!dialog&&!['a','w','s','d','arrowleft','arrowup','arrowright','arrowdown','shift'].includes(k))return;
 if(k==='l')return temple.toggle();
 if(k==='bottle')return itemDrops.useBottle(backpack.quickItem());
 if(k==='o')return fortTravel.use();
 if(k==='n')return fortRoute.dig();
 if(k==='v'){keys.v=true;return windCombat.shoot()}
 if(k==='u'){keys.u=true;return fortEnemies.throwBoomerang()}
 if(k==='c')return flames.cast();
 if(k==='b')return e.shiftKey?roadItems.drop():roadItems.bomb();
 if(k==='f')return startGust();
 if(k==='x')return startRoll();
 if(gust.active&&[' ','q','r','g'].includes(k))return;
 if(rolling&&(['q','r','g'].includes(k)||k===' '&&!dojoRooms.learned(4)))return;
 if(k==='e'||k==='enter'||(k===' '&&dialog)){keys.shift=e.shiftKey??keys.shift;return interact()}
 if(k===' '){holding=true;return hit()}
 if((heldStone||rockBusy())&&(k==='q'||k==='r'))return;
 if(!roadItems.holding&&!heldStone&&!rockBusy()&&(k==='r'||(k==='arrowright'&&stage===27))&&atStump())return begin(transform());
 if(k==='q'&&cap&&!darkEnemies.cursed())return begin(stage>=28?ezloAdvice():textPages(E,34,stage>=27?2:1));
 keys[k]=true
}
function gameKeyUp(k){
 if($('shade').hidden)replayInput.up(k);
 if(k==='u')fortEnemies.releaseBoomerang();
 if(k==='f')releaseGust();
 keys[k]=false;
 if(k===' '){holding=false;roadItems.release()}
}
window.onkeydown=gameControls.down;
window.onkeyup=gameControls.up;
if(!runReplay.child)window.onblur=gameControls.blur;
renderer.domElement.onpointerdown=e=>{
 if(gameplayPaused()||rolling)return;
 if(movingTool)return replayInput.walk(pickFloor(e));
 // Special controls and interactions need the original hit test. For a
 // plain walking tap, record the destination after resolving the hit.
 const special=flames.inPit||sequence||palaceMotion.fieldJump()||sky.busy()||
  gust.active||inLily()||room==='h8_1'||palace.here()||darkCastle.here()||things.smithChest||townCucco.playing;
 const recordHit=()=>{if(!runReplay.child)replayInput.tap(e)};
 if(special)recordHit();
 if(flames.inPit)return flames.pitTap(pickFloor(e));
 if(sequence)return interact();
 if(palaceMotion.fieldJump())return palaceMotion.tap(pickFloor(e));
 if(sky.busy())return sky.tap(pickFloor(e));
 if(gust.active||inLily()){
  const [x,y]=project(hero.position.x,hero.position.y+.45,hero.position.z);
  hero.rotation.y=pointerYaw(e.clientX-x,e.clientY-y);return
 }
 if((room==='h8_1'||(palace.here()||darkCastle.here()))&&sky.tap(pickFloor(e)))return;
 if(things.smithChest&&tapSmithChest(e))return;
 if(townCucco.tap(e))return;
 if(flippers.swimming){if(special)dest=pickFloor(e);else replayInput.walk(pickFloor(e));return}
 if(!roadItems.holding&&!heldStone&&!rockBusy())for(const o of roomRocks.values()){
  const p=o.position,[x,y]=project(p.x,p.y+.36,p.z);
  if(hypot(e.clientX-x,e.clientY-y)<Math.min(33,innerWidth/(camera.right*3.35))){
   if(!special)recordHit();
   if(reachableRock(o))liftRock(o);else dest=p.clone();
   return
  }
 }
 if((isShrineRoom()||ascent.here()||room==='ranchHouse'||room==='ranchEast'||room==='castorPassage'||sky.here()||temple.here()||fortRoute.here()||dropletsTraps.hasJars())&&!heldStone&&!rockBusy()){
  let chosen=null,best=Math.min(32,innerWidth/(camera.right*3.35));
  for(const o of fixtures)if(o.kind==='pot'&&o.solid&&o.visible){
   const p=o.position,[x,y]=project(p.x,p.y+.42,p.z),d=hypot(e.clientX-x,e.clientY-y);
   if(d<best){chosen=o;best=d}
  }
  if(chosen){
   if(!special)recordHit();
   if(reachableJar(chosen))useJar(chosen,e.recordedModifier??gameControls.modifier(e));
   else dest=chosen.position.clone();
   return
  }
 }
 if(!roadItems.holding&&!heldStone&&!rockBusy())for(let o of people){
 if(!o.visible||(o.userData.ride&&!tiny)||!(o.userData.talk||(o===zelda&&stage===11)))continue;
 let [x,y]=project(o.position.x,o.position.y+1,o.position.z);
 if(hypot(e.clientX-x,e.clientY-y)<32){
 if(!special)recordHit();
 if(withinReach(o)){if(o===zelda&&stage===11)begin(raffle());else begin(o.userData.talk());return}
 dest=o.position.clone();dest.z+=o.userData.stall&&!tiny?2.25:.84;return}}
 if(special)dest=pickFloor(e);else replayInput.walk(pickFloor(e))
};
function pickFloor(e){
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera);
 const deck=townBridge.pick(ray.ray);
 if(deck)return deck;
 // Refine the click against the same surface the feet follow, including bridges.
 const plane=new T.Plane(new V(0,1,0),0);
 const point=new V();
 for(let i=0;i<4;i++){
  ray.ray.intersectPlane(plane,point);
  plane.constant=-(flippers.water(point.x,point.z)?flippers.planeY(point):footing(point.x,point.z))
 }
 return point
}
scene.add(sun.target);
const prefs=stored('minishSettings');
showHud=prefs?.showHud!==false;
for(const key of Object.keys(hudElements))hudElements[key]=prefs?.hudElements?.[key]!==false;
applyHudSettings();
if(prefs){
 muted=!!prefs.muted;
 easyMode=prefs.easyMode===true;gameSpeed=validSpeed(prefs.gameSpeed);
 if(prefs.musicVolume>=0&&prefs.musicVolume<=1)musicVolume=prefs.musicVolume;
 if(prefs.effectsVolume>=0&&prefs.effectsVolume<=1)effectsVolume=prefs.effectsVolume
}
if(runReplay.child)muted=true;
else if(lastCheckpoint?.goal&&rooms[lastCheckpoint.room]){
 const home=darkEnding.legacyHome(lastCheckpoint);
 runReplay.start(home||lastCheckpoint);
 restore(home||lastCheckpoint);
 if(home||!archive.furthest)saveGame()
}else{
 // Chapter 01 replay can leave the active slot empty but retain the archive.
 if(!testing&&!lastCheckpoint&&!archive.furthest)demoScreen.queueIntro(()=>chapterIntro.start());
 runReplay.start(null);begin(opening())
}
gameControls.init();runReplay.init();
if(!runReplay.child){hud();requestAnimationFrame(frame)}

