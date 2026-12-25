import assert from "node:assert/strict";
import {generateVoyage,advanceWaypoint,advancePosition,bearingTo,steerState,seaCurrent} from "../systems/navigation.js";
import {generateReefs,generateDebris,updateDebris,nearestHazard,generateWeatherZones,localWeather,collisionImpact} from "../world/navigation-hazards.js";
import {isRescued,pressureScore,allowsEvent} from "../gameplay/rules.js";
for(let i=0;i<100;i++){
 const seed=i/100,route=generateVoyage(seed);
 assert.deepEqual(route,generateVoyage(seed));assert.equal(route.length,4);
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
console.log("Navigation regression checks passed");
