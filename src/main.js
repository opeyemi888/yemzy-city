import * as THREE from "three";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import "./style.css";
import { buildLagosDistrict, createWeatherParticles, createCityLife, isBlockedPosition } from "./world.js";
import { createPlayer, animatePlayer } from "./player.js";
import { createEnterableBuildings } from "./buildings.js";
import { createOnboarding, saveLastPosition } from "./onboarding.js";


const setBootStage = (stage) => { window.__yemzyStage = stage; const label=document.querySelector("#loading-stage"); if(label) label.textContent="STATUS: "+stage.toUpperCase(); };
setBootStage("Preparing the 3D scene");
const root=document.querySelector("#game");
const loading=document.querySelector("#loading");
const scene=new THREE.Scene();
scene.background=new THREE.Color("#a8c2d0");
scene.fog=new THREE.Fog("#a8c2d0",62,245);
scene.environmentIntensity=0.82;
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,0.1,650);
let renderer;
setBootStage("Creating WebGL graphics renderer");
try {
  renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1));
  renderer.setSize(innerWidth,innerHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.08;
  // Reserve real-time shadow maps for devices with enough memory; low-end phones keep the lighter path.
  const supportsRealtimeShadows=(navigator.deviceMemory||4)>=6;
  renderer.shadowMap.enabled=supportsRealtimeShadows;
  if(supportsRealtimeShadows) renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  root.appendChild(renderer.domElement);
} catch (error) {
  window.__yemzyBootFailed?.("Stage: Creating WebGL graphics renderer\\n" + (error?.message || String(error)) + (error?.stack ? "\\n" + String(error.stack).slice(0,700) : ""));
  throw error;
}
setBootStage("Building the city environment");
// Give physically based materials a real reflection environment immediately,
// then replace the lightweight fallback with a 1K African-city sunset HDRI.
const pmremGenerator=new THREE.PMREMGenerator(renderer);
pmremGenerator.compileEquirectangularShader();
const fallbackEnvironment=new RoomEnvironment(renderer);
scene.environment=pmremGenerator.fromScene(fallbackEnvironment).texture;
fallbackEnvironment.dispose();
new RGBELoader().setDataType(THREE.HalfFloatType).load(
  "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/sunset_jhbcentral_1k.hdr",
  hdrTexture=>{
    hdrTexture.mapping=THREE.EquirectangularReflectionMapping;
    scene.environment=pmremGenerator.fromEquirectangular(hdrTexture).texture;
    hdrTexture.dispose();
    pmremGenerator.dispose();
  },
  undefined,
  ()=>{pmremGenerator.dispose();console.warn("YEMZY CITY: HDRI unavailable; using generated reflection environment.");}
);
const hemisphere=new THREE.HemisphereLight("#c9d9e7","#514638",0.92);
scene.add(hemisphere);
const sun=new THREE.DirectionalLight("#fff0d3",2.55);sun.position.set(-34,58,28);
if(renderer.shadowMap.enabled){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-110;sun.shadow.camera.right=110;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;sun.shadow.bias=-0.00018;}
scene.add(sun);
buildLagosDistrict(scene);
setBootStage("Creating city activity and buildings");
const updateCityLife=createCityLife(scene);
const buildings=createEnterableBuildings(scene);
const rain=createWeatherParticles(scene);
if(renderer.shadowMap.enabled){scene.traverse(object=>{if(object.isMesh||object.isInstancedMesh){object.castShadow=true;object.receiveShadow=true;}});}

setBootStage("Creating player and controls");
let player=createPlayer();player.position.set(0,0,5);scene.add(player);
let activeProfile=null;
const hud=document.createElement("section");
hud.className="hud";
hud.innerHTML=`
  <div class="brand"><strong>YEMZY CITY</strong><span>OPEN WORLD</span><span id="player-label" class="player-label">PLAYER PROFILE</span></div>
  <div class="status"><span id="clock-label">3:00 PM</span><span id="weather-label">CLEAR WEATHER</span><span id="people-label">CITY LIFE ACTIVE</span></div>
  <div class="tools"><button id="time-btn">TIME: AFTERNOON</button><button id="weather-btn">WEATHER: CLEAR</button><button id="quit-btn">QUIT GAME</button><button id="interact-btn">FIND ENTRANCE</button><button id="sit-btn" hidden>SIT</button><button id="talk-btn" hidden>TALK</button><span id="interaction-hint">Approach a marked building entrance</span></div>
  <div class="hint">WASD / ARROWS · DRAG TO LOOK · SHIFT TO RUN · E ENTER / EXIT · F SIT · G TALK</div>
  <div class="mobile-pad">
    <button data-move="forward" aria-label="Move forward">▲</button>
    <div><button data-move="left" aria-label="Move left">◀</button><button data-move="back" aria-label="Move back">▼</button><button data-move="right" aria-label="Move right">▶</button></div>
    <button id="run-btn" class="run-btn">HOLD TO RUN</button>
  </div>`;
