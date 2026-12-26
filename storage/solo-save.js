import {validLeak} from "../systems/hull-damage.js?v=hull116";
import {validFloodBias} from "../systems/compartments.js?v=hull116";
function validDamageState(s){return (s.leaks===undefined||Array.isArray(s.leaks)&&s.leaks.length<=12&&s.leaks.every(v=>validLeak(v,s.elapsed))&&new Set(s.leaks.map(v=>v.id)).size===s.leaks.length)&&(s.floodBias===undefined||validFloodBias(s.floodBias,s.compartments));}
const PRIMARY="ds.soloSave",BACKUP="ds.soloSave.backup",VERSION=1;
function decode(raw){try{const v=JSON.parse(raw);if(!v||v.version!==VERSION||!Number.isFinite(v.savedAt)||!v.state||typeof v.state!=="object"||Array.isArray(v.state))return null;const s=v.state;if(!Number.isFinite(s.elapsed)||s.elapsed<0||!Number.isFinite(s.flood)||s.flood<0||s.flood>100||!Number.isFinite(s.x)||!Number.isFinite(s.z)||!["classic","night","damaged","endless"].includes(s.scenario)||!["easy","normal","hard"].includes(s.difficulty))return null;if(!validDamageState(s))return null;return v}catch{return null}}
export function readSoloSave(storage,accept=()=>true){try{storage=storage??localStorage;for(const key of [PRIMARY,BACKUP]){const save=decode(storage.getItem(key));if(save&&accept(save.state))return save}return null}catch{return null}}
export function writeSoloSave(state,storage){try{storage=storage??localStorage;const raw=JSON.stringify({version:VERSION,savedAt:Date.now(),state});if(!decode(raw))return false;const previous=storage.getItem(PRIMARY);if(decode(previous))storage.setItem(BACKUP,previous);storage.setItem(PRIMARY,raw);return true}catch{return false}}
export function clearSoloSave(storage){try{storage=storage??localStorage;storage.removeItem(PRIMARY);storage.removeItem(BACKUP);return true}catch{return false}}

