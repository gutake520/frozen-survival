import { button,escapeHTML } from './components.js';

export function nameEditor(s){
  return `<details class="fs-name-editor">
    <summary><strong>${escapeHTML(s.player.name)}</strong><span>改名</span></summary>
    <label>幸存者名字<input type="text" autocomplete="off" maxlength="60" value="${escapeHTML(s.player.name)}"></label>
    <div class="fs-button-row">${button('取消','cancel-name')}${button('保存名字','save-name','','class="fs-primary"')}</div>
  </details>`;
}
