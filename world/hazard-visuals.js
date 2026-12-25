import * as T from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
export function createHazardVisuals(scene){
 const group=new T.Group();scene.add(group);
 const rock=new T.DodecahedronGeometry(1,0),box=new T.BoxGeometry(1,1,1);
 const mats={reef:new T.MeshStandardMaterial({color:0x62685f,roughness:1}),shoal:new T.MeshStandardMaterial({color:0x9b9473,roughness:1}),container:new T.MeshStandardMaterial({color:0x9d5035,roughness:.8}),wreckage:new T.MeshStandardMaterial({color:0x69513a,roughness:1})};
 const meshes=new Map();const ringGeo=new T.RingGeometry(.88,1,24);const ringMat=new T.MeshBasicMaterial({color:0xd9e9df,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false});
 return {update(items,east,north,elapsed,active,visibility=150){
 group.visible=active;if(!active)return;
 const ids=new Set(items.map(h=>h.id));
 for(const [id,m] of meshes)if(!ids.has(id)){group.remove(m);meshes.delete(id);}
 for(const h of items){
 let m=meshes.get(h.id);const floating=h.kind==="container"||h.kind==="wreckage";
 if(!m){m=new T.Group();const body=new T.Mesh(floating?box:rock,mats[h.kind]||mats.reef);m.add(body);const ring=new T.Mesh(ringGeo,ringMat);ring.rotation.x=-Math.PI/2;m.add(ring);group.add(m);meshes.set(h.id,m);}
 const dx=h.east-east,dz=north-h.north;
 m.visible=Number.isFinite(dx)&&Number.isFinite(dz)&&Math.hypot(dx,dz)<Math.max(20,Math.min(150,visibility));
 if(!m.visible)continue;
 const radius=h.radius||1;
 m.position.set(dx,0,dz);const [body,ring]=m.children;body.position.y=floating?-.25+Math.sin(elapsed*1.5+(h.phase||0))*.16:h.kind==='shoal'?-.85:-.65;body.scale.set(radius,floating?.85:h.kind==='shoal'?.45:2.1,radius*.85);body.rotation.y=h.phase||0;body.rotation.z=floating?Math.sin(elapsed*.8+(h.phase||0))*.08:0;ring.position.y=-.42;ring.scale.setScalar(radius*1.1);ring.visible=!floating;
 }
 }};
}
