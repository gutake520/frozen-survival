import { nameEditor } from '../name.js';
import { handRow } from '../equipment.js';
import { PROFESSIONS } from '../../data/survivors.js';
import { card, escapeHTML, stats, tabs } from '../components.js';
import { portrait } from '../portrait.js';
export function renderPerson(s,selected){
  const header=tabs([['self','自己'],['survivors','幸存者']],selected,'person-tab');
  if(selected==='self')return header+card('我的档案',`<div class="fs-profile"><div class="fs-portrait">${portrait(s.player.look)}</div><div class="fs-profile-info">${nameEditor(s)}<small>第 ${s.time.day} 天</small><button data-cmd="edit-look">更换形象</button></div></div>${stats(s.player)}${handRow(s,s.activeAction?.id==='explore'?'backpack':'warehouse')}`);
  return header+card(`幸存者 · ${s.survivors.length} 人`,s.survivors.length?s.survivors.map(p=>`<div class="fs-option"><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(p.profession)}</small></div>`).join(''):'<p class="fs-empty">尚未收留幸存者。</p><p class="fs-muted">救援、招募、消耗与加持效果暂未开放。</p>')+card('职业方向（待开发）',`<div class="fs-option-list">${PROFESSIONS.map(p=>`<div class="fs-option"><strong>${p.name}</strong><small>${p.perk}</small></div>`).join('')}</div>`);
}
