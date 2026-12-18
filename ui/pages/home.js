import { dogCard } from './dog.js';
import { warmth,restDamage } from '../../systems/heating.js';
import { renderShelter } from '../shelter.js';
import { status } from './health.js';
import { FUEL_HOURS } from '../../systems/heating.js';
import { button, card, stats, logList, tile } from '../components.js';
import { icon } from '../icons.js';
import { ACTIONS } from '../../systems/actions/index.js';
import { renderAction } from './action.js';
import { ITEMS } from '../../data/items.js';
function resourceTotals(...containers){
  const totals={food:0,water:0,fuel:0,material:0};
  for(const container of containers){
    for(const [id,quantity] of Object.entries(container)){
      const group=ITEMS[id].category??id;
      if(Object.hasOwn(totals,group))totals[group]+=quantity;
    }
  }
  return totals;
}
function stove(s){
  const {warehouse,backpack}=s.inventory;
  if(!s.heat.built.includes('heater'))return card('尚未搭炉','在「建造」中用 1 建材和 1 木材搭炉，再用 1 建材安装排烟设施。');
  const warning=s.heat.built.includes('flue')?'已装排烟设施。烟迹可能暴露住处。':'尚未安装排烟设施，燃烧时留在屋内有中毒风险。';
  const options=Object.entries(FUEL_HOURS).map(([id,hours])=>{
    const n=(warehouse[id]||0)+(backpack[id]||0);
    if(!n&&id==='fuel')return '';
    return button(ITEMS[id].name+' ×'+n+' · 添燃料 +'+hours+'h','use-heat',id,
      n?'data-from="'+(warehouse[id]?'warehouse':'backpack')+'"':'disabled');
  }).join('');
  return card('炉子 · 剩余 '+s.shelter.fuelHours+'h','<p>'+warning+'</p><div class="fs-option-list">'+options+'</div><small>每次添加 1 份，优先使用仓库物资。每时段消耗 6h，结束时升温。</small>');
}
export function renderHome(s){
  const sh=s.shelter;
  const outside=s.activeAction?.id==='explore';
  const {warehouse,backpack}=s.inventory;
  const supplies=outside?backpack:resourceTotals(warehouse,backpack);
  const itemIds=Object.keys(supplies);
  return `${outside?'':renderShelter(s)}<p class="fs-atmosphere">${s.world.forecast[0].type==='阴天'?'云压得很低，积雪里没有一道脚印。':s.world.forecast[0].type==='晴天'?'雪地反着刺眼的白光。':'风雪掩盖了街道上的脚印。'}</p>
  ${s.opening?.stage==='done' && !s.activeAction && s.opening.searched.length<5?'<button data-cmd="rooms">继续搜寻家里</button>':''}
  ${dogCard(s,outside)}
  ${card('生存状态',stats(s.player)+status(s)+(s.heat.coat?'<button data-cmd="remove-coat">脱下一件 · 已穿 '+(s.heat.secondCoat?2:1)+' 件 · 抗寒 '+warmth(s.heat)+'</button>':'')+(s.heat.warmer?'<p>暖宝宝生效中 · 1 时段</p>':''))}
  ${!outside && restDamage(s)?'<p class="fs-demo-note">室温过低，休息将损失 5 生命。</p>':''}
  ${!outside&&s.heat.quilt?'<p>厚被子已铺好，休息时抗寒 +3。</p>':''}
  ${outside?'':stove(s)}
  ${s.world.radioFound && !outside?'<button data-cmd="radio">打开收音机 · 收听预报</button>':''}
  ${s.activeAction?renderAction(s):''}
  ${card('避难所',`<div class="fs-shelter"><div class="fs-house-mark">${icon('house')}</div><div class="fs-shelter-details"><div class="fs-shelter-stats"><div><small>室内温度</small><b>${sh.indoorTemperature}°C</b></div><div><small>防御</small><b>${sh.defense}</b></div><div><small>燃料剩余</small><b class="fs-alert">${sh.fuelHours}h</b></div></div><div class="fs-condition"><span>完好度</span><div class="fs-meter"><i style="width:${sh.condition}%"></i></div><b>${sh.condition}%</b></div></div></div>`)}
  ${card(outside?'随身物资':'资源储备',itemIds.length?`<div class="fs-resources">${itemIds.map(id=>`<div>${icon(ITEMS[id].icon)}<span>${ITEMS[id].name}</span><b>${supplies[id]||0}</b></div>`).join('')}</div>`:'<p class="fs-muted">随身背包是空的。</p>')}
  ${s.activeAction?'':`<section class="fs-actions"><div class="fs-section-title"><h2>当前行动</h2><small>选择一个大类</small></div><div class="fs-action-grid">${ACTIONS.map(tile).join('')}</div></section>`}
  ${card('生存日志',logList(s.logs.slice(0,5)))}
  <p class="fs-footnote">开发原型 · 所有生存数值均为演示占位</p>`;
}
