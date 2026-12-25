'use strict';
// World units match the 360px race portraits. The ground is y=288.
// Each row is one sixteenth of a stride: knee/hock, fetlock, hoof angle.
// The far pair leads in time. Planted fetlocks sweep backward at 32 units/tick.
const Gallop=(()=>{
 const rear=[
  [92,208,142,227,-28],[116,214,170,239,-23],[138,217,183,263,-12],[125,222,151,269,0],
  [105,224,119,269,0],[84,223,87,269,0],[63,218,55,269,0],[48,211,23,263,20],
  [40,201,0,242,38],[38,187,1,222,57],[38,183,4,202,73],[43,183,14,195,80],
  [48,186,35,204,78],[54,194,60,211,53],[65,201,88,212,17],[78,205,117,215,-17]
 ];
 const front=[
  [221,209,170,208,104],[237,201,187,188,110],[253,193,205,175,115],[269,186,223,171,100],
  [285,182,247,184,68],[292,181,281,200,29],[297,186,320,212,-3],[297,199,341,235,-18],
  [292,211,336,263,-16],[272,218,304,269,0],[252,221,272,269,0],[232,222,240,269,0],
  [210,220,208,269,0],[197,218,176,262,30],[191,216,149,246,60],[201,214,153,222,86]
 ];
 // Height, pitch and head follow-through. A second high point follows hind push-off.
 const back=[
  [-17,-.055,.06],[-15,-.084,.025],[-9,-.103,-.015],[0,-.102,-.055],
  [7,-.084,-.08],[8,-.056,-.08],[4,-.03,-.049],[-3,.012,-.03],
  [-6,.044,.004],[-4,.076,.04],[3,.095,.065],[9,.093,.082],
  [9,.077,.091],[4,.05,.09],[-5,.02,.085],[-13,-.016,.08]
 ];
 const ground=288,ink='#170e1c',pi=Math.PI,cycle=pi*2;
 const poses=[...Array(5)].map(()=>new Map()),pictures=[],motions=[];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const mix=(a,b,t)=>a+(b-a)*t;
 function curve(data,t){
   t=(t+16)%16;
   const f=Math.floor(t),u=t-f;
   return data[f].map((b,i)=>{
     const a=data[(f+15)%16][i],c=data[(f+1)%16][i],d=data[(f+2)%16][i];
     return b+u*.5*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
   })
 }
 // Rigid attachments preserve the rider's silks, eye, bridle and saddle markings.
 const head=new Path2D('M207 114 L222 100 L248 35 L343 35 L362 86 L362 176 L313 165 L267 141 L243 164 L216 155Z');
 const jockey=new Path2D('M116 108 L116 56 L170 -3 L261 -3 L251 53 L241 60 L238 79 L225 92 L224 112 L206 120 L179 122 L168 156 L137 156 L131 132 L140 116Z');
 const saddle=new Path2D('M105 115 L142 112 L190 111 L210 111 L224 149 L202 192 L188 207 L166 206 L119 189 L100 159Z');
 function paint(c,img,i,t,idle,blend=1){
   const col=horses[i][4],a=t*cycle/16,breath=Math.sin(idle),run=blend;
   const [lift,pitch,nod]=curve(back,t);
   const y=mix(breath*1.7,lift,run),angle=mix(breath*.007,pitch,run);
   const point=(x,h)=>[165+(x-165)*Math.cos(angle)-(h-152)*Math.sin(angle),152+y+(h-152)*Math.cos(angle)+(x-165)*Math.sin(angle)];
   const pivot=(x,y,r)=>{c.translate(x,y);c.rotate(r);c.translate(-x,-y)};
   const path=(p,fill,w=0,line=ink)=>{
     const q=typeof p==='string'?new Path2D(p):p;
     if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke(q)}
     if(fill){c.fillStyle=fill;c.fill(q)}
   };
   function blob(x,y,w,h,color,r=0){
     c.beginPath();c.ellipse(x,y,w,h,r,0,cycle);c.fillStyle=color;c.fill()
   }
   function plate(mask){c.save();c.clip(mask);c.drawImage(img,0,0);c.restore()}
   c.save();c.translate(28,38);c.lineJoin='round';c.lineCap='round';
   const height=Math.max(0,-y)/18;
   blob(169,ground+1,117-21*height,9-height*3,'rgba(83,37,18,'+(.32-.12*height)+')');
   // Limb segments have different widths at each joint. Stroke the silhouette first.
   function part(p,q,w,v,color,offset=0){
     const dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy)||1;
     c.save();c.translate(...p);c.rotate(Math.atan2(dy,dx));c.translate(0,offset);
     c.fillStyle=color;c.beginPath();c.moveTo(0,-w);
     c.lineTo(length,-v);c.arc(length,0,v,-pi/2,pi/2);c.lineTo(0,w);c.arc(0,0,w,pi/2,pi*1.5);c.fill();c.restore()
   }
   function leg(isFront,far){
     const root=point(isFront?220:106,isFront?155:151);
     const delta=far ? .95 : -.95;
     const pos=curve(isFront?front:rear,t+delta);
     const shift=far?22:-9;
     const rest=isFront?[221+shift,221,222+shift,269,0]:[83+shift,221,82+shift,269,0];
     const [kx,ky,fx,fy,rot]=pos.map((v,k)=>mix(rest[k],v,run));
     const knee=[kx,ky],foot=[fx,Math.min(fy,269)];
     const joint=isFront?[root[0]-15+(kx-220)*.36,root[1]+34+(ky-214)*.23]:
      [root[0]+14+(kx-95)*.52,root[1]+31+(ky-214)*.27];
     const at=(u)=>[mix(kx,fx,u),mix(ky,foot[1],u)];
     const shadow=far?col[0]:col[1],base=far?col[1]:col[2],shine=far?col[2]:col[3];
     const segments=[[root,joint,isFront?24:30,19],[joint,knee,18,11],[knee,foot,10,8]];
     for(const [p,q,w,v] of segments)part(p,q,w+4,v+4,ink);
     for(const [p,q,w,v] of segments)part(p,q,w,v,far?'#241624':col[0]);
     for(const [p,q,w,v] of segments)part(p,q,w*.84,v*.76,shadow,-2);
     for(const [p,q,w,v] of segments)part(p,q,w*.55,v*.38,base,-4);
     part(root,joint,7,3,shine,-9);part(joint,knee,4,2,shine,-8);
     blob(kx,ky,8,7,shadow);blob(kx-2,ky-3,6,3,base);
     // White fetlock stocking and a solid, ground-aligned hoof.
     part(at(.55),foot,9,9,far?'#897d97':'#d0c3cb');part(at(.58),foot,5,6,far?'#beb4ce':'#fff7e7',-3);
     c.save();c.translate(...foot);c.rotate(rot*pi/180);
     path('M-8 0L7 -3L18 10L17 17H-10L-12 9Z',ink,4);
     path('M-7 1L6 -1L15 10L15 13H-8Z',far?'#332b3b':'#50404b');
     path('M-6 1L5 0L11 7L0 4L-7 7Z',far?'#71627a':'#a79395');
     c.restore()
   }
   leg(false,true);leg(true,true);
   c.save();c.translate(0,y);pivot(165,152,angle);
   // The tail bends along two trailing control points with a delayed tip.
   c.save();c.translate(99,132);
   c.rotate(mix(-.85+.13*Math.sin(idle),.13+.17*Math.sin(a-.7),run));
   const tip=12+mix(10*Math.sin(idle+.8),19*Math.sin(a-1.8),run);
   path('M4 -4 Q-28 -52 -65 -22 Q-85 -7 -104 '+(tip-7)+' L-90 '+(tip-6)+' L-113 '+(tip+9)+' Q-86 '+(tip+16)+' -69 '+(tip+5)+' L-81 '+(tip+16)+' Q-57 '+(tip+17)+' -38 7 Q-22 -7 -4 7Z',col[4],7);
   path('M2 -4 Q-31 -34 -59 -15 Q-85 5 -98 '+tip+' Q-74 '+(tip+3)+' -53 -4 Q-36 -17 -13 -4 Q-50 0 -63 '+(tip+7)+' Q-26 -3 -4 3Z',col[5]);
   path('M-13 -10 Q-41 -32 -67 -4 Q-41 -19 -13 -10',col[3]);c.restore();
   path('M79 147Q83 110 126 114L197 110Q242 109 245 143Q249 183 213 193Q169 202 127 184Q82 183 79 147Z',col[0],8);
   path('M82 143Q87 111 132 117L196 111L236 136Q241 183 204 184Q155 190 118 173Q84 174 82 143Z',col[1]);
   blob(113,144,29,25,col[2]);blob(210,141,26,27,col[2]);
   c.restore();
   leg(false,false);leg(true,false);
   c.save();c.translate(0,y);pivot(165,152,angle);
   plate(saddle);
   const neck=mix(.018*breath-.04,nod,run);
   c.save();pivot(218,130,neck);plate(head);
   const bit=c.getTransform().transformPoint({x:316,y:136});
   c.restore();
   // The rider rotates about the saddle and carries the reins to the moving bit.
   c.save();
   c.translate(0,mix(.9*breath,-4-4*Math.sin(a+.2),run));
   pivot(154,123,mix(-.12,.042+.075*Math.sin(a-.5)-angle*.5,run));
   const anchor=c.getTransform().inverse().transformPoint(bit);
   const rein='M209 107 Q255 '+(128+run*4*Math.cos(a))+' '+anchor.x+' '+anchor.y;
   path(rein,null,9);path(rein,null,4,horses[i][2]);
   plate(jockey);c.restore();
   c.restore();c.restore()
 }


 let last=0,showcase=null;
 const frames=32;
 // Cache each pose on first use; only blit a new frame when its index changes.
 function render(canvas,i,index,idle=0,amount=1){
   const key=amount===1?index:amount===0?frames+idle:-1;
   if(!pictures[i]?.naturalWidth||key>=0&&canvas.pose===key)return;
   let sheet=poses[i].get(key);
   if(!sheet){
     sheet=document.createElement('canvas');
     sheet.width=260;sheet.height=215;
     const ctx=sheet.getContext('2d');
     ctx.scale(.625,.625);paint(ctx,pictures[i],i,index/2,idle*cycle/16,amount);
     if(key>=0)poses[i].set(key,sheet)
   }
   const c=canvas.getContext('2d');
   c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(sheet,0,0);
   canvas.pose=key
 }
 function init(){
   if(motions[0]?.el===document.getElementById('horse0'))return;
   if(!motions.length)requestAnimationFrame(play);
   motions.length=0;pictures.length=0;poses.forEach(cache=>cache.clear());
   for(let i=0;i<5;i++){
     const el=document.getElementById('horse'+i);
     const image=el.querySelector('img');
     const canvas=document.createElement('canvas');canvas.width=260;canvas.height=215;
     canvas.setAttribute('aria-hidden','true');el.appendChild(canvas);
     pictures.push(image);
     motions.push({el,canvas,i,offset:i*6.4,pace:0,speed:0,weight:0,surge:false});
     const ready=()=>{if(image!==pictures[i])return;render(canvas,i,0,0,0);el.classList.add('rigged')};
     if(image.naturalWidth)ready();else image.addEventListener('load',ready,{once:true})
   }
 }
 function sync(game,animate,until,beep){
   RaceCamera.sync(game,until,beep);
   init();
   // A decision pauses scoring, never the stride clock or the tracking shot.
   const cruise=game.phase==='switch'||game.phase==='recap'||(game.phase==='pick'&&game.round>1);
   const running=cruise||['run','intermission','finish'].includes(game.phase);
   DerbySound.sync(game,running,cruise,animate);
   for(const m of motions){
     const lead=game.last?.h===m.i,group=game.last?.riders.includes(m.i);
     m.pace=!running?0:cruise?1.85+m.i*.045:lead?2.25+Math.min(game.last.dist,9)*.08:group?2.3:1.94+m.i*.05;
     m.surge=running&&!cruise&&!!group&&(animate||m.surge)
   }
   document.getElementById('scene').classList.toggle('galloping',running)
 }
 function play(time){
   requestAnimationFrame(play);
   const dt=Math.min(.075,(time-last)/1000);
   if(dt<.015||document.hidden)return;
   last=time;
   const timeScale=RaceCamera.speed();
   for(const m of motions){
     const target=reduce.matches||RaceCamera.waiting()?0:m.pace;
     m.speed=mix(m.speed,target,Math.min(1,dt*14));
     m.weight=Math.min(1,Math.max(0,m.weight+(target?1:-1)*dt*5.5));
     m.offset=(m.offset+dt*frames*m.speed*timeScale)%frames;
     const idle=reduce.matches?0:Math.floor(time/146+m.i*3)%16;
     const index=Math.floor(m.offset);
     render(m.canvas,m.i,index,idle,m.weight);
     if(m.weight===1&&m.pace>0&&!reduce.matches){
       const beat=Math.floor((index+1)/2)%16;
       if(m.beat!==beat&&(beat===5||beat===7||beat===11||beat===13)){
         if(m.surge||beat===5)dust(m.el,beat>=11);
         DerbySound.hoof(m.i,beat)
       }
       m.beat=beat
     }
   }
   if(!reduce.matches)RaceCamera.draw(motions);
   if(showcase){
     if(!showcase.canvas.isConnected||document.getElementById('mask').hidden){showcase=null;return}
     showcase.phase=(showcase.phase+dt*frames*2.25*showcase.rate)%frames;
     render(showcase.canvas,showcase.i,Math.floor(showcase.phase))
   }
 }
 function dust(el,front){
   const p=document.createElement('i');p.className='hoofprint';p.style.left=front?'53%':'21%';
   el.appendChild(p);setTimeout(()=>p.remove(),360)
 }
 function preview(i){
   const canvas=document.getElementById('stride');
   showcase={canvas,i,phase:0,rate:reduce.matches?0:.35};
   render(canvas,i,0)
 }
 function rate(n){
   if(!showcase)return;
   if(n<0){showcase.phase=(Math.floor(showcase.phase)+1)%frames;n=0}
   showcase.rate=n
 }
 return {sync,preview,rate}
})();
