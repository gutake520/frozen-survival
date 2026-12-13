import { ITEMS } from '../data/items.js';
import { COMBAT } from '../data/combat.js';
import { capacity,inventoryUsed } from './inventory.js';

export const wearable=id=>typeof id==='string' && Object.hasOwn(ITEMS,id) && !!ITEMS[id].attack;
export const playerAttack=s=>COMBAT.attack+(ITEMS[s.player.hand]?.attack??0);

export function changeHand(s,box,id){
  if(!['warehouse','backpack'].includes(box)||(s.activeAction?.id==='explore' && box!=='backpack'))
    throw new Error('外出只能使用随身物资。');
  const inv=s.inventory[box],old=s.player.hand;
  if(id===old)throw new Error('装备没有变化。');
  if(id!==null){
    if(!wearable(id)||!inv[id])throw new Error('没有可装备的物品。');
    if(!--inv[id])delete inv[id];
  }
  if(old){
    if(inventoryUsed(inv)>=capacity(s,box))throw new Error('没有空间收起当前装备。');
    inv[old]=(inv[old]||0)+1;
  }
  s.player.hand=id;
}
