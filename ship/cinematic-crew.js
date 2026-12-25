// Lightweight articulated actors for the boarding and arrival sequences.
export function createCinematicCrew(T,count=1){
 const root=new T.Group(),actors=[];const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 const mats=[0x243b50,0xe68c32,0xc9a17c,0x263039,0x6e4b2d].map(color=>new T.MeshStandardMaterial({color,roughness:.8}));
 function box(parent,w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mats[m]);o.position.set(x,y,z);parent.add(o);return o;}
 function rounded(parent,x,y,z,sx,sy,sz,m){const o=new T.Mesh(new T.SphereGeometry(1,12,8),mats[m]);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 function limb(parent,r1,r2,h,x,y,z,m){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,10),mats[m]);o.position.set(x,y,z);parent.add(o);return o;}
 for(let i=0;i<count;i++){
 const actor=new T.Group();root.add(actor);
 rounded(actor,0,1.12,0,.24,.34,.17,0);for(const s of [-1,1]){rounded(actor,s*.115,1.19,-.12,.105,.23,.09,1);box(actor,.045,.36,.025,s*.115,1.19,-.21,3);}box(actor,.4,.055,.34,0,.94,0,3);
 limb(actor,.07,.08,.13,0,1.46,0,2);rounded(actor,0,1.62,0,.125,.165,.12,2);rounded(actor,0,1.75,0,.15,.085,.14,0);box(actor,.23,.035,.15,0,1.72,-.11,0);for(const s of [-1,1]){rounded(actor,s*.045,1.64,-.111,.012,.01,.009,3);rounded(actor,s*.123,1.61,0,.025,.045,.027,2);}
 const legs=[],arms=[],knees=[];
 for(const side of [-1,1]){
 const leg=new T.Group();leg.position.set(side*.12,.83,0);actor.add(leg);limb(leg,.105,.085,.31,0,-.155,0,3);const knee=new T.Group();knee.position.y=-.31;leg.add(knee);limb(knee,.085,.075,.31,0,-.155,0,3);rounded(knee,0,-.36,-.055,.105,.085,.17,3);knees.push(knee);legs.push(leg);
 const arm=new T.Group();arm.position.set(side*.3,1.38,0);actor.add(arm);rounded(arm,0,-.035,0,.095,.105,.09,0);limb(arm,.085,.065,.44,0,-.24,0,0);rounded(arm,0,-.51,0,.067,.09,.065,2);arms.push(arm);
 }
 const crate=box(actor,.55,.42,.42,0,.98,-.42,4);const placed=box(root,.55,.42,.42,1.8,.45,2+i*.9,4);placed.visible=false;actors.push({actor,legs,arms,knees,crate,placed});
 }
 return {root,update(kind,t){for(let i=0;i<actors.length;i++){
 const {actor,legs,arms,knees,crate,placed}=actors[i];const start=kind==="intro"?10+i*2:4+i*2;const p=ease((t-start)/8);const walking=t>start&&t<start+8;
 actor.visible=kind==="intro"?t>=9&&t<35:t<20;
 const unloading=kind==="intro"?ease((t-start-8)/2):0;
 const departing=kind==="intro"?ease((t-start-10)/5):0;
 actor.position.set(kind==="intro"?5.5-3.7*p:1.8+3.7*p,.24,2+i*.9-departing*2.2);
 actor.rotation.y=kind==="intro"?Math.PI/2*(1-departing):-Math.PI/2;
 crate.visible=kind==="intro"&&unloading<.98;placed.visible=kind==="intro"&&t>=start+10&&t<35;
 crate.position.y=.98-.72*unloading;
 const phase=(t-start)*5.5;const gait=walking||departing>0&&departing<1?Math.sin(phase)*.36:0;
 legs[0].rotation.x=gait;legs[1].rotation.x=-gait;knees[0].rotation.x=-Math.max(0,gait)*1.5;knees[1].rotation.x=-Math.max(0,-gait)*1.5;
 arms[0].rotation.x=crate.visible?1.15-.8*unloading:-gait;arms[1].rotation.x=crate.visible?1.15-.8*unloading:gait;
 actor.position.y+=Math.abs(gait)*.045;
 actor.rotation.z=crate.visible?-.07*Math.sin(unloading*Math.PI):0;
 }},dispose(){root.traverse(o=>o.geometry?.dispose());mats.forEach(m=>m.dispose());root.removeFromParent();}};
}
