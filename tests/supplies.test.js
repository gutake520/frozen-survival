import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../core/state.js';
import { createActions } from '../core/actions.js';
import { parseSave,exportSave } from '../storage/saves.js';
import { LOCATIONS,rollLoot } from '../data/locations.js';
import { renderHome } from '../ui/pages/home.js';
import { renderBag } from '../ui/pages/bag.js';

test('各类食物及旧存粮都能计入储备、读档、增加饱腹与精力，净水增加水分',()=>{
  for(const [id,amount,energy] of [['potato',16,4],['sweetPotato',18,5],['noodles',20,6],['luncheonMeat',26,8],['food',18,6],['water',20,2]]){
    const s=createState();delete s.opening;s.player.pack='oldPack';
    s.inventory.backpack[id]=1;s.inventory.warehouse[id]=2;
    const g=createActions({initial:parseSave(exportSave(s)),persist:()=>{}});
    const drink=id==='water';
    assert.ok(renderHome(s).includes((drink?'净水':'食物')+'</span><b>3</b>'));
    assert.ok(renderBag(s,'backpack').includes((drink?'水分':'饱腹')+' +'+amount));
    g.start('explore');const after=g.consume('backpack',id);
    assert.equal(after.player.stats.energy,75+energy);
    assert.equal(after.player.stats.hunger,55+(drink?0:amount));
    assert.equal(after.player.stats.thirst,60+(drink?amount:0));
    assert.equal(after.inventory.backpack[id],undefined);
    assert.equal(after.time.phase,0);
    assert.ok(drink?after.health.drank:after.health.ate);
  }
});
test('三个补给点都能出四种食物，净水掉落位置不变',t=>{
  let rolls;
  t.mock.method(Math,'random',()=>rolls.shift());
  for(const loc of LOCATIONS.filter(l=>l.loot.includes('food'))){
    const pick=(item,r)=>{rolls=[0.99,(loc.loot.indexOf(item)+0.5)/loc.loot.length,r];return rollLoot(loc);};
    assert.equal(pick('water',0),'water');
    assert.deepEqual(new Set(Array.from({length:6},(_,i)=>pick('food',(i+.5)/6))),new Set(['potato','sweetPotato','noodles','luncheonMeat']));
  }
});
