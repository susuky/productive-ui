'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const el=id=>document.getElementById(id);
function esc(x){return String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
const paths={
 edit:'m15 5 4 4 M3 21l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16Z',
 undo:'M9 5l-6 6 6 6 M3 11h11c5 0 7 3 7 8',
 redo:'M15 5l6 6-6 6 M21 11H10c-5 0-7 3-7 8',
 plus:'M12 4v16 M4 12h16', close:'M5 5l14 14 M5 19 19 5',
 check:'M4 12l5 5L20 6', done:'M4 12l5 5L20 6',
 folder:'M3 18V6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v1 M3 19l3-8h16l-3 9H3z',
 save:'M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M8 3v6h8V3 M7 21v-7h10v7',
 upload:'M12 16V3M6 9l6-6 6 6 M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5',
 download:'M12 3v12M6 9l6 6 6-6 M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5',
 more:'M4 12h.5m7.25 0h.5m7.25 0h.5',
 sample:'M8 3h8 M9 3v9l-5 8q0 1 1 1h14q1 0 1-1l-5-8V3 M7 15h10',
 chart:'M3 3v18h18M7 16l12-11M8 8h1m8 8h1',
 table:'M3 4h18v16H3Z M3 10h18M3 15h18M9 4v16',
 cross:'M4 4 20 20M4 20 20 4',
 point:'M12 3a9 9 0 1 0 .01 0 M12 1v5M1 12h5M18 12h5M12 18v5',
 trash:'M3 12h18',back:'M3 12a9 9 0 1 1 3 7M3 5v7h7'
};
function icon(key){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(key==='more'?4:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
}
$$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
let data,before=[],after=[],fit;
const storageKey='linia/'+location.pathname.replace(/index\.html$/,'');
let noticeTimer;
function notify(msg){
 clearTimeout(noticeTimer);el('notice').textContent=msg;
 noticeTimer=setTimeout(()=>{el('notice').textContent=''},3000);
}
function clearNotice(){
 if(el('notice').textContent){clearTimeout(noticeTimer);el('notice').textContent=''}
}
document.addEventListener('pointerdown',clearNotice,{passive:true});
document.addEventListener('keydown',clearNotice);
function persist(){
 let saved=true;
 try{localStorage.setItem(storageKey,JSON.stringify({data,before,after}))}
 catch{saved=false}
 el('saved').innerHTML=saved?icon('done')+'已存於本機':'未儲存';
 el('write-error').hidden=saved;
}
function init(){
 let resume;
 try{resume=JSON.parse(localStorage.getItem(storageKey))}catch{}
 if(resume)({data,before,after}=resume);
 else data=demonstration();
 render();
}
function locate(kind,id){return data[kind].find(r=>r.id===id)}
function chosen(){return data.selection&&locate(data.selection.kind,data.selection.id)}
function choose(kind,id){
 if(data.selection?.kind===kind&&data.selection.id===id)return;
 data.selection={kind,id};
 drawSelection();persist();
}
function apply(action,inverse){
 const value=inverse?action.prev:action.next;
 if(action.type==='replace')data=structuredClone(value);
 else if(action.type==='rename')data.title=value;
 else {
  const {kind,id,field}=action;
  locate(kind,id)[field]=value;
  data.selection={kind,id};
 }
}
function historyAction(reverse){
 const from=reverse?before:after,to=reverse?after:before;
 if(!from.length)return;
 const action=from.pop();
 apply(action,reverse);
 to.push(action);
 render(action.type==='cell');
 notify((reverse?'已復原「':'已重做「')+action.name+'」');
}
function commit(action){
 apply(action,false);before.push(action);after=[];
 render(action.type==='cell');
}
function replace(next,name){
 commit({type:'replace',prev:structuredClone(data),next,name});
 window.scrollTo(0,0);notify('已'+name);
}
function updateCell(kind,i,field,value){
 const r=data[kind][i],prev=r[field];
 if(prev===value)return;
 const name=field==='included'?((value?'納入 ':'排除 ')+r.id):r.id+' 反應值 '+prev+' → '+value+' AU';
 commit({type:'cell',kind,id:r.id,field,prev,next:value,name});
}
function forRow(kind,r,i){
 const std=kind==='standards',name=esc(r.label),id=esc(r.id);
 const idText=kindName[kind]+' '+id+' '+name;
 const start='<tr data-kind="'+kind+'" data-index="'+i+'">';
 const checkbox='<td class="include"><label><input type="checkbox" aria-label="納入標準品 '+id+' '+name+'" '+(r.included?'checked':'')+'></label></td>';
 const identity='<th scope="row"><button class="record" data-action="select" title="在圖上查看'+idText+'"><span class="tag">'+id+'</span> <span class="label">'+name+'</span></button></th>';
 const concentration='<td class="conc" data-label="濃度 mg/L" title="'+esc(r.concentration)+' mg/L">'+esc(r.concentration)+'</td>';
 const response='<td class="resp" data-label="反應值 AU"><input type="text" inputmode="decimal" spellcheck="false" autocomplete="off" aria-label="'+idText+' 反應值 AU" title="編輯 '+id+' 反應值（AU）" value="'+esc(r.response)+'"></td>';
 return start+(std?checkbox:'')+identity+(std?concentration:'')+response+'<td class="value" data-label="'+(std?'殘差 AU':'濃度 mg/L')+'"></td></tr>';
}
function renderTable(kind){
 const std=kind==='standards',rows=data[kind],container=el(std?'standard-table':'unknown-table');
 const empty='<div class="empty"><button data-action="import">'+icon('upload')+'匯入'+kindName[kind]+' CSV</button></div>';
 if(!rows.length){container.innerHTML=empty;return}
 const unit='<span class="unit">mg/L</span>',au='<span class="unit">AU</span>';
 container.innerHTML='<table aria-label="'+kindName[kind]+'"><thead><tr>'+
 (std?'<th class="include">納入</th>':'')+'<th class="identity">ID ・ 名稱</th>'+
 (std?'<th class="conc">濃度 '+unit+'</th>':'')+
 '<th class="resp">反應值 '+au+'</th><th class="value">'+(std?'殘差 '+au:'濃度 '+unit)+'</th></tr></thead><tbody>'+
 rows.map((r,i)=>forRow(kind,r,i)).join('')+'</tbody></table>';
}
function renderCells(){
 for(let tr of $$('tbody tr')){
  const {kind,index}=tr.dataset,r=data[kind][index],std=kind==='standards';
  const input=tr.querySelector('.resp input');
  input.title='編輯 '+r.id+' 反應值（'+r.response+' AU）';
  if(document.activeElement!==input&&input.value!==r.response){
   input.value=r.response;input.removeAttribute('aria-invalid');
  }
  if(std){
   tr.querySelector('.include input').checked=r.included;
   tr.classList.toggle('excluded',!r.included);
  }
  const value=fit.error?null:std?(r.included?fit.residual(r):null):fit.inverse(r.response);
  const cell=tr.querySelector('.value');
  const outside=!std&&Number.isFinite(value)&&(value<fit.min||value>fit.max);
  cell.textContent=std&&!r.included?'已排除':measure(value,std);
  if(outside)cell.insertAdjacentHTML('beforeend','<small>外推</small>');
  cell.title=Number.isFinite(value)?value+(std?' AU':' mg/L'):'';
  cell.classList.toggle('extreme',r===fit.extreme);
 }
}
function render(onlyCells=false){
 fit=regress(data.standards);
 if(!chosen()){
  const first=fit.extreme||data.standards[0]||data.unknowns[0];
  data.selection=first?{kind:data.standards.length?'standards':'unknowns',id:first.id}:null;
 }
 el('title').textContent=data.title;el('rename').title='重新命名「'+data.title+'」';
 document.title=data.title+' · Linia 校正曲線';
 for(const key of ['undo','redo']){
  const stack=key==='undo'?before:after;
  const btn=el(key),title=(key==='undo'?'復原':'重做')+(stack.length?'「'+stack.at(-1).name+'」':'');
  btn.disabled=!stack.length;btn.title=title;btn.setAttribute('aria-label',title);
 }
 el('legendX').hidden=fit.n===data.standards.length;
 el('unknown-count').textContent=data.unknowns.length+' 筆';
 el('standard-count').textContent='納入 '+fit.n+' / '+data.standards.length;
 el('results').disabled=!fit.slope||!data.unknowns.length||data.unknowns.some(r=>!Number.isFinite(fit.inverse(r.response)));
 el('standards-csv').disabled=!data.standards.length;
 const eq=el('equation');
 if(fit.error){
  eq.innerHTML='<span class="reason">'+(data.standards.length?fit.error:'匯入標準品，開始線性擬合。')+'</span>';
 }else{
  const text='<strong title="斜率 '+fit.slope+'，截距 '+fit.intercept+'"><em>y</em> = '+concise(fit.slope,8)+'<em>x</em> '+(fit.intercept<0?'−':'+')+' '+concise(Math.abs(fit.intercept),7)+'</strong>';
  eq.innerHTML=text+'<span class="r2">R² <b>'+measure(fit.r2)+'</b></span>'+(!fit.slope?'<span class="reason">斜率為零，請檢查標準品反應值後再換算濃度。</span>':'');
 }
 if(!onlyCells)for(let kind of Object.keys(headers))renderTable(kind);
 renderCells();drawSelection();persist();
}
function drawSelection(){
 const r=chosen(),detail=el('detail');
 for(let row of $$('tbody tr')){
  const sel=data[row.dataset.kind][row.dataset.index]===r;
  row.classList.toggle('active',sel);row.querySelector('.record').setAttribute('aria-pressed',sel);
 }
 if(!r){
  detail.innerHTML='<button data-action="demo">'+icon('back')+'載入示範分析</button>';
 }else{
  const std=data.selection.kind==='standards',extreme=r===fit.extreme;
  const caption=std?(!r.included?'已排除':extreme?'最大絕對殘差':'殘差'):'換算濃度';
  const value=fit.error?null:std?(r.included?fit.residual(r):null):fit.inverse(r.response);
  const identity='<div class="focusname"><span class="tag">'+esc(r.id)+'</span><b>'+esc(r.label)+'</b><span class="readout">'+(std?esc(r.concentration)+' mg/L　·　':'')+esc(r.response)+' AU</span></div>';
  const right='<div class="focusval"><span>'+caption+'</span>'+(Number.isFinite(value)?'<b>'+measure(value,std)+' <span>'+(std?'AU':'mg/L')+'</span></b>':'')+'</div>';
  const button=std?'<button data-action="toggle">'+icon(r.included?'trash':'plus')+(r.included?'排除此點':'重新納入')+'</button>':'<button data-action="jump">'+icon('point')+'查看樣本</button>';
  detail.classList.toggle('marked',extreme);
  detail.innerHTML=identity+right+button;
 }
 drawPlot();
}
function rowFor(kind,i){return $('tr[data-kind="'+kind+'"][data-index="'+i+'"]')}
function editResponse(input){
 const row=input.closest('tr'),{kind,index}=row.dataset,r=data[kind][index];
 const value=input.value.trim();
 if(!numeric(value)){
  input.setAttribute('aria-invalid','true');
  input.setCustomValidity('請輸入有效的反應值。按 Esc 還原原值。');
  input.reportValidity();return false;
 }
 input.removeAttribute('aria-invalid');input.setCustomValidity('');
 input.value=value;
 if(r.response!==value)updateCell(kind,+index,'response',value);
 return true;
}
document.addEventListener('focusin',e=>{
 const tr=e.target.closest('tbody tr');
 if(tr&&e.target.matches('input')){choose(tr.dataset.kind,data[tr.dataset.kind][tr.dataset.index].id);if(e.target.type==='text')e.target.select()}
});
document.addEventListener('input',e=>{
 if(e.target.matches('.resp input')){e.target.setCustomValidity('');e.target.removeAttribute('aria-invalid')}
});
document.addEventListener('change',e=>{
 const tr=e.target.closest('tbody tr');
 if(!tr)return;
 if(e.target.matches('input[type=checkbox]'))updateCell(tr.dataset.kind,+tr.dataset.index,'included',e.target.checked);
 if(e.target.matches('.resp input'))editResponse(e.target);
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 const t=e.target;
 if(t.matches('.resp input')){
  if(e.key==='Escape'){
   const {kind,index}=t.closest('tr').dataset;
   t.value=data[kind][index].response;t.removeAttribute('aria-invalid');t.setCustomValidity('');t.blur();
  }else if(e.key==='Enter'&&editResponse(t))t.blur();
  return;
 }
 if(el('dialog').open||t.matches('input,textarea,[contenteditable]'))return;
 const key=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&(key==='z'||key==='y')){
  e.preventDefault();historyAction(key==='z'&&!e.shiftKey);
 }
});

const dialog=el('dialog'),body=el('modal-body');
function button(action,label,symbol){
 return '<button type="button" data-action="'+action+'">'+(symbol?icon(symbol):'')+label+'</button>';
}
function modal(title,content,submitLabel,callback){
 el('dialog-title').textContent=title;
 body.innerHTML=content+'<p id="msg" role="alert" hidden></p>'+(submitLabel?'<footer>'+button('cancel','取消')+'<button type="submit" class="mainbtn">'+submitLabel+'</button></footer>':'');
 body.onsubmit=async e=>{
  e.preventDefault();
  if(!callback)return;
  const submit=body.querySelector('button[type=submit]');
  submit.disabled=true;
  try{await callback()}
  catch(err){showError(err.message)}
  finally{submit.disabled=false}
 };
 if(!dialog.open)dialog.showModal();
 (body.querySelector('input:not([type=file]),button:not([data-action=cancel])')||$('.modalhead button')).focus();
}
function showError(msg){el('msg').hidden=!msg;el('msg').textContent=msg}
function showNew(){
 modal('新增分析','<label for="newname">分析名稱</label><input id="newname" type="text" autocomplete="off" placeholder="未命名分析"><p>從空白分析開始。若要另存目前的「'+esc(data.title)+'」，請先'+button('save','下載工作檔')+'。</p><div class="demo-choice">'+button('demo','載入示範分析','back')+'</div>','建立空白分析',()=>{
  const next=fresh(el('newname').value.trim()||'未命名分析');
  dialog.close();replace(next,'建立空白分析');
 });
}
function showName(){
 modal('重新命名分析','<label for="newname">分析名稱</label><input id="newname" type="text" required autocomplete="off">','套用',()=>{
  let next=el('newname').value.trim();if(!next)throw Error('請輸入分析名稱。');
  dialog.close();if(next!==data.title)commit({type:'rename',name:'重新命名',prev:data.title,next});
 });
 el('newname').value=data.title;el('newname').select();
}
function saveAs(file,contents,type){
 const url=URL.createObjectURL(new Blob([contents],{type:type+';charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=file;
 a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function exportWork(){
 const currentFit=fit.error?null:{slope:fit.slope,intercept:fit.intercept,rSquared:fit.r2};
 const work={format:'Linia',...data,fit:currentFit};
 saveAs(data.title+'.linia.json',JSON.stringify(work,null,2),'application/json');
}
function importWork(source){
 let obj;
 try{obj=JSON.parse(source)}catch{throw Error('工作檔格式錯誤。請選擇 Linia 的 .json 工作檔。')}
 if(!obj||obj.format!=='Linia'||typeof obj.title!=='string')throw Error('請選擇由 Linia 儲存的 .json 工作檔。');
 const result=fresh(obj.title);
 for(const kind of Object.keys(headers))result[kind]=validate(obj[kind],kind);
 if(obj.selection&&Object.hasOwn(headers,obj.selection.kind))result.selection={kind:obj.selection.kind,id:obj.selection.id};
 return result;
}
function showUpload(work){
 const title=work?'開啟工作檔':'匯入 CSV';
 const desc=work?'選擇 .json 工作檔，接續其中的分析。':'選擇標準品、未知樣本，或同時選擇兩份 CSV。相同類型的資料會整批取代。';
 const fileInput='<label class="drop">'+icon(work?'folder':'upload')+'<b>選擇'+(work?'工作檔':'CSV 檔案')+'</b><span>或拖曳到這裡</span><input id="upload" type="file" aria-label="'+title+'" '+(work?'accept=".json,application/json"':'multiple accept=".csv,text/csv"')+'></label>';
 const specs='<details><summary>CSV 欄位與範本</summary>'+Object.keys(headers).map(k=>'<p><b>'+kindName[k]+'</b>　'+button('template-'+k,'下載範本','download')+'</p><code>'+headers[k].join(',')+'</code>').join('')+'<p>濃度單位 mg/L，反應值單位 AU。每列使用唯一 ID，納入請填 true，排除填 false。檔案使用 UTF-8。</p></details>';
 let staged=null;
 modal(title,'<p>'+desc+'</p>'+fileInput+'<div id="preview" aria-live="polite"></div>'+(work?'':specs),work?'開啟分析':'匯入資料',()=>{
  if(!staged)throw Error('請先選擇檔案。');
  dialog.close();replace(staged,work?'開啟工作檔':'匯入 CSV');
 });
 const input=el('upload'),preview=el('preview'),drop=$('.drop'),submit=$('button[type=submit]');
 submit.disabled=true;
 let cycle=0;
 async function read(files){
  const seq=++cycle;
  const next=structuredClone(data);
  const lines=[],kinds=[];
  showError('');staged=null;submit.disabled=true;
  preview.textContent=files.length?'讀取中…':'';
  if(!files.length)return;
  let file;
  try{
   if(work&&files.length!==1)throw Error('請選擇一份工作檔。');
   for(file of files){
    const text=await file.text();
    if(seq!==cycle||!dialog.open||!input.isConnected)return;
    if(work){
     staged=importWork(text);
     lines.push('<b>'+esc(staged.title)+'</b><span>標準品 '+staged.standards.length+' 筆，未知樣本 '+staged.unknowns.length+' 筆</span>');
    }else{
     const [kind,records]=readCSV(text);
     if(kinds.includes(kind))throw Error('一次請選擇一份'+kindName[kind]+' CSV。');
     kinds.push(kind);
     lines.push('<b>'+kindName[kind]+'・'+records.length+' 筆</b><span>'+esc(file.name)+'</span>');
     next[kind]=records;
    }
   }
   if(!work){
    next.selection=null;
    if(next.title==='示範分析'||next.title==='未命名分析')next.title=files[0].name.replace(/\.csv$/i,'')||'未命名分析';
    staged=next;
    for(const kind of Object.keys(headers))if(!kinds.includes(kind)&&next[kind].length)lines.push('<span>保留原有'+kindName[kind]+' '+next[kind].length+' 筆</span>');
   }
   preview.innerHTML=lines.join('');submit.disabled=false;
  }catch(err){
   staged=null;preview.textContent='';showError((file?file.name+'　':'')+err.message);
  }
 }
 input.onchange=()=>read([...input.files]);
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');read([...e.dataTransfer.files])};
}
function go(kind,i){
 const row=rowFor(kind,i);
 row.scrollIntoView({block:'nearest'});row.querySelector('.record').focus({preventScroll:true});
}
const commands={
 undo:()=>historyAction(true),redo:()=>historyAction(false),retry:persist,
 new:showNew,rename:showName,open:()=>showUpload(true),import:()=>showUpload(false),
 save:exportWork,standards:()=>saveAs('standards.csv',toCSV(data.standards,stdKeys),'text/csv'),
 results:()=>{
  const rows=data.unknowns.map(r=>({...r,concentration:precise(fit.inverse(r.response))}));
  saveAs('unknown-results.csv',toCSV(rows,resultKeys),'text/csv');
 },
 cancel:()=>dialog.close(),
 demo:()=>{dialog.close();replace(demonstration(),'載入示範分析')},
 more:()=>modal('工作檔','<div class="menu">'+button('new','新分析','plus')+button('open','開啟工作檔','folder')+button('save','儲存工作檔','save')+button('rename','重新命名','edit')+'</div><p>'+el('saved').textContent+'</p>'),
 toggle:()=>{
  const record=chosen(),i=data.standards.indexOf(record);
  updateCell('standards',i,'included',!record.included);
  $('#detail button').focus({preventScroll:true});
 },
 jump:()=>go(data.selection.kind,data[data.selection.kind].indexOf(chosen())),
 select:(btn)=>{
  const {kind,index}=btn.closest('tr').dataset;
  choose(kind,data[kind][index].id);
  if(window.matchMedia('(max-width:999px)').matches)el('curve').scrollIntoView({block:'start'});
 },
 'template-standards':()=>saveAs('standards.csv',example[0],'text/csv'),
 'template-unknowns':()=>saveAs('unknowns.csv',example[1],'text/csv'),
};
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-action]');
 if(btn){
  if(!dialog.open&&$('.resp input[aria-invalid]')&&!['undo','redo'].includes(btn.dataset.action)){
   $('.resp input[aria-invalid]').reportValidity();return;
  }
  commands[btn.dataset.action]?.(btn);return;
 }
 const row=e.target.closest('tbody tr');
 if(row&&!e.target.closest('input,label')){
  const {kind,index}=row.dataset;
  choose(kind,data[kind][index].id);
 }
});
// Reload can happen before a focused cell fires its normal change event.
window.addEventListener('pagehide',()=>{
 const input=document.activeElement;
 if(input?.matches('.resp input')&&numeric(input.value))editResponse(input);
});
