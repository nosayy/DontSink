export function tickElectrical({battery,dt,generator,engine,fuel,pumpOn,power}){
 battery=Math.max(0,Math.min(100,battery+dt*(generator&&engine>25&&fuel>0?.35:-(pumpOn&&power?.20:.055))));
 if(battery<=0)power=false;
 return {battery,power};
}
