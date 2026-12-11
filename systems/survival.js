export const SUPPLIES={
  food:{stat:'hunger',amount:12,label:'吃掉'},
  noodles:{stat:'hunger',amount:12,label:'吃掉'},
  water:{stat:'thirst',amount:15,label:'喝水'}
};
export function settleNeeds(stats,action){
  stats.hunger=Math.max(0,stats.hunger-8);
  stats.thirst=Math.max(0,stats.thirst-10);
  if(action==='rest')stats.energy=Math.min(100,stats.energy+15);
  const damage=(stats.hunger===0?5:0)+(stats.thirst===0?8:0);
  stats.health=Math.max(0,stats.health-damage);
  return damage;
}
