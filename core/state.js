import { validDog } from '../systems/dog.js';
import { createRadio,validRadio } from '../systems/radio.js';
import { defaultLook,validLook } from '../data/appearance.js';
import { wearable } from '../systems/equipment.js';
import { newHealth, validHealth } from '../systems/health.js';
import { ENEMIES, ENCOUNTERS } from '../data/combat.js';
import { SAVE_VERSION, PHASES, INITIAL_STATS, INITIAL_SHELTER, INITIAL_OUTDOOR_TEMPERATURE, CAPACITY, LOG_LIMIT } from '../data/balance.js';
import { INITIAL_INVENTORY, ITEMS, PACKS } from '../data/items.js';
import { getAction } from '../systems/actions/index.js';
import { inventoryUsed, capacity } from '../systems/inventory.js';
import { ROOMS } from '../data/rooms.js';
import { RANGES } from '../data/weather.js';
import { initWorld } from '../systems/weather.js';
import { LOCATIONS,RADIO_SITES,MAX_GROUND_ITEMS } from '../data/locations.js';
import { setupHeat,PROJECTS } from '../systems/heating.js';
export function createState() {
  return { health:newHealth(), heat:{built:[],coat:false,warmer:false,secondCoat:false,quilt:false}, version:SAVE_VERSION, time:{day:1,phase:0}, player:{look:defaultLook(),hand:null,pack:null,patched:false,name:'幸存者',stats:{...INITIAL_STATS}},
    world:initWorld(INITIAL_OUTDOOR_TEMPERATURE), shelter:{...INITIAL_SHELTER},
    opening:{stage:'story',searched:[]}, inventory:structuredClone(INITIAL_INVENTORY), survivors:[], activeAction:null,
    logs:[{day:1,phase:0,text:'雪停了。趁天还亮，出门找点吃的。'}], updatedAt:Date.now() };
}
export function addLog(state,text) {
  state.logs.unshift({...state.time,text});
  state.logs = state.logs.slice(0,LOG_LIMIT);
}
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const num = (x,min,max) => Number.isFinite(x) && x>=min && x<=max;
const str = (x,max=200) => typeof x==='string' && x.trim().length>0 && x.length<=max;
const timeValid = t => record(t) && Number.isSafeInteger(t.day) && t.day>=1 && t.day<10000000 && Number.isInteger(t.phase) && t.phase>=0 && t.phase<PHASES.length;
export function validateState(s) {
  const fail=()=>{throw new Error('存档结构无效或版本不兼容。')};
  if (!record(s) || s.version!==SAVE_VERSION || !timeValid(s.time) || !record(s.player) || !str(s.player.name,60) || !record(s.player.stats)) fail();
  for(const key of Object.keys(INITIAL_STATS)) if(!num(s.player.stats[key],key==='temperature'?0:0,key==='temperature'?50:100)) fail();
  if(!record(s.world)||!num(s.world.outdoorTemperature,-200,100)||!record(s.shelter)) fail();
  if(s.world.forecast===undefined){
    Object.assign(s.world,initWorld(s.world.outdoorTemperature));
    if(s.activeAction?.id==='explore' && Array.isArray(s.activeAction.steps)){
      s.activeAction.steps=s.activeAction.steps.map(id=>({factory:'electronics',police:'inn'})[id]??id);
      for(const id of s.activeAction.steps)if(LOCATIONS.some(l=>l.id===id))s.world.search.counts[id]=1;
    }
  }
  const {forecast,search,radioFound}=s.world;
  if(!Array.isArray(forecast)||forecast.length!==3||forecast.some(w=>!record(w)||!Object.hasOwn(RANGES,w.type)||!num(w.temp,-200,100))||forecast[0].temp!==s.world.outdoorTemperature)fail();
  if(typeof radioFound!=='boolean'||!record(search)||!record(search.counts)||!record(search.ground)||!(search.radioSite===null||RADIO_SITES.includes(search.radioSite)))fail();
  if(radioFound && s.world.radio===undefined)s.world.radio=createRadio();
  if(radioFound?!validRadio(s.world.radio):s.world.radio!==undefined)fail();
  for(const [id,n] of Object.entries(search.counts))if(!LOCATIONS.some(l=>l.id===id)||!Number.isInteger(n)||n<0||n>24)fail();
  for(const [id,items] of Object.entries(search.ground))if(!LOCATIONS.some(l=>l.id===id)||!Array.isArray(items)||items.length>MAX_GROUND_ITEMS||items.some(item=>!Object.hasOwn(ITEMS,item)))fail();
  if(s.health===undefined)s.health=newHealth();
  if(!validHealth(s.health))fail();
  if(s.heat===undefined){setupHeat(s);s.shelter.fuelHours=0;}
  const h=s.heat;
  if(!record(h))fail();
  for(const key of ['secondCoat','quilt']){
    if(h[key]===undefined)h[key]=false;
    if(typeof h[key]!=='boolean')fail();
  }
  if(h.secondCoat&&!h.coat)fail();
  if(!record(h)||typeof h.coat!=='boolean'||typeof h.warmer!=='boolean'||!Array.isArray(h.built)||new Set(h.built).size!==h.built.length||h.built.some(id=>typeof id!=='string'||!Object.hasOwn(PROJECTS,id)))fail();
  for(const key of Object.keys(INITIAL_SHELTER)) if(!num(s.shelter[key],key==='indoorTemperature'?-200:0,key==='condition'?100:1000000))fail();
  if(s.opening!==undefined){
    const opening=s.opening;
    if(!record(opening)||!['story','rooms','done'].includes(opening.stage)||!Array.isArray(opening.searched))fail();
    if(opening.searched.some(id=>typeof id!=='string'||!Object.hasOwn(ROOMS,id))||new Set(opening.searched).size!==opening.searched.length)fail();
    if(opening.stage==='story' && opening.searched.length)fail();
    if(opening.stage!=='done' && s.activeAction!==null)fail();
  }
  if(!record(s.inventory))fail();
  const {warehouse,backpack}=s.inventory;
  if(!record(warehouse)||!record(backpack))fail();
  if(s.player.look===undefined)s.player.look=defaultLook();
  if(!validLook(s.player.look))fail();
  if(s.player.hand===undefined)s.player.hand=null;
  if(s.player.hand!==null && !wearable(s.player.hand))fail();
  if(s.player.pack===undefined){
    const owned=!s.opening || s.opening.searched.includes('spare') || warehouse.oldPack || backpack.oldPack;
    delete warehouse.oldPack;
    delete backpack.oldPack;
    s.player.pack=owned?'oldPack':null;
    if(!owned){
      // 旧版允许无包携带。仓库装不下时保留原有携带能力，避免丢物资。
      if(inventoryUsed(warehouse)+inventoryUsed(backpack)>CAPACITY.warehouse)s.player.pack='oldPack';
      else{
        for(const [id,n] of Object.entries(backpack))warehouse[id]=(warehouse[id]||0)+n;
        s.inventory.backpack={};
      }
    }
  }
  if(s.player.patched===undefined)s.player.patched=false;
  if(typeof s.player.patched!=='boolean'||(s.player.patched&&s.player.pack!=='oldPack'))fail();
  if(s.player.pack!==null && !Object.hasOwn(PACKS,s.player.pack))fail();
  for(const box of Object.keys(CAPACITY)) {
    const inv=s.inventory[box];
    if(!record(inv)||Object.entries(inv).some(([id,n])=>!Object.hasOwn(ITEMS,id)||!Number.isSafeInteger(n)||n<=0)||inventoryUsed(inv)>capacity(s,box))fail();
  }
  if(!Array.isArray(s.survivors)||s.survivors.length>500||s.survivors.some(p=>!record(p)||!str(p.name,60)||!str(p.profession,60)))fail();
  if(s.activeAction!==null) {
    if(!record(s.activeAction))fail();
    const action=getAction(s.activeAction.id), steps=s.activeAction.steps;
    if(!action||!Array.isArray(steps)||steps.length>action.options.length||(action.id!=='explore' && new Set(steps).size!==steps.length)||steps.some(id=>!action.options.some(opt=>opt.id===id)))fail();
    const b=s.activeAction.battle;
    if(b!==undefined && s.activeAction.encounters===undefined)s.activeAction.encounters=1;
    const n=s.activeAction.encounters;
    if(n!==undefined && (action.id!=='explore'||!Number.isInteger(n)||n<1||n>steps.length||n>ENCOUNTERS.limit))fail();
    if(b!==undefined){
      if(!record(b)||action.id!=='explore'||!search.counts[steps.at(-1)]||s.time.day>ENCOUNTERS.lastDay||
         !s.player.stats.health||s.player.stats.energy<1||typeof b.kind!=='string'||!Object.hasOwn(ENEMIES,b.kind)||
         !Number.isInteger(b.hp)||!num(b.hp,1,ENEMIES[b.kind].health)||!Number.isInteger(b.round)||
         !num(b.round,1,100)||!str(b.message))fail();
    }
  }
  if(!validDog(s,LOCATIONS))fail();
  if(!Array.isArray(s.logs)||s.logs.length>LOG_LIMIT||s.logs.some(log=>!timeValid(log)||!str(log.text,500))||!num(s.updatedAt,0,Number.MAX_SAFE_INTEGER))fail();
  return s;
}
