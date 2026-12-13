'use strict';
const $=s=>document.querySelector(s);
const paths={
  edit:'M15 5l4 4M4 20l4-1L21 6l-4-4L4 15z',
  folder:'M3 18V5a1 1 0 011-1h6l2 3h7a1 1 0 011 1v2M3 19h16l3-9H6z',
  save:'M4 3h12l5 5v12H3V3zM8 3v6h8V3M8 20v-7h8v7',
  plus:'M12 4v16M4 12h16',close:'M6 6l12 12M6 18L18 6',
  check:'M4 12l5 5L20 6',download:'M12 3v12M7 10l5 5 5-5M4 16v4h16v-4',
  info:'M12 11v5M12 7.5v.1M21 12a9 9 0 11-18 0 9 9 0 1118 0',
  undo:'M9 4L3 10l6 6M3 10h11a7 7 0 017 7v2',
  redo:'M15 4l6 6-6 6M21 10H10a7 7 0 00-7 7v2',
  chart:'M3 3v18h18M6 17L21 4M8 11v.1M17 13v.1M14 5v.1',
  minus:'M4 12h16',up:'M12 20V4m-7 7 7-7 7 7'
};
const icon=k=>'<svg class="glyph" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=(v,p=6,trim=false)=>{
  if(!Number.isFinite(v))return '—';
  if(v!==0&&(Math.abs(v)<10**(-p)||Math.abs(v)>=1e8))return (+v.toPrecision(6)).toString();
  return trim?String(+v.toFixed(p)):v.toFixed(p);
};
const signed=(v,p=6)=>Math.abs(v)<1e-13?(0).toFixed(p):(v>0?'+':'−')+fmt(Math.abs(v),p);
const display=v=>esc(v.length>11?fmt(+v,7,true):v);
const labels={standards:'標準品',unknowns:'未知樣本'};
const key='calibration-workbench:'+location.pathname.replace(/index\.html$/,'');
const empty=()=>({format:'calibration-v1',name:'未命名分析',standards:[],unknowns:[],active:null,draft:null,demo:false});
const demo=()=>({...empty(),...structuredClone(example),demo:true,name:'示範分析'});
function readWork(text){
  let a;
  try{a=JSON.parse(text.replace(/^\uFEFF/,''))}catch{throw Error('工作檔格式錯誤，請選擇完整的 JSON 工作檔。')}
  if(a?.format!=='calibration-v1'||typeof a.name!=='string')throw Error('請選擇從「儲存工作檔」下載的 JSON 檔案。');
  for(const k of Object.keys(labels))checkRows(k,a[k]);
  for(const v of [a.active,a.draft])if(v&&(!Object.hasOwn(labels,v.kind)||!a[v.kind].some(r=>r.id===v.id)))throw Error('工作檔的樣本識別碼不符。');
  if(a.draft&&typeof a.draft.value!=='string')throw Error('請檢查工作檔的量測草稿。');
  return a;
}
let state,fit,tipTimer,lastSaved=null,latestSelect=null;
try{lastSaved=localStorage.getItem(key);state=lastSaved?readWork(lastSaved):demo()}catch{state=demo()}
const selected=()=>state.active&&state[state.active.kind].find(r=>r.id===state.active.id);
function save(force=false){
  const warning=$('#saveError');
  try{
    if(!force&&localStorage.getItem(key)!==lastSaved){
      warning.hidden=false;
      warning.innerHTML='另一個分頁已更新本機分析。<button data-action="useLocal">讀取新版本</button><button data-action="keep">保留此頁並覆蓋</button>';
      $('#saveState').textContent='尚未儲存';
      return;
    }
    const raw=JSON.stringify(state);
    localStorage.setItem(key,raw);lastSaved=raw;
    $('#saveState').innerHTML=icon('check')+'已存於本機';warning.hidden=true;
  }catch{
    $('#saveState').textContent='尚未儲存';
    warning.innerHTML='本機儲存失敗。請重試或下載工作檔。<button data-action="retry">重試</button>';warning.hidden=false;
  }
}
function notice(msg){
  const el=$('#notice');el.textContent=msg;el.classList.add('visible');
  clearTimeout(tipTimer);tipTimer=setTimeout(()=>el.classList.remove('visible'),2800);
}
function choose(){
  if(selected())return;
  const rows=state.standards,used=rows.filter(r=>r.included);
  const r=fit.error?rows[0]:used.reduce((p,r)=>Math.abs(fit.residual(p))>=Math.abs(fit.residual(r))?p:r);
  state.active=r?{kind:'standards',id:r.id}:state.unknowns[0]?{kind:'unknowns',id:state.unknowns[0].id}:null;
}
function field(title,unit=''){return '<th scope="col">'+title+(unit?'<small>'+unit+'</small>':'')+'</th>'}
const calc=r=>fit.inverse?.(+r.response);
function describeHistory(r,dir){
  const previous=dir==='undo'?r.past:r.future;
  return (dir==='undo'?'復原':'重做')+' '+r.id+' 的響應至 '+previous?.at(-1)+' AU';
}
function history(r){
  return ['undo','redo'].map(dir=>{
    if(!(dir==='undo'?r.past:r.future)?.length)return '';
    const title=esc(describeHistory(r,dir));
    return '<button class="icon history" data-action="'+dir+'" aria-label="'+title+'" title="'+title+'">'+icon(dir)+'</button>';
  }).join('');
}
function results(r){
  const n=calc(r);
  const extrapolate=Number.isFinite(n)&&(n<fit.min-1e-10||n>fit.max+1e-10);
  return '<strong>'+fmt(n)+'</strong>'+(extrapolate?'<small title="超過已納入的標準品濃度範圍">外推</small>':'');
}
function table(k){
  const s=k==='standards',arr=state[k];
  if(!arr.length)return '<button class="missing" data-action="import">'+icon('plus')+'匯入'+labels[k]+' CSV</button>';
  const idCol=field('ID／名稱'),resCol=field('響應','AU'),concCol=field('濃度','mg/L');
  let head=s?field('納入')+idCol+concCol+resCol+field('殘差','AU'):idCol+resCol+concCol;
  const body=arr.map((r,i)=>{
    const id=esc(r.id),selectedRow=selected()===r;
    const name='<th scope="row"><button class="name" data-action="select" title="選取 '+id+'" aria-pressed="'+selectedRow+'"><span class="id">'+id+'</span><span class="label">'+esc(r.label)+'</span></button></th>';
    const input='<td class="response"><div><button class="edit" data-action="edit" aria-label="編輯 '+id+' 響應 '+display(r.response)+' AU" title="編輯 '+id+' 響應 '+esc(r.response)+' AU"><span>'+display(r.response)+'</span>'+icon('edit')+'</button>'+history(r)+'</div></td>';
    const inc=s?'<td class="inc"><label title="'+(r.included?'排除':'納入')+' '+id+'"><input type="checkbox" data-action="toggle" aria-label="納入 '+id+' 標準品" '+(r.included?'checked':'')+'></label></td>':'';
    const value=s?'<td class="amount" title="'+esc(r.concentration)+'">'+display(r.concentration)+'</td>':'';
    const rest=s?(!r.included?'<span class="excludedText">已排除</span>':fit.error?'—':signed(fit.residual(r))):results(r);
    return '<tr data-kind="'+k+'" data-index="'+i+'" class="'+(s&&!r.included?'off ':'')+(selectedRow?'active':'')+'">'+inc+name+value+input+'<td class="answer">'+rest+'</td></tr>';
  }).join('');
  return '<table aria-label="'+labels[k]+'量測資料"><thead><tr>'+head+'</tr></thead><tbody>'+body+'</tbody></table>';
}
function equation(){
  $('#legend').innerHTML=state.standards.length?'<span class="dot"></span>標準品<span class="rule"></span>擬合線'+(state.standards.length>fit.n?'<span class="cross">×</span>排除':''):'';
  $('#equation').innerHTML=fit.error?'<span class="reason">'+(state.standards.length?fit.error:'待匯入標準品')+'</span>':'<span class="formula"><var>y</var> = '+fmt(fit.m,8,true)+'<var>x</var> '+(fit.b<0?'−':'+')+' '+fmt(Math.abs(fit.b),8,true)+'</span><span class="rsq">R² <b>'+fmt(fit.r2,6)+'</b></span>';
}
function detail(){
  const r=selected(),k=state.active?.kind;
  const root=$('#detail');
  if(!r){root.hidden=true;root.innerHTML='';return}
  root.hidden=false;
  root.className=k==='standards'?(r.included?'':'off'):'sample';
  const status=k==='standards'?(r.included?'擬合 '+fmt(fit.predict?.(+r.concentration))+' AU':'已排除 · '+esc(r.concentration)+' mg/L'):'濃度 '+fmt(calc(r))+' mg/L';
  const button=k==='standards'?'<button class="action" data-action="switch">'+icon(r.included?'minus':'plus')+(r.included?'排除':'納入')+'此點</button>':state.standards.length?'<button class="action" data-action="back">回到標準品</button>':'<button class="action" data-action="import">匯入標準品</button>';
  root.innerHTML='<div class="identity"><strong>'+esc(r.id)+'</strong><span>'+esc(r.label)+'</span>'+history(r)+'</div><div class="facts"><button class="edit" data-action="edit" title="編輯 '+esc(r.id)+' 響應">量測 '+esc(r.response)+' AU '+icon('edit')+'</button><span>'+status+'</span></div>'+button;
}
function draw(focus=null,scroll=false){
  fit=regression(state.standards);
  fit.min=Infinity;fit.max=-Infinity;
  for(const r of state.standards)if(r.included){fit.min=Math.min(fit.min,+r.concentration);fit.max=Math.max(fit.max,+r.concentration)}
  choose();
  document.title=state.name+' · 校正曲線';
  $('#rename span').textContent=state.name;
  $('#sCount').textContent='納入 '+fit.n+' / '+state.standards.length;
  $('#uCount').textContent=state.unknowns.length+' 筆';
  $('#exportS').disabled=!state.standards.length;
  $('#exportU').disabled=!state.unknowns.length||state.unknowns.some(r=>!Number.isFinite(calc(r)));
  equation();
  for(const [id,k] of [['#sRows','standards'],['#uRows','unknowns']]){
    const wrap=$(id),y=wrap.scrollTop,x=wrap.scrollLeft;
    const reason=state[k].length&&k==='unknowns'&&$('#exportU').disabled?'<div class="reason">'+(fit.error?'需先建立校正曲線。':!fit.m?'斜率為零，無法反推濃度。':'反推值超出計算範圍。')+'</div>':'';
    wrap.innerHTML=reason+table(k);wrap.scrollTop=y;wrap.scrollLeft=x;
  }
  detail();paint();save();
  const row=$('tr.active');
  if(scroll&&row){
    const wrapper=row.closest('.rows'),bounds=wrapper.getBoundingClientRect(),rect=row.getBoundingClientRect();
    if(rect.bottom>bounds.bottom||rect.top<bounds.top+45)wrapper.scrollTop+=rect.top-bounds.top-bounds.height/2;
  }
  if(focus){
    const target=focus.startsWith('#')?$(focus):row?.querySelector('[data-action="'+focus+'"]');
    (target??row?.querySelector('.edit'))?.focus({preventScroll:true});
  }
}
function activate(kind,i){
  if(state.active?.kind==='standards')latestSelect=state.active.id;
  state.active={kind,id:state[kind][i].id};
}
function toggle(origin){
  const r=selected();r.included=!r.included;
  draw(origin); 
}
function step(dir,focus='edit'){
  const r=selected(),undo=dir==='undo',source=undo?r.past:r.future;
  if(!source?.length)return;
  const target=undo?(r.future??=[]):(r.past??=[]);
  target.push(r.response);r.response=source.pop();
  draw(focus);
  notice(r.id+' 已'+(undo?'復原':'重做')+'至 '+r.response+' AU');
}
function download(file,content,type){
  const href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'})),a=document.createElement('a');
  a.href=href;a.download=file;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(href),30000);
}
function saveWork(){
  save();download(state.name+'.json',JSON.stringify(state,null,2),'application/json');
}
$('#exportS').onclick=()=>download('standards.csv',csv('standards',state.standards,fit),'text/csv');
$('#exportU').onclick=()=>download('results.csv',csv('unknowns',state.unknowns,fit),'text/csv');
$('#save').onclick=saveWork;
const modal=$('#dialog');
function popup(title,body,action,commit,onCancel=()=>{}){
  const cancel=()=>{modal.close();onCancel()};
  modal.innerHTML='<form><div class="modalHead"><h2 id="modalTitle">'+title+'</h2><button class="icon" type="button" aria-label="關閉">'+icon('close')+'</button></div>'+body+'<div class="warning" id="error" role="alert"></div><div class="modalActions">'+(action?'<button class="cancel" type="button">取消</button><button class="primary" type="submit">'+action+'</button>':'<button class="primary" type="submit">關閉</button>')+'</div></form>';
  modal.oncancel=e=>{e.preventDefault();cancel()};
  modal.querySelectorAll('.cancel,.modalHead button').forEach(b=>b.onclick=cancel);
  modal.querySelector('form').onsubmit=e=>{e.preventDefault();commit()};
  if(!modal.open)modal.showModal();
  modal.querySelector('input:not([type=file]),#chooseFile,.cancel,button[type=submit]')?.focus({preventScroll:true});
}
function edit(origin='edit'){
  const r=selected();
  state.draft??={...state.active,value:r.response};
  const label=esc(r.id)+'　'+esc(r.label);
  popup('編輯響應','<p class="context">'+labels[state.active.kind]+'　'+label+'</p><label class="field">量測響應 (AU)<input id="value" inputmode="decimal" autocomplete="off" type="text" aria-describedby="error"></label>','套用',()=>{
    const value=$('#value').value.trim();
    if(!numeric(value)){
      $('#error').textContent='請填入有效數字，例如 0.525。';
      $('#value').setAttribute('aria-invalid','true');$('#value').focus();return;
    }
    if(value!==r.response){
      (r.past??=[]).push(r.response);r.response=value;r.future=[];
    }
    state.draft=null;
    modal.close();draw(origin);
  },()=>{state.draft=null;save();draw(origin)});
  const input=$('#value');input.value=state.draft.value;input.select();
  input.oninput=()=>{state.draft.value=input.value;save();input.removeAttribute('aria-invalid');$('#error').textContent=''};
}
$('#rename').onclick=()=>{
  popup('分析名稱','<label class="field">名稱<input id="value" maxlength="100" required></label>','套用',()=>{
    const name=$('#value').value.trim();
    if(!name){$('#error').textContent='請填入名稱。';return}
    state.name=name;modal.close();draw('#rename');
  });
  $('#value').value=state.name;$('#value').select();
};
$('#about').onclick=()=>{
  popup('擬合與計算方式','<div class="notes"><p>以納入的標準品做普通最小平方法線性迴歸，截距自由估計。</p><p><b>y = mx + b</b><br>x 為濃度 (mg/L)，y 為響應 (AU)。</p><p>斜率 m　'+fmt(fit.m,12,true)+'<br>截距 b　'+fmt(fit.b,12,true)+'<br>決定係數 R²　'+fmt(fit.r2,10,true)+'</p><p>殘差 = 量測響應 − 擬合響應<br>未知樣本濃度 = (y − b) / m</p><p>超過納入標準品濃度範圍的結果標示為「外推」。計算採用原始精度，顯示時才四捨五入。</p></div>',null,()=>modal.close());
};
function restore(a){
  state=a;latestSelect=null;draw(null,true);
  window.scrollTo(0,0);
  if(state.draft)edit();
}
$('#new').onclick=()=>{
  popup('新增空白分析','<p>這會取代本機的「'+esc(state.name)+'」，清空 '+state.standards.length+' 筆標準品及 '+state.unknowns.length+' 筆未知樣本。</p><button class="textButton" type="button" id="archive">'+icon('save')+'先下載目前工作檔</button><label class="field">新分析名稱<input id="value" maxlength="100" placeholder="未命名分析"></label>','建立空白分析',()=>{
    const a=empty();a.name=$('#value').value.trim()||a.name;modal.close();restore(a);
  });
  $('#archive').onclick=saveWork;
};
function importer(){
  let prepared=null,seq=0;
  popup('開啟或匯入','<div id="drop"><input id="files" type="file" multiple accept=".csv,.json,text/csv,application/json" hidden><button class="secondary" id="chooseFile" type="button">'+icon('folder')+'選擇檔案</button><p>可一次選取兩份 CSV，或開啟一份 JSON 工作檔。</p></div><div id="summary" aria-live="polite"></div><details><summary>CSV 欄位與範例</summary><p>標準品 · 濃度 mg/L，響應 AU</p><code>'+columns.standards+'</code><p>未知樣本 · 響應 AU</p><code>'+columns.unknowns+'</code><p>格式為 UTF-8，included 填 true 或 false。<br><a href="./samples/standards.csv" download>標準品範例</a>　<a href="./samples/unknowns.csv" download>未知樣本範例</a></p></details>','匯入',()=>{
    if(!prepared)return;
    modal.close();restore(prepared);
  });
  const file=$('#files'),submit=modal.querySelector('[type=submit]'),msg=$('#summary'),err=$('#error');
  submit.disabled=true;
  $('#chooseFile').onclick=()=>file.click();
  async function prepare(files){
    const current=++seq;
    prepared=null;submit.disabled=true;msg.textContent='';err.textContent='';
    if(!files.length)return;
    try{
      const parts=await Promise.all([...files].map(async f=>[f.name,await f.text()]));
      if(current!==seq||!modal.open)return;
      const whole=parts.some(([name,t])=>/\.json$/i.test(name)||t.trim().startsWith('{'));
      const unchanged=state.demo&&state.name==='示範分析'&&Object.keys(labels).every(k=>JSON.stringify(state[k])===JSON.stringify(example[k]));
      let a,notice;
      if(whole){
        if(parts.length!==1)throw Error('工作檔請單獨開啟。');
        a=readWork(parts[0][1]);
        notice='開啟「'+a.name+'」並取代本機分析。';
      }else{
        a=unchanged?empty():structuredClone(state);
        a.demo=false;
        const replaced=[];
        for(const [filename,text] of parts){
          let parsed;
          try{parsed=parseCSV(text)}catch(e){throw Error(filename+'　'+e.message)}
          const [k,records]=parsed;
          if(replaced.includes(k))throw Error('請只選取一份'+labels[k]+' CSV。');
          if(!records.length)throw Error(filename+' 只有標題，請加入至少一筆量測。');
          replaced.push(k);a[k]=records;
          if(a.active?.kind===k)a.active=null;
        }
        if(a.name==='未命名分析')a.name=parts[0][0].replace(/\.csv$/i,'');
        notice=unchanged?'以匯入資料取代示範分析。':'更新「'+a.name+'」的'+replaced.map(k=>labels[k]).join('及')+'。';
        if(!unchanged&&replaced.length===1)notice+='保留原有'+labels[replaced[0]==='standards'?'unknowns':'standards']+'。';
      }
      msg.innerHTML='<b>'+esc(parts.map(x=>x[0]).join('、'))+'</b><p>'+esc(notice)+'<br>匯入後共有 '+a.standards.length+' 筆標準品、'+a.unknowns.length+' 筆未知樣本。</p>';
      prepared=a;submit.disabled=false;submit.textContent=whole?'開啟工作檔':'確認匯入';
    }catch(e){err.textContent=e.message}
  }
  file.onchange=()=>{prepare([...file.files]);file.value=''};
  $('#drop').ondragover=e=>e.preventDefault();
  $('#drop').ondrop=e=>{e.preventDefault();prepare([...e.dataTransfer.files])};
}
$('#import').onclick=importer;
document.addEventListener('click',e=>{
  const mark=e.target.closest('[data-mark]');
  if(mark){activate('standards',+mark.dataset.mark);draw(null,true);return}
  const tr=e.target.closest('tbody tr'),a=e.target.closest('[data-action]')?.dataset.action;
  if(tr){
    if(e.target.closest('.inc')&&a!=='toggle')return;
    activate(tr.dataset.kind,+tr.dataset.index);
  }
  switch(a){
    case 'toggle': toggle('toggle');break;
    case 'switch': toggle('#detail .action');break;
    case 'edit': edit(tr?'edit':'#detail .edit');break;
    case 'undo': case 'redo': step(a,tr?'edit':'#detail .edit');break;
    case 'import':importer();break;
    case 'demo':restore(demo());break;
    case 'back':
      state.active=latestSelect?{kind:'standards',id:latestSelect}:null;
      draw('#detail .action',true);break;
    case 'retry':save();break;
    case 'keep':save(true);break;
    case 'useLocal':lastSaved=localStorage.getItem(key);restore(readWork(lastSaved));break;
    default:if(tr)draw('select');
  }
});
document.addEventListener('keydown',e=>{
  if(modal.open||e.isComposing)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&selected()){
    e.preventDefault();step(e.shiftKey?'redo':'undo');return;
  }
  const tr=e.target.closest('tbody tr');
  if(tr&&['ArrowDown','ArrowUp'].includes(e.key)){
    const i=+tr.dataset.index+(e.key==='ArrowDown'?1:-1),k=tr.dataset.kind;
    e.preventDefault();
    if(!state[k][i])return;
    activate(k,i);draw(e.target.dataset.action,true);
    document.activeElement.scrollIntoView({block:'nearest'});
  }
});
new ResizeObserver(paint).observe($('#chart'));
draw(null,true);
if(state.draft)edit();
