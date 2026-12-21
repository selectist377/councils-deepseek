/* Eight original scores are stored as notes in narrative.js and synthesized offline. */
(()=>{
'use strict';
let ctx,gain,timer=null,index=0,cursor=0,next=0,playing=false,level=.36,pausedForVisibility=false;
const tracks=()=>window.DeepseaContent?.tracks||[];
function init(){try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();gain=ctx.createGain();gain.gain.value=level;gain.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true}catch{return false}}
const hz=m=>440*Math.pow(2,(m-69)/12);
  function note(midi,at,duration,volume,wave){
    if(!ctx||!Number.isFinite(midi)||!Number.isFinite(at)||!Number.isFinite(duration)||duration<=0)return;
    const o=ctx.createOscillator(),g=ctx.createGain();o.type=wave||'sine';o.frequency.value=hz(midi);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0001,volume),at+Math.min(.04,duration*.25));g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);g.connect(gain);o.start(at);o.stop(at+duration+.03)
  }
  function schedule(){
    if(!playing||document.hidden||!ctx)return;
    const t=tracks()[index],melody=Array.isArray(t?.melody)?t.melody:[],bass=Array.isArray(t?.bass)?t.bass:[],bpm=Number(t?.bpm);
    if(!t||!melody.length||!bass.length||!(bpm>0)||!Number.isFinite(bpm))return;
    const beat=60/bpm;
    while(next<ctx.currentTime+.22){
      const pitch=melody[cursor%melody.length];
      if(pitch!==null&&Number.isFinite(pitch)){note(t.root+12+pitch,next,beat*1.7,.13,t.wave);note(t.root+24+pitch,next+.025,beat*1.4,.018,'sine')}
      if(cursor%4===0){const b=bass[Math.floor(cursor/4)%bass.length];if(b!==null&&Number.isFinite(b)){note(t.root-12+b,next,beat*3.9,.22,'sine');note(t.root+b+7,next,beat*3.7,.055,'triangle')}}
      cursor++;next+=beat/2
    }
  }
function play(i=index){if(!tracks().length||!init())return false;index=Math.max(0,Math.min(tracks().length-1,+i||0));cursor=0;next=ctx.currentTime+.06;playing=true;pausedForVisibility=false;clearInterval(timer);schedule();timer=setInterval(schedule,100);return true}
function stop(){playing=false;clearInterval(timer);timer=null;if(ctx){gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setTargetAtTime(0,ctx.currentTime,.08)}}
window.DeepseaMusic={play(i){if(gain)gain.gain.setTargetAtTime(level,ctx.currentTime,.12);return play(i)},stop,get playing(){return playing},get current(){return index},get tracks(){return tracks()},set volume(v){level=Math.max(0,Math.min(.8,+v||0));if(gain)gain.gain.setTargetAtTime(level,ctx.currentTime,.1)},get volume(){return level}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){pausedForVisibility=true;clearInterval(timer);ctx?.suspend().catch(()=>{})}else if(!document.hidden&&pausedForVisibility){pausedForVisibility=false;ctx?.resume().catch(()=>{});next=ctx.currentTime+.05;clearInterval(timer);timer=setInterval(schedule,100)}});
window.addEventListener('pagehide',stop);
})();
