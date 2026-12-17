import { VERSION } from '../../data/balance.js';
import { card, button } from '../components.js';
export function renderSettings(s,recovery,slot,summaries,music=false){
  return card('声音',`<div class="fs-music"><strong>♪ 雪线以北</strong>${button(music?'音乐已开启':'音乐已关闭','music','','aria-pressed="'+music+'"')}</div>
    <p class="fs-muted">点击切换背景音乐和收音机乐曲。关闭游戏或切到后台时自动暂停，所有档位共用。</p>`)+card('存档管理',`<p class="fs-muted">每次操作自动保存至存档 ${slot}。选择空档可开始新的生存记录。</p>${recovery?'<p class="fs-demo-note">原存档无法读取，已暂停写入，请导入备份或确认重新开始。</p>':''}
    <div class="fs-settings-list">${summaries.map(({raw,summary},i)=>`<div class="fs-slot-row">
      ${button('存档 '+(i+1)+(slot===i+1?'（当前）':'')+' · '+summary,'switch-slot',i+1,slot===i+1?'disabled':'')}
      ${typeof raw==='string'?button('删除','delete-slot',i+1,'class="fs-danger" aria-label="删除存档 '+(i+1)+'"'):''}
    </div>`).join('')}</div><div class="fs-settings-list">${button('立即保存','save','',recovery?'disabled':'')}${button('导出当前存档','export','',recovery?'disabled':'')}${button('导入存档','import')}${button('刷新游戏','refresh')}${button('重新开始','restart','','class="fs-danger"')}</div><input type="file" id="fs-import" accept=".json,application/json" hidden>`)+card('玩法指南',`<p>每天四个行动时段：早晨、正午、傍晚、午夜。每个时段可以选一项大类行动，内部子操作不推进时间，点击结束后才进入下一时段。</p><p>地图、背包、人物与设置浏览不消耗行动。外出期间不能调用仓库。每个时段结束时饱腹减少 8、水分减少 10。饱腹为零扣 5 生命，水分为零扣 8，可叠加。普通搜寻消耗 3 精力，大雪消耗 4，休息恢复 15。生命归零后本局结束。外出每时段最多搜寻六次。返家或继续下一时段时结算行动，建筑的搜寻次数每天重置。</p>`)+card('关于游戏',`<div class="fs-option"><span>当前版本</span><b>v${VERSION} · 基础壳子</b></div><p class="fs-muted">所有数值、物资和地点均为演示占位，后续再确定正式玩法。</p>`);
}
