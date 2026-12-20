import * as THREE from "three";

const mat=(color,roughness=0.82)=>new THREE.MeshStandardMaterial({color,roughness});
function addBox(group,x,y,z,w,h,d,material){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  m.position.set(x,y+h/2,z); m.castShadow=true; m.receiveShadow=true; group.add(m); return m;
}
function createShell(scene,{x,z,name,type}) {
  const shell=new THREE.Group(); shell.position.set(x,0,z); scene.add(shell);
  const wall=mat(type==="shop"?"#c9bda9":"#b7b3a8");
  const glass=mat("#24465a",0.28), frame=mat("#d7e0e2",0.48), doorMat=mat("#4a3427");
  // Build the shell as separate walls so the ground-floor entrance is a real opening.
  addBox(shell,0,0,-5.08,12,7,0.24,wall);
  addBox(shell,-5.88,0,0,0.24,7,10,wall);
  addBox(shell,5.88,0,0,0.24,7,10,wall);
  addBox(shell,0,6.8,0,12,0.24,10,wall);
  // Two facade piers and a lintel leave a clear doorway in the centre.
  addBox(shell,-4.2,0,5.08,3.6,6.8,0.24,wall);
  addBox(shell,4.2,0,5.08,3.6,6.8,0.24,wall);
  addBox(shell,0,6.05,5.08,4.8,0.9,0.24,wall);
  addBox(shell,-2.1,0.5,5.1,0.12,4.8,0.16,frame);
  addBox(shell,2.1,0.5,5.1,0.12,4.8,0.16,frame);
  const doorPivot=new THREE.Group(); doorPivot.position.set(-0.95,0.12,5.12); shell.add(doorPivot);
  const door=new THREE.Mesh(new THREE.BoxGeometry(1.9,4.9,0.16),doorMat);
  door.position.set(0.95,2.45,0); door.castShadow=true; doorPivot.add(door);
  const window=addBox(shell,0,1.1,5.1,2.0,2.4,0.12,glass);
  addBox(shell,0,5.9,5.23,4.4,0.08,0.12,frame);
  const sign=addBox(shell,0,6.35,5.24,4.5,0.42,0.12,mat(type==="shop"?"#0f765f":"#183b57"));
  const signText=type==="shop"?"YEMZY MARKET":type==="welcome"?"WELCOME HOUSE":"CITY RESIDENCES";
  // Exterior details.
  for(let floor=1;floor<=2;floor++) for(const side of [-1,1]){
    const win=addBox(shell,side*3.15,1.1+floor*1.65,-5.08,1.5,1.05,0.12,glass);
    addBox(shell,side*3.15,1.1+floor*1.65,-5.0,1.58,0.07,0.16,frame);
  }
  shell.userData={doorPivot,window,signText};
  return shell;
}
function createInterior(scene,opts){
  const room=new THREE.Group(); room.position.set(opts.x,0,opts.z); room.visible=false; scene.add(room);
  const floor=mat("#8a7865"), wall=mat("#e5dfd4"), dark=mat("#293a45"), wood=mat("#79553b"), fabric=mat("#667c82");
  addBox(room,0,0,0,11.5,0.18,9.5,floor);
  addBox(room,0,0, -4.7,11.5,3.2,0.18,wall);
  addBox(room,-5.65,0,0,0.18,3.2,9.5,wall);
  addBox(room,5.65,0,0,0.18,3.2,9.5,wall);
  addBox(room,0,3.0,0,11.5,0.18,9.5,wall);
  // Warm ceiling light and practical furnishings.
  const lamp=new THREE.PointLight("#ffe0ad",1.1,18); lamp.position.set(0,2.65,0); room.add(lamp);
  const fixture=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.42,0.12,12),mat("#f0d9a7"));
  fixture.position.set(0,2.75,0); room.add(fixture);
  if(opts.type==="welcome"){
    const windowGlass=mat("#6f9db0",0.2), frame=mat("#d7e0e2",0.45);
    addBox(room,0,1.45,-4.58,7.6,1.45,0.12,windowGlass);
    addBox(room,0,2.22,-4.48,7.9,0.1,0.16,frame);
    addBox(room,0,0.72,-4.48,7.9,0.1,0.16,frame);
    addBox(room,-3.82,1.45,-4.48,0.1,1.65,0.16,frame);
    addBox(room,3.82,1.45,-4.48,0.1,1.65,0.16,frame);
    // Reception desk and welcome seating.
    addBox(room,0,0.48,2.8,3.5,0.95,0.85,wood);
    addBox(room,0,1.0,2.8,3.55,0.12,0.9,dark);
    addBox(room,-2.6,0.35,-0.6,2.8,0.7,1.15,wood);
    addBox(room,-2.6,0.78,-0.6,2.7,0.18,1.05,fabric);
    addBox(room,-2.6,1.05,-0.95,2.4,0.5,0.2,fabric);
    addBox(room,2.55,0.35,-0.45,2.5,0.7,1.1,wood);
    addBox(room,2.55,0.78,-0.45,2.4,0.18,1.0,fabric);
    addBox(room,0,0.22,0.6,1.7,0.18,1.2,wood);
    // Decorative staircase rising along the right wall to suggest the upper floor.
    for(let step=0;step<7;step++){
      addBox(room,4.35-step*0.48,0.18+step*0.34,2.0-step*0.36,1.35,0.18,1.25,wood);
    }
    addBox(room,3.15,2.42,0.0,0.12,0.12,4.0,dark);
  } else if(opts.type==="shop"){
    addBox(room,-3.6,0.55,-2.7,3.2,1.1,0.9,wood);
    addBox(room,2.9,0.55,-2.7,3.8,1.1,0.9,wood);
    for(let level=0;level<3;level++){
      addBox(room,-3.6,1.35+level*0.55,-3.12,3.05,0.08,0.55,dark);
      addBox(room,2.9,1.35+level*0.55,-3.12,3.65,0.08,0.55,dark);
    }
    addBox(room,0,0.52,-0.7,3.8,1.0,1.0,wood);
  } else {
    addBox(room,-2.6,0.35,-2.6,3.2,0.7,2.1,wood);
    addBox(room,-2.6,0.78,-2.6,3.05,0.18,1.95,fabric);
    addBox(room,2.5,0.48,1.9,2.1,0.95,0.85,wood);
    addBox(room,2.5,1.03,1.9,2.0,0.12,0.78,fabric);
    addBox(room,0,0.42,-4.15,2.0,0.8,0.35,dark);
    addBox(room,3.6,0.48,-2.4,0.8,0.95,0.8,wood);
  }
  return room;
}

