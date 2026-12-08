'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const timeNow=()=>new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
let state={records:[],drafts:[]},db,view='today',selected=null,query='',editing=null,formImages=[],formTouched=false,draftTimer=null,draftSaving=Promise.resolve(),pendingImport=null,visitId=null;
const fields=['pet','breed','owner','phone','date','time','service','duration','pickup','handling','pickupNote'];
const timeNames={time:'到店時間',pickup:'接回時間'};
const editMark='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15z"/></svg>';
let placeTimer;
function rememberPlace(){
 try{localStorage.setItem('hiyori-place',JSON.stringify({view,selected,query,day:$('#day').value,scrollY:window.scrollY}));}catch{}
}
function restorePlace(){
 try{const place=JSON.parse(localStorage.getItem('hiyori-place')||'null');if(!place)return null;
 view=place.view;selected=place.selected;query=place.query||'';$('#search').value=query;$('#day').value=place.day;return place;
 }catch{return null}
}
function focusRecord(){document.querySelector('.record-title h1')?.focus({preventScroll:true})}
function timeControl(r,field){return '<button class="time-value" data-adjust="'+r.id+'" data-field="'+field+'" aria-label="更正'+timeNames[field]+'，目前 '+esc(r[field])+'"><span>'+esc(r[field])+'</span>'+editMark+'</button>'}
window.addEventListener('scroll',()=>{clearTimeout(placeTimer);placeTimer=setTimeout(rememberPlace,120)},{passive:true});
window.addEventListener('pagehide',rememberPlace);

