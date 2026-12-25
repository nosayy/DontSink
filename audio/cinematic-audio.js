// Original synthesized score; no external media or copyrighted recordings.
export function createCinematicAudio(kind){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return {update(){},dispose(){}};
 let ctx;try{ctx=new AC();}catch{return {update(){},dispose(){}};}
 const master=ctx.createGain();master.gain.value=.12;master.connect(ctx.destination);
 let last=-1,closed=false,thunderMask=0;
 const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=buffer.getChannelData(0);let brown=0;
 for(let i=0;i<samples.length;i++){brown=(brown+.025*(Math.random()*2-1))/1.025;samples[i]=brown*3;}
 const wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),windGain=ctx.createGain();wind.buffer=buffer;wind.loop=true;filter.type="lowpass";filter.frequency.value=700;windGain.gain.value=.12;wind.connect(filter);filter.connect(windGain);windGain.connect(master);wind.start();
 function thunder(){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),now=ctx.currentTime;s.buffer=buffer;f.type="lowpass";f.frequency.value=140;g.gain.setValueAtTime(.8,now);g.gain.exponentialRampToValueAtTime(.001,now+2.8);s.connect(f);f.connect(g);g.connect(master);s.start();s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};}
 
 function tone(freq,duration,volume,type="sine"){
 if(closed)return;const now=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.12);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(master);o.start(now);o.stop(now+duration+.03);o.onended=()=>{o.disconnect();g.disconnect();};
 }
 ctx.resume().catch(()=>{});
 return {update(t){const storm=kind==="intro"?Math.max(0,Math.min(1,(t-35)/8)):0;windGain.gain.setTargetAtTime(.12+storm*.65,ctx.currentTime,.25);filter.frequency.setTargetAtTime(400+storm*1800,ctx.currentTime,.25);if(kind==="intro"){if(t>=43.7&&!(thunderMask&1)){thunderMask|=1;thunder();}if(t>=49.9&&!(thunderMask&2)){thunderMask|=2;thunder();}}const beat=Math.floor(t/2);if(beat===last)return;last=beat;const dark=kind==="intro"?t>=35:t>=20;const notes=dark?[55,65.41,58.27,49]:[130.81,164.81,196,146.83];const f=notes[beat%4];if(kind==="intro"&&t>=20)tone(42+storm*8,2.2,.12,"triangle");tone(f,2.4,.22,"triangle");tone(f*(dark?1.5:2),2.1,.09);if(kind==="outro"&&t>=35&&t<55){tone(32.7,1.8,.35,"sawtooth");tone(46.25,1.4,.13,"triangle");}if(kind==="outro"&&t>=56)master.gain.setTargetAtTime(.015,ctx.currentTime,.5);},dispose(){closed=true;ctx.close().catch(()=>{});}};
}
