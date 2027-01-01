'use strict';
// A separate portrait scene keeps equipment previews independent of the
// in-game rig, including when the game is paused during a cutscene.
const backpack=(()=>{
 const tabs=Array.from($('invTabs').children);
 const grid=$('invGrid'),pages=tabs.map(t=>$(t.getAttribute('aria-controls')));
 const portraits=new Map();
 let selected,graphics,preview,frameId,revision=0;

 function openTab(tab){
  gameControls.cancel();
  if(tab===$('settingsTab'))gameControls.settings();
  tabs.forEach((t,i)=>{
   const on=t===tab;
   t.dataset.side=on?'center':tabs[(i+1)%tabs.length]===tab?'left':'right';
   t.setAttribute('aria-selected',on);
   t.tabIndex=on?0:-1;
   pages[i].hidden=!on;
   if(on)pages[i].scrollTop=0
  });
  $('restart').textContent='Start over';
  $('saveActions').hidden=tab===$('gearTab');
  showMap(false);
  if(tab===$('settingsTab')){showControlArt();markQuickItem()}
  animateHero()
 }
 tabs.forEach(t=>t.onclick=()=>{openTab(t);t.focus({preventScroll:true})});

 function setupGraphics(){
  if(graphics)return;
  const display=new T.WebGLRenderer({antialias:true,alpha:true});
  const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,40);
  const key=new T.DirectionalLight(0xffefd2,2.1);
  key.position.set(-4,7,5);
  const rim=new T.DirectionalLight(0xffeb9c,1.5);
  rim.position.set(1,3,-4);
  stage.add(key,rim,new T.HemisphereLight(0xfffaff,0xffd5ab,1.65));
  camera.position.z=10;
  graphics={display,stage,camera};
  $('invHero').append(display.domElement);
  preview=makeLink(stage);
  preview.rotation.y=-.39
 }

 function makeIcon(item){
  if(item.id==='carlovMedal')return townGames.medal(new T.Group());
  if(item.id==='ezlo'){
   const hat=preview.ezlo.clone();hat.rotation.y=-.12;return hat
  }
  const itemModel=asset(item.model,new T.Group());
  if(item.id==='piece'||item.id==='tingleTrophy'||isBottle(item.id))return itemModel;
  itemModel.rotation.y=-.23;
  itemModel.rotation.z=['hilt','sword','cane'].includes(item.id)?-.78:-.18;
  return itemModel
 }
 // The handheld buttons use the same lit models and poses as the bag.
 // Cache the pending request too, for items shared by several buttons.
 const hudArt=new Map();
 function hudIcon(id,model){
  const key=id+':'+model;
  if(!hudArt.has(key))hudArt.set(key,(async()=>{
   if(!portraits.has(key)){
    setupGraphics();
    const obj=makeIcon({id,model});
    await Promise.all(pending);
    if(!portraits.has(key)){
     drawIcons([[key,obj]]);
     animateHero()
    }
   }
   return 'url('+portraits.get(key).toDataURL('image/webp',.94)+')'
  })());
  return hudArt.get(key)
 }
 function swordModel(){
  return dungeon.sanctuary?.four?'FourSword':dungeon.road.whiteSword?'ItemSwordLv2':'ItemSwordLv1'
 }

 // Logical actions are independent of their physical bindings. Read ownership
 // from the live chapter, including before the player first opens the bag.
 const tools={
  sword:{key:' ',label:'Sword',owned:()=>blade},
  jar:{key:'f',label:'Gust Jar',owned:()=>dungeon.jar},
  cane:{key:'c',label:'Cane',owned:()=>dungeon.flame?.cane},
  boomerang:{key:'u',label:'Throw',owned:()=>dungeon.town?.boomerang},
  shield:{key:'g',label:'Shield',owned:()=>shield},
  mitts:{key:'n',label:'Dig',owned:()=>dungeon.fort?.mitts},
  lantern:{key:'l',label:'Lantern',owned:()=>dungeon.temple?.lantern},
  bombs:{key:'b',label:'Bomb',owned:()=>dungeon.road.bag},
  boots:{key:'shift',label:'Dash',owned:()=>dungeon.wild?.boots},
  cape:{key:'j',label:'Jump',owned:()=>dungeon.palace?.cape},
  ocarina:{key:'o',label:'Ocarina',owned:()=>dungeon.fort?.ocarina},
  bow:{key:'v',label:'Bow',owned:()=>dungeon.wind?.bow}
 };
 // Keep bottle identities separate from the twelve permanent equipment cells.
 // X follows the physical slot when it is filled, partially used or emptied.
 const isBottle=id=>bootsQuest.bottles.includes(id);
 const dogFood=id=>id==='dogBottle'&&dungeon.town?.dogFood;
 const available=id=>isBottle(id)?bootsQuest.ownsBottle(id)||dogFood(id):
  Object.hasOwn(tools,id)&&tools[id].owned();
 const charmInfo={
  23:'Red tunic. Doubles your attack power.',
  24:'Blue tunic. Reduces damage from enemy hits to one quarter.',
  25:'Violet tunic. Increases your attack power and halves damage from enemy hits.'
 };
 // The HUD only needs this key until the contents change.
 function bottleKind(id){
  if(dogFood(id))return 'food';
  return bootsQuest.potion(id)||townRent.bottled(id)||bootsQuest.waterIn(id)||
   (wildTown.milkCount(id)?'milk'+wildTown.milkCount(id):'empty')
 }
 function bottleInfo(id,kind=bottleKind(id)){
  if(kind==='food')return {model:'DogFoodBottle',name:'Dog Food',
   detail:'Equip the bottle. Press H at the dog dish in Stockwell’s house.'};
  if(kind==='mineral')return {model:'MineralWaterBottle',name:'Mt. Crenel Mineral Water',label:'Mineral Water',
   detail:'Equip the bottle. Press H beside the planted green bean.'};
  if(kind==='water')return {model:'WaterBottle',name:'Bottle of Water',label:'Water',
   detail:'Equip the bottle. Press H at the blue bean or a fireplace in town.'};
  if(kind==='empty'){
   const found={dogBottle:'Stockwell’s house',fusionBottle:'Eastern Hills',goronBottle:'Goron Cave'};
   return {model:'ItemBottle',name:'Empty Bottle',label:'Catch',
    detail:'Equip the bottle. Face a Fairy and press H to catch it. '+(found[id]?'Found in '+found[id]+'.':'Stand at the water’s edge on Mt. Crenel and press E to fill it.')}
  }
  if(kind==='milk1'||kind==='milk2')return {model:'MilkBottle',name:'Lon Lon Milk',label:'Milk ×'+wildTown.milkCount(id),
   detail:(kind==='milk2'?'Two servings left. ':'One serving left. ')+'Equip the bottle. Press H to recover up to five hearts.'};
  if(charmInfo[kind])return {model:townRent.charmModel(kind),name:townRent.leases[kind]+'’s Charm',
   detail:'Equip the bottle. Press H to drink. '+charmInfo[kind]+' Lasts one minute.'};
  const brew=bootsQuest.brew(kind);
  return {...brew,detail:'Equip the bottle. Press H to '+(kind===40?'release the Fairy. ':'drink. ')+brew.detail}
 }
 let preferred=stored('minishQuickItem');
 function quickItem(){
  return typeof preferred==='string'&&available(preferred)?preferred:
   shield?'shield':blade?'sword':''
 }
 function quickAction(){
  const id=quickItem();
  if(isBottle(id))return 'bottle';
  // J is also a legacy menu shortcut when the Cape is unavailable.
  return !id||id==='cape'&&!canUseCape()?'':tools[id].key
 }
 function refreshBindings(){
  const key=gameControls.promptName('quick');
  $('quickLabel').textContent=key+' item';
  for(const button of $('quickItems').children)button.setAttribute('aria-label','Equip '+button.title+' on '+key);
  for(const group of [$('invTools'),$('invBottles')]){
   for(const button of group.children)if(button.dataset.id)button.dataset.binding=key
  }
 }
 function markQuickItem(){
  const id=quickItem();
  for(const button of [...$('invTools').children,...$('invBottles').children]){
   if(button.dataset.id)button.classList.toggle('onX',button.dataset.id===id)
  }
  for(const button of $('quickItems').children){
   const current=button.dataset.id===id;
   button.setAttribute('aria-pressed',current);
   if(!current)continue;
   $('quickName').textContent=isBottle(id)?button.title:button.title.split(' · ')[0];
   hudIcon(id,button.dataset.model).then(url=>{
    if(id===quickItem())for(const row of $('invHelp').querySelectorAll('[data-action="quick"]'))row.style.setProperty('--icon',url)
   })
  }
  if(!id)for(const row of $('invHelp').querySelectorAll('[data-action="quick"]'))row.style.removeProperty('--icon')
 }
 function equip(id){
  if(!available(id))return;
  preferred=id;persist('minishQuickItem',id);markQuickItem();
  // On touch, equipping a tool moves its action from the tray to X.
  const detail=$('invDetail');
  if(detail.dataset.source)detail.textContent=gameControls.hint(detail.dataset.source);
  if(gameControls.usingTouch){
   refreshTask();$('invQuest').textContent=gameControls.hint(goal?.label||'Opening scene')
  }
  replayInput.equip(id);
  handheld.invalidate()
 }
 // Playback keeps the recorded X item local to its copy of the game.
 function replayEquip(id){
  if(typeof id==='string'&&(!id||available(id)))preferred=id
 }

 function drawIcons(models,save=(id,canvas)=>portraits.set(id,canvas)){
  const {stage,display,camera}=graphics;
  preview.visible=false;
  display.setSize(180,180,false);
  for(const [id,model] of models){
   if(!model)continue;
   stage.add(model);
   model.position.set(0,0,0);
   const bounds=new T.Box3().setFromObject(model);
   const size=bounds.getSize(new V());
   const span=Math.max(size.x,size.y)*.57;
   model.position.sub(bounds.getCenter(new V()));
   camera.position.set(0,0,10);camera.lookAt(0,0,0);
   camera.left=camera.bottom=-span;camera.right=camera.top=span;
   camera.updateProjectionMatrix();display.render(stage,camera);
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=180;canvas.setAttribute('aria-hidden','true');
   canvas.getContext('2d').drawImage(display.domElement,0,0);
   save(id,canvas);
   model.removeFromParent()
  }
  preview.visible=true
 }

 // Render the control legend once with the inventory camera. These are
 // illustrations of actions, independent of which items the player owns.
 let controlArt;
 function showControlArt(){
  return controlArt??=renderControlArt()
 }
 async function renderControlArt(){
  await preview.ezlo.ready;
  const icons=[
   ['music','ItemOcarina'],['shift','ItemPegasusBoots'],['sword','ItemSwordLv1'],
   ['g','ItemShield'],['f','GustJar'],['b','ItemBomb'],['cane','ItemMagicRod'],
   ['ezlo'],['i','KinstoneBag'],['v','ItemBow'],['n','ItemMoleMitts'],
   ['l','FlameLantern'],['j','PalaceCape'],['u','ItemBoomerang']
  ].map(([id,model])=>[id,makeIcon({id,model})]);
  await Promise.all(pending);
  drawIcons(icons,(id,canvas)=>{
   const url='url('+canvas.toDataURL('image/webp',.94)+')';
   if(id==='music')$('invInstrument').style.setProperty('--instrument',url);
   else for(const row of $('invHelp').querySelectorAll('[data-action="'+id+'"]')){
    row.style.setProperty('--icon',url)
   }
  });
  // The player may have returned to the inventory while textures loaded.
  animateHero()
 }

 function animateHero(){
  cancelAnimationFrame(frameId);
  if(!graphics||!$('invMap').hidden||pages[0].hidden||!$('book').offsetWidth)return;
  const {display,camera,stage}=graphics;
  const span=cap?1.69:1.28;
  camera.left=camera.bottom=-span;camera.right=camera.top=span;
  camera.position.set(0,3.8,10);camera.lookAt(0,cap?1.27:.9,0);
  camera.updateProjectionMatrix();
  display.setSize(480,480,false);
  const a=preview.animation;
  let previous=-Infinity;
  function paint(now){
   if($('shade').hidden)return;
   if(now-previous>=1000/24){
    if(Number.isFinite(previous)&&preview.ezloMount.visible)playBonnet(preview.ezlo,(now-previous)/1000,false,false,.64);
    previous=now;a.clock=now*.06;sampleBones(a,a.clock%a.clip.frames,1);
    display.render(stage,camera)
   }
   frameId=requestAnimationFrame(paint)
  }
  paint(performance.now())
 }

 async function renderModels(items){
  const version=revision;
  await preview.ezlo.ready;
  if(version!==revision||$('shade').hidden)return;
  // Slots can change models (sword upgrades, bottle contents). Several
  // slots can also share the same portrait without moving its canvas.
  const missing=new Map();
  for(const item of items){
   item.art=item.id+':'+item.model;
   if(!portraits.has(item.art)&&!missing.has(item.art))missing.set(item.art,makeIcon(item))
  }
  await Promise.all(pending);
  if(version!==revision||$('shade').hidden)return;
  if(missing.size)drawIcons(missing);
  for(const item of items){
   const original=portraits.get(item.art);
   const copy=()=>{
    const canvas=original.cloneNode();
    canvas.getContext('2d').drawImage(original,0,0);
    item.slot.append(canvas)
   };
   copy();
   if(item.id==='piece')copy()
  }
  animateHero()
 }

 function dungeonGear(state,cave){
  const slots=$('invMapView').querySelector('.shrineGear');
  const items=[];
  for(const [id,label,model,amount] of [
   ['key','Small Key','ItemSmallKey',state.keys||0],
   ['bigKey','Big Key','ItemNightmareKey',cave?state.big:state.bigKey],
   ['map','Map','ItemDungeonMap',state.map],
   ['compass','Compass','ItemCompass',state.compass]
  ]){
   const slot=document.createElement('div'),name=document.createElement('span');
   slot.dataset.id=id;slot.dataset.owned=!!amount;
   name.textContent=label;
   const status=id==='key'?'× '+amount:amount?'Collected':'Missing';
   slot.setAttribute('role','img');slot.setAttribute('aria-label',label+', '+status);
   slot.title=label+' · '+status;
   if(id==='key')badge(slot,amount);
   slot.append(name);slots.append(slot);
   items.push({id,model,slot})
  }
  renderModels(items)
 }
 function showMap(on){
  $('invMap').hidden=!on;
  $('invBag').hidden=on;
  if(!on)$('invMapView').replaceChildren();
  if(on){
   const fort=fortRoute.inDungeon(),cave=flames.here();
   const state=darkCastle.here()?darkCastle.state():palace.here()?palace.state():temple.here()?temple.state():fort?dungeon.fort:cave?dungeon.flame:isShrineRoom()?dungeon:null;
   $('invMap').querySelector('h2').textContent=darkCastle.here()?'Dark Hyrule Castle':palace.here()?'Palace of Winds':temple.here()?'Temple of Droplets':fort?'Fortress of Winds':cave?'Cave of Flames':state?'Deepwood Shrine':'Map of Hyrule';
   if(state){
    renderShrineMap($('invMapView'),state);
    dungeonGear(state,cave)
   }else $('invMapView').innerHTML=mapGraphic();
   $('gearPanel').scrollTop=0;
   $('invBack').focus();
   cancelAnimationFrame(frameId)
  }
 }
 $('invMapBtn').onclick=()=>showMap(true);
 $('invBack').onclick=()=>{showMap(false);animateHero();$('invMapBtn').focus()};

 function badge(slot,amount){
  const counter=document.createElement('b');
  counter.className='invStock';counter.textContent=amount;slot.append(counter)
 }

 function bagDetail({held,golden,starter,wilds,royal,clouds},fusions){
  const stock=held+(held&&golden===held?' golden':'')+(held===1?' piece':' pieces')+
   (golden&&held!==golden?' ('+golden+' golden)':'')+'. ';
  if(fusions===100)return stock+(dungeon.road.tingleTrophy?'You earned the Tingle Trophy.':'Ask Tingle or his brothers for a count to claim your trophy.');
  if(starter)return stock+'Press ← or E beside the Hurdy-Gurdy Man to fuse.';
  if(!held)return 'Your bag is empty. Find pieces in chests and by cutting grass.';
  if(!golden)return stock+'Press ← or tap Fuse beside a partner showing a matching half.';
  const places=[];
  if(wilds)places.push('Castor Wilds');
  if(royal)places.push('Veil Falls');
  if(clouds)places.push('Cloud Tops');
  if(places.length>1)return stock+'Fuse in '+places.join(' or ')+'.';
  const target=wilds?'statues':royal?'stone door':'pinwheels';
  return stock+'Press E at the '+places[0]+' '+target+'.'
 }

 function showItems(){
  // The Scrub's apology starts stage 15. Potho takes the delivery
  // sword only at the garden ceremony, before USA message 16:54.
  const delivery=stage>=3&&stage<=15;
  const cave=flames.here(),fire=dungeon.flame||{};
  const inside=darkCastle.here()||palace.here()||temple.here()||cave||fortRoute.inDungeon()||isShrineRoom();
  $('invMapBtn').hidden=!blade&&!inside;
  $('invMapBtn').querySelector('span').textContent=inside?'Dungeon map':'World map';
  const items=[
   {id:'sword',owned:blade||delivery,model:swordModel(),
    name:dungeon.sanctuary?.four?'Four Sword':dungeon.sanctuary?.triple?'White Sword (Three Elements)':dungeon.sanctuary?.infused?'White Sword (Two Elements)':dungeon.road.whiteSword?'White Sword':'Smith’s Sword',
    detail:dungeon.sanctuary?.four?'Charge the sword and cross four glowing panels to create three copies. Release a charged spin near stone statues to break the curse.':dungeon.sanctuary?.triple?'Charge the sword and cross three glowing panels to form three Links.':dungeon.sanctuary?.infused?'Hold Space or Slash to charge. Cross two glowing tiles, then walk both Links onto the switches.':dungeon.road.whiteSword?'Melari reforged the Picori Blade. Take it to the Elemental Sanctuary inside Hyrule Castle.':blade?'Press Space to swing the sword. Cut bushes and strike nearby enemies.':'Deliver this sword to the minister at Hyrule Castle.'},
   {id:'shield',owned:shield,model:dungeon.road?.mirrorShield?'ItemMirrorShield':'ItemShield',name:dungeon.road?.mirrorShield?'Mirror Shield':'Small Shield',
    detail:dungeon.road?.mirrorShield?'Face an incoming shot and hold G to send a beam back.':'Zelda’s gift from the Picori Festival. Hold G to guard.'},
   {id:'hilt',owned:hasPicoriHilt(),model:'PicoriHilt',name:'Broken Picori Blade',
    detail:'The hilt and broken edge of the sword that sealed the chest. Take it to the Picori for repair.'},
   {id:'ezlo',owned:cap,name:'Ezlo',detail:'Your traveling companion. Press Q to ask Ezlo for advice. Use R at a portal to change size.'},
   {id:'nut',owned:jabberNut,model:'ItemGuardianAcorn',name:'Jabber Nut',
    detail:'You ate the Jabber Nut. You can now understand the Minish.'},
   {id:'jar',owned:dungeon.jar,model:'GustJar',name:'Gust Jar',detail:'Hold F to pull enemies in. Drag the Jar button or use the right stick to aim while walking. Release to fire a caught enemy or a blast of air. Lily pads move backward.'},
   {id:'element',owned:dungeon.earth,model:'EarthElement',name:'Earth Element',detail:'The element recovered from Deepwood Shrine.'},
   {id:'wind',owned:dungeon.palace?.wind,model:'WindElement',name:'Wind Element',detail:'The element recovered from the Palace of Winds.'},
   {id:'cape',owned:dungeon.palace?.cape,model:'PalaceCape',name:'Roc’s Cape',
    detail:'Press J or tap Jump to hop in place for 0.5 s. Hold J to glide farther. Steer with the movement keys or tap a landing.'},
   {id:'water',owned:dungeon.temple?.water,model:'WaterElement',name:'Water Element',detail:'The element recovered from the Temple of Droplets.'},
   {id:'lantern',owned:dungeon.temple?.lantern,model:'FlameLantern',name:'Flame Lantern',detail:'Press L to light the lantern. Face ice, a wick or a web to set it alight.'},
   {id:'fire',owned:dungeon.fire,model:'FireElement',name:'Fire Element',detail:'The element recovered from the Cave of Flames.'}
  ];
  if(dungeon.sky?.cloud?.arrow)items.push({id:'lightArrow',owned:true,model:'ItemArrow',name:'Light Arrow',detail:'A gift from Gregal of the Wind Tribe.'});
  if(dungeon.sky?.valley?.key===1)items.push({id:'graveKey',owned:true,model:'ItemSmallKey',name:'Graveyard Key',
   detail:'Take the key to Dampé at the graveyard gate.'});
  if(fire.cane)items.push({id:'cane',owned:true,model:'ItemMagicRod',name:'Cane of Pacci',
    detail:'Face your target and press C to flip it over. Fire into a hole, then step in to spring upward.'});
  // The USA quest status panel gives the medal the shell counter's slot.
  if(dungeon.town?.carlovMedal)items.push({id:'carlovMedal',owned:true,model:'NpcTarin',name:'Carlov Medal',
   detail:'Carlov’s award for collecting all 136 figurines.'});
  else if(dungeon.shells)items.push({id:'shell',owned:true,model:'ItemSecretSeashell',name:'Mysterious Shell × '+dungeon.shells,
   detail:'Found in treasure chests. After the Earth Element, try cutting bushes and breaking jars.'});
  if(dungeon.town?.boomerang)items.push({id:'boomerang',owned:true,model:'ItemBoomerang',name:dungeon.town.magicBoomerang?'Magical Boomerang':'Boomerang',
   detail:dungeon.town.magicBoomerang?
    'Hold U and use the movement controls to steer. Release to let it fly straight until it turns back.':
    'Press U to stun Scissors Beetles or hit a Spark in the Fortress of Winds to release a Fairy.'});
  const r=dungeon.road;
  const w=dungeon.wild;
  const wind=dungeon.wind;
  if(dungeon.fort?.mitts)items.push({id:'mitts',owned:true,model:'ItemMoleMitts',name:'Mole Mitts',
   detail:'Face soft earth and press N to dig through it. The mitts work inside Mazaal too.'});
  if(dungeon.town?.bracelets)items.push({id:'bracelets',owned:true,model:'ItemPowerBraceletLv1',name:'Power Bracelets',
   detail:'Let Minish Link move furniture in Dr. Left’s house and the mayor’s lake cabin.'});
  if(dungeon.town?.flippers)items.push({id:'flippers',owned:true,model:'ItemFlippers',name:'Flippers',
   detail:'Swim through the flooded passages under Hyrule Town and cross Lake Hylia.'});
  if(dungeon.town?.book){
   const names=['A Hyrulean Bestiary','Legend of the Picori','A History of Masks'];
   items.push({id:'libraryBook',owned:true,model:'TownBook',name:names[dungeon.town.book-57],
    detail:'Return this overdue book to the librarian on the ground floor of Hyrule Town’s library.'})
  }
  if(dungeon.fort?.ocarina)items.push({id:'ocarina',owned:true,model:'ItemOcarina',name:'Ocarina of Wind',
   detail:'Equip the Ocarina and press H to play. Play outdoors at full size to call Zeffa and fly to an activated Wind Crest.'});
  if(wind?.bow)items.push({id:'bow',owned:true,model:'ItemBow',name:'Bow · '+wind.arrows+' / '+[30,50,70,99][wind.quiver||0],
   detail:'Face your target and press V to shoot. Aim for an Eyegore’s open eye.'});
  if(w?.ranchKey)items.push({id:'ranchKey',owned:true,model:'ItemSmallKey',name:'Lon Lon Ranch Key',detail:'Return the lost key to Talon outside the ranch house.'});
  if(w?.mushroom)items.push({id:'wake',owned:true,model:'ItemSleepyMushroom',name:'Wake-up Mushroom',detail:'Take it to Rem in the shoe shop in Hyrule Town.'});
  if(w?.boots)items.push({id:'boots',owned:true,model:'ItemPegasusBoots',name:'Pegasus Boots',detail:'Hold Shift while moving to charge and dash. Start on dry ground before crossing the swamp.'});
  if(r.bag)items.push({id:'bombs',owned:true,model:'BombBag',name:(r.remoteBombs?'Remote Bombs':'Bomb Bag')+' · '+r.bombs+' / '+bombCapacity(r),
   detail:r.remoteBombs?'Set a bomb and press B again to detonate it. Visit Belari to change bomb types.':'Press B to carry a lit bomb, then B again to throw. Shift + B sets it down. Move away before it explodes.'});
  const bag=townFusion.bag();
  if(bag){
   const fusions=townFusion.total();
   items.push({id:'kinstones',owned:true,model:'KinstoneBag',name:'Kinstone Bag · '+fusions+'/100 fusions',
    detail:bagDetail(bag,fusions)})
  }
  if(r.spin){
   const names=['Spin Attack','Rock Breaker','Dash Attack','Down Thrust','Roll Attack','Sword Beam','Peril Beam','Great Spin','Fast Spin','Fast Split','Long Spin'];
   const learned=names.filter((name,i)=>!i||r.skills?.[i]);
   items.push({id:'spin',owned:true,model:'TigerScroll',name:learned.length===1?'Tiger Scroll · Spin Attack':'Tiger Scrolls · '+learned.length,
    detail:learned.length===1?'Hold Space or Slash until the sword flashes, then release to strike in all directions.':learned.join(' · ')})
  }
  if(r.tingleTrophy)items.push({id:'tingleTrophy',owned:true,model:'TingleTrophy',name:'Tingle Trophy',detail:'Awarded by Tingle for all 100 Kinstone fusions.'});
  if(r.grip)items.push({id:'grip',owned:true,model:'GripRing',name:'Grip Ring',detail:'Walk onto the dotted climbing walls on Mt. Crenel.'});
  if(r.bean)items.push({id:'bean',owned:true,model:'LotusLeaf',name:'Green bean',detail:'Plant the bean in the hole on Mt. Crenel’s Base.'});
  for(const id of bootsQuest.bottles){
   if(available(id))items.push({id,owned:true,...bottleInfo(id)})
  }
  if(dungeon.picolyteFrames>0){
   const {model,name}=bootsQuest.brew(dungeon.picolyte);
   items.push({id:'activePicolyte',owned:true,model,name:name+' · '+Math.ceil(dungeon.picolyteFrames/60)+'s',
    detail:'The effect is active until the timer runs out.'})
  }
  if(dungeon.town?.charmFrames>0){
   const {charm:id,charmFrames}=dungeon.town;
   items.push({id:'activeCharm',owned:true,model:townRent.charmModel(id),name:townRent.leases[id]+'’s Charm · '+Math.ceil(charmFrames/60)+'s',
    detail:charmInfo[id]})
  }
  const have=new Map(items.filter(i=>i.owned).map(i=>[i.id,i]));
  $('invTotal').textContent=have.size+(have.size===1?' item':' items');
  const count=dungeon.pieces||0,progress=count%4;
  have.set('piece',{id:'piece',model:'ItemHeartContainer',name:'Pieces of Heart · '+progress+'/4',
   detail:count>=44?'All 44 Pieces of Heart collected.':count+' of 44 collected. '+(progress===3?'One more piece completes':(4-progress)+' more pieces complete')+' the next Heart Container.'});

  const icons=[],buttons=[];
  function describe(item){
   selected=item.id;
   for(const cell of buttons)cell.setAttribute('aria-pressed',cell.dataset.id===selected);
   $('invName').textContent=item.name;
   $('invDetail').dataset.source=item.detail;
   $('invDetail').textContent=gameControls.hint(item.detail)
  }
  $('invMapBtn').onfocus=()=>describe({
   id:'openMap',name:inside?'Dungeon map':'World map',
   detail:inside?'Open the map to check your floor and the rooms you’ve explored.':'Open the map to see your location in Hyrule.'
  });
  function fill(host,ids){
   host.replaceChildren();
   for(const id of ids){
    const item=have.get(id);
    const slot=document.createElement('button');
    host.append(slot);
    if(!item){
     slot.disabled=true;
     const label=host===$('invBottles')?'Bottle':host===$('invElements')?
      ({wind:'Wind',fire:'Fire',water:'Water',element:'Earth'})[id]+' Element':null;
     slot.setAttribute('aria-label',label?label+' not acquired':'Empty slot');
     if(host===$('invBottles'))icons.push({id:'bottle',model:'ItemBottle',slot});
     continue
    }
    slot.dataset.id=id;slot.setAttribute('aria-label',item.name);
    buttons.push(slot);
    icons.push({...item,slot});
    if(id==='piece'){
     slot.style.setProperty('--fill',progress*25+'%');
     badge(slot,progress+'/4')
    }else if(id==='bow')badge(slot,wind.arrows);
    else if(id==='bombs')badge(slot,r.bombs);
    else if(id==='shell')badge(slot,dungeon.shells);
    else if(id==='kinstones'&&bag.held)badge(slot,bag.held);
    else if(isBottle(id)&&wildTown.milkCount(id))badge(slot,wildTown.milkCount(id));
    else if(isBottle(id)&&townRent.bottled(id))badge(slot,'✦');
    slot.onfocus=()=>describe(item);
    slot.onclick=()=>{
     describe(item);
     if(host===$('invTools')||host===$('invBottles'))equip(id)
    }
   }
  }
  // Keep the 4 × 3 tool positions stable, including unobtained equipment.
  const toolIds=Object.keys(tools);
  const elements=['wind','fire','water','element'];
  const story=['ezlo','nut','grip'].filter(id=>have.has(id));
  for(const id of have.keys()){
   if(!toolIds.includes(id)&&!elements.includes(id)&&!story.includes(id)&&id!=='piece'&&!isBottle(id))story.push(id)
  }
  while(story.length<10)story.push(null);
  fill($('invTools'),toolIds);
  const strip=$('quickItems');
  strip.replaceChildren();
  for(const id of [...toolIds,...bootsQuest.bottles]){
   const item=have.get(id);
   if(!item||!available(id))continue;
   const slot=document.createElement('button');
   slot.dataset.id=id;slot.dataset.model=item.model;
   slot.title=isBottle(id)?item.name+' · Bottle '+(bootsQuest.bottles.indexOf(id)+1):item.name;
   slot.onclick=()=>equip(id);
   strip.append(slot);icons.push({...item,slot})
  }
  strip.style.setProperty('--item-count',strip.childElementCount);
  $('quickBar').hidden=!strip.childElementCount;
  fill($('invBottles'),bootsQuest.bottles);
  fill($('invStory'),story);
  fill($('invPiece'),['piece']);
  fill($('invElements'),elements);
  describe(have.get(selected)||have.get(buttons[0].dataset.id));
  $('invHearts').innerHTML=$('hearts').innerHTML;
  $('invHearts').setAttribute('aria-label',hp+' of '+maxHearts()+' hearts');
  $('invRupees').replaceChildren($('wallet').querySelector('svg').cloneNode(true),$('cash').textContent);
  ++revision;setupGraphics();
  dressLink(preview,cap,blade,shield,false,townRent.activeCharm());
  selectMotion(preview.animation,blade?'wait':'idle_bare',0);
  renderModels(icons);refreshBindings();markQuickItem()
 }

 // DLC events belong to the live adventure. They are never chapter
 // checkpoints, so selecting an older chapter cannot warp to an event.
 function dlcEvents(){
  const panel=$('invDlc');
  panel.hidden=!dungeon.dark?.gameClear;
  panel.replaceChildren();
  if(panel.hidden)return;
  const events=[townRent.rentalEvent()];
  for(const [i,event] of events.entries()){
   const row=document.createElement('div'),id=document.createElement('b');
   const title=document.createElement('strong'),status=document.createElement('small'),detail=document.createElement('span');
   id.textContent='DLC '+String(i+1).padStart(2,'0');
   title.textContent=event.title;
   status.textContent=event.status;
   detail.textContent=event.detail;
   row.append(id,title,status,detail);
   panel.append(row)
  }
 }
 function chapters(){
  dlcEvents();
  const entries=inventoryChapters();
  const chapters=entries.filter(c=>c.id!=='resume');
  $('invCount').textContent=chapters.filter(c=>c.unlocked).length+' / '+chapters.length;
  const list=$('invChapters');list.replaceChildren();
  let idx=0;
  for(const c of entries){
   const btn=document.createElement('button');
   const resume=c.id==='resume';
   const index=resume?'▸':String(++idx).padStart(2,'0');
   btn.className=resume?'invContinue':'';
   btn.disabled=!c.unlocked;
   if(c.current)btn.setAttribute('aria-current','step');
   const number=document.createElement('b'),title=document.createElement('strong'),detail=document.createElement('span');
   number.textContent=index;title.textContent=c.title;
   detail.textContent=!c.unlocked?'Locked':c.current?'Current chapter':c.description;
   btn.append(number,title,detail);
   btn.onclick=()=>loadChapter(c.id);
   list.append(btn)
  }
 }

 const gameOptions=Array.from($('invSound').querySelectorAll('[role=radio]'));
 for(const button of gameOptions)button.onclick=()=>{
  const {mode,speed}=button.dataset;
  setGameOptions(mode?mode==='easy':easyMode,speed?Number(speed):gameSpeed);
  settings()
 };
 const fullscreenToggle=$('fullscreenToggle');
 const canFullscreen=()=>Boolean(document.fullscreenEnabled&&document.documentElement?.requestFullscreen&&document.exitFullscreen);
 const updateFullscreen=()=>{
  if(!fullscreenToggle)return;
  fullscreenToggle.hidden=!canFullscreen();
  fullscreenToggle.setAttribute('aria-pressed',String(Boolean(document.fullscreenElement)))
 };
 if(fullscreenToggle){
  fullscreenToggle.onclick=async()=>{
   if(!canFullscreen())return;
   try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen()
   }catch{}
   updateFullscreen()
  };
  document.addEventListener('fullscreenchange',updateFullscreen)
 }
 function settings(){
  for(const button of gameOptions){
   const {mode,speed}=button.dataset;
   const selected=mode?mode===(easyMode?'easy':'normal'):Number(speed)===gameSpeed;
   button.setAttribute('aria-checked',selected);
   button.tabIndex=selected?0:-1
  }
  updateFullscreen();
  $('audio').setAttribute('aria-pressed',!muted);
  $('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14');
  $('invMuted').textContent=muted?'Off':'On';
  $('bgmLevel').value=Math.round(musicVolume*100);
  $('sfxLevel').value=Math.round(effectsVolume*100);
  for(const [slider,value] of [['bgmLevel','musicValue'],['sfxLevel','effectsValue']]){
   const level=$(slider).value+'%';
   $(value).value=level;
   $(slider).style.setProperty('--level',level)
  }
 }
 $('bgmLevel').oninput=$('sfxLevel').oninput=()=>{
  musicVolume=+$('bgmLevel').value/100;
  effectsVolume=+$('sfxLevel').value/100;
  applyVolume();settings()
 };

 // Chapters and Settings share the same two file actions. Preview an
 // import before touching storage, with Cancel as the initial selection.
 const prompt=$('savePrompt'),picker=$('savePicker');
 let proposal,reading;
 function showPrompt(title,message,file=null){
  proposal=file;
  $('saveTitle').textContent=title;
  $('saveMessage').textContent=message;
  $('saveReplace').hidden=!file;
  $('saveCancel').textContent=file||reading?'Cancel':'Back';
  if(!prompt.open)prompt.showModal();
  $('saveCancel').focus()
 }
 $('saveCancel').onclick=()=>prompt.close();
 prompt.onclose=()=>{if(!prompt.open)proposal=reading=null};
 $('exportSave').onclick=()=>{
  $('restart').textContent='Start over';
  try{
   const data=new Blob([saveFiles.encode()],{type:'application/json'});
   const url=URL.createObjectURL(data),link=document.createElement('a');
   link.href=url;
   const chapter=saveFiles.chapter(lastCheckpoint).split(' ')[0];
   link.download='The-Minish-Road-Chapter-'+chapter+'-'+new Date().toISOString().slice(0,10)+'.json';
   document.body.append(link);
   try{link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
  }catch(error){showPrompt('Could not export',error.message)}
 };
 $('importSave').onclick=()=>{
  $('restart').textContent='Start over';
  picker.value='';
  picker.click()
 };
 picker.onchange=async()=>{
  const file=picker.files[0];
  if(!file||$('shade').hidden||$('saveActions').hidden)return;
  reading=file;
  showPrompt('Import save','Checking the save file…');
  try{
   if(file.size>saveFiles.maxBytes)throw Error('This file is too large. Choose a save under 8 MB.');
   const data=saveFiles.decode(await file.text());
   if(!prompt.open||reading!==file)return;
   reading=null;
   const current=saveFiles.chapter(data.checkpoint),high=saveFiles.chapter(data.archive.furthest);
   const summary='Chapter '+current+(high===current?'':'\nFurthest chapter '+high);
   showPrompt('Import save?',summary+'\n\nThis replaces your progress and saved chapters, then reloads the game. Your settings stay the same.',data)
  }catch(error){
   if(!prompt.open||reading!==file)return;
   reading=null;
   showPrompt('Could not import',error.message+'\nYour save is unchanged.')
  }
 };
 $('saveReplace').onclick=()=>{
  if(!proposal||!prompt.open)return;
  if(testing)return showPrompt('Test preview','No changes were made to your save.');
  try{saveFiles.commit(proposal,localStorage)}
  catch{return showPrompt('Could not import','Check that your browser allows local storage and has enough space, then try again.')}
  proposal=null;
  location.reload()
 };

 function render(){
  $('invQuest').textContent=gameControls.hint(goal?.label||'Opening scene');
  showItems();chapters();settings();
  openTab(tabs[0]);tabs[0].focus({preventScroll:true})
 }

 function key(e){
  const k=e.key.toLowerCase(),el=document.activeElement;
  const scope=prompt.open?prompt:$('pwaDialog').open?$('pwaDialog'):$('book');
  const controls=Array.from(scope.querySelectorAll('button:enabled,input')).filter(b=>b.offsetWidth&&b.tabIndex>=0);
  if(!controls.length)return;
  if(k===' '||k==='enter'||k==='e'){
   e.preventDefault();if(!e.repeat&&controls.includes(el))el.click();return
  }
  const dx=Number(k==='arrowright'||k==='d')-Number(k==='arrowleft'||k==='a');
  const dy=Number(k==='arrowdown'||k==='s')-Number(k==='arrowup'||k==='w');
  if(!dx&&!dy&&k!=='tab')return;
  e.preventDefault();
  if(dx&&el.type==='range'){
   if(dx>0)el.stepUp();else el.stepDown();
   el.oninput();return
  }
  // Keep one tab stop per group. The D-pad and arrow keys use the same
  // horizontal selection, leaving up and down free to change rows.
  if(dx&&gameOptions.includes(el)){
   const row=Array.from(el.parentElement.children);
   const next=row[(row.indexOf(el)+dx+row.length)%row.length];
   next.click();next.focus();return
  }
  if(dx&&tabs.includes(el)){
   const next=tabs[(tabs.indexOf(el)+dx+tabs.length)%tabs.length];openTab(next);next.focus();return
  }
  let step=k==='tab'?(e.shiftKey?-1:1):dy||dx;
  if(dy&&el.parentElement===$('quickItems')){
   const strip=el.parentElement,items=Array.from(strip.children);
   const columns=getComputedStyle(strip).gridTemplateColumns.split(' ').length;
   const row=items.indexOf(el)+columns*dy;
   (items[row]||$(dy<0?'settingsTab':'audio')).focus();return
  }
  if(dy&&[$('bindGrid'),$('padGrid')].includes(el.parentElement))step=getComputedStyle(el.parentElement).gridTemplateColumns.split(' ').length*dy;
  // Each group has a different number of columns. Move by the visible
  // positions so arrow keys and the D-pad also work in the portrait layout.
  if((dx||dy)&&grid.contains(el)){
   const here=el.getBoundingClientRect();
   let best=Infinity,neighbor;
   for(const other of controls){
    if(!grid.contains(other)||el===other)continue;
    const rect=other.getBoundingClientRect();
    const x=rect.x-here.x+(rect.width-here.width)/2,y=rect.y-here.y+(rect.height-here.height)/2;
    const along=dx*x+dy*y,cross=Math.abs(dy*x-dx*y);
    if(along<Math.min(here.width,here.height)*.36||cross>along*2)continue;
    const score=along+cross*2;
    if(score<best){best=score;neighbor=other}
   }
   if(neighbor){neighbor.focus();return}
   if(dy){$(dy<0?'gearTab':'resume').focus();return}
  }
  if(dy&&el.parentElement===$('invChapters')&&!el.classList.contains('invContinue')&&
     getComputedStyle(el.parentElement).gridTemplateColumns.split(' ').length===2)step=2*dy;
  const pos=controls.indexOf(el);
  let next=pos+step;
  if(next<0||next>=controls.length)next=pos+Math.sign(step);
  controls[(next+controls.length)%controls.length].focus()
 }
 return {render,settings,key,hudIcon,swordModel,quickItem,quickAction,replayEquip,isBottle,bottleKind,bottleInfo,refreshBindings,
  quickLabel:id=>tools[id].label}
})();

