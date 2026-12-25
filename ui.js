'use strict';
const $=s=>document.querySelector(s),D=Race;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const names=['A','B','C','D'];
const paths={
 cup:'M6 3h12v5a6 6 0 1 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 14v6m-5 1h10',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 bag:'M3 8q0-2 2-2h14q2 0 2 2v11H3zM8 6V3h8v3M3 12h18m-11 0v2h4v-2',
 horn:'M3 9h6l11-5v16L9 15H3zM8 15l2 6H6l-2-6M10 9v6',
 check:'M4 12l5 5L20 6',
 ticket:'M2 5h20v5a2 2 0 1 0 0 4v5H2v-5a2 2 0 1 0 0-4zM15 6v2m0 3v2m0 3v2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3l-1 1v1m0 3v.2',
 audio:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',off:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8',
 mute:'M9 6V5a3 3 0 0 1 6 0v7M9 10v2a3 3 0 0 0 4 3M5 11a7 7 0 0 0 12 6M19 11v2M12 18v4m-4 0h8M2 2l20 20',
 room:'M12 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8M4 21a8 7 0 1 1 16 0M18 4q5 4 0 7m1 3q4 1 4 6M6 4q-5 4 0 7M5 14q-4 1-4 6',
 exit:'M10 3H3v18h7M8 12h14l-5-5m0 10 5-5',
 zoom:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
 book:'M5 3h14v18H5q-2-2 0-4h14M4 4v14M8 8h7m-7 4h5',
 trade:'M3 7h17l-4-4M21 17H4l4 4',
 chat:'M3 4h18v13H9l-6 4zM7 10h.2m4.8 0h.2m4.8 0h.2',
 x:'M5 5l14 14M5 19 19 5',eye:'M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
 pick:'M4 21 18 7M8 3q10 0 13 13M15 4l5 5',
 rotate:'M3 11a9 9 0 1 1 3 8M3 4v7h7',
 trash:'M3 6h18m-15 0 1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
 flag:'M5 21V3l14 3-14 6'
};
const icon=s=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[s]+'"/></svg>';
const btn=(a,s,c='',v='',disabled=false)=>'<button data-a="'+a+'" data-v="'+esc(v)+'" class="'+c+'" '+(disabled?'disabled':'')+'>'+s+'</button>';
const put=(s,h)=>{let e=$(s);if(e._last!==h){e._last=h;e.innerHTML=h}};
const money=n=>'<span class="money"><i class="coin"></i>'+n+'</span>';
function toast(s){clearTimeout(tToast);$('#toast').textContent=s;$('#toast').hidden=false;tToast=setTimeout(()=>$('#toast').hidden=true,3300)}
function play(seq=[460,620]){
 if(!sound||!ctx)return;
 seq.forEach((hz,i)=>{const o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime+i*.09;o.type='triangle';o.frequency.value=hz;a.gain.setValueAtTime(.075,t);a.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(a);a.connect(ctx.destination);o.start(t);o.stop(t+.24)})
}
function modal(title,h,key='detail',sticky=false){
 dialog=key;const el=$('#dialog');el.innerHTML='<h2>'+title+(sticky?'':btn('close',icon('x'),'flat'))+'</h2>'+h;
 $('#mask').hidden=false;el.scrollTop=0;refreshMic()
}
function close(){dialog='';$('#mask').hidden=true}
function refreshMic(){
 document.querySelectorAll('[data-a=mic]').forEach(el=>{el.hidden=mode==='practice'||!me;el.innerHTML=icon(mic?'mic':'mute')+'<span>'+(requesting?'授权中':mic?'闭麦':'开麦')+'</span>';el.title=mic?'闭麦':'开麦';el.classList.toggle('on',mic)})
}

