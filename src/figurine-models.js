'use strict';
// The gallery borrows the same model keys as the in-world cast. A missing
// entry keeps its complete USA portrait, including multi-character scenes.
const figurineModels=(()=>{
 const models={
  1:'Playerlink',2:'Playerlink',3:'Zelda',4:'Ezlo',5:'Vaati',6:'CastleKing',7:'CastleMinister',8:'MasterSmith',
  9:'NpcTarin',10:'FestivalTown10',11:'NpcDrWrite',12:'Rem',13:'NpcDrWrite',14:'NpcTarin',
  15:'NpcGameShopOwner',16:'NpcToolShopkeeper',17:'FestivalStoryteller',18:'NpcTarin',
  19:'FestivalTown14',20:'FestivalBrocco',21:'FestivalPina',22:'FestivalBeedle',23:'FestivalBeedle',
  24:'NpcGrandpaUlrira',25:'FestivalTown11',26:'NpcDanpei',27:'CastleKing',28:'NpcSyrup',
  29:'NpcGreatFairy',30:'NpcGreatFairy',31:'NpcGreatFairy',32:'FestivalPercy',33:'CastleMaid',
  34:'NpcMarin',35:'FestivalPina',36:'ObjButterfly',37:'NpcGhost',38:'Festari',39:'Gentari',
  40:'ForestMinish',41:'Gentari',42:'ForestMinish',43:'Melari',44:'Miner',45:'GoronWorker1',46:'ForestMinish',
  64:'TingleSibling',
  66:'GoronWorker2',68:'ShrineSlug',69:'ShrineBeetle',71:'EnemyTogezo',72:'ObjEyegoreFigure',73:'BusinessScrub',
  74:'EnemyArmosDark',75:'EnemyKeese',76:'NpcFox',77:'EnemyGhini',78:'EnemyGibdos',80:'EnemySpark',
  81:'EnemyMasterStalfon',82:'EnemyMasterStalfon',83:'EnemySpark',84:'EnemyZolRed',86:'DarkDoorMimic',
  87:'EnemyPeahat',88:'EnemyHiploop',89:'PanelPanelFallMaster',90:'PanelPanelFallMaster',
  91:'EnemyHeiho',92:'EnemyBomberGreen',93:'ItemBomb',94:'EnemyLikeLike',96:'EnemyRope',
  97:'ObjFallingRock',98:'EnemySoldierIronBall',99:'EnemyHidy',100:'EnemyMoblinSpear',101:'EnemyMoblinSpear',102:'EnemyPiranha',
  103:'ShrineBeetle',104:'ShrinePesto',105:'ShrinePuff',106:'EnemyWizzrobe',107:'EnemyWizzrobe',
  108:'EnemyWizzrobe',109:'EnemySpark',110:'EnemyOctorok',111:'EnemyOctorok',112:'EnemyTektight',
  113:'EnemyRope',114:'EnemyCrowly',116:'EnemyStalfosGreen',117:'ShrineBeetle',118:'EnemyZolRed',119:'EnemyTektight',
  120:'ObjBladeTrap',121:'EnemyLeever',
  123:'SpinyChuchu',124:'EnemyOctorok',126:'BigGoron',127:'ShrineJelly',130:'ShrineJelly',
  131:'Zelda',132:'MinishEzlo',133:'EnemyMasterStalfon'
 };
 // Keep paint local to the same clothing and armour shapes as the cast.
 // shrineTint swaps the slot on this mesh and never dyes its shared source.
 const colors={
  10:[/^body_/,0xffbcd8],11:[/^jacket_/,0xa9d1ff],14:[/^body_/,0xffbd8f],
  15:[/^body_/,0x88eccc],16:[/^body_/,0xffe6a3],17:[/^body_/,0xc3acff],
  23:[/^body_/,0xff957f,0x421019],27:[/.*/,0x99deff,0x235594],
  29:[/^wing_/,0xffd982,0x613100],30:[/^wing_/,0x94dfff,0x003c73],31:[/^wing_/,0xb6ffac,0x024821],
  35:[/^body_/,0xffa87d,0x701609],41:[/^scarlet_cap$/,0x83aaff,0x153992],
  46:[/^(scarlet_cap|leaf_coat)$/,0xb083ff,0x30105a],
  76:[/.*/,0xdf9f84],81:[/__MI_body$/,0xbce0ff,0x111a22],82:[/__MI_body$/,0xff655c,0x421019],
  83:[/.*/,0xff655c,0x8c1010],89:[/^body_/,0xff655c,0x421019],90:[/^body_/,0x9fe5ff,0x003c73],93:[/.*/,0xde5555,0x66170a],
  106:[/^(body|hat)_/,0x99ffce,0x065238],107:[/^(body|hat)_/,0xff9063,0x62180a],
  108:[/^(body|hat)_/,0x9fe5ff,0x003c73],109:[/.*/,0xfd6757,0xcd281d],
  133:[/__MI_body$/,0x303141,0x070817]
 };
 // Freeze a sampled native pose. The gallery must not tick the encounter
 // controllers, register actors in the room or consume the gameplay RNG.
 const poses={12:'sleep',18:'walk',23:'run',29:'heel_lp',30:'heel_lp',31:'heel_lp',37:'happy',75:'fly_wait',77:'wait_move',
  86:'close',87:'fly',89:'fly_wait',90:'fly_wait',94:'wait_move',99:'walk',100:'stance_wait',
  101:'stance_wait',102:'jump_attack',114:'fly_lp',121:'wait_move'};
 // Half-spacing for pairs on a shared base. The bandits stack vertically.
 const pairs={81:.57,91:0,100:.6,101:.6,102:.53,103:.89,104:.79,109:.55,110:.55,
  114:.8,116:.49,119:.85,120:1.04};
 function pose(o,clip){
  const a=o.animation;
  if(!a)return;
  a.clock=40;
  selectMotion(a,clip||a.name,0);
  sampleBones(a,a.clip.frames*(clip==='close'?.999:.3),1)
 }
 function equipment(root,o,id){
  // Their desks distinguish residents who share a rig. Match the top to
  // the hands in the seated pose, and put the trade goods above the top.
  if(id>=11&&id<=14){
   const y=[.46,.44,.46,.36][id-11];
   shrineModel('HomeTable',root,0,.4,.96,y,.45);
   if(id!==14)shrineModel('HomeSeat',root,0,-.07,.42,.18,.42);
   if(id===11)asset('TownEnvelope',root,.13,.48,-.31,y+.01).rotation.x=-Math.PI/2;
   if(id===12)for(const slot of o.animation.faces)if(slot.eyes)slot.skin.material=slot.variants[1];
   if(id===13)asset('TownLedger',root,0,.44,-.48,y);
   if(id===14){
    asset('ItemSecretSeashell',root,-.26,.45,.21,y);
    pose(asset('GoronWorker1',root,.24,.47,.29,y))
   }
  }
  if(id===23)asset('TownEnvelope',root,-.25,.12,-.3,.19).rotation.z=-.29;
  if(id===36)o.rotation.x=.8;
  if(id===41){
   shrineModel('TownBook',root,0,0,.91,.16,.79,0,.24);
   o.position.y=.16
  }
  if(id===69){
   for(const side of [-1,1]){
    const jaw=asset('ScissorsJaw',root,.17*side,.53,.49,.31);
    jaw.scale.x*=side;jaw.rotation.set(Math.PI/2,.13*side,0)
   }
  }
  if(id===84)asset('ObjRock',o,0,-.08,-.83,.87);
  if(id===88){
   const mask=asset('ObjHiploopMask',o.getObjectByName('nose'));
   mask.scale.setScalar(1);mask.position.fromArray(hiploopMaskOrigin)
  }
  if(id===98){
   const start=o.getObjectByName('attach_R').getWorldPosition(new V());
   const ball=asset('ObjIronBall',root,-.84,.34,.47,.235);
   const delta=ball.position.clone().sub(start);
   for(let i=0;i<8;i++){
    const link=asset('ObjChainIronBall',root,0,0,-.13);
    link.position.lerpVectors(start,ball.position,(i+1)/10);
    link.rotation.set(Math.atan2(-delta.y,Math.hypot(delta.x,delta.z))+(i%2)*Math.PI/2,
     Math.atan2(delta.x,delta.z),0,'YXZ')
   }
  }
  if(id===100)asset('ObjMoblinSpearWeapon',o.getObjectByName('attach_R'),0,.19,.41);
  if(id===101)asset('ItemBow',o.getObjectByName('attach_R'),0,.06,.52).rotation.y=Math.PI/2;
  if(id===123)asset('ChuchuThorns',o.getObjectByName('center'),0,-.17,1).scale.setScalar(.7);
  if(id===124)asset('BushLeaves',o.getObjectByName('head'),0,-.015,-1.15,.403).rotation.y=-.24;
  if(id===127||id===130)o.scale.multiply(new V(1.13,.91,1.13))
 }
 function figures(root,id,key){
  const o=key.startsWith('Shrine')?shrineFight.model(key.slice(6),root,0,0,id===69?.83:1):asset(key,root);
  pose(o,poses[id]);
  equipment(root,o,id);
  return o
 }
 function companions(root,o,id,key){
  if(id in pairs){
   const other=figures(root,id,id===116?'EnemyStalfosOrange':key),x=pairs[id];
   o.position.x=-x;other.position.x=x;
   o.rotation.y=.18;other.rotation.y=-.18;
   if(id===91)other.position.y=.95;
   if(id===114)other.scale.multiplyScalar(1.18);
   for(const m of other.children)if(m.isMesh){
    if(id===109)shrineTint(m,0x9fe0fa,0x2165db);
    if(id===120||[100,101,110,119].includes(id)&&/^(arms|head|body)_/.test(m.name))shrineTint(m,0x75b9ff,0x083b87)
   }
   if(id===102)shrineModel('SkyCloud',root,0,0,2.1,.69,1.14,-.43,0,0xdfedff,0x829dd0)
  }
  if(id===42||id===118){
   o.position.z=.42;
   for(const side of [-1,1]){
    const mini=asset(id===42?key:'ShrineSlug',root,.58*side,-.38,1);
    pose(mini);mini.rotation.y=-side*.25;
    for(const m of mini.children)if(m.isMesh&&/^(scarlet_cap|leaf_coat|body_)/.test(m.name))
     shrineTint(m,side<0?0x348bff:0x96ed5d)
   }
  }
  if(id===117){
   o.position.z=.65;
   for(const side of [-1,1]){
    const beetle=figures(root,id,key);
    beetle.position.set(side*.91,0,-.68);beetle.rotation.y=side*.45
   }
  }
 }
 // USA figurine 064, sprite 0x1f8 frame 63. The four costumes use
 // palette slots 0, 3, 2, 1. Only David Jr. looks back at the viewer.
 function siblings(root,key){
  const dyes=[[0x10ff08,0xde2929],[0xde5aee,0xbd00c5],[0x41b4ff,0x1020de],[0xe6e6e6,0x9c7b08]];
  root.userData.ownBase=true;
  for(const [i,[suit,shorts]] of dyes.entries()){
   const x=(i-1.5)*.68,top=.161;
   shrineModel('ObjPedestal',root,x,0,.675,.14,.675,0,0,0xffeee1,0x52211a);
   shrineModel('ShrinePlate',root,x,0,.592,.064,.592,top-.064,0,0xfff6bf,0x654311);
   shadow(root,x,0,.23).position.y=top+.001;
   // Knuckle's hood sits one pixel higher in the 30-pixel portrait.
   const o=asset(key,root,x-.04,-.015,i===2?1.26:1.22);
   for(const part of o.children){
    if(part.name==='suit'||part.name==='shorts')shrineTint(part,part.name==='suit'?suit:shorts)
   }
   // Start at the native bind pose, independent of the actor's idle clock.
   const a=o.animation;
   a.skeleton.pose();a.frozen=true;
   const b=Object.fromEntries(a.bones.map(bone=>[bone.name,bone]));
   o.rotation.y=-.93;
   b.spine_a.rotateZ(.10);
   if(i===3)b.head.rotateX(.64);
   b.head.rotateZ(.39);
   // Turn the palms inward, meeting at the fingertips below the chin.
   for(const side of ['L','R']){
    b['arm_'+side+'_a'].rotateZ(-1.48).rotateY(.12);
    b['arm_'+side+'_b'].rotateZ(-.32).rotateY(-.47);
    b['hand_'+side].rotateZ(.20).rotateX(-pi/2)
   }
   // Tuck the right foot back, leaving the left sole on the brass plate.
   b.leg_R_a.rotateZ(-.28);
   b.leg_R_b.rotateZ(1.64);
   b.leg_R_c.rotateZ(-1.11);
   o.position.y=top-new T.Box3().setFromObject(o,true).min.y
  }
 }
 const has=id=>Object.hasOwn(models,id);
 function create(id){
  id=Number(id);
  if(!has(id))return null;
  const root=new T.Group(),key=models[id];
  if(id===64){
   siblings(root,key);
   return root
  }
  if(id===1||id===2||id===131){
   const link=makeLink(root);
   dressLink(link,id===2,id===2,id===2,id===1);
   pose(link,id===2?'wait':'idle_bare');
   if(id===131){
    link.position.x=.6;link.rotation.y=-.23;
    const zelda=asset(key,root,-.6,0,1.66);zelda.rotation.y=.23;pose(zelda)
   }
   root.ready=link.ezlo.ready;
   return root
  }
  if(id===4){
   const cap=makeBonnet();
   groundBonnet(root,cap);root.ready=cap.ready;
   return root
  }
  const o=figures(root,id,key);
  for(const m of o.children)if(m.isMesh){
   if(id===9&&/^(backpack|strap)_/.test(m.name))m.visible=false;
   const tint=colors[id];
   if(tint?.[0].test(m.name))shrineTint(m,tint[1],tint[2]);
   // shrineFight.model already allocates an individual shader per part.
   if(id===130&&m.name.startsWith('body'))m.material.color.setHex(0x288eee)
  }
  companions(root,o,id,key);
  if(id>=111&&id<=113)townGolden.attach({actor:o});
  return root
 }
 return {has,create}
})();
