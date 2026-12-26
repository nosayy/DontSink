import assert from "node:assert/strict";
import {tickEngine,engineOutput,tickFuel,engineLoad} from "../systems/engine.js";
import {electricalTelemetry,tickElectrical,circuitState} from "../systems/electrical.js";
function simulate(throttle,cooling){let state={fuel:100,throttle,engine:100,cooling,fire:false,engineTemp:35,dt:.1};for(let i=0;i<1800;i++)Object.assign(state,tickEngine(state));return state;}
const idle=simulate(0,true),cruise=simulate(1,true),full=simulate(3,true),fault=simulate(3,false);
assert.ok(idle.engineTemp<cruise.engineTemp&&cruise.engineTemp<full.engineTemp);
assert.equal(full.engine,100);assert.ok(fault.engine<100);assert.ok(engineOutput(fault)<engineOutput(full));
const base={battery:50,generator:true,engine:100,fuel:100,pumpOn:true,power:true};
assert.ok(electricalTelemetry({...base,throttle:2}).generation>electricalTelemetry({...base,throttle:1}).generation);
assert.ok(tickElectrical({...base,generator:false,dt:.1}).battery<50);
assert.equal(tickElectrical({...base,panelFlood:75,dt:.1}).power,false);
console.log("Engine and electrical regression checks passed");

const dry={bow:0,midship:0,stern:0};
const circuits=compartments=>circuitState({power:true,battery:100,compartments});
assert.equal(circuits({...dry,stern:85}).lighting,false);
assert.equal(circuits({...dry,bow:95}).radio,false);
assert.equal(circuits({...dry,bow:95}).lighting,true);
assert.equal(circuits({...dry,midship:85}).pump,false);
assert.equal(circuits({...dry,stern:85}).radio,true);
assert.ok(tickEngine({fuel:100,throttle:2,engine:100,cooling:true,fire:false,engineTemp:72,dt:1,engineRoomFlood:90}).engine<100);
console.log("Compartment cascade checks passed");

import {tickPump} from "../systems/pump.js";
const pump={pumpOn:true,power:true,pumpClog:false,pumpHealth:100,flood:30,dt:1,pumpMultiplier:1,localFlood:60};
assert.equal(tickPump({...pump,localFlood:0}).flood,30);
assert.ok(tickPump(pump).flood<tickPump({...pump,pumpHealth:25}).flood);
assert.ok(tickPump({...pump,localFlood:80}).pumpHealth<tickPump({...pump,localFlood:30}).pumpHealth);
assert.equal(tickPump({...pump,power:false}).flood,30);
assert.equal(tickPump({...pump,pumpHealth:.01}).pumpOn,false);
assert.ok(Math.abs(tickPump({...pump,localFlood:.3}).flood-29.9)<1e-8);
console.log("Pump intake and wear checks passed");

const fireState={fuel:100,throttle:0,engine:100,cooling:true,fire:true,engineTemp:35,dt:1};
assert.ok(tickEngine(fireState).engine<100);
assert.ok(tickEngine({...fireState,fuelLeak:true}).engine<tickEngine(fireState).engine);
assert.equal(tickEngine({...fireState,fire:false,fuelLeak:true}).engine,100);
console.log("Fire and fuel leak cascade checks passed");

import {stabilityTargets,updateBuoyancy} from "../ship/buoyancy.js";
const calm={elapsed:0,wind:0,cargoItems:[],flood:30};
const balanced=stabilityTargets({...calm,compartments:{bow:30,midship:30,stern:30}});
const aft=stabilityTargets({...calm,compartments:{bow:0,midship:0,stern:90}});
const fore=stabilityTargets({...calm,compartments:{bow:90,midship:0,stern:0}});
assert.ok(aft.pitch>balanced.pitch&&fore.pitch<balanced.pitch);
assert.ok(aft.restoring<balanced.restoring);
assert.ok(Math.abs(aft.pitch+fore.pitch)<1e-8);
assert.ok(stabilityTargets({...calm,flood:100,compartments:{bow:100,midship:100,stern:100}}).restoring>=.30);
console.log("Asymmetric flooding stability checks passed");

