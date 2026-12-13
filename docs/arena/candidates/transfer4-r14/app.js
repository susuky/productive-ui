'use strict';
const byId = id=>document.getElementById(id);
const paths = {
  pencil:'M14.5 5.5l4 4M4 16L16.5 3.5a2.8 2.8 0 014 4L8 20l-5 1z',
  undo:'M8 5L3 10l5 5M3 10h11a6 6 0 010 12h-3',
  redo:'M16 5l5 5-5 5m5-5H10a6 6 0 000 12h3',
  add:'M12 5v14M5 12h14',
  folder:'M3 18V6a2 2 0 012-2h5l2 3h7a2 2 0 012 2v1M3 19l2.6-8.2A1.2 1.2 0 016.7 10H22l-2.3 8.2A2.5 2.5 0 0117.3 20H5a2 2 0 01-2-2',
  save:'M5 3h12l4 4v12a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2M8 3v6h8V3M7 21v-8h10v8',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4',
  upload:'M12 15V3m-5 5 5-5 5 5M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4',
  down:'M5 9l7 7 7-7',
  file:'M6 3h8l5 5v13H5V3h1M14 3v6h5M9 13h6M9 17h6',
  check:'M21.5 12a9.5 9.5 0 11-19 0 9.5 9.5 0 0119 0M7.8 12.1l3 3 5.8-6.2',
  close:'M5 5l14 14M5 19L19 5',
  chart:'M3 3v18h18M7 16l4-5 4 2 6-8'
};
function icon(name) {
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
}
for (const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));

const key='calibration-v1:' + location.pathname.replace(/index\.html$/,'');
let state, analysis, noise, toastTimer;
let past=[], future=[];
function flash(message,error=false) {
  const item=byId('toast');
  item.textContent=message;
  item.hidden=false;
  item.classList.toggle('error',error);
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>item.hidden=true,error?7000:3000);
}
function persist() {
  const saved=byId('saved');
  try {
    localStorage.setItem(key,JSON.stringify(state));
    saved.innerHTML=icon('check')+'<span>已儲存於本機</span>';
    saved.title='已儲存於本機';
    saved.classList.remove('fail');
  } catch {
    saved.textContent='本機儲存失敗';
    saved.classList.add('fail');
    flash('本機儲存失敗，請使用「儲存工作檔」保留進度。',true);
  }
}
function remember() {
  past.push(structuredClone(state));
  if (past.length>40) past.shift();
  future=[];
}
function commit(change) {
  remember();
  change();
  persist();
  render();
}
function historyMove(undo) {
  const source=undo?past:future;
  if (!source.length) return;
  (undo?future:past).push(state);
  state=source.pop();
  byId('toast').hidden=true;
  persist();
  render();
}
function toggle(index) {
  const row=state.standards[index];
  commit(()=>row.included=!row.included);
}
function format(v,precision=7) {
  if(!Number.isFinite(v)) return '—';
  return String(Number(v.toPrecision(precision))).replace(/^-/,'−');
}
function deviation(d,precision=5) {
  if (!Number.isFinite(d)) return '—';
  if (Math.abs(d)<=noise) return '0';
  return (d>0?'+':'')+format(d,precision);
}
function concentration(v) {
  if (!Number.isFinite(v)) return '—';
  if ((Math.abs(v)<1e-5 && v!==0) || Math.abs(v)>=1e7) return format(v,7);
  return v.toFixed(6).replace(/^-/,'−');
}
function editResponse(group,i,input) {
  const row=state[group][i];
  const val=input.value.trim();
  if (!decimal(val)) {
    input.value=row.response;
    flash('響應請輸入有效的數值。已保留原值 '+row.response+' AU。',true);
    byId('undo').disabled=!past.length;
    return;
  }
  if (val===row.response) {
    input.value=val;
    byId('undo').disabled=!past.length;
    return;
  }
  commit(()=>row.response=val);
}

