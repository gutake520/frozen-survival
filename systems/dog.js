import { DOG } from '../data/dog.js';
import { removeItem } from './inventory.js';

export const adopted=s=>s.dog?.status==='home';
export const fed=s=>adopted(s)&&s.dog.lastFed===s.time.day;
export const missed=s=>adopted(s)?Math.max(0,s.time.day-s.dog.lastFed-1):0;
export const portions=s=>(s.inventory.warehouse.dogFood||0)+(s.inventory.backpack.dogFood||0)+(s.dog?.gift?1:0);

export function meet(s,site){
  if(s.dog || s.time.day<DOG.firstDay)return false;
  s.dog={status:'found',site};
  return true;
}
export function chooseDog(s,name){
  if(s.dog?.status!=='found')throw new Error('这里没有小狗。');
  const site=s.dog.site;
  if(name===null)s.dog={status:'declined'};
  else{
    if(typeof name!=='string'||!name.trim()||name.trim().length>DOG.nameLimit)throw new Error('给小狗取个名字吧。');
    s.dog={status:'home',name:name.trim(),lastFed:s.time.day,gift:true};
  }
  return site;
}
export function feed(s){
  if(!adopted(s)||s.activeAction?.id==='explore')throw new Error('请在避难所喂狗。');
  if(fed(s))throw new Error('今天已经喂过了。');
  if(s.dog.gift)s.dog.gift=false;
  else{
    if(!portions(s))throw new Error('还没有狗粮。');
    removeItem(s,s.inventory.warehouse.dogFood?'warehouse':'backpack','dogFood',1);
  }
  s.dog.lastFed=s.time.day;
}
export function dawn(s){
  if(missed(s)<DOG.missLimit)return false;
  s.dog={status:'gone',name:s.dog.name,day:s.time.day};
  return true;
}
export function validDog(s,locations){
  const d=s.dog;
  if(d===undefined)return true;
  if(!d||typeof d!=='object'||Array.isArray(d)||s.time.day<DOG.firstDay)return false;
  if(d.status==='declined')return true;
  if(d.status==='found')return s.activeAction?.id==='explore'&&!s.activeAction.battle&&s.activeAction.steps.length<6&&s.player.stats.energy>0&&locations.some(l=>l.id===d.site);
  if(typeof d.name!=='string'||!d.name.trim()||d.name.length>DOG.nameLimit)return false;
  if(d.status==='gone')return Number.isSafeInteger(d.day)&&d.day>=DOG.firstDay+4&&d.day<=s.time.day;
  return adopted(s)&&typeof d.gift==='boolean'&&Number.isSafeInteger(d.lastFed)&&d.lastFed>=DOG.firstDay&&d.lastFed<=s.time.day&&missed(s)<DOG.missLimit;
}
