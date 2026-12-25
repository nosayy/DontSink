import assert from "node:assert/strict";
import {generateVoyage,advanceWaypoint,advancePosition,bearingTo,steerState,seaCurrent,gearboxTarget,propulsionKnots,approachSignedSpeed,rudderResponse,KNOT_TO_MS} from "../systems/navigation.js";
import {generateReefs,generateDebris,updateDebris,nearestHazard,generateWeatherZones,localWeather,collisionImpact,sweptHazard,collisionThrottle} from "../world/navigation-hazards.js";
import {isRescued,pressureScore,allowsEvent} from "../gameplay/rules.js";
for(let i=0;i<100;i++){
 const seed=i/100,route=generateVoyage(seed);
 assert.deepEqual(route,generateVoyage(seed));assert.equal(route.length,4);let previous={east:0,north:0};for(const point of route){const leg=Math.hypot(point.east-previous.east,point.north-previous.north);assert.ok(leg>=179.999&&leg<=280.001);previous=point;}
 let n=0;for(const p of route){n=advanceWaypoint(n,p.east,p.north,route);}assert.equal(n,4);
 const a=generateDebris(route,seed),b=generateDebris(route,seed);updateDebris(a,42);updateDebris(b,42);assert.deepEqual(a,b);updateDebris(a,42);assert.deepEqual(a,b);
 const reefs=generateReefs(route,seed);assert.ok(nearestHazard(reefs,reefs[0].east,reefs[0].north).range<0);
 const zones=generateWeatherZones(route,seed);assert.equal(localWeather(zones,zones[0].east,zones[0].north).storm,1);
}
assert.ok(Math.abs(advancePosition(0,0,90,10).east-10)<1e-8);
assert.equal(bearingTo(0,0,10,0).bearing,90);
assert.equal(isRescued("classic",true,120,600),true);
assert.equal(isRescued("classic",false,120,600),false);
assert.equal(isRescued("classic",true,90,600),false);
for(const kind of ["reef","shoal","container","wreckage"]){
 assert.deepEqual(collisionImpact(kind,0),{damage:0,hp:0});
 assert.ok(collisionImpact(kind,2).damage>collisionImpact(kind,1).damage);
 assert.ok(collisionImpact(kind,2).hp>collisionImpact(kind,1).hp);
}
assert.deepEqual(collisionImpact("reef",2),{damage:12,hp:3});
assert.deepEqual(collisionImpact("shoal",2),{damage:10,hp:2});
assert.deepEqual(collisionImpact("container",2),{damage:12,hp:3});
assert.deepEqual(collisionImpact("wreckage",2),{damage:7,hp:2});
const healthy={leaks:[],fire:false,looseCargo:false,power:true,engine:100,rudderFault:false,fuelLeak:false,pumpClog:false,cooling:true,generator:true};
assert.equal(pressureScore(healthy),0);
for(const hp of [1,2,3])assert.equal(pressureScore({...healthy,leaks:[{userData:{hp}}]}),hp);
assert.equal(pressureScore({...healthy,fire:true,looseCargo:true}),4);
assert.equal(allowsEvent(100,0,20,()=>3,()=>4,2),false);
assert.equal(allowsEvent(100,0,20,()=>1,()=>4,2),true);
const helm={heading:0,throttle:1,rudderFault:false,flood:0};
assert.equal(steerState(1,helm).heading,15);
assert.equal(steerState(1,{...helm,storm:1}).heading,11.25);
assert.ok(Math.abs(steerState(1,{...helm,flood:75,storm:1}).heading-6.609375)<1e-8);
assert.equal(steerState(1,{...helm,rudderFault:true,storm:1}).heading,0);
assert.equal(steerState(0,{...helm,storm:1}).throttle,2);
assert.equal(steerState(-1,helm).heading,345);
assert.ok(Math.abs(seaCurrent(0,0,0,0,1).speed/seaCurrent(0,0,0,0,0).speed-4)<1e-8);
for(const [gear,knots] of [[-1,-3],[0,0],[1,4],[2,10],[3,14]]) {
 assert.equal(gearboxTarget(gear),knots);
 assert.equal(propulsionKnots({throttle:gear,engine:100,fuel:100,gearbox:true}),knots);
 assert.equal(Math.abs(propulsionKnots({throttle:gear,engine:100,fuel:0,gearbox:true})),0);
}
assert.equal(gearboxTarget(99),0);
assert.equal(approachSignedSpeed(10,-3,20),0);
assert.equal(approachSignedSpeed(0,-3,10),-3);
assert.equal(approachSignedSpeed(-3,14,10),0);
assert.equal(approachSignedSpeed(0,14,100),14);
assert.equal(rudderResponse(0,0),0);
assert.ok(rudderResponse(-3,-1)<0);
assert.ok(rudderResponse(14,3)<rudderResponse(4,1));
assert.ok(advancePosition(0,0,0,-3*KNOT_TO_MS).north<0);
assert.equal(steerState(0,{...helm,throttle:3,gearbox:true}).throttle,-1);
console.log("Navigation regression checks passed");

const obstacle={east:5,north:0,radius:1,kind:"reef"};
assert.equal(sweptHazard([obstacle],0,0,10,0).range,-1);
assert.equal(sweptHazard([obstacle],0,3,10,3).range,2);
assert.equal(sweptHazard([obstacle],0,0,0,0).range,4);
assert.equal(collisionThrottle(.18,1),1);
assert.equal(collisionThrottle(0,1),0);
assert.equal(collisionThrottle(2,1),2);

import {rescueTime as difficultyRescueTime,phaseAt as difficultyPhase,isRescued as difficultyRescued} from "../gameplay/rules.js";
for(const [difficulty,time] of [["easy",240],["normal",360],["hard",480]]){assert.equal(difficultyRescueTime("classic",difficulty),time);assert.equal(difficultyRescued("classic",true,120,time-1,difficulty),false);assert.equal(difficultyRescued("classic",true,120,time,difficulty),true);assert.equal(difficultyPhase(time,0,"classic",difficulty),"ZÁCHRANA");assert.equal(difficultyRescued("endless",true,120,time,difficulty),false);}
