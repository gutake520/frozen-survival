import { mountGame } from './ui/app.js';

async function start() {
  try { await mountGame(document.getElementById('fs-preview')); }
  catch (error) {
    console.error('[frozen-survival]', error);
    const notice = document.createElement('p');
    notice.id = 'fs-start-error';
    notice.textContent = '末日生存界面加载失败，请刷新页面。';
    (document.getElementById('fs-preview') || document.body).append(notice);
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
