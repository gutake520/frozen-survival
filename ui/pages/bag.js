import { handRow,equipButton } from '../equipment.js';
import { MEDS } from '../../data/medicine.js';
import { effect } from './health.js';

import { FUEL_HOURS } from '../../systems/heating.js';
import { SUPPLIES } from '../../systems/survival.js';
import { ITEMS, PACKS } from '../../data/items.js';
import { inventoryUsed, capacity } from '../../systems/inventory.js';
import { card, button, tabs } from '../components.js';
import { icon } from '../icons.js';
export function renderBag(s,selected){
  const outside=s.activeAction?.id==='explore', box=outside?'backpack':selected, inv=s.inventory[box], used=inventoryUsed(inv);
  if(!s.player.pack && box==='backpack')return handRow(s,'warehouse')+(outside?'':tabs([['warehouse','避难所仓库'],['backpack','随身背包']],box,'bag-tab'))+card('随身背包未解锁','回家搜寻次卧可以找到旧背包。');
  return `${tabs([['warehouse','避难所仓库'],['backpack','随身背包']],box,'bag-tab')}${handRow(s,box)}${outside?'<p class="fs-demo-note">外出期间仅可查看随身背包，返回避难所后方可存取物资。</p>':''}
  ${card(box==='warehouse'?'避难所仓库':PACKS[s.player.pack].name,`<div class="fs-capacity"><span>容量（演示）</span><b>${used} / ${capacity(s,box)}</b></div><div class="fs-meter"><i style="width:${used/capacity(s,box)*100}%"></i></div>
   <div class="fs-option-list">${Object.entries(inv).map(([id,n])=>`<div class="fs-option fs-inventory-row" data-item-row>${icon(['coat','radio'].includes(id)?id:ITEMS[id].icon)}<span><strong>${ITEMS[id].name}</strong><small>数量：${n}${MEDS[id]?' · '+effect(id):''}${ITEMS[id].attack?' · 攻击 +'+ITEMS[id].attack:''}</small></span>${equipButton(s,id,box)}${MEDS[id]?button('使用','medicate',id,`data-from="${box}"`):''}${(id==='coat'||id==='warmer'||(!outside && Object.hasOwn(FUEL_HOURS,id)))?button(id==='coat'?'穿上':id==='warmer'?'贴上':'添燃料','use-heat',id,`data-from="${box}"`):''}${SUPPLIES[id]?button(SUPPLIES[id].label,'consume',id,`data-from="${box}"`):''}${outside||!s.player.pack?'':`<input aria-label="${ITEMS[id].name}转移数量" type="number" min="1" max="${n}" value="1" inputmode="numeric">${button(box==='warehouse'?'取出':'存入','transfer',id,`data-from="${box}"`)}`}</div>`).join('')||'<p class="fs-empty">当前没有物资。</p>'}</div><p class="fs-muted">在避难所内整理背包不占用行动次数。</p>`)} `;
}
