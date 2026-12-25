const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const cargoMass={boards:35,fuel:65,parts:90};
export function stabilityTargets({elapsed,wind,cargoItems,flood,crew=[]}){
const water=clamp(flood/100,0,1),weather=clamp(wind,0,1.5);
let transverse=0,longitudinal=0;
for(const member of crew){if(member.swimming||!Number.isFinite(member.x)||!Number.isFinite(member.z))continue;transverse+=member.x*80;longitudinal+=member.z*80;}
for(const item of cargoItems){const carrier=item.owner?crew.find(member=>member.owner===item.owner):null;if(item.owner&&!carrier)continue;if(carrier?.swimming)continue;const px=carrier?.x??item.x,pz=carrier?.z??item.z;if(!Number.isFinite(px)||!Number.isFinite(pz))continue;const mass=(cargoMass[item.kind]??45)*(item.used?.35:1);transverse+=px*mass;longitudinal+=pz*mass;}
const restoring=Math.max(.42,1-water*.58);
const waveRoll=Math.sin(elapsed*1.3)*(.035+weather*.09)+Math.sin(elapsed*2.1)*weather*.025;
const wavePitch=Math.sin(elapsed*.8)*(.025+weather*.06)+Math.sin(elapsed*1.7)*weather*.018;
return {roll:clamp((waveRoll+transverse*.00012)/restoring,-.32,.32),pitch:clamp((wavePitch-longitudinal*.000055)/Math.sqrt(restoring),-.22,.22),heave:Math.sin(elapsed*1.1)*(.055+weather*.16)-water*.38,restoring};
}
export function updateBuoyancy(boat,state){const target=stabilityTargets(state),dt=clamp(state.dt,0,.1),blend=1-Math.exp(-dt*(1.8+target.restoring*1.2));boat.rotation.z=lerp(boat.rotation.z,target.roll,blend);boat.rotation.x=lerp(boat.rotation.x,target.pitch,blend);boat.position.y=lerp(boat.position.y,target.heave,blend);}
