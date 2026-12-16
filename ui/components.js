import { STAT_LABELS, PHASES } from '../data/balance.js';
import { icon } from './icons.js';
export const escapeHTML = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const card = (heading,content,extra='') => `<section class="fs-card ${extra}"><h2>${heading}</h2>${content}</section>`;
const marks={'switch-slot':'save',district:'store',building:'house',pickup:'bag',step:'search',radio:'radio'};
export const button=(label,cmd,id='',extra='')=>`<button type="button" data-cmd="${cmd}" data-id="${escapeHTML(id)}" ${extra}>${Object.hasOwn(marks,cmd)&&!(cmd==='step'&&label!=='搜寻')?icon(cmd==='district'&&id>1?'lock':marks[cmd]):''}${escapeHTML(label)}</button>`;
export function stats(player){
  return `<div class="fs-stats">${Object.entries(STAT_LABELS).map(([key,label])=>{
    const n=player.stats[key], isTemp=key==='temperature';
    const percent=isTemp?Math.max(0,Math.min(100,(n-30)/7*100)):n;
    return `<div class="fs-stat fs-vital" data-stat="${key}"><span>${icon(key)}${label}</span><div class="fs-meter ${isTemp?'fs-warm':''}" role="progressbar" aria-label="${label}" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${isTemp?50:100}"><i style="width:${percent}%"></i></div><b>${isTemp?n.toFixed(1)+'°C':n+'/100'}</b></div>`;
  }).join('')}</div>`;
}
export function logList(logs){return `<div class="fs-journal">${logs.map(log=>`<article><small>第 ${String(log.day).padStart(2,'0')} 天 · ${PHASES[log.phase]}</small><p>${escapeHTML(log.text)}</p></article>`).join('')||'<p class="fs-muted">尚无记录。</p>'}</div>`;}
export function tile(action){return `<button class="fs-action-tile" data-cmd="start" data-id="${action.id}">${icon(action.icon)}<span><strong>${action.name}</strong><small>${action.description}</small></span>${icon('chevron')}</button>`;}
export function tabs(items,current,cmd){return `<div class="fs-tabs">${items.map(([id,label])=>button(label,cmd,id,`aria-pressed="${id===current}"`)).join('')}</div>`;}
