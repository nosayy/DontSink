const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function readPose(d,previousTool){const remoteSwimming=d.swimming===true;return {remoteSwimming,rx:clamp(d.x,remoteSwimming?-12:-3.45,remoteSwimming?12:3.45),rz:clamp(d.z,remoteSwimming?-12:-6.4,remoteSwimming?18:6.4),remoteBelow:d.below===true,remoteTool:["hammer","bucket"].includes(d.tool)?d.tool:previousTool}}

export function syncCargo(cargoItems,cargo){if(Array.isArray(cargo)&&cargo.length===4)for(const v of cargo){if(!v||typeof v!=="object")continue;const item=cargoItems.find(i=>i.id===v.id);if(item&&Number.isFinite(v.x)&&Number.isFinite(v.z)&&["","host","guest"].includes(v.owner)){item.x=Math.max(-3.45,Math.min(3.45,v.x));item.z=Math.max(-6.4,Math.min(6.4,v.z));item.owner=v.owner;item.used=v.used===true}}}
