export const SUPPLIES={
  food:{stat:'hunger',amount:12,energy:6,label:'吃掉'},
  noodles:{stat:'hunger',amount:12,energy:6,label:'吃掉'},
  water:{stat:'thirst',amount:15,energy:2,label:'喝水'}
};
export function settleNeeds(stats,diarrhea){
  stats.hunger=Math.max(0,stats.hunger-8);
  stats.thirst=Math.max(0,stats.thirst-(diarrhea?20:10));

  const damage=(stats.hunger===0?5:0)+(stats.thirst===0?8:0);
  stats.health=Math.max(0,stats.health-damage);
  return damage;
}
