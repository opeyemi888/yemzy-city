import * as THREE from "three";

const mat=(color,roughness=0.88)=>new THREE.MeshStandardMaterial({color,roughness});

// Lightweight, repeatable surface grain: adds material variation without large image downloads.
function makeNoiseTexture(seed=1){
  const size=128,data=new Uint8Array(size*size*4);
  let state=seed>>>0;
  for(let i=0;i<size*size;i++){
    state=(state*1664525+1013904223)>>>0;
    const value=214+Math.floor((state/4294967296)*42);
    const offset=i*4;
    data[offset]=value;data[offset+1]=value;data[offset+2]=value;data[offset+3]=255;
  }
  const texture=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
  texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
  return texture;
}
const facadeGrain=makeNoiseTexture(17),roadGrain=makeNoiseTexture(31);
const sidewalkGrain=makeNoiseTexture(53),groundGrain=makeNoiseTexture(79);
function texturedMat(color,texture,roughness,repeatX=1,repeatY=1){
  const map=texture.clone();map.repeat.set(repeatX,repeatY);map.needsUpdate=true;
  return new THREE.MeshStandardMaterial({color,roughness,map});
}

// Load a real CC0 asphalt surface from Poly Haven; the generated grain above remains
// as a local fallback if the external image cannot be reached.
function applyExternalTexture(material,url,repeatX=1,repeatY=1){
  const loader=new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");
  loader.load(url,texture=>{
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.wrapS=THREE.RepeatWrapping;
    texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(repeatX,repeatY);
    texture.anisotropy=4;
    texture.needsUpdate=true;
    material.map=texture;
    material.needsUpdate=true;
  },undefined,()=>{});
}
const solidBuildingFootprints=[];
function box(scene,x,y,z,w,h,d,material){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y+h/2,z); scene.add(mesh); return mesh;
}

