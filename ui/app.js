import { SUPPLIES,supplyStat } from '../data/supplies.js';
import { dogStory } from './pages/dog.js';
import { restDamage } from '../systems/heating.js';
import { ITEMS } from '../data/items.js';
import { musicPlayer } from './music.js';
import { channel } from '../systems/radio.js';
import { renderRadio } from './pages/radio.js';
import { renderEditor } from './pages/appearance.js';
import { options } from '../data/appearance.js';
import { portrait } from './portrait.js';
import { handLabel } from './equipment.js';
import { mountLauncher } from './launcher.js';
import { outsideTemp } from '../systems/weather.js';
import { renderMedicine,restText } from './pages/health.js';
import { renderCombat } from './pages/combat.js';
import { LOCATIONS } from '../data/locations.js';
import { PHASES, TITLE } from '../data/balance.js';
import { createState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { slotKey,currentSlot,rememberSlot,SLOT_IDS,slotSnapshot,deleteSlot,parseSave,writeSave,withSaveLock } from '../storage/saves.js';
import { downloadSave,importFile } from '../storage/backup.js';
import { icon } from './icons.js';
import { renderHome } from './pages/home.js';
import { renderMap } from './pages/map.js';
import { renderBag } from './pages/bag.js';
import { renderPerson } from './pages/person.js';
import { renderSettings } from './pages/settings.js';
import { renderStory, renderRooms } from './pages/rooms.js';
const NAV=[['home','主页','house'],['map','地图','map'],['bag','背包','bag'],['person','人物','person'],['settings','设置','settings']];

export async function mountGame(previewRoot=null){
  if(document.getElementById('fs-panel'))return;
  const response=await fetch(new URL('./shell.html',import.meta.url));
  if(!response.ok)throw new Error('界面模板加载失败');
  const template=document.createElement('template');template.innerHTML=await response.text();
  const panel=template.content.firstElementChild;
  (previewRoot||document.body).append(panel);
  const $=selector=>panel.querySelector(selector), content=$('#fs-content'), notice=$('#fs-notice');
  const music=musicPlayer(panel,message);
  let snapshots=[];
  let draftLook,lookField='hair',returnPage='person';
  let selectedRoom=null,district=null,building=null;
  let page='home',bagTab='warehouse',personTab='self',recovery=false,slot=1,game;
  function message(text=''){notice.textContent=text;notice.hidden=!text;}
  function loadSlot(id){
    let raw, initial;
    recovery=false;
    try{
      raw=window.localStorage.getItem(slotKey(id));
      initial=raw===null?createState():parseSave(raw);
    }catch{initial=createState();recovery=true;}
    draftLook=null;
    slot=id;
    selectedRoom=null;district=null;building=null;
    page=recovery?'settings':'home';
    game=createActions({initial,persist:state=>{
      if(recovery)throw new Error('请先恢复存档或重新开始。');
      raw=writeSave(window.localStorage,state,raw,id);
    },onChange:render});
  }
  try{slot=currentSlot(window.localStorage);}catch{}
  const refreshKey='frozen-survival:reload-slot';
  let reloadSlot;
  try{reloadSlot=Number(window.sessionStorage.getItem(refreshKey));}catch{}
  const reopening=SLOT_IDS.includes(reloadSlot);
  if(reopening){slot=reloadSlot;window.sessionStorage.removeItem(refreshKey);}
  loadSlot(slot);
  function run(operation,session=game){
    return withSaveLock(()=>{
      if(session!==game)throw new Error('存档已切换，请重新操作。');
      return operation();
    });
  }
  let fab;
  if(!previewRoot){
    fab=mountLauncher(TITLE,()=>{panel.hidden=false;fab.hidden=true;render();});
  }else{panel.classList.add('fs-standalone');$('[data-cmd="close"]').hidden=true;panel.hidden=false;}
  function render(){
    const s=game.getState();
    $('#fs-title').innerHTML=icon('snow')+TITLE;
    $('#fs-time').innerHTML=`<b>第 ${String(s.time.day).padStart(2,'0')} 天</b><small>${s.world.forecast[0].type} ${outsideTemp(s)}°C</small>`;
    $('#fs-phase').innerHTML=PHASES.map((p,i)=>`<div class="${i===s.time.phase?'is-current':i<s.time.phase?'is-past':''}"><span></span>${p}</div>`).join('');
    const r=s.world.radio;
    const canListen=r && s.activeAction?.id!=='explore' && s.player.stats.health>0 && s.player.stats.energy>0;
    if(page==='radio' && !canListen)page='home';
    if(page==='home' && canListen && r.intro)page='radio';
    music.select(page==='radio' && !r.intro && channel(r)==='music'?'signal':'north');
    const inOpening=!recovery && s.opening && s.opening.stage!=='done';
    const battle=s.activeAction?.battle;
    if(battle && page!=='settings')page='map';
    const nav=battle?NAV.filter(([id])=>id==='map'||id==='settings'):inOpening?NAV.filter(([id])=>id==='home'||id==='settings'):NAV;
    $('#fs-nav').classList.toggle('fs-opening-nav',Boolean(inOpening||battle));
    $('#fs-nav').innerHTML=nav.map(([id,label,i])=>`<button data-nav="${id}" aria-current="${id===(page==='radio'?'home':page)?'page':'false'}">${id==='person'?portrait(s.player.look):icon(i)}<small>${battle && id==='map'?'战斗':label}</small></button>`).join('');
    const renderers={radio:()=>renderRadio(s,music.enabled),medicine:()=>renderMedicine(s),home:()=>renderHome(s),map:()=>renderMap(s,district,building),bag:()=>renderBag(s,bagTab),person:()=>renderPerson(s,personTab),settings:()=>{
      snapshots=SLOT_IDS.map(id=>slotSnapshot(window.localStorage,id));
      return renderSettings(s,recovery,slot,snapshots,music.enabled);
    }};
    if(!recovery && page!=='settings' && s.player.stats.health<=0){
      content.innerHTML=`<section class="fs-card"><h2>生存结束</h2><p>你的记录停在第 ${s.time.day} 天的${PHASES[s.time.phase]}。</p><button data-cmd="restart">重新开始</button></section>`;
      return;
    }
    if(!recovery && page!=='settings' && s.player.stats.energy<=0){
      const outside=s.activeAction?.id==='explore';
      const cmd=s.activeAction?'finish':'start';
      const label=outside?'返回避难所并结束':s.activeAction?'结束休息':'在避难所休息';
      content.innerHTML=`<section class="fs-card"><h2>精力耗尽</h2><p>${restText(s)}${restDamage(s)?'室温过低，休息将损失 5 生命。':''}</p><button data-cmd="${cmd}" data-id="rest">${label}</button></section>`;
      return;
    }
    if(s.dog?.status==='found'&&page!=='settings'){
      content.innerHTML=dogStory();content.scrollTop=0;return;
    }
    if(battle && page!=='settings'){
      building=s.activeAction.steps.at(-1);
      district=LOCATIONS.find(loc=>loc.id===building).district;
      content.innerHTML=renderCombat(s);
      return;
    }
    if(page==='appearance' && draftLook){
      content.innerHTML=renderEditor(draftLook,lookField);
      return;
    }
    const opening=inOpening && page!=='settings' && page!=='bag';
    if(opening && s.opening.stage==='story'){content.innerHTML=renderStory(s.world.forecast[0].type);return;}
    if(opening || (page==='rooms' && s.opening && !s.activeAction)){
      content.innerHTML=renderRooms(s,s.opening.searched.includes(selectedRoom)?selectedRoom:s.opening.searched.at(-1));
      return;
    }
    if(page==='rooms')page='home';
    content.innerHTML=renderers[page]();
  }
  function goto(next){if(next!=='appearance')draftLook=null;page=next;message();render();content.scrollTop=0;}
  const handleRecovery=fn=>{
    const wasRecovery=recovery;recovery=false;
    try{fn();}catch(error){recovery=wasRecovery;throw error;}
  };
  panel.addEventListener('click',async event=>{
    const el=event.target.closest('button');if(!el||!panel.contains(el)||el.disabled)return;
    if(el.dataset.nav){goto(el.dataset.nav);return;}
    const {cmd,id}=el.dataset;if(!cmd)return;
    message();
    try{
      switch(cmd){
        case 'quilt':
          if(window.confirm('用 2 份布和 2 份棉花缝制厚被子？休息时会自动盖上。')){
            await run(()=>game.quilt());message('厚被子已经铺在床上了。');
          }
          break;
        case 'feed-dog':await run(()=>game.feedDog());message('今天可以一起出门了。');break;
        case 'adopt':case 'leave-dog':{
          const site=game.getState().dog.site;
          const name=cmd==='adopt'?$('#fs-dog-name').value:null;
          if(name===null&&!window.confirm('继续赶路？以后不会再遇到这只小狗了。'))break;
          await run(()=>game.chooseDog(name));
          building=site;district=LOCATIONS.find(l=>l.id===site).district;
          goto('map');
          if(name!==null)message('小狗吃饱了，紧紧跟在你身后。');
          break;
        }
        case 'open-map':goto('map');break;
        case 'districts':district=null;building=null;goto('map');break;
        case 'district':
          if(Number(id)>1){message('避难所等级不足，暂不支持远距离搜寻物资。');break;}
          district=Number(id);building=null;goto('map');break;
        case 'building':building=id;goto('map');break;
        case 'equip':await run(()=>game.equip(el.dataset.from,id));message('已装备 · '+handLabel(game.getState()));break;
        case 'unequip':await run(()=>game.unequip(el.dataset.from));message('已卸下装备。');break;
        case 'discard':{
          const n=Number(el.closest('[data-item-row]').querySelector('input')?.value??1);
          if(!Number.isSafeInteger(n)||n<1||n>game.getState().inventory[el.dataset.from][id])throw new Error('请填写有效的丢弃数量。');
          if(window.confirm('丢弃'+ITEMS[id].name+' ×'+n+'？丢弃后无法找回。')){
            await run(()=>game.discard(el.dataset.from,id,n));message('已丢弃'+ITEMS[id].name+' ×'+n+'。');
          }
          break;
        }
        case 'dismantle':
          if(window.confirm('拆解 1 件厚衣服，获得 1 份布和 1 份棉花？拆解后无法穿回。')){
            await run(()=>game.dismantle(el.dataset.from));message('拆解完成，获得布 ×1、棉花 ×1。');
          }
          break;
        case 'patch':
          if(window.confirm('用 2 份布给旧背包打补丁？容量永久增加 2 格，仅限一次。')){
            await run(()=>game.patch());message('缝补完成，旧背包容量增加 2 格。');
          }
          break;
        case 'use-heat':await run(()=>game.useHeat(el.dataset.from,id));message('已使用。');break;
        case 'remove-coat':await run(()=>game.removeCoat());break;
        case 'back-home':goto('home');break;
        case 'medicate':
          await run(()=>game.medicate(el.dataset.from,id));
          message(game.getState().logs[0].text);break;
        case 'consume':{
          const box=el.dataset.from;
          let result;
          await run(()=>{
            const before=game.getState().player.stats;
            const after=game.consume(box,id).player.stats;
            const stat=SUPPLIES[id].stat;
            result=ITEMS[id].name+' · '+supplyStat(id)+' +'+(after[stat]-before[stat])+' · 精力 +'+(after.energy-before.energy);
          });
          message(result);break;
        }
        case 'pickup':await run(()=>game.pickup(building,id));break;
        case 'continue':await run(()=>game.finish(true));goto('map');break;
        case 'music':music.toggle();render();break;
        case 'radio':goto('radio');break;
        case 'tune':await run(()=>game.tune(id));break;
        case 'refresh': await run(()=>{window.sessionStorage.setItem(refreshKey,String(slot));window.location.reload();});break;
        case 'delete-slot':{
          const target=Number(id);
          const entry=snapshots[target-1];
          if(typeof entry?.raw!=='string')break;
          if(!window.confirm('确定删除存档 '+target+'（'+entry.summary+'）吗？删除后无法恢复。'))break;
          await run(()=>{
            deleteSlot(window.localStorage,target,entry.raw);
            if(target===slot)loadSlot(slot);
          });
          goto('settings');message('已删除存档 '+target+'。');
          break;
        }
        case 'switch-slot': {
          const id=Number(el.dataset.id);
          rememberSlot(window.localStorage,id);
          loadSlot(id);render();content.scrollTop=0;
          break;
        }
        case 'open-rooms': await run(()=>game.openRooms());break;
        case 'rooms': goto('rooms');break;
        case 'search-room':
          if(!game.getState().opening.searched.includes(id))await run(()=>game.searchRoom(id));
          selectedRoom=id;render();break;
        case 'close': if(fab){music.stop();panel.hidden=true;fab.hidden=false;fab.focus();}break;
        case 'start':
          if(id==='treat'){goto('medicine');break;}
          if(id==='explore' && !game.getState().player.pack && !window.confirm('没有背包，您无法带回物品。仍要出门吗？'))break;
          await run(()=>game.start(id));goto(id==='explore'?'map':'home');break;
        case 'step':
          await run(()=>game.step(id));
          if(game.getState().activeAction?.battle)content.scrollTop=0;
          break;
        case 'fight':{
          await run(()=>game.fight(id));
          const state=game.getState();
          if(!state.activeAction?.battle){
            goto(state.activeAction?'map':'home');
            if(state.player.stats.health)message(state.activeAction?state.logs[0].text:'精力耗尽，已返回避难所。');
          }
          break;
        }
        case 'finish': await run(()=>game.finish());goto('home');break;
        case 'cancel': await run(()=>game.cancel());goto('home');break;
        case 'bag-tab': if(id==='warehouse'&&game.getState().activeAction?.id==='explore'){message('外出期间不能查看仓库。');break;}bagTab=id;render();break;
        case 'cancel-name':{
          const editor=el.closest('details');
          editor.querySelector('input').value=game.getState().player.name;
          editor.open=false;break;
        }
        case 'save-name':{
          const name=el.closest('details').querySelector('input').value;
          await run(()=>game.rename(name));message('名字已保存。');break;
        }
        case 'edit-look':
          returnPage=page;
          draftLook={...game.getState().player.look};
          lookField='hair';goto('appearance');break;
        case 'look-tab':
          if(draftLook && Object.hasOwn(options,id)){lookField=id;render();}
          break;
        case 'pick-look':
          if(draftLook && options[lookField][Number(id)]){
            draftLook[lookField]=Number(id);
            render();
          }
          break;
        case 'cancel-look':goto(returnPage);break;
        case 'save-look':{
          const chosen=draftLook;
          await run(()=>game.setLook(chosen));
          goto(returnPage);message('形象已保存。');break;
        }
        case 'person-tab': personTab=id;render();break;
        case 'transfer': {const n=Number(el.closest('[data-item-row]').querySelector('input').value);await run(()=>game.transfer(el.dataset.from,id,n));break;}
        case 'save': await run(()=>game.save());message('存档已保存。');break;
        case 'export': if(!recovery)downloadSave(game.getState());break;
        case 'import': $('#fs-import').click();break;
        case 'restart': if(window.confirm('确定重新开始？当前本地存档将被替换，请先导出备份。')){await run(()=>handleRecovery(()=>game.restart()));goto('home');message('已开始新的生存记录。');}break;
      }
    }catch(error){message(error.message||'操作未完成，请重试。');}
  });
  panel.addEventListener('change',async event=>{
    if(event.target.id!=='fs-import')return;
    const file=event.target.files?.[0];event.target.value='';if(!file)return;
    const session=game;
    try{const state=await importFile(file);if(session!==game)return;if(!window.confirm(`导入第 ${state.time.day} 天的存档？当前存档会被替换。`))return;await run(()=>handleRecovery(()=>game.importSave(state)),session);goto('home');message('存档已导入。');}catch(error){message(error.message||'导入失败。');}
  });
  if(reopening && fab){fab.hidden=true;panel.hidden=false;}
  render();if(recovery)message('存档读取失败，原记录不会被自动覆盖。');
}
