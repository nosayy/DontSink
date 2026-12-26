import {compartmentAt,totalFlood,adjustWater,transferWater,reconcileWater} from "./compartments.js?v=hull116";
export function hullZone(x,z){return (z< -2?"bow":z>2?"stern":"midship")+"-"+(x<0?"port":"starboard");}
export function leakFlow(l){const z=l.position.z;return (l.userData.hp===3?2.45:l.userData.hp===2?1.65:1)*(z< -2?1.15:z>2?1.1:1);}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function dynamicLeakFlow(l,{roll=0,pitch=0,storm=0,flood=0,elapsed=0}={}){
 const depth=clamp(-l.position.x*Math.sin(roll)+l.position.z*Math.sin(pitch),-1.5,1.5);
 const wave=Math.sin(elapsed*1.7+l.position.z*.6)*clamp(storm,0,1)*.12;
 // As the compartment fills, pressure equalises across the breach.
 const pressure=clamp(1+depth*.32+clamp(storm,0,1)*.25+wave,.55,2);
 return leakFlow(l)*pressure*Math.sqrt(Math.max(0,1-clamp(flood/100,0,1)*.8));
}
export function tickFlood({flood,leaks,dt,elapsed,leakMultiplier,roll=0,pitch=0,storm=0}){return Math.min(100,flood+leaks.reduce((sum,l)=>sum+dynamicLeakFlow(l,{roll,pitch,storm,flood,elapsed}),0)*dt*(.22+Math.min(elapsed,900)/2400)*leakMultiplier);}

function equalize(levels,bias,a,b,open,dt){
 const difference=levels[a]-levels[b];
 // Closed bulkheads seep slowly; water above the bulkhead can spill over.
 const conductance=open?.22:Math.max(levels[a],levels[b])>=90?.09:.0048;
 const amount=Math.abs(difference)*conductance*dt;
 if(difference>0)transferWater(levels,bias,a,b,amount);
 else if(difference<0)transferWater(levels,bias,b,a,amount);
}
export function tickCompartmentFlood(levels,{flood,leaks,dt,elapsed,leakMultiplier,roll=0,pitch=0,storm=0,doors=[true,true],bias}){
 reconcileWater(levels,bias,flood);
 dt=clamp(dt,0,.1);
 const rate=dt*(.22+Math.min(elapsed,900)/2400)*leakMultiplier*3;
 for(const l of leaks){
  const id=compartmentAt(l.position.z);
  const amount=dynamicLeakFlow(l,{roll,pitch,storm,flood:levels[id],elapsed})*rate;
  adjustWater(levels,bias,id,amount,Math.sign(l.position.x));
 }
 equalize(levels,bias,"bow","midship",doors[0],dt);
 equalize(levels,bias,"midship","stern",doors[1],dt);
 // Internal water slowly spreads across a compartment; asymmetry is strongest
 // with active leaks and partially flooded spaces, not a fully flooded hull.
 if(bias)for(const id of ["bow","midship","stern"])bias[id]*=Math.exp(-dt*(.025+levels[id]*.0006));
 return totalFlood(levels);
}
