import * as THREE from "three";
import "./style.css";
import { buildLagosDistrict, createWeatherParticles, createCityLife } from "./world.js";

const root=document.querySelector("#game");
const loading=document.querySelector("#loading");
const scene=new THREE.Scene();
scene.background=new THREE.Color("#91b5ca");
scene.fog=new THREE.Fog("#91b5ca",55,205);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,0.1,500);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"low-power"});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight("#dceaf2","#4b5548",1.55));
const sun=new THREE.DirectionalLight("#fff0d3",1.8); sun.position.set(-24,38,16); scene.add(sun);
buildLagosDistrict(scene);
const updateCityLife=createCityLife(scene);
const rain=createWeatherParticles(scene);

function makePlayer() {
  const player = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: "#805638", roughness: 0.82 });
  const shirt = new THREE.MeshStandardMaterial({ color: "#183d5b", roughness: 0.88 });
  const trousers = new THREE.MeshStandardMaterial({ color: "#202a35", roughness: 0.9 });
  const shoe = new THREE.MeshStandardMaterial({ color: "#15191e", roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: "#171513", roughness: 0.95 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: "#171717", roughness: 0.5 });
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.28, 3, 8), trousers);
  pelvis.position.y = 0.92; player.add(pelvis);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.31, 0.62, 5, 10), shirt);
  torso.position.y = 1.39; torso.scale.set(1, 1, 0.78); player.add(torso);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.12, 0.2, 9), skin);
  neck.position.y = 1.91; player.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 16, 12), skin);
  head.position.set(0, 2.15, 0.015); head.scale.set(0.92, 1.12, 0.94); player.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.48), hairMat);
  hair.position.set(0, 2.24, -0.005); player.add(hair);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 7), skin);
  nose.position.set(0, 2.13, 0.23); nose.scale.set(0.72, 1.1, 1.1); player.add(nose);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 7), skin);
    ear.position.set(side * 0.22, 2.13, 0); player.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 7, 6), eyeMat);
    eye.position.set(side * 0.085, 2.19, 0.215); player.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.018, 0.025), hairMat);
    brow.position.set(side * 0.085, 2.235, 0.21); player.add(brow);
  }
  const legs = [], arms = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(side * 0.16, 0.78, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.43, 4, 8), trousers);
    thigh.position.y = -0.22; leg.add(thigh);
    const shoeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.4), shoe);
    shoeMesh.position.set(0, -0.56, 0.09); leg.add(shoeMesh);
    player.add(leg); legs.push(leg);
    const arm = new THREE.Group(); arm.position.set(side * 0.37, 1.68, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.14, 9, 8), shirt);
    shoulder.position.y = -0.05; arm.add(shoulder);
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.35, 4, 8), shirt);
    upperArm.position.y = -0.27; arm.add(upperArm);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 4, 8), shirt);
    forearm.position.y = -0.59; arm.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 7), skin);
    hand.position.y = -0.82; arm.add(hand);
    player.add(arm); arms.push(arm);
  }
  player.userData = { legs, arms };
  return player;
}
const player=makePlayer(); player.position.set(0,0,5); scene.add(player);

const hud=document.createElement("section");
hud.className="hud";
hud.innerHTML=`
  <div class="brand"><strong>YEMZY CITY</strong><span>DISTRICT 01 · LAGOS</span></div>
  <div class="status"><span id="clock-label">3:00 PM</span><span id="weather-label">CLEAR WEATHER</span><span id="people-label">CITY LIFE ACTIVE</span></div>
  <div class="tools"><button id="time-btn">TIME: AFTERNOON</button><button id="weather-btn">WEATHER: CLEAR</button></div>
  <div class="hint">WASD / ARROWS · DRAG TO LOOK · SHIFT TO RUN</div>
  <div class="mobile-pad">
    <button data-move="forward" aria-label="Move forward">▲</button>
    <div><button data-move="left" aria-label="Move left">◀</button><button data-move="back" aria-label="Move back">▼</button><button data-move="right" aria-label="Move right">▶</button></div>
    <button id="run-btn" class="run-btn">HOLD TO RUN</button>
  </div>`;
