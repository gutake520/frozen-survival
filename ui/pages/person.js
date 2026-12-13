import { handRow } from '../equipment.js';
import { PROFESSIONS } from '../../data/survivors.js';
import { card, escapeHTML, stats, tabs } from '../components.js';
import { icon } from '../icons.js';
export function renderPerson(s,selected){
  const header=tabs([['self','自己'],['survivors','幸存者']],selected,'person-tab');
  if(selected==='self')return header+card(escapeHTML(s.player.name),`<div class="fs-profile">${icon('person')}<div><strong>末日幸存者</strong><small>第 ${s.time.day} 天</small></div></div>${stats(s.player)}${handRow(s,s.activeAction?.id==='explore'?'backpack':'warehouse')}<p class="fs-muted">角色创建与特长系统后续开放。</p>`);
  return header+card(`幸存者 · ${s.survivors.length} 人`,s.survivors.length?s.survivors.map(p=>`<div class="fs-option"><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(p.profession)}</small></div>`).join(''):'<p class="fs-empty">尚未收留幸存者。</p><p class="fs-muted">救援、招募、消耗与加持效果暂未开放。</p>')+card('职业方向（待开发）',`<div class="fs-option-list">${PROFESSIONS.map(p=>`<div class="fs-option"><strong>${p.name}</strong><small>${p.perk}</small></div>`).join('')}</div>`);
}
