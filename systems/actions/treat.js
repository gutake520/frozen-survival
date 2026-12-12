export const treat = {
  id:'treat', name:'治疗', icon:'medical', description:'查看药品，使用不耗时',
  options:[{id:'wound',name:'处理伤口'},{id:'cold',name:'处理冻伤'}]
};

import { MEDS,DISEASE } from '../../data/medicine.js';
import { setIllness } from '../health.js';

export function useMedicine(s,box,id){
  if(!Object.hasOwn(MEDS,id)||!['warehouse','backpack'].includes(box)||
     (s.activeAction?.id==='explore' && box!=='backpack')||!s.inventory[box][id])
    throw new Error('当前没有可用的药品。');
  const m=MEDS[id], h=s.health, stats=s.player.stats;
  let result;
  if(m.stat){
    const gain=Math.min(100-stats[m.stat],m.amount);
    if(!gain)throw new Error('当前状态已满。');
    stats[m.stat]+=gain;
    result=(m.stat==='health'?'生命':'精力')+' +'+gain;
  }else if(m.cure){
    if(m.cure==='diarrhea'? !h.diarrhea : h.illness!==m.cure)throw new Error('当前没有'+DISEASE[m.cure]+'。');
    if(m.cure==='diarrhea')h.diarrhea=false;
    else setIllness(h,null);
    result=DISEASE[m.cure]+'已解除';
  }else{
    if(h.painkiller)throw new Error('止痛药仍在生效。');
    h.painkiller=true;
    result='本时段每次战斗受伤少扣 1 点生命';
  }
  if(!--s.inventory[box][id])delete s.inventory[box][id];
  return '使用'+m.name+'，'+result+'。';
}
