import { REST_ENERGY } from '../data/balance.js';
import { outsideTemp } from './weather.js';
import { CARE } from '../data/medicine.js';

export function newHealth(){
  return {illness:null,age:0,stable:0,ate:false,drank:false,diarrhea:false,painkiller:false};
}
export function validHealth(h){
  return h && typeof h==='object' && !Array.isArray(h) &&
    [null,'cold','fever'].includes(h.illness) &&
    ['ate','drank','diarrhea','painkiller'].every(k=>typeof h[k]==='boolean') &&
    Number.isSafeInteger(h.age) && h.age>=0 && h.age<=CARE.coldTurns &&
    (h.illness==='cold'||h.age===0) && Number.isInteger(h.stable) && h.stable>=0 &&
    (h.illness==='fever'?h.stable<=CARE.feverTurns:h.illness==='cold'?h.stable<CARE.coldTurns && h.stable<=h.age:h.stable===0);
}
export function setIllness(h,illness){
  h.illness=illness;
  h.age=h.stable=0;
}
export const energyCost=(s,n)=>s.health.illness?Math.ceil(n*1.5):n;
export function restBonus(s){
  const {hunger,thirst}=s.player.stats;
  const eligible=s.shelter.indoorTemperature>0 && hunger>=30 && thirst>=30;
  const factor=s.health.illness?0.5:1;
  return {energy:Math.round(REST_ENERGY*factor),health:eligible?Math.round(5*factor):0};
}
export function settleHealth(s,before,outside,random){
  const h=s.health, p=s.player.stats, midnight=s.time.phase===3;
  const events=[];
  h.painkiller=false;
  if(h.illness==='fever'){
    p.health=Math.max(0,p.health-CARE.feverDamage);
    events.push('发烧，生命 −5。');
    // 整个时段都要合适。衣服、暖宝宝只改变体感。
    const ok=t=>t>=CARE.low && t<=CARE.high;
    const warm=outside?ok(outsideTemp(s)):ok(before)&&ok(s.shelter.indoorTemperature);
    if(!warm || (midnight && !(h.ate && h.drank))){
      if(h.stable)events.push((!warm?'环境温度不适':'今天没有吃喝齐全')+'，退烧进度清零。');
      h.stable=0;
    }else{
      h.stable=Math.min(CARE.feverTurns,h.stable+1);
      if(h.stable===CARE.feverTurns && h.ate && h.drank && p.health){
        setIllness(h,null);
        events.push('连续三天安心休养，烧退了。');
      }
    }
  }else if(h.illness==='cold'){
    h.age=Math.min(CARE.coldTurns,h.age+1);
    h.stable=p.temperature>=36?h.stable+1:0;
    if(h.stable>=CARE.coldTurns){
      setIllness(h,null);
      events.push('体温已连续两天正常，感冒好了。');
    }else if(h.age>=CARE.coldTurns && random()<CARE.progression){
      setIllness(h,'fever');
      events.push('感冒加重，开始发烧。');
    }
  }else if(p.temperature<36 && random()<(p.temperature<35?0.3:0.1)){
    setIllness(h,'cold');
    events.push('鼻子发堵，喉咙发干。你感冒了。');
  }
  if(midnight)h.ate=h.drank=false;
  return events;
}
