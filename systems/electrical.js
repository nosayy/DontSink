import {engineLoad} from "./engine.js?v=load102";
export function electricalTelemetry({battery,generator,engine,fuel,pumpOn,power,throttle=0,fire=false,breakers={},searchlight=false,compartments={}}){
 const online=generator&&engine>25&&fuel>0;
 const generation=online?.48*Math.min(1,engine/100)*(.65+.35*engineLoad(throttle)):0;
 const demand=leakageDemand({power,compartments,breakers})+(power?.035:.015)+(power&&breakers.lighting!==false?.04:0)+(power&&breakers.lighting!==false&&searchlight?.065:0)+(power&&pumpOn&&breakers.pump!==false?.22:0)+(fire&&power?.08:0)+(breakers.radio!==false&&battery>=5?.012:0);
 const emergency=!power&&battery>0;const voltage=power?Math.max(0,22+6*Math.min(1,battery/100)):0;
 return {online,generation,demand,voltage,emergency,net:generation-demand};
}
export function tickElectrical(state){
 const {dt}=state;let {battery,power}=state;
 const {net}=electricalTelemetry(state);
 battery=Math.max(0,Math.min(100,battery+Math.max(0,Math.min(.25,dt))*net));
 if(battery<=0||Math.max(0,state.panelFlood??0)>=75)power=false;
 return {battery,power};
}
export function applyElectricalAction(label,{power,battery,generator}){if(label==="POISTKA"){if(battery>=5)power=true;}else if(label==="GENERÁTOR")generator=true;else if(label==="BATÉRIA")battery=Math.min(100,battery+35);return {power,battery,generator};}

export function circuitState({power,battery,compartments}){const main=power&&battery>0;return {pump:main&&compartments.midship<85,lighting:main&&compartments.stern<80,radio:battery>=5&&compartments.bow<90,emergency:battery>0&&!main};}
// Flooded energized circuits draw additional current before protective shutdown.
export function leakageDemand({power,compartments={},breakers={}}){if(!power)return 0;return ['bow','midship','stern'].reduce((sum,key)=>sum+(breakers[{bow:'radio',midship:'pump',stern:'lighting'}[key]]===false?0:Math.max(0,Math.min(1,((compartments[key]??0)-35)/40))*.06),0);}


export const circuitTripLevels=Object.freeze({pump:72,lighting:68,radio:82});
const circuitRooms={pump:"midship",lighting:"stern",radio:"bow"};
export function canResetBreaker(key,compartments){return Object.hasOwn(circuitTripLevels,key)&&(compartments[circuitRooms[key]]??0)<circuitTripLevels[key]-15;}
export function tripFloodedBreakers(breakers,compartments){let count=0;for(const key of Object.keys(circuitTripLevels)){if(breakers[key]&&(compartments[circuitRooms[key]]??0)>=circuitTripLevels[key]){breakers[key]=false;count++;}}return count;}
