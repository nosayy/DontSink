export function tickEngine({fuel,throttle,engine,cooling,fire,engineTemp,dt,engineRoomFlood=0}) {
 const water=Math.max(0,Math.min(1,engineRoomFlood/100));
 const load=fuel>0?Math.max(0,Math.min(1,throttle)):0;
 const targetTemp=35+load*23+load*load*14+(100-engine)*.12+(cooling?0:38)+(fire?30:0)+water*18;
 engineTemp=Math.max(25,Math.min(140,engineTemp+(targetTemp-engineTemp)*(1-Math.exp(-dt*.045))));
 const heatDamage=Math.max(0,engineTemp-105)*.012;
 const waterDamage=Math.max(0,water-.45)*.55;
 engine=Math.max(0,engine-dt*(heatDamage+waterDamage));
 return {engine,engineTemp};
}
export function tickFuel({fuel,dt,throttle,fuelMultiplier,engineTemp,fuelLeak}){
 return Math.max(0,fuel-dt*(.015+throttle*.065)*fuelMultiplier*(engineTemp>100?1.15:1)-dt*(fuelLeak?.22:0));
}

export function applyEngineAction(label,{cooling,engineTemp,engine,fuel}){if(label==="CHLADENIE"){cooling=true;engineTemp=Math.max(55,engineTemp-15)}else if(label==="OCHLADIŤ"){engineTemp=Math.max(65,engineTemp-25)}else if(label==="OPRAVIŤ MOTOR")engine=Math.min(100,engine+35);else if(label==="DOPLNIŤ PALIVO")fuel=Math.min(100,fuel+35);return {cooling,engineTemp,engine,fuel};}
