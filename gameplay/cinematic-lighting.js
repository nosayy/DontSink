const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function createFilmLighting(T,scene,sun,hemi){
 const saved={background:scene.background.clone(),fog:scene.fog.color.clone(),near:scene.fog.near,far:scene.fog.far,sun:sun.color.clone(),position:sun.position.clone(),si:sun.intensity,hi:hemi.intensity};
 const warm=new T.Color(0xe9a46c),storm=new T.Color(0x263e52),night=new T.Color(0x101e2c);
 const rim=new T.DirectionalLight(0x8bcfff,0);rim.position.set(-8,5,-12);scene.add(rim);
 return {update(kind,t){const dark=kind==="intro"?ease((t-35)/15):ease((t-20)/15);scene.background.copy(warm).lerp(kind==="intro"?storm:night,dark);scene.fog.color.copy(scene.background);scene.fog.near=18+dark*12;scene.fog.far=115-dark*35;sun.color.setRGB(1,.72+dark*.12,.48+dark*.4);sun.position.set(12,5+dark*7,-18);sun.intensity=2.8-dark*2;hemi.intensity=1.5-dark*.85;rim.intensity=dark*1.6;},dispose(){scene.background.copy(saved.background);scene.fog.color.copy(saved.fog);scene.fog.near=saved.near;scene.fog.far=saved.far;sun.color.copy(saved.sun);sun.position.copy(saved.position);sun.intensity=saved.si;hemi.intensity=saved.hi;scene.remove(rim);}};
}
