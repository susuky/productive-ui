import {names, empty, numeric, parseCsv, parseWork, calculate, csv, display, signed, esc} from './model.js';
import {draw} from './plot.js';

const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);
const icons={
  undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  redo:'m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6v2',
  plus:'M5 12h14M12 5v14',
  folder:'M3 18V5a1 1 0 0 1 1-1h5l3 3h7a1 1 0 0 1 1 1v3M3 19l3-8h16l-3 8H3Z',
  pencil:'m4 15-1 6 6-1L21 8a2 2 0 0 0 0-3l-2-2a2 2 0 0 0-3 0ZM14 5l5 5',
  save:'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 21v-8h10v8M8 3v5h7V3',
  download:'M4 15v4h16v-4M12 3v12M7 10l5 5 5-5',
  upload:'M4 15v4h16v-4M12 15V3M7 8l5-5 5 5',
  saved:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Zm-13 0 3 3 5-6',
  restore:'M3 4v6h6M3.4 10A9 9 0 1 1 6 19',
  pointer:'m4 3 16 8-7 2-2 7L4 3Zm9 10 7 7'
};
function icon(key,size=17){
  return '<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
}
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const key='calibration-workstation:'+new URL('.',location.href).pathname;
const past=[], future=[];
let state=empty(), fit=calculate(state), edit, toastTimer;
const tableRows=type=>$('#'+type+' tbody').rows;
function toast(message){
  clearTimeout(toastTimer);
  $('#notice').textContent=message;
  $('#notice').hidden=false;
  toastTimer=setTimeout(()=>$('#notice').hidden=true,2900);
}
function modal({title,body='',action='確定',name,apply}){
  const dlg=$('#dialog'), input=$('#analysis-name');
  $('#dialog-title').textContent=title;
  $('#description').hidden=!body;
  $('#description').textContent=body;
  input.hidden=name===undefined;
  input.value=name??'';
  input.required=!input.hidden;
  $('#cancel').hidden=!apply;
  $('#ok').textContent=action;
  $('#form').onsubmit=e=>{
    e.preventDefault();
    dlg.close();
    apply?.(input.value.trim()||'未命名分析');
  };
  if(!dlg.open)dlg.showModal();
  if(!input.hidden){input.focus();input.select();}
  else $('#ok').focus();
}
$('#cancel').onclick=()=>$('#dialog').close();

function sync(){
  $('#undo').disabled=!past.length;$('#redo').disabled=!future.length;
  const status=$('#saved');
  try{
    localStorage.setItem(key,JSON.stringify(state));
    status.classList.remove('issue');
    status.innerHTML=icon('saved',16)+'已儲存於本機';
    status.title='重新整理後會繼續這次分析';
  }catch{
    status.classList.add('issue');
    status.textContent='無法自動儲存';
    status.title='請儲存工作檔以保留分析';
  }
}
function remember(){
  past.push(state);
  if(past.length>40)past.shift();
  future.length=0;
}
function replace(next,message){
  remember();state=next;render();sync();
  if(message)toast(message);
}
function travel(from,to,label){
  if(!from.length)return;
  to.push(state);state=from.pop();render();sync();toast(label);
}
$('#undo').onclick=()=>travel(past,future,'已復原上一步');
$('#redo').onclick=()=>travel(future,past,'已重做');
function updateRow(type,i,row,record=true){
  if(record)remember();
  const list=state[type].slice();
  list[i]=row;state={...state,[type]:list};
  refresh();sync();
}
function toggle(i){
  const r=state.standards[i];
  updateRow('standards',i,{...r,included:!r.included});
}
$('#restore').onclick=()=>replace({...state,standards:state.standards.map(r=>({...r,included:true}))},'已採用全部標準品');

