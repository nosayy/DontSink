export function hullZone(x,z){return (z< -2?"bow":z>2?"stern":"midship")+"-"+(x<0?"port":"starboard");}
const zoneFlow={bow:1.15,midship:1,stern:1.1};
export function leakFlow(l){const zone=hullZone(l.position.x,l.position.z).split("-")[0];return (l.userData.hp===3?2.45:l.userData.hp===2?1.65:1)*(zoneFlow[zone]??1);}
export function tickFlood({flood,leaks,dt,elapsed,leakMultiplier}){return Math.min(100,flood+leaks.reduce((sum,l)=>sum+leakFlow(l),0)*dt*(.22+Math.min(elapsed,900)/2400)*leakMultiplier);}
