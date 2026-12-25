export function engineLoad(throttle){return Math.max(0,Math.min(1,Math.abs(Number(throttle)||0)/2));}
export function tickEngine({fuel,throttle,engine,cooling,fire,engineTemp,dt,engineRoomFlood=0,fuelLeak=false}) {
 const water=Math.max(0,Math.min(1,engineRoomFlood/100));
 const load=fuel>0?engineLoad(throttle):0;
 const targetTemp=35+load*23+load*load*14+(100-engine)*.12+(cooling?0:38)+(fire?30:0)+water*18;
 engineTemp=Math.max(25,Math.min(140,engineTemp+(targetTemp-engineTemp)*(1-Math.exp(-dt*.045))));
 const fireDamage=fire?(fuelLeak?.32:.12):0;
 const heatDamage=Math.max(0,engineTemp-100)*.012;
 const waterDamage=Math.max(0,water-.45)*.55;
 engine=Math.max(0,engine-dt*(heatDamage+waterDamage+fireDamage));
 return {engine,engineTemp};
}
export function tickFuel({fuel,dt,throttle,fuelMultiplier,engineTemp,fuelLeak}){
 return Math.max(0,fuel-dt*(.015+engineLoad(throttle)*.13)*fuelMultiplier*(engineTemp>100?1.15:1)-dt*(fuelLeak?.22:0));
}

export function applyEngineAction(label,{cooling,engineTemp,engine,fuel}){if(label==="CHLADENIE"){cooling=true;engineTemp=Math.max(25,engineTemp-8)}else if(label==="OCHLADIŤ"){engineTemp=Math.max(25,engineTemp-18)}else if(label==="OPRAVIŤ MOTOR"&&engineTemp<=95&&cooling)engine=Math.min(100,engine+20);else if(label==="DOPLNIŤ PALIVO")fuel=Math.min(100,fuel+35);return {cooling,engineTemp,engine,fuel};}

export function engineOutput({engine,engineTemp,cooling,fuel}){if(fuel<=0||engine<=0)return 0;const condition=Math.max(0,Math.min(1,engine/100));const heat=1-Math.max(0,Math.min(.65,(engineTemp-90)/65));return condition*heat*(cooling?1:.85);}