root.appendChild(hud);

const timeBtn=hud.querySelector("#time-btn"),weatherBtn=hud.querySelector("#weather-btn");
const clockLabel=hud.querySelector("#clock-label"),weatherLabel=hud.querySelector("#weather-label");
const interactBtn=hud.querySelector("#interact-btn"),interactionHint=hud.querySelector("#interaction-hint");
const playerLabel=hud.querySelector("#player-label");
hud.querySelector("#quit-btn").addEventListener("click",()=>{
  if(activeProfile)saveLastPosition(activeProfile,player.position);
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
  window.location.reload();
});
const weatherOptions=["Clear","Rain","Snow"];let weatherIndex=0,hour=15;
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
function interact(){
  const result=buildings.interact(player);
  interactionHint.textContent=result.message;
  interactBtn.textContent=buildings.isInside()?"EXIT BUILDING":buildings.getPrompt(player.position);
}
interactBtn.addEventListener("click",interact);
const sitBtn=hud.querySelector("#sit-btn");
const talkBtn=hud.querySelector("#talk-btn");
talkBtn.addEventListener("click",()=>{interactionHint.textContent=updateCityLife.talkToNearbyPedestrian(player.position);});
sitBtn.addEventListener("click",()=>{
  const result=buildings.sit(player);
  interactionHint.textContent=result.message;
  sitBtn.textContent=result.sitting?"STAND UP":"SIT";
});
const keys=new Set(),held=new Set();
window.addEventListener("keydown",e=>{
  const key=e.key.toLowerCase();
  if(key==="e"&&!e.repeat){interact();return;}
  if(key==="f"&&!e.repeat){const result=buildings.sit(player);interactionHint.textContent=result.message;sitBtn.textContent=result.sitting?"STAND UP":"SIT";return;}
  if(key==="g"&&!e.repeat){interactionHint.textContent=updateCityLife.talkToNearbyPedestrian(player.position);return;}
  keys.add(key);
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
hud.querySelectorAll("[data-move]").forEach(button=>{
  const dir=button.dataset.move;
  const down=e=>{e.preventDefault();held.add(dir);};
  const up=e=>{e.preventDefault();held.delete(dir);};
  button.addEventListener("pointerdown",down);button.addEventListener("pointerup",up);
  button.addEventListener("pointerleave",up);button.addEventListener("pointercancel",up);
});
let running=false;
const runBtn=hud.querySelector("#run-btn");
runBtn.addEventListener("pointerdown",e=>{e.preventDefault();running=true;runBtn.classList.add("active");});
const stopRun=()=>{running=false;runBtn.classList.remove("active");};
runBtn.addEventListener("pointerup",stopRun);runBtn.addEventListener("pointerleave",stopRun);runBtn.addEventListener("pointercancel",stopRun);
let yaw=0,dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;});
window.addEventListener("pointerup",()=>dragging=false);
window.addEventListener("pointermove",e=>{
  if(!dragging)return;
  yaw-=(e.clientX-lastX)*0.004;lastX=e.clientX;lastY=e.clientY;
});
const clock=new THREE.Clock();let elapsed=0;let lastSaveAt=0;
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),0.04);elapsed+=dt;
  const forward=keys.has("w")||keys.has("arrowup")||held.has("forward");
  const back=keys.has("s")||keys.has("arrowdown")||held.has("back");
  const left=keys.has("a")||keys.has("arrowleft")||held.has("left");
  const right=keys.has("d")||keys.has("arrowright")||held.has("right");
  const isRunning=running||keys.has("shift");
  let dx=(right?1:0)-(left?1:0),dz=(back?1:0)-(forward?1:0);
  const moving=Math.hypot(dx,dz)>0&&!buildings.isSitting();
  if(moving){
    const length=Math.hypot(dx,dz);dx/=length;dz/=length;
    const speed=(isRunning?9:4.8)*dt;
    const oldX=player.position.x,oldZ=player.position.z;
    const nextX=oldX+(dx*Math.cos(yaw)+dz*Math.sin(yaw))*speed;
    const nextZ=oldZ+(-dx*Math.sin(yaw)+dz*Math.cos(yaw))*speed;
    if(!buildings.isInside() && isBlockedPosition(nextX,nextZ)){
      player.position.x=oldX;player.position.z=oldZ;
    } else {
      player.position.x=nextX;player.position.z=nextZ;
    }
    player.rotation.y=Math.atan2(dx,dz)+yaw;
  }
  if(buildings.isInside())buildings.constrain(player);
  else{
    player.position.x=THREE.MathUtils.clamp(player.position.x,-128,128);
    player.position.z=THREE.MathUtils.clamp(player.position.z,-76,76);
  }
  animatePlayer(player,moving,isRunning,elapsed,dt);
  const distance=buildings.isInside()?7.5:(isRunning?12:10);
  const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*distance,buildings.isInside()?3.6:5.5,player.position.z+Math.cos(yaw)*distance);
  camera.position.lerp(target,1-Math.pow(0.001,dt));
  camera.lookAt(player.position.x,buildings.isInside()?1.35:1.1,player.position.z);
  const night=hour>=20||hour<5,evening=hour>=17&&hour<20,morning=hour>=5&&hour<11;
  scene.background.set(buildings.isInside()?"#453f38":night?"#101a2c":evening?"#c58b6d":morning?"#b5c8d2":"#a8c2d0");
  scene.fog.color.copy(scene.background);
  scene.fog.near=night?45:70;scene.fog.far=night?180:260;
  hemisphere.intensity=night?0.28:evening?0.68:morning?0.88:0.98;
  sun.color.set(night?"#8ea8d6":evening?"#ffb978":morning?"#ffd5a2":"#fff3df");
  sun.intensity=night?0.08:evening?1.18:morning?2.05:2.35;
  const pos=rain.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    let y=pos.getY(i)-dt*(weatherLabel.textContent.startsWith("SNOW")?2.2:19);
    if(y<0)y=28;pos.setY(i,y);
  }
  pos.needsUpdate=true;
  updateCityLife(dt,elapsed);
  if(activeProfile && elapsed-lastSaveAt>3){saveLastPosition(activeProfile,player.position);lastSaveAt=elapsed;}
  if(!buildings.isInside())interactBtn.textContent=buildings.getPrompt(player.position);
  sitBtn.hidden=!buildings.canSit(player.position);
  talkBtn.hidden=!updateCityLife.getNearbyPedestrian(player.position);
  if(!sitBtn.hidden)sitBtn.textContent=buildings.isSitting()?"STAND UP":"SIT";
  renderer.render(scene,camera);
}
setBootStage("Rendering the city preview");
// Show a live 3D view of Lagos behind the welcome screen before asking for a profile.
camera.position.set(0,30,58);
camera.lookAt(0,28,-68);
renderer.render(scene,camera);
document.documentElement.dataset.yemzyReady="true";

