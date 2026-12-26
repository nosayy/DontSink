export const difficultySettings={easy:{budget:2,leak:.6,interval:1.5,pump:1.35,fault:1.5,fuel:.7},normal:{budget:4,leak:.85,interval:1,pump:1.1,fault:1.15,fuel:.85},hard:{budget:5,leak:1.15,interval:.8,pump:.95,fault:.85,fuel:1}};
export function pressureScore({leaks,fire,looseCargo,power,engine,rudderFault,fuelLeak,pumpClog,cooling,generator}) {
 return leaks.reduce((n,l)=>n+Math.max(1,Math.min(3,Number(l.userData.hp)||1)),0)+(fire?2:0)+(looseCargo?2:0)+(!power?1:0)+(engine<50?1:0)+Number(rudderFault)+Number(fuelLeak)+Number(pumpClog)+Number(!cooling)+Number(!generator);
}
export function rescueTime(scenario,difficulty='normal'){return difficulty==='easy'?240:difficulty==='hard'?480:360;}
export function phaseAt(elapsed,reliefUntil,scenario,difficulty){
 return elapsed<45?"PRÍPRAVA":elapsed<reliefUntil?"ODDYCH":elapsed>=rescueTime(scenario,difficulty)&&scenario!=="endless"?"ZÁCHRANA":elapsed<(scenario==='endless'?180:rescueTime(scenario,difficulty)*.3)?"POKOJ":elapsed<(scenario==='endless'?420:rescueTime(scenario,difficulty)*.65)?"NAPÄTIE":"BÚRKA";
}
export function isRescued(scenario,sos,rescueProgress,elapsed,difficulty){
 return scenario!=="endless"&&sos&&rescueProgress>=120&&elapsed>=rescueTime(scenario,difficulty);
}

export function allowsEvent(elapsed,reliefUntil,flood,pressure,budget,cost=1){return elapsed>=45&&elapsed>=reliefUntil&&flood<70&&pressure()+cost<=budget();}
export function tickDirector(elapsed,reliefUntil,flood,pressure,budget,scenario,difficulty){if(flood>=65||pressure()>=budget())reliefUntil=Math.max(reliefUntil,elapsed+18);return {reliefUntil,directorPhase:phaseAt(elapsed,reliefUntil,scenario,difficulty)};}

