"use strict";
const $=id=>document.getElementById(id);
const names={standards:'標準品',unknowns:'未知樣本'};
const icons={
 plus:'M12 4v16M4 12h16',
 in:'M12 16V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 out:'M12 3v13l5-5m-5 5-5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
 open:'M3 18V5q0-1 1-1h6l2 3h7q1 0 1 1v2M3 19l3-9h16l-3 10H4q-1 0-1-1Z',
 save:'M4 3h12l5 5v12q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM8 3v6h8V3M7 21v-8h10v8',
 peak:'M2 17h4l4-11 4 14 3-8h5',
 edit:'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4M3 21l1-5 4 4z',
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 undo:'M8 6l-5 5 5 5M3 11h11q6 0 6 7',
 redo:'M16 6l5 5-5 5M21 11H10q-6 0-6 7',
 close:'M5 5l14 14M5 19 19 5',
 check:'M4 13l5 5L20 6'
};
const icon=k=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(action,label,opts='',cls='',image='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" '+opts+'>'+(image?icon(image):'')+label+'</button>';
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const key='curve-workspace'+new URL('.',location.href).pathname;
const blank=()=>({version:1,standards:[],unknowns:[],selection:null,sample:false});
const exampleState=()=>({...blank(),sample:true,standards:csvData(example.standards,'standards'),unknowns:csvData(example.unknowns,'unknowns')});
function fromWork(text) {
  let s;
  try{s=JSON.parse(text)}catch{throw Error('請選擇從工作台儲存的 JSON 工作檔。')}
  if(s?.version!==1)throw Error('請選擇從工作台儲存的 JSON 工作檔。');
  for(const k of Object.keys(names)){
    for(const r of validate(s[k],k)){
      for(const h of ['past','future']){
        if(r[h]!==undefined && !(Array.isArray(r[h]) && r[h].every(isNumber)))throw Error('工作檔有無效的修正紀錄。');
      }
    }
  }
  return s;
}
let state=exampleState(),fit,chosen,kind,selectedIndex,untouched=true;
let saved=true;
try{
  const data=localStorage.getItem(key);
  if(data){state=fromWork(data);untouched=false}
}catch{saved=false}
function report(){
  $('storageError').hidden=saved;
  $('saveStatus').innerHTML=(state.sample?'範例資料':'')+
    (saved?(untouched?'':icon('check')+'已存於本機'):' 尚未儲存');
}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(state));saved=true;untouched=false}
  catch{saved=false}
  report();
}
function choose(k,index) {
  const r=state[k][index];
  state.selection=r?{kind:k,id:r.id}:null;
  kind=k;chosen=r;selectedIndex=index;
}
function recalc(){
  fit=regress(state.standards);
  const sel=state.selection;
  if(sel && (sel.kind==='standards'||sel.kind==='unknowns')){
    const i=state[sel.kind].findIndex(r=>r.id===sel.id);
    if(i>=0)return choose(sel.kind,i);
  }
  if(state.standards.length)choose('standards',fit.largest?state.standards.indexOf(fit.largest):0);
  else choose('unknowns',0);
}
function rowId(k,i){return (k==='standards'?'std':'unk')+'-'+i}
function target(k,i,type='pick'){return rowId(k,i)+'-'+type}
const isStd=()=>kind==='standards';
function values(data,k,i){
  const attrs='data-kind="'+k+'" data-index="'+i+'"';
  const id=rowId(k,i),key=esc(data.id);
  const std=k==='standards',off=std && !data.included;
  const row='<tr id="'+id+'" '+attrs+' class="'+(off?'off ':'')+(data===chosen?'current':'')+'">';
  const check=std?'<td class="check"><label><input type="checkbox" id="'+target(k,i,'check')+'" data-index="'+i+'" aria-label="納入標準品 '+key+'" '+(off?'':'checked')+'></label></td>':'';
  const pick=btn('pick','<span class="identity">'+key+'</span> <span class="nameText">'+esc(data.label)+'</span>',attrs+' id="'+target(k,i)+'" aria-pressed="'+(chosen===data)+'"','idCell');
  const concentration=std?'<td>'+esc(data.concentration)+'</td>':'';
  const edit=btn('edit',esc(data.response)+icon('edit'),attrs+' id="'+target(k,i,'edit')+'" aria-label="修正'+names[k]+' '+key+' 反應值 '+esc(data.response)+' AU"','edit');
  function reverse(action,array,title){
    return array?.length?btn(action,title,attrs+' id="'+target(k,i,action)+'" aria-label="'+title+' '+key+' 至 '+esc(array.at(-1))+' AU" title="'+title+' '+key+' 至 '+esc(array.at(-1))+' AU"','revert',action):'';
  }
  const measurement='<td><div class="measure'+(data.response.length>7?' precise'+(data.response.length<=13?' tight':''):'')+'">'+edit+reverse('undo',data.past,'復原')+reverse('redo',data.future,'重做')+'</div></td>';
  let result;
  if(std)result='<td class="resid" title="'+(off||!fit.predict?'':fit.residual(data))+'">'+(off?'已排除':fit.predict?signed(fit.residual(data),5):'—')+'</td>';
  else{
    const x=fit.slope?fit.invert(data):null;
    const outside=Number.isFinite(x) && (x<fit.min-1e-12 || x>fit.max+1e-12);
    result='<td class="result" title="'+(x??'')+'">'+number(x)+(outside?'<small>外推</small>':'')+'</td>';
  }
  return row+check+'<td class="name">'+pick+'</td>'+concentration+measurement+result+'</tr>';
}
function table(k) {
  const rows=state[k],std=k==='standards';
  const node=$(std?'standardRows':'unknownRows');
  if(!rows.length){
    node.innerHTML='<div class="empty">尚無'+names[k]+'<br>'+btn('import','匯入'+names[k]+' CSV','','outline','in')+'</div>';
    return;
  }
  const cols=(std?'<th scope="col" class="check">納入</th>':'')+'<th scope="col" class="name">ID / 名稱</th>'+
    (std?'<th scope="col">濃度 <span>mg/L</span></th>':'')+
    '<th scope="col">反應值 <span>AU</span></th>'+
    (std?'<th scope="col" title="反應值減去擬合值">殘差 <span>AU</span></th>':'<th scope="col">濃度 <span>mg/L</span></th>');
  const top=node.scrollTop;
  node.innerHTML='<table aria-label="'+names[k]+'"><thead><tr>'+cols+'</tr></thead><tbody>'+rows.map((d,i)=>values(d,k,i)).join('')+'</tbody></table>';
  node.scrollTop=top;
}
function chart(){
  drawChart($('plot'),state.standards,fit,chosen,isStd());
}
function details(){
  $('selected').hidden=!chosen;
  if(!chosen){$('selected').innerHTML='';return}
  const r=chosen;
  const label=esc(r.id);
  const norm=isStd();
  const summary='<div class="selectID"><b>'+label+'</b> '+esc(r.label)+'</div>';
  const concentration=norm?r.concentration:fit.slope?number(fit.invert(r)):'—';
  const resid=norm?(r.included?(fit.predict?'殘差 '+signed(fit.residual(r),6)+' AU':''):'已排除'):'未知樣本';
  const reading='<div class="readings"><span>濃度 '+esc(concentration)+' mg/L</span><span>'+esc(r.response)+' AU</span><strong>'+resid+'</strong></div>';
  const change=btn('edit','修正','id="editSelection" aria-label="修正 '+label+' 反應值"','','edit');
  const toggle=norm?btn('toggle',r.included?'排除':'重新納入','id="toggleSelection" aria-label="'+(r.included?'排除':'重新納入')+'標準品 '+label+'"','toggle'):'';
  const arrows=state[kind].length>1?btn('prev','','id="previous" aria-label="上一筆'+names[kind]+'"','arrow','prev')+btn('next','','id="next" aria-label="下一筆'+names[kind]+'"','arrow','next'):'';
  $('selected').innerHTML=summary+reading+'<div class="focusControls">'+arrows+change+toggle+'</div>';
}
function render(){
  const n=state.standards.length;
  $('count').textContent=fit.n+' / '+n+' 納入';
  $('unknownCount').textContent=state.unknowns.length+' 筆';
  $('excludedKey').hidden=fit.n===n;
  $('largest').disabled=!fit.largest;
  $('exportStd').disabled=!n;
  $('exportResult').disabled=!fit.slope||!state.unknowns.length;
  $('problem').hidden=!state.unknowns.length||!fit.error&&!fit.problem;
  $('problem').textContent=(fit.error||fit.problem||'')+' 暫停回算。';
  if(fit.predict){
    const active=state.standards.filter(x=>x.included);
    fit.min=Infinity;fit.max=-Infinity;
    for(const r of active){fit.min=Math.min(fit.min,+r.concentration);fit.max=Math.max(fit.max,+r.concentration)}
    const value = (v,name)=>'<span title="'+name+' '+v+'">'+number(v,8)+'</span>';
    $('metrics').innerHTML='<div class="eq"><i>y</i> = <span>'+value(fit.slope,'斜率')+'<i>x</i></span> '+(fit.intercept<0?'−':'+')+' '+value(Math.abs(fit.intercept),'截距')+'</div><div class="r2" title="'+(fit.r2??'')+'">R² = '+number(fit.r2,6)+'</div>';
  }else $('metrics').innerHTML=n?'<p class="error">'+fit.error+'</p>':'';
  table('standards');table('unknowns');details();chart();report();jump();
}
function focusControl(id){
  const item=$(id);
  if(!item)return;
  item.focus({preventScroll:true});
  const rect=item.getBoundingClientRect();
  if(rect.top<45 || rect.bottom>window.innerHeight)item.scrollIntoView({block:'center'});
}
function reveal(k,i) {
  const row=$(rowId(k,i));
  if(!row)return;
  const box=row.closest('.rows');
  const rect=row.getBoundingClientRect(),area=box.getBoundingClientRect();
  if(box.scrollHeight>box.clientHeight && (rect.top<area.top+45 || rect.bottom>area.bottom))box.scrollTop+=rect.top-area.top-box.clientHeight/2;
}
function inspect(k,i,focus,showRow=false) {
  const before=chosen?$(rowId(kind,selectedIndex)):null;
  choose(k,i);
  if(before){before.classList.remove('current');before.querySelector('.idCell').setAttribute('aria-pressed','false')}
  const row=$(rowId(k,i));
  row.classList.add('current');row.querySelector('.idCell').setAttribute('aria-pressed','true');
  details();chart();
  if(!untouched)persist();
  if(showRow)reveal(k,i);
  if(focus)focusControl(focus);
}
function changed(k,i,focus,msg){
  if(state.sample)state.edited=true;
  choose(k,i);recalc();persist();render();
  if(focus?.startsWith('std-')||focus?.startsWith('unk-'))reveal(k,i);
  focusControl(focus);
  $('notice').textContent=msg;
}
function toggle(i,focus) {
  const row=state.standards[i];
  row.included=!row.included;
  changed('standards',i,focus,row.id+(row.included?' 已納入':' 已排除'));
}
function correction(k,i,op,focus,v){
  const row=state[k][i];
  row.past??=[];row.future??=[];
  if(op==='undo'||op==='redo'){
    const src=op==='undo'?'past':'future',dest=op==='undo'?'future':'past';
    if(!row[src].length)return;
    row[dest].push(row.response);
    row.response=row[src].pop();
  }else if(v!==row.response){
    row.past.push(row.response);row.future=[];
    row.response=v;
  }
  changed(k,i,focus,row.id+' 反應值已更新為 '+row.response+' AU');
}
const dialog=$('dialog');
function modal(title,html,action,go){
  const head='<div class="dialogHeader"><h2 id="heading">'+esc(title)+'</h2>'+btn('close','','aria-label="關閉"','','close')+'</div>';
  const end=action?'<p id="message" role="alert"></p><footer>'+btn('close','取消','','outline')+'<button id="confirm" class="primary">'+action+'</button></footer>':'';
  dialog.innerHTML='<form id="form">'+head+html+end+'</form>';
  $('form').onsubmit=event=>{event.preventDefault();if(go)go()};
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function error(message,input){
  $('message').textContent=message;
  if(input){
    input.setAttribute('aria-invalid','true');
    input.setAttribute('aria-describedby','message');
    input.focus();
  }
}
let editing;
function edit(k,i,source){
  inspect(k,i,null);
  const row=state[k][i];
  editing={k,i,source};
  const context='<p class="fullName">'+esc(row.label)+(k==='standards'?' · '+esc(row.concentration)+' mg/L':'')+'</p>';
  const input='<label for="reading">反應值 (AU)</label><input id="reading" type="text" autocomplete="off" inputmode="decimal" enterkeyhint="done" autofocus>';
  const history=(row.past?.length?btn('historyUndo','復原至 '+esc(row.past.at(-1)),'','small','undo'):'')+
    (row.future?.length?btn('historyRedo','重做至 '+esc(row.future.at(-1)),'','small','redo'):'');
  modal('修正'+names[k]+' '+row.id,context+input+(history?'<div class="history">'+history+'</div>':''),'套用修正',()=>{
    const v=$('reading').value.trim();
    if(!isNumber(v))return error('請輸入有效的數字，例如 0.35。',$('reading'));
    dialog.close();correction(k,i,'edit',source,v);
  });
  const field=$('reading');field.value=row.response;
  field.oninput=()=>{field.removeAttribute('aria-invalid');$('message').textContent=''};
  field.focus();field.select();
}
function load(next,action) {
  state=next;
  recalc();persist();dialog.close();render();
  if(chosen)reveal(kind,selectedIndex);
  const first=chosen?$('editSelection'):$('plot').querySelector('button');
  first?.focus({preventScroll:true});window.scrollTo(0,0);
  $('notice').textContent=action;
}
function startNew(useSample=false){
  const ok=useSample?'載入範例':'建立空白分析';
  const note='目前有 '+state.standards.length+' 筆標準品、'+state.unknowns.length+' 筆未知樣本。'+ok+'會取代本機分析。';
  modal(useSample?'載入範例資料':'新分析','<p>'+note+'</p>'+btn('save','先儲存目前工作檔','','small','save')+(!useSample?btn('example','改用範例資料','','small') :''),ok,()=>load(useSample?exampleState():blank(),ok));
}
function fileField(k,label,accept,link='') {
  return '<div class="fileTitle"><label for="'+k+'File">'+label+'</label>'+link+'</div><input type="file" accept="'+accept+'" id="'+k+'File" aria-describedby="preview">';
}
function imports(work=false){
  const fields=work?fileField('work','完整工作檔 (.json)','.json,application/json'):
    Object.keys(names).map(k=>fileField(k,names[k]+' CSV','.csv,text/csv','<a download href="samples/'+k+'.csv">下載格式範例</a>')).join('');
  const replace=state.standards.length+state.unknowns.length>0;
  const cleanSample=state.sample&&!state.edited;
  const scope=work?(replace?'開啟後會取代目前的分析與修正紀錄。':'還原標準品、未知樣本與修正紀錄。'):
    (cleanSample?'可選一份或兩份檔案。匯入後清除範例資料。':state.sample?'未選取的資料表會保留修改過的範例。可先建立空白分析。':'選擇一份或兩份檔案。未選取的資料表維持原狀。');
  const html='<p>'+scope+'</p>'+fields+'<div id="preview" role="status"></div>';
  let ready=null;
  modal(work?'開啟工作檔':'匯入 CSV',html,work?'開啟分析':'匯入資料',()=>{
    if(ready)load(ready,work?'已開啟工作檔':'已匯入 CSV');
  });
  $('confirm').disabled=true;
  let generation=0;
  const selected=[...dialog.querySelectorAll('input')];
  for(const f of selected)f.onchange=async()=>{
    const request=++generation;
    const next=cleanSample?blank():{...state,sample:false};
    let field=f;
    $('message').textContent='';$('preview').textContent='';ready=null;
    $('confirm').disabled=true;
    const notes=[];
    try{
      for(const elem of selected){
        field=elem;
        field.removeAttribute('aria-invalid');
        field.setAttribute('aria-describedby','preview');
        const file=field.files[0];
        if(!file)continue;
        const text=await file.text();
        if(generation!==request||!field.isConnected)return;
        if(work)Object.assign(next,fromWork(text));
        else{
          const k=field.id.replace('File','');
          next[k]=csvData(text,k);
          if(k==='standards')next.selection=null;
          notes.push((!cleanSample&&state[k].length?'取代':'匯入')+names[k]+' '+next[k].length+' 筆');
        }
      }
      if(work&&selected[0].files.length)notes.push('標準品 '+next.standards.length+' 筆、未知樣本 '+next.unknowns.length+' 筆');
      if(!notes.length)return;
      ready=next;
      $('preview').textContent=notes.join('，');
      $('confirm').disabled=false;
    }catch(e){
      if(generation===request&&field.isConnected)error((work?'工作檔':names[field.id.replace('File','')])+' · '+e.message,field);
    }
  };
  selected[0].focus();
}
function download(filename,text,mime){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
  a.download=filename;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function commands(){
  modal('檔案','<p>'+($('saveStatus').textContent||'目前的分析')+'</p><div class="fileActions">'+$('commands').innerHTML+'</div>');
  dialog.querySelector('[data-action=new]').focus();
}
document.addEventListener('change',e=>{
  const field=e.target;
  if(field.matches('.check input'))toggle(+field.dataset.index,field.id);
});
document.addEventListener('click',e=>{
  const el=e.target;
  if(el.closest('.check'))return;
  const point=el.closest('[data-point]');
  if(point){inspect('standards',+point.dataset.point,null,true);return}
  const b=el.closest('button')||el.closest('tr[data-kind]');
  if(!b||b.disabled)return;
  const k=b.dataset.kind||kind,i=b.dataset.index!==undefined?+b.dataset.index:selectedIndex;
  const action=b.dataset.action;
  switch(action){
    case 'menu': commands();break;
    case 'close': dialog.close();break;
    case 'import': imports();break;
    case 'open': imports(true);break;
    case 'new': startNew();break;
    case 'example': startNew(true);break;
    case 'retry': persist();break;
    case 'save':
      download('calibration.json',JSON.stringify(state,null,2),'application/json');
      if(b.closest('.fileActions'))dialog.close();
      break;
    case 'exportStd': download('standards.csv',csvString(state.standards,'standards',fit),'text/csv');break;
    case 'exportResult': download('results.csv',csvString(state.unknowns,'results',fit),'text/csv');break;
    case 'toggle': toggle(i,b.id);break;
    case 'edit': edit(k,i,b.id);break;
    case 'undo':case 'redo':correction(k,i,action,target(k,i,'edit'));break;
    case 'historyUndo':case 'historyRedo':
      dialog.close();
      correction(editing.k,editing.i,action==='historyUndo'?'undo':'redo',editing.source);break;
    case 'prev':case 'next':
      inspect(k,(i+(action==='prev'?-1:1)+state[k].length)%state[k].length,b.id,true);
      break;
    case 'largest':inspect('standards',state.standards.indexOf(fit.largest),null,true);break;
    default:
      if(!b.dataset.kind)return;
      inspect(k,i,null);
  }
});
document.addEventListener('keydown',e=>{
  if(dialog.open||e.isComposing||!chosen||!(e.ctrlKey||e.metaKey)||e.altKey)return;
  const key=e.key.toLowerCase();
  if(key!=='z' && key!=='y')return;
  const redo=key==='y'||e.shiftKey;
  if(!chosen[redo?'future':'past']?.length)return;
  e.preventDefault();
  const nearby=document.activeElement.closest('tr')?.id===rowId(kind,selectedIndex);
  correction(kind,selectedIndex,redo?'redo':'undo',nearby?target(kind,selectedIndex,'edit'):'editSelection');
});
function jump(){
  const links=document.querySelectorAll('.jump a');
  let active='curve';
  for(const id of ['standards','unknowns']){
    if($(id).getBoundingClientRect().top<=55)active=id;
  }
  if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2&&window.scrollY>0)active='unknowns';
  for(const a of links)a.setAttribute('aria-current',String(a.getAttribute('href')==='#'+active));
}
window.addEventListener('scroll',jump,{passive:true});
recalc();render();
if(chosen)reveal(kind,selectedIndex);
new ResizeObserver(chart).observe($('plot'));