function addRow(body,group,i) {
  const std=group==='standards', code=std?'s':'u';
  const tr=body.insertRow();
  tr.dataset.group=code;
  tr.dataset.index=i;
  const check='<td><label><input type="checkbox"></label></td>';
  tr.innerHTML=(std?check:'')+'<td class="row-id"></td><td class="label"></td>'+
    (std?'<td class="number"></td>':'')+
    '<td><div class="editor"><input class="reading" autocomplete="off" inputmode="decimal" spellcheck="false"><button class="restore" hidden>'+icon('undo')+'</button></div></td>'+
    '<td class="'+(std?'delta':'output')+'"></td>';
  if(std) tr.querySelector('[type="checkbox"]').addEventListener('change',()=>toggle(i));
  const input=tr.querySelector('.reading');
  input.addEventListener('focus',()=>input.select());
  input.addEventListener('input',()=>byId('undo').disabled=false);
  input.addEventListener('keydown',e=>{
    if (e.key==='Enter'||e.key==='Escape') {
      e.preventDefault();
      if (e.key==='Escape') input.value=state[group][i].response;
      input.blur();
    }
  });
  input.addEventListener('blur',()=>editResponse(group,i,input));
  tr.querySelector('.restore').addEventListener('click',()=>commit(()=>{
    const row=state[group][i];
    row.response=row.original;
  }));
  tr.addEventListener('pointerenter',()=>highlight(code,i));
  tr.addEventListener('pointerleave',clearHover);
  return tr;
}
function populate(group) {
  const std=group==='standards', code=std?'s':'u';
  const body=byId(code), rows=state[group];
  while (body.rows.length>rows.length) body.deleteRow(-1);
  byId(code+'-empty').hidden=!!rows.length;
  rows.forEach((row,i)=>{
    const tr=body.rows[i]||addRow(body,group,i);
    tr.querySelector('.row-id').textContent=row.id;
    tr.querySelector('.label').textContent=row.label;
    const input=tr.querySelector('.reading');
    input.setAttribute('aria-label',groupName[group]+' '+row.id+' '+row.label+' 響應 AU');
    input.value=row.response;
    input.parentElement.classList.toggle('long',row.response.length>8);
    input.title='修正響應 · '+row.response+' AU';
    const reset=tr.querySelector('.restore');
    reset.hidden=row.response===row.original;
    reset.title='還原 '+row.id+' 原始響應 '+row.original+' AU';
    reset.setAttribute('aria-label',reset.title);
    if (std) {
      tr.classList.toggle('excluded',!row.included);
      const checkbox=tr.querySelector('input[type="checkbox"]');
      checkbox.checked=row.included;
      checkbox.setAttribute('aria-label','納入標準品 '+row.id+' '+row.label);
      checkbox.parentElement.title=(row.included?'排除':'納入')+' '+row.id;
      tr.querySelector('.number').textContent=row.concentration;
      const residual=tr.querySelector('.delta'), d=analysis.residuals[i];
      residual.textContent=deviation(d);
      residual.classList.toggle('min',Number.isFinite(d) && d < -noise);
      residual.classList.toggle('plus',Number.isFinite(d) && d > noise);
      residual.title=Number.isFinite(d)?'擬合值 '+format(analysis.line(+row.concentration),11)+' AU　殘差 '+deviation(d,11)+' AU':row.included?'無擬合值':'已排除';
    } else {
      const out=tr.querySelector('.output'), v=analysis.results[i];
      out.textContent=concentration(v);
      out.title=Number.isFinite(v)?String(v)+' mg/L':'暫無法推算';
    }
  });
}
function nameWidth() {
  const input=byId('name');
  const units=Array.from(input.value).reduce((s,c)=>s+(c.charCodeAt(0)>255?1:.59),0);
  input.style.width=Math.max(5.1,units+1.15)+'em';
}
function render() {
  clearHover();
  analysis=calculate(state);
  noise=Number.EPSILON*32*state.standards.reduce((n,r)=>r.included?Math.max(n,Math.abs(+r.response)):n,0);
  const {valid,n,invertible,slope,intercept,rsq,rmse,message}=analysis;
  byId('name').value=state.name;
  nameWidth();
  document.title=state.name+' · 準線';
  byId('undo').disabled=!past.length;
  byId('redo').disabled=!future.length;
  byId('notice').hidden=!message;
  byId('notice').textContent=message;
  byId('included').textContent=n+' / '+state.standards.length+' 納入';
  byId('unknown-count').textContent=state.unknowns.length+' 筆';
  byId('results').disabled=!invertible || !state.unknowns.length || !analysis.results.every(Number.isFinite);
  byId('standards').disabled=!state.standards.length;
  byId('export').disabled=byId('results').disabled && byId('standards').disabled;
  byId('view-samples').setAttribute('aria-pressed',String(state.showUnknowns));
  byId('out-key').hidden=n===state.standards.length;
  const eq=byId('equation');
  const compact=window.innerWidth<520;
  const constant=Math.abs(intercept)<=noise?0:intercept;
  eq.innerHTML=valid?'<em>y</em> = '+format(slope,compact?5:7)+'<em>x</em>'+(constant<0?' − ':' + ')+format(Math.abs(constant),compact?5:7):'—';
  eq.title=valid?'斜率 '+slope+'　截距 '+intercept:'無擬合值';
  byId('rsq').textContent=Number.isFinite(rsq)?rsq.toFixed(compact?4:6):'—';
  byId('rsq').title=Number.isFinite(rsq)?String(rsq):'無法計算決定係數';
  byId('rmse').textContent=valid?format(rmse<=noise?0:rmse,compact?4:6):'—';
  byId('rmse').title=valid?String(rmse)+' AU':'無擬合值';
  populate('standards');
  populate('unknowns');
  draw();
}

