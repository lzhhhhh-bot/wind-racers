'use strict';
const horses=[
 ['赤焰','掷到 4 再冲 1 格','#df4638'],
 ['白浪','掷到 1 变 3 格','#2072cb'],
 ['黑钻','第四轮多跑 2 格','#ffb81f'],
 ['麦芽','独自起跑多跑 1 格','#079862'],
 ['夜星','从马群跃出多跑 2 格','#904fcd']
];
const courses=[['晴空牧场','标准赛道，落在同格就能搭顺风车'],['海风丘陵','顺风带 · 落在 4 的倍数格再冲 2 格'],['晚霞杯','冲刺赛 · 每轮起跑前最后一名额外前进 2 格']];
const tools=[['不使用','保留道具'],['胡萝卜','支持的马前进 +2'],['香蕉皮','指定对手前进 −2'],['护身符','免疫泻药、香蕉皮和路障，再前进 1 格'],['兴奋剂','本轮 +4，下轮疲劳 −2'],['下泻药','指定对手本轮 −3 格'],['设路障','第一匹跨过指定位置的马停在该格'],['买通骑手','支持的马保底掷出 4 点'],['操纵天气','票数最多的天气生效，同票随机'],['联合围堵','至少两人响应，本轮领跑者 −4 格，不能搭便车']];
const lines=['这把信我，稳的！','你倒是跑啊！','借个顺风车！','快拦住第一名！','我真没放香蕉皮。','黑马要来了！','别抢我的胡萝卜。','这也能翻盘？','玩的最好，运气最差。','下一场见！'];
const skies=[['晴天','正常赛跑'],['暴雨','掷出 3、4 点时打滑 −2 格'],['顺风','所有马前进 +2 格'],['逆风','前三名 −1 格，后两名 +1 格']];
const Race=(()=>{
 const LIMIT=10,all=[0,1,2,3,4],rand=n=>Math.floor(Math.random()*n);
 function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const valid=i=>Number.isInteger(i)&&i>=0&&i<5;
 const fresh=()=>({players:[],phase:'lobby',stage:0,round:1,revision:0,running:false,history:[],logs:[],chat:[],seq:0,viewers:[],pos:[1,3,5,2,4],rank:[2,4,1,3,0],pay:[7,4,2,5,3],used:[],steps:[],reports:[],bets:[]});
 const active=g=>g.players.filter(p=>!p.wait);
 const log=(g,s)=>{g.logs.unshift(s);g.logs.length=Math.min(g.logs.length,28)};
 function seat(g,id,name,bot=false){
  if(g.players.length>=LIMIT||g.players.some(p=>p.id===id))return false;
  const face=Array.from({length:10},(_,i)=>i).find(i=>!g.players.some(p=>p.face===i));
  g.players.push({id,name,face,bot,stack:80,online:true,wait:g.running,voice:'',mic:false,hits:0});return true
 }
 function vacate(g,id,reason){
  const p=g.players.find(p=>p.id===id);if(!p)return false;
  log(g,p.name+' · '+reason);
  if(g.running&&!p.wait){p.online=true;p.mic=false;p.voice='';p.name=p.name.slice(0,6)+'·托管';p.bot=true;if(g.phase==='pick'&&!p.pick)auto(g,p)}
  else g.players.splice(g.players.indexOf(p),1);
  return true
 }
 function start(g,solo,n){
  if(!['lobby','final'].includes(g.phase))return false;
  g.players=g.players.filter(p=>!p.bot);
  const count=Math.min(LIMIT,Math.max(g.players.length,2,Number.isInteger(n)?n:2));
  for(let i=g.players.length;i<count;i++)seat(g,'bot'+i,['晴子','阿飞','小麦','老乔','橘子','布丁','豆包','小北','雷欧','西米'][i],true);
  g.players.forEach(p=>{p.stack=80;p.hits=0});g.solo=solo;g.stage=0;g.history=[];g.logs=[];g.running=true;begin(g);return true
 }
 function begin(g){
  g.round=1;g.tired=[];g.pos=shuffle([1,2,3,4,5]);g.rank=all.slice().sort((a,b)=>g.pos[b]-g.pos[a]);
  g.reports=[];g.used=[];g.bets=[];
  for(let p of g.players){p.wait=false;p.changed=false;p.spent=[];p.champion=null;p.initial=p.stack;p.delta=0}
  prepare(g)
 }
 function prepare(g){
  g.phase='pick';g.revision++;g.steps=[];g.bets=[];g.used=[];g.order=[];g.last=null;g.blocks=[];g.sky=0;g.group=false;g.nextTired=[];
  g.pay=all.map(i=>[2,3,4,5,7][g.rank.indexOf(i)]);
  for(let p of active(g)){p.pick=null;p.decided=false;if(p.bot)auto(g,p)}
  log(g,g.round===1?'选出本轮领跑马，首轮选择也将锁定本场冠军预测。':'第 '+g.round+' 轮开始 · 目前 '+horses[g.rank[0]][0]+' 领跑，末两名获得追赶加成。')
 }
 function auto(g,p){
  const h=g.rank[[0,0,1,1,2,3,4][rand(7)]];
  const unused=[1,2,3,4,5,6,7,8,9].filter(k=>!p.spent.includes(k));
  const tool=unused.length&&rand(4)?unused[rand(unused.length)]:0;
  move(g,p,{horse:h,stake:[1,3,5][rand(3)],tool,target:g.rank.find(i=>i!==h),weather:rand(4),block:g.pos[g.rank[0]]+1+rand(3),tail:g.rank[4]})
 }
 function move(g,p,m){
  const {horse,stake,tool,target,weather,block,tail}=m;
  if(g.phase==='switch'){
   if(p.wait||p.decided||p.changed||!valid(horse))return false;
   if(horse!==p.pick.horse){
    p.changed=true;p.pick.was=p.pick.horse;p.pick.horse=horse;
    p.pick.fee=1;Object.assign(g.bets.find(b=>b.id===p.id),p.pick);
    log(g,p.name+' 临时改押 '+horses[horse][0]+'！')
   }
   p.decided=true;return true
  }
  if(g.phase!=='pick'||p.wait||p.pick||!valid(horse)||![1,3,5].includes(stake)||stake>p.stack||!Number.isInteger(tool)||!tools[tool]||p.spent.includes(tool)||[2,5].includes(tool)&&(!valid(target)||target===horse))return false;
  if(tail!==null&&!valid(tail)||tool===8&&(!Number.isInteger(weather)||!skies[weather])||tool===6&&(!Number.isInteger(block)||block<=Math.min(...g.pos)||block>Math.max(...g.pos)+7))return false;
  p.pick={horse,stake,tool,tail,target:[2,5].includes(tool)?target:horse,weather:tool===8?weather:null,block:tool===6?block:null};
  if(tool)p.spent.push(tool);
  if(g.round===1)p.champion=horse;
  return true
 }
 function publicBets(g){
  return g.bets.map(b=>[4,5].includes(b.tool)?{...b,tool:0,target:b.horse}:b)
 }
 function doping(g){
   return all.map(h=>{
     const used=t=>g.bets.some(b=>b.tool===t&&b.target===h);
     return [used(4)?'兴奋剂 +4':'',used(5)?(used(3)?'泻药被挡':'泻药 −3'):''].filter(Boolean).join(' · ')
   })
 }
 const complete=g=>active(g).every(p=>g.phase==='switch'?p.changed||p.decided||p.bot:!!p.pick);
 function launch(g){
  for(let p of active(g))if(!p.pick)move(g,p,{horse:g.rank[0],stake:1,tool:0,tail:null});
  g.bets=active(g).map(p=>({...p.pick,id:p.id,name:p.name}));
  g.blocks=[...new Set(g.bets.filter(b=>b.tool===6).map(b=>b.block))].sort((a,b)=>a-b);
  const skyVotes=g.bets.filter(b=>b.tool===8).map(b=>b.weather);
  if(skyVotes.length)g.sky=shuffle(skyVotes).sort((i,j)=>skyVotes.filter(v=>v===j).length-skyVotes.filter(v=>v===i).length)[0];
  g.group=g.bets.filter(b=>b.tool===9).length>=2;
  g.order=shuffle(all);g.startRank=g.rank.slice();g.phase='run';g.revision++;
  log(g,'竞猜揭晓 · '+horses[g.order[0]][0]+' 率先出发！')
 }
 function step(g){
  const h=g.order[g.used.length],from=g.pos[h],rank=g.rank.indexOf(h);
  const trapped=g.group?g.startRank[0]:-1;
  const riders=g.rank.filter((v,i)=>g.pos[v]===from&&i<=rank&&(v===h||v!==trapped));
  const bought=g.bets.some(b=>b.target===h&&b.tool===7),die=bought?4:1+rand(4),place=g.startRank.indexOf(h),catchUp=place===4?(g.stage===2?4:2):place===3?1:0;
  const skill=[die===4?1:0,die===1?2:0,g.round===4?2:0,g.pos.filter(v=>v===from).length===1?1:0,g.pos.filter(v=>v===from).length>1?2:0][h];
  const count=t=>g.bets.filter(b=>b.tool===t&&b.target===h).length;
  const shield=count(3)>0,carrot=Math.min(count(1),2)*2,slip=shield?0:Math.min(count(2),2)*2;
  const boost=count(4)?4:0,sick=!shield&&count(5)?3:0,tired=g.tired.includes(h)?2:0,foul=h===trapped?4:0;
  if(boost)g.nextTired.push(h);
  const weather=[0,die>=3?-2:0,2,place>2?1:-1][g.sky];
  let dist=Math.max(1,die+catchUp+skill+carrot-slip+Number(shield)+boost-sick-tired-foul+weather);
  const wind=g.stage===1&&(from+dist)%4===0?2:0;dist+=wind;
  const stop=!shield&&g.blocks.find(i=>i>from&&i<=from+dist);if(stop){g.blocks.splice(g.blocks.indexOf(stop),1);dist=stop-from}
  for(const v of riders)g.pos[v]+=dist;
  g.rank=riders.concat(g.rank.filter(v=>!riders.includes(v))).sort((a,b)=>g.pos[b]-g.pos[a]);
  const list=[bought?'买通骑手 4 点':'掷出 '+die,stop?'撞上路障':'',foul?'联合围堵 −4':'',tired?'疲劳 −2':'',weather?skies[g.sky][0]+' '+(weather>0?'+':'')+weather:'',catchUp?'追赶 +'+catchUp:'',skill?'特性 +'+skill:'',carrot?'胡萝卜 +'+carrot:'',slip?'香蕉皮 −'+slip:'',shield?'护身符 +1':'',wind?'顺风 +2':''].filter(Boolean);
  g.last={h,riders,dist,list,die};g.steps.push(g.last);g.used.push(h);g.revision++;
  log(g,horses[h][0]+' 前进 '+dist+' 格'+(riders.length>1?'，带上 '+riders.slice(0,-1).map(i=>horses[i][0]).join('、'):'')+(stop?' · 撞上路障':'')+(foul?' · 遭到围堵':''));
  if(g.used.length===2&&!active(g).every(p=>p.changed||p.bot))g.phase='intermission';
  if(g.used.length===5)g.phase='finish'
 }
 function settle(g){
  const last=g.round===4,winner=g.rank[0];
  const rows=active(g).map(p=>{
    const {horse,stake}=p.pick,place=g.rank.indexOf(horse);
    const bonus=last&&p.champion===winner?18:0,tailBonus=g.rank[4]===p.pick.tail?7:0,fee=p.pick.fee||0;
    p.delta=bonus+tailBonus-fee+(place===0?stake*g.pay[horse]:place===1?0:-stake);
    if(place===0)p.hits++;
    p.stack+=p.delta;
    return {id:p.id,name:p.name,face:p.face,horse,stake,place,bonus,tailBonus,fee,delta:p.delta,stack:p.stack}
  });
  g.tired=g.nextTired;
  g.reports.unshift({round:g.round,winner,rows,steps:g.steps,bets:publicBets(g),effects:doping(g)});
  log(g,'第 '+g.round+' 轮 · '+horses[winner][0]+' 率先抵达，' +rows.filter(r=>r.place===0).length+' 人猜中！');
  if(last){
    const scores=active(g).map(p=>({id:p.id,name:p.name,face:p.face,champion:p.champion,stack:p.stack,profit:p.stack-p.initial,hits:p.hits})).sort((a,b)=>b.stack-a.stack||b.hits-a.hits);
    g.history.unshift({stage:g.stage,winner,scores,checks:g.reports.map(r=>({round:r.round,effects:r.effects}))});g.phase=g.stage===2?'final':'result';g.running=g.phase!=='final';g.revision++;
  }else{g.phase='recap';g.revision++}
 }
 function timeout(g){
  if(g.phase==='pick')launch(g);
  else if(g.phase==='intermission'){
   g.phase='switch';g.revision++;
   for(const q of active(g))if(q.bot&&!q.changed&&!rand(4))move(g,q,{horse:g.rank[0]})
  }
  else if(g.phase==='switch'){g.phase='run';g.revision++}
  else if(g.phase==='run')step(g);
  else if(g.phase==='finish')settle(g);
  else if(g.phase==='recap'){g.round++;prepare(g)}
  else if(g.phase==='result'){g.stage++;begin(g)}
 }
 function view(g,id){
  const {players,order,nextTired,...v}=g;
  v.bets=publicBets(g);
  // Publish only the movement during the race. The dice breakdown can reveal a hidden effect.
  if(['run','intermission','switch','finish'].includes(g.phase)){
    v.steps=g.steps.map(({h,riders,dist})=>({h,riders,dist}));
    v.last=v.steps.at(-1)||null
  }
  v.players=players.map(({pick,spent,champion,...p})=>{
   p.ready=!!pick;p.rally=pick?.tool===9;
   if(id===p.id)Object.assign(p,{pick,spent,champion});
   return p
  });
  return v
 }
 return {LIMIT,rand,fresh,log,seat,vacate,start,timeout,move,complete,view,active}
})();
