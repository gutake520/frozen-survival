import { restText } from './health.js';
import { getAction } from '../../systems/actions/index.js';
import { card, button } from '../components.js';
import { icon } from '../icons.js';
import { PROJECTS,restDamage } from '../../systems/heating.js';
import { ITEMS } from '../../data/items.js';
export function renderAction(state){
  const active=state.activeAction;
  if(!active)return '';
  if(active.id==='explore')return card('外出探索 · '+active.steps.length+'/6',button('查看地图','open-map'));
  const action=getAction(active.id);
  return card(`${icon(action.icon)} ${action.name}进行中`,
    `<p class="fs-muted">同一行动内可选择多个子操作，结束时才推进一个时段。</p>
    ${active.id==='rest'?'<p>'+restText(state)+'</p>':''}
    ${active.id==='rest'&&restDamage(state)?'<p>室温过低，本次休息将损失 5 生命。</p>':''}
    <div class="fs-option-list">${action.options.map(option=>`<div class="fs-option"><span><strong>${option.name}</strong>${PROJECTS[option.id]?'<small>'+Object.entries(PROJECTS[option.id].cost).map(([id,n])=>ITEMS[id].name+' ×'+n).join('、')+'</small>':''}${option.description?`<small>${option.description}</small>`:''}</span>${button(active.steps.includes(option.id)?'已记录':PROJECTS[option.id]?(state.heat.built.includes(option.id)?'已完成':'施工'):'记录','step',option.id,active.steps.includes(option.id)||state.heat.built.includes(option.id)?'disabled':'')}</div>`).join('')}</div>
    <div class="fs-button-row">${button(action.id==='explore'?'返回避难所并结束':'结束当前行动','finish','','class="fs-primary"')}${active.steps.length===0?button('取消行动','cancel'):''}</div>`, 'fs-active-card');
}
