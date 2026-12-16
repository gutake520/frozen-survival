import { PHASES } from '../data/balance.js';
import { createState, validateState } from '../core/state.js';
export const SAVE_KEY='frozen-survival:save:v1';
export const SLOT_IDS=[1,2,3,4,5];
const ACTIVE_KEY=SAVE_KEY+':active';
export function slotKey(id){
  if(!SLOT_IDS.includes(id))throw new Error('存档位无效。');
  return id===1?SAVE_KEY:SAVE_KEY+':'+id;
}
export function currentSlot(storage){
  const id=Number(storage.getItem(ACTIVE_KEY));
  return SLOT_IDS.includes(id)?id:1;
}
export function rememberSlot(storage,id){
  slotKey(id);
  storage.setItem(ACTIVE_KEY,String(id));
}
export function slotSnapshot(storage,id){
  let raw;
  try{
    raw=storage.getItem(slotKey(id));
    if(raw===null)return {raw,summary:'空档'};
    const state=parseSave(raw);
    return {raw,summary:state.player.name+' · 第 '+state.time.day+' 天 · '+PHASES[state.time.phase]};
  }catch{return {raw,summary:'读取失败'};}
}
export function slotSummary(storage,id){return slotSnapshot(storage,id).summary;}
export function deleteSlot(storage,id,expectedRaw){
  const key=slotKey(id);
  if(typeof expectedRaw!=='string'||storage.getItem(key)!==expectedRaw)
    throw new Error('存档已变化，请重新打开设置核对。');
  storage.removeItem(key);
}
export const MAX_SAVE_SIZE=1024*1024;
export function parseSave(text){
  if(typeof text!=='string'||text.length>MAX_SAVE_SIZE)throw new Error('存档文件过大或格式无效。');
  let parsed;
  try {parsed=JSON.parse(text);} catch {throw new Error('无法解析存档 JSON。');}
  return validateState(parsed);
}
export function readSave(storage){
  const raw=storage.getItem(SAVE_KEY);
  return raw===null?createState():parseSave(raw);
}
export function writeSave(storage,state,expectedRaw,id=1){
  validateState(state);
  if(arguments.length>=3 && storage.getItem(slotKey(id))!==expectedRaw){
    throw new Error('另一个页面已更改存档，请刷新后继续。');
  }
  const raw=JSON.stringify(state);
  storage.setItem(slotKey(id),raw);
  return raw;
}
export function exportSave(state){return JSON.stringify(validateState(state),null,2);}

// 同源页面串行检查并写入。普通 HTTP 的酒馆也能通过 IndexedDB 排队。
export function withSaveLock(operation){
  if(navigator.locks)return navigator.locks.request(SAVE_KEY,operation);
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(SAVE_KEY+'-lock',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('writer');
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result;
      const transaction=db.transaction('writer','readwrite');
      transaction.oncomplete=()=>{db.close();resolve();};
      transaction.onabort=()=>{db.close();reject(transaction.error);};
      // 读请求成功时本事务已取得独占写权限。
      transaction.objectStore('writer').get('lock').onsuccess=()=>{
        try{operation();}catch(error){reject(error);transaction.abort();}
      };
    };
  });
}
