import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export function createCombat(scene,camera,player,env,onChange){
 const state={health:100,ammo:30,reserve:120,reload:0,cooldown:0,dead:false}, enemies=[],ray=new THREE.Raycaster();
 const obstacles=player.boxes;let guard=null;new GLTFLoader().load('./assets/guard.glb',g=>{guard=g.scene;for(const e of enemies)decorate(e.mesh);},undefined,()=>{});function decorate(mesh){if(!guard||mesh.children.length)return;const visual=guard.clone(true);const box=new THREE.Box3().setFromObject(visual);visual.position.y=-.82-box.min.y;mesh.add(visual);mesh.material.visible=false;}
 function clear(a,b){const d=b.clone().sub(a),length=d.length();const r=new THREE.Ray(a,d.normalize());return !obstacles.some(box=>{const hit=r.intersectBox(box,new THREE.Vector3());return hit&&hit.distanceTo(a)<length;});}
 function spawn(x,z){const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(.32,1,4,8),new THREE.MeshStandardMaterial({color:0x59636a}));mesh.position.set(x,env.height(x,z)+.82,z);scene.add(mesh);decorate(mesh);enemies.push({mesh,hp:100,cooldown:1});}
 function fire(){if(state.dead||state.reload||state.cooldown||!state.ammo)return false;state.ammo--;state.cooldown=.16;ray.setFromCamera(new THREE.Vector2(),camera);const hits=ray.intersectObjects(enemies.filter(e=>e.hp>0).map(e=>e.mesh));if(hits.length&&clear(camera.position,hits[0].point)){const e=enemies.find(e=>e.mesh===hits[0].object);e.hp-=34;if(e.hp<=0)scene.remove(e.mesh);}onChange?.(state);return true;}
 function reload(){if(!state.dead&&!state.reload&&state.ammo<30&&state.reserve)state.reload=1.8;}
 function update(dt){if(state.dead)return;state.cooldown=Math.max(0,state.cooldown-dt);if(state.reload){state.reload=Math.max(0,state.reload-dt);if(!state.reload){const n=Math.min(30-state.ammo,state.reserve);state.ammo+=n;state.reserve-=n;onChange?.(state);}}
 for(const e of enemies){if(e.hp<=0)continue;const p=e.mesh.position,d=camera.position.clone().sub(p),dist=d.length();if(dist>28||!clear(p,camera.position))continue;e.cooldown-=dt;e.mesh.rotation.y=Math.atan2(d.x,d.z);if(dist>7){d.y=0;d.normalize();const x=p.x+d.x*dt*1.5,z=p.z+d.z*dt*1.5;if(!obstacles.some(b=>b.containsPoint(new THREE.Vector3(x,p.y,z)))){p.x=x;p.z=z;p.y=env.height(x,z)+.82;}}else if(e.cooldown<=0){e.cooldown=1.3;state.health=Math.max(0,state.health-8);state.dead=state.health===0;onChange?.(state);}}
 }
 function reset(){for(const e of enemies)scene.remove(e.mesh);enemies.length=0;Object.assign(state,{health:100,ammo:30,reserve:120,reload:0,cooldown:0,dead:false});onChange?.(state);}
 return {state,spawn,fire,reload,update,reset};
}
