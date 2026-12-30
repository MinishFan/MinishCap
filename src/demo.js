'use strict';
// This small script runs before the deferred game scripts. The artwork is
// already rendered, so playback does not depend on the gameplay scene.
const demoScreen=(()=>{
 const el=id=>document.getElementById(id),panel=el('loading');
 const playback=location.hash==='#run-replay'&&window.parent!==window;
 if(playback)panel.hidden=true;
 // The review pages start with this panel hidden and never use player storage.
 const opening=!panel.hidden,clearKey='minishCompleted';
 function rememberClear(){
  if(opening)try{localStorage.setItem(clearKey,'1')}catch{}
 }
 function completed(){
  if(!opening)return false;
  try{if(localStorage.getItem(clearKey)==='1')return true}catch{return false}
  // Existing saves and imports may be replaying a much earlier chapter.
  // Reaching the credits by itself is not a completed adventure.
  function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{}}
  function done(s){
   const dark=s?.dungeon?.dark;
   return dark?.gameClear===true||dark?.creditsSeen===true||s?.stage===187&&dark?.ended===true
  }
  if(!done(read('minishChapter3'))){
   const archive=read('minishArchive');
   if(!done(archive?.furthest)&&!done(archive?.starts?.[187]))return false
  }
  rememberClear();return true
 }
 const triforce=`<svg class="demo-triforce" role="img" aria-label="Triforce · Game completed" viewBox="0 0 76 68">
  <defs>
   <linearGradient id="demoSun" x1="0" x2=".35" y1="0" y2="1">
    <stop stop-color="#fffad1"/><stop offset=".48" stop-color="#ffe677"/><stop offset="1" stop-color="#f8a627"/>
   </linearGradient>
   <g id="demoTriangle">
    <path d="M18 1 36 32H0Z" fill="url(#demoSun)" stroke="#ffed97" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M18 1 0 32 6 29 18 8Z" fill="#ffffcd"/>
    <path d="M18 1 36 32 30 29 18 8Z" fill="#e99720"/>
    <path d="M0 32H36L30 29H6Z" fill="#b56119"/>
   </g>
  </defs>
  <use href="#demoTriangle" x="20" y="1"/>
  <use href="#demoTriangle" x="1" y="34"/>
  <use href="#demoTriangle" x="39" y="34"/>
 </svg>`;
 const corner=`<svg viewBox="0 0 124 120" aria-hidden="true">
  <path d="M1 111V34Q1 1 36 1H119M1 65Q9 15 65 1M9 33Q26 10 54 9" fill="none" stroke="currentColor"/>
  <path d="M7 8Q28 10 25 24Q10 26 7 8M33 8Q55 0 66 8Q42 18 33 8M8 33Q0 55 8 66Q18 42 8 33M30 30l4 14 14 4-14 3-4 14-4-14-14-3 14-4Z"/>
 </svg>`;
 // A hand-lettered title, independent of installed fonts.
 const lettering=`M20 17L125 7 55 118Q101 119 133 97L118 138 2 153 74 35Q41 35 9 58Z
 M124 29H217L224 57Q208 43 171 45V72H195L204 61V99L195 88H171V116Q205 117 225 99L218 132H123L135 120V42Z
 M220 29H286L270 42V115Q303 119 323 97L316 132H220L234 120V42Z
 M312 29H368C451 29 449 132 368 132H312L326 120V42Z M362 44V117C405 116 404 45 362 44Z
 M402 132L416 119 471 12 532 125 552 147 471 137 487 124 477 103H446L438 121 451 132Z M451 88H471L461 64Z`;
 const gleams=Array.from({length:36},(_,i)=>
  '<i style="left:'+(i*29%97+2)+'%;top:'+(i*47%93+5)+'%;animation-delay:-'+(i*31%97)/10+'s"></i>').join('');
 panel.innerHTML=`
 <div class="demo-glade" aria-hidden="true"></div>
 <div class="demo-rays" aria-hidden="true"></div>
 <div class="demo-frame" aria-hidden="true">${corner.repeat(4)}</div>
 <div class="demo-dust" aria-hidden="true">${gleams}</div>
 ${completed()?triforce:''}
 <div class="demo-emblem">
  <svg class="demo-seal" viewBox="0 0 640 480" aria-hidden="true">
   <defs>
    <path id="petal" d="M320 58Q295 116 320 158Q345 116 320 58ZM320 74V151M317 53l3-10 3 10-3 6Z"/>
    <radialGradient id="demoAura"><stop stop-color="#ffe990" stop-opacity=".46"/><stop offset="1" stop-color="#86ffbb" stop-opacity="0"/></radialGradient>
   </defs>
   <circle cx="320" cy="228" r="220" fill="url(#demoAura)" stroke="none"/>
   <circle cx="320" cy="228" r="168" stroke-width="1.5"/>
   <circle cx="320" cy="228" r="178" stroke-dasharray="1 9" stroke-width="3"/>
   <circle cx="320" cy="228" r="192"/>
   ${Array.from({length:16},(_,i)=>'<use href="#petal" transform="rotate('+i*22.5+' 320 228)"/>').join('')}
  </svg>
  <div class="demo-weapon" aria-hidden="true"><div class="demo-sword"></div><i></i></div>
  <div class="demo-stone" aria-hidden="true"><div class="demo-earth"></div></div>
  <div class="demo-stone right" aria-hidden="true"><div class="demo-fire"></div></div>
  <div class="demo-brand" role="heading" aria-level="1" aria-label="Zelda Minish Cap Demo">
   <svg viewBox="0 0 560 270" aria-hidden="true">
    <defs>
     <linearGradient id="demoRuby" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="#fff3ac"/><stop offset=".09" stop-color="#ff9957"/><stop offset=".44" stop-color="#ed3e29"/>
      <stop offset=".53" stop-color="#ba2021"/><stop offset=".90" stop-color="#841622"/><stop offset="1" stop-color="#ec6538"/>
     </linearGradient>
     <linearGradient id="demoGold" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="#fffdda"/><stop offset=".48" stop-color="#ffe497"/><stop offset=".74" stop-color="#db9a40"/><stop offset="1" stop-color="#ffedac"/>
     </linearGradient>
     <path id="demoLetters" d="${lettering}" fill-rule="evenodd"/>
    </defs>
    <g stroke-linejoin="round" transform="translate(4 0)">
     <use href="#demoLetters" stroke="#291729" stroke-width="13" transform="translate(0 5)"/>
     <use href="#demoLetters" stroke="#9d5425" stroke-width="10" transform="translate(0 3)"/>
     <use href="#demoLetters" stroke="url(#demoGold)" stroke-width="7"/>
     <use href="#demoLetters" stroke="#6b1a1b" stroke-width="1.5" fill="url(#demoRuby)"/>
    </g>
    <g fill="#ffe392">
     <path d="M5 178l67-2-9 5ZM555 178l-67-2 9 5ZM72 178l8-5 8 5-8 5ZM488 178l-8-5-8 5 8 5Z"/>
     <text x="284" y="194" font-size="46" font-weight="bold" letter-spacing="5" text-anchor="middle" stroke="#172524" stroke-width="8" paint-order="stroke" fill="url(#demoGold)">MINISH CAP</text>
    </g>
    <path d="M168 225l43-3v37l-43 4 14-20Zm224 0-43-3v37l43 4-14-20Z" fill="#184e40" stroke="#d6b56c" stroke-width="2"/>
    <path d="M199 218Q280 207 361 218V255Q280 245 199 255Z" fill="#0c382f" stroke="#ffdc8a" stroke-width="2"/>
    <text x="283" y="239" font-family="Georgia,serif" text-anchor="middle" font-weight="bold" letter-spacing="6" fill="#ffefb5" font-size="23">DEMO</text>
   </svg>
  </div>
  <div class="demo-hat" aria-hidden="true"><div class="demo-ezlo"></div></div>
  <div class="demo-finale"><h2 id="endTitle">THE END</h2><p>Thank you for playing this demo!</p></div>
 </div>
 <div class="demo-action">
  <div class="demo-meter">
   <progress id="demoBar" aria-label="Loading game" max="100" value="0"></progress>
   <span id="demoMessage">Loading</span>
  </div>
  <button id="demoContinue" type="button">Continue exploring</button>
 </div>
 <div class="demo-credit">Powered by Codex and GPT-6.3 Astra</div>`;
 const button=el('demoContinue'),bar=el('demoBar'),message=el('demoMessage');
 let ending=false,ready=false,failed=false,skipped=false,autoClose,onContinue;
 function close(){
  if(panel.hidden||failed)return;
  if(!ending&&!ready){skipped=true;return}
  if(!ending&&panel.dataset.state==='leaving')return;
  clearTimeout(autoClose);
  const hide=()=>{
   panel.hidden=true;ending=false;el('playfield').inert=false;
   gameControls.pause();keys={};holding=false
  };
  if(ending){
   runReplay.record('continue');
   onContinue?.();onContinue=null;
   return hide()
  }
  panel.dataset.state='leaving';
  setTimeout(hide,240)
 }
 function finish(resume){
  // The credits and save choice have finished. Pause until the player continues.
  onContinue=resume;
  rememberClear();
  gameControls.pause();roadItems.cancel();keys={};holding=false;dest=null;
  el('playfield').inert=true;
  ending=true;panel.dataset.state='end';
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','endTitle');
  panel.hidden=false;if(!playback)button.focus?.({preventScroll:true})
 }
 button.onclick=close;
 panel.onpointerdown=()=>{if(!ending)close()};
 if(!panel.hidden){
  const since=performance.now(),reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let count=0;
  function fail(event){
   if(failed)return;
   failed=true;bar.hidden=true;panel.dataset.state='error';
   message.textContent=/WebGL/i.test(event.message||'')?'Enable WebGL 2 and reload to play.':
    'The game could not load. Check your connection or extracted files and reload.'
  }
  function onError(event){
   if(event.target instanceof HTMLScriptElement||event instanceof ErrorEvent)fail(event)
  }
  function advance(event){
   if(failed||!(event.target instanceof HTMLScriptElement)||!event.target.defer)return;
   bar.value=Math.floor(95*++count/document.querySelectorAll('script[defer]').length);
   message.textContent='Loading · '+bar.value+'%'
  }
  window.addEventListener('error',onError,true);
  document.addEventListener('load',advance,true);
  document.addEventListener('DOMContentLoaded',async()=>{
   document.removeEventListener('load',advance,true);
   window.removeEventListener('error',onError,true);
   if(failed)return;
   try{
    await original.ezlo.ready;
    await Promise.all(pending);
    bar.value=100;message.textContent='Ready';ready=true;
    const remaining=reduced||skipped?0:Math.max(0,3200-(performance.now()-since));
    autoClose=setTimeout(close,remaining)
   }catch(error){fail(error)}
  },{once:true})
 }
 return {finish,get active(){return !panel.hidden},get ending(){return ending},
  key(k){if(['e','enter',' '].includes(k))close()}}
})();