function addMetropolitanStreetDetails(scene){
  const curb=mat("#777d7c",0.94),paint=mat("#e3e1d8",0.82);
  const signalHousing=mat("#20272a",0.7);
  const red=mat("#c94b3e",0.32),amber=mat("#e5b64c",0.32),green=mat("#4f9b70",0.32);
  // Raised kerbs separate carriageways from pedestrian pavements.
  for(const z of [-30,0,30]){
    box(scene,0,0.035,z+6.48,270,0.16,0.22,curb);
    box(scene,0,0.035,z-6.48,270,0.16,0.22,curb);
  }
  for(const x of [-65,65]){
    box(scene,x+6.48,0.035,0,0.22,0.16,150,curb);
    box(scene,x-6.48,0.035,0,0.22,0.16,150,curb);
  }
  // Zebra crossings at the six major junctions.
  for(const roadZ of [-30,0,30])for(const junctionX of [-65,65]){
    for(let i=-5;i<=5;i++){
      box(scene,junctionX-8.1,0.055,roadZ+i*1.05,0.72,0.025,0.68,paint);
      box(scene,junctionX+8.1,0.055,roadZ+i*1.05,0.72,0.025,0.68,paint);
    }
    box(scene,junctionX-11.2,0.055,roadZ,0.16,0.025,10.8,paint);
    box(scene,junctionX+11.2,0.055,roadZ,0.16,0.025,10.8,paint);
  }
  for(const roadX of [-65,65])for(const junctionZ of [-30,0,30]){
    for(let i=-5;i<=5;i++){
      box(scene,roadX+i*1.05,0.055,junctionZ-8.1,0.68,0.025,0.72,paint);
      box(scene,roadX+i*1.05,0.055,junctionZ+8.1,0.68,0.025,0.72,paint);
    }
    box(scene,roadX,0.055,junctionZ-11.2,10.8,0.025,0.16,paint);
    box(scene,roadX,0.055,junctionZ+11.2,10.8,0.025,0.16,paint);
  }
  // Compact traffic signal assemblies give junctions a recognisable city layout.
  for(const z of [-30,0,30])for(const x of [-65,65]){
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.1,5.4,7),signalHousing);
    pole.position.set(x+7.1,2.7,z+7.1);scene.add(pole);
    box(scene,x+7.1,5.05,z+7.1,0.48,1.05,0.42,signalHousing);
    for(const [i,lens] of [red,amber,green].entries()){
      const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.115,8,6),lens);
      bulb.position.set(x+7.1,5.37-i*0.32,z+7.33);scene.add(bulb);
    }
  }
}
function building(scene,x,z,w,d,h,color,glass=false){
  solidBuildingFootprints.push({x,z,halfW:w/2+0.65,halfD:d/2+0.65});
  const wall=texturedMat(color,facadeGrain,glass?0.38:0.9,Math.max(1,w/5),Math.max(1,h/5));
  box(scene,x,0,z,w,h,d,wall);
  box(scene,x,h,z,w+0.35,0.25,d+0.35,mat("#4c5962"));
  const windowMat=mat(glass?"#243d50":"#46545a",0.35);
  const rows=Math.min(18,Math.floor(h/2.4)),cols=Math.min(6,Math.max(2,Math.floor(w/3.2)));
  const winW=Math.min(0.9,w/(cols+1));
  const windows=new THREE.InstancedMesh(new THREE.BoxGeometry(winW,1.1,0.055),windowMat,rows*cols);
  const dummy=new THREE.Object3D(); let index=0;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const wx=x-w*0.42+c*(w*0.84/Math.max(1,cols-1));
    dummy.position.set(wx,1.75+r*2.25,z+d/2+0.035); dummy.updateMatrix(); windows.setMatrixAt(index++,dummy.matrix);
  }
  windows.instanceMatrix.needsUpdate=true; scene.add(windows);
  const trim=mat(glass?"#aebdc4":"#d7cbb7",0.72);
  box(scene,x,0.25,z+d/2+0.11,w*0.82,0.22,0.18,trim);
  box(scene,x,h-0.22,z+d/2+0.11,w*0.92,0.18,0.18,trim);
  if(h>28){
    for(let level=5;level<h;level+=5)box(scene,x,level,z+d/2+0.09,w*0.96,0.09,0.12,trim);
    for(let fin=-1;fin<=1;fin++)box(scene,x+fin*w*0.32,0.4,z+d/2+0.12,0.12,h-0.8,0.16,trim);
  }
}
function tree(scene,x,z,s=1){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.13*s,0.2*s,2*s,7),mat("#59412e"));
  trunk.position.set(x,s,z);scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.05*s,8,7),mat("#416447"));
  crown.position.set(x,2.35*s,z);scene.add(crown);
}
function makeCar(color,x,z,direction){
  const group=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(3.8,0.85,1.75),mat(color,0.42));body.position.y=0.75;group.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.9,0.8,1.5),mat("#9bb5c3",0.28));cabin.position.set(-0.15,1.48,0);group.add(cabin);
  const wheels=[],wheelMat=mat("#171b20");
  for(const wx of [-1.25,1.25])for(const wz of [-0.88,0.88]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.38,0.38,0.2,9),wheelMat);
    wheel.rotation.x=Math.PI/2;wheel.position.set(wx,0.42,wz);group.add(wheel);wheels.push(wheel);
  }
  group.position.set(x,0,z);group.userData={direction,wheels};return group;
}
function makePedestrian(x,z,index){
  const group=new THREE.Group(),skin=mat(index%2?"#805638":"#a56f4d");
  const shirt=mat(["#d6dce0","#b56c36","#365b75","#6a8064"][index%4]),pants=mat("#27313b");
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(0.27,0.55,3,7),shirt);torso.position.y=1.22;group.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.19,10,8),skin);head.position.y=1.92;group.add(head);
  const legs=[],arms=[];
  for(const side of [-1,1]){
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(0.105,0.55,2,6),pants);leg.position.set(side*0.13,0.48,0);group.add(leg);legs.push(leg);
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.075,0.45,2,6),shirt);arm.position.set(side*0.34,1.25,0);group.add(arm);arms.push(arm);
  }
  group.userData={legs,arms,phase:index*0.9,direction:index%3===0?-1:1};group.position.set(x,0,z);return group;
}

