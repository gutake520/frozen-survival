import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { exportSave,parseSave } from '../storage/saves.js';
import { adopted,fed,missed } from '../systems/dog.js';
import { rollQuantity } from '../data/locations.js';
import { restDamage, warmth } from '../systems/heating.js';
import { renderHome } from '../ui/pages/home.js';
import { renderShelter } from '../ui/shelter.js';

function play(initial){
  return createActions({initial,persist:()=>{},healthRandom:()=>1,combatRandom:()=>1});
}
function trip(day=5){
  const s=createState();
  delete s.opening;
  s.time.day=day;s.player.pack='oldPack';
  s.player.stats.hunger=s.player.stats.thirst=100;
  s.heat.built=["heater","flue"];s.shelter.fuelHours=120;
  s.world.search.radioSite='market';
  const g=play(s);
  g.start('explore');g.step('market');
  return g;
}
test('第五天搜寻前遇见小狗，续档、拒绝或收留只结算一次',()=>{
  assert.equal(trip(4).getState().dog,undefined);
  const g=trip();
  assert.equal(g.getState().dog.status,'found');
  assert.throws(()=>g.finish());
  assert.throws(()=>g.chooseDog('  '));
  const resumed=play(parseSave(exportSave(g.getState())));
  resumed.chooseDog('<雪球>');
  assert.ok(fed(resumed.getState()));
  assert.deepEqual(resumed.getState().activeAction.steps,['market']);
  assert.throws(()=>resumed.chooseDog(null));
  resumed.finish();
  assert.match(renderHome(resumed.getState()),/&lt;雪球&gt;/);
  assert.throws(()=>resumed.feedDog());
  g.chooseDog(null);g.step('inn');
  assert.equal(g.getState().dog.status,'declined');
  assert.equal(g.getState().activeAction.steps.length,2);
});
test('三整天没喂才离开，最后一天补喂可重置计数',()=>{
  const g=trip();g.chooseDog('点点');g.finish();
  function until(day){
    while(g.getState().time.day<day){
      g.start('rest');g.finish();
    }
  }
  until(8);
  assert.equal(missed(g.getState()),2);
  const other=play(parseSave(exportSave(g.getState())));
  other.feedDog();
  assert.equal(missed(other.getState()),0);
  assert.ok(fed(other.getState()));
  assert.equal(other.getState().dog.gift,false);
  until(9);
  assert.equal(g.getState().dog.status,'gone');
  assert.match(renderHome(g.getState()),/爪印/);
  assert.throws(()=>g.feedDog());
});
test('跟随只提升三件率，狗粮额外掉落，未喂也可搜得，收音机不冲突',t=>{
  const counts=[0,0,0,0];
  for(let i=0;i<100;i++)counts[rollQuantity(i/100,true)]++;
  assert.deepEqual(counts,[0,40,40,20]);
  t.mock.method(Math,'random',()=>0);
  const g=trip();g.chooseDog('阿福');
  g.step('market');g.step('market');g.step('market');
  const s=parseSave(exportSave(g.getState()));
  assert.equal(s.world.search.ground.market.length,13);
  g.pickup('market','dogFood');g.finish();
  const next=structuredClone(g.getState());next.time.day++;next.dog.gift=false;
  const h=play(next);
  assert.ok(adopted(next)&&!fed(next));
  h.start('explore');h.step('inn');
  assert.ok(h.getState().world.search.ground.inn.includes('dogFood'));
  h.finish();h.feedDog();
  assert.equal(h.getState().inventory.backpack.dogFood,undefined);
  assert.ok(fed(h.getState()));
  assert.match(renderShelter(h.getState()),/fs-pup-room/);
});
test('旧档穿衣兼容，最多两件，厚被子只在休息时抵御寒冷',()=>{
  const s=createState();delete s.opening;delete s.heat.secondCoat;delete s.heat.quilt;
  s.player.pack='oldPack';s.heat.coat=true;s.shelter.indoorTemperature=-8;
  s.inventory.warehouse={coat:2,cloth:1,cotton:2};s.inventory.backpack={cloth:1};
  const g=play(s);
  g.useHeat('warehouse','coat');
  assert.equal(warmth(g.getState().heat),5);
  assert.throws(()=>g.useHeat('warehouse','coat'));
  g.removeCoat();assert.equal(warmth(g.getState().heat),3);
  g.removeCoat();assert.equal(g.getState().inventory.warehouse.coat,3);
  assert.equal(restDamage(g.getState()),5);
  g.quilt();assert.throws(()=>g.quilt());
  assert.equal(restDamage(g.getState()),0);
  g.start('rest');g.finish();
  assert.equal(g.getState().player.stats.health,100);
  assert.equal(g.getState().player.stats.temperature,36.4);
  assert.equal(restDamage(g.getState()),5);
  assert.equal(parseSave(exportSave(g.getState())).heat.quilt,true);
});
