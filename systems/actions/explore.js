import { adopted,fed } from '../dog.js';
import { DOG } from '../../data/dog.js';
import { LOCATIONS, SEARCH_CHANCES, rollQuantity, rollLoot } from '../../data/locations.js';
export const explore = {
  id:'explore', name:'外出探索', icon:'search', description:'前往周边地点搜索物资', options:LOCATIONS
};

export function revealLoot(s){
  const id=s.activeAction.steps.at(-1);
  const daily=s.world.search;
  const finds=daily.ground[id]??=[];
  const chance=SEARCH_CHANCES[daily.counts[id]-1]??0;
  if(Math.random()<chance){
    const location=LOCATIONS.find(loc=>loc.id===id);
    const quantity=rollQuantity(Math.random(),fed(s));
    for(let i=0;i<quantity;i++)finds.push(rollLoot(location));
    if(adopted(s)&&Math.random()<DOG.foodChance)finds.push('dogFood');
  }
  if(daily.radioSite===id){finds.push('radio');daily.radioSite=null;}
}
