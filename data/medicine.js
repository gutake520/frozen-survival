export const MEDS={
  plaster:{name:'创可贴',group:'外伤',stat:'health',amount:3,weight:20},
  bandage:{name:'绷带',group:'外伤',stat:'health',amount:8,weight:25},
  kit:{name:'急救包',group:'外伤',stat:'health',amount:20,weight:10},
  coldMed:{name:'感冒药',group:'疾病',cure:'cold',weight:15},
  feverMed:{name:'退烧药',group:'疾病',cure:'fever',weight:10},
  gutMed:{name:'止泻药',group:'疾病',cure:'diarrhea',weight:10},
  glucose:{name:'葡萄糖',group:'恢复',stat:'energy',amount:10,weight:5},
  painkiller:{name:'止痛药',group:'恢复',weight:5},
  medicine:{name:'药品',group:'外伤',stat:'health',amount:8,weight:0}
};
export const DISEASE={cold:'感冒',fever:'发烧',diarrhea:'腹泻'};
export const CARE={low:10,high:25,feverTurns:12,coldTurns:8,feverDamage:5,progression:0.2};
export function rollMedicine(roll=Math.random()){
  let limit=0;
  for(const [id,m] of Object.entries(MEDS)){
    limit+=m.weight;
    if(roll<limit/100)return id;
  }
}
