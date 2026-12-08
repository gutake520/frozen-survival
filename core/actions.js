import { addLog, createState, validateState } from './state.js';
import { advancePhase } from './time.js';
import { getAction } from '../systems/actions/index.js';
import { transferItem } from '../systems/inventory.js';

import { ROOMS } from '../data/rooms.js';
import { CAPACITY } from '../data/balance.js';
import { inventoryUsed } from '../systems/inventory.js';

// 唯一写状态入口：检查 -> 保存 -> 发布；保存失败不会提交内存变更。
export function createActions({ initial, persist, onChange }) {
  let state=validateState(initial);
  function replace(next) {
    const draft=structuredClone(next);
    draft.updatedAt=Date.now();
    validateState(draft);
    persist(draft);
    state=draft;
    onChange?.(state);
    return state;
  }
  function update(fn){const draft=structuredClone(state);fn(draft);return replace(draft);}
  return {
    getState:()=>state,
    openRooms(){return update(s=>{
      if(s.opening?.stage!=='story')throw new Error('序章已经读过。');
      s.opening.stage='rooms';
    });},
    searchRoom(id){return update(s=>{
      if(!s.opening || s.opening.stage==='story' || s.activeAction || !Object.hasOwn(ROOMS,id))throw new Error('当前不能搜寻房间。');
      if(s.opening.searched.includes(id))throw new Error('这个房间已经搜过。');
      const room=ROOMS[id], bag=s.inventory.backpack;
      if(inventoryUsed(bag)+room.loot.length>CAPACITY.backpack)throw new Error('背包空间不足，请先整理背包。');
      for(const item of room.loot)bag[item]=(bag[item]||0)+1;
      s.opening.searched.push(id);
      addLog(s,'搜寻了'+room.name+'。');
    });},
    start(id){return update(s=>{
      if(s.activeAction)throw new Error('请先结束当前行动。');
      if(!getAction(id))throw new Error('未知行动。');
      if(s.opening && s.opening.stage!=='done'){
        if(s.opening.stage!=='rooms'||id!=='explore')throw new Error('请先完成开场。');
        s.opening.stage='done';
      }
      s.activeAction={id,steps:[]};
    });},
    step(id){return update(s=>{
      const active=s.activeAction, action=getAction(active?.id);
      const option=action?.options.find(o=>o.id===id);
      if(!option || active.steps.includes(id))throw new Error('该操作不可用或已经记录。');
      active.steps.push(id); // 原型只记录选择，不计算物资、治疗、搜刮等收益。
    });},
    finish(){return update(s=>{
      const active=s.activeAction;
      if(!active)throw new Error('当前没有行动。');
      const action=getAction(active.id);
      const details=active.steps.map(id=>action.options.find(o=>o.id===id).name).join('、');
      addLog(s,`完成${action.name}${details?'：'+details:''}（演示）。`);
      s.activeAction=null;
      advancePhase(s.time);
    });},
    cancel(){return update(s=>{if(!s.activeAction || s.activeAction.steps.length)throw new Error('已有行动记录，请正常结束。');s.activeAction=null;});},
    transfer(from,id,n){return update(s=>transferItem(s,from,id,n));},
    save(){return replace(state);},
    importSave(next){return replace(validateState(next));},
    restart(){return replace(createState());}
  };
}
