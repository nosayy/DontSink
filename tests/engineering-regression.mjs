import assert from "node:assert/strict";
import {tickEngine,engineOutput} from "../systems/engine.js";
import {electricalTelemetry,tickElectrical,circuitState} from "../systems/electrical.js";
function simulate(throttle,cooling){let state={fuel:100,throttle,engine:100,cooling,fire:false,engineTemp:35,dt:.1};for(let i=0;i<1800;i++)Object.assign(state,tickEngine(state));return state;}
const idle=simulate(0,true),cruise=simulate(1,true),full=simulate(2,true),fault=simulate(2,false);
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
