export const compartmentIds=Object.freeze(["bow","midship","stern"]);
export function compartmentAt(z){return z< -2?"bow":z>2?"stern":"midship";}
export function createCompartments(flood=0){const level=Math.max(0,Math.min(100,Number.isFinite(flood)?flood:0));return {bow:level,midship:level,stern:level};}
export function totalFlood(levels){return compartmentIds.reduce((sum,id)=>sum+levels[id],0)/3;}
export function validCompartments(levels){return !!levels&&compartmentIds.every(id=>Number.isFinite(levels[id])&&levels[id]>=0&&levels[id]<=100);}
export function addCompartmentWater(levels,id,amount){if(!compartmentIds.includes(id)||!Number.isFinite(amount))return 0;const before=levels[id];levels[id]=Math.max(0,Math.min(100,before+amount));return levels[id]-before;}
export function reconcileCompartments(levels,target){if(!validCompartments(levels)||!Number.isFinite(target))return;let remaining=Math.max(0,Math.min(100,target))*3-compartmentIds.reduce((sum,id)=>sum+levels[id],0);for(let pass=0;pass<3&&Math.abs(remaining)>1e-8;pass++){const active=compartmentIds.filter(id=>remaining>0?levels[id]<100:levels[id]>0);if(!active.length)break;const share=remaining/active.length;for(const id of active)remaining-=addCompartmentWater(levels,id,share);}}

export function constrainLowerMovement(from,to,doors,levels){const slow=1-.55*Math.max(0,Math.min(1,levels[compartmentAt(from.z)]/100));let x=Math.max(-2.6,Math.min(2.6,from.x+(to.x-from.x)*slow)),z=Math.max(-4.2,Math.min(4.2,from.z+(to.z-from.z)*slow));for(const [i,wall] of [[0,-2],[1,2]]){const side=from.z<wall?-1:1;const crosses=side*(z-wall)<.23;if(crosses&&Math.abs(from.z-wall)<Math.abs(z-from.z)+.24){const fraction=Math.max(0,Math.min(1,(wall-from.z)/(z-from.z||1)));const crossingX=from.x+(x-from.x)*fraction;if(!doors[i]||Math.abs(crossingX)>.53||Math.abs(x)>.53)z=wall+side*.24;}}return {x,z};}


// Signed lateral water moment (starboard positive), expressed in equivalent
// compartment percentage. It is not extra water and is bounded by the volume.
export function createFloodBias(){return {bow:0,midship:0,stern:0};}
export function validFloodBias(bias,levels){
 return !!bias&&validCompartments(levels)&&compartmentIds.every(id=>Number.isFinite(bias[id])&&Math.abs(bias[id])<=levels[id]+1e-6);
}
export function adjustWater(levels,bias,id,amount,side=0){
 const before=levels[id],moved=addCompartmentWater(levels,id,amount);
 if(!bias||!moved)return moved;
 const next=bias[id]+(moved<0?moved*bias[id]/before:moved*Math.max(-1,Math.min(1,side)));
 bias[id]=Math.max(-levels[id],Math.min(levels[id],next));
 return moved;
}
export function transferWater(levels,bias,from,to,amount){
 const moved=Math.max(0,Math.min(amount,levels[from],100-levels[to]));
 if(!moved)return 0;
 const side=bias?bias[from]/levels[from]:0;
 adjustWater(levels,bias,from,-moved);adjustWater(levels,bias,to,moved,side);
 return moved;
}
export function reconcileWater(levels,bias,target){
 const bow=levels.bow,midship=levels.midship,stern=levels.stern;
 reconcileCompartments(levels,target);
 if(!bias)return;
 if(levels.bow<bow)bias.bow*=levels.bow/bow;
 if(levels.midship<midship)bias.midship*=levels.midship/midship;
 if(levels.stern<stern)bias.stern*=levels.stern/stern;
}
