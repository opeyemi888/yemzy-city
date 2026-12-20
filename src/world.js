import * as THREE from "three";

const mat = (color, roughness = 0.88) => new THREE.MeshStandardMaterial({ color, roughness });

function box(scene, x, y, z, w, h, d, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y + h / 2, z);
  scene.add(mesh);
  return mesh;
}

function building(scene, x, z, w, d, h, color, glass = false) {
  const wall = mat(color, glass ? 0.38 : 0.9);
  box(scene, x, 0, z, w, h, d, wall);
  box(scene, x, h, z, w + 0.35, 0.25, d + 0.35, mat("#4c5962"));
  const windowMat = mat(glass ? "#243d50" : "#46545a", 0.35);
  const rows = Math.min(16, Math.floor(h / 2.4));
  const cols = Math.min(5, Math.max(2, Math.floor(w / 3.2)));
  const windowWidth = Math.min(0.9, w / (cols + 1));
  const windows = new THREE.InstancedMesh(
    new THREE.BoxGeometry(windowWidth, 1.1, 0.055),
    windowMat,
    rows * cols
  );
  const dummy = new THREE.Object3D();
  let index = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x - w * 0.42 + c * (w * 0.84 / Math.max(1, cols - 1));
      dummy.position.set(wx, 1.75 + r * 2.25, z + d / 2 + 0.02);
      dummy.updateMatrix();
      windows.setMatrixAt(index++, dummy.matrix);
    }
  }
  windows.instanceMatrix.needsUpdate = true;
  scene.add(windows);
  const trim = mat(glass ? "#aebdc4" : "#d7cbb7", 0.72);
  const dark = mat("#182b38", 0.34);
  box(scene, x, 0.25, z + d / 2 + 0.11, w * 0.82, 0.22, 0.18, trim);
  box(scene, x, h - 0.22, z + d / 2 + 0.11, w * 0.92, 0.18, 0.18, trim);
  box(scene, x - w * 0.28, 0.05, z + d / 2 + 0.16, w * 0.22, 2.25, 0.12, dark);
  box(scene, x - w * 0.28, 2.25, z + d / 2 + 0.28, w * 0.38, 0.16, 0.7, trim);
  if (h > 35) {
    for (let level = 5; level < h; level += 5) box(scene, x, level, z + d / 2 + 0.09, w * 0.96, 0.09, 0.12, trim);
    for (let fin = -1; fin <= 1; fin++) box(scene, x + fin * w * 0.32, 0.4, z + d / 2 + 0.12, 0.12, h - 0.8, 0.16, trim);
  }
}

function tree(scene, x, z, scale = 1) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * scale, 0.2 * scale, 2 * scale, 6), mat("#59412e"));
  trunk.position.set(x, scale, z); scene.add(trunk);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1.05 * scale, 7, 6), mat("#416447"));
  crown.position.set(x, 2.35 * scale, z); scene.add(crown);
}

export function buildLagosDistrict(scene) {
  const grass = mat("#68745d"), asphalt = mat("#343b40"), concrete = mat("#aaa79e");
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), grass);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.1; scene.add(ground);
  box(scene, 0, 0, 0, 190, 0.08, 15, asphalt);
  box(scene, 0, 0.01, 9.2, 190, 0.16, 3.2, concrete);
  box(scene, 0, 0.01, -9.2, 190, 0.16, 3.2, concrete);
  const lane = mat("#d9d3bd");
  for (let x = -88; x <= 88; x += 12) box(scene, x, 0.045, 0, 5.1, 0.025, 0.14, lane);

  const low = [
    [-18,19,11,9,10,"#c9b18c"],[-3,22,9,10,14,"#b9a58c"],[14,19,12,9,11,"#d0c2a6"],[32,22,13,10,15,"#c5b69a"],
    [-25,-20,13,10,12,"#c5ad8a"],[-6,-22,10,11,14,"#d1c2a4"],[13,-20,12,9,11,"#bca88c"],[32,-22,14,11,16,"#c8b99b"]
  ];
  for (const [x,z,w,d,h,c] of low) building(scene,x,z,w,d,h,c);
  // Distant high-rise skyline: a larger international city silhouette.
  const towers = [
    [-82,50,12,12,48],[-64,58,13,13,66],[-45,53,11,12,38],[-27,63,15,14,82],
    [-7,58,12,12,56],[14,65,16,14,94],[36,56,13,13,70],[57,62,15,14,88],[79,52,12,12,52]
  ];
  for (let i=0;i<towers.length;i++) {
    const [x,z,w,d,h]=towers[i];
    building(scene,x,z,w,d,h,i%2 ? "#778994" : "#9b9b91",true);
    if (i%3===1) box(scene,x,h,z,w*0.42,2,d*0.42,mat("#536675"));
  }
  for (let x=-42;x<=42;x+=14) { tree(scene,x,11.5,0.9); tree(scene,x+5,-11.5,0.82); }
  const poleMat=mat("#3a4248",0.58), lampMat=mat("#f6e4b5",0.35);
  for(let x=-42;x<=42;x+=21) {
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.09,5.6,7),poleMat);
    pole.position.set(x,2.8,7.4); scene.add(pole);
    box(scene,x+0.55,5.45,7.4,1.15,0.09,0.16,poleMat);
    const lamp=new THREE.Mesh(new THREE.BoxGeometry(0.48,0.14,0.34),lampMat);
    lamp.position.set(x+1.02,5.35,7.4); scene.add(lamp);
    const pole2=pole.clone(); pole2.position.z=-7.4; scene.add(pole2);
  }
}