// A single focus session makes one undo step. The source reading stays in the work file.
function changeResponse(el){
  const {type,index}=el.dataset,i=Number(index);
  const before=state[type][i];
  const value=el.value.trim();
  if(!numeric(value)){el.setAttribute('aria-invalid','true');return;}
  el.removeAttribute('aria-invalid');
  if(before.response===value)return;
  const row={...before,response:value,original:before.original??before.response};
  if(value===row.original)delete row.original;
  updateRow(type,i,row,!edit?.changed);
  if(edit)edit.changed=true;
}
function cancelEdit(){
  if(edit?.changed){
    state=past.pop();refresh();sync();
  }
  if(edit){
    const {type,index}=edit.el.dataset;
    edit.el.value=state[type][index].response;
    edit.el.removeAttribute('aria-invalid');
    edit.changed=false;
  }
}
function resetResponse(type,i){
  const r={...state[type][i]};
  if(r.original===undefined)return;
  r.response=r.original;delete r.original;
  updateRow(type,i,r);toast('已還原 '+r.id+' 的原始響應');
}
function rows(type){
  const std=type==='standards';
  const tbody=$('#'+type+' tbody');
  tbody.innerHTML=state[type].map((r,i)=>{
    const id=esc(r.id), label=esc(r.label);
    const cell=std?'<td class="check"><label><input type="checkbox" aria-label="採用 '+id+' '+label+'"></label></td>':'';
    return '<tr data-row="'+i+'">'+cell+'<td class="id">'+id+'</td><td class="label"><span>'+label+'</span><small class="mini-id">'+id+'</small></td>'+
      (std?'<td class="number">'+esc(r.concentration)+'</td>':'')+
      '<td class="number"><div class="response-wrap"><input inputmode="decimal" autocomplete="off" spellcheck="false" data-type="'+type+'" data-index="'+i+'" aria-label="'+names[type]+' '+id+' 響應 AU"><button class="quiet" hidden type="button">'+icon('restore',15)+'</button></div></td>'+
      (std?'<td class="number" data-res></td>':'<td class="number estimate"></td>')+'</tr>';
  }).join('');
  tbody.closest('table').hidden=!state[type].length;
  $('#'+type+' .empty').hidden=!!state[type].length;
  Array.from(tbody.rows).forEach((tr,i)=>{
    if(std){
      const checkbox=tr.querySelector('input[type=checkbox]');
      checkbox.onchange=()=>toggle(i);
      tr.onpointerenter=()=>highlight(i);
      tr.onpointerleave=()=>highlight();
    }
    const el=tr.querySelector('.response-wrap input');
    el.onfocus=()=>{edit={el,changed:false};el.select();};
    el.oninput=()=>changeResponse(el);
    el.onkeydown=e=>{
      if(e.isComposing)return;
      if(e.key==='Escape'){cancelEdit();el.blur();}
      if(e.key==='Enter'){e.preventDefault();el.blur();}
    };
    el.onblur=()=>{
      if(!numeric(el.value)){
        cancelEdit();toast('響應需為有效數值，已取消這次修改');
      }
      edit=null;el.value=state[type][i].response;
    };
    tr.querySelector('button').onclick=()=>resetResponse(type,i);
  });
}
function setReading(tr,r){
  const el=tr.querySelector('.response-wrap input'), reset=tr.querySelector('button');
  if(document.activeElement!==el)el.value=r.response;
  el.title='響應 '+r.response+' AU'+(r.original===undefined?'':'，原始值 '+r.original+' AU');
  el.classList.toggle('long',r.response.length>(r.original===undefined?6:4));
  el.classList.toggle('edited',r.original!==undefined);
  reset.hidden=r.original===undefined;
  if(!reset.hidden){
    reset.title='還原 '+r.id+' 的原始響應 '+r.original+' AU';
    reset.setAttribute('aria-label',reset.title);
  }
}
function render(){
  edit=null;
  $('#name').textContent=state.name;
  document.title=state.name+' · 校正曲線工作台';
  rows('standards');rows('unknowns');refresh();
}
function outputNumber(v){
  if(!Number.isFinite(v))return '—';
  return Math.abs(v)>1e8 || (v!==0&&Math.abs(v)<1e-6)?display(v,9):v.toFixed(6);
}
function refresh(){
  hideTooltip();
  $('#notice').hidden=true;
  fit=calculate(state);
  const {standards,unknowns}=state;
  const count=standards.length;
  $('#included-count').textContent=count?'採用 '+fit.n+' / '+count:'';
  $('#unknown-count').textContent=unknowns.length?unknowns.length+' 筆':'';
  $('#excluded-info').hidden=fit.n===count;
  $('#unknown-count').hidden=!unknowns.length;
  const sRows=tableRows('standards');
  standards.forEach((r,i)=>{
    const tr=sRows[i], cb=tr.querySelector('input[type=checkbox]');
    tr.classList.toggle('excluded',!r.included);
    cb.checked=r.included;cb.title=(r.included?'排除 ':'恢復 ')+r.id;
    setReading(tr,r);
    const cell=tr.querySelector('[data-res]');
    cell.classList.toggle('peak',i===fit.maxIndex);
    cell.textContent=!r.included?'已排除':signed(fit.residuals[i],fit);
    cell.title=r.included&&fit.hasLine?'量測值 − 擬合值　'+cell.textContent+' AU':'';
  });
  $('#export-standards').disabled=count===0;
  const uRows=tableRows('unknowns');
  let outside=false;
  unknowns.forEach((r,i)=>{
    const tr=uRows[i];
    setReading(tr,r);
    const cell=tr.querySelector('.estimate');
    const v=fit.results[i];
    cell.textContent=fit.canInvert?outputNumber(v):'—';
    cell.title=fit.canInvert?display(v,14)+' mg/L':fit.message;
    const eps=1e-12*Math.max(1,Math.abs(fit.minX),Math.abs(fit.maxX));
    if(fit.canInvert&&(v<fit.minX-eps||v>fit.maxX+eps)){
      outside=true;cell.insertAdjacentHTML('beforeend','<small>外推</small>');
    }
  });
  $('#range').hidden=!outside;
  if(outside)$('#range').textContent='外推值超出採用濃度範圍 '+display(fit.minX)+' – '+display(fit.maxX)+' mg/L';
  $('#export-results').disabled=!unknowns.length||!fit.canInvert;
  $('#export-results').title=!fit.canInvert?fit.message:!unknowns.length?'請先匯入未知樣本':'匯出目前推算濃度（mg/L）';
  $('#fit .no-data').hidden=!!count;
  $('#plots').hidden=$('.key').hidden=!count;
  $('#summary').hidden=!fit.hasLine;
  $('#fit-message').hidden=!count||!fit.message;
  $('#fit-message').textContent=fit.message;
  $('#excluded-key').hidden=count===fit.n;
  $('#peak').hidden=!(fit.maxIndex>=0);
  if(fit.maxIndex>=0){
    $('#peak').innerHTML='最大絕對殘差 <b>'+esc(standards[fit.maxIndex].id)+'</b> '+signed(fit.max,fit).slice(1);
  }
  if(fit.hasLine){
    const offset=Math.abs(fit.intercept)<=fit.tolerance?0:fit.intercept;
    $('#equation').innerHTML='<i>y</i> <b>=</b> '+display(fit.slope,9)+'<i>x</i> <b>'+(offset<0?'−':'+')+'</b> '+display(Math.abs(offset),8);
    $('#equation').title='斜率 '+display(fit.slope,15)+'，截距 '+display(fit.intercept,15)+' AU';
    $('#r2').textContent=fit.r2===null?'—':fit.r2.toFixed(6);
    $('#r2').title=fit.r2===null?'響應值沒有變異':display(fit.r2,14);
  }
  draw(standards,fit);
}

