export function waveHeight(wx,wz,waveTime,storm){return Math.sin(wx*.28+wz*.09+waveTime*1.5)*(.20+storm*.68)+Math.cos(wz*.32-wx*.08+waveTime)*(.12+storm*.22)+Math.sin(wx*.17+wz*.23-waveTime*.85)*(.12+storm*.42)+Math.sin(wx*.9-wz*.7+waveTime*2.2)*(.025+storm*.045)}

// Cache spatial phases per geometry; evaluate temporal phases once per update.
const phaseCache=new WeakMap();
function phases(geometry){
  let cached=phaseCache.get(geometry);
  if(cached)return cached;
  const p=geometry.attributes.position, values=new Float64Array(p.count*8);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=-p.getY(i),u=x*.28+z*.09,v=z*.32-x*.08,w=x*.17+z*.23,q=x*.9-z*.7,j=i*8;
    values[j]=Math.sin(u);values[j+1]=Math.cos(u);
    values[j+2]=Math.sin(v);values[j+3]=Math.cos(v);
    values[j+4]=Math.sin(w);values[j+5]=Math.cos(w);
    values[j+6]=Math.sin(q);values[j+7]=Math.cos(q);
  }
  phaseCache.set(geometry,values);return values;
}
export function updateOceanSurface(geometry,t,storm){
  const p=geometry.attributes.position,n=geometry.attributes.normal,k=phases(geometry);
  const a=.20+storm*.68,b=.12+storm*.22,c=.12+storm*.42,d=.025+storm*.045;
  const s1=Math.sin(t*1.5),c1=Math.cos(t*1.5),s2=Math.sin(t),c2=Math.cos(t),s3=Math.sin(-t*.85),c3=Math.cos(-t*.85),s4=Math.sin(t*2.2),c4=Math.cos(t*2.2);
  for(let i=0;i<p.count;i++){
    const j=i*8;
    const su=k[j]*c1+k[j+1]*s1,cu=(k[j+1]*c1-k[j]*s1)*a;
    const cv=k[j+3]*c2-k[j+2]*s2,sv=(k[j+2]*c2+k[j+3]*s2)*b;
    const sw=k[j+4]*c3+k[j+5]*s3,cw=(k[j+5]*c3-k[j+4]*s3)*c;
    const sq=k[j+6]*c4+k[j+7]*s4,cq=(k[j+7]*c4-k[j+6]*s4)*d;
    p.setZ(i,su*a+cv*b+sw*c+sq*d);
    const dx=.28*cu+.08*sv+.17*cw+.9*cq,dz=.09*cu-.32*sv+.23*cw-.7*cq;
    const inv=1/Math.sqrt(dx*dx+dz*dz+1);
    n.setXYZ(i,-dx*inv,dz*inv,inv);
  }
  p.needsUpdate=true;n.needsUpdate=true;
}
