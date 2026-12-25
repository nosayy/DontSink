export function hullZone(x,z){return (z< -2?"bow":z>2?"stern":"midship")+"-"+(x<0?"port":"starboard");}
const zoneFlow={bow:1.15,midship:1,stern:1.1};
export function leakFlow(l){const zone=hullZone(l.position.x,l.position.z).split("-")[0];return (l.userData.hp===3?2.45:l.userData.hp===2?1.65:1)*(zoneFlow[zone]??1);}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function dynamicLeakFlow(l,{roll=0,pitch=0,storm=0,flood=0,elapsed=0}={}){const depth=clamp(-l.position.x*Math.sin(roll)+l.position.z*Math.sin(pitch),-1.5,1.5);const wave=Math.sin(elapsed*1.7+l.position.z*.6)*clamp(storm,0,1)*.12;return leakFlow(l)*clamp(1+depth*.32+clamp(flood/100,0,1)*.2+clamp(storm,0,1)*.25+wave,.55,2);}
export function tickFlood({flood,leaks,dt,elapsed,leakMultiplier,roll=0,pitch=0,storm=0}){return Math.min(100,flood+leaks.reduce((sum,l)=>sum+dynamicLeakFlow(l,{roll,pitch,storm,flood,elapsed}),0)*dt*(.22+Math.min(elapsed,900)/2400)*leakMultiplier);}
