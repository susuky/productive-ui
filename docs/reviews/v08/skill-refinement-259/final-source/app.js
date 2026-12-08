import {animateArrival} from './brand/production.mjs';
const workshops=[{"id":"pottery","name":"陶作小碟練習","date":"2027-01-16","time":"14:00–16:00","place":"榕樹社區活動室","capacity":8,"description":"帶走一只手捏小碟，費用包含陶土與燒製。"},{"id":"film","name":"底片攝影散步","date":"2027-01-23","time":"09:00–11:30","place":"榕樹社區門口集合","capacity":6,"description":"沿市場與河堤散步，帶自己的底片相機。"}];
const STORE='ordinary-250-workshop-records-v1';
const emptyState={version:1,sequence:0,records:[],drafts:{}};
let state;
try{state=JSON.parse(localStorage.getItem(STORE)||'null')||structuredClone(emptyState)}catch{state=structuredClone(emptyState)}
const $=id=>document.getElementById(id);
const dialog=$('registration-dialog'), form=$('registration-form'), cancelDialog=$('cancel-dialog');
let selected=workshops[0].id,filter='active',editing=null,cancelling=null,opener=null,baseline=null,draftKey=null;
let composing=false;
const fields={name:$('reg-name'),people:$('reg-people'),phone:$('reg-phone'),email:$('reg-email'),note:$('reg-note')};
function escape(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function readRoute(){const query=new URLSearchParams(location.search);selected=workshops.some(w=>w.id===query.get('course'))?query.get('course'):workshops[0].id;filter=query.get('view')==='cancelled'?'cancelled':'active'}
function route(push=false){const url=new URL(location.href);url.searchParams.set('course',selected);if(filter==='cancelled')url.searchParams.set('view','cancelled');else url.searchParams.delete('view');history[push?'pushState':'replaceState']({},'',url)}
function current(){return workshops.find(w=>w.id===selected)}
function registered(id,except){return state.records.filter(r=>r.workshopId===id&&r.status==='active'&&r.id!==except).reduce((a,r)=>a+r.people,0)}
function available(id,except){return workshops.find(w=>w.id===id).capacity-registered(id,except)}
function setStatus(el,text,error=false){if(el.textContent!==text)el.textContent=text;el.classList.toggle('error',error)}
function write(next){try{localStorage.setItem(STORE,JSON.stringify(next));state=next;$('storage-state').textContent='儲存在此裝置';return true}catch{$('storage-state').textContent='儲存未完成';return false}}
function formValues(){return Object.fromEntries(Object.entries(fields).map(([key,input])=>[key,input.value]))}
function equal(a,b){return Object.keys(fields).every(k=>String(a[k]??'')===String(b[k]??''))}
function blank(){return {name:'',people:'1',phone:'',email:'',note:''}}
function recordValues(r){return {name:r.name,people:String(r.people),phone:r.phone,email:r.email,note:r.note}}
function render(){const w=current();$('courses').innerHTML=workshops.map(c=>{const left=available(c.id);return '<button class="lesson '+(left===0?'full':'')+'" aria-pressed="'+(selected===c.id)+'" data-course="'+c.id+'"><span class="date" aria-label="2027年1月'+Number(c.date.slice(-2))+'日星期六"><span>一月</span><strong>'+c.date.slice(-2)+'</strong><span>週六</span></span><span class="lesson-info"><span class="course-name">'+escape(c.name)+'</span><span class="course-time">'+c.time+'</span><span class="course-place">'+escape(c.place)+'</span><span class="seats"><span class="seat-count">'+(left===0?'名額已滿':'剩餘 '+left+' 位')+'</span><span class="seat-total"> / 共 '+c.capacity+' 位</span></span></span></button>'}).join('');
$('course-heading').textContent=w.name;$('course-summary').textContent=w.description;
const active=state.records.filter(r=>r.workshopId===selected&&r.status==='active'),cancelled=state.records.filter(r=>r.workshopId===selected&&r.status==='cancelled');
$('filters').innerHTML='<button data-view="active" aria-pressed="'+(filter==='active')+'">報名中 <span>'+active.length+'</span></button><button data-view="cancelled" aria-pressed="'+(filter==='cancelled')+'">已取消 <span>'+cancelled.length+'</span></button>';
$('people-summary').textContent=registered(selected)+' 位參加';
$('new-registration').textContent=state.drafts['new:'+selected]?'繼續報名草稿':'＋ 新增報名';
const rows=filter==='active'?active:cancelled;
$('roster').innerHTML=rows.length?rows.map(r=>'<article class="person" data-record="'+r.id+'"><div class="identity"><strong>'+escape(r.name)+'</strong><span class="status '+(r.status==='cancelled'?'cancelled':state.drafts['edit:'+r.id]?'draft':'')+'">'+(r.status==='cancelled'?'已取消':state.drafts['edit:'+r.id]?'有未儲存更改':'已報名')+'</span></div><div class="contact">'+escape(r.phone)+'<span class="email">'+escape(r.email)+'</span></div><span class="people"><strong>'+r.people+'</strong> <span>位</span></span><div class="row-actions"><button class="small-action" data-edit="'+r.id+'" aria-label="編輯 '+escape(r.name)+' 的報名">'+(state.drafts['edit:'+r.id]?'繼續編輯':'編輯')+'</button>'+(r.status==='active'?'<button class="danger-text" data-cancel="'+r.id+'" aria-label="取消 '+escape(r.name)+' 的報名">取消</button>':'<button class="small-action" data-restore="'+r.id+'" aria-label="恢復 '+escape(r.name)+' 的報名">恢復</button>')+'</div>'+(r.note?'<div class="note">'+escape(r.note)+'</div>':'')+(r.status==='cancelled'?'<div class="cancel-note">取消原因：'+escape(r.cancelReason||'未填寫')+'</div>':'')+'</article>').join(''):'<div class="empty">'+(filter==='active'?'這堂課還沒有報名':'沒有已取消的報名')+'</div>';
$('courses').querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{selected=b.dataset.course;filter='active';route(true);setStatus($('notice'),'');render();$('new-registration').focus({preventScroll:true})});
$('filters').querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{filter=b.dataset.view;route();render();$('filters').querySelector('[data-view="'+filter+'"]').focus({preventScroll:true})});
$('roster').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openRegistration(b.dataset.edit,b));
$('roster').querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>openCancel(b.dataset.cancel,b));
$('roster').querySelectorAll('[data-restore]').forEach(b=>b.onclick=()=>restore(b.dataset.restore));
}
function openRegistration(id=null,trigger=$('new-registration')){
editing=id;opener=trigger;const record=state.records.find(r=>r.id===id),w=current();draftKey=id?'edit:'+id:'new:'+selected;baseline=record?recordValues(record):blank();const values=state.drafts[draftKey]||baseline;
for(const [key,input]of Object.entries(fields))input.value=values[key]??'';
$('form-title').textContent=id?'編輯報名':'新增報名';$('form-course').innerHTML='<span>'+escape(w.name)+'</span> · <span class="form-date">'+w.date+'</span> <span class="form-time">'+w.time+'</span>';
$('capacity-note').textContent=record?.status==='cancelled'?'這筆報名已取消，修改資料不會占用名額。':'目前可報 '+available(selected,id)+' 位';
$('capacity-error').textContent='';fields.people.removeAttribute('aria-invalid');
setStatus($('form-status'),state.drafts[draftKey]?'已載入上次草稿':'');
dialog.showModal();fields.name.focus();
}
function saveDraft(){if(!dialog.open)return;const values=formValues(),next=structuredClone(state);if(equal(values,baseline))delete next.drafts[draftKey];else next.drafts[draftKey]=values;const ok=write(next);setStatus($('form-status'),ok?(equal(values,baseline)?'':'草稿已暫存'):'草稿暫存失敗，請保留此視窗並再次儲存。',!ok)}
form.addEventListener('input',()=>{if(fields.people.getAttribute('aria-invalid')){fields.people.removeAttribute('aria-invalid');$('capacity-error').textContent=''}saveDraft()});
form.addEventListener('compositionstart',()=>composing=true);form.addEventListener('compositionend',()=>composing=false);form.addEventListener('keydown',event=>{if(event.key==='Enter'&&(composing||event.isComposing))event.preventDefault()});
form.addEventListener('submit',event=>{event.preventDefault();if(composing||!form.reportValidity())return;const values=formValues(),people=Number(values.people),old=state.records.find(r=>r.id===editing);if(!Number.isInteger(people)||people<1||(old?.status!=='cancelled'&&people>available(selected,editing))){fields.people.setAttribute('aria-invalid','true');$('capacity-error').textContent='這堂課目前只剩 '+available(selected,editing)+' 位，請調整參加人數。';setStatus($('form-status'),'最多可報 '+available(selected,editing)+' 位，請調整人數。',true);fields.people.focus();return}
const next=structuredClone(state);let id=editing;if(id){const r=next.records.find(r=>r.id===id);Object.assign(r,values,{people,updatedAt:new Date().toISOString()})}else{id='R'+String(++next.sequence).padStart(3,'0');next.records.push({...values,people,id,workshopId:selected,status:'active',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()})}
delete next.drafts[draftKey];if(!write(next)){setStatus($('form-status'),'報名尚未儲存，資料仍在這裡。請再次按儲存報名。',true);return}
dialog.close();render();setStatus($('notice'),values.name+' 的報名已儲存。');const target=$('roster').querySelector('[data-edit="'+id+'"]');target?.focus({preventScroll:true});const row=$('roster').querySelector('[data-record="'+id+'"]');if(row)animateArrival(row);
});
function closeRegistration(){dialog.close();render();if(editing)$('roster').querySelector('[data-edit="'+editing+'"]')?.focus({preventScroll:true});else $('new-registration').focus({preventScroll:true})}
$('close-registration').onclick=closeRegistration;$('leave-registration').onclick=closeRegistration;
dialog.addEventListener('cancel',event=>{event.preventDefault();closeRegistration()});
function openCancel(id,trigger){cancelling=id;opener=trigger;const r=state.records.find(r=>r.id===id);$('cancel-title').textContent='取消 '+r.name+' 的報名？';$('cancel-summary').textContent=current().name+' · '+r.people+' 位';$('cancel-effect').textContent='取消後會釋出 '+r.people+' 個名額，原有聯絡資料與備註會保留。';$('cancel-reason').value='';setStatus($('cancel-error'),'');cancelDialog.showModal();$('keep-registration').focus()}
function closeCancel(){cancelDialog.close();$('roster').querySelector('[data-cancel="'+cancelling+'"]')?.focus({preventScroll:true})}
$('close-cancel').onclick=closeCancel;$('keep-registration').onclick=closeCancel;cancelDialog.addEventListener('cancel',event=>{event.preventDefault();closeCancel()});
$('cancel-form').addEventListener('submit',event=>{event.preventDefault();const next=structuredClone(state),r=next.records.find(r=>r.id===cancelling);r.status='cancelled';r.cancelReason=$('cancel-reason').value;r.cancelledAt=new Date().toISOString();if(!write(next)){setStatus($('cancel-error'),'取消尚未儲存，請再試一次。',true);return}cancelDialog.close();filter='cancelled';route();render();setStatus($('notice'),r.name+' 已取消，'+r.people+' 個名額已釋出。');$('roster').querySelector('[data-restore="'+r.id+'"]')?.focus({preventScroll:true})});
function restore(id){const old=state.records.find(r=>r.id===id);if(old.people>available(selected)){setStatus($('notice'),'目前只剩 '+available(selected)+' 位，無法恢復 '+old.people+' 位的報名。',true);return}const next=structuredClone(state),r=next.records.find(r=>r.id===id);r.status='active';r.restoredAt=new Date().toISOString();if(!write(next)){setStatus($('notice'),'恢復尚未儲存，請再試一次。',true);return}filter='active';route();render();setStatus($('notice'),r.name+' 的報名已恢復。');$('roster').querySelector('[data-edit="'+r.id+'"]')?.focus({preventScroll:true})}
$('new-registration').onclick=()=>openRegistration();
window.addEventListener('popstate',()=>{readRoute();render()});
readRoute();render();
