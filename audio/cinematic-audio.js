// Original synthesized score; no external media or copyrighted recordings.
export function createCinematicAudio(kind){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return {update(){},dispose(){}};
 let ctx;try{ctx=new AC();}catch{return {update(){},dispose(){}};}
 const master=ctx.createGain();master.gain.value=.12;master.connect(ctx.destination);
 let last=-1,closed=false;
 function tone(freq,duration,volume,type="sine"){
 if(closed)return;const now=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.12);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(master);o.start(now);o.stop(now+duration+.03);o.onended=()=>{o.disconnect();g.disconnect();};
 }
 ctx.resume().catch(()=>{});
 return {update(t){const beat=Math.floor(t/2);if(beat===last)return;last=beat;const dark=kind==="intro"?t>=35:t>=20;const notes=dark?[55,65.41,58.27,49]:[130.81,164.81,196,146.83];const f=notes[beat%4];tone(f,2.4,.22,"triangle");tone(f*(dark?1.5:2),2.1,.09);if(kind==="outro"&&t>=35&&t<55){tone(32.7,1.8,.35,"sawtooth");tone(46.25,1.4,.13,"triangle");}if(kind==="outro"&&t>=56)master.gain.setTargetAtTime(.015,ctx.currentTime,.5);},dispose(){closed=true;ctx.close().catch(()=>{});}};
}
