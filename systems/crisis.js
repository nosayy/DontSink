export function tickCrisis({fire,engine,looseCargo,flood,dt}){if(fire){engine=Math.max(0,engine-dt*.3);if(engine<=0)fire=false}if(looseCargo)flood=Math.min(100,flood+dt*.07);return {fire,engine,flood};}

export function applyCrisisAction(px,pz,{elapsed,fireAt,fire,looseCargo}){let handled=false;if(!(elapsed-fireAt<.7)){if(fire&&Math.hypot(px-2.65,pz-3.8)<1.65){fire=false;fireAt=elapsed;handled=true}else if(looseCargo&&Math.hypot(px,pz-4.8)<1.8){looseCargo=false;fireAt=elapsed;handled=true}}return {handled,fireAt,fire,looseCargo};}