function highlight(index){
  $$('.hot').forEach(el=>el.classList.remove('hot'));
  if(index===undefined)return;
  $$('#standards [data-row="'+index+'"],.mark[data-point="'+index+'"]').forEach(el=>el.classList.add('hot'));
}
function hideTooltip(){
  $('#tooltip').hidden=true;
  highlight();
}
function showTooltip(mark){
  const index=Number(mark.dataset.point),row=state.standards[index];
  highlight(index);
  const tip=$('#tooltip');
  tip.innerHTML='<strong>'+esc(row.id)+'　'+esc(row.label)+'</strong>'+esc(row.concentration)+' mg/L　'+esc(row.response)+' AU'+
    (fit.hasLine&&row.included?'<br>殘差 '+signed(fit.residuals[index],fit)+' AU':'')+
    '<small>'+(row.included?'點選排除此點':'已排除 · 點選恢復')+'</small>';
  tip.hidden=false;
  const p=mark.querySelector('.halo').getBoundingClientRect();
  const x=p.x+p.width/2,y=p.y+p.height/2;
  tip.style.left=Math.max(6,Math.min(window.innerWidth-tip.offsetWidth-6,x-tip.offsetWidth/2))+'px';
  tip.style.top=(y-tip.offsetHeight>24?y-tip.offsetHeight-17:y+16)+'px';
}
const plots=$('#plots');
plots.addEventListener('pointerover',e=>{
  const mark=e.target.closest('.mark');
  if(mark&&e.pointerType!=='touch')showTooltip(mark);
});
plots.addEventListener('pointerout',e=>{
  if(!e.relatedTarget?.closest?.('.mark'))hideTooltip();
});
plots.addEventListener('focusin',e=>{if(e.target.closest('.mark'))showTooltip(e.target.closest('.mark'));});
plots.addEventListener('focusout',hideTooltip);
plots.addEventListener('click',e=>{const mark=e.target.closest('.mark');if(mark)toggle(Number(mark.dataset.point));});
plots.addEventListener('keydown',e=>{
  const mark=e.target.closest('.mark');
  if(mark&&['Enter',' '].includes(e.key)){
    e.preventDefault();
    const key=mark.dataset.point;
    toggle(Number(key));$('#curve [data-point="'+key+'"]')?.focus({preventScroll:true});
  }
});
window.addEventListener('scroll',hideTooltip,{passive:true});
new ResizeObserver(()=>draw(state.standards,fit)).observe(plots);

