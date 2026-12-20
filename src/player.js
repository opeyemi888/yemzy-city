import * as THREE from "three";

const material = (color, roughness=0.82, metalness=0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

function capsule(parent, radius, length, mat, position, scale=[1,1,1]) {
  const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(radius,length,5,10),mat);
  mesh.position.set(...position); mesh.scale.set(...scale); mesh.castShadow=true; mesh.receiveShadow=true;
  parent.add(mesh); return mesh;
}

export function createPlayer(profile = {}) {
  const root=new THREE.Group();
  const skin=material(profile.skin || "#875b43"), skinLight=material(profile.skin || "#98694e");
  const shirt=material(profile.gender==="female"?"#7b426c":"#244d68"), shirtTrim=material("#d4dce2");
  const isFemale=profile.gender==="female";
  const pants=material("#202a36"), shoes=material("#111820",0.65);
  const hair=material("#171513"), eyes=material("#171717",0.35);
  const pelvis=capsule(root,0.23,0.28,pants,[0,0.91,0],[1.05,0.9,0.82]);
  const torso=capsule(root,0.30,0.62,shirt,[0,1.42,0],[isFemale?0.96:1.04,1.05,0.78]);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.12,0.19,12),skin);
  neck.position.y=1.91; root.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.235,24,18),skin);
  head.position.set(0,2.15,0.015); head.scale.set(0.9,1.13,0.94); root.add(head);
  const hairCap=new THREE.Mesh(new THREE.SphereGeometry(0.244,20,14,0,Math.PI*2,0,Math.PI*0.53),hair);
  hairCap.position.set(0,2.25,-0.005); root.add(hairCap);
  if(isFemale){
    const longHair=new THREE.Mesh(new THREE.SphereGeometry(0.225,16,12),hair);
    longHair.position.set(0,2.02,-0.105);longHair.scale.set(1.02,1.22,0.78);root.add(longHair);
  }
  const nose=new THREE.Mesh(new THREE.SphereGeometry(0.047,12,9),skinLight);
  nose.position.set(0,2.12,0.222); nose.scale.set(0.75,1.1,1); root.add(nose);
  for(const side of [-1,1]){
    const ear=new THREE.Mesh(new THREE.SphereGeometry(0.052,10,8),skin);
    ear.position.set(side*0.218,2.13,0); root.add(ear);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(0.023,10,8),eyes);
    eye.position.set(side*0.083,2.19,0.211); root.add(eye);
    const brow=new THREE.Mesh(new THREE.BoxGeometry(0.075,0.016,0.022),hair);
    brow.position.set(side*0.083,2.232,0.208); root.add(brow);
  }
  const legs=[],arms=[];
  for(const side of [-1,1]){
    const leg=new THREE.Group(); leg.position.set(side*0.145,0.78,0);
    capsule(leg,0.125,0.43,pants,[0,-0.22,0],[1,1,0.92]);
    capsule(leg,0.105,0.22,shoes,[0,-0.52,0.075],[1,0.58,1.5]);
    root.add(leg); legs.push(leg);
    const arm=new THREE.Group(); arm.position.set(side*0.35,1.69,0);
    const shoulder=new THREE.Mesh(new THREE.SphereGeometry(0.145,12,10),shirt);
    shoulder.position.y=-0.04; arm.add(shoulder);
    capsule(arm,0.105,0.32,shirt,[0,-0.25,0]);
    capsule(arm,0.082,0.27,shirt,[0,-0.55,0]);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(0.083,10,8),skin);
    hand.position.y=-0.77; arm.add(hand);
    root.add(arm); arms.push(arm);
  }
  // Small collar detail and belt break make the silhouette less toy-like.
  const collar=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.035,0.035),shirtTrim);
  collar.position.set(0,1.72,0.235); root.add(collar);
  root.userData={legs,arms,walkPhase:0};
  return root;
}

export function animatePlayer(player, moving, running, elapsed, dt) {
  if(player.userData.sitting){
    player.userData.legs[0].rotation.x=1.25;
    player.userData.legs[1].rotation.x=1.25;
    player.userData.arms[0].rotation.x=-0.15;
    player.userData.arms[1].rotation.x=-0.15;
    player.position.y=-0.25;
    return;
  }
  const swing=moving?Math.sin(elapsed*(running?12:8))*0.48:0;
  player.userData.legs[0].rotation.x=THREE.MathUtils.damp(player.userData.legs[0].rotation.x,swing,12,dt);
  player.userData.legs[1].rotation.x=THREE.MathUtils.damp(player.userData.legs[1].rotation.x,-swing,12,dt);
  player.userData.arms[0].rotation.x=THREE.MathUtils.damp(player.userData.arms[0].rotation.x,-swing*0.7,12,dt);
  player.userData.arms[1].rotation.x=THREE.MathUtils.damp(player.userData.arms[1].rotation.x,swing*0.7,12,dt);
  player.position.y=moving?Math.abs(Math.sin(elapsed*(running?12:8)))*0.035:0;
}
