import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export function height(x,z){
 const d=Math.hypot(x,z+10), edge=THREE.MathUtils.smoothstep(d,25,95);
 return edge*(3*Math.sin(x*.043)*Math.cos(z*.052)+8*Math.pow(Math.abs(Math.sin(x*.018+z*.024)),3))+ .12*Math.sin(x*.3)*Math.sin(z*.24);
}
function texture(seed,base,variation){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),im=ctx.createImageData(256,256);
 let s=seed;const rand=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,n=(rand()-.5)*variation+Math.sin(x*.08)*Math.cos(y*.07)*variation*.4;for(let k=0;k<3;k++)im.data[i+k]=Math.max(0,Math.min(255,base[k]+n));im.data[i+3]=255;}
 ctx.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
export function createEnvironment(scene,renderer){
 scene.background=new THREE.Color(0x9cabbc);scene.fog=new THREE.FogExp2(0x9cabbc,.008);
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 scene.add(new THREE.HemisphereLight(0xdceaff,0x647183,2.1));
 const sun=new THREE.DirectionalLight(0xffe4c8,2.5);sun.position.set(-40,60,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:150});sun.shadow.bias=-.0003;scene.add(sun);
 const map=texture(23,[219,228,235],35);map.colorSpace=THREE.SRGBColorSpace;map.repeat.set(65,65);
 const bump=texture(17,[128,128,128],85);bump.repeat.copy(map.repeat);
 const g=new THREE.PlaneGeometry(360,360,180,180);g.rotateX(-Math.PI/2);
 const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)));g.computeVertexNormals();
 const terrain=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map,bumpMap:bump,bumpScale:.11,roughness:.92}));terrain.receiveShadow=true;scene.add(terrain);
 const snowGeo=new THREE.BufferGeometry(),count=1800,positions=new Float32Array(count*3);
 for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*100;positions[i*3+1]=Math.random()*30;positions[i*3+2]=(Math.random()-.5)*100;}
 snowGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:.075,transparent:true,opacity:.65,depthWrite:false}));scene.add(snow);
 return {height,update(dt){for(let i=0;i<count;i++){positions[i*3]+=dt*1.6;positions[i*3+1]-=dt*1.1;if(positions[i*3]>50)positions[i*3]-=100;if(positions[i*3+1]<0)positions[i*3+1]+=30;}snowGeo.attributes.position.needsUpdate=true;}};
}
export async function loadStation(scene,base='./assets/'){
 const loader=new GLTFLoader(),results=await Promise.allSettled(['station','props'].map(async name=>{
 const {scene:model}=await loader.loadAsync(base+name+'.glb');
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(model);return model;
 }));return results;
}
