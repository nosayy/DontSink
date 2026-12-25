// Lightweight articulated actors for the boarding and arrival sequences.
export function createCinematicCrew(T,count=1){
 const root=new T.Group(),actors=[];
 const mats=[0x243b50,0xe68c32,0xc9a17c,0x263039,0x6e4b2d].map(color=>new T.MeshStandardMaterial({color,roughness:.8}));
 function box(parent,w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mats[m]);o.position.set(x,y,z);parent.add(o);return o;}
 for(let i=0;i<count;i++){
 const actor=new T.Group();root.add(actor);
 box(actor,.43,.58,.28,0,1.12,0,0);box(actor,.48,.35,.32,0,1.2,0,1);
 box(actor,.24,.28,.24,0,1.62,0,2);box(actor,.31,.09,.3,0,1.8,0,0);
 const legs=[],arms=[];
 for(const side of [-1,1]){
 const leg=new T.Group();leg.position.set(side*.12,.83,0);actor.add(leg);box(leg,.18,.65,.19,0,-.33,0,3);box(leg,.21,.15,.32,0,-.67,-.05,3);legs.push(leg);
 const arm=new T.Group();arm.position.set(side*.3,1.38,0);actor.add(arm);box(arm,.15,.48,.17,0,-.24,0,0);box(arm,.14,.15,.16,0,-.51,0,2);arms.push(arm);
 }
 const crate=box(actor,.55,.42,.42,0,.98,-.42,4);actors.push({actor,legs,arms,crate});
 }
 return {root,update(kind,t){for(let i=0;i<actors.length;i++){
 const {actor,legs,arms,crate}=actors[i];const start=kind==="intro"?10+i*2:4+i*2;const p=Math.max(0,Math.min(1,(t-start)/8));const walking=p>0&&p<1;
 actor.visible=kind==="intro"?t>=10&&t<35:t<20;
 actor.position.set(kind==="intro"?5.5-3.7*p:1.8+3.7*p,.24,2+i*.9);actor.rotation.y=kind==="intro"?Math.PI/2:-Math.PI/2;
 crate.visible=kind==="intro"&&p<.98;
 const gait=walking?Math.sin(t*9)*.55:0;
 legs[0].rotation.x=gait;legs[1].rotation.x=-gait;
 arms[0].rotation.x=crate.visible?-1.15:-gait;arms[1].rotation.x=crate.visible?-1.15:gait;
 actor.position.y+=walking?Math.abs(Math.sin(t*9))*.045:0;
 }},dispose(){root.traverse(o=>o.geometry?.dispose());mats.forEach(m=>m.dispose());root.removeFromParent();}};
}