function recover(flood){const boat={rotation:{x:0,z:.25},position:{y:0}};for(let i=0;i<30;i++)updateBuoyancy(boat,{...calm,flood,dt:1/60});return boat.rotation.z;}
assert.ok(recover(90)>recover(0));
assert.ok(recover(0)>=0&&recover(90)<=.32);
console.log("Damaged vessel recovery checks passed");

import {steerState} from "../systems/navigation.js";
const helm={heading:0,throttle:1,rudderFault:false};
assert.equal(steerState(1,helm).heading,15);
assert.ok(steerState(1,{...helm,flood:90}).heading<15);
assert.equal(steerState(1,{...helm,rudderFault:true}).heading,0);
assert.equal(steerState(0,{...helm,flood:90}).throttle,2);
assert.ok(steerState(-1,{...helm,flood:90}).heading>345);
console.log("Flood-dependent helm checks passed");

const fuelAt=throttle=>tickFuel({fuel:100,dt:10,throttle,fuelMultiplier:1,engineTemp:70,fuelLeak:false});
assert.ok(fuelAt(0)>fuelAt(1)&&fuelAt(1)>fuelAt(2)&&fuelAt(2)>fuelAt(3));
assert.equal(fuelAt(-1),fuelAt(1));
assert.ok(fuelAt(-1)<100);
assert.equal(engineLoad(3),1);
assert.ok(electricalTelemetry({...base,throttle:3}).generation>electricalTelemetry({...base,throttle:2}).generation);

import {refuelFromReserve,voyageSupplies} from "../systems/engine.js";
assert.deepEqual(refuelFromReserve(90,35),{fuel:100,reserve:25});assert.deepEqual(refuelFromReserve(10,5),{fuel:15,reserve:0});assert.deepEqual(refuelFromReserve(10,0),{fuel:10,reserve:0});for(const difficulty of ["easy","normal","hard"]){let fuel=0,reserve=voyageSupplies(difficulty).fuelReserve;const total=reserve;for(let i=0;i<10;i++){const next=refuelFromReserve(fuel,reserve);fuel=next.fuel;reserve=next.reserve;assert.equal(fuel+reserve,total);assert.ok(fuel<=100&&reserve>=0);}}

import {takeRepairBoards} from "../systems/engine.js";
let reserve=4,host=0,guest=0;for(let i=0;i<20;i++){({held:host,reserve}=takeRepairBoards(host,reserve));({held:guest,reserve}=takeRepairBoards(guest,reserve));assert.equal(host+guest+reserve,4);assert.ok(reserve>=0);}assert.equal(host,3);assert.equal(guest,1);assert.equal(reserve,0);


