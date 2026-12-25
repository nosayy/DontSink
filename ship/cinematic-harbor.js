// Temporary harbor scenery for cinematic shots only.
export function createCinematicHarbor(T){
 const root=new T.Group();
 const materials=[0x747c80,0x76583c,0x293d49,0xc0a16c,0x9b4435].map(color=>new T.MeshStandardMaterial({color,roughness:.85}));
 function box(w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),materials[m]);o.position.set(x,y,z);root.add(o);return o;}
 box(12,1.8,65,13,-.65,5,0);
 box(3,.22,50,5.5,.3,5,1);
 for(let i=0;i<12;i++){const z=-20+i*4.5;box(.32,2.4,.32,4.2,-.25,z,1);box(.45,.25,.45,6.6,.65,z,2);}
 for(let i=0;i<4;i++){const z=-17+i*13;box(8,5,9,15,2.7,z,2);box(8.5,.35,9.5,15,5.4,z,0);box(3,3.2,.12,10.94,1.9,z,1);}
 for(let i=0;i<7;i++)box(1.1,1.1,1.1,8+(i%2)*1.3,.8,-9+Math.floor(i/2)*1.4,3);
 box(.6,9,.6,9,4.5,-25,4);box(8,.4,.4,6,9,-25,4);box(.12,4,.12,2.3,7,-25,2);
 root.visible=false;
 return {root,update(kind,t){root.visible=kind==="intro"?t<35:t<20;root.position.z=kind==="intro"?Math.max(0,t-20)*1.8:Math.max(0,20-t)*1.1;},dispose(){root.traverse(o=>o.geometry?.dispose());materials.forEach(m=>m.dispose());root.removeFromParent();}};
}
