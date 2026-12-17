import { stations } from '../data/radio.js';
export function createRadio(){
  const weather=Math.floor(Math.random()*stations.length);
  return {weather,dial:(weather+1+Math.floor(Math.random()*(stations.length-1)))%stations.length,known:false,intro:true};
}
export const channel=r=>stations[(r.dial-r.weather+stations.length)%stations.length];
export function validRadio(r){
  const index=n=>Number.isInteger(n)&&n>=0&&n<stations.length;
  return r && index(r.weather)&&index(r.dial)&&typeof r.known==='boolean'&&typeof r.intro==='boolean';
}
export function tune(s,move){
  const r=s.world.radio;
  if(!r||s.activeAction?.id==='explore')throw new Error('请回到避难所再调频。');
  if(move==='start')r.intro=false;
  else if(r.intro)throw new Error('请先打开收音机。');
  else if(move==='weather'&&r.known)r.dial=r.weather;
  else if(move==='prev'||move==='next')r.dial=(r.dial+(move==='prev'?-1:1)+stations.length)%stations.length;
  else throw new Error('频道尚未找到。');
  if(channel(r)==='weather')r.known=true;
}
