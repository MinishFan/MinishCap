'use strict';
// The same film runs before the first gameplay tick or over the paused menu.
// Numeric chapter ID 0 is Link's home, so neither path calls loadChapter.
const chapterIntro=(()=>{
 const watch=$('introWatch'),screen=$('introDialog'),scene=$('introScene');
 const caption=$('introCaption'),pause=$('introPause'),skip=$('introSkip'),enable=$('introSound');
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
 function playStory(){
  enable.hidden=true;
  play(autoplay,()=>{
   if(screen.open&&!paused&&!muted&&musicVolume>0)enable.hidden=false
  })
 }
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
   enable.hidden=true;
   music?.pause()
  }else{
   start=now;playStory()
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
  zone=soundtrack.records[15];
  screen.showModal();
  pause.classList.remove('paused');
  pause.textContent='Pause';
  elapsed=0;paused=false;start=performance.now();
  playStory();
  draw(start)
 }
 function finish(){
  if(!screen.open)return;
  cancelAnimationFrame(frame);
  enable.hidden=true;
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
  if(!enable.hidden&&command!=='m'){
   playStory();
   if(command==='enter')return
  }
  if(command==='tab')return (document.activeElement===pause?skip:pause).focus();
  if(command==='m'){enable.hidden=true;mute();if(paused)music?.pause();return}
  if(command==='e'||command==='enter'||e.key===' '){
   if(document.activeElement===skip)finish();else toggle()
  }
 }
 function pad(intent){
  if(intent.includes('x')||intent.includes('i')||intent.includes('q'))finish();
  else if(intent.includes('e'))toggle()
 }
 // On touchscreens pointerdown can precede user activation. Retry on the
 // completed tap, including on the artwork, without toggling or skipping.
 screen.onclick=e=>{
  if(!screen.open||e.target.closest('#introPause,#introSkip'))return;
  unlock();
  if(!paused)playStory()
 };
 watch.onclick=()=>show(false);
 pause.onclick=()=>{unlock();toggle()};
 skip.onclick=()=>{unlock();finish()};
 screen.oncancel=e=>{e.preventDefault();finish()};
 window.addEventListener('visibilitychange',()=>{
  if(screen.open&&document.hidden&&!paused)toggle()
 });
 return {key,pad,start:()=>show(true)}
})();
