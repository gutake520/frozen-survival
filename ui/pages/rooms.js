import { nameEditor } from '../name.js';
import { icon } from '../icons.js';
import { street } from '../street.js';
import { equipButton,handLabel } from '../equipment.js';
import { ROOMS } from '../../data/rooms.js';
import { capacity } from '../../systems/inventory.js';
import { ITEMS } from '../../data/items.js';
import { button, card } from '../components.js';

export function renderStory(weather='阴天'){
  return `<div class="fs-story"><section role="dialog" aria-labelledby="fs-story-title">
    ${street(0,weather)}<small>序章</small><h2 id="fs-story-title">第十四天的清晨</h2>
    <p>停电前，冰箱总在夜里嗡嗡地响。现在屋里安静下来，隔着两层玻璃，也能听见街上时远时近的嚎叫。</p>
    <p>雪已经下了两个星期。手机里最后一条消息还停在上周，你站在窗边举了很久，也没等到一格信号。</p>
    ${weather==='阴天'?'<p>放下手机时，你忽然发现，雪停了。天还阴着，隔街那块褪了色的杂货铺招牌，终于又看得清了。</p>':''}
    <p>昨晚吃完了最后半碗米。与其在家等下去，不如趁天还亮，出去找点吃的。</p>
    <p>出门之前，先把家里翻一遍吧。</p>
    ${button('看看家里','open-rooms','','class="fs-primary"')}</section></div>`;
}

export function renderRooms(s,selected){
  const room=ROOMS[selected], searched=s.opening.searched;
  const tiles=Object.entries(ROOMS).map(([id,r])=>`<button class="fs-room" data-cmd="search-room" data-id="${id}" aria-pressed="${selected===id}">${icon(id)}<span>${r.name}${searched.includes(id)?' ✓':''}</span></button>`).join('');
  const loot=room?.loot.map(id=>ITEMS[id].name+' ×1').join('、');
  const equip=room?.loot.filter(id=>ITEMS[id].attack).map(id=>{
    const box=s.inventory.backpack[id]?'backpack':'warehouse';
    return s.player.hand===id?'<small>已装备 · '+handLabel(s)+'</small>':s.inventory[box][id]?equipButton(s,id,box):'';
  }).join('');
  return `<div class="fs-edit-link"><h2>搜索房间</h2>${button('自定义形象','edit-look')}</div><p class="fs-muted">点选房间，搜寻能带走的物资。</p>
    ${nameEditor(s)}<div class="fs-plan">${tiles}</div>
    ${room?card(room.name,`<p>${room.text}</p><small>${room.pack?'已解锁随身背包 · '+capacity(s,'backpack')+' 格':loot?'搜得 · '+loot:'没有找到物资'}</small>${room.stash?'<p>已放入仓库 · '+Object.entries(room.stash).map(([id,n])=>ITEMS[id].name+' ×'+n).join('、')+'</p>':''}${equip}`):''}
    ${s.player.pack?'<button data-nav="bag">整理随身物资</button>':'<p class="fs-muted">尚未找到背包，屋内搜到的物资先存入仓库。</p>'}
    ${button('出门找物资','start','explore','class="fs-primary"')}`;
}
