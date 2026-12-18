import { removeItem } from './inventory.js';
import { outsideTemp } from './weather.js';
export const PROJECTS={
  heater:{name:'搭建炉子',cost:{material:1,wood:1}},
  flue:{name:'安装排烟设施',cost:{material:1}},
  window:{name:'封堵窗户',cost:{wood:2}},
  door:{name:'加固大门',cost:{wood:2}},
  wall:{name:'加固外墙',cost:{wood:2,material:1}}
};
export const FUEL_HOURS={wood:6,coal:12,fuel:6};
export function setupHeat(s){
  s.heat={built:[],coat:false,warmer:false};
}
export function construct(s,id){
  const project=PROJECTS[id];
  if(s.heat.built.includes(id))throw new Error('已经完成这项建设。');
  if(id==='flue'&&!s.heat.built.includes('heater'))throw new Error('请先搭建炉子。');
  for(const [item,n] of Object.entries(project.cost)){
    if((s.inventory.warehouse[item]||0)+(s.inventory.backpack[item]||0)<n)throw new Error('建材不足。');
    let remaining=n;
    for(const box of [s.inventory.warehouse,s.inventory.backpack]){
      const used=Math.min(box[item]||0,remaining);
      if(used){box[item]-=used;remaining-=used;if(!box[item])delete box[item];}
    }
  }
  s.heat.built.push(id);
  if(['window','door','wall'].includes(id)){
    s.shelter.defense+=5;
    s.shelter.condition=Math.min(100,s.shelter.condition+5);
  }
}
export const warmth=h=>h.secondCoat?5:h.coat?3:0;
export const quiltBonus=s=>s.heat.quilt?9:0;
export function sewQuilt(s){
  if(s.activeAction?.id==='explore'||s.heat.quilt)throw new Error('只能在家制作一床厚被子。');
  for(const id of ['cloth','cotton']){
    const n=Math.min(2,s.inventory.warehouse[id]||0);
    if(n)removeItem(s,'warehouse',id,n);
    if(n<2)removeItem(s,'backpack',id,2-n);
  }
  s.heat.quilt=true;
}
export function restDamage(s){
  return s.shelter.indoorTemperature+quiltBonus(s)<=0?5:0;
}
export function settleHeat(s,action){
  const h=s.heat,sh=s.shelter,stats=s.player.stats;
  const outside=action==='explore', burning=sh.fuelHours>0 && h.built.includes('heater');
  const coldRest=action==='rest'?restDamage(s):0;
  const ambient=outside?outsideTemp(s):sh.indoorTemperature;
  const effective=ambient+warmth(h)*3+(h.warmer?12:0)+(action==='rest'?quiltBonus(s):0);
  const delta=effective<0?effective/20:(!outside && ambient>0?0.5:0);
  stats.temperature=Math.max(0,Math.min(36.6,Math.round((stats.temperature+delta)*100)/100));
  h.warmer=false;
  const target=burning?12:outsideTemp(s);
  const drift=burning?5:h.built.includes('window')?1:2;
  sh.indoorTemperature+=Math.sign(target-sh.indoorTemperature)*Math.min(drift,Math.abs(target-sh.indoorTemperature));
  const events=[];
  let damage=coldRest+(stats.temperature<35?3:0);
  if(coldRest)events.push('寒冷中休息，生命 −5');
  if(stats.temperature<35)events.push('体温过低，生命 −3');
  if(burning){
    sh.fuelHours=Math.max(0,sh.fuelHours-6);
    if(!h.built.includes('flue') && !outside && Math.random()<0.3){
      damage+=8;events.push('炉烟积聚，一氧化碳中毒，生命 −8');
    }
    if(h.built.includes('flue') && Math.random()<0.15){
      sh.condition=Math.max(0,sh.condition-3);events.push('有人循烟找来撬动门锁，完好度 −3');
    }
  }
  stats.health=Math.max(0,stats.health-damage);
  return events;
}