export function createEnterableBuildings(scene){
  const entries=[
    {x:0,z:12,name:"Welcome House",type:"welcome"},
    {x:15,z:18,name:"Yemzy Market",type:"shop"},
    {x:-20,z:-18,name:"City Residence",type:"home"}
  ];
  const items=entries.map(opts=>({
    ...opts,
    shell:createShell(scene,opts),
    interior:createInterior(scene,opts),
    doorOpen:false
  }));
  let inside=null;let sitting=false;
  function nearest(position){
    let best=null,dist=Infinity;
    for(const item of items){
      const d=Math.hypot(position.x-item.x,position.z-(item.z+5.7));
      if(d<dist){dist=d;best=item;}
    }
    return dist<4.2?best:null;
  }
  function interact(player){
    if(inside){
      inside.interior.visible=false;
      inside.shell.visible=true;
      inside.shell.userData.doorPivot.rotation.y=0;
      player.position.set(inside.x,0,inside.z+9.2);
      inside=null;
      return {inside:false,message:"You stepped outside."};
    }
    const item=nearest(player.position);
    if(!item) return {inside:false,message:"Move closer to a marked entrance."};
    item.shell.userData.doorPivot.rotation.y=-Math.PI/2;
    item.shell.visible=false;
    item.interior.visible=true;
    player.position.set(item.x,0,item.z+1.1);
    inside=item;
    return {inside:true,message:"Inside "+item.name};
  }
  function canSit(position){
    if(!inside || inside.type!=="welcome" || sitting)return false;
    return Math.hypot(position.x-(inside.x-2.6),position.z-(inside.z+0.45))<2.0;
  }
  function sit(player){
    if(sitting){
      sitting=false;player.userData.sitting=false;
      player.position.set(inside.x-2.6,0,inside.z+1.45);
      return {sitting:false,message:"You stood up."};
    }
    if(!canSit(player.position))return {sitting:false,message:"Move closer to the sofa to sit."};
    sitting=true;player.userData.sitting=true;
    player.position.set(inside.x-2.6,-0.25,inside.z+0.35);
    player.rotation.y=Math.PI;
    return {sitting:true,message:"You are sitting in the Welcome House."};
  }
  function isSitting(){return sitting;}
  function getPrompt(position){
    if(inside) return "EXIT BUILDING";
    const item=nearest(position);
    return item?"ENTER "+item.name.toUpperCase():"NO NEARBY ENTRANCE";
  }
  function enterWelcomeHouse(player){
    const item=items.find(entry=>entry.type==="welcome");
    if(!item)return false;
    item.shell.visible=false;
    item.interior.visible=true;
    player.position.set(item.x,0,item.z+1.1);
    inside=item;
    return true;
  }
  function isInside(){return Boolean(inside);}
  function constrain(player){
    if(!inside) return;
    player.position.x=THREE.MathUtils.clamp(player.position.x,inside.x-4.8,inside.x+4.8);
    player.position.z=THREE.MathUtils.clamp(player.position.z,inside.z-3.8,inside.z+4.1);
  }
  return {interact,getPrompt,isInside,constrain,enterWelcomeHouse,canSit,sit,isSitting};
}
