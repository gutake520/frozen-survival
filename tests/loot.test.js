import test from 'node:test';
import assert from 'node:assert/strict';
import { rollQuantity } from '../data/locations.js';
import { createState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { exportSave,parseSave } from '../storage/saves.js';

test('搜寻成功后单件、双件、三件分别占 45%、40%、15%',()=>{
  const counts=[0,0,0,0];
  for(let i=0;i<100;i++)counts[rollQuantity(i/100)]++;
  assert.deepEqual(counts,[0,45,40,15]);
});

test('首日电器行与旅馆可拾取木材，三次三件和额外收音机可存取，第四次不再出货',t=>{
  const initial=createState();
  initial.world.search.radioSite='inn';
  const g=createActions({initial,combatRandom:()=>1,persist:()=>{}});
  g.openRooms();
  g.searchRoom('spare');
  g.start('explore');
  t.mock.method(Math,'random',()=>0);
  for(let i=0;i<4;i++)g.step('inn');
  const saved=parseSave(exportSave(g.getState()));
  assert.equal(saved.world.search.ground.inn.length,10);
  assert.equal(saved.world.search.ground.inn.filter(id=>id==='radio').length,1);
  g.importSave(saved);
  for(let i=0;i<9;i++)g.pickup('inn','wood');
  g.pickup('inn','radio');
  g.step('electronics');
  g.pickup('electronics','wood');
  assert.equal(g.getState().inventory.backpack.wood,10);
  assert.deepEqual(g.getState().world.search.ground.electronics,['wood','wood']);
});
