'use strict';
// One local mix for the game. Voice chat stays on its own WebRTC output.
// Bank (seconds): finish 0, stands 4, gate 6, four hoof strikes 6.6, score 8.
const DerbySound=(()=>{
 let ctx,master,music,bank,loading=false,enabled=true;
 let leader=-1,cruising=false,volume=.14,lastCheer=-10,finished=false;
 function mix(){
   if(!ctx)return;
   master.gain.setTargetAtTime(enabled&&!document.hidden?1:0,ctx.currentTime,.012);
   music.gain.setTargetAtTime(volume,ctx.currentTime,.25)
 }
 function enable(on){
   enabled=on;mix()
 }
 function unlock(){
   if(!window.AudioContext&&!window.webkitAudioContext)return;
   if(!ctx){
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     master=ctx.createGain();master.connect(ctx.destination);
     music=ctx.createGain();music.gain.value=0;music.connect(master);
     mix()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(loading||bank||typeof derbyBank!=='string')return;
   loading=true;
   const bytes=Uint8Array.from(atob(derbyBank),c=>c.charCodeAt(0));
   ctx.decodeAudioData(bytes.buffer).then(buffer=>{
     bank=buffer;
     const score=ctx.createBufferSource();
     score.buffer=bank;score.loop=true;
     // Keep the opening phrase, then cycle 16 bars at 144 bpm.
     score.loopStart=18;score.loopEnd=18+16*4*60/144;
     score.connect(music);score.start(0,8)
   }).catch(()=>{loading=false})
 }
 function hit(start,duration,gain,speed=1,delay=0){
   if(!enabled||document.hidden||!bank)return;
   const src=ctx.createBufferSource(),level=ctx.createGain();
   src.buffer=bank;src.playbackRate.value=speed;level.gain.value=gain;
   src.connect(level);level.connect(master);
   src.start(ctx.currentTime+delay,start,duration)
 }
 function notes(seq){
   if(!enabled||document.hidden||!ctx)return;
   seq.forEach((hz,i)=>{
     const o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime+i*.09;
     o.type='triangle';o.frequency.value=hz;
     a.gain.setValueAtTime(.055,t);a.gain.exponentialRampToValueAtTime(.0001,t+.22);
     o.connect(a);a.connect(master);o.start(t);o.stop(t+.24)
   })
 }
 function cheer(){
   if(!ctx||ctx.currentTime-lastCheer<3)return;
   lastCheer=ctx.currentTime;hit(4,1.87,.13,.92+Math.random()*.15)
 }
 function cue(key){
   if(key===0){
     hit(6,.49,.51);hit(6,.49,.25,.75,.055);cheer()
   }else if(key==='win'&&!finished){
     finished=true;hit(0,3.87,.42);volume=.095;mix()
   }
 }
 function sync(game,moving,cruise,action){
   if(!moving||game.round===1&&!game.used.length)finished=false;
   if(action&&leader!==-1&&game.rank[0]!==leader&&moving&&!cruise)cheer();
   leader=game.rank[0];cruising=cruise;
   volume=finished?.095:!moving?.14:cruise?.12:game.round===4?.24:.20;
   mix()
 }
 function hoof(i,beat){
   if(finished||!bank)return;
   // Track the front runner; only a quiet second pair in the distance.
   const front=i===leader;
   if(!front&&(i!==(leader+2)%5||beat!==5&&beat!==11))return;
   const k=beat===5?0:beat===7?1:beat===11?2:3;
   hit(6.6+k*.32,.275,(front?[.155,.095,.135,.082][k]:.05)*(cruising?.62:1),.82+Math.random()*.13)
 }
 document.addEventListener('visibilitychange',mix);
 return {enable,unlock,notes,cue,sync,hoof}
})();