function makeCar(color, x, z, direction) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.8,0.85,1.75),mat(color,0.42));
  body.position.y=0.75; group.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9,0.8,1.5),mat("#9bb5c3",0.28));
  cabin.position.set(-0.15,1.48,0); group.add(cabin);
  const wheelMat=mat("#171b20");
  const wheels=[];
  for (const wx of [-1.25,1.25]) for (const wz of [-0.88,0.88]) {
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.38,0.38,0.2,8),wheelMat);
    wheel.rotation.x=Math.PI/2; wheel.position.set(wx,0.42,wz); group.add(wheel); wheels.push(wheel);
  }
  group.position.set(x,0,z); group.userData.direction=direction; group.userData.wheels=wheels;
  return group;
}

function makePedestrian(x,z,index) {
  const group=new THREE.Group();
  const skin=mat(index%2 ? "#805638" : "#a56f4d"), shirt=mat(["#d6dce0","#b56c36","#365b75","#6a8064"][index%4]);
  const trousers=mat("#27313b"), limbGeo=new THREE.CapsuleGeometry(0.105,0.55,2,5);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(0.27,0.55,3,7),shirt); torso.position.y=1.22; group.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.19,8,7),skin); head.position.y=1.92; group.add(head);
  const legs=[],arms=[];
  for(const side of [-1,1]) {
    const leg=new THREE.Mesh(limbGeo,trousers); leg.position.set(side*0.13,0.48,0); group.add(leg); legs.push(leg);
    const arm=new THREE.Mesh(limbGeo,shirt); arm.scale.set(0.72,0.82,0.72); arm.position.set(side*0.34,1.25,0); group.add(arm); arms.push(arm);
  }
  group.userData.legs=legs; group.userData.arms=arms; group.userData.phase=index*0.9;
  group.position.set(x,0,z);
  return group;
}

export function createCityLife(scene) {
  const cars=[];
  const colors=["#d8dce0","#1e3348","#b74c35","#d2a33c"];
  for(let i=0;i<4;i++) {
    const direction=i%2===0?1:-1;
    const car=makeCar(colors[i],-68+i*38,direction===1?-4:4,direction);
    scene.add(car); cars.push(car);
  }
  const people=[];
  for(let i=0;i<8;i++) {
    const side=i%2===0?1:-1;
    const ped=makePedestrian(-34+Math.floor(i/2)*18,side*9.2,i);
    ped.userData.direction=i%3===0?-1:1;
    scene.add(ped); people.push(ped);
  }
  return (dt, elapsed) => {
    for(const car of cars) {
      car.position.x += car.userData.direction * dt * 8.5;
      for(const wheel of car.userData.wheels) wheel.rotation.z += dt * 12 * car.userData.direction;
      if(car.position.x>94) car.position.x=-94;
      if(car.position.x< -94) car.position.x=94;
    }
    for(const ped of people) {
      ped.position.x += ped.userData.direction * dt * 0.8;
      if(ped.position.x>48) ped.position.x=-48;
      if(ped.position.x< -48) ped.position.x=48;
      const swing=Math.sin(elapsed*5+ped.userData.phase)*0.35;
      ped.userData.legs[0].rotation.x=swing;
      ped.userData.legs[1].rotation.x=-swing;
      ped.userData.arms[0].rotation.x=-swing*0.65;
      ped.userData.arms[1].rotation.x=swing*0.65;
    }
  };
}

export function createWeatherParticles(scene) {
  const count=420, positions=new Float32Array(count*3);
  for(let i=0;i<count;i++) {
    positions[i*3]=(Math.random()-0.5)*90;
    positions[i*3+1]=Math.random()*28+2;
    positions[i*3+2]=(Math.random()-0.5)*90;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const points=new THREE.Points(geometry,new THREE.PointsMaterial({color:"#c9dce8",size:0.11,transparent:true,opacity:0}));
  scene.add(points); return points;
}
