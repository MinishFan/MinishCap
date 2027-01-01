'use strict';

// Installation alone never downloads the game. Each deployment path owns one
// cache. A single record points at the last fully verified set of files.
const base=self.registration.scope;
const cacheName='minish-road:'+base;
const marker=new URL('offline.json',base).href;
const assetKey=file=>new URL(file.path+'?sha256='+file.sha256,base).href;
let current,transfer;

self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

function directory(pack){
 return {
  version:pack?.version??null,
  files:new Map(pack?.files.map(file=>[new URL(file.path,base).href,assetKey(file)]))
 }
}
function active(){
 return current??=caches.keys().then(async names=>{
  if(!names.includes(cacheName))return directory();
  const cache=await caches.open(cacheName);
  const saved=await cache.match(marker);
  return directory(saved&&await saved.json())
 }).catch(()=>{current=null;return directory()})
}

// Native audio players can request just the start of a track or seek mid-loop.
async function partial(response,range){
 const match=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!match||(!match[1]&&!match[2]))return response;
 const body=await response.blob(),size=body.size;
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(body.slice(start,end+1,body.type),{status:206,headers:{
  'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'
 }})
}
async function serve(request,url){
 const key=(await active()).files.get(url);
 if(key){
  const response=await caches.open(cacheName).then(cache=>cache.match(key)).catch(()=>null);
  if(response){
   const range=request.headers.get('Range');
   return range?partial(response,range):response
  }
 }
 return fetch(request)
}
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(base))return;
 const url=request.url.split('?')[0];
 if(url===marker||url===base+'sw.js')return;
 event.respondWith(serve(request,url===base?base+'index.html':url))
});

async function store(cache,file,signal,retry=true){
 // Use the same immutable URL as the page so the browser can reuse scripts
 // it just loaded. Integrity is still checked before every new cache write.
 const response=await fetch(assetKey(file),{signal,cache:retry?'default':'reload'});
 if(!response.ok)throw Error('Missing game file');
 const data=await response.arrayBuffer();
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
 const hash=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 if(data.byteLength!==file.bytes||hash!==file.sha256){
  // A stale HTTP response can outlive a deployment. Retry just that file.
  if(retry)return store(cache,file,signal,false);
  throw Error('Version mismatch')
 }
 // The body is already decoded. Do not retain wire compression or Vary headers.
 await cache.put(assetKey(file),new Response(data,{headers:{
  'Content-Type':response.headers.get('Content-Type')||'application/octet-stream',
  'Content-Length':String(data.byteLength),'Accept-Ranges':'bytes'
 }}))
}

async function prune(cache){
 const keep=new Set((await active()).files.values());
 for(const {url} of await cache.keys())if(url!==marker&&!keep.has(url))await cache.delete(url)
}

async function download(version,port,controller){
 const {signal}=controller;
 const response=await fetch(marker,{cache:'no-store',signal});
 if(!response.ok)throw Error('Download unavailable');
 const pack=await response.json();
 if(pack.version!==version||!pack.files.some(f=>f.path==='index.html')||
    !pack.files.every(f=>/^[\w.-]+(?:\/[\w.-]+)*$/.test(f.path)&&new URL(f.path,base).href.startsWith(base)&&
      /^[a-f0-9]{64}$/.test(f.sha256)&&Number.isSafeInteger(f.bytes)&&f.bytes>0))throw Error('Invalid file list');
 const cache=await caches.open(cacheName);
 const keys=new Set((await cache.keys()).map(request=>request.url));
 let done=0,failure;
 // Bound memory use on phones. Wait for in-flight writes before cleanup.
 const queue=pack.files.values();
 async function next(){
  try{
   for(const file of queue){
    if(signal.aborted)return;
    if(!keys.has(assetKey(file)))await store(cache,file,signal);
    done+=file.bytes;
    port.postMessage({type:'progress',done,bytes:pack.bytes})
   }
  }catch(error){failure??=error;controller.abort()}
 }
 try{
  await Promise.all([next(),next(),next(),next()]);
  if(failure)throw failure;
  if(signal.aborted||done!==pack.bytes)throw Error('Download interrupted');
  await cache.put(marker,new Response(JSON.stringify(pack)));
  current=Promise.resolve(directory(pack))
 }finally{
  // Never discard the previous release before its replacement is complete.
  await prune(cache).catch(()=>{})
 }
}

async function command({type,version},port){
 if(type==='cancel')transfer?.abort();
 if(type==='download'||type==='remove'){
  if(transfer)return port.postMessage({type:'error',message:'An offline download is already running.'});
  transfer=new AbortController();
  try{
   if(type==='remove'){
    await caches.delete(cacheName);
    current=null
   }else await download(version,port,transfer)
  }catch(error){
   const message=error.name==='QuotaExceededError'?'Free some device storage and try again.':
    'Could not verify the download. Check your connection and try again.';
   return port.postMessage({type:'error',message})
  }finally{transfer=null}
 }
 port.postMessage({type:'status',version:(await active()).version})
}
self.addEventListener('message',event=>{
 const port=event.ports[0];
 if(event.source?.url&&!event.source.url.startsWith(base))return;
 if(port&&event.data)event.waitUntil(command(event.data,port))
});
