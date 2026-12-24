const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
export function updateBuoyancy(boat,{elapsed,wind,cargoItems,flood,dt}){
const waveRoll=Math.sin(elapsed*1.3)*(.035+wind*.09)+Math.sin(elapsed*2.1)*wind*.025;const wavePitch=Math.sin(elapsed*.8)*(.025+wind*.06)+Math.sin(elapsed*1.7)*wind*.018;let cargoRoll=0,cargoPitch=0;for(const item of cargoItems){if(!item.owner){cargoRoll+=item.x*.004;cargoPitch+=item.z*.002}}const waterWeight=Math.min(1,flood/100);const rollTarget=clamp(waveRoll*(1+waterWeight*.6)+cargoRoll,-.23,.23);const pitchTarget=clamp(wavePitch*(1+waterWeight*.4)+cargoPitch,-.17,.17);const motionBlend=1-Math.exp(-dt*3);boat.rotation.z=lerp(boat.rotation.z,rollTarget,motionBlend);boat.rotation.x=lerp(boat.rotation.x,pitchTarget,motionBlend);boat.position.y=lerp(boat.position.y,Math.sin(elapsed*1.1)*(.055+wind*.16)-waterWeight*.25,motionBlend);
}
