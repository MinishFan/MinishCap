'use strict';
// USA BGM role, exclusive loop end, integrated LUFS and Minish Cap OST file.
// Repeat points measured on the decoded MP3s use a 48 kHz clock.
// Omit the loop range for one-shots.
const musicLibrary=(()=>{
 const tune=(name,start=null)=>({name,start});
 const rows=[
  [1,706055,-18.2,tune('TMC_07_King_Daltus',448887)],
  [3,null,-15.8,tune('TMC_01_Title_Screen')],
  [4,null,-19,tune('TMC_64_Dark_Hyrule_Castle_Intro_Unused')],
  [5,null,-16.1,tune('TMC_23_Element_Received')],
  [6,3258862,-16.8,tune('TMC_31_Great_Fairy_Fountain',757100)],
  [8,7358146,-17,tune('TMC_57_A_Kingdom_Restored',2465525)],
  [9,null,-16.8,tune('TMC_58_Credits')],
  [10,2977559,-26.2,tune('TMC_34_Game_Over',1434552)],
  [11,1587773,-20.6,tune('TMC_55_Zelda_Awakens',430517)],
  [12,null,-18.3,tune('TMC_66_Link_to_the_Past_Title_Unused')],
  [13,2039883,-19.9,tune('TMC_08_Vaatis_Theme',754043)],
  [14,1100190,-19.7,tune('TMC_14_The_Minish_Cap',318661)],
  [15,null,-16.3,tune('TMC_03_Introduction')],
  [16,1661855,-31.4,tune('TMC_05_Festival_Outskirts',273148)],
  [17,4148543,-19,tune('TMC_56_The_Journey_Ends',1978688)],
  [19,1881305,-19.4,tune('TMC_44_Into_the_Skies',285256)],
  [20,1970242,-19.5,tune('TMC_18_Inside_the_House',684402)],
  [21,1154181,-20.7,tune('TMC_26_Cucco_Chase',575558)],
  [22,1026471,-24.2,tune('TMC_40_Syrup_the_Witch',512124)],
  [23,1785763,-22.7,tune('TMC_30_Cave',523272)],
  [24,1086937,-25.4,tune('TMC_22_Element_Appears',818547)],
  [25,2740319,-18.5,tune('TMC_12_Hyrule_Field',1038188)],
  [26,2638456,-18.2,tune('TMC_10_Hyrule_Castle_w_Intro',1328507)],
  [27,2508440,-18.4,tune('TMC_11_Hyrule_Castle',1198491)],
  [28,3835972,-19,tune('TMC_17_Minish_Village',1851761)],
  [29,2985149,-19.2,tune('TMC_13_Minish_Woods',1491968)],
  [30,4354780,-18.9,tune('TMC_32_Mt_Crenel_Summit',2218679)],
  [31,3585435,-20.8,tune('TMC_38_Castor_Wilds',1769990)],
  [32,2389690,-16.6,tune('TMC_25_Hyrule_Town',596747)],
  [33,4800868,-19.9,tune('TMC_47_Royal_Valley',2020239)],
  [34,4641292,-17.5,tune('TMC_49_Cloud_Tops',1237835)],
  [35,4222874,-17.2,tune('TMC_52_Dark_Hyrule_Castle',493938)],
  [36,1314922,-20.9,tune('TMC_46_Secret_Tunnel',167310)],
  [37,3018631,-22.7,tune('TMC_19_Deepwood_Shrine',1404098)],
  [38,2741276,-19.3,tune('TMC_33_Cave_of_Flames',1113885)],
  [39,3215337,-19.2,tune('TMC_42_Fortress_of_Winds',129322)],
  [40,5474630,-21.8,tune('TMC_45_Temple_of_Droplets',1658097)],
  [41,6603121,-16.9,tune('TMC_50_Palace_of_Winds',4751512)],
  [42,2195117,-19.8,tune('TMC_36_Flashback',1095724)],
  [43,2746943,-19.2,tune('TMC_48_Royal_Crypt',796485)],
  [44,2740868,-24,tune('TMC_35_Elemental_Sanctuary',1126335)],
  [45,1743459,-17.4,tune('TMC_20_Mini_Boss',714787)],
  [46,2091808,-15.9,tune('TMC_21_Boss',826060)],
  [47,1834910,-16.5,tune('TMC_09_Vaati_Attacks',539426)],
  [48,1731767,-17.1,tune('TMC_53_Vaati_Battle',403334)],
  [49,1378598,-19,tune('TMC_51_Hurry',551642)],
  [50,3768431,-16.6,tune('TMC_54_Vaatis_Wrath',2128985)],
  [51,396251,-19.6,tune('TMC_15_Danger',106521)],
  [52,1595437,-21.8,tune('TMC_37_Royal_Orders_Cave_2',797413)],
  [53,547093,-16.5,tune('TMC_27_Training',161341)],
  [54,9777556,-17.1,tune('TMC_04_Princess_Zelda',4884935)],
  [55,3120172,-16.6,tune('TMC_29_Mt_Crenel',1428489)],
  [56,1619616,-19.1,tune('TMC_06_Picori_Festival',230909)],
  [58,1373116,-15.5,tune('TMC_24_Fairy_Fountain',215860)],
  [59,4556811,-18.5,tune('TMC_41_Wind_Ruins',2287304)],
  [94,759110,-16.8,tune('TMC_28_Training_Complete',373358)],
  [95,null,-17.1,tune('TMC_16_The_Journey_Begins')],
  ['ocarina',null,-15.1,tune('TMC_43_Ocarina_of_Wind')]
 ];
 const ids={},clips=[];
 for(const [role,end,lufs,record] of rows){
  ids[role]=clips.length;
  // Keep the mix steady and limit the lift on intentionally quiet scenes.
  const trim=Math.max(-4,Math.min(6,Math.max(-17,Math.min(-13,lufs))-lufs));
  const gain=role==='ocarina'?1:10**(trim/20);
  clips.push({...record,end,gain})
 }
 return {ids,clips}
})();
const songs=musicLibrary.clips.map(c=>c.name);

