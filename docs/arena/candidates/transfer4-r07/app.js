const $=id=>document.getElementById(id), KEY='checkin-desk/v1';
const one=selector=>document.querySelector(selector);
const mobile=matchMedia('(max-width:925px)');
const drafts=new Map();
const blank={format:KEY,event:'',attendees:[],filters:{session:'all',status:'all',query:''},selectedId:null,undo:null};
const fields=['id','name','organization','session','ticket','checkedIn','notes'];
const editor=$('editor'), sheet=$('sheet'), files=$('files'), review=$('confirm');
let state=blank, active=false, restored=null, returnControl=null, fileRead=0;

function valid(item) {
  if(!item || item.format!==KEY || typeof item.event!=='string' || !Array.isArray(item.attendees))return false;
  const {filters:f,selectedId,undo}=item,ids=new Set();
  if(!f||typeof f.session!=='string'||!['all','waiting','done'].includes(f.status)||typeof f.query!=='string')return false;
  for(const x of item.attendees){
    if(!x||!['string','number'].includes(typeof x.id)||ids.has(x.id)||typeof x.checkedIn!=='boolean')return false;
    if(!['name','organization','ticket','session','notes'].every(k=>typeof x[k]==='string'))return false;
    ids.add(x.id);
  }
  return (selectedId===null||ids.has(selectedId)) && (undo===null||
    (ids.has(undo?.id)&&typeof undo.previous?.checkedIn==='boolean'&&typeof undo.previous.notes==='string'));
}
function stored() {
  const item=JSON.parse(localStorage.getItem(KEY)||'null');
  if(item!==null&&!valid(item))throw Error('invalid');
  return item;
}
function error(where, message=''){
  where.querySelector('.error[role=alert]').textContent=message;
}
function say(message){$('notice').textContent=message}
function persist(next,where=one('.board')){
  try {localStorage.setItem(KEY,JSON.stringify(next))}
  catch {error(where,'未能儲存到這台裝置。請檢查瀏覽器的儲存空間後重試。');return false}
  error(where);
  state=next;
  return true;
}
function matches(x,query){
  return [x.name,x.organization,x.ticket].some(value=>value.toLocaleLowerCase().includes(query));
}
function visible(){
  const f=state.filters,q=f.query.toLocaleLowerCase();
  return state.attendees.filter(x=>(f.session==='all'||x.session===f.session)&&
   (f.status==='all'||(f.status==='done')===x.checkedIn)&&matches(x,q));
}
const byId=id=>state.attendees.find(x=>x.id===id);
const current=()=>byId(state.selectedId);
const saved=x=>({checkedIn:x.checkedIn,notes:x.notes});
const same=(a,b)=>a.checkedIn===b.checkedIn&&a.notes===b.notes;
const fullName=x=>[x.name,x.ticket,x.organization,x.session].filter(Boolean).join(' · ');
const status=x=>x.checkedIn?'已報到':'未報到';
const checkedTotal=data=>data.attendees.filter(x=>x.checkedIn).length;
function element(tag,cls,label){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(label!==undefined)node.textContent=label;
  return node;
}
function icon(name,cls){
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
  const use=document.createElementNS(ns,'use');
  use.setAttribute('href','#i-'+name);svg.setAttribute('aria-hidden','true');
  if(cls)svg.setAttribute('class',cls);
  svg.append(use);return svg;
}
function setOptions(){
  const sessions=new Set(['上午','下午',...state.attendees.map(x=>x.session),state.filters.session]);
  sessions.delete('all');
  $('session').replaceChildren(new Option('全部場次','all'),...[...sessions].map(s=>new Option(s||'未分場',s)));
}
function progress(){
  const total=state.attendees.length,n=checkedTotal(state);
  $('count').textContent=n;$('total').textContent='/ '+total;
  const bars=Math.min(total,26);
  $('strip').replaceChildren(...Array.from({length:bars},(_,i)=>element('i',i<Math.round(n*bars/total)?'filled':'')));
  const last=state.undo&&byId(state.undo.id);
  $('undo').disabled=!last;
  const subject=last||restored;
  $('undo').querySelector('span').textContent=restored&&!last?'已復原':'復原';
  $('lastTicket').textContent=subject?.ticket||'';
  $('lastTicket').hidden=!subject;
  $('undo').title=last?'復原上次修改 · '+fullName(last):'沒有可復原的修改';
  $('undo').setAttribute('aria-label',last?'復原 '+last.ticket+'，復原上次修改 · '+fullName(last):restored?'已復原 '+restored.ticket+' '+fullName(restored):'沒有可復原的修改');
}
function row(x){
  const item=element('li','row'),open=element('button','open'),quick=element('button','quick');
  const pending=drafts.get(x.id), label=fullName(x);
  item.recordId=x.id;item.dataset.id=x.id;
  item.dataset.selected=String(x.id===state.selectedId);
  open.append(element('span','sr','開啟'));
  if(state.selectedId===x.id)open.setAttribute('aria-current','true');
  const stub=element('span','stub');
  stub.append(element('strong','',x.ticket),element('small','',x.session));
  const identity=element('span','identity'),bio=element('span','bio');
  const name=element('span','name',x.name);name.append(icon('edit','smallEdit'));
  bio.append(name,element('span','company',x.organization));
  identity.append(bio);
  if(x.notes||pending){
    const note=element('span','memo');note.append(icon('note'),element('span','',pending?'備註或狀態尚未儲存':x.notes));identity.append(note);
  }
  open.append(stub,identity,icon('edit','editIcon'),element('span','sr',status(x)+'，編輯備註與報到狀態'));
  open.onclick=()=>openPerson(x.id,'open');
  const action=pending?'繼續編輯':x.checkedIn?'已報到':'報到';
  quick.classList.toggle('done',x.checkedIn&&!pending);
  quick.classList.toggle('draft',!!pending);
  quick.append(icon(pending?'edit':x.checkedIn?'check':'in'),element('span','',action));
  quick.setAttribute('aria-label',action+' '+label+(x.checkedIn&&!pending?'，開啟修正':''));
  quick.onclick=()=>{
    if(x.checkedIn||drafts.has(x.id))return openPerson(x.id,'quick');
    commit(x.id,{checkedIn:true,notes:x.notes},'quick');
  };
  item.append(open,quick);
  return item;
}
function renderRows(list){
  const f=state.filters;
  for(const k of ['session','status','query']){
    if($(k).value!==f[k])$(k).value=f[k];
    if(k!=='query')$(k).classList.toggle('active',f[k]!=='all');
  }
  $('clear').hidden=!f.query;
  $('rows').replaceChildren(...list.map(row));
  $('summary').textContent=list.length+' 位';
  $('empty').hidden=!!list.length;
  if(!list.length){
    const q=f.query.toLocaleLowerCase();
    const hidden=state.attendees.filter(x=>matches(x,q)),count=hidden.length;
    const unique=q&&count===1?hidden[0]:null;
    const title=$('empty').querySelector('h3');
    title.textContent=state.attendees.length?'沒有符合條件的來賓':'這場活動還沒有來賓';
    if(unique){
      title.textContent=unique.name+' · '+unique.ticket+'　'+status(unique);
      title.append(element('small','',unique.organization+' · '+unique.session));
    }else if(f.status==='waiting'&&!q&&state.attendees.some(x=>f.session==='all'||x.session===f.session)){
      title.textContent=(f.session==='all'?'全場':f.session+'場')+'來賓已全數報到';
    }
    $('reset').hidden=!state.attendees.length;
    $('reset').textContent=unique?'查看來賓並清除場次與狀態篩選':count&&q?'搜尋全部場次與狀態（'+count+' 位）':'清除所有篩選';
    $('reset').onclick=()=>filter({session:'all',status:'all',query:count?f.query:''},true);
  }
}
function showPerson(x){
  $('blank').hidden=!!x;
  editor.hidden=!x;
  if(!x)return;
  const values=drafts.get(x.id)||x;
  $('person').textContent=x.name;
  $('ticket').textContent=x.ticket;
  $('org').textContent=x.organization;
  $('when').textContent=x.session;
  $('checked').checked=values.checkedIn;
  if($('notes').value!==values.notes.replace(/\r\n?/g,'\n'))$('notes').value=values.notes;
  error(editor);updatePending();
}
function render(){
  $('start').hidden=active;
  $('desk').hidden=one('.commands').hidden=!active;
  if(!active)return;
  const list=visible();
  $('event').textContent=state.event||'未命名活動';
  progress();
  renderRows(list);
  showPerson(list.find(x=>x.id===state.selectedId));
}
function load(data,resume=true){
  if(sheet.open)sheet.close();
  if(files.open)files.close();
  if(review.open)review.close();
  $('detail').append(editor);
  state=data;
  active=true;
  drafts.clear();restored=returnControl=null;
  setOptions();error(one('.board'));render();
  window.scrollTo(0,0);
  const item=findRow(state.selectedId);
  if(resume&&item&&item.getBoundingClientRect().top>=innerHeight){
    size();
    item.scrollIntoView({block:'center'});
  }
}
function findRow(id){return [...$('rows').children].find(el=>el.recordId===id)}
function refocus(id,part,index){
  const rows=$('rows').children;
  const target=findRow(id)||rows[Math.min(index,rows.length-1)];
  const control=target?.querySelector('.'+part)||(!$('empty').hidden&&!$('reset').hidden?$('reset'):$('query'));
  control.focus({preventScroll:true});
  if(target)target.scrollIntoView({block:'nearest',inline:'nearest'});
  else control.scrollIntoView({block:'nearest'});
}
function filter(change,returnToSearch=false){
  const filters={...state.filters,...change};
  if(!persist({...state,filters})){
    for(const k of Object.keys(change))$(k).value=state.filters[k];
    return;
  }
  render();
  if(returnToSearch)$('query').focus({preventScroll:true});
  const pos=one('.filters').getBoundingClientRect().top;
  if(scrollY>0&&pos<=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'))+1){
    window.scrollTo(0,Math.max(0,one('.eventLine').offsetTop+one('.eventLine').offsetHeight-one('header').offsetHeight));
  }
}
for(const k of ['session','status','query']){
  $(k).addEventListener(k==='query'?'input':'change',()=>filter({[k]:$(k).value}));
}
$('clear').onclick=()=>filter({query:''},true);
$('query').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){
    e.preventDefault();
    (one('.open')||$('reset')).focus();
  }
};
function openPerson(id,part){
  const index=visible().findIndex(x=>x.id===id);
  if(index<0||!persist({...state,selectedId:id}))return;
  returnControl={id,part,index};
  render();
  if(mobile.matches){
    sheet.append(editor);sheet.showModal();sheet.scrollTop=0;
  }
  $('checked').focus({preventScroll:true});
  if(!mobile.matches)$('checked').scrollIntoView({block:'nearest'});
}
function closeSheet(){
  sheet.close();$('detail').append(editor);
}
function updatePending(){
  const dirty=drafts.has(state.selectedId);
  $('pending').textContent=dirty?'尚未儲存':'';
  $('save').disabled=!dirty;
  $('cancel').disabled=!dirty&&!mobile.matches;
}
function draft(){
  const x=current();
  if(!x)return;
  const notes=$('notes').value;
  const next={checkedIn:$('checked').checked,notes:notes===x.notes.replace(/\r\n?/g,'\n')?x.notes:notes};
  if(same(next,x))drafts.delete(x.id);else drafts.set(x.id,next);
  updatePending();
}
$('checked').onchange=draft;
$('notes').oninput=draft;
function cancel(){
  const id=state.selectedId;
  drafts.delete(id);
  if(sheet.open)closeSheet();
  render();
  refocus(id,returnControl?.part||'open',returnControl?.index||0);
}
$('cancel').onclick=cancel;
sheet.oncancel=e=>{e.preventDefault();cancel()};
mobile.onchange=()=>{
  if(sheet.open&&!mobile.matches){
    closeSheet();$('checked').focus({preventScroll:true});
  }else if(mobile.matches&&!editor.hidden&&drafts.has(state.selectedId)){
    sheet.append(editor);sheet.showModal();
  }
  updatePending();
};
function commit(id,next,part){
  const x=byId(id);
  if(!x||same(x,next))return;
  const index=visible().findIndex(p=>p.id===id);
  const attendees=state.attendees.map(p=>p.id===id?{...p,...next}:p);
  const target=part==='quick'?one('.board'):editor;
  if(!persist({...state,attendees,selectedId:id,undo:{id,previous:saved(x)}},target))return;
  drafts.delete(id);restored=null;
  if(sheet.open)closeSheet();
  render();
  say(fullName(x)+'，'+status(next)+'，已儲存');
  refocus(id,part,index);
}
editor.onsubmit=e=>{
  e.preventDefault();
  draft();
  const next=drafts.get(state.selectedId);
  if(next)commit(state.selectedId,next,'open');
};
function preview(title,who,which,verb,apply){
  $('title').textContent=title;$('who').textContent=who;$('which').textContent=which;
  $('change').replaceChildren();error(review);
  $('apply').textContent=verb;
  $('apply').onclick=apply;
  review.showModal();review.scrollTop=0;
}
function change(title,text,cls){
  const group=element('div',cls);group.append(element('b','',title),document.createTextNode(text));$('change').append(group);
}
$('undo').onclick=()=>{
  const u=state.undo;if(!u)return;
  const x=byId(u.id),before=u.previous;
  const identity=[x.organization,x.session].join(' · ');
  preview('復原上次修改',x.name+' · '+x.ticket,identity,'確認復原',()=>{
    const attendees=state.attendees.map(p=>p.id===u.id?{...p,...saved(before)}:p);
    if(!persist({...state,attendees,undo:null},review))return;
    restored=x;review.close();
    if(drafts.has(u.id)&&same(drafts.get(u.id),before))drafts.delete(u.id);
    render();
    say('已復原 '+fullName(x)+'，'+status(before));
    const item=findRow(u.id);
    if(item)refocus(u.id,'open',0);
    else $('query').focus();
  });
  const describe=v=>status(v)+(x.notes===before.notes?'':'\n備註　'+(v.notes||'無'));
  change('目前',describe(x));change('復原後',describe(before),'to');
  if(drafts.has(x.id))change('尚未儲存的編輯','會保留在這位來賓的編輯區。');
};
document.querySelectorAll('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());

function download(name,value,type){
  const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
$('export').onclick=()=>download('checkin.json',JSON.stringify(state,null,2),'application/json');
$('csv').onclick=()=>{
  const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
  download('attendees.csv',[fields.join(','),...visible().map(x=>fields.map(k=>quote(x[k])).join(','))].join('\r\n'),'text/csv;charset=utf-8');
};
$('transfer').onclick=()=>{
  $('eventTitle').textContent=$('event').textContent;
  $('local').textContent='全場 '+state.attendees.length+' 位，已報到 '+checkedTotal(state)+' 位。這台裝置會保留報到進度。';
  $('allScope').textContent='JSON · 全部 '+state.attendees.length+' 位，含篩選、選取與復原紀錄';
  $('csvScope').textContent='CSV · 目前篩選的 '+visible().length+' 位';
  $('dirty').textContent=drafts.size?'有 '+drafts.size+' 筆編輯尚未儲存，下載與匯出只包含已儲存的內容。':'';
  error(files);files.showModal();files.scrollTop=0;
};
function replaceActivity(data,source,where){
  function use(target){
    if(!persist(data,target))return;
    load(data,source!=='示範活動');
    say('已開啟 '+state.event+'，'+visible().length+' 位來賓');
  }
  if(!active)return use(where);
  preview('切換活動',data.event||'未命名活動',source+' · 共 '+data.attendees.length+' 位，已報到 '+checkedTotal(data)+' 位','取代目前活動',()=>use(review));
  change('即將取代','這台裝置上的「'+$('event').textContent+'」與復原紀錄。'+(drafts.size?'尚未儲存的編輯也會清除。':'')+'如需保留，請先下載目前活動。');
}
async function readActivity(source,read){
  const where=files.open?files:$('start');
  const token=++fileRead;
  error(where);
  try{
    const data=await read();
    if(token!==fileRead||(!files.open&&where===files))return;
    if(!valid(data))throw Error('format');
    replaceActivity(data,source,where);
  }catch {
    if(token===fileRead)error(where,source+' 無法開啟。請選擇完整的 checkin-desk/v1 JSON 活動檔。');
  }
}
document.querySelectorAll('[data-import]').forEach(b=>b.onclick=()=>$('file').click());
$('file').onchange=()=>{
  const f=$('file').files[0];$('file').value='';
  if(f)readActivity(f.name,async()=>JSON.parse(await f.text()));
};
document.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>readActivity('示範活動',async()=>{
  const result=await fetch('sample.json');
  if(!result.ok)throw Error('sample');
  return result.json();
}));
function size(){
  const big=parseFloat(getComputedStyle($('query')).fontSize)>22;
  document.body.classList.toggle('largePrint',big);
  $('query').placeholder=big?'搜尋來賓':'搜尋姓名、單位或票號';
  const bar=one('header').offsetHeight,filters=one('.filters').offsetHeight;
  const pinBar=bar<innerHeight*.24,pinFilters=pinBar&&bar+filters<innerHeight*.43;
  document.body.classList.toggle('pinBar',pinBar);
  $('detail').classList.toggle('flow', $('detail').offsetHeight+bar+32>innerHeight);
  document.body.classList.toggle('pinFilters',pinFilters);
  document.documentElement.style.setProperty('--bar',(pinBar?bar:0)+'px');
  document.documentElement.style.setProperty('--filters',(pinFilters?filters:0)+'px');
}
const observer=new ResizeObserver(size);
observer.observe(one('header'));observer.observe(one('.filters'));observer.observe($('detail'));window.addEventListener('resize',size);
try{
  const data=stored();if(data)load(data);else render();
}catch{
  render();error($('start'),'無法讀取已儲存的活動，請重新匯入 JSON 活動檔。');
}
