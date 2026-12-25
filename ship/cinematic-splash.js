// Pooled deterministic spray, active only during the mechanical shark reveal.
export function createCinematicSplash(T){
 const count=240,positions=new Float32Array(count*3),seeds=new Float32Array(count*4);
 for(let i=0;i<count;i++){seeds[i*4]=(i*.61803398875)%1;seeds[i*4+1]=(i*.754877666)%1;seeds[i*4+2]=(i*.56984029)%1;seeds[i*4+3]=(i*.438579)%1;}
 const geo=new T.BufferGeometry();const attr=new T.BufferAttribute(positions,3);attr.setUsage(T.DynamicDrawUsage);geo.setAttribute("position",attr);
 const mat=new T.PointsMaterial({color:0xc9eaff,size:.19,transparent:true,opacity:.8,depthWrite:false,sizeAttenuation:true});
 const root=new T.Points(geo,mat);root.frustumCulled=false;root.visible=false;
 return {root,update(t,x,z){root.visible=t>=35&&t<55;if(!root.visible)return;root.position.set(x,0,z);const strength=Math.max(.15,1-Math.max(0,t-43)/12);mat.opacity=.8*strength;
 for(let i=0;i<count;i++){const j=i*4,p=i*3,age=((t-35)*.75+seeds[j])%1,angle=seeds[j+1]*Math.PI*2,r=1.5+age*(2+seeds[j+2]*5);positions[p]=Math.cos(angle)*r;positions[p+1]=Math.max(0,4*age*(1-age)*(1+seeds[j+3]*4)*strength);positions[p+2]=Math.sin(angle)*r*1.6;}
 attr.needsUpdate=true;},dispose(){root.removeFromParent();geo.dispose();mat.dispose();}};
}
