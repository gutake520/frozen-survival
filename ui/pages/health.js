import { MEDS,DISEASE } from '../../data/medicine.js';
import { restBonus } from '../../systems/health.js';
import { button,card } from '../components.js';

export function status(s){
  const h=s.health;
  const tag=(label,info)=>`<details class="fs-symptom"><summary>${label}</summary><p>${info}</p></details>`;
  const penalty='精力消耗增加 50%，休息恢复减半。';
  return (h.illness==='cold'?tag('感冒 · 恢复 '+h.stable+'/8',penalty+'连续 8 个时段体温不低于 36℃ 可痊愈，拖满两天可能发烧。可用感冒药。'):'')+
    (h.illness==='fever'?tag(`发烧 · 休养 ${h.stable}/12 · ${h.ate?'已进食':'未进食'} / ${h.drank?'已饮水':'未饮水'}`,
      penalty+'每时段生命 −5。连续 12 个时段环境保持 10～25℃，每天进食和饮水，或使用退烧药。温度越界或当天缺少吃喝会清零。'):'')+
    (h.diarrhea?tag('腹泻','水分消耗翻倍，可用止泻药。'):'')+
    (h.painkiller?tag('止痛中','本时段每次战斗受伤少扣 1 点生命，最低扣 1 点。'):'');
}
export function restText(s){
  const bonus=restBonus(s);
  return '本次休息恢复 '+bonus.energy+' 精力，'+(bonus.health?'生命 +'+bonus.health+'。':'无法回血。')+
    '室温高于 0℃ 且休息前饱腹、水分均达到 30 才能回血。';
}
export function effect(id){
  const m=MEDS[id];
  if(m.stat)return (m.stat==='health'?'生命':'精力')+' +'+m.amount;
  if(m.cure)return '解除'+DISEASE[m.cure];
  return '本时段战斗受伤 −1，最低 1';
}
export function renderMedicine(s){
  const outside=s.activeAction?.id==='explore';
  const rows=[];
  for(const group of ['外伤','疾病','恢复']){
    const items=[];
    for(const box of outside?['backpack']:['warehouse','backpack']){
      for(const [id,n] of Object.entries(s.inventory[box])){
        if(MEDS[id]?.group!==group)continue;
        items.push(`<div class="fs-option"><span><strong>${MEDS[id].name} ×${n}</strong><small>${box==='warehouse'?'仓库':'随身'} · ${effect(id)}</small></span>${button('使用','medicate',id,`data-from="${box}"`)}</div>`);
      }
    }
    if(items.length)rows.push(card(group+'类',items.join('')));
  }
  const p=s.player.stats;
  return button('返回主页','back-home')+card('治疗',`<p>生命 ${p.health}/100　精力 ${p.energy}/100</p>${status(s)}<small>用药不消耗行动点。</small>`)+
    (rows.join('')||'<p class="fs-muted">暂无药品。可以去春生诊所搜寻。</p>');
}
