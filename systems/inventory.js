import { ITEMS, PACKS } from '../data/items.js';
import { CAPACITY } from '../data/balance.js';
export function inventoryUsed(container) { return Object.values(container).reduce((sum,n)=>sum+n,0); }
export function capacity(state,box){
  return box==='backpack'?(PACKS[state.player.pack]?.capacity??0)+(state.player.patched?2:0):CAPACITY.warehouse;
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

export function removeItem(s,box,id,n){
  if(!['warehouse','backpack'].includes(box)||!Object.hasOwn(ITEMS,id)||!Number.isSafeInteger(n)||n<1)
    throw new Error('请选择有效物资和数量。');
  if(box==='warehouse'&&s.activeAction?.id==='explore')throw new Error('外出期间无法访问仓库。');
  if(id==='radio')throw new Error('唯一的收音机需要保留。');
  const inv=s.inventory[box];
  if((inv[id]||0)<n)throw new Error('物资数量不足。');
  inv[id]-=n;
  if(!inv[id])delete inv[id];
}

export function dismantleCoat(s,box){
  removeItem(s,box,'coat',1);
  const inv=s.inventory[box];
  if(inventoryUsed(inv)+2>capacity(s,box))throw new Error('拆解需要多一格空间。');
  for(const id of ['cloth','cotton'])inv[id]=(inv[id]||0)+1;
}

export function patchPack(s){
  if(s.activeAction?.id==='explore')throw new Error('请回避难所打补丁。');
  if(s.player.pack!=='oldPack'||s.player.patched)throw new Error('当前背包不能再打补丁。');
  const stored=Math.min(2,s.inventory.warehouse.cloth||0);
  if(stored+(s.inventory.backpack.cloth||0)<2)throw new Error('需要两份布。');
  if(stored)removeItem(s,'warehouse','cloth',stored);
  if(stored<2)removeItem(s,'backpack','cloth',2-stored);
  s.player.patched=true;
}