// Loop on the audio thread, independently of drawing, simulation speed or
// timer throttling. Stream full recordings such as the credits to avoid
// allocating a full stereo PCM buffer for them.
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
 function stream(track,{done,loop=false}={}){
  const clip=musicLibrary.clips[track],a=new Audio('audio/music/'+clip.name+'.mp3');
  a.track=track;
  a.loop=loop;
  // Direct file:// launches cannot fetch local files for decodeAudioData.
  if(clip.start!==null)a.ontimeupdate=()=>{
   if(music!==a||zone!==track||a.paused||a.seeking||muted)return;
   const end=clip.end/48000,start=clip.start/48000;
   if(a.currentTime>=end)a.currentTime=start+(a.currentTime-end)%(end-start)
  };
  a.onended=()=>{
   if(music!==a||zone!==track||muted)return;
   if(clip.start===null){done?.();return}
   a.currentTime=clip.start/48000;a.play().catch(()=>{})
  };
  return a
 }
 function create(track,options){
  const clip=musicLibrary.clips[track];
  if(!context||clip.start===null)return stream(track,options);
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
     }).then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{
      // The OST includes a second pass and a fade. Keep just the first
      // pass and blend the last 4 ms into the lead-in to the repeat.
      const rate=decoded.sampleRate,first=Math.round(start*rate),last=Math.round(end*rate);
      if(last>decoded.length)throw Error('Incomplete music loop');
      const loop=context.createBuffer(decoded.numberOfChannels,last,rate);
      const fade=Math.min(first,Math.round(.004*rate));
      for(let i=0;i<decoded.numberOfChannels;i++){
       const channel=loop.getChannelData(i);
       channel.set(decoded.getChannelData(i).subarray(0,last));
       for(let j=fade;j>0;j--){
        const weight=(j-1)/fade;
        channel[last-j]=channel[last-j]*weight+channel[first-j]*(1-weight)
       }
      }
      return loop
     });
     try{buffer=await loading}
     catch{
      // The media decoder can still stream some files Web Audio rejects.
      if(music!==this||this.paused||controller.signal.aborted)return;
      music=stream(track,options);music.volume=volume;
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
