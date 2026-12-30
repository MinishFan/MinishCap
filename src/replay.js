'use strict';
// A recording is a chain of sessions. Each safe save seals just the new
// commands and clock samples. Branching from a chapter never edits its history.
const runReplay=(()=>{
 const child=location.hash==='#run-replay'&&window.parent!==window;
 // Browsers give local files opaque origins. Always verify the actual
 // window as well as the sender origin, including when launched offline.
 const local=location.protocol==='file:';
 const origin=local?'*':location.origin;
 const sameOrigin=e=>e.origin===location.origin||local&&e.origin==='null';
 let seed,run,stepping=false,display=false,viewer,dbPromise,volatile=false;
 const memory=new Map();
 function random(){
  if(seed===undefined)return Math.random();
  // Keep the game stream independent of renderer allocations and UUIDs.
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296
 }
 function database(){
  return dbPromise??=new Promise((resolve,reject)=>{
   const request=indexedDB.open('minishReplays',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('runs');
   request.onsuccess=()=>{
    const db=request.result;
    db.onversionchange=()=>{db.close();dbPromise=null};
    resolve(db)
   };
   request.onerror=()=>reject(request.error);
   request.onblocked=()=>reject(new Error('Replay storage is busy'))
  })
 }
 async function store(id,index,chunk){
  try{
   const db=await database();
   const tx=db.transaction('runs','readwrite');
   tx.objectStore('runs').put(chunk,[id,index]);
   tx.onabort=()=>{volatile=true}
  }catch{volatile=true}
 }
 async function read({id,part}){
  if(memory.has(id))return memory.get(id).slice(0,part+1);
  try{
   const db=await database();
   const range=IDBKeyRange.bound([id,0],[id,part]);
   return await new Promise((resolve,reject)=>{
    const req=db.transaction('runs').objectStore('runs').getAll(range);
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error)
   })
  }catch{return []}
 }
 function clear(){
  memory.clear();
  try{indexedDB.deleteDatabase('minishReplays')}catch{}
 }
 function start(save,chapter=false){
  if(testing||!document.addEventListener)return;
  const previous=save?.replay?.v===1?save.replay:null;
  const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const frame=previous?.frame||0,ms=previous?.ms||0;
  const {starts,...history}=archive;
  // The ending checks whether The Wish has already been saved.
  history.starts=starts[186]?{186:starts[186]}:{};
  seed=Math.floor(Math.random()*4294967296);
  run={id,frame,ms,finish:previous?.finish??null,from:previous?.from??save?.stage??0,
   head:structuredClone({previous,save,chapter,history,seed,frame,ms,time,inputSerial,
    width:innerWidth,height:innerHeight,easyMode,gameSpeed}),
   events:[],clock:[],pending:0,perTick:1000/60};
  memory.set(id,[]);
  replayInput.reset();
  speedRemainder=0;last=null;
  display=stored('minishTimer')===true;
  showTime()
 }
 function record(...command){
  // A scripted transition can cancel touch captures at the end of a tick.
  // The viewer has no live pointers to release those holds on its own.
  if(!run||viewer||stepping&&command[0]!=='cancel')return;
  if(command[0]==='options')sampleTime();
  run.events.push([run.frame,...command])
 }
 function sampleTime(){
  if(run.clock.at(-1)?.[0]!==run.frame)run.clock.push([run.frame,run.ms])
 }
 // Use real active time for the speedrun clock, including slow display frames.
 // The simulation still tests every collision at 60 Hz at all three speeds.
 function timeFrame(wall,count){
  if(!run)return;
  run.pending+=wall*1000;
  if(count){run.perTick=run.pending/count;run.pending=0}
 }
 function step(){
  replayInput.sample();
  stepping=true;
  run.frame++;run.ms+=run.perTick;
  if(run.frame%30===0)sampleTime()
 }
 function checkpoint(save){
  if(!save||!run)return save;
  const {id,head,frame,ms,events,clock,from,finish}=run;
  // Simply selecting a chapter must not create an empty clip or timer.
  if(head&&head.frame===frame&&!events.length)return save;
  const chunks=memory.get(id),part=chunks.length;
  sampleTime();
  const {stage,room,x,y}=save;
  const chunk={head,events,clock,frame,ms,stage,room,x,y};
  chunks.push(chunk);
  store(id,part,chunk);
  run.head=null;run.events=[];run.clock=[];
  save.replay={v:1,id,part,frame,ms,from,finish};
  return save
 }
 function format(ms){
  const n=Math.floor((ms+.00001)/10);
  const two=x=>String(Math.floor(x)).padStart(2,'0');
  return two(n/360000)+':'+two(n/6000%60)+':'+two(n/100%60)+'.'+two(n%100)
 }
 function showTime(){
  if(!run)return;
  const timer=$('runTimer');
  if(timer.hidden===display)timer.hidden=!display;
  if(display){
   // A high-refresh display can draw between two 60 Hz simulation ticks.
   // Show the active time already spent waiting for that next tick.
   const label=format(run.finish??(run.ms+run.pending));
   if(timer.textContent!==label)timer.textContent=label
  }
 }
 function chapterLabel(n){
  return 'Chapter '+saveFiles.chapter({stage:n})
 }
 function refresh(){
  if(!run)return;
  $('timerToggle').setAttribute('aria-pressed',String(display));
  $('replayWatch').disabled=!lastCheckpoint;
  const p=lastCheckpoint?.replay;
  $('replayHint').textContent=!lastCheckpoint?'Reach a checkpoint to watch your run.':
   !p?'Checkpoint tour · No recorded inputs for this save.':
    (p.from?'From '+chapterLabel(p.from):'From the beginning')+' · '+format(p.finish??p.ms)+
    (volatile?' · This session only':'')
 }
 async function load(save){
  let p=save.replay;
  const sessions=[],seen=new Set();
  while(p?.v===1&&!seen.has(p.id)){
   seen.add(p.id);
   const chunks=await read(p);
   if(chunks.length!==p.part+1||!chunks[0]?.head)break;
   sessions.push(chunks);
   p=chunks[0].head.previous
  }
  if(sessions.length){
   sessions.reverse();
   return {sessions,finish:save.replay.finish,partial:!!p||!!sessions[0][0].head.save}
  }
  // Legacy and imported files contain real snapshots, but no inputs or times.
  const tour=Object.values(archive.starts).filter(s=>s.stage<save.stage&&rooms[s.room])
   .sort((a,b)=>a.stage-b.stage);
  tour.push(save);
  return {tour}
 }

 // The viewer owns its own scene and game globals. Only the parent reads the
 // recording database. The live game stays paused in Chapters until Exit.
 function resize(){
  if(!viewer?.width)return;
  const {iframe,width,height}=viewer,stage=$('replayStage');
  const scale=Math.min(stage.clientWidth/width,stage.clientHeight/height);
  Object.assign(iframe.style,{position:'absolute',top:'50%',left:'50%',width:width+'px',height:height+'px',
   transform:'translate(-50%, -50%) scale('+scale+')'})
 }
 function send(){
  if(viewer?.ready)viewer.iframe.contentWindow.postMessage({type:'replayPause',paused:viewer.paused||document.hidden},origin)
 }
 function pause(){
  if(!viewer||$('replayPause').disabled)return;
  if(viewer.done){exit();watch();return}
  viewer.paused=!viewer.paused;
  $('replayPause').textContent=viewer.paused?'Resume':'Pause';
  send()
 }
 function poll(){
  const pad=gameControls.readPad();
  const pressed=i=>pad?.buttons[i]?.pressed;
  const back=pressed(1)||pressed(8),ok=pressed(0)||pressed(9);
  if(!viewer.held){
   if(back)return exit();
   if(ok)pause()
  }
  if(viewer)viewer.held=ok||back
 }
 function exit(){
  if(!viewer)return;
  const rotated=viewer.liveWidth!==innerWidth||viewer.liveHeight!==innerHeight;
  clearTimeout(viewer.timeout);
  viewer.iframe.remove();viewer=null;
  if(rotated)record('viewport',innerWidth,innerHeight);
  $('replayView').hidden=true;$('playfield').inert=false;
  last=null;gameControls.pause();
  $('replayWatch').focus({preventScroll:true});play()
 }
 function error(){
  $('replayStatus').textContent='Replay unavailable. Exit to return to your adventure.';
  $('replayPause').disabled=true
 }
 async function watch(){
  if(!lastCheckpoint||viewer)return;
  const iframe=document.createElement('iframe');
  const current=viewer={iframe,paused:false,held:true,liveWidth:innerWidth,liveHeight:innerHeight};
  gameControls.pause();music?.pause();
  $('playfield').inert=true;$('replayView').hidden=false;
  $('replayPause').disabled=true;$('replayPause').textContent='Pause';
  $('replayStatus').textContent='Loading replay…';$('replaySpeed').textContent='×5';
  $('replayProgress').value=0;$('replayTime').textContent=format(0);
  $('replayExit').focus();
  let data;
  try{data=await load(lastCheckpoint)}catch{
   if(viewer===current)error();
   return
  }
  if(viewer!==current)return;
  viewer.data=data;
  const head=data.sessions?.[0][0].head;
  viewer.width=head?.width||innerWidth;viewer.height=head?.height||innerHeight;
  if(data.tour)$('replaySpeed').textContent='Tour';
  iframe.tabIndex=-1;iframe.inert=true;iframe.title='Recorded adventure';
  iframe.src=new URL('index.html#run-replay',document.baseURI).href;
  $('replayStage').append(iframe);resize();
  viewer.timeout=setTimeout(error,60000)
 }
 function message(event){
  if(!viewer||event.source!==viewer.iframe.contentWindow||!sameOrigin(event))return;
  const m=event.data;
  if(m?.type==='replayReady'&&!viewer.ready){
   clearTimeout(viewer.timeout);
   viewer.ready=true;
   event.source.postMessage({type:'replayStart',data:viewer.data,paused:document.hidden},origin);
   viewer.partial=viewer.data.partial;viewer.data=null;
   $('replayPause').disabled=false;
   return
  }
  if(m?.type==='replayViewport'){
   viewer.width=m.width;viewer.height=m.height;resize();
   event.source.postMessage({type:'replaySized'},origin);
   return
  }
  if(m?.type==='replayError')return error();
  if(m?.type!=='replayProgress')return;
  $('replayProgress').value=m.progress;
  $('replayTime').textContent=m.tour||format(m.ms);
  $('replayStatus').textContent=m.error?'Playback fell out of sync.':m.done?
   (m.tour?'Checkpoint tour complete':'Replay complete'):(viewer.partial?'Partial · ':'')+chapterLabel(m.stage);
  if(m.done||m.error){
   viewer.done=true;
   $('replayPause').textContent='Again'
  }
 }
 function key(e){
  if(!viewer)return;
  e.stopImmediatePropagation();
  if(e.type==='keyup'||e.repeat)return;
  if(e.key==='Escape'){e.preventDefault();exit()}
  else if(e.key===' '||e.key==='p'){e.preventDefault();pause()}
  else if(e.key==='Tab'){
   e.preventDefault();
   const target=$('replayPause').disabled||document.activeElement===$('replayPause')?'replayExit':'replayPause';
   $(target).focus()
  }
 }
 function init(){
  if(child)return player();
  if(!run)return;
  $('replayWatch').onclick=watch;$('replayPause').onclick=pause;$('replayExit').onclick=exit;
  $('timerToggle').onclick=()=>{
   display=!display;persist('minishTimer',display);showTime();refresh()
  };
  window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
  window.addEventListener('message',message);
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',send)
 }

 function player(){
  let data,paused,prior=null,elapsed=0,index=0,frame,clock,events,ci,ei,marker,end,first,total,shown=-1;
  const post=message=>parent.postMessage(message,origin);
  // NPC taps use a pixel radius. Patrols and incoming Cuccos also sample
  // camera bounds. Match the recorded viewport before the next command.
  let sizing=false;
  function viewport(width,height){
   if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1)return;
   if(innerWidth===width&&innerHeight===height)return;
   sizing=true;post({type:'replayViewport',width,height})
  }
  function openSession(){
   const chunks=data.sessions[index],head=chunks[0].head;
   viewport(head.width,head.height);
   for(const k of Object.keys(archive))delete archive[k];
   Object.assign(archive,{starts:{}},head.history);
   gameControls.pause();keys={};lastCheckpoint=head.save;
   seed=head.seed;time=head.time;inputSerial=head.inputSerial;
   easyMode=head.easyMode;gameSpeed=head.gameSpeed;
   frame=head.frame;elapsed=head.ms;end=chunks.at(-1);
   clock=[[frame,elapsed],...chunks.flatMap(c=>c.clock)];
   events=chunks.flatMap(c=>c.events);ci=ei=marker=0;
   if(head.chapter||index)startChapter(head.save);
   else if(head.save)restore(head.save);
   else begin(opening());
   hud()
  }
  function apply(){
   while(!sizing&&ei<events.length&&events[ei][0]<=frame){
    const [,kind,...args]=events[ei++];
    if(kind==='continue')demoScreen.key('enter');
    else if(kind==='viewport')viewport(...args);
    else if(kind==='options')setGameOptions(...args);
    else replayInput.apply([kind,...args])
   }
  }
  function aligned(){
   // A tick can make several saves. Check its last safe position (possibly
   // a bank or a jump origin) before running any further recorded input.
   const chunks=data.sessions[index];
   if(chunks[marker]?.frame!==frame)return true;
   while(chunks[marker+1]?.frame===frame)marker++;
   const expected=chunks[marker++],saved=lastCheckpoint;
   return saved&&saved.stage===expected.stage&&saved.room===expected.room&&
    Math.hypot(saved.x-expected.x,saved.y-expected.y)<=.05
  }
  function advanceSession(targetTime){
   elapsed=Math.min(targetTime,end.ms);
   while(ci+1<clock.length&&clock[ci+1][1]<=elapsed)ci++;
   const [f,t]=clock[ci],[next,until]=clock[ci+1]||clock[ci];
   const target=elapsed>=end.ms?end.frame:f+Math.floor((next-f)*(elapsed-t)/(until-t||1));
   for(;;){
    apply();
    if(sizing)return;
    if(!aligned())return 'error';
    if(frame>=target)break;
    tick(1/60);frame++
   }
   if(frame>=end.frame)return 'done'
  }
  function advance(dt){
   // Reloads share one clock. A display frame can cross one or more
   // session boundaries, so carry its original target across each one.
   const targetTime=elapsed+dt;
   let state=advanceSession(targetTime);
   while(state==='done'&&index+1<data.sessions.length){
    index++;openSession();
    state=advanceSession(targetTime)
   }
   return state
  }
  function draw(now){
   if(paused||document.hidden){prior=null;requestAnimationFrame(draw);return}
   if(sizing){requestAnimationFrame(draw);return}
   try{
    const dt=prior===null?0:Math.min(150,now-prior)*5;
    prior=now;
    let state,tour;
    if(data.tour){
     elapsed+=dt;
     const i=Math.min(Math.floor(elapsed/6000),data.tour.length-1);
     if(i!==shown){
      startChapter(data.tour[i]);tick(1/60);shown=i;prior=null
     }
     tour=(i+1)+' / '+data.tour.length;
     if(elapsed>=total)state='done'
    }else state=advance(dt);
    if(sizing){requestAnimationFrame(draw);return}
    daylight.render();
    post({type:'replayProgress',stage,tour,ms:Math.min(elapsed,data.finish??Infinity),
     progress:state==='done'?1:(elapsed-first)/(total-first||1),error:state==='error',done:state==='done'});
    if(!state)requestAnimationFrame(draw)
   }catch(e){fail(e)}
  }
  function fail(e){console.error(e);post({type:'replayError'})}
  window.addEventListener('message',e=>{
   if(e.source!==parent||!sameOrigin(e))return;
   if(e.data?.type==='replayPause'){paused=e.data.paused;prior=null;return}
   if(e.data?.type==='replaySized'&&sizing){window.onresize();sizing=false;return}
   if(data||e.data?.type!=='replayStart')return;
   data=e.data.data;paused=e.data.paused;
   try{
    if(data.tour){first=0;total=data.tour.length*6000}
    else{
     first=data.sessions[0][0].head.ms;total=data.sessions.at(-1).at(-1).ms;
     openSession()
    }
    requestAnimationFrame(draw)
   }catch(e){fail(e)}
  });
  document.documentElement.classList.add('replaying');
  window.addEventListener('load',async()=>{
   try{
    await original.ezlo.ready;await Promise.all(pending);
    post({type:'replayReady'})
   }catch(e){fail(e)}
  },{once:true})
 }
 return {child,init,start,random,record,timeFrame,step,endStep(){stepping=false},checkpoint,
  finish(){if(run)run.finish??=run.ms},clear,showTime,refresh,poll,
  get watching(){return !!viewer},get recording(){return !!run}}
})();
function gameRandom(){return runReplay.random()}
