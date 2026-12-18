import { dogTrail } from './dog.js';
import { street } from '../street.js';
import { DISTRICTS,LOCATIONS } from '../../data/locations.js';
import { ITEMS } from '../../data/items.js';
import { card,button } from '../components.js';
export function renderMap(s,district,building){
  const outside=s.activeAction?.id==='explore';
  const count=outside?s.activeAction.steps.length:0;
  const loc=LOCATIONS.find(l=>l.id===building && l.district===district);
  let body;
  if(loc){
    const pile=s.world.search.ground[loc.id]||[];
    const times=s.world.search.counts[loc.id]||0;
    body=button('返回'+DISTRICTS[district],'district',district)+card(loc.name,`<p>${loc.description}</p><p>今日已搜 ${times} 次</p>`+
      (outside?button('搜寻','step',loc.id,count===6?'disabled':''):'')+
      (outside && times?'<p>现场物资</p>'+(pile.map(item=>button('拾取·'+ITEMS[item].name,'pickup',item)).join('')||'没有可带走的物资。'):''));
  }else if([0,1].includes(district)){
    body=button('返回城区','districts')+card(DISTRICTS[district],LOCATIONS.filter(l=>l.district===district).map(l=>button(l.name,'building',l.id)).join(''));
  }else{
    body=card('城区地图',DISTRICTS.map((name,i)=>button(name,'district',i,i>1?'class="fs-distant"':'')).join(''));
  }
  const controls=outside?card('本时段已搜 '+count+'/6',(count===6?'<p>这个时段已搜完。继续搜寻，还是返回避难所？</p>'+button('下一时段继续搜寻','continue'):'')+button('返回避难所并结束','finish')):!s.activeAction?button('开始外出探索','start','explore'):'';
  return '<div class="fs-district-map">'+street(s.time.phase,s.world.forecast[0].type)+dogTrail(s)+body+controls+'</div>';
}
