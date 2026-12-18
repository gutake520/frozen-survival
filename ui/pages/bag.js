import { handRow,equipButton } from '../equipment.js';
import { MEDS } from '../../data/medicine.js';
import { effect } from './health.js';

import { FUEL_HOURS } from '../../systems/heating.js';
import { SUPPLIES,supplyStat } from '../../data/supplies.js';
import { ITEMS, PACKS } from '../../data/items.js';
import { inventoryUsed, capacity } from '../../systems/inventory.js';
import { card, button, tabs } from '../components.js';
import { icon } from '../icons.js';

function itemRow(s,box,id,n,outside){
  const item=ITEMS[id], transfer=!outside && s.player.pack;
  const from='data-from="'+box+'"';
  const actions=[equipButton(s,id,box)];
  if(MEDS[id])actions.push(button('使用','medicate',id,from));
  if(id==='coat'){
    if(!s.heat.secondCoat)actions.push(button(s.heat.coat?'叠穿':'穿上','use-heat',id,from));
    actions.push(button('拆解','dismantle',id,from));
  }
  if(id==='warmer')actions.push(button('贴上','use-heat',id,from));
  if(!outside && Object.hasOwn(FUEL_HOURS,id) && s.heat.built.includes('heater'))
    actions.push(button('添燃料','use-heat',id,from));
  if(SUPPLIES[id])actions.push(button(SUPPLIES[id].label,'consume',id,from));
  const controls=[];
  if(id!=='radio')controls.push(button('丢弃','discard',id,from));
  if(transfer||n>1)controls.push(`<input aria-label="${item.name}操作数量" type="number" min="1" max="${n}" value="1" inputmode="numeric">`);
  if(transfer)controls.push(button(box==='warehouse'?'取出':'存入','transfer',id,from));
  return `<div class="fs-option fs-inventory-row" data-item-row>
    ${icon(['coat','radio'].includes(id)?id:item.icon)}
    <span><strong>${item.name}</strong><small>数量：${n}${SUPPLIES[id]?' · '+SUPPLIES[id].group+'<br>'+supplyStat(id)+' +'+SUPPLIES[id].amount+' · 精力 +'+SUPPLIES[id].energy:''}${MEDS[id]?' · '+effect(id):''}${item.attack?' · 攻击 +'+item.attack:''}</small></span>
    ${actions.join('')}${controls.length?'<div class="fs-item-controls">'+controls.join('')+'</div>':''}</div>`;
}

function patchControls(s,outside){
  if(s.player.pack!=='oldPack')return '';
  if(s.player.patched)return '<p>旧背包已打补丁 · 容量 +2 格</p>';
  if(outside)return '<p>回避难所可用 2 份布给旧背包打补丁。</p>';
  const count=(s.inventory.backpack.cloth||0)+(s.inventory.warehouse.cloth||0);
  return '<div class="fs-pack-patch"><small>布 '+count+'/2 · 仓库和背包合计，仅可缝补一次</small>'+
    button('旧背包打补丁 · +2 格','patch','',count<2?'disabled':'')+'</div>';
}

function quiltControls(s){
  if(s.heat.quilt)return '<p>厚被子已铺好 · 休息抗寒 +3</p>';
  const count=id=>(s.inventory.warehouse[id]||0)+(s.inventory.backpack[id]||0);
  const a=count('cloth'),b=count('cotton');
  return '<div class="fs-pack-patch"><small>布 '+a+'/2 · 棉花 '+b+'/2 · 休息抗寒 +3</small>'+
    button('缝制厚被子','quilt','',a<2||b<2?'disabled':'')+'</div>';
}
export function renderBag(s,selected){
  const outside=s.activeAction?.id==='explore', box=outside?'backpack':selected, inv=s.inventory[box];
  const nav=tabs([['warehouse','避难所仓库'],['backpack','随身背包']],box,'bag-tab');
  if(!s.player.pack && box==='backpack')return handRow(s,'warehouse')+(outside?'':nav)+card('随身背包未解锁','回家搜寻次卧可以找到旧背包。');
  const used=inventoryUsed(inv),max=capacity(s,box);
  const rank=id=>SUPPLIES[id]?Object.keys(SUPPLIES).indexOf(id):Infinity;
  const rows=Object.entries(inv).sort(([a],[b])=>rank(a)-rank(b)).map(([id,n])=>itemRow(s,box,id,n,outside)).join('');
  return nav+handRow(s,box)+(s.heat.coat?button(s.heat.secondCoat?'脱下一件 · 已穿 2 件':'脱下厚衣服','remove-coat'):'')+
    (outside?'<p class="fs-demo-note">外出期间仅可整理随身物资。</p>':'')+
    card(box==='warehouse'?'避难所仓库':PACKS[s.player.pack].name,`
    <div class="fs-capacity"><span>容量</span><b>${used} / ${max}</b></div>
    <div class="fs-meter"><i style="width:${used/max*100}%"></i></div>
    ${patchControls(s,outside)}${outside?'':quiltControls(s)}
    <div class="fs-option-list">${rows||'<p class="fs-empty">当前没有物资。</p>'}</div>`);
}
