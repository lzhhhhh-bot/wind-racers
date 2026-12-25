'use strict';
// Camera cues use the host's remaining time. Re-rendering the HUD or rejoining
// mid-shot never rewinds the countdown or generates a second finish.
const RaceCamera=(()=>{
 const film=document.createElement('canvas'),c=film.getContext('2d');
 const valley=new Image();valley.src='valley.webp';
 film.id='race-film';film.hidden=true;film.setAttribute('aria-hidden','true');
 document.getElementById('scene').appendChild(film);
 let w,h,shot=null;
 const dark='#123935',white='#fffbea',gold='#ffce39',red='#ed4434';
 const clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,s)=>a+(b-a)*s;
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 function box(x,y,b,d,col,stroke=0){
   c.fillStyle=col;c.fillRect(x,y,b,d);
   if(stroke){c.lineWidth=stroke;c.strokeStyle=dark;c.strokeRect(x,y,b,d)}
 }
 function text(s,x,y,size,col,outline=0){
   c.textAlign='center';c.textBaseline='middle';c.font='italic 1000 '+size+'px "Microsoft YaHei", system-ui';
   if(outline){c.strokeStyle=dark;c.lineWidth=outline;c.strokeText(s,x,y)}
   c.fillStyle=col;c.fillText(s,x,y)
 }
 function tag(i,x,y,s){
   box(x-s*.54,y-s*.48,s*1.08,s,horses[i][2],2);
   text(i+1,x,y+s*.03,s*.81,horses[i][5]?dark:white)
 }
 function checkers(x,y,s,n){
   for(let k=0;k<n;k++)for(let j=0;j<2;j++)box(x+j*s,y+k*s,s+.5,s+.5,(j+k)%2?white:'#172529')
 }
 function track(horizon,time,zoom=1){
   // The stands slide more slowly than the track under the tracking camera.
   const width=Math.max(w,h*2.22)*zoom;
   const x=-(width-w)*.27-Math.min((width-w)*.68,time*h*.28);
   c.imageSmoothingEnabled=false;
   const sourceHeight=Math.min(479,Math.round(1942*h*horizon/width*1.6));
   c.drawImage(valley,0,479-sourceHeight,1942,sourceHeight,x,0,width,h*horizon+1);
   c.drawImage(valley,0,479,1942,330,x,h*horizon,width,h*(1-horizon));
   for(let k=0;k<24;k++){
     const y=h*(horizon+(.91-horizon)*((k*79%97)/97));
     const speed=1.2+y/h;
     const left=w-((k*177+time*h*speed)%(w+100));
     box(left,y,7+k%5*10,1+k%3,k%4?'#ffe6a296':'#a4542e66')
   }
 }
 function runner(m,x,y,size,badge){
   const dy=size*326/416;
   c.drawImage(m.canvas,x-size*.5,y-dy,size,size*215/260);
   if(badge)tag(m.i,x+size*.27,y-dy*.88,Math.min(26,Math.max(14,size*.17)))
 }
 function cue(key,notes){
   if(shot.sound===key)return;
   shot.sound=key;DerbySound.cue(key);shot.beep(notes)
 }
 function gates(t,motions){
   const go=t-2.1,exit=ease((go-.83)/.91),open=ease(go/.21),slip=ease(go/1.15);
   const width=Math.min(h*.236,w*.185);
   track(.205+exit*.39,slip*1.4,1.08);
   for(let j=0;j<=5;j++){
     const y=(.202+j*.147)*h;
     box(0,lerp(y,h*(.59+j*.067),exit),w,2,'#fff5d38a')
   }
   const units=motions.map((m,k)=>{
     const size=width*(.9+.047*k);
     const gx=w*(.495-k*.061)-slip*w*.63;
     const gy=h*(.337+k*.146);
     const place=shot.game.pos[k]-1;
     const tx=w*(.11+place*.195),ty=h*(.86-(place%2)*.10);
     return {m,size,gx,gy,tx,ty,k}
   });
   // White rails, individual sash colours, spring-loaded front gates.
   for(const {m,size,gx,gy,tx,ty,k} of units){
     const left=gx-size*.53,right=gx+size*.49,top=gy-size*.742;
     const gate=()=>{
       box(left-8,top,9,gy-top+3,'#c8ddd3',2);
       box(left-8,top+2,size*1.02+15,7,white,2);
       box(left-2,gy-size*.22,size*.62,6,'#537068',1);
       tag(k,left-12,top+size*.27,Math.max(16,size*.23))
     };
     gate();
     if(go<0)runner(m,gx,gy,size,false);
     c.save();c.translate(right,top);c.rotate(-open*Math.PI*.49);
     box(-4,0,9,size*.76,white,2);
     for(let j=0;j<3;j++)box(-3,(.1+.23*j)*size,7,size*.11,red);
     c.restore();
     box(left-5,top-4,size*1.01+12,6,open?'#41d882':horses[k][2],2)
   }
   // Ease from the diagonal view to the ordinary side-on racing view.
   if(go>=0){
     for(const {m,size,gx,gy,tx,ty,k} of units){
       // Move the horizon and hoof anchors together as the camera turns.
       runner(m,lerp(w*(.495-k*.061)+h*.32*go,tx,exit),lerp(gy,ty,exit),
         lerp(size,Math.min(w*(w<720?.2:.15),h*.4)*1.16,exit),true)
     }
   }
   if(go<.85){
     const n=Math.max(0,3-Math.floor(t/.7)),cx=w*.793,cy=h*.45,f=Math.min(h*.095,w*.055);
     cue(n,n?[420]:[630,840,1260]);
     c.save();c.translate(cx,cy);
     box(-3.31*f,-2.48*f,6.62*f,4.96*f,dark,4);
     box(-3.2*f,-2.38*f,6.4*f,.11*f,gold);
     for(let j=0;j<3;j++){
       c.beginPath();c.arc((j-1)*1.35*f,-1.45*f,.42*f,0,Math.PI*2);
       c.fillStyle=n?j<4-n?'#ff5540':'#516762':'#4bf69b';c.fill()
     }
     text(n||'开跑！',0,.21*f,n?2.12*f:1.4*f,gold);
     text(n?'准备出栏':'全速前进',0,1.72*f,.72*f,white);c.restore()
   }
 }
 function ribbon(x,y,t,width){
   const fall=ease(t/.68);
   for(const j of [-1,1]){
     const a=x-fall*width*(j<0?.64:.41),b=y+j*fall*h*.27;
     c.beginPath();c.moveTo(x,j<0?h*.36:h*1.03);
     c.bezierCurveTo(x+fall*width*.22,y+j*h*.2,x-fall*width*.29,y+j*h*.02,a,b);
     c.lineWidth=Math.min(13,width*.054);c.strokeStyle='#ad1e19';c.stroke();
     c.lineWidth*=.65;c.strokeStyle='#ff5842';c.stroke()
   }
 }
 function finish(t,motions){
   const impact=1.41,after=t-impact,hero=shot.game.rank[0];
   const dt=Math.min(impact,t)+Math.max(0,after-.26)*.32;
   const size=Math.min(w*.46,h*.847),cy=h*.867;
   const cx=lerp(w*.44,w*.557,ease(dt/impact))+Math.max(0,dt-impact)*size*.23;
   const nose=cx+.414*size;
   const post=nose+((impact-dt)*w*.57);
   const sq=Math.min(14,h*.04);
   track(.525,dt,1.40);
   checkers(post-sq,h*.52,sq,Math.ceil(h*.48/sq));
   box(post-6,h*.09,12,h*.45,white,2);
   for(let j=0;j<3;j++)box(post-5,h*(.12+.14*j),10,h*.065,red);
   if(after<0){box(post-30,h*.06,60,h*.108,dark,2);text('终点',post,h*.114,Math.min(18,h*.063),white)}
   // Same-cell placings come from the game's stack order, never from a second roll.
   for(let j=4;j>=1;j--){
     const i=shot.game.rank[j],gap=shot.game.pos[hero]-shot.game.pos[i];
     const offset=(.38+.46*(j-1)+Math.min(gap*.08,.75))*size;
     runner(motions[i],cx-offset,cy-(j%2?.207:.015)*h,size*.73,true)
   }
   runner(motions[hero],cx,cy,size,false);
   if(after<.75)ribbon(post,cy-size*.368,after,size);
   if(after<0){
     text('最后冲刺',w*.21,h*.156,Math.min(h*.09,w*.055),gold,6);
     if(after>-.42)cue('push',[350,470])
   }else{
     cue('win',[523,659,784,1046,1318]);
     if(after<.13)box(0,0,w,h,'rgba(255,246,197,'+(.61*(1-after/.13))+')');
     for(let k=0;k<78;k++){
       const p=after*(.74+k%4*.14),a=1.4*k;
       const x=w*(.69+(p+.065)*Math.sin(a)*.76),y=h*(.51-p*(.9+Math.cos(a)*.68)+p*p*.88);
       c.save();c.translate(x,y);c.rotate(p*6+k);box(-3,-5,6,10,[gold,red,white,'#38dda8'][k%4]);c.restore()
     }
     const sizeText=Math.min(h*.096,w*.061);
     c.save();c.translate(w*.50,h*.15);
     c.scale(.88+ease(after/.25)*.12,1);
     text('冠军  ·  '+(hero+1)+' 号 '+horses[hero][0],0,0,sizeText,gold,7);c.restore();
     if(after>.4){
       const x=w*.5,b=h*.919;
       box(0,b-h*.064,w,h*.155,'#092e2dea');
       for(let j=0;j<3;j++)text((j+1)+'   '+horses[shot.game.rank[j]][0],x+(j-1)*w*.285,b+.005*h,Math.min(h*.071,w*.043),j===0?gold:white)
     }
   }
 }
 function sync(game,until,beep){
   const start=game.phase==='run'&&game.round===1&&!game.used.length;
   const end=game.phase==='finish'&&game.round===4;
   if(!start&&!end||!until){shot=null;film.hidden=true;return}
   if(shot?.revision===game.revision&&shot.series===game.series)return;
   shot={start,game,until,revision:game.revision,series:game.series,beep}
 }
 function waiting(){return shot?.start&&shot.until-Date.now()>2000}
 function speed(){
   if(!shot)return 1;
   const remain=(shot.until-Date.now())/1000;
   if(shot.start)return remain>2?0:1.13;
   const t=Race.FINISH_MS/1000-remain-.88;
   if(t<0)return 1;
   if(t<1.41)return 1.13;
   return t<1.67?0:.32
 }
 function draw(motions){
   if(!shot||!valley.naturalWidth)return;
   const remain=(shot.until-Date.now())/1000;
   const t=shot.start?Race.GATE_MS/1000-remain:Race.FINISH_MS/1000-remain-.88;
   if(t<0)return;
   film.hidden=false;
   w=film.clientWidth;h=film.clientHeight;
   const d=Math.min(2,window.devicePixelRatio||1);
   if(film.width!==Math.round(w*d)||film.height!==Math.round(h*d)){
     film.width=Math.round(w*d);film.height=Math.round(h*d)
   }
   c.setTransform(d,0,0,d,0,0);
   c.clearRect(0,0,w,h);
   if(shot.start)gates(t,motions);else finish(t,motions);
   film.style.opacity=shot.start?clamp(remain/.32):clamp(t/.14)
 }
 return {sync,speed,waiting,draw}
})();
