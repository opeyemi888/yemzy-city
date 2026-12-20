import * as THREE from "three";
import "./style.css";
import { buildLagosDistrict, createWeatherParticles } from "./world.js";

const root = document.querySelector("#game");
const loading = document.querySelector("#loading");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#9bb7c8");
scene.fog = new THREE.Fog("#9bb7c8", 35, 180);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(0, 7, 34);
camera.lookAt(0, 3, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: "low-power"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

const hemisphereLight = new THREE.HemisphereLight("#dceaf2", "#52604e", 1.8);
scene.add(hemisphereLight);

const sunLight = new THREE.DirectionalLight("#fff1d6", 2);
sunLight.position.set(-20, 35, 15);
scene.add(sunLight);

buildLagosDistrict(scene);
const rain = createWeatherParticles(scene);

const clock = new THREE.Clock();
let elapsed = 0;

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
});

loading?.remove();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  elapsed += delta;

  // Gentle lighting shift preview; the complete clock/weather controls come next.
  const daylight = 0.72 + Math.sin(elapsed * 0.035) * 0.18;
  hemisphereLight.intensity = daylight * 1.8;
  sunLight.intensity = daylight * 2;

  const positions = rain.geometry.attributes.position;
  for (let i = 0; i < positions.count; i += 1) {
    let y = positions.getY(i) - delta * 18;
    if (y < 0) y = 28;
    positions.setY(i, y);
  }
  positions.needsUpdate = true;

  renderer.render(scene, camera);
}

animate();
