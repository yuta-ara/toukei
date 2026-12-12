/* toukei audio integration adapter — role2-20261212-95b1
 * Dependency: PR #106 assets/audio/role2-v1/catalog.json + synth.js.
 * Existing index.html and engine.js are intentionally unchanged.
 * UI integration (after #106 merges):
 *   <script defer src="./assets/audio/role2-v1/synth.js"></script>
 *   <script defer src="./assets/audio/role2-integration-v1/quiz-audio.js"></script>
 *   const catalog=await fetch("./assets/audio/role2-v1/catalog.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
 *   const audio=ToukeiQuizAudio.attach(document,ToukeiAudio.create(catalog),catalog);
 *   In an explicit sound toggle click handler: await audio.setEnabled(true/false).
 *   On BGM picker change: await audio.selectTrack(trackId).
 *   On volume input: audio.setVolumes(bgm0to1,se0to1).
 *   On explicit user gesture after tab return: await audio.resumeFromGesture().
 *   On app teardown: audio.dispose().
 *   Call playFeedback only for actual self-assessment or achievement.
 * Default muted; no autoplay, no fake correct sounds, no DOM mutation.
 * Verified with mock document/player: muted, enable, reveal only on open,
 * canceled/disabled clicks, navigation, filter, explicit grading, track
 * change, volume clamping, hidden tab, resume, mute, listener disposal.
 * Browser/device audition and CI not performed by this change.
 * Existing audio masters: https://drive.google.com/file/d/1w3GzWkur34eHhuF78CBKz2aN1njsqb8E/view?usp=drivesdk
 */
(function(root){
"use strict";
function factory(doc, audio, catalog, options={}) {
  const ids={reveal:["reveal","solution"],"reveal-explanation":["explanation","explanation-panel"],next:["next"],prev:["previous"],shuffle:["tap"],reload:["tap"],...(options.ids||{})};
  const filters=new Set(["grade","type","category","subcategory"]);
  const clamp=(v,f)=>Number.isFinite(Number(v))?Math.max(0,Math.min(1,Number(v))):f;
  let enabled=false, disposed=false, revision=0, started=false, track=options.track||"morning-mean";
  const tracks=new Set(catalog.tracks.map(t=>t.id));
  if(!tracks.has(track))track=catalog.tracks[0]?.id;
  let bgm=clamp(options.bgmVolume??catalog.defaults.bgmVolume,.22),fx=clamp(options.effectVolume??catalog.defaults.effectVolume,.35);
  const handleError=()=>false;
  function play(id){try{return Promise.resolve(audio.play(id)).catch(handleError)}catch{return Promise.resolve(false)}}
  function emit(id){if(enabled&&!disposed&&!doc.hidden)return play(id);return Promise.resolve(false)}
  function eventClick(e){
    const b=e.target?.closest?.("button[id]");if(!b||b.disabled||!Object.hasOwn(ids,b.id)||!enabled||disposed||doc.hidden)return;
    const [id,panelId]=ids[b.id],panel=panelId?doc.getElementById(panelId):null;
    const wasHidden=panel?.hidden,token=revision;
    if(panelId&&!wasHidden)return;
    Promise.resolve().then(()=>{if(disposed||!enabled||token!==revision||e.defaultPrevented||doc.hidden)return;if(panelId&&panel?.hidden!==false)return;emit(id)});
  }
  function eventChange(e){if(filters.has(e.target?.id)&&!e.defaultPrevented)emit("tap")}
  function hide(){if(doc.hidden){revision++;started=false;audio.stop()}}
  doc.addEventListener("click",eventClick,true);
  doc.addEventListener("change",eventChange);
  doc.addEventListener("visibilitychange",hide);
  audio.setEnabled(false);audio.volume(bgm,fx);
  async function startMusic(){
    if(!enabled||disposed||doc.hidden||!track)return false;
    const token=++revision;
    started=false;
    audio.stop();
    let ok=false;
    try{ok=await audio.unlock()}catch{return false}
    if(!ok||!enabled||disposed||doc.hidden||token!==revision)return false;
    const result=await emit(track);
    if(token!==revision||!enabled||disposed||doc.hidden)return false;
    started=!!result;return started;
  }
  return {
    async setEnabled(value){
      if(disposed)return false;
      enabled=!!value;revision++;started=false;audio.setEnabled(enabled);
      if(!enabled)return false;
      return startMusic();
    },
    async selectTrack(id){if(disposed||!tracks.has(id))return false;track=id;return enabled?startMusic():true},
    setVolumes(b,e){if(disposed)return;bgm=clamp(b,bgm);fx=clamp(e,fx);audio.volume(bgm,fx)},
    playFeedback(id){return ["correct","incorrect","achievement","complete"].includes(id)?emit(id):Promise.resolve(false)},
    resumeFromGesture:startMusic,
    getState(){return {enabled,started,track,bgmVolume:bgm,effectVolume:fx}},
    dispose(){if(disposed)return;disposed=true;enabled=false;revision++;started=false;doc.removeEventListener("click",eventClick,true);doc.removeEventListener("change",eventChange);doc.removeEventListener("visibilitychange",hide);audio.dispose()}
  };
}
const api={attach:factory};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ToukeiQuizAudio=api;
})(typeof globalThis!=="undefined"?globalThis:this);
