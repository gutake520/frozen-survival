// Stable indexes are stored in saves. Append new options at the end.
export const hairColors=[
  ['墨黑','191a2e','30304a','515275'],['栗棕','4a2a36','895046','c68060'],
  ['亚麻金','87523e','e5a858','ffe599'],['银白','707595','c8d2e5','fff8f0'],
  ['浆果红','602036','b43a50','f88277'],['樱粉','8e4866','e482a0','ffbad2'],
  ['雾蓝','354365','6285ac','acdced'],['松绿','234549','408077','7ed0b8'],
  ['藤紫','473066','9169b7','d5b0fc'],['橘茶','853936','db673b','ffb46a']
];
export const eyes=[
  ['深棕','542f30','995039'],['琥珀','af5c24','ffc642'],['浅蓝','296ba9','6de1ff'],
  ['翡翠','117260','4ce2a1'],['紫罗兰','7747b3','c5a0fd'],['玫红','b13251','ff849b'],
  ['灰银','606883','bacadc'],['靛青','35328e','7573ef'],['墨黑','171927','444765'],['青柠','63751c','bbdc52']
];
export const options={
  hair:['碎短发','侧分','寸头','中分','小狼尾','波波头','长直发','双马尾','丸子头','侧麻花'],
  tint:hairColors.map(c=>c[0]), eye:eyes.map(c=>c[0]),
  mouth:['浅笑','平静','微张','猫猫嘴','不悦','露齿笑'],
  outfit:['飞行夹克','高领大衣','连帽衫','蝴蝶结','雪绒斗篷','背带裙']
};
export const defaultLook=()=>({hair:0,tint:1,eye:2,mouth:0,outfit:0});
export function validLook(v){
  return !!v && typeof v==='object' && !Array.isArray(v) &&
    Object.keys(v).length===Object.keys(options).length &&
    Object.entries(options).every(([k,list])=>Number.isInteger(v[k]) && v[k]>=0 && v[k]<list.length);
}
