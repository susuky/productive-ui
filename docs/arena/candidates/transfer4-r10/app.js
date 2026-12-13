'use strict';
const $ = id=>document.getElementById(id);
const icons={
  pen:'M13 6l5 5M4 20l4.3-.9 12-12a2.1 2.1 0 0 0 0-3L20 3.8a2.1 2.1 0 0 0-3 0l-12 12Z',
  undo:'M9 4L3 10l6 6M4 10h10a7 7 0 0 1 7 7v2',
  redo:'M15 4l6 6-6 6m5-6H10a7 7 0 0 0-7 7v2',
  folder:'M3 17V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2M5 19h13q1.5 0 2-2l2-6H6l-3 6q0 2 2 2Z',
  save:'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v6h9V3M7 21v-7h10v7',
  plus:'M5 12h14M12 5v14',
  close:'M6 6l12 12M18 6 6 18',
  up:'M12 15V3M7 8l5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  down:'M12 3v12M7 10l5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  expand:'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4',
  flask:'M8 3h8m-6 0v7L4 19a1.3 1.3 0 0 0 1 2h14a1.3 1.3 0 0 0 1-2l-6-9V3M7.5 14H17M10 7h4',
  tubes:'M3 4h8m-7 0v14a3 3 0 0 0 6 0V4M4 11h6m3-7h8m-7 0v14a3 3 0 0 0 6 0V4M14 14h6',
  chart:'M3 3v16q0 2 2 2h16M7 15l5-5 3 2 6-7',
  ok:'M4 12l5 5L20 6',
  warn:'M10 4Q12 1 14 4L22 19Q22 21 20 21H4Q2 21 2 19ZM12 9v5m0 3.2v.1',
  delete:'M3 6h18M9 6V3h6v3m-10 0 1 14q0 1 2 1h8q2 0 2-1l1-14M10 10v7m4-7v7',
  new:'M5 5q0-2 2-2h7l5 5v11q0 2-2 2H7q-2 0-2-2ZM14 3v6h5M9 14h6m-3-3v6',
  saved:'M7 19H5.8a4 4 0 0 1-.6-7.9 7 7 0 0 1 13.7-1.6 5 5 0 0 1 .1 9.5h-2M9 15l2.2 2.2L16 12'
};
function icon(name){
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const key='calibra.v1:'+location.pathname.replace(/index\.html$/,'');
let project=demo, historyBack=[], historyForward=[], fit, results;
let noticeTimeout, fileAction;
function notify(message,canUndo=false){
  clearTimeout(noticeTimeout);
  $('notice').innerHTML=escapeHTML(message)+(canUndo?'<button type="button">復原</button>':'');
  if(canUndo)$('notice').querySelector('button').onclick=()=>navigate(-1);
  $('notice').hidden=false;
  noticeTimeout=setTimeout(()=>$('notice').hidden=true,3600);
}
function packageWork(){
  return {format:'Calibra/1',...project,
    analysis:{method:'OLS',intercept:fit.intercept??null,slope:fit.slope??null,r2:fit.r2??null,rmse:fit.rmse??null,concentrationUnit:'mg/L',responseUnit:'AU'},
    undo:historyBack,redo:historyForward};
}
function openProject(obj){
  if(!obj||obj.format!=='Calibra/1')throw Error('請選擇 Calibra 的 JSON 工作檔。');
  const parse = doc=>({name:String(doc.name||'未命名分析'), standards:validateRows(doc.standards,'standards'),unknowns:validateRows(doc.unknowns,'unknowns')});
  const restored=parse(obj), back=(obj.undo||[]).map(parse), forward=(obj.redo||[]).map(parse);
  project=restored;historyBack=back;historyForward=forward;
}
function persist(){
  try{
    localStorage.setItem(key,JSON.stringify(packageWork()));
    $('saved').innerHTML=icon('saved')+'<span>已儲存於本機</span>';
    $('saved').title='重新載入會自動接續目前的分析';
    $('saved').className='';
  }catch{
    $('saved').innerHTML=icon('warn')+'<span>請儲存工作檔</span>';
    $('saved').title='瀏覽器儲存空間不足或無法寫入，請儲存工作檔';
    $('saved').className='warning';
  }
}
function commit(change,message,keepInputs=false){
  historyBack.push(project);
  if(historyBack.length>50)historyBack.shift();
  project={...project,...change};
  historyForward=[];
  render(keepInputs);
  if(message)notify(message,true);
}
function navigate(dir){
  const [from,to]=dir<0?[historyBack,historyForward]:[historyForward,historyBack];
  if(!from.length)return;
  to.push(project);project=from.pop();
  $('notice').hidden=true;
  render();
}
function edit(kind,i,patch,message){
  const list=project[kind].slice();
  list[i]={...list[i],...patch};
  commit({[kind]:list},message,'response' in patch);
}
function toggle(i){
  const p=project.standards[i];
  edit('standards',i,{included:!p.included},`已${p.included?'排除':'納入'} ${p.id}`);
}
function drawTable(kind,keepInputs){
  const std=kind==='standards', rows=project[kind], title=tableNames[kind], n=rows.length, included=std&&rows.filter(p=>p.included).length;
  const canExport=std?n:n&&!fit.error&&results.every(Number.isFinite);
  const body=rows.map((r,i)=>{
    const id=escapeHTML(r.id),label=escapeHTML(r.label);
    const excluded=std&&!r.included,peak=std&&i===fit.peak;
    const result=std ? fit.residuals?.[i]:results[i];
    const extra=!std&&Number.isFinite(result)&&extrapolated(result,fit);
    const value=Number.isFinite(result)?(std?Math.abs(result)<=fit.noise?'0':signed(result):fmt(result,6)):'—';
    const resultTitle=extra?'超出已納入標準品的濃度範圍（外推）':peak?'最大絕對殘差':'';
    return `<tr data-index="${i}" class="${excluded?'excluded':''}">
      ${std?`<td class="check"><input aria-label="${id} 納入擬合" type="checkbox" ${r.included?'checked':''} title="${r.included?'排除':'納入'} ${id}"></td>`:''}
      <td class="id">${id}</td>
      <td class="label"><span>${label}</span></td>
      ${std?`<td class="num measure" title="${r.concentration}">${r.concentration}</td>`:''}
      <td class="response"><input type="text" inputmode="decimal" spellcheck="false" aria-label="${title} ${id} 響應值" value="${r.response}" title="${id} 響應值 ${r.response} AU"></td>
      <td class="num value ${peak?'peak':''}" title="${resultTitle} ${Number.isFinite(result)?String(result):''}">${extra?'<small>外推</small>':''}${peak?'<i class="peak-dot"></i>':''}${value}</td>
      <td class="more"><button type="button" title="編輯 ${id}" aria-label="編輯 ${title} ${id}" data-action="edit">${icon('pen')}</button></td>
    </tr>`;
  }).join('');
  const table=$(kind);
  if(keepInputs){
    const fragment=document.createElement('tbody');
    fragment.innerHTML=body;
    table.querySelectorAll('tbody .value').forEach((cell,i)=>cell.replaceWith(fragment.rows[i].querySelector('.value')));
    table.querySelector('[data-action=export]').disabled=!canExport;
    return;
  }
  const scroll=table.querySelector('.scroll')?.scrollTop||0;
  table.innerHTML=`
    <div class="bar">
      <h2 id="${std?'s':'u'}-title">${icon(std?'flask':'tubes')}${title}</h2>
      <span class="count">${std?`${included} / ${n} 納入`:n}</span>
      <div class="spacer"></div>
      <button data-action="import" title="匯入${title} CSV" aria-label="匯入${title} CSV">${icon('up')}匯入<span class="csv"> CSV</span></button>
      <button data-action="export" title="${std?'匯出標準品 CSV':'匯出結果 CSV'}" aria-label="${std?'匯出標準品 CSV':'匯出結果 CSV'}" ${canExport?'':'disabled'}>${icon('down')}${std?'匯出<span class="csv"> CSV</span>':'匯出結果'}</button>
      <button class="add" data-action="add" title="新增${title}" aria-label="新增${title}">${icon('plus')}</button>
    </div>
    <div class="scroll">
      <table aria-label="${title}">
        <thead><tr>${std?'<th class="check"><input type="checkbox" aria-label="全部納入" title="全選或取消全部標準品" '+(included===n&&n?'checked':'')+(n?'':' disabled')+'></th>':''}
          <th class="id">ID</th><th class="label">名稱</th>
          ${std?'<th class="measure num">濃度 <small>mg/L</small></th>':''}
          <th class="response num">響應值 <small>AU</small></th>
          <th class="num value">${std?'殘差 <small>AU</small>':'濃度 <small>mg/L</small>'}</th>
          <th class="more"></th>
        </tr></thead>
        <tbody>${body}</tbody>
      </table>
      ${n?'':`<div class="empty"><button data-action="import">${icon('up')}匯入${title} CSV</button><code>${headers[kind].join(',')}</code></div>`}
    </div>`;
  table.querySelector('.scroll').scrollTop=scroll;
  if(std)table.querySelector('thead input').indeterminate=included>0&&included<n;
}
function render(keepInputs=false){
  fit=regress(project.standards);
  results=project.unknowns.map(r=>fit.error?null:fit.inverse(+r.response));
  document.title=project.name+' · Calibra 校正曲線工作台';
  $('docName').textContent=project.name;
  $('undo').disabled=!historyBack.length;
  $('redo').disabled=!historyForward.length;
  $('notice').hidden=true;
  drawTable('standards',keepInputs);drawTable('unknowns',keepInputs);
  showMetrics();drawChart();
  persist();
}
function showRow(kind,i,on){
  $(kind).querySelector(`tr[data-index="${i}"]`)?.classList.toggle('active',on);
  document.querySelectorAll(`#graph [data-point="${kind}-${i}"]`).forEach(p=>p.classList.toggle('active',on));
}
for(const kind of Object.keys(tableNames)){
  const panel=$(kind);
  panel.onclick=e=>{
    const action=e.target.closest('button')?.dataset.action;
    if(action==='import')chooseFile(kind);
    if(action==='export')exportCSV(kind);
    if(action==='add')rowDialog(kind);
    if(action==='edit')rowDialog(kind,Number(e.target.closest('tr').dataset.index));
  };
  panel.onchange=e=>{
    const input=e.target;
    if(input.type==='checkbox'){
      if(input.closest('thead')){
        commit({standards:project.standards.map(p=>({...p,included:input.checked}))},input.checked?'已納入全部標準品':'已排除全部標準品');
      }else toggle(+input.closest('tr').dataset.index);
      return;
    }
    const i=+input.closest('tr').dataset.index;
    const prev=project[kind][i].response;
    if(!numeric(input.value)){
      input.value=prev;notify('請輸入有效的響應值，已保留原值。');return;
    }
    const next=input.value.trim();
    input.defaultValue=input.value=next;
    input.title=project[kind][i].id+' 響應值 '+next+' AU';
    if(next!==prev)edit(kind,i,{response:next},`已更新 ${project[kind][i].id} 響應值`);
  };
  panel.onkeydown=e=>{
    if(e.target.type!=='text')return;
    if(e.key==='Escape'){e.target.value=e.target.defaultValue;e.target.blur();}
    if(e.key==='Enter'){e.preventDefault();e.target.blur();}
    if(e.key==='Tab'&&e.target.value!==e.target.defaultValue){
      const i=+e.target.closest('tr').dataset.index+(e.shiftKey?-1:1);
      e.preventDefault();e.target.blur();
      panel.querySelector(`tr[data-index="${i}"] .response input`)?.select();
    }
  };
  panel.onfocusin=e=>{if(e.target.type==='text')e.target.select();};
  for(const event of ['mouseover','mouseout'])panel.addEventListener(event,e=>{
    const row=e.target.closest('tr[data-index]');
    if(row&&!row.contains(e.relatedTarget))showRow(kind,+row.dataset.index,event==='mouseover');
  });
  panel.ondragover=e=>{e.preventDefault();panel.classList.add('drag');};
  panel.ondragleave=e=>{if(!panel.contains(e.relatedTarget))panel.classList.remove('drag');};
  panel.ondrop=e=>{
    e.preventDefault();panel.classList.remove('drag');
    const file=e.dataTransfer.files[0];
    if(file)importFile(file,file.name.toLowerCase().endsWith('.json')?'work':kind);
  };
}
const modal=$('editor');
function dialog(title,body,onSave=null,remove=null){
  modal.innerHTML=`<form><div class="bar"><h2>${title}</h2><div class="spacer"></div>
   <button type="button" title="關閉" aria-label="關閉" data-cancel>${icon('close')}</button></div>
   <div class="formFields">${body}<div id="error" role="alert" hidden></div></div>
   ${onSave?`<footer>${remove?`<button type="button" class="danger" id="remove">${icon('delete')}刪除</button>`:''}
    <div class="spacer"></div><button type="button" data-cancel>取消</button><button class="primary" type="submit">儲存</button></footer>`:''}
   </form>`;
  modal.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>modal.close());
  if(remove)$('remove').onclick=()=>{modal.close();remove();};
  modal.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    try{onSave?.(Object.fromEntries(new FormData(e.target)));modal.close();}
    catch(error){$('error').textContent=error.message;$('error').hidden=false;}
  };
  modal.showModal();
}
function rowDialog(kind,i){
  const rows=project[kind],std=kind==='standards',old=rows[i],title=tableNames[kind];
  let counter=rows.length+1;
  const id=()=> (std?'s':'u')+String(counter).padStart(2,'0');
  while(rows.some(p=>p.id===id()))counter++;
  const row=old||{id:id(),label:'',response:'',concentration:'',included:true};
  dialog((old?'編輯':'新增')+title,`
    <label>ID<input name="id" value="${escapeHTML(row.id)}" required></label>
    <label>名稱<textarea name="label" rows="2">${escapeHTML(row.label)}</textarea></label>
    <div class="inline">
      ${std?`<label>濃度 (mg/L)<input name="concentration" inputmode="decimal" value="${row.concentration}" required></label>`:''}
      <label>響應值 (AU)<input name="response" inputmode="decimal" value="${row.response}" required></label>
    </div>
    ${std?`<label class="toggle"><input type="checkbox" name="included" ${row.included?'checked':''}>納入擬合</label>`:''}`,
    values=>{
      const list=rows.slice();
      if(std)values.included=!!values.included;
      if(old&&values.label===row.label.replace(/\r\n?/g,'\n'))values.label=row.label;
      list[old?i:rows.length]=values;
      commit({[kind]:validateRows(list,kind)},(old?'已更新 ':'已新增 ')+values.id);
    },old?()=>commit({[kind]:rows.filter((_,j)=>j!==i)},'已刪除 '+old.id):null);
  modal.querySelector('textarea').value=row.label;
  modal.querySelector(old?'input[name="response"]':'input[name="id"]').select();
}
$('rename').onclick=()=>{
  dialog('重新命名分析',`<label>分析名稱<input name="name" required value="${escapeHTML(project.name)}"></label>`,v=>{
    if(!v.name.trim())throw Error('請輸入名稱。');
    commit({name:v.name.trim()});
  });
  modal.querySelector('input').select();
};
$('create').onclick=()=>{
  dialog('新增分析',`<button type="button" id="blank" class="choice">${icon('new')}空白分析</button>
   <button type="button" id="demo" class="choice">${icon('flask')}載入示範資料</button>
   <p>新分析將取代目前的分析與操作記錄。若要保留，請先儲存工作檔。</p>`);
  const start=doc=>{
    modal.close();project=doc;historyBack=[];historyForward=[];render();
  };
  $('blank').onclick=()=>start({name:'未命名分析',standards:[],unknowns:[]});
  $('demo').onclick=()=>start(demo);
};
function chooseFile(action){
  fileAction=action;
  $('file').value='';
  $('file').accept=action==='work'?'.json,application/json':'.csv,text/csv';
  $('file').click();
}
$('open').onclick=()=>chooseFile('work');
$('file').onchange=()=>{
  const file=$('file').files[0];
  if(file)importFile(file,fileAction);
};
async function importFile(file,action){
  try{
    const raw=await file.text();
    if(action==='work'){
      openProject(JSON.parse(raw));
      render();notify('已開啟 '+project.name);
    }else{
      const rows=readTable(raw,action);
      commit({[action]:rows},`已匯入 ${rows.length} 筆${tableNames[action]}`);
    }
  }catch(err){
    dialog('無法開啟檔案',`<p>${escapeHTML(err instanceof SyntaxError?'請選擇有效的 JSON 工作檔。':err.message)}</p>`);
  }
}
function download(name,data,type){
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function exportCSV(kind){
  const std=kind==='standards';
  const rows=std?project.standards:project.unknowns.map((p,i)=>({...p,concentration:resultDecimal(results[i])}));
  download(std?'standards.csv':'results.csv',writeCSV(std?headers.standards:headers.results,rows),'text/csv');
}
function saveFile(){download(project.name+'.calibra.json',JSON.stringify(packageWork(),null,2),'application/json');}
$('save').onclick=saveFile;
$('undo').onclick=()=>navigate(-1);
$('redo').onclick=()=>navigate(1);
function expandChart(){
  const expanded=document.body.classList.toggle('expanded');
  $('expand').innerHTML=icon(expanded?'close':'expand');
  $('expand').setAttribute('aria-label',$('expand').title=expanded?'關閉放大圖表':'放大圖表');
}
$('expand').onclick=expandChart;
$('saveChart').onclick=exportGraph;
document.addEventListener('keydown',e=>{
  if(modal.open)return;
  if(e.key==='Escape'&&document.body.classList.contains('expanded'))expandChart();
  if(!e.metaKey&&!e.ctrlKey)return;
  const key=e.key.toLowerCase();
  if(key==='s'){e.preventDefault();document.activeElement.blur();saveFile();}
  if(e.target.matches('input[type="text"],textarea'))return;
  if(key==='z'||key==='y'){e.preventDefault();navigate(key==='y'||e.shiftKey?1:-1);}
});
try{
  const saved=localStorage.getItem(key);
  if(saved)openProject(JSON.parse(saved));
}catch(error){console.warn(error.message);}
render();
new ResizeObserver(drawChart).observe($('plot'));

window.addEventListener('pagehide',()=>document.activeElement.blur());
