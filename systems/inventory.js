import { ITEMS, PACKS } from '../data/items.js';
import { CAPACITY } from '../data/balance.js';
export function inventoryUsed(container) { return Object.values(container).reduce((sum,n)=>sum+n,0); }
export function capacity(state,box){
  return box==='backpack'?(PACKS[state.player.pack]?.capacity??0):CAPACITY.warehouse;
}
export function transferItem(state, from, item, quantity) {
  if (state.activeAction?.id === 'explore') throw new Error('外出期间无法访问避难所仓库。');
  if (!Object.hasOwn(CAPACITY,from) || !Object.hasOwn(ITEMS,item) || !Number.isSafeInteger(quantity) || quantity < 1) throw new Error('无效的物资转移。');
  if(!state.player.pack)throw new Error('尚未找到随身背包。');
  const to = from === 'warehouse' ? 'backpack' : 'warehouse';
  const source = state.inventory[from], target = state.inventory[to];
  if ((source[item] || 0) < quantity) throw new Error('物资数量不足。');
  if (inventoryUsed(target)+quantity > capacity(state,to)) throw new Error('目标容器空间不足。');
  source[item] -= quantity;
  if (!source[item]) delete source[item];
  target[item] = (target[item] || 0)+quantity;
}
