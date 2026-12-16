// Shared skyline for the prologue, district map and encounters.
import { icon } from './icons.js';
export function street(phase=0,weather='阴天',enemy=null){
  const [sky,haze,back,front,ice]=[
    ['7387b0','f4ccac','847f9e','414563','dde4ef'],
    ['5295bc','cbecf4','7da0b4','365475','f7ffff'],
    ['675797','f69a6a','885673','42375e','eed0c9'],
    ['192043','535a90','364274','232944','86b5d1']
  ][phase];
  let out='<svg class="fs-skyline" viewBox="0 0 160 40" aria-hidden="true" shape-rendering="crispEdges">';
  const rect=(x,y,w,h,c)=>out+=`<path fill="#${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`;
  const deep='19213b';
  rect(0,0,160,40,sky);
  rect(0,11,160,17,haze);
  rect(0,8,160,5,back);
  rect(48,6,21,2,back);rect(96,4,36,5,back);
  if(weather==='晴天'||phase===3){
    rect(91,3,6,10,'ffedae');rect(89,5,10,6,'ffedae');
    if(phase===3)rect(93,2,7,8,sky);
  }
  let seed=9;
  const pick=n=>(seed=seed*16807%2147483647)%n;
  for(let i=0;i<15;i++)rect(pick(160),pick(13),phase===3?1:pick(9)+2,1,ice);
  for(const c of [back,front]){
    for(let x=0;x<160;){
      const y=10+pick(11)+(c===front?4:0),w=6+pick(11);
      rect(x,y,w,30-y,c);rect(x,y,w,1,ice);
      rect(x+2,y-3,3,3,c);
      if(pick(3)===1)rect(x+4,y-7,1,5,c);
      for(let j=y+3;j<28;j+=4)for(let k=x+1;k<x+w-1;k+=4)
        rect(k,j,2,2,pick(6)?c===front?deep:front:'ffce84');
      x+=w+pick(3);
    }
  }
  rect(0,28,160,12,ice);
  for(let i=0;i<12;i++)rect(73-i*3,28+i,14+i*6,1,back);
  for(let i=0;i<24;i++)rect(pick(160),30+pick(10),2+pick(8),1,front);
  // Lit storefronts, rooftop snow, telephone wires.
  for(const x of [-4,118]){
    rect(x,9,45,23,deep);rect(x+1,7,42,3,ice);
    rect(x,19,45,2,'a05252');rect(x,18,45,1,ice);
    for(let i=0;i<5;i++){
      rect(x+3+8*i,12,5,4,front);
      rect(x+3+8*i,23,6,6,i%3?'cd8057':front);
      if(i%3)rect(x+4+8*i,24,4,4,'ffda8a');
      rect(x+6+8*i,23,1,6,deep);
    }
    rect(x,31,45,2,ice);
  }
  for(const x of [46,109]){
    rect(x,3,2,31,deep);rect(x-3,5,8,1,deep);
    rect(x-2,4,6,1,ice);rect(x-1,32,4,2,front);
  }
  for(let i=0;i<64;i++)rect(47+i,6+Math.floor(5*Math.sin(i*Math.PI/64)),1,1,deep);
  for(const x of [5,19,135,151]){
    for(let j=0;j<6;j++){
      const y=4+j*5;
      for(let k=0;k<5;k++)rect(x-j-k,y+k,2*(j+k)+1,1,k===0?ice:deep);
    }
  }
  for(let i=0;i<({大雪:98,中雪:56,小雪:26}[weather]||0);i++)rect(pick(160),pick(40),1,1,'ffffff');
  out+='</svg>';
  return '<div class="fs-street">'+out+(enemy?icon(enemy):'')+'</div>';
}
