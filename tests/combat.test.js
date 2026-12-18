import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { parseSave, exportSave } from '../storage/saves.js';

function trip({day=1,phase=0,weather='中雪',rolls=[],health=100,energy=75}={}){
  const initial=createState();
  initial.opening.stage='done';
  initial.player.pack='oldPack';
  initial.time={day,phase};
  Object.assign(initial.player.stats,{health,energy});
  initial.world.forecast[0].type=weather;
  initial.world.search.radioSite='market';
  const game=createActions({initial,healthRandom:()=>1,persist:()=>{},combatRandom:()=>rolls.shift()??0});
  game.start('explore');
  game.step('market');
  if(game.getState().dog?.status==='found')game.chooseDog(null);
  return game;
}

test('天气、午夜概率边界和第十五天截止',()=>{
  for(const [weather,rate,phase] of [['晴天',.03,0],['大雪',.12,1],['小雪',.15,2],['中雪',.15,1],['阴天',.15,0],['晴天',.25,3]]){
    assert.ok(trip({day:15,weather,phase,rolls:[rate-.001]}).getState().activeAction.battle);
    assert.equal(trip({weather,phase,rolls:[rate]}).getState().activeAction.battle,undefined);
  }
  assert.equal(trip({day:16}).getState().activeAction.battle,undefined);
});

test('续战保留回合，战斗锁定行动，胜利只结算一次',()=>{
  const game=trip();
  game.fight('attack');
  const initial=parseSave(exportSave(game.getState()));
  assert.equal(initial.activeAction.battle.hp,7);
  assert.equal(initial.activeAction.battle.round,2);
  assert.equal(initial.world.search.ground.market,undefined);
  const resumed=createActions({initial,persist:()=>{}});
  for(const cmd of [()=>resumed.finish(),()=>resumed.step('market'),()=>resumed.pickup('market','radio'),()=>resumed.cancel()])assert.throws(cmd,/战斗/);
  resumed.fight('attack');resumed.fight('attack');
  assert.throws(()=>resumed.fight('attack'));
  resumed.pickup('market','radio');
  assert.throws(()=>resumed.pickup('market','radio'));
  const s=resumed.getState();
  assert.equal(s.player.stats.health,94);
  assert.equal(s.player.stats.energy,66);
  assert.equal(s.time.phase,0);
  assert.deepEqual(s.activeAction.steps,['market']);
  initial.activeAction.battle.hp=100;
  assert.throws(()=>parseSave(JSON.stringify(initial)));
});

test('大雪只冻住游尸首轮，僵行者五回合损失20生命',()=>{
  const g=trip({weather:'大雪',rolls:[0,.799]});
  g.fight('attack');assert.equal(g.getState().player.stats.health,100);
  g.fight('attack');assert.equal(g.getState().player.stats.health,97);
  const h=trip({weather:'大雪',rolls:[0,.8]});
  for(let i=0;i<5;i++)h.fight('attack');
  assert.equal(h.getState().player.stats.health,80);
  assert.equal(h.getState().activeAction.battle,undefined);
});

test('第六次遭遇，防御、逃跑失败和成功，放弃物资后再结算时段',()=>{
  const g=trip({rolls:[1,1,1,1,1,0,0,.8,.79]});
  for(let i=0;i<4;i++)g.step('inn');
  g.step('hospital');
  assert.throws(()=>g.finish(true));
  g.fight('guard');g.fight('flee');g.fight('flee');
  const s=g.getState();
  assert.equal(s.player.stats.health,96);
  assert.equal(s.player.stats.energy,50);
  assert.equal(s.world.search.ground.hospital,undefined);
  assert.equal(s.world.search.counts.hospital,1);
  assert.equal(s.time.phase,0);
  g.finish(true);assert.equal(g.getState().time.phase,1);
});

test('耗尽精力只返家结算一次，阵亡只能重开',()=>{
  const g=trip({energy:4});
  assert.throws(()=>g.fight('attack'));
  g.fight('guard');
  assert.equal(g.getState().activeAction,null);
  assert.equal(g.getState().time.phase,1);
  assert.throws(()=>g.finish());
  g.start('rest');g.finish();
  assert.equal(g.getState().player.stats.energy,36);
  const h=trip({health:3});
  h.fight('attack');
  assert.equal(h.getState().player.stats.health,0);
  assert.equal(h.getState().activeAction,null);
  assert.throws(()=>h.start('rest'));
  h.restart();assert.equal(h.getState().player.stats.health,100);
});

test('前三天每时段最多一次，第四天起最多两次，逃跑和读档不重置',()=>{
  for(const day of [1,3,4,15]){
    let g=trip({day});
    g.fight('flee');
    g=createActions({initial:parseSave(exportSave(g.getState())),combatRandom:()=>0,persist:()=>{}});
    for(let i=1;i<6;i++){
      g.step('market');
      if(day>3&&i===1)g.fight('flee');
      assert.equal(g.getState().activeAction.battle,undefined);
    }
    assert.equal(g.getState().activeAction.encounters,day<=3?1:2);
    g.finish(true);g.step('market');
    assert.ok(g.getState().activeAction.battle);
  }
});

test('手持物品换装、满包保护、战斗锁定及读档',()=>{
  const initial=createState();delete initial.player.hand;
  let g=createActions({initial,combatRandom:()=>0,persist:()=>{}});
  g.openRooms();g.searchRoom('living');g.equip('warehouse','bat');
  g.searchRoom('spare');g.searchRoom('kitchen');
  const saved=parseSave(exportSave(g.getState()));
  saved.inventory.backpack.water=10;
  g=createActions({initial:saved,combatRandom:()=>0,persist:()=>{}});
  assert.throws(()=>g.unequip('backpack'));
  g.equip('backpack','knife');
  assert.equal(g.getState().inventory.backpack.bat,1);
  assert.equal(g.getState().inventory.backpack.knife,undefined);
  assert.throws(()=>g.equip('backpack','water'));
  g.start('explore');
  assert.throws(()=>g.unequip('warehouse'));
  g.step('inn');
  assert.throws(()=>g.equip('backpack','bat'));
  g.fight('attack');assert.equal(g.getState().activeAction.battle.hp,4);
  g.fight('attack');assert.equal(g.getState().player.stats.health,97);
  g.finish();g.unequip('warehouse');
  assert.equal(g.getState().inventory.warehouse.knife,1);
  assert.equal(g.getState().player.hand,null);
});