function download(content,suffix,mime) {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}));
  link.download=state.name.replace(/[\\/:*?"<>|]/g,'_')+'-'+suffix;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function menu(open) {
  byId('options').hidden=!open;
  byId('export').setAttribute('aria-expanded',String(open));
}
async function importFiles(files,kind) {
  try {
    if (!files.length) return;
    if (files.length>2) fail('一次可匯入一份標準品和一份未知樣本 CSV。');
    const texts=await Promise.all(files.map(f=>f.text()));
    if (kind==='work'||files[0].name.toLowerCase().endsWith('.json')) {
      if (files.length!==1) fail('一次請開啟一份工作檔。');
      const parsed=readWork(JSON.parse(texts[0].replace(/^\uFEFF/,'')));
      commit(()=>state=parsed);
      flash('已開啟「'+state.name+'」');
    } else {
      const records=texts.map(t=>importCSV(t,kind));
      if (records.length===2 && records[0].group===records[1].group) fail('請選擇不同類型的 CSV 檔案。');
      commit(()=>{
        for (const record of records) state[record.group]=record.rows;
      });
      flash('已匯入'+records.map(r=>' '+r.rows.length+' 筆'+groupName[r.group]).join('、'));
    }
    byId('s-wrap').scrollTop=byId('u-wrap').scrollTop=0;
  } catch(error) {
    flash(error instanceof SyntaxError?'工作檔格式有誤，請使用「儲存工作檔」下載的 JSON 檔。':error.message,true);
  }
}
for (const [kind,id,code] of [['standards','is','s'],['unknowns','iu','u'],['work','open','work']]) {
  const input=byId('file-'+code);
  byId(id).onclick=()=>input.click();
  input.onchange=()=>{
    const files=Array.from(input.files);
    input.value='';
    importFiles(files,kind);
  };
}
document.addEventListener('dragover',e=>{
  if(e.dataTransfer.types.includes('Files')) {
    e.preventDefault();
    byId('drop').hidden=false;
  }
});
document.addEventListener('dragleave',e=>{ if (!e.relatedTarget) byId('drop').hidden=true; });
document.addEventListener('drop',e=>{
  e.preventDefault();
  byId('drop').hidden=true;
  importFiles(Array.from(e.dataTransfer.files));
});

byId('rename').onclick=()=>{byId('name').focus();byId('name').select();};
byId('name').oninput=nameWidth;
byId('name').onkeydown=e=>{
  if (e.isComposing) return;
  if(e.key==='Escape') e.target.value=state.name;
  if(e.key==='Escape'||e.key==='Enter') e.target.blur();
};
byId('name').onblur=e=>{
  const proposed=e.target.value.trim();
  if (!proposed || proposed===state.name) {
    e.target.value=state.name;
    nameWidth();
  } else commit(()=>state.name=proposed);
};
byId('start').onclick=()=>{
  byId('new-analysis').returnValue='cancel';
  byId('new-analysis').showModal();
};
byId('new-analysis').onclose=e=>{
  const answer=e.target.returnValue;
  if (answer==='empty'||answer==='demo') {
    commit(()=>state=fresh(answer==='demo'));
    byId('toast').hidden=true;
    byId('s-wrap').scrollTop=byId('u-wrap').scrollTop=0;
  }
};
byId('view-samples').onclick=()=>commit(()=>state.showUnknowns=!state.showUnknowns);
byId('undo').onclick=()=>historyMove(true);
byId('redo').onclick=()=>historyMove(false);
byId('save').onclick=()=>download(JSON.stringify(state,null,2),'工作檔.json','application/json');
byId('export').onclick=()=>menu(byId('options').hidden);
byId('results').onclick=()=>{
  if (!byId('results').disabled) download(exportCSV(state,analysis,true),'未知樣本結果.csv','text/csv');
  menu(false);
};
byId('standards').onclick=()=>{
  download(exportCSV(state,analysis,false),'標準品.csv','text/csv');
  menu(false);
};
document.addEventListener('click',e=>{
  if (!e.target.closest('.exportbox')) menu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') {menu(false);clearHover();}
  if (byId('new-analysis').open || !(e.ctrlKey||e.metaKey) || e.target.matches('input:not([type=checkbox])')) return;
  const key=e.key.toLowerCase();
  if(key==='z'||key==='y') {
    e.preventDefault();
    historyMove(key==='z'&&!e.shiftKey);
  }
  if(key==='s') {
    e.preventDefault();
    byId('save').click();
  }
});
try {
  const local=localStorage.getItem(key);
  state=local?readWork(JSON.parse(local)):fresh(true);
} catch {
  state=fresh(true);
  flash('無法開啟本機紀錄，請從工作檔載入。',true);
}
persist();
render();
enableChart();
