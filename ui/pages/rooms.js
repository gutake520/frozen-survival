import { ROOMS } from '../../data/rooms.js';
import { ITEMS, PACKS } from '../../data/items.js';
import { button, card } from '../components.js';

export function renderStory(){
  return `<div class="fs-story"><section role="dialog" aria-labelledby="fs-story-title">
    <small>序章</small><h2 id="fs-story-title">雪下到第十四天</h2>
    <p>停电前，冰箱总在夜里嗡嗡地响。现在屋里安静下来，隔着两层玻璃，也能听见街上时远时近的嚎叫。</p>
    <p>雪已经下了两个星期。手机里最后一条消息还停在上周，你站在窗边举了很久，也没等到一格信号。</p>
    <p>昨晚吃完了最后半碗米。继续等下去，明天只会更饿。你决定趁天亮出门找些物资。</p>
    <p>出门之前，先把家里翻一遍吧。</p>
    ${button('看看家里','open-rooms','','class="fs-primary"')}</section></div>`;
}

export function renderRooms(s,selected){
  const room=ROOMS[selected], searched=s.opening.searched;
  const tiles=Object.entries(ROOMS).map(([id,r])=>`<button class="fs-room" data-cmd="search-room" data-id="${id}" aria-pressed="${selected===id}"><i aria-hidden="true"></i><span>${r.name}${searched.includes(id)?' ✓':''}</span></button>`).join('');
  const loot=room?.loot.map(id=>ITEMS[id].name+' ×1').join('、');
  return `<h2>搜索房间</h2><p class="fs-muted">点选房间，搜寻能带走的物资。</p>
    <div class="fs-plan">${tiles}</div>
    ${room?card(room.name,`<p>${room.text}</p><small>${room.pack?'已解锁随身背包 · '+PACKS[room.pack].capacity+' 格':loot?'搜得 · '+loot:'没有找到物资'}</small>`):''}
    ${s.player.pack?'<button data-nav="bag">整理随身物资</button>':'<p class="fs-muted">尚未找到背包，屋内搜到的物资先存入仓库。</p>'}
    ${button('出门找物资','start','explore','class="fs-primary"')}`;
}
