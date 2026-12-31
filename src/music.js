'use strict';
// USA BGM number or local role, exclusive end frame, integrated LUFS, LA stem and
// optional loop start. Both markers are in the source's 48 kHz sample clock.
// A missing start means play once. A literal zero loops the whole recording.
const musicLibrary=(()=>{
 const tune=(name,start=null)=>({name,start});
 const rows=[
  [1,2677209,-16.4,tune('09_Field_Normal_Intro',673792)],
  [3,1635703,-14.4,tune('84_Title_NoIntro')],
  [4,319973,-15.2,tune('08_Fanfare_Sword')],
  [5,202663,-9.4,tune('05_BigItemGetFanfare')],
  [6,541642,-19.8,tune('16_Fairy',157696)],
  [9,14098269,-11.5,tune('82_Ending')],
  [10,937547,-18.9,tune('83_GameOver',114688)],
  [11,2082736,-9.9,tune('20_MarineSing',372736)],
  [12,125228,-8.8,tune('21_ItemGetFanfare')],
  [13,2908478,-11.9,tune('77_LastBoss_DemoText',1261568)],
  [14,1452779,-19.4,tune('07_Owl',301056)],
  [15,1701888,-17.3,tune('04_House_First',473088)],
  [16,3668553,-15.7,tune('06_Field_First',157696)],
  [17,1316137,-26.1,tune('79_LastBossWin',587776)],
  [19,307201,-11.8,tune('65_ResuscitationOfChiken',0)],
  [20,1610218,-12.7,tune('19_House',28672)],
  [21,1730337,-12.5,tune('66_ChikenHut',186368)],
  [22,1421056,-14.8,tune('15_Shop',301056)],
  [23,3043214,-18.4,tune('34_Dangeon2_PotCave',86016)],
  [24,1684287,-13.9,tune('46_DreamShrine',0)],
  [25,2662899,-15.1,tune('10_Field_Normal',659456)],
  [26,1339228,-13.2,tune('38_Dangeon_Castle',516096)],
  [28,750824,-14.4,tune('42_AnimalVillage',215040)],
  [29,2544722,-18.8,tune('12_StrangeForest',487424)],
  [30,5105753,-16.2,tune('RecorderField_TaruTaru',931840)],
  [31,2802845,-17.0,tune('RecorderField_FushigiNoMori',745472)],
  [32,7064347,-15.0,tune('11_Meve',114688)],
  [33,3037697,-14.9,tune('55_GhostHouse',157696)],
  [34,13906107,-13.7,tune('50_TaruTaru_AfterRescue',6924288)],
  [35,4621312,-17.4,tune('76_Dangeon_HolyEgg',243712)],
  [36,445953,-24.1,tune('44_DreamShrine_Entrance',215040)],
  [37,4451039,-18.5,tune('23_Dangeon1_TailCave',0)],
  [38,3932582,-17.9,tune('72_Dangeon7_TurtleRock',229376)],
  [39,10086295,-14.2,tune('67_Dangeon7_TowerOfEagle',5046272)],
  [40,4885329,-15.7,tune('52_Dangeon4_BasinAngler',258048)],
  [41,3099017,-17.1,tune('57_Dangeon5_CatFish',129024)],
  [42,1347073,-19.1,tune('07_OwlLast',387072)],
  [43,2046429,-19.1,tune('24_Dangeon_2DCave',1017856)],
  [44,2658467,-19.0,tune('ShellHouse',0)],
  [45,1101410,-11.9,tune('25_Dangeon_BossMiddle',587776)],
  [46,3958600,-11.4,tune('26_Dangeon_Boss',831488)],
  [47,4919073,-11.9,tune('69_Dangeon7_Boss_event',1792000)],
  [48,5223168,-11.9,tune('78_LastBoss_Appear-Battle',903168)],
  [49,734126,-11.6,tune('58_DefeatLoop',487424)],
  [50,2759460,-12.1,tune('LastBossFinal',1376256)],
  [51,2269276,-11.4,tune('71_Dangeon7_EntranceBattle',989184)],
  [52,3240612,-18.5,tune('22_Cave',0)],
  [53,1080876,-15.9,tune('PanelShadowLink',258048)],
  [54,2367487,-15.6,tune('03_NameInput',831488)],
  [55,13177420,-13.4,tune('50_TaruTaru',6594560)],
  [56,847254,-15.0,tune('18_GameShop',0)],
  [58,1234286,-13.5,tune('32_Wright',0)],
  [59,9467319,-16.1,tune('62_Dangeon6_TempleOfFace',4530176)],
  ['stable',1699886,-14.5,tune('43_GoatHouse',157696)],
  ['wish',1155062,-26.9,tune('80_Demo_AfterLastBoss',602112)],
  ['ocarina',220393,-7.7,tune('Ocarina_Sakana')],
  ['borlov',891919,-13.7,tune('15_Shop_Fast',186368)]
 ];
 const ids={},clips=[];
 for(const [role,end,lufs,record] of rows){
  ids[role]=clips.length;
  // Keep the original dynamics. Trim only outside the four-LU window
  // around the catalog median. Limit the lift on intentionally quiet scenes.
  const trim=Math.max(-4,Math.min(6,Math.max(-17,Math.min(-13,lufs))-lufs));
  const gain=role==='ocarina'?1:10**(trim/20);
  clips.push({...record,end,gain})
 }
 return {ids,clips}
})();
const songs=musicLibrary.clips.map(c=>c.name);

