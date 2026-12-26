import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function createInstrument(parent,{x,y,z,title,width=.85,height=.48,rotation=0}){
 const canvas=document.createElement("canvas");canvas.width=384;canvas.height=216;const ctx=canvas.getContext("2d");const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const panel=new T.Group();panel.position.set(x,y,z);panel.rotation.y=rotation;parent.add(panel);
 const frame=new T.Mesh(new T.BoxGeometry(width+.045,height+.045,.055),new T.MeshStandardMaterial({color:0x34434a,metalness:.65,roughness:.5}));panel.add(frame);
 const face=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture}));face.position.z=.029;panel.add(face);
 let last="",lastDraw=-Infinity;return {update(rows){const key=JSON.stringify(rows);if(key===last)return;const now=performance.now();if(now-lastDraw<125)return;lastDraw=now;last=key;ctx.fillStyle="#091b22";ctx.fillRect(0,0,384,216);ctx.fillStyle="#132b34";ctx.fillRect(8,8,368,38);ctx.strokeStyle="#657e86";ctx.lineWidth=3;ctx.strokeRect(5,5,374,206);ctx.fillStyle="#d8ae76";ctx.font="bold 23px monospace";ctx.fillText(title,16,32,352);rows.slice(0,4).forEach(([label,value,warn],i)=>{const yy=70+i*43;ctx.fillStyle=i%2?"#10252d":"#0c2028";ctx.fillRect(9,yy-25,366,39);ctx.font="18px monospace";ctx.fillStyle="#9bb6be";ctx.fillText(label,16,yy,156);ctx.font="bold 28px monospace";ctx.textAlign="right";ctx.fillStyle=warn?"#ff986e":"#d4f1d8";ctx.fillText(value,368,yy,184);ctx.textAlign="left";});texture.needsUpdate=true;}};
}
