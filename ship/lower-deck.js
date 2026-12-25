import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function createLowerDeck(boat,box){
const lower=new T.Group();lower.position.y=-5;boat.add(lower);box(5.8,.2,9,0,-.1,0,0x58636a,lower);box(5.8,.2,9,0,2.4,0,0x34434a,lower);for(const side of [-1,1]){box(.18,2.5,9,side*2.9,1.15,0,0x53646d,lower);box(5.8,2.5,.18,0,1.15,side*4.5,0x53646d,lower);}for(let i=0;i<6;i++)box(.65,.07,.08,0,.25+i*.32,1.65,0xaab5ba,lower);box(1.2,.65,.9,-1.7,.35,-2.8,0x66767d,lower);box(1.2,.65,.9,1.7,.35,-2.8,0x987653,lower);const lowerLamp=new T.PointLight(0xffe4bd,5,12);lowerLamp.position.set(0,2,0);lower.add(lowerLamp);
const doorMeshes=[];for(const z of [-2,2]){for(const x of [-1.85,1.85])box(2.1,2.4,.15,x,1.1,z,0x53646d,lower);box(1.6,.35,.15,0,2.1,z,0x53646d,lower);const door=box(1.55,1.95,.16,0,.98,z,0x84949c,lower);door.visible=false;doorMeshes.push(door);}return {lower,lowerLamp,doorMeshes};
}
