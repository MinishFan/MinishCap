'use strict';
// MoveableObjectManager's type 0 carries the initial position, final
// position and completion flag. PushableRock keeps the latter on a revisit.
const crenelBoulders=(()=>{
 const rows=[],index=(x,y)=>(x>>4)+(y>>4)*W,point=i=>[16*(i%W)+8,16*Math.floor(i/W)+8],
 player=()=>index(hero.position.x*16,hero.position.z*16),
 blocked=i=>rows.some(r=>!r.done&&(i===r.cell||i===r.socket)),
 reset=()=>{rows.length=0};
 const directions=()=>({L:-1,R:1,U:-W,D:W});
 // The suggested pushes never restrict the player's choice of solution.
 const route={63:'L',64:'LUULUULLLLDLLLLLLLLLLUUUUR',59:'DLLDDLLLULUL'};
 const activeRock=()=>rows.find(r=>!r.done&&r.flag);
 // PushableRock_Action2 reads the low animation nibble for the movement
 // speed. All four directions share this timing (USA 0x121094..0x121147).
 // Five one-pixel nudges, then 24 and 8 frames at 96 and 64 units of 1/256 px.
 const motion=[[5,0],[1,256],[5,0],[1,256],[2,0],[1,256],[2,0],[1,256],[3,0],[1,256],[24,96],[8,64]];
 function travel(frame){
  let d=0;
  for(const [count,speed] of motion){
   d+=Math.min(frame,count)*speed;frame-=count;
   if(frame<=0)break
  }
  return d/(256*16)
 }
 function open(row,i){
  if(i===row.socket)return true;
  const t=landTypes[i];
  if(!(t===9||t===11||t===786||t===113||t>=1038&&t<=1050))return false;
  return valid(i%W+.5,Math.floor(i/W)+.5)
 }
 function side(row){
  if(tiny||rolling||row.done)return;
  const d=row.cell-player();
  if(abs(d)===1||abs(d)===W)return d
 }
 function* shove(row){
  const d=side(row),i=row.cell,j=i+d;
  if(!d||!open(row,j)){sound('block');return}
  const [x,y]=point(i),[u,v]=point(j),p=hero.position.clone(),q=row.rock.position.clone();
  const axis=new V((v-y)/16,0,(x-u)/16);
  let last=0;
  cue(hero,'push');face(hero,row.handle);sound('lift');
  yield {duration:54/60,step(t){
   const f=travel(t*54);
   row.rock.position.set(q.x+f*(u-x)/16,q.y,q.z+f*(v-y)/16);
   row.rock.rotateOnWorldAxis(axis,2*(f-last));last=f;
   hero.position.set(p.x+(x/16-p.x)*f,p.y,p.z+(y/16-p.z)*f)
  }};
  release(hero);row.cell=j;placeAt(row.handle,u,v);
  const r=dungeon.road,save=(r.pushes??={room,cells:[]}).stones??={};
  if(j===row.socket){
   row.handle.visible=false;sound(3);
   yield {duration:3/60,step(t){row.rock.position.y=q.y-.8*t*t}};
   row.rock.rotation.set(0,0,0);row.done=true;
   r.crenelStones[row.flag]=true;delete save[row.flag]
  }else save[row.flag]=j;
  plan();journeyGoal()
 }
 function populate(){
  const r=dungeon.road,records=ascentROM.entities[room].filter(e=>
   e.kind==='manager'&&e.subtype===32||e.kind==='object'&&e.subtype===46);
  if(!r.crenelStones){
   r.crenelStones={};
   // Older saves past these gates must still be able to backtrack.
   if(r.boulder||r.melari||r.mineOpen||r.enteredFlames)r.crenelStones={59:true,63:true,64:true};
   else if(room==='cc1'||room==='summit'&&player()%W>=44&&player()%W<=51&&player()<4*W)
    r.crenelStones={63:true,64:true}
  }
  for(const e of records){
   // The final summit obstruction is a direct PUSHABLE_ROCK with no
   // manager or socket. Its displacement lasts only for this visit.
   const flag=e.pointer>>>16,socket=flag?index(e.type2>>>16&4095,e.pointer&4095):null,start=index(e.x,e.y);
   const done=!!r.crenelStones[flag],row={flag,socket,start,done,cell:done?socket:start};
   const saved=r.pushes?.room===room&&r.pushes.stones?.[flag];
   if(!done&&Number.isInteger(saved)&&saved!==socket&&open(row,saved))row.cell=saved;
   rows.push(row);
   const [x,y]=point(row.cell);
   if(socket){
    const [u,v]=point(socket);
    shrineModel('RanchFieldHole',active,u/16,v/16,1.23,0,1.23,groundHeight(u/16,v/16)+.016,0,0x764931)
   }
   row.rock=group(active,x/16,groundHeight(x/16,y/16)+(done?-.33:.47),y/16);
   shrineModel('ObjHeavyRock',row.rock,0,0,.971,.94,.98,-.47);
   if(!done){
    row.handle=registerPush(roadPoint('Push boulder',x,y,()=>shove(row)));
    row.handle.userData.approach=()=>!!side(row)
   }
  }
  if(blocked(player())){
   // A legacy save may overlap a rock or an uncovered socket.
   for(const d of [1,-1,W,-W]){
    const i=player()+d;
    if(valid(i%W+.5,Math.floor(i/W)+.5)){placeAt(hero,...point(i));break}
   }
  }
  plan()
 }
 function plan(){
  const row=activeRock();
  if(!row)return;
  const steps=directions();
  let cell=row.start;
  for(const s of route[row.flag]){
   if(row.cell===cell){row.next=steps[s];return}
   cell+=steps[s]
  }
  // Search from the actual position after a detour. The player has to
  // be able to walk round the rock to the next pushing side each time.
  const floor=new Set(),queue=[[row.cell,player(),0]],seen=new Set();
  for(let i=0;i<landTypes.length;i++)if(i===row.cell||open(row,i))floor.add(i);
  row.next=null;
  const dirs=Object.values(steps);
  for(const [rock,from,first] of queue){
   const reachable=new Set([from]);
   for(const c of reachable)for(const d of dirs){
    const i=c+d;
    if(i!==rock&&i!==row.socket&&floor.has(i))reachable.add(i)
   }
   for(const d of dirs){
    const j=rock+d,key=j*landTypes.length+rock;
    if(!reachable.has(rock-d)||!floor.has(j)||seen.has(key))continue;
    if(j===row.socket){row.next=first||d;return}
    seen.add(key);queue.push([j,rock,first||d])
   }
  }
 }
 function hint(){
  if(tiny||!rows.length)return;
  // The west portal stays on the near side of the rain passage, even
  // on a revisit after both sockets are filled. The last push starts at x=42.5.
  if(room==='summit'&&(hero.position.x<42||hero.position.x<46&&!rows[0].done))return;
  const row=activeRock();
  if(!row){
   if(room==='summit'&&hero.position.x>=40){
    const loose=rows.find(r=>!r.flag);
    if(loose.cell<=loose.start+1&&hero.position.x<loose.cell%W)
     return ['Push the boulder east to clear the path • E',...point(loose.cell-(side(loose)===1?0:1))];
    return ['Descend the mountain stairs',808,52]
   }
   return
  }
  if(!row.next)return room==='cc1'?['Leave and return to reset the boulder',184,172]:
   ['Shrink and return through the rain to reset the boulder',904,40];
  const dir=row.next===-1?'west':row.next===1?'east':row.next===W?'south':'north';
  return ['Push the boulder '+dir+' • E',...point(row.cell-(side(row)===row.next?0:row.next))]
 }
 function goal(mark){const h=hint();if(h)mark(...h);return !!h}
 const target=()=>hint()?.slice(1);
 return {reset,populate,blocked,target,goal}
})();
