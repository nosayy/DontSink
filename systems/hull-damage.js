// Small, deterministic damage model. Only the authoritative simulation advances it.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function validLeak(v,elapsed=Infinity){
 return !!v&&Number.isSafeInteger(v.id)&&v.id>0&&Number.isFinite(v.x)&&Number.isFinite(v.z)&&Math.abs(v.x)<=4&&Math.abs(v.z)<=7&&[1,2,3].includes(v.hp)
 &&(v.stress===undefined||Number.isFinite(v.stress)&&v.stress>=0&&v.stress<1)
 &&(v.temporaryRepairAt==null||Number.isFinite(v.temporaryRepairAt)&&v.temporaryRepairAt>=0&&v.temporaryRepairAt<=elapsed);
}
export function leakRecord(l){
 const d=l.userData;
 return {id:d.id,x:l.position.x,z:l.position.z,hp:d.hp,stress:Math.min(.999,Math.floor((d.stress??0)*1000)/1000),temporaryRepairAt:d.temporaryRepairAt??null};
}
export function restoreLeakDamage(l,v){
 l.userData.hp=v.hp;
 l.userData.stress=v.stress??0;
 if(v.temporaryRepairAt==null)delete l.userData.temporaryRepairAt;
 else l.userData.temporaryRepairAt=v.temporaryRepairAt;
}
export function repairDamage(d,elapsed){
 d.hp=Math.max(0,d.hp-1);d.stress=0;
 if(d.hp>0)d.temporaryRepairAt=elapsed;
 else delete d.temporaryRepairAt;
 return d.hp;
}
export function impactDamage(d,hp){
 d.hp=Math.min(3,d.hp+Math.max(1,hp-1));
 d.stress=0;delete d.temporaryRepairAt;
}
export function tickHullDamage(l,{dt,elapsed,storm=0,speed=0,roll=0,pitch=0,flood=0}){
 const d=l.userData;
 if(d.hp>=3){d.stress=0;return false;}
 const rough=clamp(storm,0,1),motion=clamp(Math.abs(speed)/10,0,1);
 const depth=clamp((-l.position.x*Math.sin(roll)+l.position.z*Math.sin(pitch)+flood*.004)/1.5,0,1);
 const patched=Number.isFinite(d.temporaryRepairAt);
 const load=Math.max(0,rough*.65+motion*.35+depth*.25-.35);
 d.stress=clamp((d.stress??0)+clamp(dt,0,.1)*(patched?1.6:1)*load/65,0,1);
 if(d.stress<1&&!(patched&&elapsed-d.temporaryRepairAt>=Math.max(45,120-rough*60)))return false;
 d.hp++;d.stress=0;delete d.temporaryRepairAt;return true;
}
