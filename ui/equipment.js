import { ITEMS } from '../data/items.js';
import { playerAttack } from '../systems/equipment.js';
import { button } from './components.js';

export function handLabel(s){
  return (ITEMS[s.player.hand]?.name??'空手')+' · 攻击 '+playerAttack(s);
}
export function handRow(s,box){
  return `<div class="fs-option fs-hand"><span><small>手持装备</small><strong>${handLabel(s)}</strong></span>${s.player.hand?button('卸下','unequip','',`data-from="${box}"`):''}</div>`;
}
export function equipButton(s,id,box){
  if(!ITEMS[id].attack)return '';
  return button(s.player.hand===id?'已装备':s.player.hand?'换装':'装备','equip',id,
    `data-from="${box}" ${s.player.hand===id?'disabled':''}`);
}
