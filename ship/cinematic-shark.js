// Reusable mechanical shark model, allocated only for the finale.
export function createMechanicalShark(T){
 const root=new T.Group();
 const steel=new T.MeshStandardMaterial({color:0x34434c,metalness:.85,roughness:.32});
 const dark=new T.MeshStandardMaterial({color:0x10191e,metalness:.7,roughness:.4});
 const red=new T.MeshStandardMaterial({color:0xff2020,emissive:0xff0808,emissiveIntensity:3});
 function mesh(g,m,x,y,z,sx=1,sy=1,sz=1,parent=root){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 mesh(new T.SphereGeometry(1,32,20),steel,0,0,0,2.1,1.65,6);
 mesh(new T.SphereGeometry(1,24,16),dark,0,-.8,-3.6,1.8,.7,2.5);
 const jaw=new T.Group();jaw.position.set(0,-.75,-2.8);root.add(jaw);
 mesh(new T.SphereGeometry(1,24,16),steel,0,-.4,-1.2,1.65,.42,2.3,jaw);
 for(let i=0;i<9;i++){const x=(i-4)*.33;const z=-2.6+Math.abs(i-4)*.12;mesh(new T.ConeGeometry(.15,.55,4),steel,x,.03,z,1,1,1,jaw);}
 for(const side of [-1,1]){
 mesh(new T.SphereGeometry(.24,16,12),red,side*1.52,.38,-3.5);
 for(let i=0;i<5;i++){const g=mesh(new T.BoxGeometry(.14,.8,.24),dark,side*(1.9-i*.045),0,-1.8+i*.38);g.rotation.z=side*.25;}
 const fin=mesh(new T.ConeGeometry(1,3.8,3),steel,side*2.25,-.45,.8,.65,1,1.3);fin.rotation.z=-side*1.2;
 }
 const dorsal=mesh(new T.ConeGeometry(1.2,3.4,3),steel,0,2.1,.7,.5,1,1.8);dorsal.rotation.x=.3;
 for(let i=0;i<7;i++){const z=-2.2+i*.78;for(const side of [-1,1]){const plate=mesh(new T.BoxGeometry(.14,.65,.62),dark,side*(1.85-.035*Math.abs(z)),.48,z);plate.rotation.z=-side*.32;mesh(new T.SphereGeometry(.075,8,6),steel,side*1.94,.56,z);}}
 const tail=new T.Group();tail.position.z=5;root.add(tail);
 mesh(new T.ConeGeometry(.8,3.8,3),steel,0,1.2,1,.6,1,1,tail);
 const lower=mesh(new T.ConeGeometry(.65,2.7,3),steel,0,-1,1,.6,1,1,tail);lower.rotation.z=Math.PI;
 root.rotation.y=Math.PI;root.visible=false;
 return {root,update(t){tail.rotation.y=Math.sin(t*2)*.28;jaw.rotation.x=.12+.14*Math.sin(t*1.4);},dispose(){root.traverse(o=>o.geometry?.dispose());steel.dispose();dark.dispose();red.dispose();root.removeFromParent();}};
}
