export const compartmentIds=Object.freeze(["bow","midship","stern"]);
export function compartmentAt(z){return z< -2?"bow":z>2?"stern":"midship";}
export function createCompartments(flood=0){const level=Math.max(0,Math.min(100,Number.isFinite(flood)?flood:0));return {bow:level,midship:level,stern:level};}
export function totalFlood(levels){return compartmentIds.reduce((sum,id)=>sum+levels[id],0)/3;}
export function validCompartments(levels){return !!levels&&compartmentIds.every(id=>Number.isFinite(levels[id])&&levels[id]>=0&&levels[id]<=100);}
export function addCompartmentWater(levels,id,amount){if(!compartmentIds.includes(id)||!Number.isFinite(amount))return 0;const before=levels[id];levels[id]=Math.max(0,Math.min(100,before+amount));return levels[id]-before;}
export function reconcileCompartments(levels,target){if(!validCompartments(levels)||!Number.isFinite(target))return;let remaining=Math.max(0,Math.min(100,target))*3-compartmentIds.reduce((sum,id)=>sum+levels[id],0);for(let pass=0;pass<3&&Math.abs(remaining)>1e-8;pass++){const active=compartmentIds.filter(id=>remaining>0?levels[id]<100:levels[id]>0);if(!active.length)break;const share=remaining/active.length;for(const id of active)remaining-=addCompartmentWater(levels,id,share);}}
