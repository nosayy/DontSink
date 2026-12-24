export function nearHelm(px,pz){return Math.hypot(px,pz+3.1)<1.5||(Math.abs(px)<1.15&&pz<-4.05&&pz>-5.05)}
export function radioNear(px,pz){return Math.hypot(px+.8,pz+3.1)<1.2||(Math.abs(px+.8)<.65&&pz<-4.05&&pz>-4.85)}
export function steerState(dir,{heading,throttle,rudderFault}){
 if(dir===0)throttle=(throttle+1)%3;else if(!rudderFault)heading=(heading+dir*15+360)%360;
 return {heading,throttle};
}
export function tickNavigation({sos,heading,rescueProgress,distance,dt,throttle,engine,fuel}){
 const travel=dt*throttle*engine/100*(fuel>0?1:0)*.8;
 if(sos&&Math.abs(((heading-45+540)%360)-180)<=30)rescueProgress=Math.min(120,rescueProgress+travel);
 return {rescueProgress,distance:distance+travel};
}
