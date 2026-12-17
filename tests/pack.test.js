import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { exportSave, parseSave } from '../storage/saves.js';
import { capacity } from '../systems/inventory.js';
import { renderHome } from '../ui/pages/home.js';

const play=initial=>createActions({initial,persist:()=>{},healthRandom:()=>1});
test('开局仓库存放额外补给，可搭炉排烟并点火，不能重复领取',()=>{
  const g=play(createState());
  g.openRooms();
  for(const id of ['spare','living','bedroom','kitchen'])g.searchRoom(id);
  assert.deepEqual(g.getState().inventory.warehouse,{wood:2,material:2,water:1,warmer:1});
  assert.throws(()=>g.searchRoom('living'));
  g.start('explore');g.finish();
  g.start('build');g.step('heater');g.step('flue');g.finish();
  assert.match(renderHome(g.getState()),/data-cmd="use-heat" data-id="wood" data-from="warehouse"/);
  g.transfer('warehouse','wood',1);
  assert.match(renderHome(g.getState()),/data-cmd="use-heat" data-id="wood" data-from="backpack"/);
  g.useHeat('backpack','wood');
  assert.equal(g.getState().shelter.fuelHours,6);
  assert.throws(()=>g.useHeat('backpack','wood'));
});

test('新旧档拆解和跨容器缝补，14 格可保存，不能重复扩容',()=>{
  const s=createState();delete s.player.patched;
  s.player.pack='oldPack';s.inventory.backpack={coat:1};s.inventory.warehouse={coat:1,water:14};
  const g=play(s);
  g.dismantle('backpack');
  assert.throws(()=>g.patch());
  g.dismantle('warehouse');g.patch();
  assert.deepEqual(g.getState().inventory.backpack,{cotton:1});
  assert.equal(g.getState().inventory.warehouse.cotton,1);
  assert.equal(g.getState().inventory.warehouse.cloth,undefined);
  g.transfer('warehouse','water',13);
  assert.throws(()=>g.transfer('warehouse','water',1));
  const saved=parseSave(exportSave(g.getState()));
  assert.equal(capacity(saved,'backpack'),14);
  saved.inventory.warehouse.cloth=2;
  assert.throws(()=>play(saved).patch());
  saved.player.patched=2;
  assert.throws(()=>parseSave(JSON.stringify(saved)));
});

test('外出丢弃保护数量、收音机和仓库，满包拆解不会损失衣服',()=>{
  const s=createState();s.player.pack='oldPack';delete s.opening;
  s.inventory.backpack={water:10,coat:1,radio:1};s.inventory.warehouse={cloth:2};
  const g=play(s);g.start('explore');
  assert.throws(()=>g.dismantle('backpack'));
  assert.throws(()=>g.discard('warehouse','cloth',1));
  assert.throws(()=>g.patch());
  assert.throws(()=>g.discard('backpack','radio',1));
  for(const n of [0,-1,11,1.5])assert.throws(()=>g.discard('backpack','water',n));
  g.discard('backpack','water',2);g.dismantle('backpack');
  assert.deepEqual(g.getState().inventory.backpack,{water:8,radio:1,cloth:1,cotton:1});
});