let g,id,me,code,mode,deadline,mic=false,requesting=false,busy=false,sound=true,tToast,ctx,chatN=0,dialog='',network='',horse=0,stake=3,tail=null,tab=0,tool=0,target=1,weather=1,block=6,lastTag='';
const H=i=>horses[i]?.[0]||'未选',num=i=>'<span class="num '+(horses[i][5]?'yellow':'')+'" style="--c:'+horses[i][2]+'">'+(i+1)+'</span>';
const change=n=>'<b class="'+(n<0?'negative':'positive')+'">'+(n>0?'+':'')+n+'</b>';
const racer=i=>'<img src="'+horses[i][3]+'" alt="'+H(i)+'">';
const actionText=b=>!b?.tool?'':tools[b.tool][0]+([2,5].includes(b.tool)?' → '+H(b.target):b.tool===6?' · '+b.block+' 格':b.tool===8?' · '+skies[b.weather][0]:'');
function tick(){
 document.querySelectorAll('.timer').forEach(t=>t.textContent=deadline?Math.max(0,Math.ceil((deadline-Date.now())/1000))+'s':'')
}
function send(extra){close();Room.send({type:'move',rev:g.revision,horse,stake,tail,tool,target,block,weather,...extra})}
function track(){
 const pos=[...new Set(g.pos)].sort((a,b)=>a-b),min=pos[0],max=pos.at(-1),spread=max-min;
 // Equal gaps remain readable even when one runner gets far ahead.
 const X=v=>{
   const j=pos.findIndex(x=>x>=v);
   const ix=j===-1?pos.length-1:!j?0:j-1+(v-pos[j-1])/(pos[j]-pos[j-1]);
   return spread?Math.min(96,Math.max(4,11+78*(.77*ix/(pos.length-1)+.23*(v-min)/spread))):50
 };
 const race=g.last,tag=g.series+'-'+g.stage+'-'+g.round+'-'+g.used.length;
 const animate=race&&tag!==lastTag&&g.phase!=='recap';lastTag=tag;
 $('#scene').dataset.sky=g.sky||0;
 $('#bg').style.filter=['','hue-rotate(18deg) saturate(.87)','sepia(.44) hue-rotate(-26deg)'][g.stage]+(g.sky===1?' brightness(.69) grayscale(.35)':'');
 put('#stage',icon('flag')+'<strong>'+courses[g.stage][0]+'</strong><span>第 '+g.round+' / 4 轮</span>');
 put('#weather',icon('sun')+skies[g.sky||0][0]+'<span class="timer"></span>');
 put('#ruler',pos.map(v=>'<b style="left:'+X(v)+'%">'+String(v).padStart(2,'0')+'</b>').join(''));
 put('#markers',(g.blocks||[]).map(i=>'<i class="block" title="'+i+' 格" style="left:'+X(i)+'%"></i>').join(''));
 put('#running',horses.map((h,i)=>'<div class="runner" id="horse'+i+'" style="--lag:-'+i*.39+'s">'+racer(i)+'<div class="flag"></div></div>').join(''));
 horses.forEach((h,i)=>{
   const v=g.pos[i],pack=g.rank.filter(k=>g.pos[k]===v),n=pack.length,lane=pos.indexOf(v)%2,idx=n-1-pack.indexOf(i);
   const x=X(v)+(idx-(n-1)/2)*Math.min(3,7/n),y=n===1?86-lane*10:88-idx*Math.min(21,52/(n-1));
   const el=$('#horse'+i);el.style.left=x+'%';el.style.top=y+'%';el.style.zIndex=Math.round(y/4);el.style.width=n>1?'min(16cqw,'+(n>=4?17:n===3?22:29)+'cqh)':'';
   const flag=el.querySelector('.flag');flag.innerHTML=num(i)+(n<3?h[0]:'');flag.classList.toggle('picked',me?.pick?.horse===i);
 });
 Gallop.sync(g,animate,deadline,play);
 const t=$('#notice');t.className='pop';
 if(g.phase==='switch')t.textContent='临场改押 · 仅限一次';
 else if(g.phase==='recap'||['result','final'].includes(g.phase))t.textContent='本轮第一 · '+H(g.rank[0]);
 else if(race)t.innerHTML=num(race.h)+H(race.h)+' +'+race.dist+' 格'+(race.riders.length>1?' · 搭载 '+(race.riders.length-1)+' 匹':'');
 else t.textContent='';
 if(animate)play([110,86,126,80,105,80,120]);
 put('.ticker','<span>'+icon('horn')+'赛场播报</span><b>'+esc(g.logs[0]||'等待好友入场')+'</b><small>记录 〉</small>')
}
function riderStatus(p){
 if(!p.online)return '掉线';
 if(p.wait)return '候场';
 if(g.phase==='pick'&&p.rally)return '围堵中';
 if(g.phase==='pick'&&p.ready)return '已锁定';
 if(['run','finish','intermission','switch'].includes(g.phase))return H(g.bets.find(b=>b.id===p.id)?.horse);
 if(['recap','result','final'].includes(g.phase))return change(p.delta);
 return p.bot?'电脑':mode==='practice'?'练习':p.id===g.hostId?'房主':'在线'
}
function entry(p,i,manage=false){
 return '<div class="entry '+(p===me?'me':'')+'"><i>'+(i+1)+'</i><b>'+esc(p.name)+(p===me?' · 我':'')+'</b>'+(p.mic?icon('mic'):'')+'<small>'+riderStatus(p)+'</small><strong>'+p.stack+'</strong>'+(manage&&p!==me&&!p.bot&&mode==='host'?btn('kick','移出','flat',p.id):'')+'</div>'
}
function leaderboard(){
 const s=g.players.slice().sort((p,q)=>q.stack-p.stack||q.hits-p.hits);
 put('#stand','<div class="bar"><h2>'+icon('cup')+'积分榜</h2><small>'+s.length+' / 10 人</small></div><div class="list">'+s.map((p,i)=>entry(p,i)).join('')+'</div><div class="btns">'+btn('say',icon('chat')+'喊话')+btn('record',icon('book')+'战报')+'</div>')
}
function recap(r){
 const p=r.rows.find(x=>x.id===id);
 return '<div class="summary">'+racer(r.winner)+'<div><b>第 '+r.round+' 轮 · '+H(r.winner)+' 第一</b><br>'+(p?'本轮 '+change(p.delta)+' 分'+(p.tailBonus?' · 末名猜中 +7':'')+(p.bonus?' · 冠军猜中 +18':'')+(p.fee?' · 改押 −1':''):'本轮观战')+'</div></div><div class="icard"><b>赛后药检</b>　'+(r.effects.map((s,i)=>s?H(i)+' · '+s:'').filter(Boolean).join('　')||'本轮无用药记录')+'</div>'
}
function slip(){
 const phase=g.phase,edit=phase==='pick'&&!me?.pick&&me&&!me.wait,swap=phase==='switch'&&me&&!me.wait&&!me.changed&&!me.decided;
 const a=D.active(g),ready=a.filter(p=>p.ready).length,ally=a.filter(p=>p.rally).length;
 let h='<div class="bar"><h2>'+icon('ticket')+(edit?'我的竞猜':swap?'临场改押':phase==='pick'?'等待开跑':phase==='recap'?'本轮结算':'赛场实况')+'</h2>';
 if(edit)h+='<div class="tabs">'+btn('tab','猜第一',!tab?'active':'',0)+btn('tab','猜末名'+(tail!==null?' · '+H(tail):''),tab?'active':'',1)+'</div>';
 else h+='<small class="timer"></small>';
 h+=(me?money(me.stack):'观战')+'</div>';
 if(phase==='recap'||phase==='result'||phase==='final'){
   put('#slip',h+recap(g.reports[0])+btn(phase==='recap'?'record':'result',phase==='recap'?'查看明细 · 即将进入下一轮':'查看排名','green'));return
 }
 const show=edit||swap?horses.map((_,i)=>i):g.rank;
 h+='<div class="picks">'+show.map(i=>{
   const sel=edit||swap?(tab?tail:horse)===i:me?.pick?.horse===i;
   const lead=g.rank.indexOf(i);
   return '<button data-a="'+(edit||swap?'horse':'info')+'" data-v="'+i+'" class="pick'+(sel?' selected':'')+'" style="--c:'+horses[i][2]+'"><div class="painting">'+num(i)+racer(i)+(sel?'<b class="mark">'+icon('check')+'</b>':'')+'</div><div class="line">'+H(i)+'<em>'+(edit||swap?(tab?'+7':'×'+g.pay[i]):'#'+(lead+1))+'</em></div><small>'+(g.tired?.includes(i)?'疲劳 −2 · ':'')+(edit||swap?horses[i][1]:g.pos[i]+' 格 · '+(g.used.includes(i)?'已跑':'待跑'))+'</small></button>'
 }).join('')+'</div>';
 if(edit){
  h+='<div class="rail"><b>投入</b><div class="btns">'+[1,3,5].map(v=>btn('stake',v+' 分',stake===v?'active':'',v)).join('')+'</div>'+btn('tools',icon('bag')+(tool?tools[tool][0]:'用道具')+(ally&&!tool?' · 围堵'+ally:''),tool?'active':'')+btn('info',icon('eye')+'详情','',horse)+'<span class="mobile hint">'+H(horse)+' · 猜中 +'+g.pay[horse]*stake+'</span>'+btn('lock',icon('check')+'锁定竞猜','gold')+'</div>'
 }else if(swap){
  h+='<div class="rail"><small>每场一次，改押扣 1 分，冠军预测不变。</small>'+btn('keep','不改了')+btn('switch','改押'+H(horse),'gold','',horse===me.pick.horse)+'</div>'
 }else{
  h+='<div class="rail"><div class="icard">'+(me?.pick?'已押 '+H(me.pick.horse)+' '+me.pick.stake+' 分 · 末名 '+H(me.pick.tail)+(me.pick.tool?' · '+actionText(me.pick):''):'观战中')+'<br><small>'+(phase==='pick'?ready+' / '+a.length+' 已锁定':g.group?'围堵成功 · 原领跑者 −4':'已跑 '+g.used.length+' / 5 匹')+'</small></div>'+btn(phase==='lobby'||me?.wait||!me?'room':'record',phase==='lobby'||me?.wait||!me?'好友房':'查看赛况')+'</div>'
 }
 put('#slip',h)
}
function render(){
 put('#series',(mode==='practice'?'单人练习':'好友赛')+' · 三场杯赛 '+[1,2,3].map(x=>'<b class="'+(x===g.stage+1?'now':'')+'">0'+x+'</b>').join('<i></i>'));
 put('[data-a=room]',icon('room')+(mode==='practice'?'好友联机':esc(code)));
 put('[data-a=audio]',icon(sound?'audio':'off'));put('[data-a=help]',icon('help')+'<span>玩法</span>');put('[data-a=exit]',icon('exit'));$('[data-a=exit]').hidden=mode==='practice';
 refreshMic();track();leaderboard();slip();tick()
}
function show(next,who,kind,room,until){
 const changed=next.revision!==g?.revision||mode!==kind||id!==who||next.series!==g?.series;
 g=next;Stable.set(g.field);id=who;mode=kind;code=room;deadline=until;me=g.players.find(p=>p.id===id);
 if(changed||busy){
   close();busy=false;tab=0;
   if(g.phase==='pick'){
    horse=me?.pick?.horse??g.rank[0];target=g.rank.find(v=>v!==horse);block=Math.max(...g.pos)+1;tool=0;tail=null;
    if(g.round>1)play([420,630])
   }
   if(g.phase==='switch'){horse=me?.pick?.horse??0;play([560,780,560])}
 }
 if(mode!=='practice')Voice.sync(g,id);
 render();
 if(changed&&['recap','result','final'].includes(g.phase))play([390,520,660,780,1040]);
 if(changed&&['result','final'].includes(g.phase))result();
 if(g.phase==='lobby'&&(!dialog||dialog==='room')||dialog==='room')roomPanel();
 if(g.chat[0]&&g.chat[0].n!==chatN){chatN=g.chat[0].n;toast(g.chat[0].name+' · '+lines[g.chat[0].i])}
}
function login(prefill=''){
 let s='';try{s=localStorage.getItem('fcrace-name')||''}catch{}
 modal('好友联机','<p>2～10 人 · 人数不足可用电脑补位</p><input id="nick" maxlength="10" placeholder="你的昵称" value="'+esc(s)+'"><div class="btns"><input id="key" maxlength="6" placeholder="六位房间号" value="'+esc(prefill)+'">'+btn('join','加入','green')+btn('watch','观战')+'</div>'+btn('create',icon('room')+'创建好友房','wide gold')+'<p>同桌可以自愿开麦。离线保座 30 秒，关闭页面会退出。请只把邀请链接发给信任的朋友。</p>','login')
}
function roomPanel(){
 if(mode==='practice')return login();
 const host=mode==='host',ready=g.players.filter(p=>p.online&&!p.bot).length;
 const body='<div class="btns"><strong class="code">'+esc(code)+'</strong>'+btn('copy','复制邀请','gold')+btn('mic','开麦')+'</div><p>'+esc(host?'你是房主 · '+(Room.successor()?'接任人 '+Room.successor():'等待备用房主'):Room.network()||network)+' · 观战 '+g.viewers.length+' 人</p>'+g.players.map((p,i)=>entry(p,i,true)).join('')+
 (!me?btn('sit','申请入座','wide green'):'')+
 (g.phase==='lobby'||g.phase==='final'?host?'<div class="btns">开局人数<select id="size">'+Array.from({length:11-Math.max(2,ready)},(_,i)=>'<option>'+ (i+Math.max(2,ready))+'</option>').join('')+'</select>'+btn('start','开始杯赛','gold')+'</div><p>不足所选人数由电脑补位。想让朋友一起玩，请先等他们进房。</p>':'<p>等待房主开始比赛…</p>':'')+
 btn('exit','退出房间','wide');
 const old=$('#size')?.value;modal('好友房',body,'room',g.phase==='lobby');
 if(old&&$('#size')&&+old>=ready)$('#size').value=old
}

