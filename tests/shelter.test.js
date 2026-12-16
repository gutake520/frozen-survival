import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../core/state.js';
import { renderShelter } from '../ui/shelter.js';
import { renderHome } from '../ui/pages/home.js';

test('室内像素画按天气时段变化，切换场景不改存档',()=>{
  const s=createState(), before=structuredClone(s);
  const first=renderHome(s);
  assert.match(first,/fs-pixel-home/);
  assert.doesNotMatch(first,/fs-flakes/);
  assert.deepEqual(s,before);
  const scenes=new Set();
  for(const type of ['阴天','晴天','小雪','中雪','大雪']){
    s.world.forecast[0].type=type;
    for(let i=0;i<4;i++){
      s.time.phase=i;
      const art=renderShelter(s);
      assert.equal(art.includes('fs-flakes'),type.endsWith('雪'));
      scenes.add(art);
    }
  }
  assert.equal(scenes.size,20);
  s.activeAction={id:'explore',steps:[]};
  assert.doesNotMatch(renderHome(s),/fs-pixel-home/);
});
test('设施、物资和收音机随存档变化，有炉且有燃料才生火',()=>{
  const s=createState(), original=renderShelter(s);
  for(const id of ['heater','flue','window','door','wall']){
    const previous=renderShelter(s);
    s.heat.built.push(id);
    assert.notEqual(renderShelter(s),previous);
  }
  assert.doesNotMatch(renderShelter(s),/fs-fire/);
  s.shelter.fuelHours=6;
  assert.match(renderShelter(s),/fs-fire/);
  s.world.radioFound=true;
  assert.match(renderShelter(s),/有收音机/);
  for(const id of ['wood','noodles']){
    const previous=renderShelter(s);
    s.inventory.warehouse[id]=1;
    assert.notEqual(renderShelter(s),previous);
  }
  assert.equal(renderShelter(createState()),original);
});
