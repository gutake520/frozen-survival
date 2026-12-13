const key='frozen-survival:launcher-position';
const clamp=n=>Math.max(0,Math.min(1,n));
const cabin=`<svg aria-hidden="true" viewBox="0 0 48 48">
  <defs><linearGradient id="fs-night" x2="0" y2="1">
    <stop stop-color="#233952"/><stop offset="1" stop-color="#75abc1"/>
  </linearGradient></defs>
  <circle cx="24" cy="24" r="24" fill="url(#fs-night)"/>
  <path fill="#ecfaff" d="M12 8a5 5 0 1 0 6 6 6 6 0 0 1-6-6"/>
  <g fill="#fff"><circle cx="23" cy="7" r="1"/><circle cx="36" cy="11" r="1"/>
    <circle cx="7" cy="21" r=".9"/><circle cx="41" cy="23" r="1"/></g>
  <path fill="#25617a" d="M0 34l8-13 7 12 22 1 4-8 7 10v12H0z"/>
  <path fill="#b2d9e9" d="M0 34Q14 31 27 36T48 32V48H0z"/>
  <path fill="#183449" d="M11 37V24l13-11 6 5v-5h5v10l2 1v13z"/>
  <path d="M8 26l16-14 16 14M30 13h5" fill="none" stroke="#f5fcff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path fill="#ffce76" d="M16 26h7v7h-7zm11 0h5v11h-5z"/>
  <path stroke="#77472a" stroke-width="1" d="M19.5 26v7M16 29.5h7"/>
  <path fill="#f2fbff" d="M0 38Q10 34 23 37T48 34V48H0z"/>
</svg>`;

export function mountLauncher(title,open){
  const el=document.createElement('button');
  el.id='fs-fab';
  el.type='button';
  el.title=title+' · 拖动换位置';
  el.setAttribute('aria-label','打开'+title+'，可拖动或用方向键移动');
  el.innerHTML=cabin;
  document.body.append(el);
  let pos={x:1,y:0.5}, drag=null, moved=false;
  try{
    const p=JSON.parse(localStorage.getItem(key));
    if(Number.isFinite(p?.x)&&Number.isFinite(p?.y))pos={x:clamp(p.x),y:clamp(p.y)};
  }catch{}
  function bounds(){
    const v=window.visualViewport;
    const css=getComputedStyle(el);
    const inset=edge=>parseFloat(css.getPropertyValue('--fs-'+edge))||0;
    const left=inset('left')+6,top=inset('top')+6;
    return {x:(v?.offsetLeft||0)+left,y:(v?.offsetTop||0)+top,
      w:Math.max(1,(v?.width||innerWidth)-left-inset('right')-6-parseFloat(css.width)),
      h:Math.max(1,(v?.height||innerHeight)-top-inset('bottom')-6-parseFloat(css.height))};
  }
  function place(b=bounds()){
    el.style.left=b.x+pos.x*b.w+'px';
    el.style.top=b.y+pos.y*b.h+'px';
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(pos));}catch{}
  }
  function resize(){place();}
  window.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('scroll',resize);
  place();
  el.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    moved=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,b:bounds()};
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!moved && Math.hypot(dx,dy)<7)return;
    moved=true;
    el.classList.add('fs-moving');
    pos={x:clamp(drag.start.x+dx/drag.b.w),y:clamp(drag.start.y+dy/drag.b.h)};
    place(drag.b);
  });
  function end(e){
    if(e.pointerId!==drag?.id)return;
    if(e.type!=='pointerup')pos=drag.start;
    else if(moved){
      if(Math.min(pos.x,1-pos.x)*drag.b.w<18)pos.x=Math.round(pos.x);
      save();
    }
    drag=null;
    el.classList.remove('fs-moving');
    place();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,end);
  el.addEventListener('keydown',e=>{
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!step||drag)return;
    e.preventDefault();
    e.stopPropagation();
    const b=bounds();
    pos={x:clamp(pos.x+step[0]*16/b.w),y:clamp(pos.y+step[1]*16/b.h)};
    place(b);save();
  });
  el.addEventListener('click',e=>{
    if(moved && e.detail){e.stopPropagation();return;}
    open();
  });
  return el;
}