export function buildLagosDistrict(scene){
  solidBuildingFootprints.length=0;
  const grass=texturedMat("#68745d",groundGrain,0.98,18,12),asphalt=texturedMat("#343b40",roadGrain,0.96,24,2),concrete=texturedMat("#aaa79e",sidewalkGrain,0.95,18,2),lane=mat("#d9d3bd");
  applyExternalTexture(asphalt,"https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_02/asphalt_02_diff_1k.jpg",24,2);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(280,190),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-0.1;scene.add(ground);
  // Three broad east-west roads and two cross-city connectors create a walkable district grid.
  for(const z of [-30,0,30]){
    box(scene,0,0,z,270,0.09,13,asphalt);
    box(scene,0,0.01,z+8.2,270,0.16,3.2,concrete);
    box(scene,0,0.01,z-8.2,270,0.16,3.2,concrete);
    for(let x=-130;x<=130;x+=13)box(scene,x,0.05,z,5.5,0.025,0.14,lane);
  }
  for(const x of [-65,65]){
    box(scene,x,0,0,13,0.09,150,asphalt);
    box(scene,x+8.2,0.01,0,3.2,0.16,150,concrete);
    box(scene,x-8.2,0.01,0,3.2,0.16,150,concrete);
    for(let z=-70;z<=70;z+=13)box(scene,x,0.05,z,0.14,0.025,5.5,lane);
  }
  addMetropolitanStreetDetails(scene);
  const lowColors=["#c9b18c","#b9a58c","#d0c2a6","#c5b69a","#c5ad8a","#d1c2a4","#bca88c","#c8b99b"];
  let n=0;
  // Dense but low-cost procedural blocks around the street grid.
  for(let row=-2;row<=2;row++){
    for(let col=-5;col<=5;col++){
      const x=col*23+(row%2?4:0),z=row*29+(col%2?1:-1);
      if(Math.abs(x)<18&&Math.abs(z)<24)continue;
      if(Math.abs(x-15)<13&&Math.abs(z-18)<12)continue;
      if(Math.abs(x+20)<13&&Math.abs(z+18)<12)continue;
      const w=10+(n%3)*2,d=9+(n%2)*2,h=9+(n%5)*2;
      building(scene,x,z,w,d,h,lowColors[n%lowColors.length]);n++;
    }
  }
  // Distant skyline on the north edge.
  const towers=[[-112,-67,14,15,52],[-86,-73,16,16,78],[-54,-70,13,15,48],[-22,-76,18,16,96],[14,-72,15,16,68],[47,-78,17,16,88],[82,-70,14,15,62],[112,-76,16,16,74]];
  towers.forEach(([x,z,w,d,h],i)=>building(scene,x,z,w,d,h,i%2?"#778994":"#9b9b91",true));
  for(let x=-120;x<=120;x+=16){tree(scene,x,11.2,0.82);tree(scene,x+7,-11.2,0.75);}
  for(let z=-55;z<=55;z+=15){tree(scene,-73,z,0.75);tree(scene,73,z,0.75);}
  const poleMat=mat("#3a4248",0.58),lampMat=mat("#f6e4b5",0.35);
  for(const z of [-7,23,-37])for(let x=-110;x<=110;x+=34){
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.09,5.6,7),poleMat);
    pole.position.set(x,2.8,z);scene.add(pole);
    box(scene,x+0.55,5.45,z,1.15,0.09,0.16,poleMat);
    const lamp=new THREE.Mesh(new THREE.BoxGeometry(0.48,0.14,0.34),lampMat);
    lamp.position.set(x+1.02,5.35,z);scene.add(lamp);
  }
}
export function createCityLife(scene){
  const cars=[],colors=["#d8dce0","#1e3348","#b74c35","#d2a33c","#f2f0e8","#536b50"];
  for(let i=0;i<colors.length;i++){
    const direction=i%2===0?1:-1,z=i<4?-4:26;
    const car=makeCar(colors[i],-112+i*42,z,direction);scene.add(car);cars.push(car);
  }
  const people=[];
  for(let i=0;i<18;i++){
    const side=i%2===0?1:-1;
    const ped=makePedestrian(-105+Math.floor(i/2)*24,side*8.2,i);
    scene.add(ped);people.push(ped);
  }
  const update=(dt,elapsed)=>{
    for(const car of cars){
      car.position.x+=car.userData.direction*dt*8.5;
      for(const wheel of car.userData.wheels)wheel.rotation.z+=dt*12*car.userData.direction;
      if(car.position.x>132)car.position.x=-132;if(car.position.x< -132)car.position.x=132;
    }
    for(const ped of people){
      ped.position.x+=ped.userData.direction*dt*0.8;
      if(ped.position.x>120)ped.position.x=-120;if(ped.position.x< -120)ped.position.x=120;
      const swing=Math.sin(elapsed*5+ped.userData.phase)*0.35;
      ped.userData.legs[0].rotation.x=swing;ped.userData.legs[1].rotation.x=-swing;
      ped.userData.arms[0].rotation.x=-swing*0.65;ped.userData.arms[1].rotation.x=swing*0.65;
    }
  };
  update.getNearbyPedestrian=(position)=>{
    let nearest=null,dist=Infinity;
    for(const ped of people){
      const d=Math.hypot(position.x-ped.position.x,position.z-ped.position.z);
      if(d<dist){dist=d;nearest=ped;}
    }
    return dist<3.4?nearest:null;
  };
  update.talkToNearbyPedestrian=(position)=>{
    const ped=update.getNearbyPedestrian(position);
    if(!ped)return "No one is close enough to talk to.";
    const lines=[
      "Good afternoon! Welcome to the neighbourhood.",
      "The city is growing fast. There is always something new to see.",
      "Have you visited Yemzy Market yet?",
      "Beautiful day, isn't it? Enjoy your time in the city.",
      "I'm just heading down the street. Maybe we'll meet again."
    ];
    const line=lines[Math.abs(Math.round(ped.userData.phase*10))%lines.length];
    return line;
  };
  return update;
}
export function createWeatherParticles(scene){
  const count=420,positions=new Float32Array(count*3);
  for(let i=0;i<count;i++){positions[i*3]=(Math.random()-0.5)*100;positions[i*3+1]=Math.random()*28+2;positions[i*3+2]=(Math.random()-0.5)*100;}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const points=new THREE.Points(geometry,new THREE.PointsMaterial({color:"#c9dce8",size:0.11,transparent:true,opacity:0}));
  scene.add(points);return points;
}

export function isBlockedPosition(x,z,radius=0.55){
  return solidBuildingFootprints.some(box =>
    Math.abs(x-box.x)<box.halfW+radius && Math.abs(z-box.z)<box.halfD+radius
  );
}
