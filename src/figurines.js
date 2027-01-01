// Carlov's display case and the single-figurine preview after a draw.
const figurineGallery=(()=>{
 const title=id=>source.groups[8][id].replaceAll('{Player}','Link').replaceAll('{Symbol:0D}','&');
 const number=id=>String(id).padStart(3,'0');
 const portrait=id=>'data:image/png;base64,'+townGamesData.portraits[id];
 const models=new Map();
 let graphics;
 function studio(){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setSize(640,640,false);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,30);
  const key=new T.DirectionalLight(0xffefd2,2.25),rim=new T.DirectionalLight(0xffdf96,2);
  key.position.set(-4,7,5);rim.position.set(3,4,-4);
  camera.position.set(0,1.8,10);camera.lookAt(0,0,0);
  scene.add(key,rim,new T.HemisphereLight(0xfffaff,0xffd5ab,1.55));
  const pivot=new T.Group();
  scene.add(pivot);
  return {renderer,scene,camera,pivot}
 }
 // Compute the standing pose once. Hidden costume pieces and weapon sockets
 // must not change the scale, and turning the model must not move its feet.
 async function prepare(id){
  const actor=figurineModels.create(id);
  await actor.ready;await Promise.all(pending);
  actor.updateMatrixWorld(true);
  const bounds=new T.Box3(),part=new T.Box3();
  actor.traverseVisible(o=>{
   if(!o.isMesh)return;
   const shape=o.isSkinnedMesh?o:o.geometry;
   if(!shape.boundingBox)shape.computeBoundingBox();
   bounds.union(part.copy(shape.boundingBox).applyMatrix4(o.matrixWorld))
  });
  const size=bounds.getSize(new V()),center=bounds.getCenter(new V());
  // A tabletop can span its whole diagonal when turned towards a corner.
  const scale=Math.min(1.48/size.y,1.87/Math.hypot(size.x,size.z));
  const figure=new T.Group();
  // A group on its own pedestals turns about its centre. Single figures
  // stand on the gallery's fixed display base.
  figure.userData.ownBase=actor.userData.ownBase;
  if(!figure.userData.ownBase)center.y=bounds.min.y;
  actor.position.sub(center);
  figure.add(actor);figure.scale.setScalar(scale);
  return figure
 }
 function page(ids,won,total=ids.length){
  const draw=won!==undefined;
  const entry={id:'9:'+ids[0],speaker:title(ids[0]),html:layout,mount};
  function mount(){
   if(!document.querySelector)return;
   const root=$('figGallery'),grid=$('figGrid'),strip=$('figStrip'),stage=$('figStage');
   const model=$('figModel'),image=$('figImage'),toggle=$('figToggle'),confirm=$('figConfirm');
   let index=0,gridIndex=0,art=false,angle,drag,revision=0;
   const browsing=()=>!grid.hidden;
   const close=()=>{revision++;model.replaceChildren();ack=true};
   const turn=rotation=>{
    angle=rotation;
    const {pivot,renderer,scene,camera}=graphics;
    pivot.rotation.y=angle;renderer.render(scene,camera)
   };
   function button(id,i,numbered){
    const b=document.createElement('button'),img=new Image();
    b.type='button';b.dataset.index=i;b.title=number(id)+' · '+title(id);
    b.setAttribute('aria-label',b.title);b.tabIndex=-1;
    img.alt='';img.src=portrait(id);img.draggable=false;
    b.append(img);
    if(numbered)b.append(number(id));
    if(i===index)b.setAttribute('aria-current','true');
    return b
   }
   function shelf(){
    const count=Math.min(ids.length,9),half=Math.floor(count/2);
    // Keep the five nearest buttons when the screen is narrow.
    const center=ids.length<=count?Math.max(2,Math.min(index,count-3)):half;
    strip.replaceChildren();
    for(let n=0;n<count;n++){
     const i=ids.length<=count?n:(index+n-half+ids.length)%ids.length;
     const b=button(ids[i],i,false);
     if(Math.abs(n-center)>2)b.classList.add('figOuter');
     strip.append(b)
    }
   }
   async function preview(){
    const id=ids[index],serial=++revision;
    drag=null;
    const available=figurineModels.has(id),show=available&&!art;
    toggle.hidden=!available;
    $('fig3d').setAttribute('aria-pressed',String(show));
    $('fig2d').setAttribute('aria-pressed',String(!show));
    image.hidden=false;model.hidden=true;
    stage.classList.remove('rotatable','ownBase');
    if(!show)return;
    try{
     graphics??=studio();
     if(!models.has(id))models.set(id,prepare(id));
     const figure=await models.get(id);
     if(serial!==revision||dialog!==entry||browsing())return;
     const {pivot,renderer}=graphics;
     pivot.clear();pivot.add(figure);
     model.replaceChildren(renderer.domElement);
     const ownBase=figure.userData.ownBase;
     pivot.position.y=ownBase?-.02:-.68;
     pivot.rotation.x=ownBase?.16:0;
     if(ownBase)stage.classList.add('ownBase');
     turn(ownBase?0:-.36);
     image.hidden=true;model.hidden=false;
     stage.classList.add('rotatable')
    }catch(error){
     // A device without a spare WebGL context can still show the original.
     if(serial===revision)toggle.hidden=true;
     console.warn('Figurine preview unavailable',id,error)
    }
   }
   function show(i){
    index=(i+ids.length)%ids.length;
    const id=ids[index],name=title(id);
    entry.id='9:'+id;entry.speaker=name;
    $('figNumber').textContent='No. '+number(id);
    $('figTitle').textContent=name;
    const story=$('figStory');
    story.innerHTML=Array.from(textPages(name,9,id),a=>a.html.replaceAll('<br>',' ')).join(' ');
    story.parentNode.scrollTop=0;
    image.src=portrait(id);image.alt=name;
    model.setAttribute('aria-label',name+' · Drag to rotate');
    if(!draw)shelf();
    preview()
   }
   function highlight(i){
    const cells=grid.children;
    cells[gridIndex]?.removeAttribute('aria-current');
    gridIndex=Math.max(0,Math.min(ids.length-1,i));
    const cell=cells[gridIndex];
    cell.setAttribute('aria-current','true');
    cell.scrollIntoView({block:'nearest'});
    $('figSelection').textContent=cell.title
   }
   function catalog(open,i=index){
    grid.hidden=!open;$('figDetail').hidden=open;
    $('figDeck').hidden=!open&&!draw&&ids.length===1;
    $('figShelf').hidden=open||draw||ids.length<2;
    $('figSelection').hidden=!open;confirm.hidden=!open&&!draw;
    $('figBrowse').setAttribute('aria-expanded',String(open));
    $('figBrowseText').textContent=open?'Back':'Collection';
    if(open){
     if(!grid.childElementCount)grid.replaceChildren(...ids.map((id,j)=>button(id,j,true)));
     highlight(index)
    }else show(i)
   }
   const back=()=>browsing()?catalog(false):close();
   const accept=()=>browsing()?catalog(false,gridIndex):close();
   const chooseArt=value=>{art=value;preview()};
   const move=delta=>show(index+delta);
   entry.confirm=accept;entry.cancel=back;
   entry.select=(negative,key,modified)=>{
    const vertical=['arrowup','arrowdown','w','s'].includes(key),delta=negative?-1:1;
    if(browsing()){
     const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
     highlight(gridIndex+delta*(vertical?cols:1))
    }else if(!vertical){
     if(modified||draw||ids.length===1){
      if(!model.hidden)turn(angle+delta*.5)
     }else move(delta)
    }else if(negative&&!draw)catalog(true);
    else if(!toggle.hidden)chooseArt(!art)
   };
   root.onclick=e=>e.stopPropagation();
   root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b)replayInput.figure(b.id||Number(b.dataset.index))
   },true);
   root.onkeydown=e=>{
    if(e.key==='Tab'){
     const items=[...root.querySelectorAll('button:not([tabindex="-1"]),#figDescription')].filter(b=>b.offsetWidth&&(b!==$('figDescription')||b.scrollHeight>b.clientHeight));
     const current=items.indexOf(document.activeElement);
     e.preventDefault();e.stopPropagation();
     const from=current<0&&e.shiftKey?0:current;
     items[(from+(e.shiftKey?-1:1)+items.length)%items.length].focus({preventScroll:true})
    }else if((e.key==='Enter'||e.key===' ')&&e.target.tagName==='BUTTON'){
     e.stopPropagation()
    }
   };
   $('figCount').textContent=total+' / 136';
   $('figClose').onclick=back;
   $('figBrowse').hidden=draw;
   $('figBrowse').onclick=()=>catalog(!browsing());
   $('figStatus').textContent=draw?(won?'New figurine':'Already owned'):'';
   $('figNext').onclick=()=>move(1);$('figPrev').onclick=()=>move(-1);
   $('fig3d').onclick=()=>chooseArt(false);$('fig2d').onclick=()=>chooseArt(true);
   $('figLeft').onclick=()=>turn(angle-.5);$('figRight').onclick=()=>turn(angle+.5);
   $('figConfirmText').textContent=draw?'Continue':'View';
   confirm.querySelector('kbd').textContent=gameControls.interactName();
   confirm.onclick=accept;
   for(const row of [grid,strip])row.onclick=e=>{
    const b=e.target.closest('button');
    if(b)catalog(false,Number(b.dataset.index))
   };
   model.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    model.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,angle}
   };
   model.onpointermove=e=>{
    if(drag?.id===e.pointerId)turn(drag.angle+(e.clientX-drag.x)*Math.PI*2/model.clientWidth)
   };
   model.onlostpointercapture=()=>{drag=null};
   catalog(false);
   root.focus({preventScroll:true})
  }
  return entry
 }

 const layout=`
 <div id="figGallery" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="figHeading">
  <div id="figCase">
   <div id="figBar">
    <button id="figBrowse" aria-controls="figGrid" aria-label="Toggle collection" title="Collection (↑)">
     <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M1 1h6v6H1zm8 0h6v6H9zM1 9h6v6H1zm8 0h6v6H9z"/></svg>
     <span id="figBrowseText"></span>
    </button>
    <div id="figHeading">Carlov’s Figurines</div>
    <div id="figTools"><span id="figCount"></span><button id="figClose" aria-label="Close" title="Close (Esc)">×</button></div>
   </div>
   <div id="figDetail">
    <div id="figDisplay">
     <div id="figStage">
      <div class="figHalo" aria-hidden="true"></div>
      <div class="figPlinth" aria-hidden="true"></div>
      <div id="figModel" role="img"></div><img id="figImage" draggable="false">
      <button id="figLeft" aria-label="Rotate left">↶</button>
      <button id="figRight" aria-label="Rotate right">↷</button>
     </div>
    </div>
    <div id="figCopy">
     <div id="figDescription" aria-live="polite" tabindex="0">
      <div id="figLabel"><span id="figNumber"></span><span id="figStatus"></span></div>
      <div id="figTitle"></div>
      <div id="figStory"></div>
     </div>
     <div id="figToggle" role="group" aria-label="Display mode" title="Switch view (↓)">
      <button id="fig3d">3D model</button><button id="fig2d">Original</button>
     </div>
    </div>
   </div>
   <div id="figGrid" aria-label="Owned figurines" hidden></div>
   <div id="figDeck">
    <div id="figShelf">
     <button id="figPrev" aria-label="Previous figurine">‹</button>
     <div id="figStrip"></div>
     <button id="figNext" aria-label="Next figurine">›</button>
    </div>
    <div id="figSelection" aria-live="polite"></div>
    <button id="figConfirm"><span id="figConfirmText"></span> <kbd></kbd></button>
   </div>
  </div>
 </div>`;
 return {page}
})();
