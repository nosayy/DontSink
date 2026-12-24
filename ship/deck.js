import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function createDeck(boat,box,woodTex,woodBump){
for(let i=0;i<14;i++){const plank=box(7.8,.14,.96,0,.07,i-6.5,i%2?0xf4e1c6:0xe4c7a2,boat);plank.material.map=woodTex;plank.material.roughness=.82;plank.material.bumpMap=woodBump;plank.material.bumpScale=.008;plank.material.color.setHex(i%2?0xffead5:0xe9d5bd);plank.material.map=woodTex.clone();plank.material.map.offset.set((i*.173)%1,0);plank.material.map.wrapS=T.RepeatWrapping;plank.material.map.needsUpdate=true;}for(const x of [-3.9,3.9])box(.25,1.05,14,x,.55,0,0x895b38,boat);for(const z of [-6.9,6.9])box(8,1.05,.25,0,.55,z,0x895b38,boat);

}
