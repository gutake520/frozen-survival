import { options,hairColors,eyes } from '../../data/appearance.js';
import { portrait } from '../portrait.js';
import { button,tabs } from '../components.js';

const fields=[['hair','发型'],['tint','发色'],['eye','瞳色'],['mouth','嘴型'],['outfit','服装']];
export function renderEditor(look,field){
  const palette=field==='tint'?hairColors:field==='eye'?eyes:null;
  const names=options[field];
  const chips=names.map((name,index)=>{
    const chosen=look[field]===index;
    const preview=palette?`<i style="--tone:#${palette[index][2]};--edge-tone:#${palette[index][1]}"></i>`:
      portrait({...look,[field]:index},field);
    return `<button type="button" data-cmd="pick-look" data-id="${index}" aria-pressed="${chosen}">${preview}<small>${name}</small></button>`;
  });
  const grid=list=>`<div class="fs-choices fs-choices-${field}">${list.join('')}</div>`;
  const split=field==='hair'?5:field==='outfit'?3:0;
  return `<section class="fs-editor">
    <div class="fs-mirror">
      <div class="fs-portrait">${portrait(look)}</div>
      <div><h2>我的模样</h2><p>${options.hair[look.hair]} · ${options.tint[look.tint]}</p>
      <p>${options.eye[look.eye]}瞳 · ${options.mouth[look.mouth]}</p>
      <p>${options.outfit[look.outfit]}</p></div>
    </div>
    ${tabs(fields,field,'look-tab')}
    ${split?'<small>男款</small>'+grid(chips.slice(0,split))+'<small>女款</small>'+grid(chips.slice(split)):grid(chips)}
    <small>款式可自由混搭，不影响装备和保暖。</small>
    <div class="fs-button-row">${button('取消','cancel-look')}${button('保存形象','save-look','','class="fs-primary"')}</div>
  </section>`;
}
