const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export function sinkingPose(seconds,initial,direction){const t=clamp(seconds,0,24),dip=smooth(t/24),tilt=smooth(t/13)*(1-.65*smooth((t-16)/8));return {y:initial.y-12*dip,pitch:initial.pitch+direction*1.05*tilt,roll:initial.roll+.19*Math.sin(t*.45)*smooth(t/5),done:t>=24};}
