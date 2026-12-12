import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { outsideTemp } from '../systems/weather.js';
import { parseSave, exportSave } from '../storage/saves.js';
import { renderStory } from '../ui/pages/rooms.js';

test('开局雪停，白天气温存档不随时段叠减，次日兑现预报',()=>{
  const initial=createState();
  assert.deepEqual(initial.world.forecast[0],{type:'阴天',temp:-20});
  assert.match(renderStory(initial.world.forecast[0].type),/雪停了/);
  assert.doesNotMatch(renderStory('中雪'),/雪停了/);
  const tomorrow={...initial.world.forecast[1]};
  initial.opening.stage='done';
  const g=createActions({initial,persist:()=>{}});
  for(const t of [-20,-20,-23,-28]){
    assert.equal(outsideTemp(parseSave(exportSave(g.getState()))),t);
    g.start('rest');g.finish();
  }
  assert.deepEqual(g.getState().world.forecast[0],tomorrow);
  assert.equal(outsideTemp(g.getState()),tomorrow.temp);
  g.restart();assert.equal(outsideTemp(g.getState()),-20);
});
test('午夜外出按降温后温度结算体温',()=>{
  const initial=createState();
  initial.time.phase=3;
  initial.opening.stage='done';
  const g=createActions({initial,persist:()=>{}});
  g.start('explore');g.finish();
  assert.equal(g.getState().player.stats.temperature,35);
});