function renderInventory(){backpack.render()}
function syncSettings(){backpack.settings()}
function inventoryKey(event){backpack.key(event)}

function mapGraphic(withPins=elderTalk,highlight=0){
 const elements={99:['Earth','#93e43e'],97:['Fire','#ff694f'],96:['Wind','#c085ff'],98:['Water','#60deff']};
 const [ox,oy]=terrain.origin;
 // map.inc stores room origins as 16-pixel units. Indoors the cartridge
 // keeps the last outdoor position. Use the corresponding woods entrance.
 let px=(ox+hero.position.x)*16,py=(oy+hero.position.z)*16;
 if(sky.here()){
  if(![8,9,10,26,49].includes(terrain.area)&&dungeon.sky?.pin){
   const [mx,my,u,v]=dungeon.sky.pin;px=mx*16+u;py=my*16+v
  }
 }else if(townRoute.here()&&dungeon.town?.pin){
  const [outside,u,v]=dungeon.town.pin,[mx,my]=cartridge.rooms[outside].origin;
  px=mx*16+u;py=my*16+v
 }else if(wildRoute.here()){
  if(!wildRoute.outside(room)&&dungeon.wild?.pin){
   const [id,u,v]=dungeon.wild.pin,[mx,my]=cartridge.rooms[id].origin;px=mx*16+u;py=my*16+v
  }
 }else if(sanctuary.here()){
  if(room!=='castleNorth'&&room!=='castleGarden'){
   const [mx,my]=cartridge.rooms.castleGarden.origin;px=mx*16+504;py=my*16+40
  }
 }else if(ascent.here()&&terrain.area!=='MtCrenel'){
  const [outside,u,v]=dungeon.road.mountainPin||['flameGate',104,114];
  const [mx,my]=cartridge.rooms[outside].origin;px=mx*16+u;py=my*16+v
 }else if(stage>=29&&room!=='woods'&&!ascent.mountain()&&!['returnTown','field','east','center','south','trilby'].includes(room)){
  const [u,v]=room==='abbey'?[464,836]:room==='shrineEntry'||room==='shrine'?[456,620]:[472,904];
  const [wx,wy]=cartridge.rooms.woods.origin;px=wx*16+u;py=wy*16+v
 }
 if(room==='council'||room==='guest'){px=0x7c8;py=0xf8}
 const x=Math.floor(px*160/0xf90),y=Math.floor(py*128/0xc60);
 const pin=(name,kind,x,y,color)=>'<span class="'+kind+'" role="img" aria-label="'+name+'" title="'+name+'" style="left:'+100*x/160+'%;top:'+100*y/128+'%;--pin:'+color+'"></span>';
 let html='<div class="hyrule"><img alt="Map of Hyrule" width="160" height="128" src="data:image/png;base64,'+hyruleMap+'">';
 if(withPins&&dungeon.sky?.vision&&!dungeon.sky.gustaf&&!dungeon.sky.source){
  const [u,v]=skyROM.origins.h9_0;
  html+=pin('Royal Crypt',highlight==='gustaf'?'fusion new':'element',(u*16+240)*160/0xf90,(v*16+40)*128/0xc60,'#ffb94b')
 }
 if(withPins&&typeof townFusion!=='undefined')for(const [key,e] of Object.entries(townFusionData.events)){
  const id=Number(key);
  if(highlight?highlight!==id:!e.marker||!townFusion.done(id)||townFusion.claimed(id)||[11,27,44,49,50,51].includes(id))continue;
  const name=({1:'Golden enemy',2:'Treasure chest',3:'Butterfly',7:'Hollow tree',11:'Lily pad',24:'Wind Tribe teleporter'})[e.kind]||'Kinstone match';
  html+=pin(name,highlight?'fusion new':'fusion',e.mx*160/0xf90,e.my*128/0xc60,'#4efaca')
 }
 if(withPins&&dungeon.town?.cabinMarked&&(dungeon.town.booksReturned||0)<3&&dungeon.town.book!==59){
  const [u,v]=cartridge.rooms.lake.origin;
  html+=pin("Mayor’s cabin",highlight==='cabin'?'fusion new':'element',(u*16+672)*160/0xf90,(v*16+908)*128/0xc60,'#ffb94b')
 }
 if(withPins&&!highlight)for(const e of elementPins){
  const [name,color]=elements[e.id];
  html+=pin(name+' Element','element',e.x,e.y,color)
 }
 if(dungeon.wild?.remMinish&&!dungeon.wild.mushroom&&!dungeon.wild.boots){
  const [u,v]=cartridge.rooms.woods.origin;
  html+=pin('Syrup’s hut','element',(u*16+704)*160/0xf90,(v*16+72)*128/0xc60,'#ffb94b')
 }
 return html+pin('You are here','player',x,y,'#ffe45a')+'</div>'
}

