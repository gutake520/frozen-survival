import { RADIO_SITES } from '../data/locations.js';
export const RANGES={'大雪':[-32,-18],'中雪':[-24,-12],'小雪':[-18,-6],'阴天':[-16,-4],'晴天':[-10,2]};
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
  return {outdoorTemperature:temp,forecast:[{type:'中雪',temp},rollWeather(),rollWeather()],radioFound:false,search:newDay(false)};
}
export function nextDay(world){
  world.forecast.shift();
  world.forecast.push(rollWeather());
  world.outdoorTemperature=world.forecast[0].temp;
  world.search=newDay(world.radioFound);
}
