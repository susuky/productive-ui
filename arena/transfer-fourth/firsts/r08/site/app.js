import {STD,UNK,parse,validate,regress,summary,restore,csv,esc,fmt,result,signed,isNumber} from './model.js'
import {paint} from './plot.js'
const $=id=>document.getElementById(id)
const paths={
 down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',arrow:'M4 12h16m-6-6 6 6-6 6',plus:'M5 12h14M12 5v14',
 undo:'M9 5 3 11l6 6M4 11h9q8 0 8 8',redo:'M15 5l6 6-6 6m5-6h-9q-8 0-8 8',
 import:'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',export:'M12 3v12m-5-5 5 5 5-5M4 14v6h16v-6',
 save:'M5 3h11l5 5v13H3V3zM7 3v6h9V3M7 21v-8h10v8',folder:'M3 20V4h7l2 3h8v4M3 20l3-9h16l-3 9z',
 pen:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',sample:'M9 3h6M10 3v7l-6 9v2h16v-2l-6-9V3M8 14h8',
 table:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',x:'M6 6l12 12M18 6 6 18',
 check:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m5 0 3 3 5-6',info:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m9-4v.1m0 3v5',
 warn:'M12 3 2 20h20zM12 9v4m0 3v.1'
}
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const icon=k=>'<i>'+svg(k)+'</i>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon))
const key='Calibra:'+new URL('.',location.href).pathname
let w,fit,past=[],future=[],timer
const notify=msg=>{
 clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false
 timer=setTimeout(()=>$('toast').hidden=true,3000)
}
function persist(){
 try{
  localStorage.setItem(key,JSON.stringify({current:w,past,future}))
  $('localError').hidden=true
  $('saved').innerHTML=icon('check')+'<span>已儲存至本機</span>'
 }catch{
  $('localError').hidden=false;$('saved').innerHTML=''
 }
}
$('retry').onclick=persist
const active=()=>w.selection?w[w.selection.kind].find(r=>r.id===w.selection.id):null
const selected=(kind,id)=>({kind,id})
function chooseDefault(){
 if(!active())w.selection=w.unknowns.length?selected(UNK,w.unknowns[0].id):w.standards.length?selected(STD,w.standards[0].id):null
}
function change(action,next,full=false){
 past.push({action,work:w});if(past.length>32)past.shift()
 future=[];w=next;refresh(full)
}
function travel(back){
 const from=back?past:future,to=back?future:past
 if(!from.length)return
 const {action,work}=from.pop()
 to.push({action,work:w});w=work;refresh(true)
 notify((back?'已復原「':'已重做「')+action+'」')
}
$('undo').onclick=()=>travel(true)
$('redo').onclick=()=>travel(false)
function refresh(full){
 chooseDefault()
 fit=regress(w.standards)
 $('title').textContent=w.name
 $('project').setAttribute('aria-label',w.name+' 檔案選單')
 document.title=w.name+' · Calibra 校正曲線工作台'
 $('stdCount').textContent=fit.n+' / '+w.standards.length+' 納入'
 $('unkCount').textContent=w.unknowns.length+' 筆'
 $('equation').innerHTML=fit.predict?'<div><em>y</em> = '+fmt(fit.slope)+'<em>x</em> '+(fit.intercept<0?'−':'+')+' '+fmt(Math.abs(fit.intercept))+'</div><div class="r2"><span>R²</span>'+(fit.r2==null?'—':fit.r2.toFixed(6))+'</div>':''
 if(fit.issue&&w.standards.length)$('equation').innerHTML+='<span class="issue">'+fit.issue+'</span>'
 for(const [name,list,verb] of [['undo',past,'復原'],['redo',future,'重做']]){
  const b=$(name);b.disabled=!list.length
  b.title=verb+(list.length?'「'+list.at(-1).action+'」':'')+(name==='undo'?' (Ctrl Z)':' (Ctrl Shift Z)')
  b.setAttribute('aria-label',b.title)
 }
 const reason=fit.issue||(!w.unknowns.length?'請先加入未知樣本':'')
 $('resultCsv').disabled=!!reason;$('stdCsv').disabled=!w.standards.length
 $('exportMessage').textContent=reason
 for(const kind of [STD,UNK]){
  const std=kind===STD,body=$(kind)
  if(full)body.innerHTML=w[kind].map((d,i)=>{
   const name=esc(d.id+' '+d.label)
   return '<tr data-index="'+i+'">'+(std?'<td><label class="check"><input type="checkbox" aria-label="納入 '+name+'"></label></td>':'')+
    '<td><button class="record" ><code>'+esc(d.id)+'</code> <span>'+esc(d.label)+'</span></button></td>'+
    (std?'<td>'+esc(d.concentration)+'</td>':'')+
    '<td><input class="response" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="'+name+' 響應 AU"></td><td></td></tr>'
  }).join('')||'<tr><td class="empty" colspan="'+(std?5:3)+'">尚無'+(std?'標準品':'未知樣本')+'<button class="emptyImport">匯入 CSV</button></td></tr>'
  w[kind].forEach((d,i)=>{
   const tr=body.rows[i],field=tr.querySelector('.response'),out=tr.lastElementChild
   if(field!==document.activeElement)field.value=d.response
   field.title='編輯響應 · '+d.response+' AU'
   if(std){
    tr.classList.toggle('excluded',!d.included)
    tr.querySelector('[type=checkbox]').checked=d.included
    const res=fit.residuals[i]
    out.innerHTML=!d.included?'已排除':fit.peak===i?'<span class="warn">'+icon('warn')+signed(res)+'</span>':signed(res)
    out.title=!d.included?'已排除此標準品':res==null?'':(fit.peak===i?'最大絕對殘差 · ':'')+res+' AU'
   }else{
    const val=fit.invert(d.response)
    out.innerHTML=result(val)+(Number.isFinite(val)&&fit.outside(val)?' <span class="range">外推</span>':'')
    out.title=Number.isFinite(val)?val+' mg/L':fit.issue
   }
  })
 }
 focusReading()
}
function focusReading(){
 const d=active(),std=w.selection?.kind===STD
 document.querySelectorAll('tr[data-index]').forEach(tr=>{
  const on=w[tr.parentElement.id][tr.dataset.index]===d
  tr.classList.toggle('selected',on);tr.querySelector('.record').setAttribute('aria-pressed',String(on))
 })
 $('reading').hidden=!d
 if(d){
  const n=w[w.selection.kind].length
  $('reading').classList.toggle('standard',std)
  $('prev').disabled=$('next').disabled=n<2
  const x=fit.invert(d.response)
  $('detail').innerHTML='<div class="ident"><b class="'+(std?'dot':'gem')+'"></b><code>'+esc(d.id)+'</code><b>'+esc(d.label)+'</b></div>'+
  (std?'<div class="calc">'+esc(d.concentration)+' mg/L · '+esc(d.response)+' AU</div><button id="toggle">'+(d.included?'排除':'納入')+'</button>':
  '<div class="calc"><span>'+esc(d.response)+' <small>AU</small></span>'+icon('arrow')+'<strong>'+result(x)+'</strong><small>mg/L</small>'+(Number.isFinite(x)&&fit.outside(x)?'<span class="range">外推</span>':'')+'</div>')
 }
 paint($('plot'),w,fit,d);persist()
}
function select(kind,i,reveal=false){
 const d=w[kind][i]
 if(!d)return
 if(d!==active()){w={...w,selection:selected(kind,d.id)};focusReading()}
 if(reveal){
  const row=$(kind).rows[i],scroll=$(kind).closest('.scroller'),offset=row.offsetTop-$(kind).closest('table').offsetTop
  const head=scroll.querySelector('thead').offsetHeight
  if(offset-scroll.scrollTop<head||offset+row.offsetHeight>scroll.scrollTop+scroll.clientHeight)scroll.scrollTop=offset-head
 }
}
function step(dir){
 const kind=w.selection.kind,list=w[kind]
 select(kind,(list.indexOf(active())+dir+list.length)%list.length,true)
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
function replace(kind,i,patch,action){
 const list=w[kind].slice(),d=list[i]
 list[i]={...d,...patch}
 change(action,{...w,[kind]:list,selection:selected(kind,d.id)})
}
function toggle(i){
 const d=w.standards[i]
 replace(STD,i,{included:!d.included},(d.included?'排除 ':'納入 ')+d.id)
}
$('reading').onclick=e=>{
 if(e.target.id==='toggle'){toggle(w.standards.indexOf(active()));$('toggle').focus({preventScroll:true})}
}
$('plot').onclick=e=>{
 const hit=e.target.closest('[data-point]')
 if(hit)select(STD,+hit.dataset.point,true)
 if(e.target.id==='blankImport')importCsv()
}
new ResizeObserver(()=>w&&paint($('plot'),w,fit,active())).observe($('plot'))
for(const kind of [STD,UNK]){
 const body=$(kind)
 body.onclick=e=>{
  if(e.target.closest('.emptyImport'))return importCsv()
  const tr=e.target.closest('tr[data-index]')
  if(tr&&!e.target.closest('.check'))select(kind,+tr.dataset.index)
 }
 body.onchange=e=>{if(e.target.type==='checkbox')toggle(+e.target.closest('tr').dataset.index)}
 body.addEventListener('focusin',e=>{
  if(e.target.matches('.response')){select(kind,+e.target.closest('tr').dataset.index);e.target.select()}
 })
 body.addEventListener('focusout',e=>{
  const field=e.target
  if(!field.matches('.response'))return
  const i=+field.closest('tr').dataset.index,d=w[kind][i],v=field.value.trim()
  if(!isNumber(v)){
   field.value=d.response;notify(d.id+' 響應請輸入數值，已保留 '+d.response+' AU');return
  }
  if(+v===+d.response){field.value=d.response;return}
  replace(kind,i,{response:v},'修改 '+d.id+' 響應 '+d.response+' → '+v+' AU')
 })
 body.onkeydown=e=>{
  if(!e.target.matches('.response')||e.isComposing)return
  if(e.key==='Escape')e.target.value=w[kind][e.target.closest('tr').dataset.index].response
  if(['Enter','Escape'].includes(e.key)){e.preventDefault();e.target.blur()}
 }
}
function closeMenus(){
 for(const b of document.querySelectorAll('[aria-expanded="true"]')){
  b.setAttribute('aria-expanded','false');$(b.getAttribute('aria-controls')).hidden=true
 }
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[aria-controls]')
 const opening=btn?.getAttribute('aria-expanded')==='false'
 closeMenus()
 if(opening){
  btn.setAttribute('aria-expanded','true');$(btn.getAttribute('aria-controls')).hidden=false
 }
})
document.addEventListener('keydown',e=>{
 if($('modal').open||e.isComposing)return
 if(e.key==='Escape'){document.querySelector('[aria-expanded="true"]')?.focus();closeMenus()}
 if(!e.ctrlKey&&!e.metaKey)return
 if(e.key.toLowerCase()==='s'){e.preventDefault();document.activeElement?.blur();saveWork();return}
 if(e.target.matches('input, textarea'))return
 if(['z','y'].includes(e.key.toLowerCase())){e.preventDefault();travel(!e.shiftKey&&e.key.toLowerCase()==='z')}
})
function download(name,text,mime){
 const anchor=document.createElement('a')
 anchor.href=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}))
 anchor.download=name;anchor.click()
 setTimeout(()=>URL.revokeObjectURL(anchor.href),10000)
}
function saveWork(){
 download(w.name+'.calibra.json',JSON.stringify(summary(w,fit),null,2),'application/json')
}
document.querySelectorAll('[data-action="save"]').forEach(b=>b.onclick=saveWork)
$('stdCsv').onclick=()=>download('standards.csv',csv(w.standards,STD,fit),'text/csv')
$('resultCsv').onclick=()=>{
 try{download('results.csv',csv(w.unknowns,UNK,fit),'text/csv')}catch(e){notify(e.message)}
}
function dialog(title,html,action,onSubmit){
 const modal=$('modal')
 $('heading').textContent=title;$('fields').innerHTML=html;$('error').textContent=''
 $('submit').textContent=action;$('submit').disabled=false;$('cancel').hidden=!onSubmit
 $('close').onclick=$('cancel').onclick=()=>modal.close()
 $('form').onsubmit=e=>{
  e.preventDefault()
  try{onSubmit?.();modal.close()}catch(err){$('error').textContent=err.message}
 }
 modal.showModal()
 const first=$('fields').querySelector('input')
 if(first){first.focus();if(first.type==='text')first.select()}
}
const input=(id,label,value='',decimal=false)=>'<label>'+label+'<input type="text" id="'+id+'" value="'+esc(value)+'" '+(decimal?'inputmode="decimal"':'')+'></label>'
function start(blank){
 dialog(blank?'新增空白分析':'重新命名',input('projectName','分析名稱',blank?'未命名分析':w.name),blank?'建立':'儲存',()=>{
  const name=$('projectName').value.trim()
  if(!name)throw Error('請輸入分析名稱')
  if(blank)change('新增空白分析',{name,standards:[],unknowns:[],selection:null},true)
  else if(name!==w.name)change('重新命名',{...w,name})
 })
}
$('create').onclick=()=>start(true)
$('rename').onclick=()=>start(false)
function add(kind){
 const std=kind===STD,label=std?'標準品':'未知樣本'
 let n=w[kind].length+1
 const id=()=>std?'s'+n:'u'+String(n).padStart(2,'0')
 while(w[kind].some(d=>d.id===id()))n++
 dialog('新增'+label,input('uid','ID',id())+'<label>名稱<textarea id="label" rows="2"></textarea></label>'+
  (std?input('concentration','濃度 (mg/L)','',true):'')+input('response','響應 (AU)','',true),'新增',()=>{
   const row={id:$('uid').value,label:$('label').value,response:$('response').value.trim()}
   if(std)Object.assign(row,{concentration:$('concentration').value.trim(),included:true})
   const rows=validate(kind,[...w[kind],row])
   change('新增 '+row.id,{...w,[kind]:rows,selection:selected(kind,row.id)},true)
   select(kind,rows.length-1,true)
 })
}
$('addU').onclick=()=>add(UNK);$('addS').onclick=()=>add(STD)
$('info').onclick=()=>{
 const params=[['納入標準品',fit.n+' / '+w.standards.length],['斜率',fmt(fit.slope,13)],['截距',fmt(fit.intercept,13)+' AU'],['R²',fmt(fit.r2,12)],['校正範圍',fit.predict?fit.low+' – '+fit.high+' mg/L':'—']]
 dialog('線性擬合','<p>以普通最小平方法估計斜率與截距。<br>x 為濃度 (mg/L)，y 為響應 (AU)。</p><dl>'+params.map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><small>殘差為量測響應減去擬合響應。橘色標出絕對殘差最大的標準品。未知樣本以（響應 − 截距）÷ 斜率回推濃度。</small>','關閉')
}
function upload(work){
 let staged=null
 const title=work?'開啟工作檔':'匯入 CSV'
 const text=work?'工作檔 (.calibra.json)':'標準品或未知樣本，可同時選取兩份 CSV'
 const help=work?'':'<small>以 UTF-8 儲存。標準品濃度單位為 mg/L，響應單位為 AU。<br>下載範例　<a href="samples/standards.csv" download>標準品 CSV</a>　<a href="samples/unknowns.csv" download>未知樣本 CSV</a></small>'
 dialog(title,'<label>'+text+'<input type="file" id="upload" '+(work?'accept=".json"':'accept=".csv" multiple')+'></label><p id="preview"></p>'+help,work?'開啟':'匯入',()=>{
  if(!staged)throw Error('請先選擇檔案')
  change(title,staged,true)
  notify(work?'已開啟 '+w.name:'已匯入量測資料')
 })
 const picker=$('upload')
 $('submit').disabled=true
 picker.onchange=async()=>{
  const files=picker.files
  staged=null;$('error').textContent='';$('preview').textContent='';$('submit').disabled=true
  if(!files.length)return
  try{
   const txts=await Promise.all([...files].map(f=>f.text()))
   if(picker!==$('upload')||files!==picker.files)return
   const summary=[]
   if(work){
    staged=restore(txts[0]);summary.push(staged.name+' · 標準品 '+staged.standards.length+' 筆、未知樣本 '+staged.unknowns.length+' 筆')
   }else{
    const data={}
    for(const txt of txts){
     const [kind,rows]=parse(txt)
     if(data[kind])throw Error('每類資料請選擇一份 CSV')
     data[kind]=rows
    }
    for(const kind of [STD,UNK]){
     if(data[kind]||w[kind].length)summary.push((data[kind]?'匯入':'沿用')+(kind===STD?'標準品':'未知樣本')+' '+(data[kind]||w[kind]).length+' 筆')
    }
    const name=w.name==='範例分析'||w.name==='未命名分析'?files[0].name.replace(/\.csv$/i,''):w.name
    staged={...w,...data,name,selection:null}
   }
   $('preview').textContent=summary.join('、');$('submit').disabled=false
  }catch(e){$('error').textContent=e.message}
 }
}
function importCsv(){upload(false)}
$('import').onclick=importCsv
$('open').onclick=()=>upload(true)
async function demo(){
 const [standards,unknowns]=await Promise.all([STD,UNK].map(async k=>parse(await (await fetch('samples/'+k+'.csv')).text())[1]))
 return {name:'範例分析',standards,unknowns,selection:null}
}
$('demo').onclick=()=>dialog('載入範例資料','<p>以 6 筆標準品及 3 筆未知樣本開始分析。可用「復原」回到目前資料。</p>','載入',()=>{
 demo().then(data=>change('載入範例資料',data,true))
})
let stored=null
try{stored=JSON.parse(localStorage.getItem(key))}catch{}
if(stored){
 w=stored.current;past=stored.past;future=stored.future
}else w=await demo()
refresh(true)

new ResizeObserver(()=>{document.body.classList.toggle("zoom",parseFloat(getComputedStyle($("project")).fontSize)>21)}).observe($("project"))
document.addEventListener('pointerdown',()=>{$('toast').hidden=true})
