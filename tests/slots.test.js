import test from 'node:test';
import assert from 'node:assert/strict';
import { createActions } from '../core/actions.js';
import { createState } from '../core/state.js';
import { slotKey,slotSnapshot,deleteSlot,writeSave,parseSave } from '../storage/saves.js';
import { renderPerson } from '../ui/pages/person.js';

test('改名字去除首尾空格，拒绝空白，转义显示且不消耗时段',()=>{
  const g=createActions({initial:createState(),persist:()=>{}});
  g.openRooms();
  g.rename('  言一<雪>  ');
  assert.throws(()=>g.rename('  '));
  assert.equal(g.getState().player.name,'言一<雪>');
  assert.match(renderPerson(g.getState(),'self'),/言一&lt;雪&gt;/);
  assert.equal(g.getState().time.phase,0);
});
test('删除只影响目标档，拒绝删除已变化的档位',()=>{
  const m=new Map();
  const store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
  const state=createState();
  const raw=writeSave(store,state,null,1);
  writeSave(store,state,null,5);
  const old=slotSnapshot(store,5);
  state.player.name='言一';
  writeSave(store,state,old.raw,5);
  assert.throws(()=>deleteSlot(store,5,old.raw));
  const now=slotSnapshot(store,5);
  assert.match(now.summary,/言一/);
  deleteSlot(store,5,now.raw);
  assert.equal(slotSnapshot(store,5).summary,'空档');
  assert.equal(store.getItem(slotKey(1)),raw);
  assert.throws(()=>writeSave(store,parseSave(now.raw),now.raw,5));
  assert.throws(()=>deleteSlot(store,0,raw));
});
