const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const cargoMass={boards:35,fuel:65,parts:90};
export function stabilityTargets({elapsed,wind,cargoItems,flood}){
const water=clamp(flood/100,0,1),weather=clamp(wind,0,1.5);
let transverse=0,longitudinal=0;
for(const item of cargoItems){if(item.owner)continue;const mass=(cargoMass[item.kind]??45)*(item.used?.35:1);transverse+=item.x*mass;longitudinal+=item.z*mass;}
const restoring=Math.max(.42,1-water*.58);
const waveRoll=Math.sin(elapsed*1.3)*(.035+weather*.09)+Math.sin(elapsed*2.1)*weather*.025;
const wavePitch=Math.sin(elapsed*.8)*(.025+weather*.06)+Math.sin(elapsed*1.7)*weather*.018;
return {roll:clamp((waveRoll+transverse*.00012)/restoring,-.32,.32),pitch:clamp((wavePitch-longitudinal*.000055)/Math.sqrt(restoring),-.22,.22),heave:Math.sin(elapsed*1.1)*(.055+weather*.16)-water*.38,restoring};
}
export function updateBuoyancy(boat,state){const target=stabilityTargets(state),dt=clamp(state.dt,0,.1),blend=1-Math.exp(-dt*(1.8+target.restoring*1.2));boat.rotation.z=lerp(boat.rotation.z,target.roll,blend);boat.rotation.x=lerp(boat.rotation.x,target.pitch,blend);boat.position.y=lerp(boat.position.y,target.heave,blend);}
