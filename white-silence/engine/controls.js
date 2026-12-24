export class FPSControls {
 constructor(canvas, camera, joystick, knob) {
  Object.assign(this,{canvas,camera,joystick,knob,keys:new Set(),yaw:0,pitch:0,moveX:0,moveY:0,sensitivity:.0025,lookId:null,joyId:null,ads:false});
  camera.rotation.order='YXZ';
  window.addEventListener('keydown',e=>this.keys.add(e.code));
  window.addEventListener('keyup',e=>this.keys.delete(e.code));
  window.addEventListener('blur',()=>{this.keys.clear();this.moveX=this.moveY=0;this.joyId=this.lookId=null;this.knob.style.transform='';});
  canvas.addEventListener('click',()=>{if(matchMedia('(pointer:fine)').matches)canvas.requestPointerLock?.();});
  document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas)this.look(e.movementX,e.movementY);});
  canvas.style.touchAction=joystick.style.touchAction='none';
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||this.lookId!==null)return;this.lookId=e.pointerId;this.lastX=e.clientX;this.lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId!==this.lookId)return;this.look(e.clientX-this.lastX,e.clientY-this.lastY);this.lastX=e.clientX;this.lastY=e.clientY;});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(e.pointerId===this.lookId)this.lookId=null;});
  const move=e=>{const r=joystick.getBoundingClientRect(),rad=r.width*.4;let x=(e.clientX-r.left-r.width/2)/rad,y=(e.clientY-r.top-r.height/2)/rad;const m=Math.max(1,Math.hypot(x,y));this.moveX=x/m;this.moveY=-y/m;knob.style.transform='translate('+this.moveX*rad+'px,'+(-this.moveY*rad)+'px)';};
  joystick.addEventListener('pointerdown',e=>{if(this.joyId!==null)return;this.joyId=e.pointerId;joystick.setPointerCapture(e.pointerId);move(e);});
  joystick.addEventListener('pointermove',e=>{if(e.pointerId===this.joyId)move(e);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(type,e=>{if(e.pointerId===this.joyId){this.joyId=null;this.moveX=this.moveY=0;knob.style.transform='';}});
 }
 look(dx,dy){const s=this.sensitivity*(this.ads?.45:1);this.yaw-=dx*s;this.pitch=Math.max(-1.5,Math.min(1.5,this.pitch-dy*s));this.camera.rotation.set(this.pitch,this.yaw,0);}
 movement(){let x=this.moveX+Number(this.keys.has('KeyD'))-Number(this.keys.has('KeyA')),y=this.moveY+Number(this.keys.has('KeyW'))-Number(this.keys.has('KeyS'));const n=Math.max(1,Math.hypot(x,y));x/=n;y/=n;return {x:x*Math.cos(this.yaw)-y*Math.sin(this.yaw),z:-x*Math.sin(this.yaw)-y*Math.cos(this.yaw),sprint:this.keys.has('ShiftLeft'),crouch:this.keys.has('ControlLeft')};}
}
