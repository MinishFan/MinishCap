'use strict';
// Play on the sampled Marin skeleton. The script owns the actor transform,
// facing, interaction radius and every step of the outdoor housewarming.
const oracleMotion=(()=>{
 const routines={
  OracleDin:{pose:oracleDance},
  OracleNayru:{pose:oracleHarp,make:oracleProps.harp},
  OracleFarore:{pose:oracleReader,make:oracleProps.book}
 };
 // Choices, bottle awards and the two Kinstone halves have no speaking
 // actor. Remember the participant even if a cutaway rebuilds the room.
 const participant=new WeakMap();
 function prepare(o,key,waiting){
  const {pose,make}=routines[key],prop=make?make():null;
  if(prop)o.add(prop);
  return {pose,prop,time:0,amount:waiting?1:0}
 }
 return (o,a,s,dt,speed,speaker)=>{
  if(!o.userData.rom)return false;
  if(sequence&&speaker===o)participant.set(sequence,a.key);
  const waiting=a.name==='wait'&&!a.cue&&!a.fade&&speed<=.05&&speaker!==o&&
   participant.get(sequence)!==a.key;
  const state=s.oracle??=prepare(o,a.key,waiting);
  const {prop}=state;
  if(!waiting){
   // Start on a planted step or a flat page after an interruption.
   // Resuming halfway through Din's spin can reverse a partial turn.
   state.time=0;
   // The native transition to talk or walk blends the last custom pose
   // out over six ticks. Lower the prop with the hands during that blend.
   const previous=state.amount;
   state.amount=Math.max(0,previous-10*dt);
   if(state.amount<1e-6)state.amount=0;
   if(prop){
    prop.visible=state.amount>0;
    prop.position.y-=(previous-state.amount)*.18;
    prop.scale.setScalar(state.amount)
   }
   return false
  }
  state.time+=dt;
  state.amount=Math.min(1,state.amount+4*dt);
  const weight=T.MathUtils.smoothstep(state.amount,0,1);
  if(prop){
   prop.visible=true;
   prop.scale.setScalar(1)
  }
  state.pose(o,s.joints,state,state.time);
  // Sample back toward the current idle frame only while resuming. No
  // previous pose accumulates on the hands or feet between frames.
  if(weight<1){
   sampleJoints(a.bones,a.clip,a.frame,1-weight,0);
   if(prop){
    prop.position.y-=(1-weight)*.18;
    prop.scale.setScalar(weight)
   }
  }
  s.gesture=0;s.playing=false;
  return true
 }
})();
