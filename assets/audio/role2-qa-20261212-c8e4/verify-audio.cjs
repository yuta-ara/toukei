"use strict";
// Run from any cwd after PRs #106 and #108 are available.
const assert=require("node:assert/strict");
const synth=require("../role2-v1/synth.js");
const catalog=require("../role2-v1/catalog.json");
const adapter=require("../role2-integration-v1/quiz-audio.js");
const db=x=>20*Math.log10(x);
const round=(x,n=2)=>Number(x.toFixed(n));
async function main(){
 const entries=[...catalog.tracks,...catalog.effects];
 assert.equal(catalog.tracks.length,10);assert.equal(catalog.effects.length,10);
 assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
 assert.equal(catalog.defaults.enabled,false);
 const rows=[];
 for(const e of entries){
  const x=synth.render(e), y=synth.render(e);
  assert.equal(x.length,Math.ceil(e.durationSeconds*synth.sampleRate));
  let peak=0,ss=0,sum=0,edge=0;
  for(let i=0;i<x.length;i++){
   const v=x[i];assert.ok(Number.isFinite(v));assert.equal(v,y[i]);
   peak=Math.max(peak,Math.abs(v));ss+=v*v;sum+=v;
   if(i<120||i>=x.length-120)edge=Math.max(edge,Math.abs(v));
  }
  const rms=Math.sqrt(ss/x.length),gain=e.loop?catalog.defaults.bgmVolume:catalog.defaults.effectVolume;
  assert.ok(peak>.005&&peak<.99);assert.ok(Math.abs(sum/x.length)<.001);
  assert.equal(x[0],0);assert.equal(x[x.length-1],0);
  assert.ok(e.loop?e.durationSeconds>=15:e.durationSeconds<1);
  const w=synth.wav(e),v=new DataView(w.buffer,w.byteOffset,w.byteLength);
  assert.equal(String.fromCharCode(...w.slice(0,4)),"RIFF");
  assert.equal(v.getUint32(4,true),w.length-8);
  assert.equal(v.getUint16(20,true),1);assert.equal(v.getUint16(22,true),1);
  assert.equal(v.getUint32(24,true),24000);assert.equal(v.getUint16(34,true),16);
  assert.equal(v.getUint32(40,true),x.length*2);
  rows.push({id:e.id,seconds:round(x.length/synth.sampleRate,4),peak:round(peak,5),rmsDb:round(db(rms)),defaultRmsDb:round(db(rms*gain)),dc:round(sum/x.length,7),edgePeak:round(edge,5)});
 }
 const listeners=new Map(), panels={solution:{hidden:true},"explanation-panel":{hidden:true}};
 const doc={hidden:false,addEventListener(t,f){if(!listeners.has(t))listeners.set(t,new Set());listeners.get(t).add(f)},removeEventListener(t,f){listeners.get(t)?.delete(f)},getElementById(id){return panels[id]}};
 const calls=[];let unlocked=true;
 const player={setEnabled:v=>calls.push(["enable",v]),volume:(b,f)=>calls.push(["volume",b,f]),unlock:async()=>unlocked,play:async id=>{calls.push(["play",id]);return true},stop:()=>calls.push(["stop"]),dispose:()=>calls.push(["dispose"])};
 const q=adapter.attach(doc,player,catalog);
 const plays=()=>calls.filter(x=>x[0]==="play").map(x=>x[1]);
 const tick=async()=>{await Promise.resolve();await Promise.resolve()};
 const fire=(t,e={})=>{for(const f of listeners.get(t)||[])f(e)};
 const click=(id,disabled=false)=>fire("click",{target:{closest:()=>({id,disabled})},defaultPrevented:false});
 click("next");await tick();assert.deepEqual(plays(),[]);
 assert.equal(await q.setEnabled(true),true);assert.equal(plays().at(-1),"morning-mean");
 click("reveal");panels.solution.hidden=false;await tick();assert.equal(plays().at(-1),"reveal");
 let n=plays().length;click("reveal");panels.solution.hidden=true;await tick();assert.equal(plays().length,n);
 click("next",true);await tick();assert.equal(plays().length,n);
 click("next");await tick();assert.equal(plays().at(-1),"next");
 assert.equal(await q.playFeedback("bogus"),false);
 await q.playFeedback("correct");assert.equal(plays().at(-1),"correct");
 await q.selectTrack("quiet-density");assert.equal(plays().at(-1),"quiet-density");
 q.setVolumes(-1,2);assert.deepEqual(calls.at(-1),["volume",0,1]);
 doc.hidden=true;fire("visibilitychange");assert.equal(q.getState().started,false);
 n=plays().length;click("next");await tick();assert.equal(plays().length,n);
 doc.hidden=false;await q.resumeFromGesture();assert.equal(plays().at(-1),"quiet-density");
 await q.setEnabled(false);n=plays().length;click("next");await tick();assert.equal(plays().length,n);
 unlocked=false;assert.equal(await q.setEnabled(true),false);
 const warnings=[];if(q.getState().enabled)warnings.push("Failed unlock leaves enabled=true; UI should display started=false and allow retry.");
 if(rows.filter(x=>catalog.tracks.some(t=>t.id===x.id)).every(x=>x.defaultRmsDb< -40))warnings.push("All BGM default RMS below -40 dBFS; audition on phone before choosing default gain.");
 q.dispose();assert.ok([...listeners.values()].every(s=>s.size===0));
 assert.equal(await q.setEnabled(true),false);
 return {status:"pass",waveformCount:rows.length,adapter:"mock lifecycle checks passed",warnings,rows};
}
module.exports=main;
if(require.main===module)main().then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1});