$('#day').value=today();
function stamp(){return new Date().toISOString()}
function humanDate(v){return new Date(v+'T12:00:00').toLocaleDateString('zh-TW',{month:'long',day:'numeric',weekday:'short'})}
function humanStamp(v){return new Date(v).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}
function actualPickup(r){
 if(r.actualPickup)return r.actualPickup;
 const completion=[...r.history].reverse().find(e=>e.title.startsWith('美容與交接完成 · '));
 return completion?.title.slice('美容與交接完成 · '.length)||null;
}
function pickupSummary(r){const actual=r.status==='done'&&actualPickup(r);return actual?actual+' 已接回':'預計 '+r.pickup+' 接回'}
function pickupFact(r){const actual=r.status==='done'&&actualPickup(r);return actual?'<strong class="completed-time">'+esc(actual)+'</strong><span class="planned-time">預計 '+esc(r.pickup)+'</span>':timeControl(r,'pickup')}
function statusLabel(r){return {booked:'待到店',working:'美容中',done:'已完成'}[r.status]||'待到店'}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),3200)}
async function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open('hiyori-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('work');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function readState(){return new Promise((resolve,reject)=>{const t=db.transaction('work');const r=t.objectStore('work').get('desk');r.onsuccess=()=>resolve(r.result||{records:[],drafts:[]});r.onerror=()=>reject(r.error)})}
async function commit(next){return new Promise((resolve,reject)=>{const t=db.transaction('work','readwrite');t.objectStore('work').put(next,'desk');t.oncomplete=()=>{state=next;resolve()};t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||new Error('儲存未完成'))})}
function photo(r,cls,alt=null){return r.images?.[0]?'<img class="'+cls+'" src="'+esc(r.images[0].data)+'" alt="'+esc(alt===null?r.pet+'的原始照片':alt)+'">':''}
function visibleRecords(){let rows=state.records.filter(r=>view==='history'?r.status==='done':r.date===$('#day').value);if(query)rows=rows.filter(r=>(r.pet+' '+r.owner+' '+r.phone).toLowerCase().includes(query.toLowerCase()));return rows.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)*(view==='history'?-1:1))}
function renderWorkspace(){
 document.body.classList.remove('record-open');
 $('#draftCount').textContent=state.drafts.length;$('#viewSelect').value=view;$('#viewSelect option[value=drafts]').textContent='草稿'+(state.drafts.length?' '+state.drafts.length:'');
 document.querySelectorAll('[data-view]').forEach(b=>{if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 $('#pageTitle').textContent=view==='drafts'?'接待草稿':view==='history'?'歷次紀錄':$('#day').value===today()?'今日預約':humanDate($('#day').value);

 $('#dayTools').hidden=view!=='today';$('#search').closest('label').hidden=view==='drafts';
 const work=$('#workspace');
 if(view==='drafts'){
  $('#scopeSummary').textContent=state.drafts.length+' 份尚未完成的接待';work.className='workspace no-selection';
  work.innerHTML=state.drafts.length?'<div class="queue">'+state.drafts.map(d=>'<article class="draft-row"><span class="draft-mark" aria-hidden="true">✎</span><div><h2>'+esc(d.pet||'尚未命名的接待')+'</h2><p>'+esc(d.owner||'等待家長資料')+' · '+humanStamp(d.updated)+'</p><p>'+esc(d.recordId?'預約尚未完成的變更':'新接待資料')+'</p></div><button class="primary" data-resume="'+d.id+'">繼續接待</button></article>').join('')+'</div>':'<section class="empty"><h2>沒有未完成的接待</h2><p>填到一半的預約會留在這裡。</p><button class="primary" data-new>新增預約</button></section>';return;
 }
 const rows=visibleRecords();if(!rows.some(r=>r.id===selected))selected=null;
 const active=rows.find(r=>r.id===selected),done=rows.filter(r=>r.status==='done').length;document.body.classList.toggle('record-open',!!active);
 $('#scopeSummary').textContent=view==='history'?rows.length+' 次完成紀錄':rows.length+' 組預約 · '+(rows.length-done)+' 組待完成';
 if(!rows.length){work.className='workspace no-selection';work.innerHTML='<section class="empty"><h2>'+esc(query?'沒有相符的寵物或家長':view==='history'?'尚無完成紀錄':'尚無預約')+'</h2><p>'+esc(query?'換個名字，或清除搜尋。':view==='history'?'完成美容與交接後，紀錄會留在這裡。':humanDate($('#day').value)+'，準備好接待牠們了。')+'</p><button class="primary" '+(query?'data-clear-search':'data-new')+'>'+esc(query?'清除搜尋':'新增預約')+'</button></section>';return;}
 work.className='workspace '+(active?'has-selection':'no-selection');
 work.innerHTML='<section class="queue" aria-label="預約清單"><div class="queue-heading"><span>'+esc(view==='history'?'已完成的來店紀錄':humanDate($('#day').value))+'</span><span>'+rows.length+' 組</span></div>'+rows.map(r=>'<button class="appointment '+(r.id===selected?'selected':'')+'" data-open="'+r.id+'" aria-pressed="'+(r.id===selected)+'"><span class="time">'+esc(view==='history'?r.date.slice(5):r.time)+'</span><span class="appointment-body"><span class="pet-line">'+photo(r,'','')+'<span><strong class="pet-name">'+esc(r.pet)+'</strong><span class="owner-name">'+esc(r.owner)+'</span></span></span><span class="service">'+esc(r.service)+'</span><span class="appointment-meta"><span class="status '+r.status+'">'+statusLabel(r)+'</span><span>'+esc(r.duration)+' 分鐘</span><span>'+esc(pickupSummary(r))+'</span></span>'+(state.drafts.some(d=>d.recordId===r.id)?'<span class="draft-tag">有未完成變更</span>':'')+'</span></button>').join('')+'</section>'+(active?renderRecord(active):'');
}
function render(){renderWorkspace();rememberPlace()}
function renderRecord(r){
 const history=state.records.filter(item=>item.petId===r.petId).flatMap(item=>item.history.map(e=>({...e,title:(item.id===r.id?'':humanDate(item.date)+' · ')+e.title}))).sort((a,b)=>a.at.localeCompare(b.at));
 const draft=state.drafts.find(d=>d.recordId===r.id);
 return '<div class="detail-wrap"><button class="mobile-back" data-back>← 返回'+(view==='history'?'歷次紀錄':'預約')+'</button><article class="record" aria-label="'+esc(r.pet)+'寵物檔案"><header class="record-top"><div class="record-identity">'+photo(r,'record-photo')+'<div class="record-title"><span class="status '+r.status+'">'+statusLabel(r)+'</span><h1 tabindex="-1">'+esc(r.pet)+'</h1><p class="breed">'+esc(r.breed)+'</p><p class="owner">'+esc(r.owner)+' · <a href="tel:'+esc(r.phone)+'">'+esc(r.phone)+'</a></p></div></div><div class="record-actions"><button class="quiet" data-edit="'+r.id+'">'+(draft?'繼續未完成變更':'更正預約')+'</button><span class="saved">已儲存</span>'+(r.status==='booked'?'<button class="primary" data-start="'+r.id+'">開始美容</button>':r.status==='working'?'<button class="primary" data-complete="'+r.id+'">記錄完成</button>':'<button class="primary" data-again="'+r.id+'">再次預約</button>')+'</div></header><div class="record-content"><dl class="appointment-facts"><div><dt>'+humanDate(r.date)+' 到店</dt><dd>'+timeControl(r,'time')+'</dd></div><div><dt>服務</dt><dd>'+esc(r.service)+' · '+esc(r.duration)+' 分</dd></div><div><dt>'+(r.status==='done'&&actualPickup(r)?'實際接回':'預計接回')+'</dt><dd>'+pickupFact(r)+'</dd></div></dl><section class="record-section"><h2>美容與安撫交代</h2><p class="prose">'+esc(r.handling||'尚未填寫')+'</p></section><section class="record-section"><h2>接回與物品交接</h2><p class="prose">'+esc(r.pickupNote||'尚未填寫')+'</p></section>'+(r.images?.length?'<section class="record-section"><h2>原始照片</h2><div class="media-list">'+r.images.map((p,i)=>'<div class="media-item"><a href="'+esc(p.data)+'" download="'+esc(p.name)+'" aria-label="下載原圖 '+esc(p.name)+'"><img src="'+esc(p.data)+'" alt="'+esc(r.pet)+'原始照片 '+(i+1)+'"></a><div><span>'+esc(p.name)+'</span><a href="'+esc(p.data)+'" download="'+esc(p.name)+'">下載原圖</a></div></div>').join('')+'</div></section>':'')+'<details class="history-section" '+(r.status==='done'?'open':'')+'><summary>來店與修改紀錄 · '+history.length+'</summary><ol class="timeline">'+[...history].reverse().map(e=>'<li><time>'+humanStamp(e.at)+'</time><strong>'+esc(e.title)+'</strong>'+(e.notes?'<p>'+esc(e.notes)+'</p>':'')+'</li>').join('')+'</ol></details></div></article></div>';
}
function formValues(){const f=$('#bookingForm');return Object.fromEntries(fields.map(k=>[k,f.elements[k].value]))}
function renderFormPhotos(){$('#formPhotos').innerHTML=formImages.map((p,i)=>'<div class="form-photo"><img src="'+esc(p.data)+'" alt="'+esc(p.name)+'"><span>'+esc(p.name)+'</span><button type="button" data-remove-photo="'+i+'">移除此照片</button></div>').join('')}
async function openEditor(recordId=null,draftId=null,again=false,field=null){
 clearTimeout(draftTimer);$('#formError').textContent='';$('#bookingForm').reset();
 const record=state.records.find(r=>r.id===recordId),draft=state.drafts.find(d=>d.id===draftId||(!again&&recordId&&d.recordId===recordId));
 const source=draft||record||{date:$('#day').value,time:'09:00',duration:'90',pickup:'10:30'};
 const quick=field&&(!draft||(fields.every(k=>k===field||String(draft[k]||'')===String(record[k]||''))&&JSON.stringify(draft.images||[])===JSON.stringify(record.images||[])))?field:null;
 editing={id:draft?.id||crypto.randomUUID(),recordId:again?null:recordId,original:again?null:record||null,petId:record?.petId||null,quick};
 $('#editor').classList.toggle('quick-editor',!!quick);
 $('#bookingForm').querySelectorAll('.fields>label').forEach(label=>{label.hidden=!!quick&&!label.querySelector('[name="'+quick+'"]')});
 $('#bookingForm').querySelectorAll('.identity-fields,fieldset').forEach(group=>{group.hidden=!!quick&&!group.querySelector('[name="'+quick+'"]')});
 $('#formPhotos').hidden=!!quick;
 for(const k of fields)$('#bookingForm').elements[k].value=source[k]||'';
 if(again){$('#bookingForm').elements.date.value=today();$('#bookingForm').elements.time.value='09:00';$('#bookingForm').elements.pickup.value='10:30'}
 formImages=structuredClone(source.images||[]);formTouched=!!draft;renderFormPhotos();
 $('#editorTitle').textContent=quick?timeNames[quick]:recordId&&!again?'更正預約':draft?'繼續接待':'新增預約';
 $('#saveBooking').textContent=recordId&&!again?'儲存變更':'建立預約';$('#draftStatus').textContent=draft?'草稿已保留':'填寫內容會自動暫存';
 $('#editor').showModal();$('.form-scroll').scrollTop=0;$('#bookingForm').querySelectorAll('textarea').forEach(el=>el.scrollTop=0);const target=$('#bookingForm').elements[field||'pet'];target.focus({preventScroll:true});if(field&&!quick)target.scrollIntoView({block:'nearest'});
}
async function saveDraft(){
 if(!editing||!formTouched)return;clearTimeout(draftTimer);
 const values=formValues(),id=editing.id,recordId=editing.recordId,original=editing.original,images=structuredClone(formImages);
 const draft={...values,id,recordId,images,updated:stamp()};
 draftSaving=draftSaving.catch(()=>{}).then(async()=>{
  const next=structuredClone(state);next.drafts=next.drafts.filter(d=>d.id!==id);
  const changed=!original||fields.some(k=>String(original[k]||'')!==values[k])||JSON.stringify(original.images||[])!==JSON.stringify(images);
  if(changed&&(values.pet||values.owner||values.handling||values.pickupNote||images.length))next.drafts.push(draft);
  await commit(next);$('#draftStatus').textContent=changed?'草稿已儲存':'與原預約相同';$('#draftCount').textContent=state.drafts.length;
 }).catch(e=>{$('#formError').textContent='暫存未完成，請保持這個畫面並重試。'+(e?.message||'');throw e});
 return draftSaving;
}
async function closeEditor(){try{await saveDraft();const recordId=editing?.recordId,draftId=editing?.id,quick=editing?.quick;$('#editor').close();editing=null;formTouched=false;render();(document.querySelector('[data-adjust="'+recordId+'"][data-field="'+quick+'"]')||document.querySelector('[data-edit="'+recordId+'"]')||document.querySelector('[data-resume="'+draftId+'"]')||$('#newBtn')).focus()}catch{}}
$('#bookingForm').addEventListener('input',e=>{if(e.target.type==='file')return;formTouched=true;$('#draftStatus').textContent='正在暫存…';clearTimeout(draftTimer);draftTimer=setTimeout(()=>saveDraft().catch(()=>{}),350)});
$('#bookingForm').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.isComposing)e.preventDefault()});
$('#bookingForm').elements.photos.addEventListener('change',async e=>{const button=$('#saveBooking');button.disabled=true;try{for(const file of e.target.files){const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(file)});formImages.push({name:file.name,type:file.type,size:file.size,data})}formTouched=true;renderFormPhotos();await saveDraft()}catch(error){$('#formError').textContent='照片未加入，請重試。'+error.message}finally{button.disabled=false;e.target.value=''}});
$('#bookingForm').addEventListener('submit',async e=>{
 e.preventDefault();const btn=$('#saveBooking');btn.disabled=true;$('#formError').textContent='';
 try{
  await saveDraft();const values=formValues(),next=structuredClone(state),existing=next.records.find(r=>r.id===editing.recordId),data={...values,images:structuredClone(formImages),updated:stamp()};let record;
  if(existing){const changes=fields.filter(k=>String(existing[k]||'')!==values[k]);Object.assign(existing,data);existing.history.push({at:stamp(),title:'預約已更正',notes:changes.includes('time')||changes.includes('pickup')?'到店 '+data.time+' · 接回 '+data.pickup:'已更新接待資料'});record=existing}
  else{record={...data,id:crypto.randomUUID(),petId:editing.petId||crypto.randomUUID(),status:'booked',created:stamp(),history:[{at:stamp(),title:'建立預約',notes:data.date+' '+data.time+' · '+data.service}]};next.records.push(record)}
  next.drafts=next.drafts.filter(d=>d.id!==editing.id&&d.recordId!==record.id);
  const quick=editing.quick;await commit(next);$('#editor').close();editing=null;formTouched=false;view='today';$('#day').value=record.date;selected=record.id;query='';$('#search').value='';render();toast(existing?'預約已更正':'預約已建立');(document.querySelector('[data-adjust="'+record.id+'"][data-field="'+quick+'"]')||document.querySelector('[data-edit="'+record.id+'"]'))?.focus();
 }catch(error){$('#formError').textContent='儲存未完成，資料仍留在表單。請重試。'+(error?.message||'')}finally{btn.disabled=false}
});
async function updateStatus(id,status){const next=structuredClone(state),r=next.records.find(r=>r.id===id);r.status=status;r.updated=stamp();r.history.push({at:stamp(),title:'開始美容',notes:r.pet+'已到店'});await commit(next);render();toast('已開始美容');document.querySelector('[data-complete="'+id+'"]')?.focus()}
function openVisit(id){visitId=id;const r=state.records.find(r=>r.id===id);$('#visitPet').textContent=r.pet;$('#visitForm').reset();$('#visitForm').elements.actualPickup.value=timeNow();$('#visitError').textContent='';$('#visitDialog').showModal();$('#visitForm').elements.visitNotes.focus()}
$('#visitForm').addEventListener('submit',async e=>{e.preventDefault();try{const next=structuredClone(state),r=next.records.find(r=>r.id===visitId);r.status='done';r.updated=stamp();r.actualPickup=$('#visitForm').elements.actualPickup.value;r.history.push({at:stamp(),title:'美容與交接完成 · '+$('#visitForm').elements.actualPickup.value,notes:$('#visitForm').elements.visitNotes.value});await commit(next);$('#visitDialog').close();render();toast('完成紀錄已儲存');document.querySelector('[data-again="'+r.id+'"]')?.focus()}catch(error){$('#visitError').textContent='紀錄尚未儲存，請重試。'+error.message}});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 try{
 if(b.hasAttribute('data-new'))await openEditor();
 if(b.dataset.open){selected=b.dataset.open;render();focusRecord();if(matchMedia('(max-width:680px)').matches)window.scrollTo(0,0);rememberPlace()}
 if(b.dataset.adjust)await openEditor(b.dataset.adjust,null,false,b.dataset.field);
 if(b.hasAttribute('data-back')){const id=selected;selected=null;render();document.querySelector('[data-open="'+id+'"]')?.focus()}
 if(b.dataset.edit)await openEditor(b.dataset.edit);
 if(b.dataset.again)await openEditor(b.dataset.again,null,true);
 if(b.dataset.resume)await openEditor(state.drafts.find(d=>d.id===b.dataset.resume)?.recordId,b.dataset.resume);
 if(b.dataset.start)await updateStatus(b.dataset.start,'working');
 if(b.dataset.complete)openVisit(b.dataset.complete);
 if(b.dataset.close)$('#'+b.dataset.close).close();
 if(b.hasAttribute('data-remove-photo')){formImages.splice(Number(b.dataset.removePhoto),1);formTouched=true;renderFormPhotos();await saveDraft()}
 if(b.hasAttribute('data-clear-search')){query='';$('#search').value='';render();$('#search').focus()}
 if(b.dataset.view){view=b.dataset.view;selected=null;query='';$('#search').value='';render()}
 }catch(error){toast('操作未完成：'+error.message)}
});
$('#viewSelect').addEventListener('change',e=>{view=e.target.value;selected=null;query='';$('#search').value='';render()});
$('#newBtn').addEventListener('click',()=>openEditor());
$('#closeEditor').addEventListener('click',closeEditor);$('#editor').addEventListener('cancel',e=>{e.preventDefault();closeEditor()});
$('#search').addEventListener('input',e=>{query=e.target.value;render()});
$('#day').addEventListener('change',()=>{selected=null;render()});
function stepDay(n){const d=new Date($('#day').value+'T12:00:00');d.setDate(d.getDate()+n);$('#day').value=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');selected=null;render()}
$('#previousDay').addEventListener('click',()=>stepDay(-1));$('#nextDay').addEventListener('click',()=>stepDay(1));$('#todayBtn').addEventListener('click',()=>{$('#day').value=today();selected=null;render()});
$('#dataBtn').addEventListener('click',()=>{$('#dataError').textContent='';$('#dataDialog').showModal()});
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)}
$('#exportBtn').addEventListener('click',()=>{download('日和工作資料-'+today()+'.json',JSON.stringify({format:'hiyori-v1',exportedAt:stamp(),...state},null,2),'application/json');toast('完整資料已匯出')});
$('#importFile').addEventListener('change',async e=>{pendingImport=null;$('#importBtn').hidden=true;$('#dataError').textContent='';try{const file=e.target.files[0];if(!file)return;const data=JSON.parse(await file.text());if(data.format!=='hiyori-v1'||!Array.isArray(data.records)||!Array.isArray(data.drafts))throw Error('請選擇日和匯出的工作資料。');pendingImport={records:data.records,drafts:data.drafts};$('#importSummary').textContent=data.records.length+' 組預約、'+data.drafts.length+' 份草稿，含原始照片。';$('#importBtn').textContent=state.records.length||state.drafts.length?'取代本機資料':'匯入資料';$('#importBtn').hidden=false}catch(error){$('#dataError').textContent=error.message}});
$('#importBtn').addEventListener('click',async()=>{if(!pendingImport)return;try{await commit(pendingImport);pendingImport=null;$('#dataDialog').close();$('#importFile').value='';$('#importBtn').hidden=true;view='today';selected=null;query='';$('#search').value='';selected=visibleRecords().find(r=>r.status!=='done')?.id||visibleRecords()[0]?.id||null;render();focusRecord();toast('資料已匯入，可以接著工作')}catch(error){$('#dataError').textContent='匯入未完成：'+error.message}});
(async()=>{try{db=await openDB();state=await readState();const place=restorePlace();if(!place)selected=visibleRecords().find(r=>r.status!=='done')?.id||visibleRecords()[0]?.id||null;render();if(selected)focusRecord();if(place)requestAnimationFrame(()=>window.scrollTo(0,place.scrollY||0));if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});}catch(error){$('#workspace').innerHTML='<section class="empty"><h2>工作資料尚未開啟</h2><p>'+esc(error.message)+'</p><button class="primary" onclick="location.reload()">重新開啟</button></section>'}})();
