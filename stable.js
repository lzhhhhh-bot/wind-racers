'use strict';
// A field contains five small IDs per runner. Only the host draws these;
// all clients, including late spectators, resolve the same materials locally.
let horses=[];
const Stable=(()=>{
 const coats=[
 '562318 9e3f17 ea7423 ffb664 641e11 bf4824',
 '535570 afb3c2 e1e5ee fefefe 777792 edf3ff',
 '191523 262434 453851 806389 171525 625669',
 '824416 cd8029 ffbc59 ffe18c a6693d fff2b9',
 '371322 682c1e a64c29 de8550 301521 934531',
 '472728 9f5145 e87e64 ffbe91 7a3325 e8774a',
 '655358 b8a69d efdcc6 fff2dd ae8f78 fff4de',
 '101721 1a2b3b 35475e 6e86a1 111827 394774',
 '80502c c0915a edca87 ffe7b6 4a2b22 805041',
 '311917 693e29 986042 dba67b 211b1a 63372a',
 '6a2921 af3426 da5224 ff9d58 a24b21 ffe3a0',
 '435371 879bb9 c2d8ec e6faff 475d80 b0c6e1',
 '221719 38232c 55353d 886067 241723 573236',
 '8d4824 c26e43 f89f63 ffdb9b 9e4c22 f6c687',
 '39141e 712433 9f4140 e6795b 291420 5c2337',
 '572d1b 945331 c47a44 f4b56d 241720 603724',
 '504866 908598 cbbcd5 f5ecec 362b41 8a7898',
 '1c1e23 36373f 555a61 858b8e 39383e b9b8be',
 '8d6728 d19e29 fed16a ffeab2 824c20 e1a332',
 '342827 695140 947864 cfad88 453431 ddbd95'
 ].map(s=>s.split(' ').map(x=>'#'+x));
 const rgb=s=>[1,3,5].map(k=>parseInt(s.slice(k,k+2),16));
 const bases=[],source=[0,1,2,3,4];
 let key='';
 async function load(){
  // Embedded copies support offline file:// play without cross-origin canvas reads.
  if(location.protocol==='file:')await new Promise((resolve,reject)=>{
   const tag=document.createElement('script');tag.src='offline-art.js';tag.onload=resolve;tag.onerror=reject;document.head.appendChild(tag)
  });
  await Promise.all(source.map(async i=>{
   const img=new Image();img.src=window.localJockeys?.[i]||'h'+i+'.webp';
   await img.decode();
   const el=document.createElement('canvas');el.width=img.naturalWidth;el.height=img.naturalHeight;
   const c=el.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0);
   const {data}=c.getImageData(0,0,el.width,el.height),map=new Uint8Array(data.length/4);
   // Isolate the silks and reins by their identifying hue. Keep white stars,
   // goggles, skin, stockings and dark ink independent of the new dye colour.
   for(let p=0;p<data.length;p+=4){
    const x=(p/4)%el.width,y=Math.floor(p/4/el.width);
    const r=data[p],g=data[p+1],b=data[p+2],lo=Math.min(r,g,b),hi=Math.max(r,g,b);
    if(data[p+3]<40||hi<38)continue;
    const dye=[r>g*1.8&&b>=g*.88&&r>b*1.35,b>r*1.4&&b>g*1.18,r>b*1.55&&g>b*1.2&&r>g,g>r*1.18&&g>b*1.15,b>g*1.4&&r>g*1.22&&b>r*1.03][i];
    if(dye&&hi-lo>30&&(y<154||x>110&&x<196&&y<204)){map[p/4]=1;continue}
    if((x>=120&&x<246&&y<112)||(x>125&&x<191&&y<171)||(x>302&&y>117)||(y>195&&hi-lo<38))continue;
    if(x>275&&y<77&&i!==2&&i!==1)continue;
    map[p/4]=x<80&&y<160||x>220&&y<86&&y<135-(x-220)*.65?3:2
   }
   bases[i]={el,c,data,map}
  }))
 }
 function material({model,coat,silk}){
   const {el,c,data,map}=bases[model],out=c.createImageData(el.width,el.height);
   const swatch=rgb(colours[silk]),palette=coats[coat].map(rgb);
   const levels=[[20,64,126,196],[40,128,214,251],[17,36,64,117],[30,106,181,235],[16,48,93,154]][model];
   out.data.set(data);
   for(let k=0;k<map.length;k++){
     const type=map[k];if(!type)continue;
     const p=k*4,r=data[p],g=data[p+1],b=data[p+2];
     if(type===1){
       const light=Math.min(r,g,b),value=Math.max(r,g,b),intensity=(value-light)/224;
       for(let j=0;j<3;j++)out.data[p+j]=light+swatch[j]*intensity;
     }else{
       const v=.32*r+.52*g+.16*b;
       let a,b2,t;
       if(type===3){a=4;b2=5;t=(v-levels[0])/(levels[3]-levels[0])}
       else{a=v<levels[1]?0:v<levels[2]?1:2;b2=a+1;t=(v-levels[a])/(levels[b2]-levels[a])}
       t=Math.max(-.27,Math.min(1.2,t));
       for(let j=0;j<3;j++)out.data[p+j]=palette[a][j]+(palette[b2][j]-palette[a][j])*t
     }
   }
   c.putImageData(out,0,0);
   const uri=el.toDataURL('image/png');
   const bytes=Uint8Array.from(atob(uri.split(',')[1]),v=>v.charCodeAt(0));
   return URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
 }
 function set(field){
   const next=JSON.stringify(field);
   if(key===next)return;
   const old=horses;
   horses=field.map((h,i)=>{
    const url=material(h);
    return [horseName(field,i),styles[h.skill],colours[h.silk],url,coats[h.coat],h.silk%5===2]
   });
   key=next;
   for(const h of old)URL.revokeObjectURL(h[3])
 }
 return {load,set}
})();
