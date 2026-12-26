import {validLeak} from "../systems/hull-damage.js?v=hull116";
import {validFloodBias} from "../systems/compartments.js?v=hull116";
function validDamageState(s){return (s.leaks===undefined||Array.isArray(s.leaks)&&s.leaks.length<=12&&s.leaks.every(v=>validLeak(v,s.elapsed))&&new Set(s.leaks.map(v=>v.id)).size===s.leaks.length)&&(s.floodBias===undefined||validFloodBias(s.floodBias,s.compartments));}
const PREFIX="ds.coop.world.",VERSION=1;
const validCode=code=>typeof code==="string"&&/^[A-Z2-9]{6}$/.test(code);
function decode(raw,code){try{const v=JSON.parse(raw);return v?.version===VERSION&&v.code===code&&validCode(code)&&Number.isFinite(v.savedAt)&&v.state&&Number.isFinite(v.state.elapsed)&&v.state.elapsed>=0&&Number.isFinite(v.state.flood)&&v.state.flood>=0&&v.state.flood<=100&&validDamageState(v.state)? v:null}catch{return null}}
export function readCoopWorld(code,storage=localStorage){if(!validCode(code))return null;try{return decode(storage.getItem(PREFIX+code),code)||decode(storage.getItem(PREFIX+code+".backup"),code)}catch{return null}}
export function writeCoopWorld(code,state,storage=localStorage){if(!validCode(code))return false;try{const key=PREFIX+code,raw=JSON.stringify({version:VERSION,code,savedAt:Date.now(),state});if(!decode(raw,code))return false;const previous=storage.getItem(key);if(decode(previous,code))storage.setItem(key+".backup",previous);storage.setItem(key,raw);return true}catch{return false}}
export function listCoopWorlds(storage=localStorage){try{const codes=new Set();for(let i=0;i<storage.length;i++){const key=storage.key(i);if(key?.startsWith(PREFIX)){const code=key.slice(PREFIX.length).split(".")[0];if(validCode(code))codes.add(code)}}return [...codes].map(code=>readCoopWorld(code,storage)).filter(Boolean).sort((a,b)=>b.savedAt-a.savedAt)}catch{return []}}

