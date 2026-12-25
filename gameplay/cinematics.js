// Cinematic timeline, independent of simulation time.
export const cinematicDuration=60;
export function createCinematic(kind,onFinish){
 if(!["intro","outro"].includes(kind))throw new Error("Unknown cinematic");
 let elapsed=0,finished=false;
 function finish(){if(finished)return;finished=true;onFinish?.();}
 return {
  kind,get elapsed(){return elapsed},get finished(){return finished},
  get skippable(){return kind==="intro"},
  skip(){if(kind!=="intro"||finished)return false;finish();return true;},
  tick(dt){if(!finished){elapsed=Math.min(cinematicDuration,elapsed+Math.max(0,Math.min(.25,Number.isFinite(dt)?dt:0)));if(elapsed>=cinematicDuration)finish();}return elapsed;},
  get scene(){return kind==="intro"?(elapsed<10?"harbor":elapsed<20?"boarding":elapsed<35?"departure":elapsed<50?"weather":"arrival"):(elapsed<20?"return":elapsed<35?"silence":elapsed<55?"megalodon":"credits");}
 };
}
