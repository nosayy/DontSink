import * as T from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
export function createHazardVisuals(scene){
 const group=new T.Group();scene.add(group);
 const rock=new T.DodecahedronGeometry(1,0),box=new T.BoxGeometry(1,1,1);
 const mats={reef:new T.MeshStandardMaterial({color:0x62685f,roughness:1}),shoal:new T.MeshStandardMaterial({color:0x9b9473,roughness:1}),container:new T.MeshStandardMaterial({color:0x9d5035,roughness:.8}),wreckage:new T.MeshStandardMaterial({color:0x69513a,roughness:1})};
 function secretMountain(){const g=new T.Group();const stone=new T.MeshStandardMaterial({color:0x687485,roughness:1}),screen=new T.MeshStandardMaterial({color:0x82966a,roughness:.9}),keys=new T.MeshStandardMaterial({color:0xa2a8ad,roughness:1});function part(x,y,z,w,h,d,mat){const m=new T.Mesh(box,mat);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);}part(0,8,0,9,20,5,stone);part(0,13,2.55,6.6,5, .25,screen);for(let i=0;i<12;i++)part((i%3-1)*2,8-Math.floor(i/3)*1.6,2.7,1.5,.9,.45,keys);return g;}
 const buoys=new Map();const buoyBody=new T.CylinderGeometry(.35,.65,1.3,12),buoyLamp=new T.SphereGeometry(.19,8,6),buoyMat=new T.MeshStandardMaterial({color:0xe6a43b,roughness:.7}),lampMat=new T.MeshBasicMaterial({color:0xffe6a0});const meshes=new Map();const ringGeo=new T.RingGeometry(.88,1,24);const ringMat=new T.MeshBasicMaterial({color:0xd9e9df,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false});
 return {update(items,east,north,elapsed,active,visibility=150,route=[],waypoint=0){
 group.visible=active;if(!active)return;for(let i=0;i<route.length;i++){const point=route[i];let buoy=buoys.get(i);if(!buoy){buoy=new T.Group();const body=new T.Mesh(buoyBody,buoyMat),lamp=new T.Mesh(buoyLamp,lampMat);lamp.position.y=.9;buoy.add(body,lamp);group.add(buoy);buoys.set(i,buoy);}const dx=point.east-east,dz=north-point.north;buoy.visible=i>=waypoint&&Math.hypot(dx,dz)<Math.max(20,Math.min(150,visibility));if(buoy.visible){buoy.position.set(dx,-.15+Math.sin(elapsed*1.6+i)*.15,dz);buoy.rotation.z=Math.sin(elapsed+i)*.09;buoy.children[1].visible=(elapsed+i*.3)%2<.65;}}for(const [i,buoy] of buoys)if(i>=route.length)buoy.visible=false;
 const ids=new Set(items.map(h=>h.id));
 for(const [id,m] of meshes)if(!ids.has(id)){group.remove(m);meshes.delete(id);}
 for(const h of items){
 let m=meshes.get(h.id);const floating=h.kind==="container"||h.kind==="wreckage";
 if(h.id==='secret-3310'){if(!m){m=secretMountain();group.add(m);meshes.set(h.id,m);}const dx=h.east-east,dz=north-h.north;m.visible=Math.hypot(dx,dz)<Math.max(20,Math.min(150,visibility));m.position.set(dx,-.5,dz);continue;}
 if(!m){m=new T.Group();const body=new T.Mesh(floating?box:rock,mats[h.kind]||mats.reef);m.add(body);const ring=new T.Mesh(ringGeo,ringMat);ring.rotation.x=-Math.PI/2;m.add(ring);group.add(m);meshes.set(h.id,m);}
 const dx=h.east-east,dz=north-h.north;
 m.visible=Number.isFinite(dx)&&Number.isFinite(dz)&&Math.hypot(dx,dz)<Math.max(20,Math.min(150,visibility));
 if(!m.visible)continue;
 const radius=h.radius||1;
 m.position.set(dx,0,dz);const [body,ring]=m.children;body.position.y=floating?-.25+Math.sin(elapsed*1.5+(h.phase||0))*.16:h.kind==='shoal'?-.85:-.65;body.scale.set(radius,floating?.85:h.kind==='shoal'?.45:2.1,radius*.85);body.rotation.y=h.phase||0;body.rotation.z=floating?Math.sin(elapsed*.8+(h.phase||0))*.08:0;ring.position.y=-.42;ring.scale.setScalar(radius*1.1);ring.visible=!floating;
 }
 }};
}
