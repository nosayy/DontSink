export function tickEngine({fuel,throttle,engine,cooling,fire,engineTemp,dt}) {
 const targetTemp=35+(fuel>0?throttle*23:0)+(100-engine)*.12+(cooling?0:38)+(fire?30:0);
 engineTemp=Math.max(25,Math.min(140,engineTemp+(targetTemp-engineTemp)*(1-Math.exp(-dt*.045))));
 if(engineTemp>105)engine=Math.max(0,engine-dt*.12);
 return {engine,engineTemp};
}
export function tickFuel({fuel,dt,throttle,fuelMultiplier,engineTemp,fuelLeak}){
 return Math.max(0,fuel-dt*(.015+throttle*.065)*fuelMultiplier*(engineTemp>100?1.15:1)-dt*(fuelLeak?.22:0));
}
