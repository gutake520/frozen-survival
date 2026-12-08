import { LOCATIONS } from '../../data/locations.js';
import { card,button } from '../components.js';
import { icon } from '../icons.js';
import { renderAction } from './action.js';
export function renderMap(s){
  if(s.activeAction?.id==='explore')return renderAction(s);
  return card('周边地图',`<div class="fs-map-home">${icon('house')}<span>当前据点 · 临时避难所</span></div><p class="fs-muted">查看地图不消耗行动次数。正式出发后才进入外出行动。</p><div class="fs-option-list">${LOCATIONS.map(l=>`<div class="fs-option">${icon(l.icon)}<span><strong>${l.name}</strong><small>${l.description}</small></span></div>`).join('')}</div>${s.activeAction?'<p class="fs-demo-note">请先结束当前行动再外出。</p>':`<div class="fs-button-row">${button('开始外出探索','start','explore','class="fs-primary"')}</div>`}`);
}
