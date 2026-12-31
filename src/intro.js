'use strict';
// The same film runs before the first gameplay tick or over the paused menu.
// Numeric chapter ID 0 is Link's home, so neither path calls loadChapter.
const chapterIntro=(()=>{
 const watch=$('introWatch'),screen=$('introDialog'),scene=$('introScene');
 const caption=$('introCaption'),pause=$('introPause'),skip=$('introSkip');
 // USA TEXT_PICORI 1–5. Timers are display frames, independent of game speed.
 // The sixth window is revealed later in the Elemental Sanctuary.
 const windows=[
  [256,193,32,'A long, long time ago...'],
  [43,453,32,'when the world was on the verge of\nbeing swallowed by shadow...'],
  [64,363,32,'The tiny Picori\nappeared from the\nsky, bringing the\nhero of men a sword\nand a golden light.'],
  [64,498,32,'With wisdom and\ncourage, the hero\ndrove out the\ndarkness.'],
  [64,368,256,'When peace had been restored, the\npeople enshrined that blade with care.']
 ];
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let elapsed,start,frame,paused,previous,autoplay;
 function draw(now){
  let t=(elapsed+(paused?0:now-start))*59.7275/1000;
  for(const [index,[fadeIn,hold,fadeOut,text]] of windows.entries()){
   const length=fadeIn+hold+fadeOut;
   if(t>=length){t-=length;continue}
   const panel=String(index+1);
   if(screen.dataset.panel!==panel){
    screen.dataset.panel=panel;
    caption.textContent=text
   }
   const still=paused||reduced?.matches;
   scene.style.opacity=still?1:Math.max(0,Math.min(1,t/fadeIn,(length-t)/fadeOut));
   caption.style.opacity=still?1:Math.max(0,Math.min(1,(t-fadeIn-30)/32));
   if(!paused)frame=requestAnimationFrame(draw);
   return
  }
  finish()
 }
 function toggle(){
  const now=performance.now();
  paused=!paused;
  pause.classList.toggle('paused',paused);
  pause.textContent=paused?'Resume':'Pause';
  if(paused){
   elapsed+=now-start;
   cancelAnimationFrame(frame);
   music?.pause()
  }else{
   start=now;play(autoplay)
  }
  draw(now)
 }
 function show(fromTitle){
  if(screen.open||(!fromTitle&&$('shade').hidden)||runReplay.watching)return;
  autoplay=fromTitle;
  // Retain the suspended room player, including the offset of a one-shot.
  if(!autoplay)unlock();
  previous={music,zone,resume:muted||!music?.paused};
  music?.pause();music=null;
  zone=soundtrack.records[15];play(autoplay);
  screen.showModal();
  pause.classList.remove('paused');
  pause.textContent='Pause';
  elapsed=0;paused=false;start=performance.now();
  draw(start)
 }
 function finish(){
  if(!screen.open)return;
  cancelAnimationFrame(frame);
  if(music?.dispose)music.dispose();else music?.pause();
  ({music,zone}=previous);
  setMusicLevel();
  if(previous.resume)play();
  previous=null;
  screen.close();
  if(autoplay){
   // Consume the skip input before Zelda's opening walk starts.
   gameControls.pause();last=null;speedRemainder=0
  }else watch.focus({preventScroll:true})
 }
 function key(e,command){
  e.preventDefault();
  if(e.repeat)return;
  unlock();
  if(command==='i'||command==='x'||command==='j')return finish();
  if(command==='tab')return (document.activeElement===pause?skip:pause).focus();
  if(command==='m'){mute();if(paused)music?.pause();return}
  if(command==='e'||command==='enter'||e.key===' '){
   if(document.activeElement===skip)finish();else toggle()
  }
 }
 function pad(intent){
  if(intent.includes('x')||intent.includes('i')||intent.includes('q'))finish();
  else if(intent.includes('e'))toggle()
 }
 watch.onclick=()=>show(false);pause.onclick=toggle;skip.onclick=finish;
 screen.oncancel=e=>{e.preventDefault();finish()};
 window.addEventListener('visibilitychange',()=>{
  if(screen.open&&document.hidden&&!paused)toggle()
 });
 return {key,pad,start:()=>show(true)}
})();
