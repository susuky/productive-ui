'use strict';
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const paths={
 edit:'M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
 undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',
 redo:'M15 5l6 6-6 6M20 11H10q-7 0-7 8',
 plus:'M12 4v16M4 12h16',
 open:'M3 19V5h7l2 3h9v3M3 19h16l3-8H6z',
 save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',
 info:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 11v5M12 7.5V8',
 cursor:'M5 3l4 17 3.5-6.5L20 11zM13 14l6 6',
 up:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
 down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 close:'M5 5l14 14M19 5 5 19',
 check:'M5 12l4 4 10-10',
 warning:'M12 3 2 21h20zM12 10v4m0 3v.5',
 reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7'
};
function icon(key){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'}
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
function esc(s) {
 return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const storeKey='calibra/workspace/'+new URL('.',location.href).pathname;
let project,fit,storageIssue='',timer;
const undoStack=[],redoStack=[];
function tableRows(kind){return kind==='std'?project.standards:project.unknowns}
function autoSave(){
 try{localStorage.setItem(storeKey,JSON.stringify(project));storageIssue=''}
 catch{storageIssue='本機儲存失敗，請儲存工作檔。'}
 $('#saved').classList.toggle('failed',!!storageIssue);
 $('#saved').innerHTML=storageIssue?icon('warning')+'未儲存':icon('check')+'已儲存於本機';
 $('#saved').title=storageIssue||'自動儲存於此瀏覽器';
}
function flash(message,action=''){
 clearTimeout(timer);
 const box=$('#flash');
 box.classList.toggle('error',action==='error');
 box.hidden=false;
 box.textContent=message;
 if(action==='undo') {
   const button=document.createElement('button');button.textContent='復原';button.onclick=()=>travel(false);box.append(button);
 }
 timer=setTimeout(()=>box.hidden=true,action==='error'?5500:3200);
}
function commit(update,msg,preserve=false){
 const previous=JSON.stringify(project);
 update();
 if(JSON.stringify(project)===previous)return;
 undoStack.push(previous);
 if(undoStack.length>60)undoStack.shift();
 redoStack.length=0;
 render(preserve);
 if(msg)flash(msg,'undo');else $('#flash').hidden=true;
}
function travel(forward){
 const from=forward?redoStack:undoStack,to=forward?undoStack:redoStack;
 if(!from.length)return;
 to.push(JSON.stringify(project));
 project=JSON.parse(from.pop());
 render();
 flash(forward?'已重做':'已復原');
}
function focusResponse(kind,i){
 const field=$('#'+(kind==='std'?'standards':'unknowns')+' tbody tr[data-i="'+i+'"] input.edit');
 if(field){field.focus();field.select()}
}
function updateResponse(kind,i,value,keep=true){
 const row=tableRows(kind)[i];
 if(row.response===value)return;
 commit(()=>{
   if(!own(row,'original'))row.original=row.response;
   row.response=value;
   if(row.original===value)delete row.original;
 },'',keep);
}
function includePoint(i,on=true,viaPlot=''){
 const row=project.standards[i];
 commit(()=>{row.included=on},'',true);
 if(viaPlot)$('#'+viaPlot+' [data-idx="'+i+'"]')?.focus({preventScroll:true});
}
function nice(n,precision=8){
 if(!Number.isFinite(n))return '—';
 return String(Number(n.toPrecision(precision)));
}
function signedResidual(n){
 if(!Number.isFinite(n))return '—';
 if(Math.abs(n)<=fit.tolerance)return '0.0000';
 return (n>0?'+':'−')+(Math.abs(n)<.00005||Math.abs(n)>=10000?Math.abs(n).toExponential(2):Math.abs(n).toFixed(4));
}
function displayResult(n){
 if(!Number.isFinite(n))return '—';
 if(Math.abs(n)>=1e6||n!==0&&Math.abs(n)<.00005)return n.toExponential(5);
 return n.toFixed(4).replace(/^-0\.0000$/,'0.0000');
}
function idButton(row,kind,i){
 return '<button type="button" title="編輯'+kindName[kind]+' '+esc(row.id)+'" data-edit="'+i+'" aria-label="編輯 '+esc(row.id)+'">'+esc(row.id)+'</button>';
}
function rowHTML(row,kind,i){
 const std=kind==='std',id=esc(row.id),button=idButton(row,kind,i);
 return '<tr data-i="'+i+'">'+(std?'<td class="center"><label><input type="checkbox" aria-label="納入 '+id+'"></label></td>':'')+
   '<td class="idcol">'+button+'</td><td class="label">'+button+esc(row.label)+'</td>'+
   (std?'<td class="num">'+esc(row.concentration)+'</td>':'')+
   '<td class="measure"><div class="entry"><button class="reset icon" title="還原原始響應" aria-label="還原 '+id+' 原始響應" hidden>'+icon('reset')+'</button>'+
   '<input type="text" spellcheck="false" autocomplete="off" class="edit" inputmode="decimal" aria-label="'+kindName[kind]+' '+id+' 響應 AU"></div></td>'+
   '<td class="'+(std?'num residual':'value')+'"></td></tr>';
}
function syncTable(kind,preserve) {
 const std=kind==='std',rows=tableRows(kind);
 const table=std?$('#standards'):$('#unknowns'),body=table.tBodies[0];
 const scroller=$('#'+kind+'scroll');
 scroller.hidden=!rows.length;
 $(std?'#emptyStd':'#emptyUnk').hidden=!!rows.length;
 $('#count'+kind).textContent=std?fit.count+' / '+rows.length+' 納入':rows.length+' 筆';
 const canExport=rows.length&&(std||fit.usable&&rows.every(row=>Number.isFinite(fit.concentration(row))));
 $('#export'+kind).disabled=!canExport;
 if(!preserve)body.innerHTML=rows.map((row,i)=>rowHTML(row,kind,i)).join('');
 const maxAbs=std&&fit.valid?rows.reduce((m,r)=>r.included?Math.max(m,Math.abs(fit.residual(r))):m,0):0;
 Array.from(body.rows).forEach((tr,i)=>{
   const row=rows[i],field=tr.querySelector('.edit'),reset=tr.querySelector('.reset');
   if(field!==document.activeElement || field.value!==row.response)field.value=row.response;
   field.removeAttribute('aria-invalid');
   field.title='響應 '+row.response+' AU，按 Enter 套用';
   field.parentElement.classList.toggle('changed',own(row,'original'));
   reset.hidden=!own(row,'original');
   if(!reset.hidden)reset.title='還原為 '+row.original+' AU';
   const cell=tr.lastElementChild;
   cell.title='';
   if(std){
     tr.classList.toggle('out',!row.included);
     const checkbox=tr.querySelector('input[type=checkbox]');
     checkbox.checked=row.included;
     checkbox.parentElement.title=(row.included?'排除 ':'納回 ')+row.id;
     if(!row.included){cell.innerHTML='<span class="outmark">已排除</span>';return}
     if(!fit.valid){cell.textContent='—';return}
     const d=fit.residual(row);
     const width=maxAbs>fit.tolerance?50*Math.abs(d)/maxAbs:0;
     cell.innerHTML='<span aria-hidden="true" class="indicator"><i class="'+(d<0?'neg':'')+'" style="'+(d<0?'right':'left')+':50%;width:'+width+'%"></i></span>'+signedResidual(d);
     cell.title='殘差 '+nice(Math.abs(d)<=fit.tolerance?0:d,15)+' AU，擬合響應 '+nice(fit.predict(row.concentration),15)+' AU';
   }else{
     if(!fit.usable){cell.textContent='—';cell.title=fit.error;return}
     const n=fit.concentration(row);
     if(!Number.isFinite(n)){cell.textContent='超出數值範圍';return}
     const tolerance=Math.max(Math.abs(fit.min),Math.abs(fit.max),Math.abs(n))*1e-13;
     const outside=n<fit.min-tolerance||n>fit.max+tolerance;
     cell.innerHTML=displayResult(n)+(outside?'<span class="extrapolate">外推</span>':'');
     cell.title=fixedResult(n)+' mg/L'+(outside?'，超出校正範圍 '+nice(fit.min)+' 至 '+nice(fit.max)+' mg/L':'');
   }
 });
}
function render(preserve=false){
 fit=fitLine(project.standards);
 const blank=!project.standards.length&&!project.unknowns.length;
 $('main').classList.toggle('starting',blank);
 $('#name').textContent=project.name;
 document.title=project.name+' · Calibra 校正曲線工作台';
 $('#undo').disabled=!undoStack.length;
 $('#redo').disabled=!redoStack.length;
 $('#exkey').hidden=project.standards.length===fit.count;
 const equation=fit.valid?'<em>y</em> = '+nice(fit.slope,6)+'<em>x</em> '+(fit.intercept<0?'−':'+')+' '+nice(Math.abs(fit.intercept),6):'';
 const stat=(lab,val,title,cls='')=>'<div class="metricBlock" title="'+title+'"><span class="lab">'+lab+'</span><span class="metric '+cls+'">'+val+'</span></div>';
 $('#stats').innerHTML=blank?'匯入標準品與未知樣本 CSV，或點選「＋」逐筆輸入。':(fit.valid?
   stat('擬合方程式',equation,'斜率 '+nice(fit.slope,15)+'，截距 '+nice(fit.intercept,15),'equation')+
   stat('決定係數 R²',fit.r2===null?'—':fit.r2.toFixed(5),nice(fit.r2,15))+
   stat('RMSE (AU)',displayResult(fit.rmse<=fit.tolerance?0:fit.rmse),nice(fit.rmse<=fit.tolerance?0:fit.rmse,15)):'')+
   (fit.error?'<span class="warning">'+fit.error+'</span>':'');
 $('#resInfo').textContent=fit.valid?'實測響應 − 擬合響應':'';
 syncTable('std',preserve);
 syncTable('unk',preserve);
 autoSave();
 draw();
}
for(const kind of ['std','unk']){
 const table=$(kind==='std'?'#standards':'#unknowns');
 table.addEventListener('change',e=>{
   const tr=e.target.closest('tr');
   if(!tr)return;
   const i=Number(tr.dataset.i);
   if(e.target.matches('[type=checkbox]'))includePoint(i,e.target.checked);
 });
 table.addEventListener('click',e=>{
   const button=e.target.closest('button');
   if(!button)return;
   const i=Number(button.closest('tr').dataset.i);
   if(button.matches('.reset')) updateResponse(kind,i,tableRows(kind)[i].original);
   if(button.hasAttribute('data-edit')) editRow(kind,i);
 });
 table.addEventListener('focusin',e=>{
   if(e.target.matches('.edit'))e.target.select();
 });
 table.addEventListener('focusout',e=>{
   const field=e.target;
   if(!field.matches('.edit'))return;
   const i=Number(field.closest('tr').dataset.i);
   try{const value=decimal(field.value);field.value=value;updateResponse(kind,i,value)}
   catch{field.value=tableRows(kind)[i].response;field.removeAttribute('aria-invalid');flash('響應需填入數值，已保留原值。','error')}
 });
 table.addEventListener('keydown',e=>{
   const field=e.target;
   if(!field.matches('.edit'))return;
   const i=Number(field.closest('tr').dataset.i);
   if(e.key==='Enter'){
     e.preventDefault();
     try{decimal(field.value);field.blur()}
     catch{field.setAttribute('aria-invalid','true');field.select();flash('請輸入有效響應，或按 Esc 還原。','error')}
   }else if(e.key==='Escape'){field.value=tableRows(kind)[i].response;field.removeAttribute('aria-invalid');field.blur()}
 });
 table.addEventListener('input',e=>e.target.removeAttribute('aria-invalid'));
 $('#add'+kind).onclick=()=>editRow(kind);
 $('#import'+kind).onclick=()=>$('#'+kind+'file').click();
 $('#export'+kind).onclick=()=>{
   const standards=kind==='std';
   const records=standards?project.standards:project.unknowns.map(row=>({...row,concentration:fixedResult(fit.concentration(row))}));
   download(standards?'standards.csv':'results.csv',toCSV(standards?fields.std:[...fields.unk,'concentration'],records),'text/csv;charset=utf-8');
 };
}

$('#undo').onclick=()=>travel(false);
$('#redo').onclick=()=>travel(true);
document.addEventListener('keydown',e=>{
 if($('#dialog').open||!(e.ctrlKey||e.metaKey))return;
 const key=e.key.toLowerCase();
 if(key==='s'){e.preventDefault();if(e.target.matches('input.edit'))e.target.blur();$('#save').click()}
 if(e.target.matches('input,textarea'))return;
 if(key==='z'||key==='y'){e.preventDefault();travel(e.shiftKey||key==='y')}
});

window.addEventListener('pagehide',()=>{
 const field=document.activeElement;
 if(field?.matches('input.edit'))field.blur();
});
const dlg=$('#dialog');
$('#close').onclick=$('#cancel').onclick=()=>dlg.close();
function modal(title,html,label,onConfirm,extra){
 $('#modalTitle').textContent=title;
 $('#detail').innerHTML=html;
 $('#problem').hidden=true;
 $('#cancel').hidden=!onConfirm;
 $('#confirm').textContent=label;
 $('#extra').hidden=!extra;
 if(extra){
   $('#extra').classList.toggle('danger',!!extra.danger);
   $('#extra').textContent=extra.label;
   $('#extra').onclick=()=>{extra.action();dlg.close()};
 }
 $('#dialogForm').onsubmit=e=>{
   e.preventDefault();
   try{if(onConfirm)onConfirm();dlg.close()}
   catch(err){$('#problem').hidden=false;$('#problem').textContent=err.message}
 };
 dlg.showModal();
 const input=$('#detail input:not([type=checkbox])');
 if(input){input.focus();input.select()}
 else $('#confirm').focus();
}
function editRow(kind,index){
 const rows=tableRows(kind),std=kind==='std',editing=index!==undefined;
 const record=editing?rows[index]:{id:'',label:'',response:'',concentration:'',included:true};
 const field=(id,label,value)=>'<label>'+label+'<input type="text" id="'+id+'" required autocomplete="off" value="'+esc(value)+'"></label>';
 const html=field('rowId','ID',record.id)+'<label>名稱<textarea id="rowLabel" rows="2"></textarea></label>'+
   (std?field('rowConc','濃度 (mg/L)',record.concentration):'')+
   field('rowResponse','響應 (AU)',record.response)+
   (std?'<label><input id="rowIncluded" type="checkbox" '+(record.included?'checked':'')+'>納入擬合</label>':'');
 modal((editing?'編輯':'新增')+kindName[kind],html,editing?'套用變更':'新增',()=>{
   const row={...record,id:$('#rowId').value,label:$('#rowLabel').value,response:decimal($('#rowResponse').value)};
   if(!row.id.trim())throw Error('請填入 ID。');
   if(rows.some((r,j)=>j!==index&&r.id===row.id))throw Error('此 ID 已存在，請使用其他 ID。');
   if(std){row.concentration=decimal($('#rowConc').value);row.included=$('#rowIncluded').checked}
   else{delete row.included;delete row.concentration}
   if(editing){
     if(row.id===record.id.replace(/[\r\n]/g,''))row.id=record.id;
     if(row.label===record.label.replace(/\r\n?/g,'\n'))row.label=record.label;
     if(row.response!==record.response&&!own(row,'original'))row.original=record.response;
     if(row.original===row.response)delete row.original;
   }
   commit(()=>{if(editing)rows[index]=row;else rows.push(row)},(editing?'已更新 ':'已新增 ')+row.id);
   if(!editing){const div=$('#'+kind+'scroll');div.scrollTop=div.scrollHeight}
 },editing?{label:'刪除此筆',danger:true,action:()=>commit(()=>rows.splice(index,1),'已刪除 '+record.id)}:null);
 $('#rowLabel').value=record.label;
}
function promptName(create){
 modal(create?'新增分析':'重新命名分析','<label>分析名稱<input id="fileName" required maxlength="120" value="'+esc(create?'未命名分析':project.name)+'"></label>'+
   (create?'<p>新分析會取代目前的本機紀錄。可先儲存工作檔，保留這次分析。</p>':''),
   create?'建立空白分析':'重新命名',()=>{
     const name=$('#fileName').value.trim();
     if(!name)throw Error('請填入分析名稱。');
     commit(()=>{if(create)project=makeProject(name);else project.name=name},create?'已建立空白分析':'已更新名稱');
   },create?{label:'載入範例',action:()=>commit(()=>project=demo(),'已載入範例')}:null);
}
$('#new').onclick=()=>promptName(true);
$('#new').setAttribute('aria-label','新增分析');
$('#new').title='新增空白分析或載入範例';
$('#rename').onclick=()=>promptName(false);
$('#rename').setAttribute('aria-label','重新命名分析');
$('#about').onclick=()=>{
 const metric=(name,n)=>'<dt>'+name+'</dt><dd>'+nice(n,15)+'</dd>';
 modal('線性擬合','<p>使用已納入的標準品，以普通最小平方法估計斜率與自由截距。</p>'+
   '<p>響應 (AU) = 斜率 × 濃度 (mg/L) + 截距</p>'+
   (fit.valid?'<dl>'+metric('斜率',fit.slope)+metric('截距',fit.intercept)+metric('決定係數 R²',fit.r2)+metric('RMSE (AU)',fit.rmse<=fit.tolerance?0:fit.rmse)+'</dl>':'')+
   '<p>殘差是實測響應減去擬合響應。點選圖上的標準品或切換「納入」即可重算。</p>'+
   '<p>未知樣本濃度 = (響應 − 截距) ÷ 斜率。超出已納入標準品濃度範圍的結果標為「外推」。</p>'+
   '<p>直接更改響應後按 Enter 套用。點選 ID 可編輯其餘欄位。</p>','關閉');
};
function download(name,body,mime){
 const url=URL.createObjectURL(new Blob([body],{type:mime}));
 const link=document.createElement('a');link.href=url;link.download=name;
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),15000);
 flash('已匯出 '+name);
}
$('#save').onclick=()=>{
 const analysis={model:'OLS',freeIntercept:true,concentrationUnit:'mg/L',responseUnit:'AU',count:fit.count};
 if(fit.valid)Object.assign(analysis,{slope:fit.slope,intercept:fit.intercept,rSquared:fit.r2,rmse:fit.rmse});
 analysis.residuals=fit.valid?project.standards.filter(row=>row.included).map(row=>({id:row.id,residual:fit.residual(row)})):[];
 analysis.results=project.unknowns.map(row=>({id:row.id,concentration:fit.usable?fit.concentration(row):null}));
 const name=project.name.replace(/[\\/:*?"<>|]/g,'_');
 download(name+'.calibra.json',JSON.stringify({...project,analysis},null,2),'application/json;charset=utf-8');
};
$('#open').onclick=()=>$('#workfile').click();
for(const kind of ['std','unk','work']) {
 const input=$('#'+kind+'file');
 input.onchange=async()=>{
   const file=input.files[0];
   if(!file)return;
   input.value='';
   try {
     const source=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
     if(kind==='work'){
       const next=readProject(source);
       commit(()=>project=next,'已開啟 '+next.name);
     }else{
       const rows=parseCSV(kind,source);
       commit(()=>{
         if(kind==='std')project.standards=rows;
         else project.unknowns=rows;
         if(project.name==='範例分析'||project.name==='未命名分析')project.name=file.name.replace(/\.csv$/i,'')||'新分析';
       },'已匯入 '+rows.length+' 筆'+kindName[kind]);
       $('#'+kind+'scroll').scrollTop=0;
     }
   }catch(err){
     modal(kind==='work'?'無法開啟工作檔':'匯入失敗','<p>'+esc(err instanceof TypeError?'請選取 UTF-8 編碼的檔案。':err.message)+'</p><p>目前的分析已保留。</p>','關閉');
   }
 };
}
function start(){
 let message='';
 try{
   const saved=localStorage.getItem(storeKey);
   project=saved?readProject(saved):demo();
 }catch{
   project=demo();
   message='無法讀取本機資料，已載入範例。';
 }
 render();
 if(storageIssue||message)flash(storageIssue||message,'error');
}
