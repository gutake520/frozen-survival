import { meet,chooseDog,feed,dawn } from '../systems/dog.js';
import { createRadio,tune } from '../systems/radio.js';
import { validLook } from '../data/appearance.js';
import { changeHand } from '../systems/equipment.js';
import { useMedicine } from '../systems/actions/treat.js';
import { restBonus, settleHealth } from '../systems/health.js';
import { addLog, createState, validateState } from './state.js';
import { advancePhase } from './time.js';
import { getAction } from '../systems/actions/index.js';
import { transferItem, removeItem, dismantleCoat, patchPack } from '../systems/inventory.js';

import { ROOMS } from '../data/rooms.js';
import { inventoryUsed, capacity } from '../systems/inventory.js';

import { LOCATIONS } from '../data/locations.js';
import { search,takeTurn } from '../systems/actions/combat.js';
import { nextDay } from '../systems/weather.js';
import { SUPPLIES, settleNeeds } from '../systems/survival.js';
import { PROJECTS,construct,sewQuilt,FUEL_HOURS,settleHeat } from '../systems/heating.js';
// 唯一写状态入口：检查 -> 保存 -> 发布；保存失败不会提交内存变更。
export function createActions({ initial, persist, onChange, combatRandom=Math.random, healthRandom=Math.random }) {
  let state=validateState(initial);
  function replace(next) {
    const draft=structuredClone(next);
    draft.updatedAt=Date.now();
    validateState(draft);
    persist(draft);
    state=draft;
    onChange?.(state);
    return state;
  }
  function finishAction(s,keepSearching){
      const active=s.activeAction;
      if(!active)throw new Error('当前没有行动。');
      const action=getAction(active.id);
      const details=active.steps.map(id=>action.options.find(o=>o.id===id).name).join('、');
      addLog(s,`完成${action.name}${details?'：'+details:''}。`);
      if(keepSearching && (active.id!=='explore'||active.steps.length!==6))throw new Error('搜满六次才能继续下一时段。');
      const before=s.shelter.indoorTemperature;
      const stats=s.player.stats;
      if(active.id==='rest'){
        const bonus=restBonus(s);
        const gain=Math.min(100-stats.health,bonus.health);
        stats.energy=Math.min(100,stats.energy+bonus.energy);
        stats.health+=gain;
        if(gain)addLog(s,'休息恢复生命 +'+gain+'。');
      }
      const damage=settleNeeds(stats,s.health.diarrhea);
      if(damage)addLog(s,'饥渴损耗：生命 −'+damage+'。');
      for(const event of settleHeat(s,active.id))addLog(s,event);
      if(stats.health)for(const event of settleHealth(s,before,active.id==='explore',healthRandom))addLog(s,event);
      if(s.player.stats.health===0){s.activeAction=null;return;}
      s.activeAction=keepSearching?{id:'explore',steps:[]}:null;
      advancePhase(s.time);
      if(s.time.phase===0){
        nextDay(s.world);
        if(dawn(s))addLog(s,s.dog.name+'离开了。雪地里只剩一串渐渐消失的爪印。');
      }
  }
  function update(fn,allowExhausted=false,inBattle=false,choosing=false){
    if(state.dog?.status==='found'&&!choosing)throw new Error('请先决定是否收留小狗。');
    if(state.activeAction?.battle && !inBattle)throw new Error("请先结束战斗。");
    if(state.player.stats.health<=0)throw new Error('本次生存已结束。');
    if(!allowExhausted && state.player.stats.energy<=0)throw new Error('精力耗尽，请回避难所休息。');
    const draft=structuredClone(state);
    fn(draft);
    return replace(draft);
  }
  return {
    getState:()=>state,
    rename(name){return update(s=>{
      if(typeof name!=='string'||!name.trim())throw new Error('请先输入名字。');
      if(name.trim().length>60)throw new Error('名字太长了。');
      s.player.name=name.trim();
    });},
    setLook(look){return update(s=>{
      if(!validLook(look))throw new Error('形象选项无效。');
      s.player.look={...look};
    });},
    openRooms(){return update(s=>{
      if(s.opening?.stage!=='story')throw new Error('序章已经读过。');
      s.opening.stage='rooms';
    });},
    searchRoom(id){return update(s=>{
      if(!s.opening || s.opening.stage==='story' || s.activeAction || !Object.hasOwn(ROOMS,id))throw new Error('当前不能搜寻房间。');
      if(s.opening.searched.includes(id))throw new Error('这个房间已经搜过。');
      const room=ROOMS[id];
      if(room.pack && !s.player.pack)s.player.pack=room.pack;
      const box=s.player.pack?'backpack':'warehouse';
      const bag=s.inventory[box];
      if(inventoryUsed(bag)+room.loot.length>capacity(s,box))throw new Error('空间不足，请先整理物资。');
      for(const item of room.loot)bag[item]=(bag[item]||0)+1;
      const store=s.inventory.warehouse;
      for(const [item,n] of Object.entries(room.stash||{})){
        if(inventoryUsed(store)+n>capacity(s,'warehouse'))throw new Error('请先腾出仓库空间。');
        store[item]=(store[item]||0)+n;
      }
      s.opening.searched.push(id);
      addLog(s,'搜寻了'+room.name+'。');
    });},
    start(id){return update(s=>{
      if(s.activeAction)throw new Error('请先结束当前行动。');
      if(!getAction(id))throw new Error('未知行动。');
      if(s.opening && s.opening.stage!=='done'){
        if(s.opening.stage!=='rooms'||id!=='explore')throw new Error('请先完成开场。');
        s.opening.stage='done';
      }
      s.activeAction={id,steps:[]};
    },id==='rest');},
    step(id){return update(s=>{
      const active=s.activeAction, action=getAction(active?.id);
      const option=action?.options.find(o=>o.id===id);
      if(option && active.id==='explore'){
        if(active.steps.length>=6)throw new Error('请选择继续搜寻或返回避难所。');
        if(!meet(s,id))search(s,id,combatRandom);
        return;
      }
      if(!option || active.steps.includes(id))throw new Error('该操作不可用或已经记录。');
      if(Object.hasOwn(PROJECTS,id))construct(s,id);
      active.steps.push(id);
    });},
    chooseDog(name){return update(s=>{
      const site=chooseDog(s,name);
      addLog(s,name===null?'你轻轻放下纸箱盖，继续赶路。':'你给小狗取名叫'+s.dog.name+'，喂了它一份狗粮。');
      search(s,site,combatRandom);
    },false,false,true);},
    feedDog(){return update(s=>{feed(s);addLog(s,s.dog.name+'舔干净了碗，叼着牵引绳等你出门。');});},
    fight(move){return update(s=>{
      const result=takeTurn(s,move,combatRandom);
      if(result)addLog(s,result);
      if(s.activeAction && !s.player.stats.energy)finishAction(s,false);
    },false,true);},
    equip(box,id){return update(s=>changeHand(s,box,id));},
    unequip(box){return update(s=>changeHand(s,box,null));},
    quilt(){return update(sewQuilt);},
    useHeat(box,id){return update(s=>{
      const outside=s.activeAction?.id==='explore';
      if(!['backpack','warehouse'].includes(box)||outside && box!=='backpack'||!s.inventory[box][id])throw new Error('当前无法使用这件物资。');
      if(id==='coat'&&s.heat.coat){
        if(s.heat.secondCoat)throw new Error('最多叠穿两件厚衣服。');
        s.heat.secondCoat=true;
      }else if(id==='coat'||id==='warmer'){
        if(s.heat[id])throw new Error('已经在使用。');
        s.heat[id]=true;
      }else{
        if(outside||!Object.hasOwn(FUEL_HOURS,id)||!s.heat.built.includes('heater'))throw new Error('请先回家搭建炉子。');
        s.shelter.fuelHours+=FUEL_HOURS[id];
      }
      if(--s.inventory[box][id]===0)delete s.inventory[box][id];
    });},
    removeCoat(){return update(s=>{
      if(!s.heat.coat)throw new Error('没有穿厚衣服。');
      const box=s.activeAction?.id==='explore'?'backpack':'warehouse';
      if(inventoryUsed(s.inventory[box])>=capacity(s,box))throw new Error('没有空间收起衣服。');
      if(s.heat.secondCoat)s.heat.secondCoat=false;
      else s.heat.coat=false;
      s.inventory[box].coat=(s.inventory[box].coat||0)+1;
    });},
    medicate(box,id){return update(s=>addLog(s,useMedicine(s,box,id)));},
    consume(box,id){return update(s=>{
      const supply=SUPPLIES[id];
      if(!Object.hasOwn(SUPPLIES,id)||!['warehouse','backpack'].includes(box)||!s.inventory[box][id])throw new Error('没有可用的补给。');
      if(s.activeAction?.id==='explore' && box!=='backpack')throw new Error('外出只能使用随身物资。');
      const stats=s.player.stats;
      if(stats[supply.stat]>=100)throw new Error('当前状态已满。');
      if(supply.stat==='hunger')s.health.ate=true;
      if(supply.stat==='thirst')s.health.drank=true;
      stats[supply.stat]=Math.min(100,stats[supply.stat]+supply.amount);
      stats.energy=Math.min(100,stats.energy+supply.energy);
      if(--s.inventory[box][id]===0)delete s.inventory[box][id];
    });},
    tune(move){return update(s=>tune(s,move));},
    pickup(id,item){return update(s=>{
      const pile=s.world.search.ground[id];
      if(s.activeAction?.id!=='explore'||!LOCATIONS.some(l=>l.id===id)||!pile?.includes(item))throw new Error('这里没有这件物资。');
      const bag=s.inventory.backpack;
      if(!s.player.pack)throw new Error('没有背包，您无法带回物品。');
      if(inventoryUsed(bag)>=capacity(s,'backpack'))throw new Error('随身背包已满。');
      pile.splice(pile.indexOf(item),1);
      bag[item]=(bag[item]||0)+1;
      if(item==='radio'){
        if(s.world.radioFound)throw new Error('已经有一台收音机。');
        s.world.radioFound=true;
        s.world.radio=createRadio();
      }
    });},
    finish(keepSearching=false){return update(s=>{
      finishAction(s,keepSearching);
    },!keepSearching);},
    cancel(){return update(s=>{if(!s.activeAction || s.activeAction.steps.length)throw new Error('已有行动记录，请正常结束。');s.activeAction=null;});},
    discard(box,id,n){return update(s=>removeItem(s,box,id,n));},
    dismantle(box){return update(s=>dismantleCoat(s,box));},
    patch(){return update(patchPack);},
    transfer(from,id,n){return update(s=>transferItem(s,from,id,n));},
    save(){return replace(state);},
    importSave(next){return replace(validateState(next));},
    restart(){return replace(createState());}
  };
}
