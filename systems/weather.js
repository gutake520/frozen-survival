import { RADIO_SITES } from '../data/locations.js';
import { RANGES, PHASE_OFFSETS } from '../data/weather.js';

// 存档和三日预报记录白天气温，时段温差只在读取时计算。
export function temperatureAt(day,phase){
  return day.temp+PHASE_OFFSETS[phase];
}
export function outsideTemp(s){
  return temperatureAt(s.world.forecast[0],s.time.phase);
}
export function rollWeather(){
  const roll=Math.random();
  const type=roll<0.26?'大雪':roll<0.455?'中雪':roll<0.65?'小雪':roll<0.95?'阴天':'晴天';
  const [low,high]=RANGES[type];
  return {type,temp:low+Math.floor(Math.random()*(high-low+1))};
}
function newDay(hasRadio){
  return {counts:{},ground:{},radioSite:!hasRadio && Math.random()<0.4?RADIO_SITES[Math.floor(Math.random()*4)]:null};
}
export function initWorld(temp){
  return {outdoorTemperature:temp,forecast:[{type:'阴天',temp},rollWeather(),rollWeather()],radioFound:false,search:newDay(false)};
}
export function nextDay(world){
  world.forecast.shift();
  world.forecast.push(rollWeather());
  world.outdoorTemperature=world.forecast[0].temp;
  world.search=newDay(world.radioFound);
}
