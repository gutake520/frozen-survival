import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { channel } from '../systems/radio.js';
import { parseSave,exportSave } from '../storage/saves.js';

test('旧档首次开机后能调遍五个频道，预报频率跨存档读写保留，调频不消耗行动',()=>{
  const initial=createState();
  delete initial.opening;
  initial.world.radioFound=true;
  const game=createActions({initial,persist:()=>{}});
  assert.equal(game.getState().world.radio.intro,true);
  assert.throws(()=>game.tune('next'));
  game.tune('start');
  assert.throws(()=>game.tune('weather'));
  const heard=new Set();
  for(let i=0;i<5;i++)heard.add(channel(game.tune('next').world.radio));
  assert.deepEqual(heard,new Set(['weather','music','voice','static','silence']));
  const saved=parseSave(exportSave(game.getState()));
  assert.equal(saved.world.radio.intro,false);
  assert.deepEqual(saved.world.radio,game.getState().world.radio);
  const resumed=createActions({initial:saved,persist:()=>{}});
  assert.equal(channel(resumed.tune('weather').world.radio),'weather');
  assert.equal(channel(resumed.tune('prev').world.radio),'voice');
  assert.deepEqual(resumed.getState().time,initial.time);
  assert.deepEqual(resumed.getState().player.stats,initial.player.stats);
});

test('没有收音机不能调频，越界频率无法导入',()=>{
  const initial=createState();
  assert.throws(()=>createActions({initial,persist:()=>{}}).tune('start'));
  initial.world.radioFound=true;
  initial.world.radio={dial:5,weather:0,known:false,intro:true};
  assert.throws(()=>parseSave(JSON.stringify(initial)));
});