import {createCompartments,createFloodBias,validFloodBias,totalFlood,adjustWater,transferWater,reconcileWater} from "../systems/compartments.js";
import {tickCompartmentFlood,dynamicLeakFlow} from "../systems/flooding.js";
import {repairDamage,impactDamage,tickHullDamage,leakRecord,restoreLeakDamage,validLeak} from "../systems/hull-damage.js";
import {validState,makeSnapshot} from "../multiplayer/protocol.js";
import {createStateDelta} from "../multiplayer/state-delta.js";
import {writeSoloSave,readSoloSave} from "../storage/solo-save.js";
import {writeCoopWorld,readCoopWorld} from "../storage/coop-save.js";
import {tickDirector} from "../gameplay/rules.js";
const breach=(hp=1,x=3.75,z=-3)=>({position:{x,z},userData:{id:1,hp,stress:0}});
const runFlood=(doors,seconds=60,leaks=[breach(3)],start=createCompartments())=>{
 const levels={...start},bias=createFloodBias();
 for(let i=0;i<seconds*10;i++){const previous=totalFlood(levels);const result=tickCompartmentFlood(levels,{flood:previous,leaks,dt:.1,elapsed:100+i*.1,leakMultiplier:1,doors,bias});assert.ok(result>=previous-1e-8);assert.ok(validFloodBias(bias,levels));}
 return {levels,bias};
};
const closed=runFlood([false,false]),open=runFlood([true,true]);
assert.ok(closed.levels.bow>closed.levels.midship&&closed.levels.midship>closed.levels.stern);
assert.ok(open.levels.stern>closed.levels.stern);
assert.ok(closed.bias.bow>0);
const nearlyFull=runFlood([false,false],.1,[breach(3)],{bow:99.99,midship:0,stern:0});
assert.ok(nearlyFull.levels.midship<1&&nearlyFull.levels.stern<.01);
const water={bow:80,midship:20,stern:0},bias={bow:40,midship:-10,stern:0};
const total=totalFlood(water),moment=bias.bow+bias.midship+bias.stern;
assert.equal(transferWater(water,bias,"bow","midship",50),50);
assert.equal(totalFlood(water),total);
assert.ok(Math.abs(bias.bow+bias.midship+bias.stern-moment)<1e-8);
adjustWater(water,bias,"midship",-35);
assert.ok(validFloodBias(bias,water));
assert.equal(water.midship,35);
reconcileWater(water,bias,0);assert.deepEqual(water,createCompartments());assert.deepEqual(bias,createFloodBias());
assert.ok(dynamicLeakFlow(breach(3))>dynamicLeakFlow(breach(1)));
assert.ok(dynamicLeakFlow(breach(2),{flood:90})<dynamicLeakFlow(breach(2),{flood:0}));
const sideState={...calm,compartments:{bow:30,midship:30,stern:30}};
assert.ok(stabilityTargets({...sideState,floodBias:{bow:30,midship:20,stern:0}}).roll<0);
assert.ok(stabilityTargets({...sideState,floodBias:{bow:-30,midship:-20,stern:0}}).roll>0);
const broken=breach(3);assert.equal(repairDamage(broken.userData,10),2);
assert.equal(broken.userData.temporaryRepairAt,10);
assert.ok(!tickHullDamage(broken,{dt:.1,elapsed:20,storm:0}));
assert.ok(tickHullDamage(broken,{dt:.1,elapsed:70,storm:1}));
assert.equal(broken.userData.hp,3);
repairDamage(broken.userData,71);impactDamage(broken.userData,2);assert.equal(broken.userData.hp,3);assert.equal(broken.userData.temporaryRepairAt,undefined);
const calmLeak=breach(),roughLeak=breach();for(let i=0;i<3000;i++){tickHullDamage(calmLeak,{dt:.1,elapsed:i*.1});tickHullDamage(roughLeak,{dt:.1,elapsed:i*.1,storm:1,speed:10,roll:-.2,flood:60});}
assert.equal(calmLeak.userData.hp,1);assert.equal(roughLeak.userData.hp,3);
for(let i=0;i<3;i++)repairDamage(roughLeak.userData,400+i);assert.equal(roughLeak.userData.hp,0);
const hostLeak=breach(3);repairDamage(hostLeak.userData,42);hostLeak.userData.stress=.54321;
const record=leakRecord(hostLeak);assert.ok(validLeak(record,50));const guestLeak=breach();restoreLeakDamage(guestLeak,record);assert.deepEqual(leakRecord(guestLeak),record);
const cargoItems=Array.from({length:4},(_,id)=>({id,x:0,z:0,owner:"",used:false}));
const snapshot={...makeSnapshot({elapsed:50,flood:30,cargoItems,leaks:[hostLeak]}),compartments:sideState.compartments,floodBias:{bow:30,midship:0,stern:-15},netSeq:1};
assert.ok(validState(snapshot));assert.ok(!validState({...snapshot,floodBias:{bow:31,midship:0,stern:0}}));
assert.ok(!validState({...snapshot,leaks:[{...record,stress:1}]}));
assert.ok(!validState({...snapshot,leaks:[{...record,temporaryRepairAt:51}]}));
assert.ok(!validState({...snapshot,leaks:[record,record]}));
const sender=createStateDelta(),receiver=createStateDelta();
assert.deepEqual(receiver.decode(sender.encode(snapshot,0),validState),snapshot);
const nextState={...snapshot,netSeq:2,leaks:[{...record,hp:1,stress:0,temporaryRepairAt:50}],floodBias:{bow:20,midship:0,stern:-15}};
assert.deepEqual(receiver.decode(sender.encode(nextState,100),validState),nextState);
function memoryStorage(){const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};}
const storage=memoryStorage(),save={...snapshot,x:0,z:0,scenario:"classic",difficulty:"normal"};
assert.ok(writeSoloSave(save,storage));assert.deepEqual(readSoloSave(storage).state,JSON.parse(JSON.stringify(save)));
assert.ok(writeSoloSave({...save,elapsed:51},storage));
storage.setItem("ds.soloSave",JSON.stringify({version:1,savedAt:1,state:{...save,floodBias:{bow:999,midship:0,stern:0}}}));assert.equal(readSoloSave(storage).state.elapsed,50);
assert.ok(writeCoopWorld("ABC234",save,storage));assert.deepEqual(readCoopWorld("ABC234",storage).state,JSON.parse(JSON.stringify(save)));
assert.ok(writeCoopWorld("ABC234",{...save,elapsed:51},storage));
storage.setItem("ds.coop.world.ABC234","broken");assert.equal(readCoopWorld("ABC234",storage).state.elapsed,50);
const legacy={...save};delete legacy.floodBias;delete legacy.compartments;legacy.leaks=[{id:1,x:3.75,z:0,hp:1}];
assert.ok(writeSoloSave(legacy,storage));assert.ok(writeCoopWorld("ABC234",legacy,storage));
assert.equal(tickDirector(250,0,0,()=>0,()=>5,"classic","easy").directorPhase,"ZÁCHRANA");
assert.notEqual(tickDirector(250,0,0,()=>0,()=>5,"classic","hard").directorPhase,"ZÁCHRANA");
console.log("Progressive hull damage, bulkheads, lateral stability, repair, CO-OP and save regressions passed");

