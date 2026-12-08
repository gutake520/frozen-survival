import { createState, validateState } from '../core/state.js';
export const SAVE_KEY='frozen-survival:save:v1';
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
export function writeSave(storage,state){
  validateState(state);
  storage.setItem(SAVE_KEY,JSON.stringify(state));
}
export function exportSave(state){return JSON.stringify(validateState(state),null,2);}