const enterCityButton=loading?.querySelector("#enter-city");
if(enterCityButton){
  enterCityButton.disabled=false;
  enterCityButton.textContent="ENTER CITY";
  const loadingMessage=loading.querySelector("#loading-message");
  if(loadingMessage)loadingMessage.textContent="Your city is ready. Your story is waiting.";
  enterCityButton.addEventListener("click",()=>{
    enterCityButton.disabled=true;
    loading.classList.add("leaving");
    window.setTimeout(()=>loading.remove(),650);
    createOnboarding({onEnter(profile){
      activeProfile=profile;
      scene.remove(player);
      player=createPlayer(profile);
      player.position.set(profile.lastPosition?.x ?? 0,0,profile.lastPosition?.z ?? 5);
      scene.add(player);
      if(profile.isNew){
        buildings.enterWelcomeHouse(player);
        saveLastPosition(profile,player.position);
      }
      const reveal=document.createElement("section");
      reveal.className="city-reveal";
      reveal.innerHTML='<div><p>YOUR STORY BEGINS</p><h1>YEMZY CITY</h1><span>WELCOME HOME</span></div>';
      root.appendChild(reveal);
      window.setTimeout(()=>{
        reveal.classList.add("fade-out");
        window.setTimeout(()=>reveal.remove(),1100);
      },2200);
      animate();
    }});
  },{once:true});
}
setBootStage("Ready to enter");
window.addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.15));
});