import {leakageDemand} from "../systems/electrical.js";
assert.equal(leakageDemand({power:false,compartments:{bow:100}}),0);
assert.equal(leakageDemand({power:true,compartments:{bow:35}}),0);
assert.ok(leakageDemand({power:true,compartments:{bow:75,stern:75}})>leakageDemand({power:true,compartments:{bow:55}}));

import {tripFloodedBreakers,canResetBreaker} from "../systems/electrical.js";
{const b={pump:true,lighting:true,radio:true};assert.equal(tripFloodedBreakers(b,{midship:72,stern:0,bow:0}),1);assert.equal(b.pump,false);assert.equal(b.radio,true);assert.equal(tripFloodedBreakers(b,{midship:90}),0);assert.equal(canResetBreaker("pump",{midship:57}),false);assert.equal(canResetBreaker("pump",{midship:56}),true);assert.equal(leakageDemand({power:true,compartments:{midship:75},breakers:b}),0);}

import {cascadeEngineFaults} from "../systems/engine.js";
{const healthy={engine:100,engineTemp:40,engineRoomFlood:0,generator:true,cooling:true,fuelLeak:false};assert.deepEqual(cascadeEngineFaults(healthy),{generator:true,cooling:true,fuelLeak:false});assert.equal(cascadeEngineFaults({...healthy,engineRoomFlood:78}).cooling,false);assert.equal(cascadeEngineFaults({...healthy,engineRoomFlood:88}).generator,false);assert.equal(cascadeEngineFaults({...healthy,engine:15}).generator,false);assert.equal(cascadeEngineFaults({...healthy,engine:40,engineTemp:125}).fuelLeak,true);assert.equal(cascadeEngineFaults({...healthy,generator:false}).generator,false);}