function help(){
 modal('玩法说明','<p>三场杯赛，每场四轮。每场重新抽取马名、毛色、骑手服与特性。初始 80 分，累计积分最高的人夺冠。仅用虚拟积分。</p><h3>每轮同时竞猜</h3><p>选一匹马猜本轮第一，投入 1、3 或 5 分。猜中净赚投入 × 卡面倍数，第二名不扣分，其余扣投入。切到「猜末名」额外选一匹，猜对加 7 分。首轮选择还锁定全场冠军，四轮后猜中再加 18 分。</p><h3>开跑和搭车</h3><p>赛前展示的格数为出栏后身位。首轮锁定后，五匹马同线出栏，每轮打乱行动顺序，各掷一次 1～4。落在同格时，后来者叠在上方，名次更高。下面的马行动时带走自己上面的马。看马头号码和下方格数，点详情可查特性。起跑时倒一加 2 格、倒二加 1 格。</p><h3>临场改押</h3><p>前两匹行动完可改押本轮第一，每场限一次，花 1 分，保留初始倍数表、原道具、末名与冠军选择。好友房竞猜 25 秒，改押 8.5 秒，超时默认投领跑者 1 分或不改押。练习不限时。</p><h3>道具与匿名</h3><p>每种道具每场限一次，每轮选一种。兴奋剂和泻药在本轮结算时只公布受影响的马。其他道具开跑后公开。喊话可召集围堵，至少两人选围堵才生效。胡萝卜和香蕉皮同马最多各叠两次，其他同类效果不叠加。最终至少前进一格。</p>'+courses.map((c,i)=>'<p><b>0'+(i+1)+' '+c[0]+'</b> · '+c[1]+'</p>').join('')+btn('info','查看赛马特性','wide green'))
}
function info(){
 modal('参赛阵容',btn('stride','奔跑慢放 · '+H(horse),'wide green',horse)+g.rank.map((i,j)=>'<div class="row">'+num(i)+racer(i).replace('<img','<img width="62"')+'<div><b>'+H(i)+' · '+g.pos[i]+' 格</b><br><small>'+horses[i][1]+(g.tired?.includes(i)?' · 疲劳 −2':'')+'</small></div><b class="right">第 '+(j+1)+' 名</b></div>').join('')+'<p>'+courses[g.stage][1]+'。同格时上方的马领先，下方前进会带上它。</p>')
}
function toolPanel(){
 modal('选择道具','<p>每种每场限一次 · 本轮支持 '+H(horse)+' <b class="timer"></b></p><div class="tools">'+tools.map(([n,d],i)=>btn('tool','<b>'+n+(me.spent.includes(i)?' · 已用':[4,5].includes(i)?' · 匿名':'')+'</b><small>'+d+'</small>',tool===i?'active':'',i,me.spent.includes(i))).join('')+'</div><p>兴奋剂和泻药只在轮末公布受影响的马。其他道具开跑后公开。</p>');tick()
}
function chooseTool(n){
 if(n===2||n===5)modal(tools[n][0]+' · 选择对手','<div class="btns">'+horses.map((h,i)=>i===horse?'':btn('target',num(i)+h[0],'',n*10+i)).join('')+'</div>');
 else if(n===6){
  const start=Math.min(...g.pos)+1;
  modal('放置路障','<p>第一匹抵达或跨过这一格的马在此停下，路障随即消失。领跑者在 '+Math.max(...g.pos)+' 格。</p><div class="btns">'+Array.from({length:Math.max(...g.pos)+8-start},(_,i)=>btn('block',i+start+' 格','',i+start)).join('')+'</div>')
 }else if(n===8)modal('操纵天气','<div class="tools">'+skies.map(([n,d],i)=>btn('weather','<b>'+n+'</b><small>'+d+'</small>','',i)).join('')+'</div>');
 else{tool=n;close();slip();if(n===9)toast('锁定竞猜后，队友可以看见围堵号召')}
}
function history(){
 let h=g.bets.length?'<h3>本轮公开选择</h3>'+g.bets.map(b=>'<p>'+esc(b.name)+' · '+H(b.horse)+' '+b.stake+' 分　'+actionText(b)+'</p>').join(''):'';
 if(me?.champion!=null)h='<p>我的冠军预测 · '+H(me.champion)+'</p>'+h;
 h+=g.reports.map(r=>recap(r)+r.steps.map(s=>'<small>'+H(s.h)+' · '+s.list.join('，')+' → '+s.dist+' 格</small><br>').join('')+r.rows.map(p=>'<div class="entry">'+esc(p.name)+' · '+H(p.horse)+'<small>第 '+(p.place+1)+' 名</small><strong>'+change(p.delta)+'</strong></div>').join('')).join('');
 modal('赛事记录',h+'<h3>赛场播报</h3>'+g.logs.map(s=>'<p>'+esc(s)+'</p>').join('')+g.history.map((s,i)=>btn('past',courses[s.stage][0]+' · 结算','wide',i)).join(''))
}
function result(i=0){
 const x=g.history[i],final=x.stage===2,oldName=i=>horseName(x.field,i);
 modal(final?'杯赛冠军 · '+esc(x.scores[0].name):courses[x.stage][0]+' · 完赛',(i===0?recap(g.reports[0]):'<p>'+oldName(x.winner)+' 夺冠</p>'+x.checks.map(c=>'<p>第 '+c.round+' 轮药检 · '+(c.effects.map((s,j)=>s?oldName(j)+' '+s:'').filter(Boolean).join('，')||'无记录')+'</p>').join(''))+
 '<h3>积分榜</h3>'+x.scores.map((p,j)=>'<div class="entry"><i>'+(j+1)+'</i><b>'+esc(p.name)+'</b><small>冠军票 '+oldName(p.champion)+' · '+change(p.profit)+'</small><strong>'+p.stack+'</strong></div>').join('')+
 (i===0?(final?btn(mode==='practice'?'restart':'room','再来一场杯赛','wide gold'):mode==='guest'?'<p>下一场即将自动开始</p>':btn('next','进入下一场','wide gold')):'')+btn('record','回看战报','wide'))
}
function action(a,v){
 const n=Number(v);
 switch(a){
 case 'help':return help();
 case 'tab':tab=n;slip();return;
 case 'horse':
  if(tab)tail=tail===n?null:n;
  else{horse=n;if([2,5].includes(tool)&&target===horse){tool=0;toast('已取消针对这匹马的道具')}}
  play([550]);slip();return;
 case 'info':return info();
 case 'stride':
   modal('奔跑慢放 · '+H(n),'<div class="paddock"><canvas width="260" height="215" id="stride"></canvas></div><div class="btns">'+horses.map((_,i)=>btn('stride',num(i),i===n?'active':'',i)).join('')+'</div><div class="btns">'+btn('pace','正常速度','',1)+btn('pace','慢放',matchMedia('(prefers-reduced-motion: reduce)').matches?'':'active',.35)+btn('pace','暂停',matchMedia('(prefers-reduced-motion: reduce)').matches?'active':'',0)+btn('pace','逐帧','',-1)+'</div>'+btn('info','返回阵容','wide'));
   Gallop.preview(n);return;
 case 'pace':
   Gallop.rate(n);document.querySelectorAll('[data-a=pace]').forEach(b=>b.classList.toggle('active',Number(b.dataset.v)===Math.max(0,n)));return;
 case 'stake':stake=n;slip();return;
 case 'tools':return toolPanel();
 case 'tool':return chooseTool(n);
 case 'target':target=n%10;tool=Math.floor(n/10);close();slip();toast('目标 · '+H(target));return;
 case 'weather':weather=n;tool=8;close();slip();toast(skies[n][0]);return;
 case 'block':block=n;tool=6;close();slip();toast('路障设在 '+n+' 格');return;
 case 'lock':play([460,740]);return send();
 case 'keep':return send({horse:me.pick.horse});
 case 'switch':return send();
 case 'kick':close();Room.send({type:'remove',id:v});return;
 case 'result':return result();
 case 'past':return result(n);
 case 'record':return history();
 case 'next':Room.send({type:'next',rev:g.revision});return;
 case 'restart':Room.practice('小骑手');return;
 case 'say':if(!me)return toast('观战席不能喊话');return modal('赛场喊话','<div class="btns">'+lines.map((l,i)=>btn('line',l,'',i)).join('')+'</div>'+g.chat.map(x=>'<p>'+esc(x.name)+' · '+lines[x.i]+'</p>').join(''));
 case 'line':close();Room.send({type:'say',i:n});return;
 case 'audio':sound=!sound;Voice.setSound(sound);render();toast(sound?'声音已开启':'游戏和语音已静音');return;
 case 'mic':Voice.toggle();return;
 case 'room':return roomPanel();
 case 'join':case 'create':case 'watch':{
  const name=Room.clean($('#nick').value),k=$('#key').value.trim().toUpperCase();
  if(!name)return toast('请先填写昵称');
  if(a!=='create'&&!/^[A-HJ-NP-Z2-9]{6}$/.test(k))return toast('请输入有效的六位房间号');
  try{localStorage.setItem('fcrace-name',name)}catch{}
  if(a==='watch')Room.watch(name,k);else Room.connect(name,a==='create'?'':k);return
 }
 case 'copy':{
   const link=location.protocol==='file:'?code:location.href.split('#')[0]+'#room='+code;
   if(navigator.clipboard)navigator.clipboard.writeText(link).then(()=>toast('已复制邀请')).catch(()=>prompt('邀请好友',link));else prompt('邀请好友',link);return
 }
 case 'sit':Room.send({type:'sit'});return;
 case 'start':Room.send({type:'start',count:+$('#size').value});return;
 case 'exit':return modal('退出房间','<p>退出后由电脑接替，若你是房主会将房间转交给在线好友。没有其他在线玩家时房间关闭。</p>'+btn('leave','确定退出','wide gold'));
 case 'leave':Room.leave();location.hash='';Room.practice('小骑手');return;
 case 'cancelJoin':location.hash='';Room.practice('小骑手');return;
 case 'close':close();if(g.phase==='lobby')roomPanel();return;
 }
}
document.addEventListener('click',e=>{
 try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}catch{}
 const b=e.target.closest('button');if(b&&!b.disabled)action(b.dataset.a,b.dataset.v);
 else if(e.target===$('#mask')&&$('#dialog [data-a="close"]'))action('close')
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(dialog&&$('#dialog [data-a="close"]'))action('close');else if(!dialog){render()}}});
Voice.init((has,on,req)=>{mic=on;requesting=req;refreshMic()},toast,true);
Room.init({show,note:toast,voiceCapable:Voice.capable,signal:m=>Voice.signal(m),voiceStop:()=>Voice.stop(),
 busy(s){busy=true;modal('连接赛场','<p>'+esc(s)+'</p>'+btn('cancelJoin','返回练习','wide'),'busy',true)},
 ready(s){network=s||''},
 fail(s,k){busy=true;modal('联机提示','<p>'+esc(s)+'</p>'+btn('cancelJoin','返回练习','wide gold'),'fail',true)},
 network:s=>network=s});
Stable.load().then(()=>{
Room.practice('小骑手');
setInterval(tick,240);
if(/^#room=[A-Z2-9]{6}$/i.test(location.hash))login(location.hash.slice(6));
}).catch(err=>{console.error(err);toast('赛马资源加载失败，请刷新页面重试')});
