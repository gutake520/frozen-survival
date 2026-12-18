import { rollMedicine } from './medicine.js';
export const DISTRICTS=['槐井里','望春街','白石坡','北堰','钟楼巷','三岔口'];
export const LOCATIONS=[
  {id:'residential',district:0,name:'三号楼',description:'楼道里几扇门虚掩着。',loot:['coat','material']},
  {id:'market',district:0,name:'福来杂货铺',description:'柜台后还留着几排货架。',loot:['water','food']},
  {id:'hospital',district:0,name:'春生诊所',description:'配药室的抽屉散落在地上。',loot:['medicine']},
  {id:'mall',district:1,name:'新春百货',description:'积雪压弯了春季大促的招牌。',loot:['food','food','food','food','water','coat','coat']},
  {id:'electronics',district:1,name:'永明电器行',description:'柜台上摞着断电的旧机器。',loot:['material']},
  {id:'inn',district:1,name:'顺和旅馆',description:'值班室后面是一排客房。',loot:['water','water','water','water','food','coat','coat']}
];
export const RADIO_SITES=['residential','market','electronics','inn'];

export const SEARCH_CHANCES=[0.9,0.6,0.3];
export const MAX_GROUND_ITEMS=SEARCH_CHANCES.length*4+1; // 每次至多三件和一份额外狗粮，另加唯一收音机
export function rollQuantity(roll=Math.random(),withDog=false){
  return roll<(withDog?0.20:0.15)?3:roll<(withDog?0.60:0.55)?2:1;
}

// 先判定食物是否掉落，再按地点选择品种，不挤占净水等物资。
const FOOD_POOLS={
  market:['potato','potato','sweetPotato','sweetPotato','noodles','luncheonMeat'],
  mall:['potato','sweetPotato','noodles','noodles','luncheonMeat','luncheonMeat'],
  inn:['potato','sweetPotato','noodles','noodles','noodles','luncheonMeat']
};
const WINTER_LOOT={residential:[30,10,5],market:[10,15,5],mall:[5,25,0],electronics:[35,0,0],inn:[30,0,0]};
export function rollLoot(location){
  if(location.id==='hospital'||(location.id==='residential' && Math.random()<0.1))return rollMedicine();
  const weights=WINTER_LOOT[location.id];
  if(weights){
    const [wood,warmer,coal]=weights,roll=Math.random()*100;
    if(roll<wood)return 'wood';
    if(roll<wood+warmer)return 'warmer';
    if(roll<wood+warmer+coal)return 'coal';
  }
  const item=location.loot[Math.floor(Math.random()*location.loot.length)];
  if(item!=='food')return item;
  const foods=FOOD_POOLS[location.id];
  return foods[Math.floor(Math.random()*foods.length)];
}
