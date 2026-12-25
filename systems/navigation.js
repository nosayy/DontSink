export function nearHelm(px,pz){return Math.hypot(px,pz+3.1)<1.5||(Math.abs(px)<1.15&&pz<-4.05&&pz>-5.05)}
export function radioNear(px,pz){return Math.hypot(px+.8,pz+3.1)<1.2||(Math.abs(px+.8)<.65&&pz<-4.05&&pz>-4.85)}
export function steerState(dir,{heading,throttle,rudderFault,flood=0,storm=0,gearbox=false,speed=0}){
 if(dir===0)throttle=gearbox?(throttle===3?-1:throttle+1):(throttle+1)%3;else if(!rudderFault)heading=(heading+dir*(gearbox?rudderResponse(speed,throttle):15)*(1-.55*Math.max(0,Math.min(1,flood/100)))*(1-.25*Math.max(0,Math.min(1,storm)))+360)%360;
 return {heading,throttle};
}
export const KNOT_TO_MS=1852/3600;
export function propulsionKnots({throttle,engine,fuel,flood=0,storm=0,gearbox=false}){
 const power=Math.max(0,Math.min(1,engine/100));
 return fuel>0?(gearbox?gearboxTarget(throttle):Math.max(0,Math.min(2,throttle))*7)*power*(1-.45*Math.max(0,Math.min(1,flood/100)))*(1-.2*Math.max(0,Math.min(1,storm))):0;
}
export function tickNavigation({rescueProgress,distance,dt,throttle,engine,fuel,flood=0,storm=0}){
 const travel=dt*propulsionKnots({throttle,engine,fuel,flood,storm})*KNOT_TO_MS;
 return {rescueProgress,distance:distance+travel};
}

export function advancePosition(east,north,heading,travel){const angle=heading*Math.PI/180;return {east:east+Math.sin(angle)*travel,north:north+Math.cos(angle)*travel};}
export function bearingTo(east,north,targetEast,targetNorth){const dx=targetEast-east,dz=targetNorth-north;return {bearing:(Math.atan2(dx,dz)*180/Math.PI+360)%360,range:Math.hypot(dx,dz)};}
export function compassPoint(heading){return ["S","SV","V","JV","J","JZ","Z","SZ"][Math.round(((heading%360+360)%360)/45)%8];}

export const voyageWaypoints=Object.freeze([{name:"BÓJA A",east:30,north:30,radius:8},{name:"BÓJA B",east:60,north:60,radius:8},{name:"ZÁCHRANNÁ ZÓNA",east:85,north:85,radius:12}].map(Object.freeze));
export function waypointAt(index,route=voyageWaypoints){return route[Math.max(0,Math.min(route.length-1,Math.floor(index)||0))];}
export function advanceWaypoint(index,east,north,route=voyageWaypoints){const target=waypointAt(index,route);return Math.hypot(target.east-east,target.north-north)<=target.radius?Math.min(route.length,index+1):index;}

export function seaCurrent(east,north,elapsed,seed=0,storm=0){const angle=seed*Math.PI*2+Math.sin(north*.008+elapsed*.002)*.65+Math.cos(east*.006)*.4;const speed=.045+.135*Math.max(0,Math.min(1,storm));return {east:Math.sin(angle)*speed,north:Math.cos(angle)*speed,speed,bearing:(angle*180/Math.PI%360+360)%360};}

export function generateVoyage(seed=0){let state=(Math.floor(seed*4294967295)>>>0)||123456789;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};const rotation=random()*Math.PI*2;const points=[];let east=0,north=0;for(let i=0;i<4;i++){const angle=rotation+(random()-.5)*1.8;const length=180+random()*100;east+=Math.sin(angle)*length;north+=Math.cos(angle)*length;points.push({name:i===3?"ZÁCHRANNÁ ZÓNA":"BÓJA "+String.fromCharCode(65+i),east,north,radius:i===3?24:16});}return points;}

export function approachSpeed(speed,target,dt){const step=Math.max(0,dt)*(target>speed?.65:1.05);return speed+Math.sign(target-speed)*Math.min(Math.abs(target-speed),step);}

// Signed gearbox commands, kept separate from legacy throttle until all consumers migrate.
export const gearboxKnots=Object.freeze([-3,0,4,10,14]);
export function gearboxTarget(gear){return Number.isInteger(gear)&&gear>=-1&&gear<=3?gearboxKnots[gear+1]:0;}
export function approachSignedSpeed(speed,target,dt){if(speed*target<0)target=0;const rate=Math.abs(target)>Math.abs(speed)?.65:1.05;return speed+Math.sign(target-speed)*Math.min(Math.abs(target-speed),Math.max(0,dt)*rate);}

export function rudderResponse(speed,gear){const magnitude=Math.abs(speed);if(magnitude<.15)return 0;const authority=Math.min(1,magnitude/4);const highSpeed=1-.45*Math.min(1,Math.max(0,magnitude-4)/10);return 15*authority*highSpeed*(speed<0?-1:1);}
