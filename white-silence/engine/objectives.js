import * as THREE from 'three';
const locations=[[0,10],[-5,8],[5,8],[-12,12],[12,12],[0,24]];
export function createObjectives(scene,env,campaign,ui){
 const group=new THREE.Group();scene.add(group);let targets=[];
 function refresh(){for(const o of targets){group.remove(o.mesh);o.mesh.geometry.dispose();o.mesh.material.dispose();}targets=[];
 if(campaign.state.complete)return;
 const [x,z]=locations[campaign.state.chapter],step=campaign.state.step;
 function add(id,x,z,hidden=false){const mesh=new THREE.Mesh(new THREE.BoxGeometry(.55,.45,.4),new THREE.MeshStandardMaterial({color:hidden?0x555d61:0x526c78,emissive:hidden?0:0x167e9a,emissiveIntensity:.45}));mesh.position.set(x,env.height(x,z)+.65,z);group.add(mesh);targets.push({id,mesh,hidden});}
 add(campaign.objective[0],x+step*2,z);if(campaign.clue)add('clue',x+step*2+3,z+2,true);const id='intel-'+campaign.state.chapter;if(!campaign.state.intel.includes(id))add(id,x-3,z+4,true);
 }
 function nearest(player){return targets.filter(t=>Math.hypot(t.mesh.position.x-player.position.x,t.mesh.position.z-player.position.z)<2.2).sort((a,b)=>a.mesh.position.distanceTo(player.position)-b.mesh.position.distanceTo(player.position))[0];}
 function interact(player){const t=nearest(player);if(!t||ui.blocked)return;if(t.id==='clue'){ui.say(campaign.clue);return;}if(t.hidden){campaign.discover(t.id);ui.say('Recovered classified intelligence: Meridian activity confirmed.');refresh();return;}const chapter=campaign.state.chapter;const result=campaign.interact(t.id);if(result==='puzzle'){ui.puzzle();return;}if(result){refresh();if(chapter!==campaign.state.chapter)ui.cinematic();else ui.say(campaign.objective?.[2]||'Transmission complete.');}}
 refresh();return {refresh,nearest,interact};
}
