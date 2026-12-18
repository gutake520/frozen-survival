import { DOG } from '../../data/dog.js';
import { adopted,fed,missed,portions } from '../../systems/dog.js';
import { button,card,escapeHTML } from '../components.js';
import { icon } from '../icons.js';

export function dogStory(){
  return card('雪里的脚印',`
    <div class="fs-pup-scene">${icon('dog')}</div>
    <p>你停下来，身后的脚步声却又响了两下。</p>
    <p>墙根的纸箱里探出一只湿漉漉的鼻子。你蹲下去，小狗往后缩了缩，又把下巴轻轻搁在你的鞋尖上。</p>
    <p>纸箱底下压着一小袋狗粮，刚好够吃两顿。带它走的话，先喂它一顿吧。</p>
    <label>给小狗起个名字<input id="fs-dog-name" maxlength="${DOG.nameLimit}" placeholder="小雪" value="小雪"></label>
    <p class="fs-muted">每天喂一份狗粮，它就会陪你搜寻。连续三天没吃东西，它会自己离开。</p>
    ${button('带它回家','adopt','','class="fs-primary"')}${button('继续赶路','leave-dog')}`,'fs-pup');
}

export function dogTrail(s){
  if(!adopted(s))return '';
  return '<p class="fs-muted">'+escapeHTML(s.dog.name)+(fed(s)?'正跟着你 · 更容易找到三件物资':'今天还没吃饭，在家等你。')+'</p>';
}
export function dogCard(s,outside){
  const d=s.dog;
  if(d?.status==='gone'&&d.day===s.time.day)
    return card('雪里的脚印','门缝里灌进冷风。你喊了两声“'+escapeHTML(d.name)+'”，没有回应。雪地里，一串小小的爪印拐过街角，渐渐看不清了。');
  if(!adopted(s))return '';
  if(outside)return dogTrail(s);
  const n=portions(s),days=missed(s);
  const text=fed(s)?'今天吃饱了。你一碰背包，它就竖起耳朵。':
    days===2?'它已经两天没吃东西了，一直蹲在门口。今天再不喂，明早它就会离开。':
    days?'昨天没吃饭，它把空碗推到了你脚边。':'它伸了个懒腰，低头嗅了嗅空碗。';
  return card(escapeHTML(d.name),'冒险伙伴 · 狗粮 ×'+n+(d.gift?'（含随赠的 1 份）':'')+
    '<p>'+text+'</p>'+(fed(s)?'<small>今日已喂 · 可以一起出门</small>':button('喂一份狗粮','feed-dog','',n?'':'disabled')));
}
