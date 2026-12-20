import * as THREE from "three";

const material = (color, roughness = 0.92) =>
  new THREE.MeshStandardMaterial({ color, roughness });

function box(scene, x, y, z, width, height, depth, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
  mesh.position.set(x, y + height / 2, z);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function makeBuilding(scene, x, z, width, depth, height, wallColor, roofColor) {
  box(scene, x, 0, z, width, height, depth, material(wallColor));
  box(scene, x, height, z, width + 0.25, 0.22, depth + 0.25, material(roofColor));

  const windowMat = material("#263b49", 0.45);
  const rows = Math.max(1, Math.floor(height / 2.4));
  for (let row = 0; row < rows; row += 1) {
    const y = 1.15 + row * 2.1;
    if (y > height - 0.5) continue;
    for (let col = -1; col <= 1; col += 1) {
      const wx = x + col * (width * 0.27);
      box(scene, wx, y, z + depth / 2 + 0.015, 0.72, 0.95, 0.06, windowMat);
    }
  }

  // Simple entrance and awning give the first block a neighbourhood feel.
  box(scene, x - width * 0.28, 0, z + depth / 2 + 0.06, 0.95, 1.9, 0.12, material("#4a3428"));
  box(scene, x, 2.35, z + depth / 2 + 0.25, width * 0.72, 0.16, 0.75, material("#a45e37"));
}

function makeTree(scene, x, z, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * scale, 0.22 * scale, 2.1 * scale, 7),
    material("#59412e")
  );
  trunk.position.set(x, 1.05 * scale, z);
  scene.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(1.05 * scale, 8, 7),
    material("#456b48")
  );
  crown.position.set(x, 2.55 * scale, z);
  scene.add(crown);
}

export function buildLagosDistrict(scene) {
  const grass = material("#69745a");
  const asphalt = material("#343b40");
  const concrete = material("#a7a49a");
  const roadMark = material("#d9d3bd");
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  scene.add(ground);

  // Main street and pavements.
  box(scene, 0, 0, 0, 180, 0.08, 15, asphalt);
  box(scene, 0, 0.01, 9.2, 180, 0.16, 3.2, concrete);
  box(scene, 0, 0.01, -9.2, 180, 0.16, 3.2, concrete);
  for (let x = -84; x <= 84; x += 12) {
    box(scene, x, 0.045, 0, 5.2, 0.025, 0.16, roadMark);
  }

  // Buildings on both sides of the street.
  const buildings = [
    [-18, 19, 11, 9, 8.5, "#c9b18c", "#8b5e43"],
    [-3, 22, 9, 10, 12, "#b9a58c", "#6b5142"],
    [14, 19, 12, 9, 7.5, "#d0c2a6", "#8b6549"],
    [32, 22, 13, 10, 10, "#c5b69a", "#5c5145"],
    [-25, -20, 13, 10, 9, "#c5ad8a", "#76513e"],
    [-6, -22, 10, 11, 11, "#d1c2a4", "#6e5b4c"],
    [13, -20, 12, 9, 8, "#bca88c", "#875c42"],
    [32, -22, 14, 11, 13, "#c8b99b", "#625447"]
  ];
  for (const [x, z, w, d, h, wall, roof] of buildings) {
    makeBuilding(scene, x, z, w, d, h, wall, roof);
  }

  for (let x = -42; x <= 42; x += 14) {
    makeTree(scene, x, 11.5, 0.9);
    makeTree(scene, x + 5, -11.5, 0.82);
  }

  // A distant skyline gives the street a sense of scale.
  for (let i = 0; i < 13; i += 1) {
    const x = -75 + i * 12.5;
    const h = 12 + (i % 4) * 5;
    box(scene, x, 0, 54, 7, h, 7, material(i % 2 ? "#8a8c83" : "#a59b88"));
    box(scene, x, 0, -54, 8, h * 0.8, 8, material("#898d86"));
  }
}

export function createWeatherParticles(scene) {
  const count = 650;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 90;
    positions[i * 3 + 1] = Math.random() * 28 + 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ color: "#c9dce8", size: 0.11, transparent: true, opacity: 0.0 })
  );
  scene.add(points);
  return points;
}
