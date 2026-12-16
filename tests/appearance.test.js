import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultLook,options } from '../data/appearance.js';
import { portrait } from '../ui/portrait.js';
import { createState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { parseSave,exportSave,slotKey,writeSave } from '../storage/saves.js';

test('十款发型、六套衣服和各个色号、嘴型都能独立显示',()=>{
  assert.equal(options.hair.length,10);
  assert.equal(options.outfit.length,6);
  for(const [field,list] of Object.entries(options)){
    const drawings=list.map((_,index)=>portrait({...defaultLook(),[field]:index}));
    assert.equal(new Set(drawings).size,list.length);
    for(const svg of drawings)assert.doesNotMatch(svg,/undefined|NaN/);
  }
});

test('旧存档自动补全，形象按存档独立保存，外观无生存消耗',()=>{
  const initial=createState();delete initial.player.look;
  const old=parseSave(JSON.stringify(initial));
  assert.deepEqual(old.player.look,defaultLook());
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  writeSave(storage,createState(),null,2);
  const g=createActions({initial:old,persist:s=>writeSave(storage,s,null,1)});
  const look={hair:9,tint:5,eye:3,mouth:3,outfit:2};
  g.setLook(look);
  const s=parseSave(storage.getItem(slotKey(1)));
  assert.deepEqual(s.player.look,look);
  assert.deepEqual(parseSave(exportSave(s)).player.look,look);
  assert.deepEqual(parseSave(storage.getItem(slotKey(2))).player.look,defaultLook());
  for(const key of ['heat','inventory','time','opening'])assert.deepEqual(s[key],old[key]);
  assert.deepEqual(s.player.stats,old.player.stats);
});

test('形象索引越界或字段缺失时拒绝导入和保存',()=>{
  const initial=createState();
  const g=createActions({initial,persist:()=>assert.fail()});
  for(const look of [null,{}, {...defaultLook(),hair:10},{...defaultLook(),outfit:-1},{...defaultLook(),eye:'0'}]){
    assert.throws(()=>g.setLook(look));
    assert.throws(()=>parseSave(JSON.stringify({...initial,player:{...initial.player,look}})));
  }
});
