export const ENEMIES = {
  walker: { name:'游尸', health:12, attack:3, defense:0, freezes:true },
  stalker: { name:'僵行者', health:20, attack:5, defense:1, freezes:false }
};
export const ENCOUNTERS = {
  lastDay:15, walkerChance:0.8, midnight:0.25, easyDays:3, earlyLimit:1, limit:2,
  weather:{晴天:0.03,大雪:0.12,中雪:0.15,小雪:0.15,阴天:0.15}
};
export const COMBAT = {
  attack:5, defense:0, reduction:0.7, escape:0.8,
  costs:{attack:2, guard:1, flee:3}
};
