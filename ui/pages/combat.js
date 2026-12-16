import { street } from '../street.js';
import { handLabel } from '../equipment.js';
import { ENEMIES,COMBAT } from '../../data/combat.js';
import { LOCATIONS } from '../../data/locations.js';
import { frozen,moveCost } from '../../systems/actions/combat.js';
import { button,card,escapeHTML } from '../components.js';

function meter(label,n,total=100){
  return `<div class="fs-stat"><span>${label}</span><div class="fs-meter"><i style="width:${100*n/total}%"></i></div><b>${n}/${total}</b></div>`;
}
export function renderCombat(s){
  const {battle:b,steps}=s.activeAction;
  const enemy=ENEMIES[b.kind], {health,energy}=s.player.stats;
  const location=LOCATIONS.find(l=>l.id===steps.at(-1));
  const moves=[['attack','攻击'],['guard','防御'],['flee','逃跑']].map(([id,label])=>{
    const cost=moveCost(s,id);
    return button(label+' −'+cost,'fight',id,energy<cost?'disabled':'');
  }).join('');
  return `<div class="fs-battle">
    ${street(s.time.phase,s.world.forecast[0].type,b.kind)}<small>${location.name} · 搜寻 ${steps.length}/6</small>
    ${card(enemy.name+' · 第 '+b.round+' 回合',`
      ${meter('生命',b.hp,enemy.health)}
      <small>攻击 ${enemy.attack}　防御 ${enemy.defense}　${frozen(s)?'冻僵 · 本轮无法行动':''}</small>
      <p aria-live="polite">${escapeHTML(b.message)}</p>`,'fs-enemy')}
    ${card('你'+(s.health.painkiller?' · 止痛中':'')+(s.health.illness?' · 精力消耗增加':''),`<small>${handLabel(s)}</small><div class="fs-stats">${meter('生命',health)}${meter('精力',energy)}</div>
      <div class="fs-moves">${moves}</div>
      <small>${energy<=3?'精力耗尽将自动返家。':'按钮数字为精力消耗。'}防御减伤 70%，逃跑成功会放弃本次搜寻。</small>`)}
  </div>`;
}
