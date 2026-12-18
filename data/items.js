import { MEDS } from './medicine.js';
export const ITEMS = {
  dogFood:{name:'狗粮',icon:'dogFood'},
  cloth:{name:'布',icon:'cloth'},
  cotton:{name:'棉花',icon:'cotton'},
  wood:{name:'木材',icon:'wood',category:'material'},
  coal:{name:'煤炭',icon:'fuel',category:'fuel'},
  warmer:{name:'暖宝宝',icon:'bag'},
  radio:{name:'收音机',icon:'bag'},
  coat:{ name:'厚衣服', icon:'bag' },

  bat:{ name:'棒球棒', icon:'tools', attack:3 },
  knife:{ name:'菜刀', icon:'tools', attack:3 },
  potato:{name:'土豆',icon:'potato',category:'food'},
  sweetPotato:{name:'红薯',icon:'sweetPotato',category:'food'},
  noodles:{name:'方便面',icon:'noodles',category:'food'},
  luncheonMeat:{name:'午餐肉罐头',icon:'luncheonMeat',category:'food'},
  food: { name:'食物', icon:'food', category:'food' },
  water: { name:'净水', icon:'water' },
  fuel: { name:'燃料', icon:'fuel' },
  material: { name:'建材', icon:'material' },
  ...Object.fromEntries(Object.entries(MEDS).map(([id,m])=>[id,{name:m.name,icon:'medical',category:'medicine'}]))
};
export const PACKS={oldPack:{name:'旧背包',capacity:12}};
export const INITIAL_INVENTORY = { warehouse:{}, backpack:{} };
