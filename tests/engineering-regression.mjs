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
