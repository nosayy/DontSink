const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cargoMass={boards:35,fuel:65,parts:90};
export function stabilityTargets({elapsed,wind,windDirection=0,heading=0,gust=0,waveHeight=.18,cargoItems,flood,compartments,floodBias,crew=[]}){
const water=clamp(flood/100,0,1),weather=clamp(wind,0,1.5);
let transverse=0,longitudinal=0;
for(const member of crew){if(member.swimming||!Number.isFinite(member.x)||!Number.isFinite(member.z))continue;transverse+=member.x*80;longitudinal+=member.z*80;}
for(const item of cargoItems){const carrier=item.owner?crew.find(member=>member.owner===item.owner):null;if(item.owner&&!carrier)continue;if(carrier?.swimming)continue;const px=carrier?.x??item.x,pz=carrier?.z??item.z;if(!Number.isFinite(px)||!Number.isFinite(pz))continue;const mass=(cargoMass[item.kind]??45)*(item.used?.35:1);transverse+=px*mass;longitudinal+=pz*mass;}
const bow=clamp((compartments?.bow??flood)/100,0,1),stern=clamp((compartments?.stern??flood)/100,0,1),mid=clamp((compartments?.midship??flood)/100,0,1);
const lateral=clamp(((floodBias?.bow??0)+(floodBias?.midship??0)+(floodBias?.stern??0))/300,-1,1);const freeSurface=(4*bow*(1-bow)+4*mid*(1-mid)+4*stern*(1-stern))/3;const imbalance=Math.abs(bow-stern);const trim=(stern-bow)*.13;
const restoring=Math.max(.30,1-water*.58-imbalance*.12-mid*.08-freeSurface*.10);
const relative=windDirection-heading*Math.PI/180;const windHeel=Math.sin(relative)*weather*.045;const gustHeel=Math.sin(relative)*gust*.035;const swell=clamp(waveHeight/.9,.2,1.8);const encounter=1+.22*Math.cos(relative)*weather;const waveRoll=Math.sin(elapsed*1.3*encounter)*(.035+weather*.09)*(.7+.3*swell)+Math.sin(elapsed*2.1)*weather*.025;
const wavePitch=Math.sin(elapsed*.8*encounter)*(.025+weather*.06)*(.7+.3*swell)+Math.sin(elapsed*1.7)*weather*.018;
return {roll:clamp((waveRoll+windHeel+gustHeel+transverse*.00012-lateral*.22)/restoring,-.32,.32),pitch:clamp((wavePitch+Math.cos(relative)*weather*.018-longitudinal*.000055+trim)/Math.sqrt(restoring),-.22,.22),heave:Math.sin(elapsed*1.1*encounter)*(.055+weather*.16)*(.7+.3*swell)-water*.38,restoring};
}
const motion=new WeakMap();
function integrate(value,velocity,target,frequency,dt,min,max){const decay=Math.exp(-frequency*dt),offset=value-target,term=velocity+frequency*offset;const raw=target+(offset+term*dt)*decay,next=clamp(raw,min,max);return [next,raw===next?(velocity-frequency*term*dt)*decay:0];}
export function updateBuoyancy(boat,state){const target=stabilityTargets(state),dt=clamp(state.dt,0,.1);let m=motion.get(boat);if(!m){m={roll:0,pitch:0,heave:0};motion.set(boat,m);}const frequency=1.45+target.restoring*2.35;[boat.rotation.z,m.roll]=integrate(boat.rotation.z,m.roll,target.roll,frequency,dt,-.32,.32);[boat.rotation.x,m.pitch]=integrate(boat.rotation.x,m.pitch,target.pitch,frequency*.9,dt,-.22,.22);[boat.position.y,m.heave]=integrate(boat.position.y,m.heave,target.heave,3,dt,-.8,.4);}

