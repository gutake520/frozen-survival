import test from 'node:test';
import assert from 'node:assert/strict';
import { createActions } from '../core/actions.js';
import { createState } from '../core/state.js';
import { parseSave,exportSave } from '../storage/saves.js';
import { rollMedicine } from '../data/medicine.js';
import { rollLoot,LOCATIONS } from '../data/locations.js';

function setup(){
  const s=createState();
  s.opening.stage='done';
  s.player.pack='oldPack';
  s.shelter.indoorTemperature=12;
  s.heat.built=['heater','flue'];
  s.shelter.fuelHours=144;
  s.inventory.warehouse={food:15,water:15,medicine:1,kit:1,bandage:1,plaster:1,glucose:1,coldMed:1,feverMed:1,painkiller:2,gutMed:1};
  return s;
}
const game=(initial,healthRandom=()=>1)=>createActions({initial,healthRandom,combatRandom:()=>0,persist:()=>{}});
function turn(g,id='rest'){g.start(id);g.finish();}
function eat(g){for(const id of ['food','water'])g.consume('warehouse',id);}

test('旧档兼容，损坏的疾病状态被拒绝，诊所分配比例',()=>{
  const s=setup();delete s.health;
  const restored=parseSave(JSON.stringify(s));
  assert.equal(restored.health.illness,null);
  restored.health.stable=13;
  assert.throws(()=>parseSave(JSON.stringify(restored)));
  const totals={};
  for(let i=0;i<100;i++){const id=rollMedicine(i/100);totals[id]=(totals[id]||0)+1;}
  assert.deepEqual(totals,{plaster:20,bandage:25,kit:10,coldMed:15,feverMed:10,gutMed:10,glucose:5,painkiller:5});
  assert.ok(totals[rollLoot(LOCATIONS.find(l=>l.id==='hospital'))]);
});
test('用药不扣时段，旧药可用，满血和不对症不消耗，外出只用随身物资',()=>{
  const s=setup();s.player.stats.health=61;
  const g=game(s);
  for(const id of ['medicine','plaster','bandage','kit','glucose'])g.medicate('warehouse',id);
  assert.equal(g.getState().player.stats.health,100);
  assert.equal(g.getState().player.stats.energy,85);
  assert.equal(g.getState().time.phase,0);
  assert.throws(()=>g.medicate('warehouse','feverMed'));
  g.transfer('warehouse','painkiller',2);
  g.start('explore');
  assert.throws(()=>g.medicate('warehouse','painkiller'));
  g.medicate('backpack','painkiller');
  assert.throws(()=>g.medicate('backpack','painkiller'));
  g.step('inn');
  assert.throws(()=>g.medicate('backpack','painkiller'),/战斗/);
  g.fight('attack');assert.equal(g.getState().player.stats.health,98);
  g.fight('guard');assert.equal(g.getState().player.stats.health,97);
  g.fight('flee');g.finish();
  assert.equal(g.getState().health.painkiller,false);
});
test('休息看开始时室温及吃喝，不能靠恢复抵消冰冻伤害',()=>{
  for(const [room,hunger,thirst,hp] of [[1,30,30,95],[0,40,40,85],[12,29,50,90],[12,50,29,90]]){
    const s=setup();s.shelter.indoorTemperature=room;
    Object.assign(s.player.stats,{health:90,hunger,thirst});
    const g=game(s);turn(g);assert.equal(g.getState().player.stats.health,hp);
  }
});
test('低体温感冒概率，精力惩罚，最后一点精力仍能离开战斗',()=>{
  for(const [temp,roll,illness] of [[35.5,0,null],[35,.099,'cold'],[35,.1,null],[34,.299,'cold'],[34,.3,null]]){
    const s=setup();s.player.stats.temperature=temp;
    const g=game(s,()=>roll);turn(g);assert.equal(g.getState().health.illness,illness);
  }
  const s=setup();s.health.illness='cold';s.player.stats.energy=9;
  const g=game(s);g.start('explore');g.step('inn');g.fight('attack');
  assert.equal(g.getState().player.stats.energy,1);
  g.fight('guard');assert.equal(g.getState().activeAction,null);
  turn(g);assert.equal(g.getState().player.stats.energy,18);
  g.medicate('warehouse','coldMed');assert.equal(g.getState().health.illness,null);
});
test('感冒持续两天可恶化，正常体温连续八时段优先恢复',()=>{
  for(const t of [30,36.4]){
    const s=setup();s.health.illness='cold';s.player.stats.temperature=t;
    const g=game(s,()=>0);
    for(let i=0;i<8;i++){if(i%2===0)eat(g);turn(g);}
    assert.equal(g.getState().health.illness,t===30?'fever':null);
  }
});
test('发烧连续十二时段，跨日存档，每天吃喝，退烧前每次扣五点',()=>{
  const s=setup();s.health.illness='fever';
  let g=game(s);
  for(let i=0;i<12;i++){
    if(i%2===0)eat(g);
    if(i===5)g=game(parseSave(exportSave(g.getState())));
    turn(g,'build');
    if(i<11)assert.equal(g.getState().health.stable,i+1);
  }
  assert.equal(g.getState().player.stats.health,40);
  assert.equal(g.getState().health.illness,null);
});
test('低温外出、室温越界和当日漏喝水中断退烧，退烧药直接生效',()=>{
  for(const reason of ['outside','room','thirst']){
    const s=setup();s.health.illness='fever';s.health.stable=7;s.time.phase=3;
    s.heat.coat=s.heat.warmer=true;
    if(reason==='room'){s.shelter.indoorTemperature=10;s.shelter.fuelHours=0;s.heat.built=[];}
    const g=game(s);g.consume('warehouse','food');
    if(reason!=='thirst')g.consume('warehouse','water');
    turn(g,reason==='outside'?'explore':'rest');
    assert.equal(g.getState().health.stable,0);
    assert.equal(g.getState().health.ate,false);
    g.medicate('warehouse','feverMed');assert.equal(g.getState().health.illness,null);
  }
});