async function demonstration(){
  const read=async kind=>{
    const file=await fetch('./samples/'+kind+'.csv');
    if(!file.ok)throw Error('無法開啟示範 CSV。');
    return parseCsv(await file.text(),kind);
  };
  const [standards,unknowns]=await Promise.all([read('standards'),read('unknowns')]);
  return {...empty(),name:'示範分析',standards,unknowns};
}
function download(text,filename,mime){
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
  a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$('#rename').onclick=()=>modal({title:'重新命名分析',name:state.name,action:'套用',apply:name=>{
  if(name!==state.name)replace({...state,name});
}});
$('#new').onclick=()=>modal({title:'建立空白分析',name:'未命名分析',body:'新分析會取代本機目前的內容。需要保留這次分析時，請先儲存工作檔。',action:'建立',apply:name=>{
  replace({...empty(),name});window.scrollTo(0,0);
}});
$('#demo').onclick=async()=>{
  try{replace(await demonstration(),'已載入示範分析');}
  catch(error){modal({title:'示範資料讀取失敗',body:error.message});}
};
$('#save').onclick=()=>download(JSON.stringify(state,null,2),state.name.replace(/[\\/:*?"<>|]/g,'_')+'.json','application/json');
$('#open').onclick=()=>$('#work').click();
$('#work').onchange=async e=>{
  const el=e.target, file=el.files[0];if(!file)return;
  el.value='';
  try{
    const work=parseWork(JSON.parse(await file.text()));
    replace(work,'已開啟工作檔');
  }catch(error){
    modal({title:'工作檔開啟失敗',body:error instanceof SyntaxError?'請選擇完整的 JSON 工作檔。':error.message});
  }
};
$$('[data-import]').forEach(el=>el.onclick=()=>$('#csv-'+el.dataset.import).click());
for(const type of ['standards','unknowns']){
  $('#csv-'+type).onchange=async e=>{
    const el=e.target,file=el.files[0];if(!file)return;
    el.value='';
    try{
      const data=parseCsv(await file.text(),type);
      replace({...state,[type]:data},'已匯入 '+data.length+' 筆'+names[type]);
    }catch(error){
      modal({title:names[type]+'匯入失敗',body:error.message});
    }
  };
}
$('#export-standards').onclick=()=>download(csv(state,'standards',fit),'standards.csv','text/csv');
$('#export-results').onclick=()=>download(csv(state,'unknowns',fit),'results.csv','text/csv');
document.addEventListener('keydown',e=>{
  if(!(e.metaKey||e.ctrlKey)||$('#dialog').open||e.isComposing)return;
  const k=e.key.toLowerCase();
  if(k==='s'){e.preventDefault();$('#save').click();return;}
  if(e.target.matches('input[type=text],.response-wrap input'))return;
  if(k==='z'||k==='y'){e.preventDefault();$(k==='z'&&!e.shiftKey?'#undo':'#redo').click();}
});

async function start(){
  let local;
  try{local=localStorage.getItem(key);}catch{}
  try{state=local?parseWork(JSON.parse(local)):await demonstration();}
  catch(error){modal({title:'未能載入分析',body:error.message});}
  render();sync();
}
start();
