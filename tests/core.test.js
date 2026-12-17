import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, validateState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { ACTIONS } from '../systems/actions/index.js';
import { SAVE_KEY, parseSave, readSave, writeSave, exportSave } from '../storage/saves.js';
function harness(){const data=new Map();const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};const initial=createState();delete initial.opening;delete initial.player.pack;initial.inventory.warehouse={water:12,food:8,medicine:3,wood:3,material:1};writeSave(storage,initial);const game=createActions({combatRandom:()=>1,healthRandom:()=>1,initial,persist:s=>writeSave(storage,s)});return {game,storage,data};}
test('五个大类彼此独立，外出多个地点只消耗一个时段',()=>{
  const {game}=harness();assert.equal(ACTIONS.length,5);game.start('explore');game.step('market');game.step('hospital');assert.deepEqual(game.getState().time,{day:1,phase:0});assert.throws(()=>game.start('build'));game.step('market');game.finish();assert.deepEqual(game.getState().time,{day:1,phase:1});assert.match(game.getState().logs[0].text,/福来杂货铺、春生诊所/);assert.throws(()=>game.finish());
});
test('每天四次大类行动，午夜后进入次日早晨',()=>{const {game}=harness();for(const id of ['build','treat','rest','fortify']){game.start(id);game.step(ACTIONS.find(a=>a.id===id).options[0].id);game.finish();}assert.deepEqual(game.getState().time,{day:2,phase:0});});
test('取消空行动不推进时间，已选择后不能取消',()=>{const {game}=harness();game.start('rest');game.cancel();assert.equal(game.getState().time.phase,0);game.start('rest');game.step('sleep');assert.throws(()=>game.cancel());});
test('双容器转移与容量限制，外出时仓库锁定',()=>{const {game}=harness();game.transfer('warehouse','water',12);assert.equal(game.getState().inventory.backpack.water,12);assert.throws(()=>game.transfer('warehouse','food',1));game.transfer('backpack','water',3);assert.equal(game.getState().inventory.warehouse.water,3);game.start('explore');assert.throws(()=>game.transfer('backpack','water',1));game.finish();assert.equal(game.getState().inventory.backpack.water,9);});
test('重新加载保留时段和未完成行动',()=>{const {game,storage}=harness();game.start('explore');game.step('market');assert.deepEqual(readSave(storage).activeAction,{id:'explore',steps:['market']});assert.deepEqual(readSave(storage).time,{day:1,phase:0});});
test('合法 JSON 可导入，不合法或旧版本拒绝',()=>{const s=createState();assert.deepEqual(parseSave(exportSave(s)),s);assert.throws(()=>parseSave('not JSON'));assert.throws(()=>validateState({...s,version:0}));assert.throws(()=>validateState({...s,activeAction:{id:'explore',steps:['bad']}}));assert.throws(()=>validateState({...s,inventory:{warehouse:{food:1000},backpack:{}}}));});
test('存档失败不改变内存，损坏档不会被读取覆盖',()=>{const game=createActions({initial:createState(),persist:()=>{throw new Error('disk full')}});assert.throws(()=>game.start('rest'));assert.equal(game.getState().activeAction,null);const {data,storage}=harness();data.set(SAVE_KEY,'broken');assert.throws(()=>readSave(storage));assert.equal(data.get(SAVE_KEY),'broken');});
test('重新开始恢复初始状态并可从备份恢复',()=>{const {game}=harness();game.start('rest');game.finish();const backup=parseSave(exportSave(game.getState()));game.restart();assert.equal(game.getState().time.phase,0);game.importSave(backup);assert.equal(game.getState().time.phase,1);});
test('旧页面无法覆盖较新行动，刷新后可继续',()=>{
  const {storage}=harness();
  function open(){
    let raw=storage.getItem(SAVE_KEY);
    return createActions({initial:readSave(storage),persist:s=>{raw=writeSave(storage,s,raw);}});
  }
  const a=open(), b=open();
  a.start('explore');a.finish();
  assert.throws(()=>b.start('rest'),/请刷新/);
  assert.equal(readSave(storage).time.phase,1);
  assert.equal(b.getState().activeAction,null);
  open().start('rest');
  assert.equal(readSave(storage).activeAction.id,'rest');
});
test('外出主页只展示随身物资，返家恢复仓库摘要',async()=>{
  const {renderHome}=await import('../ui/pages/home.js');
  const {game}=harness();
  game.start('explore');
  assert.match(renderHome(game.getState()),/随身背包是空的/);
  game.cancel();game.transfer('warehouse','medicine',1);game.start('explore');
  const html=renderHome(game.getState());
  assert.match(html,/随身物资/);assert.match(html,/药品<\/span><b>1/);
  assert.doesNotMatch(html,/资源储备|净水/);
  game.finish();
  assert.match(renderHome(game.getState()),/净水<\/span><b>12/);
});
test('序章可续档，搜家不耗时，返家可补搜且不重复发物资',()=>{
  const game=createActions({initial:createState(),persist:()=>{}});
  assert.throws(()=>game.start('explore'));
  game.openRooms();game.searchRoom('kitchen');
  const resumed=createActions({initial:parseSave(exportSave(game.getState())),persist:()=>{}});
  assert.throws(()=>resumed.searchRoom('kitchen'));
  resumed.start('explore');assert.throws(()=>resumed.searchRoom('bath'));
  resumed.finish();
  for(const id of ['bath','spare','bedroom','living'])resumed.searchRoom(id);
  assert.deepEqual(resumed.getState().inventory.backpack,{coat:1,bat:1});
  assert.equal(resumed.getState().time.phase,1);
});
test('重复搜寻六次后选择才扣点，午夜滚动预报与每日搜寻',()=>{
  const state=createState();delete state.opening;state.player.pack='oldPack';state.time.phase=3;
  state.world.search.radioSite='market';
  const tomorrow={...state.world.forecast[1]};
  const game=createActions({combatRandom:()=>1,initial:state,persist:()=>{}});
  game.start('explore');
  for(let i=0;i<6;i++)game.step('market');
  assert.equal(game.getState().time.phase,3);
  assert.throws(()=>game.step('market'));
  game.pickup('market','radio');
  assert.throws(()=>game.pickup('market','radio'));
  game.finish(true);
  const saved=parseSave(exportSave(game.getState()));
  assert.deepEqual(saved.world.forecast[0],tomorrow);
  assert.deepEqual(saved.world.search.counts,{});
  assert.equal(saved.world.search.radioSite,null);
  assert.deepEqual(saved.activeAction.steps,[]);
  assert.equal(saved.time.day,2);
});
test('无包外出不能拾取，次卧解锁十二格且不占物品格',()=>{
 const game=createActions({combatRandom:()=>1,initial:createState(),persist:()=>{}});
 game.openRooms();game.searchRoom('kitchen');game.start('explore');
 game.step('market');
 const save=structuredClone(game.getState());save.world.search.ground.market=['water'];
 game.importSave(save);assert.throws(()=>game.pickup('market','water'),/没有背包/);
 game.finish();assert.throws(()=>game.transfer('warehouse','knife',1));
 game.searchRoom('spare');assert.deepEqual(game.getState().inventory.backpack,{});
 game.transfer('warehouse','knife',1);assert.equal(game.getState().player.pack,'oldPack');
});
test('居家食物储备合计方便面和食物，外出仍逐项显示随身物资',async()=>{
  const {renderHome}=await import('../ui/pages/home.js');
  const {game}=harness();
  const saved=structuredClone(game.getState());
  saved.inventory.warehouse={food:2,noodles:1};
  saved.inventory.backpack={noodles:2};
  game.importSave(saved);
  assert.match(renderHome(game.getState()),/食物<\/span><b>5<\/b>/);
  game.transfer('backpack','noodles',1);
  assert.match(renderHome(game.getState()),/食物<\/span><b>5<\/b>/);
  game.start('explore');
  const html=renderHome(game.getState());
  assert.match(html,/方便面<\/span><b>1<\/b>/);
  assert.doesNotMatch(html,/食物<\/span>/);
});
test('每次结算都检查饥渴，休息也会死亡，确认重开恢复初始状态',()=>{
  const initial=createState();delete initial.opening;
  Object.assign(initial.player.stats,{energy:0,hunger:8,thirst:10,health:26});
  const game=createActions({initial,persist:()=>{}});
  assert.throws(()=>game.start('explore'));
  game.start('rest');game.finish();
  assert.equal(game.getState().player.stats.health,13);
  assert.equal(game.getState().player.stats.energy,36);
  game.start('rest');game.finish();
  assert.equal(game.getState().player.stats.health,0);
  assert.throws(()=>game.start('rest'));
  game.restart();assert.equal(game.getState().player.stats.health,100);
});
test('补给不推进时间，大雪搜寻耗尽精力后只能返家休息',()=>{
  const initial=createState();delete initial.opening;initial.player.pack='oldPack';
  initial.player.stats.energy=4;initial.world.forecast[0].type='大雪';
  initial.inventory.backpack={noodles:1,water:1};
  const game=createActions({combatRandom:()=>1,healthRandom:()=>1,initial,persist:()=>{}});
  game.start('explore');game.consume('backpack','noodles');game.consume('backpack','water');
  assert.equal(game.getState().player.stats.hunger,67);assert.equal(game.getState().player.stats.thirst,75);
  assert.equal(game.getState().player.stats.energy,12);
  assert.deepEqual(game.getState().time,{day:1,phase:0});
  for(const id of ['market','hospital','inn'])game.step(id);
  assert.equal(game.getState().player.stats.energy,0);
  assert.throws(()=>game.step('market'));assert.throws(()=>game.finish(true));game.finish();
  game.start('rest');game.finish();assert.equal(game.getState().player.stats.energy,36);
});
test('供暖和封窗消耗建材，暖宝宝只保护一个时段',()=>{
  const s=createState();delete s.opening;s.player.pack='oldPack';
  s.inventory.warehouse={wood:3,material:2,coal:1,coat:1,warmer:1};
  const g=createActions({initial:s,persist:()=>{}});
  g.start('build');g.step('heater');g.step('flue');g.finish();
  g.start('fortify');g.step('window');g.finish();
  g.useHeat('warehouse','coal');g.useHeat('warehouse','coat');g.useHeat('warehouse','warmer');
  const before=g.getState().player.stats.temperature;
  g.start('explore');g.finish();assert.equal(g.getState().heat.warmer,false);
  // 傍晚 −23℃，厚衣服与暖宝宝合计 +21℃，体温下降 0.1℃。
  assert.equal(g.getState().player.stats.temperature,before-0.1);
  assert.equal(g.getState().shelter.fuelHours,6);
  assert.equal(g.getState().inventory.warehouse.wood,undefined);
});

test('第一天阴天搜六处，吃面喝水后休息，精力上限为 100',()=>{
  const {game}=harness();
  game.start('explore');
  for(const opt of ACTIONS.find(a=>a.id==='explore').options)game.step(opt.id);
  game.finish();
  assert.equal(game.getState().player.stats.energy,57);
  const s=structuredClone(game.getState());
  s.inventory.warehouse.noodles=1;
  game.importSave(s);
  game.consume('warehouse','noodles');
  assert.equal(game.getState().player.stats.energy,63);
  game.consume('warehouse','water');
  assert.equal(game.getState().player.stats.energy,65);
  game.start('rest');game.finish();
  assert.equal(game.getState().player.stats.energy,100);
});
test('食物精力加成封顶，耗尽时不能靠补给绕过休息',()=>{
  const {game}=harness();
  const s=structuredClone(game.getState());
  s.player.stats.energy=0;game.importSave(s);
  assert.throws(()=>game.consume('warehouse','food'),/精力耗尽/);
  game.start('rest');game.finish();
  game.consume('warehouse','food');
  assert.equal(game.getState().player.stats.energy,42);
  s.player.stats.energy=99;game.importSave(s);
  game.consume('warehouse','food');
  assert.equal(game.getState().player.stats.energy,100);
});
