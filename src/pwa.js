'use strict';

// Keep the install prompt until the player chooses Install Game. Replay runs
// the same document in a child frame and must never manage the live app.
(()=>{
 if(typeof navigator==='undefined'||!window.isSecureContext||window.top!==window||
    !/^https?:$/.test(location.protocol)||location.pathname.endsWith('/test.html'))return;
 const el=id=>document.getElementById(id);
 const version=document.querySelector('meta[name="game-version"]').content;
 const standalone=matchMedia('(display-mode: standalone)');
 const install=el('installGame'),dialog=el('pwaDialog'),note=el('pwaNote');
 const download=el('pwaDownload'),progress=el('pwaProgress'),update=el('pwaUpdate');
 let prompt,worker,offline,latest,checking=false,busy=false,cancelling=false;
 let error='',notice='',connected=false;
 const mb=bytes=>Math.ceil(bytes/1000000)+' MB';
 function installed(){
  install.hidden=standalone.matches||navigator.standalone===true
 }
 installed();
 standalone.addEventListener?.('change',installed);
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();prompt=event;installed()
 });
 window.addEventListener('appinstalled',()=>{prompt=null;install.hidden=true;note.hidden=true});

 function show(hint=''){
  note.hidden=!hint;note.textContent=hint;
  el('pwaTitle').textContent=hint?'Install Game':'Offline play & updates';
  dialog.showModal();
  check()
 }
 install.onclick=async()=>{
  if(prompt){
   const request=prompt;prompt=null;
   try{await request.prompt();return}catch{}
  }
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  show(ios?'In Safari, tap Share, then Add to Home Screen. Choose Open as Web App if shown, then tap Add.':
   'Open the browser menu and choose Install app or Add to Home Screen. In Safari on Mac, choose File → Add to Dock. If neither appears, try Chrome or Edge.')
 };

 function render(){
  const ready=offline&&offline!==version;
  const newer=connected&&latest.version!==(offline||version);
  const reload=ready||(!offline&&newer);
  const available=ready||newer;
  const canDownload=worker&&connected&&latest.version!==offline;
  el('settingsTab').toggleAttribute('data-update',!!available);
  const hint=busy?'Downloading · '+Math.floor(100*progress.position)+'%':
   available?'Update available':offline?'Ready offline':'';
  if(el('pwaHint').textContent!==hint)el('pwaHint').textContent=hint;
  el('pwaCheck').disabled=busy||checking||version==='dev';
  el('pwaRemove').hidden=busy||!offline;
  update.hidden=busy||!reload;
  update.textContent=ready?'Reload game':'Update & reload';
  download.hidden=!busy&&!canDownload;
  download.disabled=cancelling||checking;
  download.textContent=busy?'Cancel download':offline?'Download update':'Download for offline play';
  progress.hidden=!busy;
  const status=el('pwaStatus');
  if(busy){
   const label=cancelling?'Cancelling…':'Preparing offline play · '+mb(progress.value)+' of '+mb(progress.max)+
    '\nKeep the game open until the download finishes.';
   if(status.textContent!==label)status.textContent=label;
   return
  }
  const lines=[];
  if(error)lines.push(error);
  else if(notice)lines.push(notice);
  if(ready)lines.push('Update ready. Reload when you’re ready to resume from your last autosave.');
  else if(newer)lines.push(offline?'A new version is available. Your current download works until the update finishes.':
   'A new version is available. Reload to play it from your last autosave.');
  else if(offline)lines.push('Ready offline. You can play without a connection.');
  if(canDownload)lines.push(offline?'Only changed files will download.':
   'Download the whole game, including music, to play offline. Allow '+mb(latest.bytes)+' of storage.');
  if(!connected&&!error)lines.push(checking?'Checking for updates…':'Connect to check for updates.');
  status.textContent=lines.join('\n')
 }

 // A port ties progress and the final reply to the requesting tab. Never
 // reload a live adventure in response to a worker or a network event.
 function send(type){
  return new Promise((resolve,reject)=>{
   const {port1,port2}=new MessageChannel();
   let timer;
   function finish(message){
    clearTimeout(timer);port1.close();
    if(message.type==='status')resolve(message.version);
    else reject(Error(message.message))
   }
   function watch(){
    clearTimeout(timer);
    timer=setTimeout(()=>finish({message:'Offline storage did not respond. Try again.'}),type==='download'?120000:10000)
   }
   port1.onmessage=({data})=>{
    if(data.type!=='progress')return finish(data);
    watch();progress.max=data.bytes;progress.value=data.done;render()
   };
   worker.postMessage({type,version:latest?.version},[port2]);watch()
  })
 }
 async function syncDownload(){
  if(!worker||worker.state==='redundant'){
   await navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'});
   worker=(await navigator.serviceWorker.ready).active
  }
  offline=await send('status')
 }
 async function check(manual=false){
  if(busy||checking||version==='dev')return;
  checking=true;error=notice='';render();
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  const storage=syncDownload().catch(()=>{
   worker=null;
   error='Offline storage is unavailable. Check your browser permissions and try again.'
  });
  try{
   const response=await fetch('offline.json',{cache:'no-store',signal:controller.signal});
   const pack=await response.json();
   if(!response.ok||!/^[a-f0-9]{64}$/.test(pack.version)||!Number.isSafeInteger(pack.bytes))throw Error();
   latest={version:pack.version,bytes:pack.bytes};
   connected=true;
   if(manual&&pack.version===version)notice='The game is up to date.'
  }catch{connected=false}
  finally{clearTimeout(timeout)}
  await storage;
  checking=false;render()
 }
 download.onclick=async()=>{
  if(busy){
   cancelling=true;render();
   try{await send('cancel')}catch{}
   return
  }
  if(!worker||!connected||checking)return;
  busy=true;error=notice='';progress.max=latest.bytes;progress.value=0;render();
  // Best effort only. Private profiles and some mobile browsers refuse
  // persistence, but an explicitly requested download can still work.
  navigator.storage?.persist?.().catch(()=>{});
  try{
   offline=await send('download')
  }catch(reason){
   if(cancelling)notice='Download cancelled.';
   else error=reason.message
  }finally{busy=false;cancelling=false;render()}
 };
 el('pwaRemove').onclick=async()=>{
  if(busy||!worker||!confirm('Remove the offline download? You’ll need a connection to play again. Your saves and settings will stay on this device.'))return;
  try{
   offline=await send('remove');
   error='';notice='Download removed. Your saves are unchanged.'
  }catch(reason){error=reason.message}
  render()
 };
 update.onclick=()=>{
  if(!dialog.open||el('settingsPanel').hidden||busy||runReplay.watching)return;
  // The game can keep a checkpoint in memory when storage is full or
  // blocked. Never replace a safe checkpoint with a mid-scene snapshot.
  const saved=stored('minishArchive');
  if(JSON.stringify(lastCheckpoint)!==JSON.stringify(stored('minishChapter3'))||
     archive.furthest?.stage!==saved?.furthest?.stage||
     Object.keys(archive.starts).some(id=>!saved?.starts?.[id])){
   error='Your current save differs from browser storage. Use Export save in Settings before reloading.';
   render();return
  }
  if(confirm('Reload from your last autosave? Progress since then will be lost.'))location.reload()
 };
 el('pwaPanel').hidden=false;
 el('offlineGame').onclick=()=>show();
 el('pwaClose').onclick=()=>dialog.close();
 el('pwaCheck').onclick=()=>check(true);
 if(version==='dev'){
  error='Use a published build to download the game or check for updates.';
  render();return
 }
 window.addEventListener('online',()=>check());
 window.addEventListener('offline',()=>{connected=false;render()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 setInterval(()=>{if(!document.hidden)check()},30*60*1000);
 check()
})();
