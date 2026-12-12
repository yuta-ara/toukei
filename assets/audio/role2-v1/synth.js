/* Original procedural audio. No external dependencies. */
(function(root){
"use strict";
const SR=24000, TAU=2*Math.PI;
function note(out,midi,start,duration,amp,kind){
 const hz=440*2**((midi-69)/12), first=Math.round(start*SR), len=Math.round(duration*SR);
 for(let i=0;i<len;i++){
  const t=i/SR, e=Math.min(1,t/.012,Math.max(0,(duration-t)/.065));
  const w=Math.sin(TAU*hz*t)+(kind==="bell"?.24*Math.sin(TAU*hz*2*t):.10*Math.sin(TAU*hz*3*t));
  const at=first+i; if(at>=0&&at<out.length)out[at]+=amp*e*Math.exp(-2*t/duration)*w;
 }
}
function render(entry){
 const out=new Float32Array(Math.ceil(entry.durationSeconds*SR));
 if(entry.loop){
  const beat=60/entry.bpm;
  for(let bar=0;bar<8;bar++){
   const root=entry.bass[bar%4];
   const third=([0,5,7].includes((root-60+120)%12)?4:3);
   [root-12,root+third,root+7].forEach((n,j)=>note(out,n,(bar*4+j*.16)*beat,3.75*beat,.055,"soft"));
   for(let j=0;j<4;j++){
    const idx=(j+(bar%2)*2+Math.floor(bar/4))%4;
    if(entry.usage==="focus"&&j===3)continue;
    note(out,entry.melody[idx],(bar*4+j)*beat,.78*beat,.072,"bell");
   }
  }
 }else entry.notes.forEach(n=>note(out,n[0],n[1],n[2],n[3]*.42,"bell"));
 // zero at clip endpoints, preventing clicks at loops and stops.
 const fade=Math.min(240,Math.floor(out.length/2));
 for(let i=0;i<fade;i++){out[i]*=i/fade;out[out.length-1-i]*=i/fade;}
 out[0]=0;out[out.length-1]=0;
 return out;
}
function wav(entry){
 const samples=render(entry), buf=new ArrayBuffer(44+samples.length*2), v=new DataView(buf);
 const str=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
 str(0,"RIFF");v.setUint32(4,buf.byteLength-8,true);str(8,"WAVE");str(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,"data");v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
 return new Uint8Array(buf);
}
function create(catalog){
 let ctx, music=null, enabled=false, generation=0, bgmVol=catalog.defaults.bgmVolume, effectVol=catalog.defaults.effectVolume;
 const active=new Set(), cache=new Map();
 function stop(){generation++;if(music){try{music.stop()}catch{}music=null;}for(const s of active){try{s.stop()}catch{}}active.clear();}
 async function unlock(){const C=root.AudioContext||root.webkitAudioContext;if(!C)return false;try{ctx??=new C();if(ctx.state==="suspended")await ctx.resume();return ctx.state==="running";}catch{return false;}}
 function setEnabled(v){enabled=!!v;if(!enabled)stop();}
 function volume(bgm,fx){bgmVol=Math.max(0,Math.min(1,Number(bgm)||0));effectVol=Math.max(0,Math.min(1,Number(fx)||0));if(music)music._gain.gain.setTargetAtTime(bgmVol,ctx.currentTime,.025);}
 async function play(id){
  const entry=[...catalog.tracks,...catalog.effects].find(e=>e.id===id);
  if(!enabled||!entry||root.document?.hidden)return false;
  const token=generation;if(!await unlock()||!enabled||token!==generation||root.document?.hidden)return false;
  if(entry.loop&&music){try{music.stop()}catch{}music=null;}
  if(!entry.loop&&active.size>=4)return false;
  let b=cache.get(id);if(!b){const samples=render(entry);b=ctx.createBuffer(1,samples.length,SR);b.copyToChannel(samples,0);cache.set(id,b);if(cache.size>8)cache.delete(cache.keys().next().value);}
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=entry.loop;s._gain=g;g.gain.value=entry.loop?bgmVol:effectVol;s.connect(g);g.connect(ctx.destination);
  if(entry.loop)music=s;else active.add(s);
  s.onended=()=>{active.delete(s);if(music===s)music=null;s.disconnect();g.disconnect();};s.start();return true;
 }
 const onHide=()=>{if(root.document?.hidden)stop();};
 root.document?.addEventListener("visibilitychange",onHide);
 return {unlock,setEnabled,volume,play,stop,dispose(){setEnabled(false);root.document?.removeEventListener("visibilitychange",onHide);ctx?.close();cache.clear();}};
}
const api={render,wav,create,sampleRate:SR};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ToukeiAudio=api;
})(typeof globalThis!=="undefined"?globalThis:this);
