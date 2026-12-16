import { hairColors,eyes } from '../data/appearance.js';

// Paint integer cells back to front, then combine horizontal runs by colour.
export function portrait({hair,tint,eye,mouth,outfit},crop='full'){
  const [,shade,base,glint]=hairColors[tint], [,iris,light]=eyes[eye];
  const ink='19152b',skin='ffd2a2',shadow='ed926c',cheek='ff9986',cream='fff2d4',red='d54945';
  const grid=Array.from({length:44},()=>Array(40).fill(null));
  function box(x,y,w,h,c){
    for(let j=y;j<y+h;j++)grid[j].fill(c,x,x+w);
  }
  function pair(x,y,w,h,c){
    box(x,y,w,h,c);box(40-x-w,y,w,h,c);
  }
  function oval(y,sides,c){
    sides.forEach((x,i)=>box(x,y+i,40-x*2,1,c));
  }
  function knot(x,y){
    box(x+2,y,6,10,ink);box(x,y+2,10,6,ink);
    box(x+2,y+1,6,8,shade);box(x+1,y+2,8,5,base);
    box(x+2,y+2,4,2,glint);box(x+7,y+4,1,3,shade);
  }
  if(hair===8){knot(15,0);box(15,7,10,2,red);}
  if(hair===7)for(const x of [1,29]){
    knot(x,10);box(x+1,16,8,14,ink);box(x+2,17,6,12,shade);
    box(x+2,19,3,7,base);box(x+3,28,5,5,ink);box(x+4,28,3,4,shade);
    box(x+1,16,8,2,red);box(x+2,16,3,1,'ffb24f');
  }
  if([4,5,6,9].includes(hair)){
    const height=hair===6?25:hair===5?16:19;
    box(6,14,28,height,ink);box(7,15,26,height-2,shade);
    pair(7,17,2,height-6,base);
    if(hair===6){pair(4,24,3,16,ink);pair(5,25,3,12,shade);}
    if(hair===4){pair(4,26,4,3,ink);pair(5,28,3,3,shade);}
  }
  // Neck, shoulders, winter clothes
  box(16,28,8,9,ink);box(17,29,6,7,shadow);box(13,32,14,3,ink);
  const [deep,cloth,trim]=[
    ['22434a','397973','79b79a'],['252c51','445683','8cadd7'],['803745','c55644','ffab5e'],
    ['683960','ba6a86','ffb0a5'],['51477e','8a7eb4','d1cdee'],['244e6b','508db0','a6def0']
  ][outfit];
  oval(32,[14,10,8,7,6,5,5,4,4,4,4,4],ink);
  oval(33,[14,10,8,7,6,6,5,5,5,5,5],deep);
  oval(34,[14,10,8,7,7,6,6,6,6,6],cloth);
  pair(10,38,2,6,deep);pair(7,38,2,3,trim);
  if(outfit===0){
    box(16,33,8,11,ink);box(19,34,2,10,'be6950');
    pair(10,31,7,4,deep);pair(11,31,5,3,cream);pair(13,34,4,2,'e0af80');pair(15,36,3,2,cream);
    pair(12,40,5,2,deep);pair(13,40,3,1,trim);
  }else if(outfit===1){
    box(12,31,16,5,deep);box(13,32,14,2,trim);box(15,34,10,4,ink);
    pair(12,35,3,2,trim);pair(14,37,3,2,trim);pair(16,39,2,2,trim);
    for(const y of [38,42])pair(13,y,2,2,'ffc363');
  }else if(outfit===2){
    pair(9,32,8,3,deep);pair(10,32,6,2,trim);pair(13,34,5,2,trim);
    box(17,33,6,3,ink);box(18,36,4,1,deep);
    pair(15,36,1,5,cream);pair(15,41,1,1,ink);box(18,41,4,2,trim);
  }else if(outfit===3){
    pair(11,32,7,3,cream);pair(14,35,5,4,cream);
    pair(14,34,4,4,deep);pair(15,34,2,3,red);box(18,35,4,3,'ffad59');
    pair(16,38,2,4,red);pair(10,40,1,4,trim);
  }else if(outfit===4){
    for(let i=0;i<4;i++){pair(8+i*3,31+i,5,5,'d5c1b7');pair(9+i*3,31+i,4,4,cream);}
    box(17,35,6,5,deep);box(18,35,4,4,'ffbf5f');box(19,36,2,2,'57afbc');
    pair(15,39,2,5,trim);
  }else{
    oval(33,[14,10,8,7,7,6,6,6,6,6,6],cream);
    pair(10,34,4,10,deep);pair(11,34,2,8,cloth);
    box(11,38,18,6,cloth);pair(12,38,2,2,'ffcb6d');box(16,41,8,3,deep);
    box(15,32,10,3,red);box(16,34,3,4,'be3e40');
  }
  const y=hair===2?8:hair===8?7:5;
  oval(y,[15,12,10,9,8,7,7,6,6,6,6,6,6,7,7],ink);
  oval(y+1,[15,12,10,9,8,8,7,7,7,7,7,7,8,8],shade);
  oval(y+1,[16,13,11,10,9,8,8,7,7],base);
  // Ears and face
  pair(7,19,5,7,ink);pair(8,20,3,5,shadow);
  oval(10,[13,11,10,9,9,9,9,9,9,9,9,9,9,9,9,9,10,11,12,14,16,18],ink);
  oval(11,[13,12,11,10,10,10,10,10,10,10,10,10,10,10,10,11,12,13,15,17],shadow);
  oval(12,[14,12,11,11,11,11,11,11,11,11,11,11,11,11,12,13,15,17],skin);
  pair(11,24,4,2,cheek);pair(12,24,1,1,'ffbe9e');
  pair(12,16,5,1,shade);
  pair(11,18,6,2,ink);pair(12,20,5,4,cream);
  pair(13,20,4,4,ink);pair(14,20,3,3,iris);pair(14,22,3,1,light);
  pair(14,19,1,2,'ffffff');pair(16,23,1,1,light);
  box(19,24,1,1,shadow);
  const lips=['x....x .xxxx.','...... .xxxx.','..xx.. .xxxx. .xppx. ..xx..','x.xx.x .x..x.','.xxxx. x....x','xxxxxx xwwwwx .xxxx.'][mouth];
  lips.split(' ').forEach((line,j)=>[...line].forEach((c,i)=>{
    if(c!=='.')box(17+i,26+j,1,1,c==='p'?cheek:c==='w'?cream:'732e3a');
  }));
  // Hair silhouette, fringe and highlights
  const fringe=[
    [19,17,14,15,16,14,13,16,18,15,14,13,14,16,17,14,14,15,16,18,19,20],
    [20,16,15,15,16,16,15,15,14,14,13,13,12,12,11,11,12,13,14,16,18,20],
    [18,16,15,14,13,13,13,13,13,13,13,13,13,13,13,13,13,13,14,15,16,18],
    [20,18,17,16,16,15,15,14,13,12,11,11,12,13,14,15,15,16,16,17,18,20],
    [21,18,16,15,16,18,17,15,14,15,17,19,16,14,14,15,16,15,16,18,19,22],
    [22,20,16,15,15,15,15,14,15,15,15,15,15,14,15,15,15,15,15,16,20,22],
    [25,23,17,16,16,16,16,16,16,15,13,16,16,16,16,16,16,16,16,17,23,25],
    [20,19,16,15,16,16,15,14,14,13,12,13,15,16,16,16,15,14,15,16,19,20],
    [21,17,15,14,14,13,12,12,12,12,12,13,13,14,14,15,15,15,16,17,18,21],
    [21,18,17,16,14,12,12,13,13,14,15,15,15,16,17,17,16,16,15,16,19,23]
  ][hair];
  // Each column ends at a different height.
  fringe.forEach((tip,i)=>{
    const x=i+9;
    box(x,10,1,tip-9,shade);
    box(x,10,1,tip-10,base);
  });
  if(hair===2){
    pair(7,15,3,5,shade);pair(7,20,3,3,shadow);
    for(let i=0;i<8;i++)box(12+2*i,11+i%2,1,1,glint);
  }else{
    box(11,y+5,4,2,glint);box(15,y+4,3,2,glint);box(19,y+4,2,1,glint);box(25,y+5,3,1,glint);
    pair(8,13,1,4,glint);
  }
  if(hair===0||hair===4){
    box(13,4,4,3,base);box(12,3,3,2,base);box(22,4,4,2,base);box(25,3,3,2,base);
    pair(5,14,3,2,base);
  }
  if(hair===3){box(19,6,2,5,shade);pair(11,13,2,2,glint);}
  if(hair===5||hair===7){pair(7,17,2,10,base);pair(8,26,2,2,shade);}
  if(hair===6){pair(7,16,3,21,base);pair(8,25,1,6,glint);pair(9,32,2,6,shade);}
  if(hair===5||hair===9){box(8,13,5,1,'ffcb66');box(9,11,1,5,'ffe28a');}
  if(hair===9){
    for(let i=0;i<5;i++){
      const x=28+i%2;
      box(x,24+i*3,6,5,ink);box(x+1,24+i*3,4,4,shade);
      box(x+1,24+i*3,3,2,base);box(x+1,24+i*3,1,1,glint);
    }
    box(28,39,6,2,red);box(29,41,4,3,base);
  }
  const paths=new Map();
  grid.forEach((row,y)=>{
    for(let x=0;x<40;){
      const start=x,c=row[x++];
      while(x<40&&row[x]===c)x++;
      if(c)paths.set(c,(paths.get(c)||'')+`M${start} ${y}h${x-start}v1H${start}z`);
    }
  });
  const view={full:'0 0 40 44',hair:'0 0 40 40',outfit:'4 27 32 17',mouth:'13 23 14 7'}[crop];
  return `<svg class="fs-avatar" aria-hidden="true" shape-rendering="crispEdges" viewBox="${view}">${[...paths].map(([c,d])=>`<path fill="#${c}" d="${d}"/>`).join('')}</svg>`;
}
