// Temporary harbor scenery for cinematic shots only.
export function createCinematicHarbor(T){
 const root=new T.Group();
 const materials=[0x747c80,0x76583c,0x293d49,0xc0a16c,0x9b4435,0x18272e,0x8db4c4,0xe5bd66,0x52636b].map(color=>new T.MeshStandardMaterial({color,roughness:.85}));
 function box(w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),materials[m]);o.position.set(x,y,z);root.add(o);return o;}
 box(12,1.8,65,13,-.65,5,0);
 box(3,.22,50,5.5,.3,5,1);
 for(let i=0;i<100;i++)box(2.94,.035,.025,5.5,.425,-19.75+i*.5,5);
 const gang=box(1.7,.12,1.3,3.8,.34,2.4,8);gang.rotation.z=.08;
 for(const z of [1.75,3.05]){box(1.7,.07,.07,3.8,1.03,z,8);for(const x of [3.05,4.55])box(.06,.72,.06,x,.69,z,8);}
 for(let i=0;i<10;i++){const z=-18+i*5;box(.14,3.7,.14,7.6,2.2,z,5);box(.65,.12,.16,7.35,4,z,5);box(.35,.09,.24,7.08,3.92,z,7);box(.5,.3,.5,4.3,.57,z,5);}
 for(let i=0;i<4;i++){const z=-17+i*13;for(let j=0;j<3;j++){box(.08,.85,1.35,10.94,3.65,z-3+j*3,6);box(.12,.06,1.5,10.88,3.2,z-3+j*3,5);}for(let j=0;j<7;j++)box(.1,2.8,.045,10.85,1.9,z-1.3+j*.43,5);}
 for(let i=0;i<6;i++){const z=12+i*2.7;box(2.4,2.35,2.5,8.5,1.58,z,i%2?4:8);for(let j=0;j<9;j++)box(.045,2.15,.06,7.28,1.58,z-1.05+j*.26,5);}
 for(let i=0;i<5;i++){const z=-25+i*12;box(.12,.07,2.8,7.8,.3,z,7);}
 
 for(let i=0;i<12;i++){const z=-20+i*4.5;box(.32,2.4,.32,4.2,-.25,z,1);box(.45,.25,.45,6.6,.65,z,2);}
 for(let i=0;i<4;i++){const z=-17+i*13;box(8,5,9,15,2.7,z,2);box(8.5,.35,9.5,15,5.4,z,0);box(3,3.2,.12,10.94,1.9,z,1);}
 for(let i=0;i<7;i++)box(1.1,1.1,1.1,8+(i%2)*1.3,.8,-9+Math.floor(i/2)*1.4,3);
 box(.6,9,.6,9,4.5,-25,4);box(8,.4,.4,6,9,-25,4);box(.12,4,.12,2.3,7,-25,2);
 root.visible=false;
 return {root,update(kind,t){root.visible=true;const depart=Math.max(0,t-20);root.position.z=kind==="intro"?depart*1.1+depart*depart*.065:Math.max(0,20-t)*1.1;gang.visible=kind==="intro"?t<20:t>=12;},dispose(){root.traverse(o=>o.geometry?.dispose());materials.forEach(m=>m.dispose());root.removeFromParent();}};
}