root.appendChild(hud);
const timeBtn=hud.querySelector("#time-btn"), weatherBtn=hud.querySelector("#weather-btn");
const clockLabel=hud.querySelector("#clock-label"), weatherLabel=hud.querySelector("#weather-label");
const weatherOptions=["Clear","Rain","Snow"]; let weatherIndex=0, hour=15;
weatherBtn.addEventListener("click",()=>{
  weatherIndex=(weatherIndex+1)%weatherOptions.length;
  const weather=weatherOptions[weatherIndex];
  weatherBtn.textContent="WEATHER: "+weather.toUpperCase();
  weatherLabel.textContent=weather.toUpperCase()+" WEATHER";
  rain.material.opacity=weather==="Rain"?0.65:weather==="Snow"?0.48:0;
  rain.material.color.set(weather==="Snow"?"#ffffff":"#c9dce8");
  rain.material.size=weather==="Snow"?0.2:0.1;
});
timeBtn.addEventListener("click",()=>{
  hour=(hour+6)%24;
  const label=hour<12?"MORNING":hour<17?"AFTERNOON":hour<20?"EVENING":"NIGHT";
  timeBtn.textContent="TIME: "+label;
  clockLabel.textContent=String(hour%12||12)+":00 "+(hour<12?"AM":"PM");
});
const keys=new Set(),held=new Set();
window.addEventListener("keydown",e=>keys.add(e.key.toLowerCase()));
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
hud.querySelectorAll("[data-move]").forEach(button=>{
  const dir=button.dataset.move;
  const down=e=>{e.preventDefault();held.add(dir);};
  const up=e=>{e.preventDefault();held.delete(dir);};
  button.addEventListener("pointerdown",down); button.addEventListener("pointerup",up);
  button.addEventListener("pointerleave",up); button.addEventListener("pointercancel",up);
});
let running=false;
const runBtn=hud.querySelector("#run-btn");
runBtn.addEventListener("pointerdown",e=>{e.preventDefault();running=true;runBtn.classList.add("active");});
const stopRun=()=>{running=false;runBtn.classList.remove("active");};
runBtn.addEventListener("pointerup",stopRun); runBtn.addEventListener("pointerleave",stopRun); runBtn.addEventListener("pointercancel",stopRun);
let yaw=0,dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;});
window.addEventListener("pointerup",()=>dragging=false);
window.addEventListener("pointermove",e=>{
  if(!dragging)return;
  yaw-=(e.clientX-lastX)*0.004;
  lastX=e.clientX; lastY=e.clientY;
});
const clock=new THREE.Clock();
let elapsed=0;
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),0.04); elapsed+=dt;
  const forward=keys.has("w")||keys.has("arrowup")||held.has("forward");
  const back=keys.has("s")||keys.has("arrowdown")||held.has("back");
  const left=keys.has("a")||keys.has("arrowleft")||held.has("left");
  const right=keys.has("d")||keys.has("arrowright")||held.has("right");
  const isRunning=running||keys.has("shift");
  let dx=(right?1:0)-(left?1:0), dz=(back?1:0)-(forward?1:0);
  const moving=Math.hypot(dx,dz)>0;
  if(moving){
    const length=Math.hypot(dx,dz); dx/=length; dz/=length;
    const speed=(isRunning?10:5.2)*dt;
    player.position.x+=(dx*Math.cos(yaw)+dz*Math.sin(yaw))*speed;
    player.position.z+=(-dx*Math.sin(yaw)+dz*Math.cos(yaw))*speed;
    player.rotation.y=Math.atan2(dx,dz)+yaw;
    const swing=Math.sin(elapsed*(isRunning?12:8))*0.55;
    player.userData.legs[0].rotation.x=swing; player.userData.legs[1].rotation.x=-swing;
    player.userData.arms[0].rotation.x=-swing*0.7; player.userData.arms[1].rotation.x=swing*0.7;
  } else {
    for(const limb of [...player.userData.legs,...player.userData.arms]) limb.rotation.x=THREE.MathUtils.damp(limb.rotation.x,0,10,dt);
  }
  player.position.x=THREE.MathUtils.clamp(player.position.x,-88,88);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-13,13);
  const distance=running||keys.has("shift")?11:9.5;
  const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*distance,5.2,player.position.z+Math.cos(yaw)*distance);
  camera.position.lerp(target,1-Math.pow(0.001,dt));
  camera.lookAt(player.position.x,1.1,player.position.z);
  const night=hour>=20||hour<5, evening=hour>=17&&hour<20, morning=hour>=5&&hour<11;
  scene.background.set(night?"#101a2c":evening?"#b87958":morning?"#a9c7d5":"#91b5ca");
  scene.fog.color.copy(scene.background);
  scene.fog.near=night?35:55; scene.fog.far=night?150:205;
  scene.children.find(o=>o.isHemisphereLight).intensity=night?0.42:evening?0.9:1.55;
  sun.intensity=night?0.12:evening?0.65:1.8;
  const pos=rain.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    let y=pos.getY(i)-dt*(weatherLabel.textContent.startsWith("SNOW")?2.2:19);
    if(y<0)y=28; pos.setY(i,y);
  }
  pos.needsUpdate=true;
  updateCityLife(dt,elapsed);
  renderer.render(scene,camera);
}
const enterButton = document.querySelector("#enter-city");
if (loading && enterButton) {
  loading.classList.add("ready");
  loading.querySelector("#loading-message").textContent = "Your city is ready. Step inside.";
  enterButton.disabled = false;
  enterButton.textContent = "ENTER CITY";
  enterButton.addEventListener("click", () => {
    loading.classList.add("leaving");
    window.setTimeout(() => loading.remove(), 450);
    animate();
  }, { once: true });
} else {
  loading?.remove();
  animate();
}
window.addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));
});
