export function tickPump({pumpOn,power,pumpClog,pumpHealth,flood,dt,pumpMultiplier}){if(pumpOn&&power&&!pumpClog&&pumpHealth>0&&flood>0){flood=Math.max(0,flood-dt*.8*pumpMultiplier);pumpHealth=Math.max(0,pumpHealth-dt*.12);if(pumpHealth<=0)pumpOn=false}return {flood,pumpHealth,pumpOn};}

export function getPumpLabel({pumpClog,pumpHealth,power,pumpOn}){return pumpClog?"VYČISTIŤ FILTER":pumpHealth<=0?"OPRAVIŤ ČERPADLO":!power?"BEZ ELEKTRINY":pumpOn?"VYPNÚŤ ČERPADLO":"ZAPNÚŤ ČERPADLO";}
export function applyPumpAction({elapsed,pumpAt,pumpClog,pumpHealth,pumpOn,power}){if(elapsed-pumpAt>=.6){pumpAt=elapsed;if(pumpClog)pumpClog=false;else if(pumpHealth<=0){pumpHealth=100;pumpOn=false;}else if(power)pumpOn=!pumpOn;}return {pumpAt,pumpClog,pumpHealth,pumpOn};}
