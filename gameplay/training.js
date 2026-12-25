export function createTrainingLessons(read){return [
["Pohybuj sa joystickom alebo WASD.",null,()=>{const {x,z,origin}=read();return Math.hypot(x-origin[0],z-origin[1])>1.5}],
["Priblíž sa k žltej šípke a kladivom oprav prasklinu.",[3.75,1],()=>read().leaks.length===0],
["Prepnúť na vedro a stlačiť NABRAŤ.",null,()=>read().bucket>0],
["Choď k okraju a stlač VYLIAŤ.",[3.3,1],()=>read().bucket===0],
["Pri kabíne stlač POISTKA.",[0,-3.65],()=>read().power],
["Pri modrom čerpadle stlač ZAPNÚŤ ČERPADLO.",[2.7,.1],()=>read().pumpOn],
["Pri kormidle nastav kurz 045° a zapni PLYN.",[0,-3.1],()=>{const {heading,throttle}=read();return heading===45&&throttle>0}],
["Pri vysielačke stlač SOS.",[-.8,-3.1],()=>read().sos]];}
