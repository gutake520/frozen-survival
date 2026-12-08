import { exportSave, parseSave, MAX_SAVE_SIZE } from './saves.js';
export function downloadSave(state){
  const url=URL.createObjectURL(new Blob([exportSave(state)],{type:'application/json'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download=`frozen-survival-day${state.time.day}.json`;
  document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function importFile(file){if(!file || file.size>MAX_SAVE_SIZE)throw new Error('请选择不超过 1 MB 的存档文件。');return parseSave(await file.text());}
