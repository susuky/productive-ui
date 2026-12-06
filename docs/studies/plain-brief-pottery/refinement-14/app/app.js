(() => {
'use strict';
const STORE='tujian-pottery-classes-v1';
const DRAFT_STORE=STORE+':drafts';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
plus:'<path d="M12 5v14M5 12h14"/>',left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
more:'<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
edit:'<path d="m15 4 5 5M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15l-1 5Z"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
check:'<path d="m5 12 4 4L19 6"/>',bowl:'<path d="M3 8h18c0 10-4 13-9 13S3 18 3 8Z"/><ellipse cx="12" cy="8" rx="9" ry="3"/>'
};
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[n]||paths.more)+'</svg>';
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const names=[
['林婉晴','0912345601','第一次接觸陶藝'],['陳柏宇','0928612734',''],['張予安','0935802416','與朋友同行'],
['李沐恩','0918763205',''],['黃品蓉','0972415603',''],['許庭瑜','0937284619',''],
['王子涵','0921508314','下午也可以'],['周以寧','0975630218',''],
['蘇映竹','0926531087',''],['郭書廷','0917859026',''],['吳佳穎','0956381724','想做一只馬克杯'],
['徐立安','0932146875',''],['何雨彤','0927456803',''],['楊承恩','0981723506',''],
['洪詠晴','0963174208',''],['鄭予墨','0938596127',''],['莊心妤','0921874605',''],
['謝博文','0916475823',''],['方語晨','0975310268',''],['蔡欣芸','0936487215','']
];
const people=(indices,capacity,prefix)=>indices.map((index,i)=>({id:prefix+'r'+i,name:names[index][0],phone:names[index][1],note:names[index][2],status:i<capacity?'enrolled':'waiting',joinedAt:'2026-11-'+String(15+i).padStart(2,'0')+'T10:00:00'}));
const seed=()=>({schema:1,demo:true,classes:[
{id:'c1',title:'手捏陶・日用小器',date:'2026-12-05',start:'10:00',end:'12:00',capacity:6,note:'準備白陶土 6 份、海綿與修坯工具。成品燒成後再通知領取。',people:people([0,1,2,3,4,5,6,7],6,'a')},
{id:'c2',title:'拉坯初體驗',date:'2026-12-05',start:'14:00',end:'16:30',capacity:6,note:'新生請提早 10 分鐘到，先介紹拉坯機與工具。',people:people([8,9,10,11],6,'b')},
{id:'c3',title:'釉色實驗室',date:'2026-12-06',start:'13:30',end:'16:00',capacity:8,note:'使用已素燒的小碗試釉。',people:people([12,13,14,15,16],8,'c')},
{id:'c4',title:'下班後的手捏時光',date:'2026-12-09',start:'19:00',end:'21:00',capacity:6,note:'',people:people([17,18,19],6,'d')},
{id:'c5',title:'手捏陶・日用小器',date:'2026-12-12',start:'10:00',end:'12:00',capacity:6,note:'',people:people([4,13],6,'e')},
{id:'c6',title:'週末自由創作',date:'2026-12-13',start:'14:00',end:'17:00',capacity:8,note:'',people:[]}
]});
let data,readError='';
try{const raw=localStorage.getItem(STORE);data=raw?JSON.parse(raw):seed();}catch(error){data=seed();readError='讀取資料失敗，請確認瀏覽器允許儲存資料。';}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const params=new URLSearchParams(location.search);
const ui={month:params.get('month')||today().slice(0,7),q:params.get('q')||'',filter:params.get('filter')||'all',selected:params.get('class')||null,lastSelected:params.get('class')||null,detailOpen:!!params.get('class'),listScroll:0};
let undoData=null,undoSelection=null,menuTrigger=null,modalOpener=null,modalMode=null,composing=false,idCounter=0;
const drafts=new Map(),readingViews=new Map(),modal=$('#modal'),menu=$('#action-menu');
try{for(const [key,value] of JSON.parse(localStorage.getItem(DRAFT_STORE)||'[]'))drafts.set(key,value);}catch(error){readError||='讀取草稿失敗，請確認瀏覽器允許儲存資料。';}
const mobile=()=>matchMedia('(max-width:900px)').matches;
const uid=p=>p+Date.now().toString(36)+(idCounter++).toString(36);
const cls=id=>data.classes.find(c=>c.id===id),selected=()=>cls(ui.selected);
const enrolled=c=>c.people.filter(p=>p.status==='enrolled'),waiting=c=>c.people.filter(p=>p.status==='waiting'),cancelled=c=>c.people.filter(p=>p.status==='cancelled');
const attendanceLabel=value=>({present:'出席',absent:'缺席'})[value]||'未點名';
const free=c=>Math.max(0,c.capacity-enrolled(c).length);
const weekday=d=>'日一二三四五六'[new Date(d+'T12:00:00').getDay()];
const prettyDate=d=>{const a=d.split('-').map(Number);return a[1]+' 月 '+a[2]+' 日（'+weekday(d)+'）';};
const phoneFormat=p=>/^\d{10}$/.test(p.replace(/\s/g,''))?p.replace(/\s/g,'').replace(/(\d{4})(\d{3})(\d{3})/,'$1 $2 $3'):p;
const duration=c=>{const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));const n=minutes(c.end)-minutes(c.start);return n%60===0?n/60+' 小時':Math.floor(n/60)+' 小時 '+n%60+' 分鐘';};
const filteredClasses=()=>data.classes.filter(c=>c.date.startsWith(ui.month)).filter(c=>{
const q=ui.q.trim().toLowerCase();
return (!q||[c.title,c.date,...c.people.flatMap(p=>[p.name,p.phone,p.note])].some(v=>String(v).toLowerCase().includes(q)))&&(ui.filter==='all'||ui.filter==='open'&&free(c)>0||ui.filter==='waiting'&&waiting(c).length>0);
}).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
function updateURL(push=false){
const url=new URL(location.href);url.searchParams.set('month',ui.month);['q','filter','class'].forEach(k=>url.searchParams.delete(k));
if(ui.q)url.searchParams.set('q',ui.q);if(ui.filter!=='all')url.searchParams.set('filter',ui.filter);if(ui.selected&&ui.detailOpen)url.searchParams.set('class',ui.selected);
history[push?'pushState':'replaceState']({pottery:true},'',url);
}
function showFeedback(text,{undo=false,error=false}={}){
$('#feedback-message').textContent=text;$('#feedback').hidden=false;$('#feedback').classList.toggle('error',error);$('#undo-button').hidden=!undo;
}
function commit(mutator,message,{focus}={}){
const before=structuredClone(data),next=structuredClone(data);mutator(next);next.updatedAt=new Date().toISOString();
try{localStorage.setItem(STORE,JSON.stringify(next));}catch(error){const message=error.name==='QuotaExceededError'?'尚未儲存。瀏覽器儲存空間已滿，請釋出空間後再試一次。':'尚未儲存。瀏覽器目前無法寫入資料，請允許儲存後再試一次。';if(modal.open)formError(message);else showFeedback(message,{error:true});return false;}
undoData=before;undoSelection={selected:ui.selected,month:ui.month,detailOpen:ui.detailOpen};
data=next;render();updateURL();showFeedback(message+' · 已儲存在此裝置',{undo:true});if(focus)requestAnimationFrame(()=>$(focus)?.focus({preventScroll:true}));return true;
}
function render(){
const list=filteredClasses();
if(!ui.selected||!cls(ui.selected)||!list.some(c=>c.id===ui.selected)){const previous=list.find(c=>c.id===ui.lastSelected);ui.selected=previous?.id||(!mobile()&&list.length?list[0].id:null);if(!ui.selected)ui.detailOpen=false;}
if(ui.selected)ui.lastSelected=ui.selected;
if(!mobile()&&ui.selected)ui.detailOpen=true;
$('#demo-label').hidden=!data.demo;updateDraftActions();
const [year,month]=ui.month.split('-');$('#month-label').textContent=Number(month)+' 月';$('#year-label').textContent=year;
if($('#search').value!==ui.q)$('#search').value=ui.q;$('#course-filter').value=ui.filter;
$('#course-list').innerHTML=list.length?list.map(c=>{
const n=enrolled(c).length,w=waiting(c).length;
return '<button type="button" class="course-item" data-action="select-class" data-id="'+esc(c.id)+'" aria-current="'+(c.id===ui.selected)+'"><span class="course-date"><span class="course-day">'+c.date.slice(-2)+'</span><span class="course-weekday">週'+weekday(c.date)+'</span>'+(c.date===today()?'<span class="today-dot" aria-label="今天"></span>':'')+'</span><span class="course-copy"><span class="course-time">'+esc(c.start)+'–'+esc(c.end)+'</span><span class="course-title">'+esc(c.title)+'</span><span class="course-count"><span>'+n+' / '+c.capacity+' 位</span><span class="course-state">'+(free(c)>0?'剩 '+free(c)+' 位':'已額滿')+'</span>'+(w?'<span class="wait-count">候補 '+w+'</span>':'')+'</span></span>'+icon('right').replace('<svg ','<svg class="course-chevron" ')+'</button>';
}).join(''):'<div class="empty-courses"><p>'+(ui.q||ui.filter!=='all'?'沒有符合'+(ui.q?'「'+esc(ui.q)+'」':'篩選條件')+'的課程':'這個月還沒有課程')+'</p>'+(ui.q||ui.filter!=='all'?'<button type="button" class="text-button" data-action="clear-filter">清除篩選</button>':'')+'</div>';
renderDetail();document.body.classList.toggle('show-detail',mobile()&&ui.detailOpen&&!!selected());
}
function renderDetail(){
const c=selected(),host=$('#detail-pane');
const previous=host.dataset.courseReading;
if(previous){
readingViews.set(previous,{
 course:!!host.querySelector('.class-note')?.open,
 cancelled:!!host.querySelector('.cancelled-section')?.open,
 people:[...host.querySelectorAll('.note-disclosure[open]')].map(note=>note.closest('[data-person]').dataset.person)
});
}
host.dataset.courseReading=c?.id||'';
if(!c){host.innerHTML='<div class="empty-detail">'+icon('bowl').replace('<svg ','<svg class="bowl" ')+'<h2>'+(data.classes.length?'選一堂課，打開名單':'下一堂課，從這裡開始')+'</h2><p>'+(data.classes.length?'學員、名額與候補，都在同一處。':'點「新增課程」，安排第一堂陶藝課。')+'</p></div>';return;}
const n=enrolled(c).length,w=waiting(c).length,cap=free(c),present=enrolled(c).filter(p=>p.attendance==='present').length;
const classMenu='<button type="button" class="icon-button manage-button" data-action="class-menu" aria-label="課程設定" aria-haspopup="menu" aria-expanded="false">設定</button>';
const titleMarkup=c.title.length>24?'<div class="long-course-title"><h1 id="detail-title" class="detail-title" tabindex="-1"><button type="button" class="course-title-button" data-action="course-name" aria-haspopup="dialog" aria-label="查看完整課程名稱：'+esc(c.title)+'"><span class="course-title-preview">'+esc(c.title)+'</span>'+icon('right')+'</button></h1></div>':'<h1 id="detail-title" class="detail-title" tabindex="-1">'+esc(c.title)+'</h1>';
const registrationButton='<button type="button" id="add-registration" class="button" data-action="add-registration">'+icon('plus')+(drafts.has('person:'+c.id)?'繼續報名':'新增報名')+'</button>';
const capacityMarkup='<span class="capacity"><span class="capacity-numbers">'+n+' <span>/ '+c.capacity+' 位</span></span>'+(w?'<button type="button" class="status-chip wait-jump" data-action="jump-waiting" aria-label="查看候補 '+w+' 位">候補 '+w+' ↓</button>':'<span class="status-chip '+(cap?'open':'')+'">'+(cap?'剩 '+cap+' 位':'已額滿')+'</span>')+'</span>';
host.innerHTML='<div class="detail-heading"><div class="detail-topline"><button type="button" class="mobile-back" data-action="back">'+icon('left')+'課程</button><p class="detail-date">'+prettyDate(c.date)+(c.date===today()?' · 今天':'')+'</p><div class="detail-actions">'+registrationButton+classMenu+'</div></div>'+titleMarkup+'<div class="detail-time">'+icon('clock')+'<span>'+esc(c.start)+'–'+esc(c.end)+'</span><span class="separator">·</span><span>'+duration(c)+'</span><span class="meta-divider" aria-hidden="true"></span>'+capacityMarkup+(n?'<span class="attendance-count">出席 '+present+' / '+n+'</span>':'')+(c.note?'<details class="class-note"><summary>課程備註</summary><p>'+esc(c.note)+'</p></details>':'')+'</div></div><div id="enrolled-roster">'+(n?roster(c,enrolled(c),'enrolled'):w?'':'<div class="empty-roster">尚無報名</div>')+'</div>'+(w?'<section class="wait-section" aria-labelledby="wait-heading"><div class="section-heading"><h2 id="wait-heading" tabindex="-1">候補 <span>'+w+'</span></h2><span class="order-label">依報名順序</span></div><div class="wait-box" id="waiting-roster">'+roster(c,waiting(c),'waiting')+'</div></section>':'')+(cancelled(c).length?'<details class="cancelled-section"><summary>已取消 · '+cancelled(c).length+'</summary>'+roster(c,cancelled(c),'cancelled')+'</details>':'');
const reading=readingViews.get(c.id);
if(reading){
if(reading.course&&host.querySelector('.class-note'))host.querySelector('.class-note').open=true;
if(reading.cancelled&&host.querySelector('.cancelled-section'))host.querySelector('.cancelled-section').open=true;
for(const id of reading.people){const note=host.querySelector('[data-person="'+CSS.escape(id)+'"] .note-disclosure');if(note)note.open=true;}
}
const query=ui.q.trim().toLocaleLowerCase();
if(query){
 const matches=p=>[p.name,p.phone,p.note].some(value=>value.toLocaleLowerCase().includes(query));
 if(cancelled(c).some(matches)&&host.querySelector('.cancelled-section'))host.querySelector('.cancelled-section').open=true;
 for(const person of c.people.filter(p=>p.note.toLocaleLowerCase().includes(query))){
  const disclosure=host.querySelector('[data-person="'+CSS.escape(person.id)+'"] .note-disclosure');if(disclosure)disclosure.open=true;
 }
}
}
function roster(c,rows,status){
const first=waiting(c)[0]?.id,hasPhone=rows.some(p=>p.phone.trim());
return '<table class="roster '+(hasPhone?'has-phone':'no-phone')+' '+(status==='waiting'&&free(c)>0?'has-promotion':'')+'"><colgroup><col class="number-col"><col class="name-col">'+(hasPhone?'<col class="phone-col">':'')+'<col><col class="action-col"></colgroup><thead><tr><th scope="col"><span class="sr-only">順序</span></th><th scope="col">學員</th>'+(hasPhone?'<th scope="col">聯絡電話</th>':'')+'<th scope="col">備註</th><th scope="col"><span class="sr-only">操作</span></th></tr></thead><tbody>'+rows.map((p,i)=>{
const match=ui.q&&[p.name,p.phone,p.note].some(v=>v.toLowerCase().includes(ui.q.toLowerCase()));
return '<tr data-person="'+esc(p.id)+'" class="'+(match?'match':'')+'"><td class="cell-number">'+String(i+1).padStart(2,'0')+'</td><td class="cell-name">'+esc(p.name)+'</td>'+(hasPhone?'<td class="cell-phone">'+(p.phone?'<a href="tel:'+esc(p.phone.replace(/\s/g,''))+'" aria-label="撥打 '+esc(p.name)+' 的電話 '+esc(phoneFormat(p.phone))+'">'+esc(phoneFormat(p.phone))+'</a>':'<span aria-label="未提供電話">—</span>')+'</td>':'')+'<td class="cell-note">'+(p.note?(p.note.length>160?'<details class="note-disclosure"><summary aria-label="'+esc(p.name)+' 的完整備註"><span class="note-preview">'+esc(p.note)+'</span></summary><p class="roster-note">'+esc(p.note)+'</p></details>':'<p class="roster-note">'+esc(p.note)+'</p>'):'')+'</td><td class="cell-actions">'+(status==='cancelled'?'<button type="button" class="restore-button" data-action="restore" data-person="'+esc(p.id)+'">恢復報名</button>':'<div class="wait-actions">'+(status==='enrolled'?'<button type="button" class="attendance-button '+(p.attendance||'unmarked')+'" data-action="attendance" data-person="'+esc(p.id)+'" aria-pressed="'+(p.attendance==='present')+'" aria-label="'+esc(p.name)+'：'+attendanceLabel(p.attendance)+(p.attendance==='present'?'，清除出席標記':'，標記出席')+'">'+icon('check')+(p.attendance==='present'?'已出席':p.attendance==='absent'?'缺席':'出席')+'</button>':'')+(status==='waiting'&&p.id===first&&free(c)>0?'<button type="button" class="promote-button" data-action="promote" data-person="'+esc(p.id)+'">遞補正取</button>':'')+'<button type="button" class="icon-button person-menu" data-action="person-menu" data-person="'+esc(p.id)+'" aria-haspopup="menu" aria-expanded="false" aria-label="'+esc(p.name)+' 的報名選項">'+icon('more')+'</button></div>')+'</td></tr>';
}).join('')+'</tbody></table>';
}
function selectClass(id,push=true){ui.listScroll=scrollY;ui.selected=id;ui.detailOpen=true;render();updateURL(push);if(mobile()){scrollTo(0,0);requestAnimationFrame(()=>$('#detail-title')?.focus({preventScroll:true}));}}
function goBack(){const id=ui.selected;ui.detailOpen=false;render();updateURL(true);if(mobile()){scrollTo(0,ui.listScroll);requestAnimationFrame(()=>$('[data-action="select-class"][data-id="'+CSS.escape(id)+'"]')?.focus({preventScroll:true}));}}
function changeMonth(delta){const [y,m]=ui.month.split('-').map(Number),d=new Date(y,m-1+delta,1);ui.month=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');ui.selected=null;ui.detailOpen=false;render();updateURL(true);}
function openMenu(trigger,items,caption=''){
if(menu.matches(':popover-open'))menu.hidePopover();menuTrigger=trigger;trigger.setAttribute('aria-expanded','true');
menu.innerHTML=(caption?'<div class="menu-caption">'+esc(caption)+'</div>':'')+items.map((item,i)=>'<button type="button" role="'+(typeof item.checked==='boolean'?'menuitemradio':'menuitem')+'"'+(typeof item.checked==='boolean'?' aria-checked="'+item.checked+'"':'')+' class="'+(item.danger?'danger':'')+'" data-menu-index="'+i+'">'+icon(item.icon)+esc(item.label)+'</button>').join('');
menu.setAttribute('aria-label',caption||trigger.getAttribute('aria-label')||trigger.textContent.trim());menu._items=items;menu.showPopover();const r=trigger.getBoundingClientRect(),m=menu.getBoundingClientRect();
menu.style.left=Math.max(12,Math.min(r.right-m.width,innerWidth-m.width-12))+'px';menu.style.top=Math.max(12,Math.min(r.bottom+5,innerHeight-m.height-12))+'px';$('button',menu)?.focus({preventScroll:true});
}
function closeMenu(){if(menu.matches(':popover-open'))menu.hidePopover();menuTrigger?.setAttribute('aria-expanded','false');}
menu.addEventListener('toggle',e=>{if(e.newState==='closed')menuTrigger?.setAttribute('aria-expanded','false');});
menu.addEventListener('click',e=>{const b=e.target.closest('[data-menu-index]');if(!b)return;const run=menu._items[Number(b.dataset.menuIndex)].run;closeMenu();run();});
menu.addEventListener('keydown',e=>{const bs=$$('button',menu),i=bs.indexOf(document.activeElement);
if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();bs[(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length]?.focus();}
if(e.key==='Home'||e.key==='End'){e.preventDefault();bs[e.key==='Home'?0:bs.length-1]?.focus();}
if(e.key==='Escape'){e.preventDefault();closeMenu();menuTrigger?.focus();}if(e.key==='Tab')closeMenu();
});
function openCourseName(){
 const c=selected();if(!c)return;
 modalOpener=document.activeElement;modalMode={kind:'course-name',key:''};
 modal.innerHTML='<div class="course-name-view"><header class="modal-header"><h2 id="modal-title">完整課名</h2><button type="button" class="icon-button" data-action="close-dialog" aria-label="返回名單">'+icon('close')+'</button></header><div class="modal-body" tabindex="0"><p class="full-course-name">'+esc(c.title)+'</p></div></div>';
 modal.showModal();$('.modal-body',modal).focus();
}
function modalShell(title,subtitle,body,label,{danger=false,kind='',key=''}={}){
modalOpener=menuTrigger?.isConnected&&document.activeElement?.closest('#action-menu')?menuTrigger:document.activeElement;modalMode={kind,key};
modal.innerHTML='<form id="active-form"><header class="modal-header"><div><h2 id="modal-title">'+esc(title)+'</h2></div><button type="button" class="icon-button" data-action="close-dialog" aria-label="關閉">'+icon('close')+'</button></header><div class="modal-body">'+(subtitle?'<p class="modal-subtitle">'+esc(subtitle)+'</p>':'')+body+'</div><footer class="modal-footer"><p id="form-error" class="modal-error" role="alert" tabindex="-1" hidden></p><button type="button" class="button secondary" data-action="close-dialog">返回</button><button type="submit" id="submit-form" class="button '+(danger?'danger':'')+'">'+esc(label)+'</button></footer></form>';
modal.showModal();$('input:not([type=hidden]),textarea,select',modal)?.focus();
}
function formError(message){$('#form-error').textContent=message;$('#form-error').hidden=false;$('#form-error').focus();}
function updateDraftActions(){const draft=drafts.has('new-class');$('#new-class-label').textContent=draft?(mobile()?'續寫':'繼續課程'):(mobile()?'課程':'新增課程');$('#new-class').setAttribute('aria-label',draft?'繼續課程':'新增課程');}
function persistDrafts(){try{if(drafts.size)localStorage.setItem(DRAFT_STORE,JSON.stringify([...drafts]));else localStorage.removeItem(DRAFT_STORE);}catch(error){showFeedback('草稿尚未儲存在此裝置，請確認瀏覽器允許儲存資料。',{error:true});}updateDraftActions();}
function rememberDraft(){if(!modalMode?.key)return;const form=$('#active-form');if(!form)return;const values=Object.fromEntries(new FormData(form));if(Object.entries(values).some(([key,value])=>String(value)!==String(modalMode.baseValues?.[key]??'')))drafts.set(modalMode.key,values);else drafts.delete(modalMode.key);persistDrafts();}
modal.addEventListener('input',rememberDraft);modal.addEventListener('change',rememberDraft);
function closeModal({saved=false}={}){
if(!saved)rememberDraft();else if(modalMode?.key){drafts.delete(modalMode.key);persistDrafts();}
const opener=modalOpener,readingName=modalMode?.kind==='course-name';modalMode=null;modal.close();if(!readingName)renderDetail();
requestAnimationFrame(()=>{if(opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true});else if(selected())$('#add-registration')?.focus({preventScroll:true});else $('#new-class').focus({preventScroll:true});});
}
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal();});
modal.addEventListener('compositionstart',()=>composing=true);modal.addEventListener('compositionend',()=>composing=false);
modal.addEventListener('keydown',e=>{
if(e.key==='Enter'&&(e.isComposing||composing||e.keyCode===229))e.preventDefault();
if(e.key==='Tab'){
 const fields=$$('button:not([disabled]),input:not([disabled]):not([type=hidden]),textarea:not([disabled]),select:not([disabled]),a[href],[tabindex="0"]',modal).filter(el=>el.getClientRects().length);
 const first=fields[0],last=fields.at(-1);
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
}
});
function field(label,name,value,type='text',extra=''){if(name==='title')return '<label class="field course-title-field"><span>'+label+'</span><textarea name="title" rows="1" '+extra+'>'+esc(value)+'</textarea></label>';return '<label class="field"><span>'+label+'</span><input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';}
function openPerson(personId=null){
const c=selected();if(!c)return;const p=c.people.find(p=>p.id===personId),key=personId?'edit-person:'+personId:'person:'+c.id,v=drafts.get(key)||p||{name:'',phone:'',note:''},status=p?.status||(free(c)>0?'enrolled':'waiting');
const dest=status==='waiting'?'候補第 '+(p?waiting(c).findIndex(x=>x.id===p.id)+1:waiting(c).length+1)+' 位':status==='cancelled'?'已取消的報名':'正取 · '+(p?'已報名':'剩 '+free(c)+' 個名額');
modalShell(p?'編輯報名':'新增報名','',
'<details class="registration-context"><summary><span>'+prettyDate(c.date)+' '+esc(c.start)+'</span><span class="registration-place '+(status==='enrolled'?'regular':'')+'">'+dest+'</span></summary><p>'+esc(c.title)+'</p></details>'+field('學員姓名','name',v.name,'text','required autocomplete="name"')+field('聯絡電話 <small>選填</small>','phone',v.phone,'tel','autocomplete="tel"')+
'<label class="field"><span>備註 <small>選填</small></span><textarea name="note" rows="3" placeholder="例如：與朋友同行、想製作的器皿">'+esc(v.note)+'</textarea></label>',p?'儲存修改':status==='waiting'?'加入候補':'確認報名',{kind:'person',key});
modalMode.classId=c.id;modalMode.personId=personId;modalMode.baseValues={name:p?.name||'',phone:p?.phone||'',note:p?.note||''};
}
function openClass(id=null){
const c=id?cls(id):null,key=c?'edit-class:'+c.id:'new-class',date=ui.month===today().slice(0,7)?today():ui.month+'-01',v=drafts.get(key)||c||{title:'',date,start:'10:00',end:'12:00',capacity:6,note:''};
modalShell(c?'編輯課程':'新增課程','',field('課程名稱','title',v.title,'text','required autocomplete="off"')+field('日期','date',v.date,'date','required')+
'<div class="field-row three">'+field('開始時間','start',v.start,'time','required')+field('結束時間','end',v.end,'time','required')+field('名額','capacity',v.capacity,'number','min="1" step="1" required')+'</div><label class="field"><span>課程備註 <small>選填</small></span><textarea name="note" rows="3" placeholder="備料、教學安排或其他提醒">'+esc(v.note)+'</textarea></label>',c?'儲存修改':'建立課程',{kind:'class',key});modalMode.classId=id;modalMode.baseValues=c?{title:c.title,date:c.date,start:c.start,end:c.end,capacity:String(c.capacity),note:c.note}:{title:'',date,start:'10:00',end:'12:00',capacity:'6',note:''};
}
function removeUnusedDemo(next){
const original=seed().classes,classFields=['title','date','start','end','capacity','note'],personFields=['name','phone','note','status','joinedAt','previousStatus','cancelledAt','attendance'];
next.classes=next.classes.flatMap(course=>{
const sample=original.find(c=>c.id===course.id);if(!sample)return [course];
const keptPeople=course.people.filter(person=>{
const samplePerson=sample.people.find(p=>p.id===person.id);
return !samplePerson||personFields.some(field=>person[field]!==samplePerson[field]);
});
const courseEdited=classFields.some(field=>course[field]!==sample[field]);
return courseEdited||keptPeople.length?[{...course,people:keptPeople}]:[];
});
next.demo=false;
}
function demoRemoval(){
const next=structuredClone(data);removeUnusedDemo(next);
return {courses:data.classes.length-next.classes.length,people:data.classes.reduce((n,c)=>n+c.people.length,0)-next.classes.reduce((n,c)=>n+c.people.length,0)};
}
function submitForm(e){
e.preventDefault();if(composing||!modalMode)return;const form=e.target;if(!form.reportValidity())return;const v=Object.fromEntries(new FormData(form)),mode={...modalMode};
if(mode.kind==='person'){
const c=cls(mode.classId);if(!v.name.trim()){formError('請填寫學員姓名。');form.elements.name.focus();return;}
const id=mode.personId||uid('p'),status=mode.personId?c.people.find(p=>p.id===id).status:(free(c)>0?'enrolled':'waiting');
const ok=commit(next=>{const course=next.classes.find(x=>x.id===c.id);if(mode.personId)Object.assign(course.people.find(x=>x.id===id),{name:v.name,phone:v.phone,note:v.note});else course.people.push({id,name:v.name,phone:v.phone,note:v.note,status,joinedAt:new Date().toISOString()});},
mode.personId?'已更新 '+v.name.trim():v.name.trim()+(status==='waiting'?' 已加入候補第 '+(waiting(c).length+1)+' 位':' 已完成報名'));
if(ok){closeModal({saved:true});requestAnimationFrame(()=>$('[data-person="'+CSS.escape(id)+'"]')?.scrollIntoView({block:'nearest'}));}
}
if(mode.kind==='class'){
const c=mode.classId?cls(mode.classId):null;
if(!v.title.trim()){formError('請填寫課程名稱。');form.elements.title.focus();return;}
if(v.end<=v.start){formError('結束時間需晚於開始時間。');form.elements.end.focus();return;}
const capacity=Number(v.capacity);if(!Number.isInteger(capacity)||capacity<1){formError('名額請填寫至少 1 位的整數。');return;}
if(c&&capacity<enrolled(c).length){formError('目前已有 '+enrolled(c).length+' 位正取，名額至少需設為 '+enrolled(c).length+'。');return;}
const id=c?.id||uid('c'),ok=commit(next=>{const val={title:v.title,date:v.date,start:v.start,end:v.end,capacity,note:v.note};if(c)Object.assign(next.classes.find(x=>x.id===id),val);else next.classes.push({id,...val,people:[]});},c?'課程已更新':'已建立「'+v.title.trim()+'」');
if(ok){ui.month=v.date.slice(0,7);ui.q='';ui.filter='all';ui.selected=id;ui.detailOpen=true;closeModal({saved:true});render();updateURL(true);if(mobile())scrollTo(0,0);}
}
if(mode.kind==='delete-class'){
const c=cls(mode.classId);if(commit(next=>next.classes=next.classes.filter(x=>x.id!==c.id),'已刪除「'+c.title+'」')){ui.selected=null;ui.detailOpen=false;closeModal({saved:true});render();updateURL();}
}
if(mode.kind==='clear-demo'){
const count=demoRemoval();
if(commit(removeUnusedDemo,'已移除 '+count.courses+' 堂未使用的示範課程與 '+count.people+' 筆示範報名')){closeModal({saved:true});render();updateURL();}
}
if(mode.kind==='clear'){if(commit(next=>{next.demo=false;next.classes=[];},'已清空課程，可以開始建立你的課表')){ui.selected=null;ui.detailOpen=false;closeModal({saved:true});render();updateURL();}}
if(mode.kind==='import'){
const imported=modal._importData;if(commit(next=>{next.schema=1;next.demo=Boolean(imported.demo);next.classes=structuredClone(imported.classes);},'已匯入 '+imported.classes.length+' 堂課')){
ui.month=imported.classes[0]?.date.slice(0,7)||today().slice(0,7);ui.selected=null;ui.q='';ui.filter='all';ui.detailOpen=false;closeModal({saved:true});render();updateURL();}
}
}
modal.addEventListener('submit',submitForm);
function setAttendance(id,value){
 const c=selected(),p=c?.people.find(p=>p.id===id);if(!p||p.status!=='enrolled')return;
 const returnToPerson=()=>requestAnimationFrame(()=>{const button=$('[data-action="attendance"][data-person="'+CSS.escape(id)+'"]');button?.focus({preventScroll:true});button?.scrollIntoView({block:'nearest'});});
 if((p.attendance||'unmarked')===value){returnToPerson();return;}
 if(commit(next=>{const person=next.classes.find(x=>x.id===c.id).people.find(x=>x.id===id);if(value==='unmarked')delete person.attendance;else person.attendance=value;},
 value==='unmarked'?'已清除點名':'已標記'+attendanceLabel(value)))returnToPerson();
}
function cancelPerson(id){const c=selected(),p=c.people.find(p=>p.id===id),was=p.status;
commit(next=>{const person=next.classes.find(x=>x.id===c.id).people.find(x=>x.id===id);person.previousStatus=person.status;person.status='cancelled';person.cancelledAt=new Date().toISOString();},'已取消 '+p.name+(was==='enrolled'?'，空出 1 個名額':' 的候補'),{focus:'#undo-button'});}
function promotePerson(id){const c=selected(),p=c.people.find(p=>p.id===id);if(free(c)<1||waiting(c)[0]?.id!==id)return;commit(next=>{next.classes.find(x=>x.id===c.id).people.find(x=>x.id===id).status='enrolled';},p.name+' 已遞補為正取',{focus:'#add-registration'});}
function restorePerson(id){const c=selected(),p=c.people.find(p=>p.id===id),status=free(c)>0?'enrolled':'waiting';commit(next=>{const course=next.classes.find(x=>x.id===c.id),person=course.people.find(x=>x.id===id);person.status=status;delete person.cancelledAt;course.people=course.people.filter(x=>x.id!==id);course.people.push(person);},'已恢復 '+p.name+(status==='waiting'?'，加入候補第 '+(waiting(c).length+1)+' 位':' 的報名'),{focus:'#add-registration'});}
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exportRoster(){
const c=selected();if(!c)return;const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"',status={enrolled:'正取',waiting:'候補',cancelled:'已取消'};
const rows=[['課程','日期','開始','結束','狀態','候補順位','姓名','電話','備註','出席'],...c.people.map(p=>[c.title,c.date,c.start,c.end,status[p.status],p.status==='waiting'?waiting(c).findIndex(x=>x.id===p.id)+1:'',p.name,p.phone,p.note,p.attendance?attendanceLabel(p.attendance):p.status==='enrolled'?'未點名':''])];
download(c.date+'-'+c.title.replace(/[\\/:*?"<>|]/g,'-')+'-名單.csv','\uFEFF'+rows.map(r=>r.map(quote).join(',')).join('\r\n'),'text/csv;charset=utf-8');
}
function exportAll(){download('土間-課程資料-'+today()+'.json',JSON.stringify(data,null,2),'application/json');}
function validImport(v){return v?.schema===1&&Array.isArray(v.classes)&&v.classes.every(c=>typeof c.id==='string'&&typeof c.title==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(c.date)&&/^\d{2}:\d{2}$/.test(c.start)&&/^\d{2}:\d{2}$/.test(c.end)&&c.end>c.start&&Number.isInteger(c.capacity)&&c.capacity>0&&typeof c.note==='string'&&Array.isArray(c.people)&&c.people.every(p=>typeof p.id==='string'&&typeof p.name==='string'&&typeof p.phone==='string'&&typeof p.note==='string'&&['enrolled','waiting','cancelled'].includes(p.status)&&(p.attendance===undefined||['present','absent'].includes(p.attendance)))&&enrolled(c).length<=c.capacity);}
$('#import-file').addEventListener('change',async e=>{
const file=e.target.files[0];if(!file)return;
try{const imported=JSON.parse(await file.text());if(!validImport(imported))throw new Error('格式不符');const count=imported.classes.reduce((n,c)=>n+c.people.length,0);
modalShell('匯入課程資料',file.name,'<p class="dialog-copy">將匯入 '+imported.classes.length+' 堂課與 '+count+' 筆報名，取代此裝置上的課程資料。</p><p class="form-hint">完成後可以按「撤銷」恢復原本資料。</p>','取代並匯入',{kind:'import'});modal._importData=imported;
}catch(error){showFeedback('匯入失敗，請選擇從「下載資料備份」匯出的 JSON 檔案。',{error:true});}e.target.value='';
});
function dataMenu(trigger){openMenu(trigger,[
{label:'下載資料備份',icon:'download',run:exportAll},{label:'匯入課程資料',icon:'upload',run:()=>$('#import-file').click()},
{label:data.demo?'移除示範資料':'清空所有課程',icon:'trash',danger:true,run:()=>{
const count=data.demo?demoRemoval():null;
modalShell(data.demo?'移除示範資料？':'清空所有課程？','','<p class="dialog-copy">'+(count?'將移除 '+count.courses+' 堂未修改的示範課程與 '+count.people+' 筆示範報名。你建立或編輯的課程與報名都會保留。':'將移除 '+data.classes.length+' 堂課與其中的報名資料。')+'</p><p class="form-hint">完成後可以按「撤銷」恢復。</p>',data.demo?'確認移除':'確認清空',{danger:true,kind:data.demo?'clear-demo':'clear'});
}}
],'資料儲存在此裝置');}
document.addEventListener('click',e=>{
const b=e.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;
if(action==='select-class')selectClass(b.dataset.id);if(action==='back')goBack();
if(action==='clear-filter'){ui.q='';ui.filter='all';render();updateURL();$('#search').focus();}
if(action==='jump-waiting'){$('#wait-heading').scrollIntoView({block:'start'});$('#wait-heading').focus({preventScroll:true});}
if(action==='add-registration')openPerson();if(action==='course-name')openCourseName();if(action==='close-dialog')closeModal();
if(action==='attendance'){const p=selected().people.find(p=>p.id===b.dataset.person);setAttendance(p.id,p.attendance==='present'?'unmarked':'present');}
if(action==='edit-person')openPerson(b.dataset.person);if(action==='cancel-person')cancelPerson(b.dataset.person);
if(action==='person-menu'){const c=selected(),p=c.people.find(p=>p.id===b.dataset.person);openMenu(b,[...(p.status==='enrolled'?[{label:'標記缺席',icon:'close',checked:p.attendance==='absent',run:()=>setAttendance(p.id,'absent')},{label:'清除點名',icon:'more',checked:!p.attendance,run:()=>setAttendance(p.id,'unmarked')}]:[]),{label:'編輯報名',icon:'edit',run:()=>openPerson(p.id)},{label:p.status==='waiting'?'取消候補':'取消報名',icon:'close',danger:true,run:()=>cancelPerson(p.id)}],p.name);}
if(action==='promote')promotePerson(b.dataset.person);if(action==='restore')restorePerson(b.dataset.person);
if(action==='class-menu'){const c=selected();openMenu(b,[
{label:'編輯課程',icon:'edit',run:()=>openClass(c.id)},{label:'匯出本堂名單',icon:'download',run:exportRoster},
{label:'刪除課程',icon:'trash',danger:true,run:()=>{modalShell('刪除這堂課？',c.title+' · '+prettyDate(c.date),'<p class="dialog-copy">一併移除 '+enrolled(c).length+' 位正取、'+waiting(c).length+' 位候補與 '+cancelled(c).length+' 筆取消紀錄。</p><p class="form-hint">完成後可以按「撤銷」恢復。</p>','刪除課程',{danger:true,kind:'delete-class'});modalMode.classId=c.id;}}
]);}
});
$('#new-class').addEventListener('click',()=>openClass());$('#data-menu-button').addEventListener('click',e=>dataMenu(e.currentTarget));
$('#previous-month').addEventListener('click',()=>changeMonth(-1));$('#next-month').addEventListener('click',()=>changeMonth(1));
$('#this-month').addEventListener('click',()=>{ui.month=today().slice(0,7);ui.q='';ui.filter='all';ui.selected=null;ui.detailOpen=false;render();updateURL(true);});
$('#search').addEventListener('input',e=>{ui.q=e.target.value;render();updateURL();});
$('#course-filter').addEventListener('change',e=>{ui.filter=e.target.value;render();updateURL();});
$('#dismiss-feedback').addEventListener('click',()=>$('#feedback').hidden=true);
$('#undo-button').addEventListener('click',()=>{
if(!undoData)return;try{localStorage.setItem(STORE,JSON.stringify(undoData));}catch(error){showFeedback('尚未復原。瀏覽器目前無法寫入資料，請允許儲存後再試一次。',{error:true,undo:true});return;}
data=undoData;Object.assign(ui,undoSelection||{});undoData=null;undoSelection=null;render();updateURL();showFeedback('已撤銷上一步 · 已儲存在此裝置');requestAnimationFrame(()=>$('#add-registration')?.focus({preventScroll:true}));
});
window.addEventListener('popstate',()=>{const p=new URLSearchParams(location.search);ui.month=p.get('month')||today().slice(0,7);ui.q=p.get('q')||'';ui.filter=p.get('filter')||'all';ui.selected=p.get('class');ui.detailOpen=!!ui.selected;render();});
matchMedia('(max-width:900px)').addEventListener('change',()=>{render();updateURL();});
render();updateURL();if(readError)showFeedback(readError,{error:true});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
