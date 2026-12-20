import * as THREE from "three";
import "./style.css";
import { buildLagosDistrict, createWeatherParticles } from "./world.js";

const root = document.querySelector("#game");
const loading = document.querySelector("#loading");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#91b5ca");
scene.fog = new THREE.Fog("#91b5ca", 45, 190);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight("#dceaf2", "#4b5548", 1.55);
scene.add(hemi);
const sun = new THREE.DirectionalLight("#fff0d3", 1.8);
sun.position.set(-24, 38, 16);
scene.add(sun);

buildLagosDistrict(scene);
const rain = createWeatherParticles(scene);
rain.material.opacity = 0;

const player = new THREE.Group();
const bodyMat = new THREE.MeshStandardMaterial({ color: "#263b52", roughness: 0.8 });
const skinMat = new THREE.MeshStandardMaterial({ color: "#8e5b3d", roughness: 0.9 });
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 0.85, 3, 7), bodyMat);
body.position.y = 1.05;
player.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), skinMat);
head.position.y = 2.05;
player.add(head);
const legMat = new THREE.MeshStandardMaterial({ color: "#202832" });
for (const x of [-0.2, 0.2]) {
  const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.55, 2, 6), legMat);
  leg.position.set(x, 0.34, 0);
  player.add(leg);
}
player.position.set(0, 0, 5);
scene.add(player);

const keys = new Set();
window.addEventListener("keydown", e => { keys.add(e.key.toLowerCase()); });
window.addEventListener("keyup", e => { keys.delete(e.key.toLowerCase()); });

let moveX = 0, moveZ = 0;
let weather = "Clear";
let hour = 15;
const hud = document.createElement("section");
hud.className = "hud";
hud.innerHTML = `
  <div class="brand"><strong>YEMZY CITY</strong><span>DISTRICT 01 · LAGOS</span></div>
  <div class="status"><span id="clock-label">3:00 PM</span><span id="weather-label">CLEAR WEATHER</span></div>
  <div class="tools"><button id="time-btn">TIME: AFTERNOON</button><button id="weather-btn">WEATHER: CLEAR</button></div>
  <div class="hint">WASD / ARROWS TO MOVE · DRAG TO LOOK</div>
  <div class="mobile-pad">
    <button data-move="forward">▲</button>
    <div><button data-move="left">◀</button><button data-move="back">▼</button><button data-move="right">▶</button></div>
  </div>`;
root.appendChild(hud);

const timeBtn = hud.querySelector("#time-btn");
const weatherBtn = hud.querySelector("#weather-btn");
const clockLabel = hud.querySelector("#clock-label");
const weatherLabel = hud.querySelector("#weather-label");
const weatherOptions = ["Clear", "Rain", "Snow"];
let weatherIndex = 0;
weatherBtn.addEventListener("click", () => {
  weatherIndex = (weatherIndex + 1) % weatherOptions.length;
  weather = weatherOptions[weatherIndex];
  weatherBtn.textContent = "WEATHER: " + weather.toUpperCase();
  weatherLabel.textContent = weather.toUpperCase() + " WEATHER";
  rain.material.opacity = weather === "Rain" ? 0.72 : weather === "Snow" ? 0.5 : 0;
  rain.material.color.set(weather === "Snow" ? "#ffffff" : "#c9dce8");
  rain.material.size = weather === "Snow" ? 0.22 : 0.11;
});
timeBtn.addEventListener("click", () => {
  hour = (hour + 6) % 24;
  const label = hour < 12 ? "MORNING" : hour < 17 ? "AFTERNOON" : hour < 20 ? "EVENING" : "NIGHT";
  timeBtn.textContent = "TIME: " + label;
  clockLabel.textContent = String(hour % 12 || 12) + ":00 " + (hour < 12 ? "AM" : "PM");
});

const held = new Set();
hud.querySelectorAll("[data-move]").forEach(button => {
  const direction = button.dataset.move;
  const down = e => { e.preventDefault(); held.add(direction); };
  const up = e => { e.preventDefault(); held.delete(direction); };
  button.addEventListener("pointerdown", down);
  button.addEventListener("pointerup", up);
  button.addEventListener("pointerleave", up);
  button.addEventListener("pointercancel", up);
});

let yaw = 0;
let dragging = false;
let lastX = 0;
renderer.domElement.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; });
window.addEventListener("pointerup", () => { dragging = false; });
window.addEventListener("pointermove", e => {
  if (!dragging) return;
  yaw -= (e.clientX - lastX) * 0.004;
  lastX = e.clientX;
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  const forward = keys.has("w") || keys.has("arrowup") || held.has("forward");
  const back = keys.has("s") || keys.has("arrowdown") || held.has("back");
  const left = keys.has("a") || keys.has("arrowleft") || held.has("left");
  const right = keys.has("d") || keys.has("arrowright") || held.has("right");
  let dx = (right ? 1 : 0) - (left ? 1 : 0);
  let dz = (back ? 1 : 0) - (forward ? 1 : 0);
  const length = Math.hypot(dx, dz);
  if (length > 0) {
    dx /= length; dz /= length;
    const speed = 7 * dt;
    player.position.x += (dx * Math.cos(yaw) + dz * Math.sin(yaw)) * speed;
    player.position.z += (-dx * Math.sin(yaw) + dz * Math.cos(yaw)) * speed;
    player.rotation.y = Math.atan2(dx, dz) + yaw;
  }
  const target = new THREE.Vector3(player.position.x + Math.sin(yaw) * 10, 6.5, player.position.z + Math.cos(yaw) * 10);
  camera.position.lerp(target, 1 - Math.pow(0.001, dt));
  camera.lookAt(player.position.x, 1.1, player.position.z);

  const night = hour >= 20 || hour < 5;
  const evening = hour >= 17 && hour < 20;
  scene.background.set(night ? "#101a2c" : evening ? "#b87958" : "#91b5ca");
  scene.fog.color.copy(scene.background);
  hemi.intensity = night ? 0.42 : evening ? 0.9 : 1.55;
  sun.intensity = night ? 0.12 : evening ? 0.65 : 1.8;
  const pos = rain.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let y = pos.getY(i) - dt * (weather === "Snow" ? 2.2 : 19);
    if (y < 0) y = 28;
    pos.setY(i, y);
  }
  pos.needsUpdate = true;
  renderer.render(scene, camera);
}
loading?.remove();
animate();

window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.2));
});
