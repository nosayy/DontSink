import assert from "node:assert/strict";
import {tickEngine,engineOutput} from "../systems/engine.js";
import {electricalTelemetry,tickElectrical} from "../systems/electrical.js";
function simulate(throttle,cooling){let state={fuel:100,throttle,engine:100,cooling,fire:false,engineTemp:35,dt:.1};for(let i=0;i<1800;i++)Object.assign(state,tickEngine(state));return state;}
const idle=simulate(0,true),cruise=simulate(1,true),full=simulate(2,true),fault=simulate(2,false);
assert.ok(idle.engineTemp<cruise.engineTemp&&cruise.engineTemp<full.engineTemp);
assert.equal(full.engine,100);assert.ok(fault.engine<100);assert.ok(engineOutput(fault)<engineOutput(full));
const base={battery:50,generator:true,engine:100,fuel:100,pumpOn:true,power:true};
assert.ok(electricalTelemetry({...base,throttle:2}).generation>electricalTelemetry({...base,throttle:1}).generation);
assert.ok(tickElectrical({...base,generator:false,dt:.1}).battery<50);
assert.equal(tickElectrical({...base,panelFlood:75,dt:.1}).power,false);
console.log("Engine and electrical regression checks passed");
