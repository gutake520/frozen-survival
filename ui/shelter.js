import { ITEMS } from '../data/items.js';
import { icon } from './icons.js';
// Integer grid, back to front. Each layer is a compact group of SVG paths.
import { PHASES } from '../data/balance.js';
const skies=[
  ['839dbf','ffdbc4','99afc7','5f7897','344f70'],
  ['659ed2','d3f4ff','8fb5d0','547da1','315478'],
  ['776298','ff9966','a07188','604e76','383656'],
  ['122147','50639c','37497a','21335e','101e40']
];
const ink='17182c', dark='272338', wood='744441', gold='eaa05d', snow='e2f6ff';
function paint({phase,weather,heater,burning,flue,windowSeal,door,wall,radio,logs,stock,dog}){
  const night=phase===3;
  const [zenith,horizon,far,mid,near]=skies[phase];
  const flakes={小雪:12,中雪:31,大雪:65}[weather]||0;
  const sky=weather==='晴天'||night?zenith:['859caf','91afc1','84738b'][phase];
  const base=weather==='晴天'||phase>1?horizon:'d5e6ef';
  const label=[PHASES[phase],weather,burning?'炉火正旺':heater?'炉火已熄':'尚未搭炉',radio?'有收音机':'',dog?'有小狗':''].filter(Boolean).join('，');
  let svg=`<svg class="fs-pixel-home" role="img" aria-label="避难所，${label}" viewBox="0 0 200 90" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fs-horizon" x2="0" y2="1"><stop stop-color="#${sky}"/><stop offset="1" stop-color="#${base}"/></linearGradient>
    <radialGradient id="fs-amber"><stop stop-color="#fff296" stop-opacity=".9"/><stop offset=".35" stop-color="#ff9a34" stop-opacity=".45"/><stop offset="1" stop-color="#ff7926" stop-opacity="0"/></radialGradient>
    <clipPath id="fs-glass"><rect x="48" y="10" width="77" height="38"/></clipPath>
  </defs>`;
  const path=(c,d)=>svg+='<path fill="#'+c+'" d="'+d+'"/>';
  const r=(x,y,w,h,c)=>path(c,`M${x} ${y}h${w}v${h}h-${w}z`);
  const glow=(x,y,w,h)=>svg+=`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#fs-amber)"/>`;
  const group=(cls='')=>svg+='<g class="'+cls+'">';
  const end=()=>svg+='</g>';
  let seed=735;
  const rand=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
  function panel(x,y,w,h,c,light){
    r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c);r(x+1,y+1,w-2,1,light);
  }
  // Wood panelling and floorboards
  r(0,0,200,90,ink);
  for(let x=0;x<200;x+=8){
    r(x,0,7,64,['403246','493747','3c3042','443443'][rand(4)]);
    r(x+1,3,1,56,'59414a');
    for(let i=0;i<6;i++)r(x+rand(6),rand(55),1,2+rand(7),'342839');
  }
  for(const x of [0,40,130,195])panel(x,0,6,65,wood,'b36d50');
  panel(0,0,200,5,'52343a','935a4a');
  panel(0,59,200,6,'422837','905747');
  for(let y=65;y<90;y+=5){
    for(let x=-rand(40);x<200;x+=42){
      r(x,y,41,4,['583742','694041','623a41'][rand(3)]);
      r(x,y,41,1,'885044');r(x+3,y+2,rand(13)+4,1,'472b39');
    }
  }
  // Two tiers of distant apartment blocks, snow caps, aerials and pines
  panel(44,7,85,44,'83534b','c7835c');
  svg+='<g clip-path="url(#fs-glass)"><rect x="48" y="10" width="77" height="38" fill="url(#fs-horizon)"/>';
  if(weather==='晴天'){
    const x=[64,92,106,108][phase];
    r(x-4,15,8,6,'fff1c4');r(x-3,14,6,8,'fff1c4');
    if(night){r(x-1,13,6,7,sky);r(x,19,4,1,sky);}
  }
  for(let i=0;i<14;i++)r(48+rand(77),11+rand(14),night?1:rand(8)+1,1,night?snow:base);
  for(const [c,level] of [[far,24],[mid,31]]){
    for(let x=46;x<125;){
      const w=6+rand(9), y=level+rand(10)-5;
      r(x,y,w,26,c);r(x,y,w,1,night?'8494bb':snow);
      r(x+2,y-3,3,3,c);
      if(rand(3)===1)r(x+3,y-8,1,6,c);
      for(let i=x+2;i<x+w-1;i+=4)for(let j=y+3;j<46;j+=5)
        r(i,j,2,2,rand(9)===1?'ffcf80':c===mid?near:mid);
      x+=w+rand(3);
    }
  }
  for(const [x,y] of [[53,21],[61,29],[115,27],[122,20],[110,36]]){
    for(let i=0;i<5;i++){
      const t=y+i*4;
      for(let j=0;j<4;j++)r(x-i-j,t+j,1+2*(i+j),1,near);
      r(x-i,t,1+i,1,'9ebed6');
    }
  }
  r(48,45,77,4,night?'8597b9':snow);
  if(flakes){
    for(let layer=0;layer<2;layer++){
      group('fs-flakes fs-f'+layer);
      let d='';
      for(let i=layer;i<flakes;i+=2){
        const x=48+rand(90),y=10+rand(38);
        for(const dy of [-38,0])d+='M'+(dy?x+9:x)+' '+(y+dy)+'h'+(layer+1)+'v1h-'+(layer+1)+'z';
      }
      path('ffffff',d);end();
    }
  }
  end();
  for(const x of [48,72,99,123]){r(x,10,2,38,ink);r(x+2,10,1,38,'7e6061');}
  r(48,21,77,2,dark);r(48,23,77,1,'986853');
  panel(43,47,87,4,'734049','e5a16b');
  if(windowSeal){
    for(const x of [47,123])r(x,10,3,37,'ba956d');
    for(const y of [12,44])r(48,y,77,2,'caab88');
  }
  // Draped curtains
  for(const x of [42,120]){
    const left=x===42;
    for(let i=0;i<6;i++){
      const w=12-i;
      r(left?x:x+12-w,7+i*5,w,5,'75384b');
      r(left?x+2:x+10-w,7+i*5,2,5,'b35954');
    }
    r(x+(left?0:4),36,8,2,gold);
    r(x+(left?0:3),38,9,10,'763547');
  }
  // Door, peephole and hinges
  panel(162,9,31,56,'684041','bc7952');
  panel(165,12,25,52,'895143','d2895c');
  for(const y of [15,41])panel(168,y,19,18,'593742','aa6750');
  r(176,23,2,2,gold);r(184,35,4,2,gold);r(186,37,1,2,ink);
  for(const y of [19,48])r(164,y,3,5,'4b4550');
  if(door)for(const y of [27,43]){
    panel(160,y,35,6,'a36344','f9b45e');
    for(const x of [163,190])r(x,y+2,2,2,ink);
  }
  if(wall)for(const x of [2,35,154,194]){
    r(x,5,4,58,'495063');r(x,5,1,58,'97a1ab');
    for(let y=7;y<64;y+=9)r(x+1,y,1,2,ink);
  }
  function books(x,y){
    for(const [i,c] of ['be5e4d','dda15c','4f8990','7d5260','a8a78c'].entries()){
      const h=6+rand(4);
      r(x+i*3,y-h,2,h,c);r(x+i*3,y-3,2,1,'f1c588');
    }
  }
  // Shelf, framed print, hanging scarf
  books(7,24);panel(4,24,33,4,wood,gold);
  panel(23,11,12,13,'cda379','fff2c4');
  r(25,13,8,8,'7893a4');r(26,18,5,3,'364554');r(29,14,2,2,'ffe0a3');
  r(27,31,8,2,ink);r(28,32,3,12,'d26950');r(31,32,2,9,'943c43');r(28,41,3,1,gold);
  // Woven rug
  r(57,72,77,14,dark);r(58,72,75,13,'a7504a');r(60,74,71,9,'e09a64');r(61,75,69,7,'753947');
  for(let x=63;x<129;x+=8){
    r(x,78,5,1,'efaf70');r(x+1,77,3,3,'dd7d54');r(x+2,76,1,5,'f7ba77');
  }
  for(let y=73;y<85;y+=2)for(const x of [55,133])r(x,y,3,1,'d39769');
  // Bed and patchwork quilt
  r(3,69,56,4,ink);panel(5,44,5,27,wood,gold);panel(9,56,46,11,'643b44','ce805a');
  r(10,54,43,7,'b8b8bd');r(11,52,17,5,'d6d5c9');r(13,50,13,5,'f9e7cc');
  r(25,53,31,12,'29465c');r(24,52,30,4,'87b6b3');
  for(let i=0;i<5;i++){
    r(26+i*6,56,5,6,i%2?'467889':'548e97');
    r(27+i*6,59,3,1,'b9d6bb');
  }
  r(24,52,4,13,'dac6a6');r(26,52,1,13,'fff2d3');
  for(const x of [10,51])panel(x,65,4,6,wood,gold);
  // Desk, lantern, mug, radio and stool
  panel(59,55,60,5,wood,'f3b46d');
  for(const x of [62,113])panel(x,60,5,11,wood,gold);
  panel(78,60,22,5,'935449','ed9854');r(87,62,4,1,gold);
  for(const x of [82,94])panel(x,71,4,6,wood,gold);
  panel(80,68,20,5,wood,'e89d63');
  r(82,52,13,3,'9d4a3f');r(83,52,11,2,'ffe0a1');
  r(96,50,3,3,'d68c58');r(98,49,5,6,'fff0cd');r(98,49,5,1,'774440');
  panel(68,42,9,13,dark,gold);r(70,44,5,9,'ff9e38');r(71,46,3,6,'ffffad');
  r(67,43,11,2,ink);r(70,40,5,3,ink);glow(72,49,31,26);
  if(radio){
    r(106,35,1,11,ink);panel(104,46,14,9,'604344','ecb068');
    r(106,48,6,5,ink);for(const x of [107,109,111])r(x,49,1,3,'88625a');r(113,48,4,2,'ffd985');r(114,51,2,2,gold);
  }
  if(stock)for(let i=0;i<3;i++)panel(10+i*5,73,5,6,['b85c44','659493','ae7954'][i],'f3cf96');
  if(logs)for(let i=0;i<5;i++){
    const x=162+(i%3)*8+(i>=3?4:0),y=i>=3?65:71;
    panel(x,y,9,7,wood,'d78947');r(x+2,y+2,4,3,'f2ae69');
  }
  if(!heater){
    panel(133,55,23,13,'885044','cf8955');r(136,58,17,2,'583644');r(136,63,17,2,'583644');
    books(137,55);
  }else{
    if(flue){
      r(140,0,8,44,ink);r(141,0,3,44,'615564');
      for(const y of [6,28,39])panel(139,y,10,4,dark,'87808a');
    }
    for(const x of [132,151])r(x,64,4,6,ink);
    panel(130,43,27,23,'403744','838091');panel(128,42,31,4,dark,'afa0a0');
    panel(133,48,21,14,ink,'796477');r(137,63,13,1,ink);
    if(burning){
      svg+='<g opacity=".35">';glow(144,67,35,13);end();
      r(135,51,17,9,'962d25');r(135,57,17,3,'ff7b22');
      for(let i=0;i<3;i++){
        group('fs-fire fs-fire'+i);
        const x=136+i*5;
        r(x,54-i%2*3,4,6+i%2*3,'ff9f24');r(x+1,52-i%2*3,2,4,'fa7625');
        r(x+1,56,3,4,'fff488');end();
      }
      glow(143,56,32,31);
    }
  }
  if(dog){
    const waiting=dog==='waiting',x=waiting?169:night?44:125;
    const sprite=icon(night&&!waiting?'pupNap':'dog');
    r(x+2,78,18,2,ink);
    svg+='<g class="fs-pup-room" transform="translate('+x+' 59) scale(1.25)">'+sprite.slice(sprite.indexOf('>')+1,-6)+'</g>';
  }
  return svg+'</svg>';
}

let previous='', cached='';
export function renderShelter(s){
  const built=id=>s.heat.built.includes(id);
  const {warehouse:a,backpack:b}=s.inventory;
  const has=id=>!!(a[id]||b[id]);
  const scene={phase:s.time.phase,weather:s.world.forecast[0].type,
    heater:built('heater'),burning:built('heater') && s.shelter.fuelHours>0,
    flue:built('flue'),door:built('door'),wall:built('wall'),windowSeal:built('window'),
    dog:s.dog?.status==='home'?(s.time.day-s.dog.lastFed>=3?'waiting':'here'):null,
    radio:s.world.radioFound,logs:has('wood'),stock:Object.keys(ITEMS).some(id=>ITEMS[id].category==='food'&&has(id))};
  const key=JSON.stringify(scene);
  if(previous!==key){cached=paint(scene);previous=key;}
  return cached;
}
