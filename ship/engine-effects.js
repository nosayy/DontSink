import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function createEngineEffects(parent){
 const group=new T.Group();group.position.set(2.95,1.28,4.1);parent.add(group);
 const geometry=new T.SphereGeometry(.12,6,4);const particles=[];
 for(let i=0;i<12;i++){const material=new T.MeshBasicMaterial({color:0x69757a,transparent:true,opacity:0,depthWrite:false});const mesh=new T.Mesh(geometry,material);group.add(mesh);particles.push(mesh);}
 return {update({elapsed,engine,engineTemp,throttle,fuel,running,ended}){const active=running&&!ended&&fuel>0&&engine>0&&throttle>0;group.visible=active;if(!active)return;const severity=Math.max(0,Math.min(1,Math.max((engineTemp-75)/50,(100-engine)/100)));const count=severity>.5?12:5;for(let i=0;i<particles.length;i++){const p=particles[i];p.visible=i<count;if(!p.visible)continue;const phase=(elapsed*(.65+throttle*.65)+i/count)%1;p.position.set(Math.sin(i*2.4+phase*2)*phase*.22,phase*(.5+severity*.7),phase*.45);p.scale.setScalar(.45+phase*2);p.material.opacity=(1-phase)*(.12+severity*.3);}}};
}
