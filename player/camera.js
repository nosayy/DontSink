import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const position=new T.Vector3();
export function updateCamera(camera,boat,{x,z,swimming,elapsed,below,jumpHeight,pitch,yaw}){
camera.position.copy(boat.localToWorld(position.set(x,swimming?-.35+Math.sin(elapsed*3)*.08:1.65+(below?-5:jumpHeight),z)));camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);camera.quaternion.premultiply(boat.quaternion);
}
