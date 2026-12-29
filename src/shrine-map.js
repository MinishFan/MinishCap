'use strict';

// DrawDungeonFeatures in tmc-master/src/common.c stores one two-bit map
// pixel per 16px metatile. Draw those pixels separately from the playfield.
let flameCharts;
function caveOfFlamesCharts() {
 if (flameCharts) return flameCharts;
 return flameCharts=chartRecords(flameROM,flameROM.minimap)
}
function chartRecords(rom,maps){
 const records={};
 for (const [key,{floor,stride,data}] of Object.entries(maps)) {
  const packed=new Uint8Array(raw64(data));
  let {w,h,origin}=rom.rooms[key];
  if(key==='fortOuter3'||key==='fortOuter4'){
   const [x,y,a,b]=source.bounds.FortressOfWinds[key==='fortOuter3'?5:6];
   origin=[x,y];w=a;h=b
  }
  const mini=new Uint8Array(w*h/256);
  for (let y=0;y<h/16;y++) for (let x=0;x<w/16;x++) {
   mini[y*w/16+x]=(packed[y*stride+(x>>2)]>>(6-2*(x&3)))&3
  }
  const tileEntities=[];
  for (const e of rom.tileEntities[key]||[]) {
   // A small chest stores a tile in the 64-column buffer. A big chest
   // instead carries its own local pixel coordinates.
   const {type,paramA:flag,paramC:c,paramD:d}=e;
   if(type===2)tileEntities.push({type,flag,x:(c&63)*16+8,y:(c>>6)*16+8});
   else if(type===3)tileEntities.push({type,flag,x:c,y:d})
  }
  records[key]={w,h,origin,floor,mini,tileEntities}
 }
 return records
}
function renderShrineMap(host, state) {
 const cave=typeof flames!=='undefined'&&flames.here();
 const fort=typeof fortRoute!=='undefined'&&fortRoute.inDungeon();
 const drop=temple.here(),skyPalace=palace.here(),dark=darkCastle.here();
 const records=dark?chartRecords(darkROM,darkROM.charts):skyPalace?chartRecords(palaceROM,palaceROM.charts):drop?chartRecords(templeROM,templeROM.charts):fort?chartRecords(fortROM,fortCharts):cave?caveOfFlamesCharts():shrineRooms;
 const title=dark?'Dark Hyrule Castle':skyPalace?'Palace of Winds':drop?'Temple of Droplets':fort?'Fortress of Winds':cave?'Cave of Flames':'Deepwood Shrine';
 const here=dark?(records[room]?room:darkCastle.state().lastChart||'h136_0'):room==='h113_0'?'h112_0':fort?({fortTop:'fort22',mazaal0:'fort22',mazaal1:'fort22',fortress:'fort33',
  fortOuter1:'fort25',fortOuter2:'fort4',armos9:'fort2',armos10:'fort2'}[room]||room):room==='d32'?'d6':room;
 const floor = records[here].floor || 'B1';
 const floors = dark?['3F','2F','1F','B1','B2']:skyPalace?['5F','4F','3F','2F','1F']:drop?['B1','B2','B3']:fort?['3F','2F','1F']:cave?['1F','B1','B2','B3']:['1F', 'B1', 'B2'];
 const visited = key => key === here || !!state.visited[key];
 const icons = {
  player:'<circle r="7" fill="#16292a"/><circle r="5.5" fill="#ec4d42" stroke="#fff9cc" stroke-width="2"/>',
  entry:'<path d="M-6 7V-2a6 6 0 0 1 12 0v9Z" fill="#0d4844" stroke="#f8ffe1" stroke-width="2"/><path d="M0-4l-4 5h2v4h4V1h2Z" fill="#ecffd5"/>',
  chest:'<g stroke="#45261b" stroke-width="1.5" stroke-linejoin="round"><rect x="-8" y="-6" width="16" height="13" rx="2" fill="#fdbe43"/><path fill="#cf552b" d="M-5-5h10V6H-5Z"/><path fill="#fff098" d="M-8-2H8v3H2v3h-4V1h-6Z"/></g>',
  boss:'<path fill="#ffead0" stroke="#731e26" stroke-width="2" d="M-5 7V4a8 7 0 1 1 10 0v3Z"/><path fill="#731e26" d="M-6-3l5 2q-2 6-5-2m12 0L1-1q2 6 5-2M-3 5h2v3h-2zm4 0h2v3H1z"/>'
 };
 const icon = name => '<svg viewBox="-10 -10 20 20" aria-hidden="true">'+icons[name]+'</svg>';
 host.innerHTML = `
  <style>
   .shrineMap {display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:center;
    gap:1.55em;width:min(100%,52em);text-align:left}
   .shrineChart {isolation:isolate;position:relative;width:100%;height:clamp(208px,48dvh,342px);
    border:1px solid #cfae67ba;border-radius:14px;overflow:hidden;
    box-shadow:inset 0 0 0 4px #0f2929,inset 0 0 0 5px #c7b87862,0 6px 12px #071d1c55;
    background:radial-gradient(ellipse at 50% 40%,#265d5155,transparent 72%),
     linear-gradient(#91b9980a 1px,transparent 1px) center/20px 20px,
     linear-gradient(90deg,#91b9980a 1px,transparent 1px) center/20px 20px,#0b2527}
   .shrineChart>svg {width:100%;height:100%;display:block}
   .shrineChart .shrinePin {filter:drop-shadow(0 1px 1px #082021a8)}
   .shrineFloors {display:flex;gap:.45em;margin:.32em 0 .85em}
   #book .shrineFloors button {position:relative;flex:1;padding:.42em 0;border-radius:.42em;background:#d3ad672b}
   #book .shrineFloors [aria-pressed=true] {background:linear-gradient(#ffebae,#efc475);color:#233930;border-color:#ffeab3}
   .shrineFloors [aria-current]:after {content:"";position:absolute;bottom:-4px;left:calc(50% - 4px);
    width:6px;height:6px;background:#ec4d42;border:1px solid #fff9cc;border-radius:50%}
   .shrineGear {display:grid;grid-template-columns:repeat(4,1fr);gap:.45em;margin-bottom:1em}
   .shrineGear>div {position:relative;display:grid;justify-items:center;gap:.28em}
   .shrineGear>div:before {content:"";height:min(7.7dvh,3.55em);aspect-ratio:1;border-radius:50%;
    background:radial-gradient(#d8ae6f,#845638);border:.12em solid #d5b879;box-shadow:0 .14em .22em #211003bb}
   .shrineGear canvas {width:min(7.7dvh,3.55em);height:auto;inset:.09em auto auto 50%;transform:translateX(-50%)}
   .shrineGear [data-owned=false]:before {background:#27140448;border-color:var(--line)}
   .shrineGear [data-owned=false] canvas {opacity:.42;filter:grayscale(1)}
   .shrineGear span {white-space:nowrap;font:700 .93em var(--soft-font);color:var(--gold)}
   .shrineGear .invStock {right:5%;bottom:1.3em}
   .shrineKey {display:grid;grid-template-columns:1fr 1fr;gap:.34em;color:var(--dim);font:.96em/1.15 var(--soft-font)}
   .shrineKey span {display:flex;align-items:center;gap:8px;white-space:nowrap}
   .shrineKey svg {height:19px;width:19px}
   .shrineKey i {margin:3px;width:13px;height:13px;border:1px solid #f4e3a873;border-radius:3px}
   .shrineMap .shrineSide {min-width:0}
   .shrineMap .shrineNote {margin-top:.7em;color:var(--gold);font:italic 1.05em var(--soft-font)}
   @media (max-width:570px) {
    #invMap:has(.shrineMap) #invBack {white-space:nowrap;padding-inline:12px}
    #invMap:has(.shrineMap) h2 {font-size:clamp(17px,5.4vw,21px)}
    .shrineMap {grid-template-columns:1fr;gap:14px;max-width:390px}
    .shrineChart {height:auto;aspect-ratio:1.13}
    .shrineMap .shrineSide {display:contents}
    .shrineMap .shrineSide small {display:none}
    .shrineMap .shrineFloors {grid-row:1;margin:0}
    .shrineMap .shrineKey {grid-template-columns:1fr 1fr}
    .shrineMap .shrineNote {margin:0;text-align:center}
   }
   @media (max-height:490px) and (min-width:571px) {
    .shrineMap .shrineKey {gap:.22em}
    .shrineMap .shrineSide small {display:none}
    .shrineMap .shrineNote,.shrineFloors {margin:.3em 0}
    .shrineGear {margin:.55em 0}
    .shrineChart {height:46dvh}
   }
  </style>
  <div class="shrineMap">
   <div class="shrineChart"></div>
   <div class="shrineSide">
    <small>Floor</small>
    <div class="shrineFloors" role="group" aria-label="Dungeon floor"></div>
    <div class="shrineGear" role="group" aria-label="Dungeon items"></div>
    <div class="shrineKey">
     <span>${icon('player')}Link</span>
     <span>${icon('entry')}Entrance</span>
     <span><i style="background:#ffd47d"></i>Current room</span>
     <span><i style="background:#75c9ae"></i>Visited</span>
     ${state.map ? '<span><i style="background:#487477"></i>Unexplored</span>' : ''}
     ${state.compass ? '<span>'+icon('chest')+'Treasure</span>' : ''}
     ${state.compass && !state.boss ? '<span>'+icon('boss')+'Boss</span>' : ''}
    </div>
    <div class="shrineNote" role="status"></div>
   </div>
  </div>`;
 const chart = host.querySelector('.shrineChart');
 const controls = host.querySelector('.shrineFloors');
 const note = host.querySelector('.shrineNote');
 function draw(selected) {
  for (const b of controls.children) b.setAttribute('aria-pressed', b.textContent === selected);
  const paths = {}, pins = [];
  let xmin=128, xmax=0, ymin=128, ymax=0, seen=0, total=0;
  for (const [key,r] of Object.entries(records)) {
   if (r.floor !== selected) continue;
   const x = r.origin[0], y = r.origin[1] & 127, w = r.w/16, h = r.h/16;
   const known = visited(key);
   total++;
   if (known) seen++;
   if (known || state.map) {
    xmin=Math.min(xmin,x); xmax=Math.max(xmax,x+w);
    ymin=Math.min(ymin,y); ymax=Math.max(ymax,y+h);
    const fill = key === here ? '#ffd47d' : known ? '#75c9ae' : '#487477';
    const colors = [null, '#061c23', fill, '#df8652'];
    // Merge horizontal spans without smoothing out wall or door pixels.
    for (let row=0; row<h; row++) {
     for (let col=0; col<w;) {
      const start = col, code = r.mini[row*w+col++];
      while (col<w && r.mini[row*w+col] === code) col++;
      const color = colors[code];
      if (color) paths[color]=(paths[color]||'')+'M'+(x+start)+' '+(y+row)+'h'+(col-start)+'v1h-'+(col-start)+'Z';
     }
    }
   }
   function pin(name,px,py) {
    const a=x+Math.floor(px)+.5, b=y+Math.floor(py)+.5;
    xmin=Math.min(xmin,a); xmax=Math.max(xmax,a);
    ymin=Math.min(ymin,b); ymax=Math.max(ymax,b);
    pins.push({name,x:a,y:b})
   }
   if (key==='h136_0') pin('entry',25.5,33.5);
   if (key==='h112_49') pin('entry',38.5,5.5);
   if (key==='h96_3') pin('entry',16.5,12.5);
   if (key==='fort33') pin('entry',7.5,11);
   if (key==='shrine') pin('entry',168/16,216/16);
   if (key==='flames') pin('entry',136/16,168/16);
   if (state.compass) {
    for (const c of r.tileEntities) {
     if ((c.type===2 || c.type===3) && !(cave?state.chests:state.flags)[c.flag]) pin('chest',c.x/16,c.y/16)
    }
    if ((key==='dBoss'||key==='gleerok'||key==='fort22'||key==='h96_14'||key==='h112_0'||key==='h136_6') && !state.boss) pin('boss',w/2,h/2)
   }
   if (key===here) pin('player',room!==here?w/2:hero.position.x,room!==here?h/2:hero.position.z)
  }
  const width=Math.max(54,xmax-xmin+12), height=Math.max(48,ymax-ymin+12);
  const view=[(xmin+xmax-width)/2,(ymin+ymax-height)/2,width,height].join(' ');
  let svg='<svg role="img" aria-label="'+title+', '+selected+'" viewBox="'+view+'">';
  svg+='<g shape-rendering="crispEdges">';
  for (const [fill,d] of Object.entries(paths)) svg+='<path fill="'+fill+'" d="'+d+'"/>';
  svg+='</g>';
  const scale=.94*Math.max(width/(chart.clientWidth||350),height/(chart.clientHeight||350));
  for (const p of pins) {
   svg+='<g class="shrinePin" transform="translate('+p.x+' '+p.y+') scale('+scale+')">'+icons[p.name]+'</g>';
  }
  if (!pins.length && !seen && !state.map) {
   svg+='<text x="64" y="64" text-anchor="middle" fill="#c7dccb" font-size="3">Unexplored floor</text>'
  }
  chart.innerHTML=svg+'</svg>';
  note.textContent=state.map ? seen+' of '+total+' rooms visited' : 'Visited rooms only'
 }
 for (const name of floors) {
  const button=document.createElement('button');
  button.textContent=name;button.type='button';
  if (name===floor) button.setAttribute('aria-current','location');
  button.onfocus=button.onclick=()=>draw(name);
  controls.append(button)
 }
 draw(floor)
}
