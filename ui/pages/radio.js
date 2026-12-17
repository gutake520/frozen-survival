import { frequencies,signals } from '../../data/radio.js';
import { channel } from '../../systems/radio.js';
import { temperatureAt } from '../../systems/weather.js';
import { button,card } from '../components.js';

function receiver(r){
  const ticks=Array.from({length:31},(_,i)=>`<i style="height:${i%3===0?10:5}px"></i>`).join('');
  const holes=Array.from({length:36},()=>'<i></i>').join('');
  return `<div class="fs-receiver" aria-hidden="true"><div class="fs-grille">${holes}</div>
    <div class="fs-band"><strong>FM　${r.intro?'— —':frequencies[r.dial]}</strong>
    <div class="fs-scale">${ticks}${r.intro?'':'<b style="left:'+r.dial*25+'%"></b>'}</div></div>
    <div class="fs-dials"><i></i><i></i></div></div>`;
}
export function renderRadio(s,music){
  const r=s.world.radio,w=s.world.forecast[1],ch=channel(r);
  if(r.intro)return card('雪里的信号',receiver(r)+`
    <p>你把收音机放到桌上。背面的电池盖松了，里面还躺着两节旧电池。</p>
    <p>你按紧盖子，试着拧了一下开关。</p>
    <p>「滋——沙沙……」</p>
    <p>居然还有电。你把耳朵凑过去，指尖一点一点转动调频旋钮。</p>
    ${button('开始调频','tune','start','class="fs-primary"')}`,'fs-radio');
  const text=ch==='weather'?`明日${w.type}。白天 ${w.temp}℃，傍晚 ${temperatureAt(w,2)}℃，午夜 ${temperatureAt(w,3)}℃。`:
    ch==='static'&&s.time.day>=300?'「这里是国家应急救援队。如果你能听到，请再坚持一下。我们已经进城了。」':signals[ch];
  const label=ch==='weather'?'气象广播':ch==='music'?'雪线以北 · 断讯':'接收中';
  return card('调频收音机',receiver(r)+`
    <div class="fs-tuner">${button('◀','tune','prev','aria-label="上一个频道"')}<b>FM ${frequencies[r.dial]} MHz</b>${button('▶','tune','next','aria-label="下一个频道"')}</div>
    <div class="fs-transmission" aria-live="polite"><strong>${label}</strong><p>${text}</p></div>
    ${ch==='music'&&!music?button('开启音乐试听','music'):''}
    ${r.known?(ch==='weather'?'<small>已记住气象频道 · FM '+frequencies[r.weather]+'</small>':button('气象广播 · FM '+frequencies[r.weather],'tune','weather')):'<small>左右调频，在 5 个频道里寻找气象广播。</small>'}
    ${button('收起收音机','back-home')}`,'fs-radio');
}
