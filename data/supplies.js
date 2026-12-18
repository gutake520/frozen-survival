const meal=(group,amount,energy)=>({group,stat:'hunger',amount,energy,label:'吃掉'});
export const SUPPLIES={
  potato:meal('薯类',16,4),
  sweetPotato:meal('薯类',18,5),
  noodles:meal('速食',20,6),
  luncheonMeat:meal('罐头',26,8),
  food:meal('旧存粮',18,6),
  water:{group:'饮水',stat:'thirst',amount:20,energy:2,label:'喝水'}
};
export const supplyStat=id=>SUPPLIES[id].stat==='hunger'?'饱腹':'水分';
