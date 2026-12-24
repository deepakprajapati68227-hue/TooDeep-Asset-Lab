import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export async function createPresentation(scene,camera){
 const root=new THREE.Group();camera.add(root);scene.add(camera);let kick=0,phase=0,ctx=null,model=null;
 try{model=(await new GLTFLoader().loadAsync('./assets/weapon.glb')).scene;root.add(model);model.rotation.y=Math.PI;}catch(e){console.warn('Weapon asset unavailable',e);}
 function audio(){if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx;}
 function noise(duration,volume,frequency){const a=audio(),b=a.createBuffer(1,Math.ceil(a.sampleRate*duration),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/d.length*6);const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=b;f.type='lowpass';f.frequency.value=frequency;g.gain.value=volume;src.connect(f).connect(g).connect(a.destination);src.start();}
 function shot(){kick=.09;noise(.16,.18,1800);}
 function reload(){noise(.24,.06,900);}
 function update(dt,moving,ads,reloading){phase+=dt*(moving?9:2);kick*=Math.exp(-dt*16);const x=ads?0:.25,y=reloading?-.55:ads?-.17:-.28;root.position.x=THREE.MathUtils.lerp(root.position.x,x,1-Math.exp(-dt*12));root.position.y=THREE.MathUtils.lerp(root.position.y,y+Math.sin(phase)*.008,1-Math.exp(-dt*12));root.position.z=-.6+kick;root.rotation.x=kick*2+(reloading?.4:0);}
 return {shot,reload,update,audio};
}
