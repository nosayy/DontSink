const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function readPose(d,previousTool){const remoteSwimming=d.swimming===true;return {remoteSwimming,rx:clamp(d.x,remoteSwimming?-12:-3.45,remoteSwimming?12:3.45),rz:clamp(d.z,remoteSwimming?-12:-6.4,remoteSwimming?18:6.4),remoteBelow:d.below===true,remoteTool:["hammer","bucket"].includes(d.tool)?d.tool:previousTool}}
