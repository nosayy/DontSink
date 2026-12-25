// Camera choreography in boat-local coordinates. No simulation mutations.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const intro=[
 [0,[-24,14,24],[4,1,0]],
 [9,[-12,8,15],[4,1,2]],
 [10,[7.8,4.6,8],[4.8,1,2]],
 [19,[7.5,4.2,5],[2,1.3,2]],
 [20,[8,7,17],[0,1,0]],
 [35,[-9,8,19],[0,1,0]],
 [43,[-13,6,12],[0,1,0]],
 [50,[-11,8,18],[0,1,0]],
 [60,[-14,9,20],[0,1,0]]
];
const outro=[
 [0,[16,8,20],[0,1,0]],
 [20,[5,3,8],[0,1,0]],
 [35,[0,4,-8],[0,0,-55]],
 [45,[0,5,-18],[0,1,-48]],
 [55,[0,4,-31],[0,2,-44]],
 [60,[0,4,-31],[0,2,-44]]
];
export function cinematicPose(kind,time){
 const keys=kind==="intro"?intro:outro;
 const t=Math.max(0,Math.min(60,time));
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;
 const a=keys[i],b=keys[i+1],u=smooth((t-a[0])/(b[0]-a[0]));
 const position=mix(a[1],b[1],u);if(kind==="intro"&&t>=9&&t<10)position[1]+=Math.sin(Math.PI*u)*5;if(kind==="intro"&&t>=35&&t<58){const strength=smooth((t-35)/5)*(1-smooth((t-53)/5));position[0]+=Math.sin(t*1.7)*.28*strength;position[1]+=Math.sin(t*2.4)*.18*strength;}return {position,target:mix(a[2],b[2],u),fov:kind==="outro"?60-25*smooth((t-35)/20):55,black:kind==="outro"?smooth((t-55)/1.5):Math.max(1-smooth(t/2),smooth((t-58)/2))};
}
export function applyCinematicCamera(T,camera,boat,kind,time){
 const p=cinematicPose(kind,time);
 boat.updateWorldMatrix(true,false);
 camera.position.copy(boat.localToWorld(new T.Vector3(...p.position)));
 camera.lookAt(boat.localToWorld(new T.Vector3(...p.target)));
 camera.fov=p.fov;camera.updateProjectionMatrix();
 return p;
}