// Loop on the audio thread, independently of drawing, simulation speed or
// timer throttling. Keep just the current decoded song. A streamed one-shot
// avoids allocating a full stereo PCM buffer for the five-minute credits.
const musicPlayer=(()=>{
 let context;
 function unlock(){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context||location.protocol==='file:')return;
  if(!context){
   try{context=new Context({sampleRate:48000})}
   catch{try{context=new Context()}catch{return}}
  }
  if(context.state==='suspended'||context.state==='interrupted')context.resume().catch(()=>{})
 }
 function stream(track,done){
  const clip=musicLibrary.clips[track],a=new Audio('audio/music/'+clip.name+'.mp3');
  a.track=track;
  // Direct file:// launches cannot fetch local files for decodeAudioData.
  a.loop=clip.start===0;
  a.onended=()=>{
   if(music!==a||zone!==track||muted)return;
   if(clip.start===null){done?.();return}
   a.currentTime=clip.start/48000;a.play().catch(()=>{})
  };
  return a
 }
 function create(track,done){
  const clip=musicLibrary.clips[track];
  if(!context||clip.start===null)return stream(track,done);
  const start=clip.start/48000,end=clip.end/48000;
  let buffer,source,level,loading,origin=0,offset=0,volume=0;
  const controller=new AbortController();
  const player={
   track,paused:true,src:'audio/music/'+clip.name+'.mp3',
   get suspended(){return context.state==='suspended'||context.state==='interrupted'},
   get volume(){return volume},
   set volume(value){
    volume=value;
    if(level)level.gain.setTargetAtTime(value,context.currentTime,.008)
   },
   get currentTime(){
    if(!source)return offset;
    const t=context.currentTime-origin;
    return t<end?t:start+(t-start)%(end-start)
   },
   async play(){
    if(!this.paused)return;
    this.paused=false;
    if(!buffer){
     loading??=fetch(this.src,{signal:controller.signal}).then(response=>{
      if(!response.ok)throw Error('Music HTTP '+response.status);
      return response.arrayBuffer()
     }).then(bytes=>context.decodeAudioData(bytes));
     try{buffer=await loading}
     catch{
      // The media decoder can still stream some files Web Audio rejects.
      if(music!==this||this.paused||controller.signal.aborted)return;
      music=stream(track,done);music.volume=volume;
      return music.play()
     }
    }
    if(this.paused||music!==this||source||controller.signal.aborted)return;
    const t=context.currentTime;
    source=context.createBufferSource();level=context.createGain();
    source.buffer=buffer;source.loop=true;
    source.loopStart=start;source.loopEnd=Math.min(end,buffer.duration);
    source.connect(level);level.connect(context.destination);
    level.gain.setValueAtTime(0,t);level.gain.linearRampToValueAtTime(volume,t+.018);
    origin=t-offset;source.start(t,offset)
   },
   pause(){
    this.paused=true;
    if(!source)return;
    offset=this.currentTime;
    const t=context.currentTime,old=source,out=level;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(0,t+.018);
    old.onended=()=>{old.disconnect();out.disconnect()};
    old.stop(t+.018);source=level=null
   },
   dispose(){this.pause();controller.abort();buffer=loading=null}
  };
  return player
 }
 return {unlock,create}
})();
