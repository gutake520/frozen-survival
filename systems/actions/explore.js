import { LOCATIONS, rollLoot } from '../../data/locations.js';
export const explore = {
  id:'explore', name:'外出探索', icon:'search', description:'前往周边地点搜索物资', options:LOCATIONS
};

export function revealLoot(s){
  const id=s.activeAction.steps.at(-1);
  const daily=s.world.search;
  const finds=daily.ground[id]??=[];
  const chance=[0.9,0.6,0.3][daily.counts[id]-1]??0;
  if(Math.random()<chance)finds.push(rollLoot(LOCATIONS.find(loc=>loc.id===id)));
  if(daily.radioSite===id){finds.push('radio');daily.radioSite=null;}
}
