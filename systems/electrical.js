export function tickElectrical({battery,dt,generator,engine,fuel,pumpOn,power}){
 battery=Math.max(0,Math.min(100,battery+dt*(generator&&engine>25&&fuel>0?.35:-(pumpOn&&power?.20:.055))));
 if(battery<=0)power=false;
 return {battery,power};
}

export function applyElectricalAction(label,{power,battery,generator}){if(label==="POISTKA"){power=true;battery=Math.max(15,battery)}else if(label==="GENERÁTOR")generator=true;else if(label==="BATÉRIA")battery=Math.min(100,battery+35);return {power,battery,generator};}
