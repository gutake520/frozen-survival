import { playerAttack } from '../equipment.js';
import { energyCost } from '../health.js';
import { COMBAT, ENCOUNTERS, ENEMIES } from '../../data/combat.js';
import { revealLoot } from './explore.js';

export function search(s,id,random){
  const weather=s.world.forecast[0].type;
  const {stats}=s.player;
  stats.energy=Math.max(0,stats.energy-energyCost(s,weather==='大雪'?4:3));
  const counts=s.world.search.counts;
  counts[id]=(counts[id]||0)+1;
  s.activeAction.steps.push(id);
  const rate=s.time.phase===3?ENCOUNTERS.midnight:ENCOUNTERS.weather[weather];
  const limit=s.time.day<=ENCOUNTERS.easyDays?ENCOUNTERS.earlyLimit:ENCOUNTERS.limit;
  const encounters=s.activeAction.encounters??0;
  if(s.time.day>ENCOUNTERS.lastDay || encounters>=limit || random()>=rate)return revealLoot(s);
  if(!stats.energy)return;
  s.activeAction.encounters=encounters+1;
  const kind=random()<ENCOUNTERS.walkerChance?'walker':'stalker';
  s.activeAction.battle={kind,hp:ENEMIES[kind].health,round:1,message:'脚步声突然停了。它发现了你。'};
}

export function frozen(s){
  const b=s.activeAction.battle;
  return b.round===1 && ENEMIES[b.kind].freezes && s.world.forecast[0].type==='大雪';
}

// 最后一点精力仍能防御，避免所有按钮同时锁死。
export function moveCost(s,move){
  const cost=energyCost(s,COMBAT.costs[move]);
  return move==='guard'?Math.min(s.player.stats.energy,cost):cost;
}

export function takeTurn(s,move,random){
  const b=s.activeAction?.battle;
  if(!b || !Object.hasOwn(COMBAT.costs,move))throw new Error('当前无法进行这项战斗操作。');
  const enemy=ENEMIES[b.kind], stats=s.player.stats;
  const cost=moveCost(s,move);
  if(stats.energy<cost)throw new Error('精力不足。');
  stats.energy-=cost;
  if(move==='flee' && random()<COMBAT.escape){
    delete s.activeAction.battle;
    return '甩开了'+enemy.name+'，放弃本次搜寻。';
  }
  let text=move==='guard'?'你护住了自己。':'没能逃脱。';
  if(move==='attack'){
    const dealt=Math.min(b.hp,Math.max(1,playerAttack(s)-enemy.defense));
    b.hp-=dealt;
    if(!b.hp){
      delete s.activeAction.battle;
      revealLoot(s);
      return '击败了'+enemy.name+'，搜寻完成。';
    }
    text=enemy.name+'生命 −'+dealt+'。';
  }
  if(frozen(s))text+='游尸冻僵，无法行动。';
  else{
    const hit=Math.max(1,Math.round((enemy.attack-COMBAT.defense)*(move==='guard'?1-COMBAT.reduction:1))-(s.health.painkiller?1:0));
    stats.health=Math.max(0,stats.health-hit);
    text+='你的生命 −'+hit+'。';
  }
  if(!stats.health){
    s.activeAction=null;
    return '你倒在了'+enemy.name+'面前。';
  }
  if(!stats.energy){
    delete s.activeAction.battle;
    return text+'搜寻中断。';
  }
  b.round++;
  b.message=text;
  return null;
}
