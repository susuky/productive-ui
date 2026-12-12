(() => {
'use strict';
const $=s=>document.querySelector(s), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(new URLSearchParams(location.search).get('layout')==='receipt')document.body.classList.add('receipt-route');
const labels={repair:'待修',ready:'可通知',notified:'待取件',collected:'已取件',cancelled:'已取消'};
const fieldKeys=['customer','phone','shoe','repair','quote','amountReceived','pickup','notes','photos'];
const scopedKeys=mode=>mode==='receive'?['amountReceived']:mode==='money'?['quote','amountReceived']:mode==='pickup'?['pickup']:fieldKeys;
const blank=()=>({customer:'',phone:'',shoe:'',repair:'',quote:'',amountReceived:'',pickup:'',notes:'',photos:[]});
const fieldsOf=r=>Object.fromEntries(fieldKeys.map(k=>[k,structuredClone(r[k]??(k==='photos'?[]:''))]));
const money=x=>'NT$ '+Number(x||0).toLocaleString('zh-TW');
const hasPayment=r=>r.amountReceived!==undefined&&r.amountReceived!==null&&String(r.amountReceived).trim()!=='';
const remaining=r=>hasPayment(r)?Number(r.quote)-Number(r.amountReceived):null;
const balanceLabel=r=>remaining(r)<0?'溢收':'尚欠';
const paymentText=r=>hasPayment(r)?'已收 '+money(r.amountReceived)+' · '+balanceLabel(r)+' '+money(Math.abs(remaining(r))):'收款未填寫';
function draftFields(record,draft){const result=fieldsOf(record||blank());for(const key of [...fieldKeys,'pickupDate','pickupTime'])if(draft?.data&&Object.hasOwn(draft.data,key))result[key]=structuredClone(draft.data[key]);return result;}
function mergeDraft(record,draft,snapshot,mode){const data=draftFields(record,draft);for(const key of scopedKeys(mode))data[key]=structuredClone(snapshot[key]);if(scopedKeys(mode).includes('pickup'))for(const key of ['pickupDate','pickupTime']){if(Object.hasOwn(snapshot,key))data[key]=snapshot[key];else delete data[key];}return JSON.stringify(data)===JSON.stringify(fieldsOf(record||blank()))?null:{data,mode:draft?.mode||mode,at:new Date().toISOString()};}
const dt=x=>x?new Date(x).toLocaleString('zh-TW',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}):'未約時間';
const stamp=x=>new Date(x).toLocaleString('zh-TW',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
let memoryDrafts={};
const pending=id=>memoryDrafts[id]||workspace.drafts[id];
let db, workspace, view, serial=Promise.resolve(), editorId=null, editorMode='full', editData, opener, importData, busy=false, draftGeneration=0, toastTimer;
const initial=()=>({format:'shoebench-1',records:[],drafts:{},nextNumber:1,view:{filter:'repair',query:'',selected:null}});
function openDatabase(){return new Promise((resolve,reject)=>{const r=indexedDB.open('shoebench-local',1);r.onupgradeneeded=()=>r.result.createObjectStore('workspace');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function load(){return new Promise((resolve,reject)=>{const t=db.transaction('workspace'),r=t.objectStore('workspace').get('main');r.onsuccess=()=>resolve(r.result||initial());r.onerror=()=>reject(r.error);});}
function write(next){return new Promise((resolve,reject)=>{const t=db.transaction('workspace','readwrite');t.objectStore('workspace').put(next,'main');t.oncomplete=()=>resolve();t.onabort=t.onerror=()=>reject(t.error||new Error('儲存空間無法寫入'));});}
function commit(change){const op=async()=>{const next=change(structuredClone(workspace));await write(next);workspace=next;return next;};const result=serial.then(op,op);serial=result.catch(()=>{});return result;}
function toast(text){clearTimeout(toastTimer);$('#notice').textContent=text;$('#notice').classList.add('show');toastTimer=setTimeout(()=>$('#notice').classList.remove('show'),3500);}
function errorText(e){return e?.name==='QuotaExceededError'?'儲存空間不足。請釋出此裝置空間，再按儲存重試。':'這次未儲存成功。保留這個視窗，按儲存重試。';}
function setStatus(text,error=false){const p=$('#edit-status');if(p.textContent!==text)p.textContent=text;p.classList.toggle('error',error);}
function filtered(){const q=view.query.trim().toLocaleLowerCase();return workspace.records.filter(r=>(view.filter==='all'||r.stage===view.filter)&&(!q||[r.customer,r.phone,r.shoe,r.repair,r.notes,r.cancellation?.reason,...r.history.map(h=>h.text)].join(' ').toLocaleLowerCase().includes(q))).sort((a,b)=>(a.pickup||'9999').localeCompare(b.pickup||'9999')||a.number-b.number);}
function updateConnectivity(){$('#connectivity').textContent=navigator.onLine?'此裝置保存':'離線工作中';}
function updateView(change){view={...view,...change};const snapshot=structuredClone(view);commit(next=>{next.view=snapshot;return next;}).catch(()=>{});}
function renderFilters(){$('#filters').innerHTML=Object.entries({...labels,all:'全部'}).map(([key,label])=>'<button data-filter="'+key+'" aria-current="'+(view.filter===key)+'">'+label+'<b>'+workspace.records.filter(r=>key==='all'||r.stage===key).length+'</b></button>').join('');}
function renderList(){
 renderFilters();
 const rows=filtered();$('#queue-count').textContent=workspace.records.length+' 張維修單';
 $('#list').innerHTML=rows.length?rows.map(r=>'<button class="ticket-row '+(view.selected===r.id?'selected':'')+'" data-record="'+r.id+'"><span class="row-top"><span class="row-name">'+esc(r.customer)+'</span><span class="ticket-no">#'+String(r.number).padStart(3,'0')+'</span></span><span class="row-shoe">'+esc(r.shoe)+'</span><span class="row-meta"><span class="due '+pickupPriority(r)+'">'+esc(pickupLabel(r))+'</span><span>'+money(r.quote)+'</span></span><span class="row-stage '+r.stage+'">'+labels[r.stage]+'</span>'+(pending(r.id)?'<span class="pending-dot">● 有未儲存修改</span>':'')+'</button>').join(''):'<div class="empty"><h2>'+(view.query?'沒有符合的維修單':workspace.records.length?'這裡已經清空':'接下今天的第一雙鞋')+'</h2><p>'+(view.query?'換個姓名、電話或鞋款試試。':workspace.records.length?'用上方進度切換其他工作。':'記下鞋況、原始照片與約定時間。')+'</p>'+(!workspace.records.length?'<button class="primary" data-action="new">＋ 接件</button>':'')+'</div>';
 if(pending('new')){$('#list').insertAdjacentHTML('afterbegin','<div class="pending-callout"><span>還有一張接件草稿</span><button data-action="resume-new">繼續接件</button></div>');}
}
function notificationText(r){return r.customer+'您好，修鞋單 #'+String(r.number).padStart(3,'0')+' 已修妥。約定 '+dt(r.pickup)+' 取件，報價 '+money(r.quote)+(hasPayment(r)?'，'+paymentText(r):'')+'。履修所';}
function stageAction(r){return {repair:['修好了','ready'],ready:['記錄已通知','notified'],notified:['完成取件','collected']}[r.stage];}
function stageEventIndex(record){const i=record.history.findLastIndex(h=>h.type==='stage'&&!h.undoneAt);return i>=0&&record.history[i].to===record.stage?i:-1;}
function pickupPriority(record){const time=new Date(record.pickup).getTime(),now=Date.now();if(['collected','cancelled'].includes(record.stage)||!Number.isFinite(time))return '';return time<now?'overdue':time-now<=86400000?'soon':'';}
function pickupLabel(record){const priority=pickupPriority(record);return (priority==='overdue'?'已逾約定 · ':priority==='soon'?'24小時內 · ':'')+dt(record.pickup);}
function restoreEditorFocus(){let target=opener?.isConnected?opener:null;const action=opener?.dataset.action;if(!target&&action)target=document.querySelector('[data-action="'+CSS.escape(action)+'"]');if(!target&&['edit','resume','pickup'].includes(action))target=document.querySelector('[data-action="edit"],[data-action="resume"]');if(!target&&['new','resume-new'].includes(action))target=$('#new-button');if(['money','receive','receive-balance','undo-payment'].includes(action))target=document.querySelector('[data-action=undo-payment],[data-action=receive-balance]')||document.querySelector('.money-options summary')||target;(target||$('.work-ticket')||$('#new-button')).focus({preventScroll:true});}


const fieldLabels={customer:'客人姓名',phone:'電話',shoe:'鞋款與原始鞋況',repair:'維修工作',quote:'報價',amountReceived:'累計已收',pickup:'取件時間',notes:'客人交代',photos:'原始照片'};
const paymentFields=r=>Object.fromEntries(['quote','amountReceived'].filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]]));
function paymentEventIndex(r){return r.history.findLastIndex(h=>h.type==='payment'&&!h.undoneAt&&h.from&&h.to&&['quote','amountReceived'].filter(k=>JSON.stringify(h.from[k])!==JSON.stringify(h.to[k])).every(k=>JSON.stringify(r[k])===JSON.stringify(h.to[k])));}
function addPaymentHistory(r,from,at,received){delete r.redoPayments;r.history.push({at,type:'payment',text:received===undefined?paymentText(r):'收款 '+money(received)+' · 累計 '+money(r.amountReceived),from,to:paymentFields(r),...(received===undefined?{}:{received:String(received)})});}
function syncMoneyDraft(next,id,from,to){const draft=next.drafts[id];if(!draft)return;for(const key of ['quote','amountReceived'])if(Object.hasOwn(draft.data,key)&&String(draft.data[key]??'')===String(from[key]??'')){if(Object.hasOwn(to,key))draft.data[key]=to[key];else delete draft.data[key];}}
function historyValue(value){return Array.isArray(value)?value.map(p=>({name:p.name,type:p.type,size:p.size,lastModified:p.lastModified})):structuredClone(value);}
function historyText(value){return Array.isArray(value)?value.map(p=>p.name+' · '+p.size+' bytes').join('\n'):String(value??'未填寫');}
function historyHtml(h){
 const changes=h.changes||(h.from&&h.to&&['payment','payment-undo'].includes(h.type)?['quote','amountReceived'].filter(k=>JSON.stringify(h.from[k])!==JSON.stringify(h.to[k])).map(field=>({field,from:h.from[field],to:h.to[field]})):[]);
 return '<li><time>'+stamp(h.at)+'</time><div class="event-copy"><strong>'+esc(h.text)+(h.undoneAt?' <span class="undone">已撤回</span>':'')+'</strong>'+(changes.length?'<details class="event-changes"><summary>'+changes.map(c=>esc(fieldLabels[c.field]||c.field)).join('、')+'</summary>'+changes.map(c=>'<section class="field-change"><h3>'+esc(fieldLabels[c.field]||c.field)+'</h3><dl><div><dt>原值</dt><dd>'+esc(historyText(c.from))+'</dd></div><div><dt>新值</dt><dd>'+esc(historyText(c.to))+'</dd></div></dl></section>').join('')+'</details>':'')+'</div></li>';
}
async function receiveBalance(){
 const id=view.selected,r=workspace.records.find(x=>x.id===id),amount=remaining(r);if(!(amount>0))return;
 const button=$('[data-action="receive-balance"]');if(button)button.disabled=true;
 try{await commit(next=>{const record=next.records.find(x=>x.id===id),from=paymentFields(record),now=new Date().toISOString(),receipt=remaining(record);if(!(receipt>0))return next;record.amountReceived=String(Number(record.amountReceived)+receipt);record.updatedAt=now;addPaymentHistory(record,from,now,receipt);syncMoneyDraft(next,id,from,paymentFields(record));return next;});render();$('[data-action="undo-payment"]')?.focus({preventScroll:true});toast('已收 '+money(amount));}catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);if(button)button.disabled=false;}
}
async function undoPayment(){
 try{await commit(next=>{const r=next.records.find(x=>x.id===view.selected),index=paymentEventIndex(r);if(index<0)return next;const h=r.history[index],from=paymentFields(r),now=new Date().toISOString();for(const key of ['quote','amountReceived'])if(JSON.stringify(h.from[key])!==JSON.stringify(h.to[key])){if(Object.hasOwn(h.from,key))r[key]=structuredClone(h.from[key]);else delete r[key];}(r.redoPayments??=[]).push({eventIndex:index,from:paymentFields(r),to:from,at:now});h.undoneAt=now;r.updatedAt=now;r.history.push({at:now,type:'payment-undo',text:'撤回收款'+(h.received===undefined?'修改':' '+money(h.received)),from,to:paymentFields(r)});syncMoneyDraft(next,r.id,from,paymentFields(r));return next;});render();($('[data-action="receive-balance"]')||$('[data-action="receive"]')||$('.money-options summary'))?.focus({preventScroll:true});toast('已撤回收款');}catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);}
}
function redoPaymentEntry(r){const h=r.redoPayments?.at(-1);return h&&['quote','amountReceived'].filter(k=>JSON.stringify(h.from[k])!==JSON.stringify(h.to[k])).every(k=>JSON.stringify(r[k])===JSON.stringify(h.from[k]))?h:null;}
async function redoPayment(){
 try{await commit(next=>{const r=next.records.find(x=>x.id===view.selected),h=redoPaymentEntry(r);if(!h)return next;
 const from=paymentFields(r),now=new Date().toISOString();for(const key of ['quote','amountReceived'])if(JSON.stringify(h.from[key])!==JSON.stringify(h.to[key])){if(Object.hasOwn(h.to,key))r[key]=structuredClone(h.to[key]);else delete r[key];}
 r.redoPayments.pop();if(!r.redoPayments.length)delete r.redoPayments;
 const source=r.history[h.eventIndex];r.history.push({at:now,type:'payment',text:'重做收款 · '+paymentText(r),from,to:paymentFields(r),...(source.received===undefined?{}:{received:source.received}),redoOf:source.at});r.updatedAt=now;syncMoneyDraft(next,r.id,from,paymentFields(r));return next;});
 render();$('[data-action="undo-payment"]')?.focus({preventScroll:true});toast('已重做收款');
 }catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);}
}
function redoStageEntry(r){const h=r.redoStages?.at(-1);return h&&h.from===r.stage?h:null;}
async function redoStage(){
 try{await commit(next=>{const r=next.records.find(x=>x.id===view.selected),h=redoStageEntry(r);if(!h)return next;
 const now=new Date().toISOString(),event=r.history[h.eventIndex];r.stage=h.to;r[h.field]=h.value;delete event.undoneAt;
 r.redoStages.pop();if(!r.redoStages.length)delete r.redoStages;
 r.history.push({at:now,type:'stage-redo',text:'重做進度 · '+labels[r.stage],from:h.from,to:h.to,targetAt:event.at});r.updatedAt=now;next.view.filter=r.stage;return next;});
 view=structuredClone(workspace.view);render();$('[data-action="undo-stage"]')?.focus({preventScroll:true});toast('已重做進度');
 }catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);}
}

function moneyPanel(r){
 const balance=remaining(r),undo=paymentEventIndex(r)>=0,redo=!!redoPaymentEntry(r);
 return '<div class="fact money-fact"><div class="money-summary"><div><small>報價</small><strong>'+money(r.quote)+'</strong></div><div><small>已收</small><strong class="'+(hasPayment(r)?'':'unrecorded')+'">'+(hasPayment(r)?money(r.amountReceived):'未填寫')+'</strong></div><div><small>'+balanceLabel(r)+'</small><strong class="balance">'+(hasPayment(r)?money(Math.abs(balance)):'—')+'</strong></div></div><div class="money-actions">'+(hasPayment(r)&&balance>0?'<button class="primary" data-action="receive-balance">收尾款 '+Number(balance).toLocaleString('zh-TW')+'</button>':!hasPayment(r)?'<button class="primary" data-action="receive">收款</button>':'<span class="paid-label">'+(balance===0?'已付清':'溢收 '+money(-balance))+'</span>')+(undo?'<button class="quiet payment-undo" data-action="undo-payment">撤回收款</button>':'')+(redo?'<button class="quiet payment-undo" data-action="redo-payment">重做收款</button>':'')+'<details class="money-options"><summary aria-label="其他收款操作" title="其他收款操作">⋯</summary><div class="money-menu"><button data-action="receive">部分收款</button><button data-action="money">調整報價與已收</button></div></details></div></div>';
}

function renderDetail(){
 const r=workspace.records.find(x=>x.id===view.selected&&filtered().some(y=>y.id===x.id));
 document.body.classList.toggle('has-selection',!!r);
 if(!r){
  if(!workspace.records.length){const draft=pending('new'),data=draft?.data;$('#detail').innerHTML='<section class="intake-start" aria-labelledby="intake-start-title"><span class="ticket-no">#'+String(workspace.nextNumber).padStart(3,'0')+'</span><h1 id="intake-start-title">'+(draft?'未完成的接件單':'新的維修單')+'</h1>'+(draft?'<p>'+esc([data?.customer,data?.shoe].filter(Boolean).join(' · '))+'</p>':'')+'<button class="primary" data-action="'+(draft?'resume-new':'new')+'">'+(draft?'繼續接件':'＋ 接件')+'</button></section>';}
  else $('#detail').innerHTML='<div class="empty"><h2>維修單</h2></div>';
  return;
 }
 const action=stageAction(r),hasPending=!!pending(r.id),undoIndex=stageEventIndex(r);
 const undo=(undoIndex>=0?'<button class="quiet stage-undo" data-action="undo-stage" aria-label="撤回「'+labels[r.stage]+'」" title="撤回「'+labels[r.stage]+'」"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 10h9a6 6 0 0 1 0 12M4 10l5-5M4 10l5 5" transform="translate(0 -3)"/></svg></button>':'')+(redoStageEntry(r)?'<button class="quiet stage-redo" data-action="redo-stage" aria-label="重做進度：'+labels[redoStageEntry(r).to]+'">重做</button>':'');
 const ordered=workspace.records.slice().sort((a,b)=>(a.pickup||'9999').localeCompare(b.pickup||'9999')||a.number-b.number),current=ordered.findIndex(x=>x.id===r.id);
 const pager=ordered.length>1?'<nav class="ticket-pager" aria-label="切換維修單">'+[-1,1].map(step=>{const next=ordered[current+step];return '<button class="quiet" '+(next?'data-select="'+next.id+'" aria-label="'+(step<0?'上一張':'下一張')+'維修單：'+esc(next.customer)+'" title="'+esc(next.customer)+'"':'disabled aria-label="'+(step<0?'已是第一張':'已是最後一張')+'"')+'>'+(step<0?'←':'→')+'</button>';}).join('')+'</nav>':'';
 const progress=r.stage==='collected'?'':'<div class="stage-actions">'+(action?'<button class="primary" data-next="'+action[1]+'">'+action[0]+'</button>':'<button data-action="restore-cancel">恢復維修</button>')+undo+(r.stage==='cancelled'?'<span class="stage-note">'+esc(r.cancellation?.reason||'')+'</span>':['ready','notified'].includes(r.stage)?'<span class="stage-note">'+(r.stage==='ready'?'修妥 '+stamp(r.finishedAt):'通知 '+stamp(r.notifiedAt))+'</span>':'')+'</div>';
 const photos=r.photos.length?'<div class="ticket-photos">'+r.photos.map((p,i)=>'<button class="lead-photo" data-photo="'+i+'" aria-label="開啟原始照片 '+esc(p.name)+'"><img src="'+esc(p.data)+'" alt="'+esc(p.name)+'"></button>').join('')+'</div>':'';
 $('#detail').innerHTML='<article class="work-ticket" tabindex="-1" aria-labelledby="shoe-title"><div class="ticket-header"><div class="ticket-identity"><button class="quiet back-button" data-action="back" aria-label="返回維修工作清單">←<span class="back-word"> 清單</span></button><span class="ticket-no">#'+String(r.number).padStart(3,'0')+'</span><span class="row-stage '+r.stage+'">'+labels[r.stage]+'</span>'+(r.stage==='collected'?undo:'')+'</div><div class="ticket-tools">'+pager+'<button class="quiet '+(hasPending?'has-pending':'')+'" data-action="'+(hasPending?'resume':'edit')+'"'+(hasPending?' aria-label="續編未儲存的修改"':'')+'>'+(hasPending?'續編':'編輯')+'</button></div></div><div id="record-error" role="status"></div><div class="ticket-layout"><div class="ticket-overview"><div class="title-group"><div class="identity"><h1 id="shoe-title">'+esc(r.customer)+'</h1><p class="shoe-description">'+esc(r.shoe)+'</p><a class="phone" href="tel:'+esc(r.phone)+'">'+esc(r.phone)+'</a></div>'+photos+'</div><div class="fact pickup-fact"><div><small>約定取件</small><strong class="due '+pickupPriority(r)+'">'+esc(pickupLabel(r))+'</strong></div><button data-action="pickup">改時間</button></div></div><div class="ticket-work"><div class="working-copy"><section class="content-block"><h2>維修工作</h2><p class="longtext">'+esc(r.repair)+'</p></section>'+(r.notes?'<section class="content-block customer-commitments"><h2>客人交代</h2><p class="longtext">'+esc(r.notes)+'</p></section>':'')+(r.stage==='ready'?'<section class="notification-block" aria-label="取件通知"><div class="notification-head"><h2>取件通知</h2><button data-action="copy-message">複製通知</button></div><p class="msg-preview">'+esc(notificationText(r))+'</p><p id="copy-status" role="status"></p></section>':'')+'</div><details class="history-section"><summary>進度記錄 · '+r.history.length+'</summary><ul class="events">'+r.history.slice().reverse().map(historyHtml).join('')+'</ul></details></div><div class="ticket-accounting">'+moneyPanel(r)+'</div></div>'+progress+'</article>';
}
function placeNewEntry(){const host=matchMedia('(max-width:760px)').matches&&!document.body.classList.contains('has-selection')&&workspace.records.length?$('.queue-title'):$('.top-actions');if($('#new-button').parentElement!==host)host.append($('#new-button'));}
function render(){document.body.classList.toggle('workspace-empty',workspace.records.length===0);renderList();renderDetail();placeNewEntry();}
function select(id,focus=true){updateView({selected:id});render();if(focus)$('.work-ticket')?.focus({preventScroll:true});}
async function closeEditor(){if(busy)return;$('#editor').close();await serial;if($('#editor').open)return;const focused=document.activeElement;render();if(focused===opener||focused===document.body||!focused.isConnected)restoreEditorFocus();}
function field(label,name,type='text',full=false){return '<label class="'+(full?'full':'')+'">'+label+(type==='textarea'?'<textarea name="'+name+'" rows="'+(name==='repair'?7:5)+'"></textarea>':'<input name="'+name+'" type="'+type+'" '+(['customer','shoe','repair','quote','pickupDate','pickupTime'].includes(name)?'required ':'')+(['quote','amountReceived','paymentAmount'].includes(name)?'min="0" step="1" inputmode="numeric" '+(name==='amountReceived'?'placeholder="未填寫" ':''):'')+(name==='paymentAmount'?'required ':'')+(name==='phone'?'autocomplete="tel" ':'')+(name==='customer'?'class="customer-input" autocomplete="name" ':'')+'>')+'</label>';}
function moneyFields(){return '<div class="schedule-fields money-fields full">'+field('報價（NT$）','quote','number')+field('累計已收（NT$）','amountReceived','number')+'<output id="edit-balance" aria-live="polite"></output></div>';}
function receiveFields(){return '<div class="schedule-fields money-fields full">'+field('本次收款（NT$）','paymentAmount','number')+'<output id="edit-balance" aria-live="polite"></output></div>';}
function updateEditBalance(){
 if(editorMode==='receive'){const record=workspace.records.find(r=>r.id===editorId),amount=$('[name=paymentAmount]')?.value||'',paid=Number(record.amountReceived||0),total=paid+Number(amount||0);if($('#edit-balance'))$('#edit-balance').textContent='原已收 '+money(paid)+(amount?' → 收款後 '+money(total):'')+' · '+(total>Number(record.quote)?'溢收 ':'尚欠 ')+money(Math.abs(Number(record.quote)-total));return;}
 const r={quote:$('[name=quote]')?.value??editData.quote,amountReceived:$('[name=amountReceived]')?.value??editData.amountReceived};if($('#edit-balance'))$('#edit-balance').textContent=hasPayment(r)?balanceLabel(r)+' '+money(Math.abs(remaining(r))):'';
}
function scheduleFields(withQuote){return (withQuote?moneyFields():'')+'<div class="schedule-fields full">'+field('取件日期','pickupDate','date')+field('取件時間','pickupTime','time')+'</div>';}
function openEditor(id,mode='full'){
 opener=document.activeElement;editorId=id||'new';editorMode=mode;
 const record=workspace.records.find(r=>r.id===editorId),draft=pending(editorId);
 editData=fieldsOf(record||blank());
 if(mode==='full'){editData=draftFields(record,draft);if(draft)editorMode=draft.mode||'full';}
 else for(const key of [...scopedKeys(mode),...(mode==='pickup'?['pickupDate','pickupTime']:[])])if(draft?.data&&Object.hasOwn(draft.data,key))editData[key]=structuredClone(draft.data[key]);
 $('#editor-title').textContent=editorMode==='pickup'?'改時間':editorMode==='receive'?'部分收款':editorMode==='money'?'調整收款':record?'編輯':'接件';
 $('#editor-number').textContent=record?'#'+String(record.number).padStart(3,'0'):'新維修單';
 const saveLabel=editorMode==='receive'?'記錄收款':editorMode==='pickup'?'儲存時間':editorMode==='money'?'儲存收款':'儲存維修單';$('#save-button').textContent=saveLabel;$('#save-button').setAttribute('aria-label',saveLabel);
 $('#editor-fields').innerHTML=editorMode==='pickup'?scheduleFields(false):editorMode==='receive'?receiveFields():editorMode==='money'?moneyFields():field('客人姓名','customer')+field('電話','phone','tel')+field('鞋款與原始鞋況','shoe','text',true)+field('維修工作','repair','textarea',true)+scheduleFields(true)+field('客人交代','notes','textarea',true)+'<label class="file-field full">原始照片<input id="photos-input" type="file" accept="image/*" multiple></label><div class="photo-edit-list full" id="photo-edit-list"></div>';
 for(const input of $('#editor-fields').querySelectorAll('[name]'))input.value=input.name==='paymentAmount'?(Number(editData.amountReceived||0)>Number(record?.amountReceived||0)?String(Number(editData.amountReceived)-Number(record?.amountReceived||0)):''):input.name==='pickupDate'?(editData.pickupDate??editData.pickup.split('T')[0]??''):input.name==='pickupTime'?(editData.pickupTime??editData.pickup.split('T')[1]??''):editData[input.name]??'';
 $('#cancel-ticket').hidden=!record||editorMode!=='full';$('#cancel-ticket').textContent=record?.stage==='cancelled'?'恢復維修':'取消維修';
 renderEditPhotos();updateEditBalance();setStatus(draft?.failed?'草稿尚未寫入此裝置，請儲存重試。':draft?'接續草稿':'',!!draft?.failed);
 $('#editor-options').open=false;$('#editor').showModal();$('#editor-fields').scrollTop=0;$('#editor-fields input, #editor-fields textarea')?.focus();
}
function renderEditPhotos(){if(!$('#photo-edit-list'))return;$('#photo-edit-list').innerHTML=editData.photos.map((p,i)=>'<div class="photo-edit"><img src="'+esc(p.data)+'" alt="'+esc(p.name)+'"><p class="photo-name">'+esc(p.name)+'</p><button type="button" data-remove-photo="'+i+'">移除照片</button></div>').join('');}
function capture(){for(const input of $('#editor-fields').querySelectorAll('[name]'))if(fieldKeys.includes(input.name))editData[input.name]=input.value;const date=$('[name=pickupDate]'),time=$('[name=pickupTime]');if(date&&time){editData.pickup=date.value&&time.value?date.value+'T'+time.value:'';if(!editData.pickup&&(date.value||time.value)){editData.pickupDate=date.value;editData.pickupTime=time.value}else{delete editData.pickupDate;delete editData.pickupTime;}}if(editorMode==='receive'){const amount=$('[name=paymentAmount]').value,record=workspace.records.find(r=>r.id===editorId);editData.amountReceived=amount===''?(record.amountReceived??''):String(Number(record.amountReceived||0)+Number(amount));}return structuredClone(editData);}
function persistDraft(){
 const snapshot=capture(),id=editorId,mode=editorMode,generation=++draftGeneration;
 const original=workspace.records.find(r=>r.id===id),draft=mergeDraft(original,pending(id),snapshot,mode);if(draft)memoryDrafts[id]=draft;else delete memoryDrafts[id];
 if(!$('#edit-status').textContent)setStatus('自動保留草稿');
 return commit(next=>{const record=next.records.find(r=>r.id===id),nextDraft=mergeDraft(record,next.drafts[id],snapshot,mode);if(nextDraft)next.drafts[id]=nextDraft;else delete next.drafts[id];return next;}).then(()=>{if(memoryDrafts[id]===draft)delete memoryDrafts[id];if(id===editorId&&generation===draftGeneration&&$('#editor').open&&$('#edit-status').classList.contains('error'))setStatus(pending(id)?'草稿已保留':'');if(!$('#editor').open)renderList();}).catch(e=>{if(memoryDrafts[id])memoryDrafts[id].failed=true;if(id===editorId)setStatus(errorText(e),true);});
}
async function saveEditor(e){
 e.preventDefault();if(e.isComposing||busy)return;
 if(editorMode==='receive'){const value=$('[name=paymentAmount]').value;if(value===''||!Number.isFinite(Number(value))||Number(value)<=0){setStatus('輸入這次實際收到的金額。',true);$('[name=paymentAmount]').focus();return;}}
 const snapshot=capture(),id=editorId,now=new Date().toISOString();
 if(!snapshot.customer.trim()||!snapshot.shoe.trim()||!snapshot.repair.trim()||!snapshot.pickup||snapshot.quote===''||Number(snapshot.quote)<0||(hasPayment(snapshot)&&(!Number.isFinite(Number(snapshot.amountReceived))||Number(snapshot.amountReceived)<0))){setStatus('請填寫姓名、鞋況、維修工作、報價與取件時間。',true);return;}
 busy=true;$('#save-button').disabled=true;$('#editor-close').disabled=true;$('#discard-button').disabled=true;setStatus('儲存中…');
 try{let savedId;await commit(next=>{let record=next.records.find(r=>r.id===id);const keys=scopedKeys(editorMode);if(record){const previous=fieldsOf(record),moneyBefore=paymentFields(record),changed=keys.filter(key=>JSON.stringify(previous[key])!==JSON.stringify(snapshot[key]));if(changed.length){for(const key of changed)record[key]=structuredClone(snapshot[key]);record.updatedAt=now;if(changed.some(key=>['quote','amountReceived'].includes(key)))addPaymentHistory(record,moneyBefore,now,editorMode==='receive'?Number(record.amountReceived)-Number(previous.amountReceived||0):undefined);if(changed.some(key=>!['quote','amountReceived'].includes(key)))record.history.push({at:now,type:'edit',text:previous.pickup!==record.pickup?'取件改為 '+dt(record.pickup):'更正維修內容',changes:changed.filter(key=>!['quote','amountReceived'].includes(key)).map(field=>({field,from:historyValue(previous[field]),to:historyValue(record[field])}))});}savedId=record.id;}else{record={...snapshot,id:'job-'+next.nextNumber,number:next.nextNumber++,stage:'repair',createdAt:now,updatedAt:now,history:[{at:now,type:'create',text:'接件'}]};next.records.push(record);savedId=record.id;}if(editorMode==='full')delete next.drafts[id];else{const draft=mergeDraft(record,next.drafts[id],snapshot,editorMode);if(draft)next.drafts[id]=draft;else delete next.drafts[id];}next.view.selected=savedId;const f=next.view.filter;if(f!=='all'&&f!==record.stage)next.view.filter=record.stage;if(id==='new')next.view.query='';return next;});
 delete memoryDrafts[id];view=structuredClone(workspace.view);$('#search').value=view.query;$('#editor').close();render();restoreEditorFocus();toast(editorMode==='receive'?'已記錄本次收款':'已儲存維修單');
 }catch(err){memoryDrafts[id]={data:snapshot,mode:editorMode,at:now,failed:true};setStatus(errorText(err),true);}
 finally{busy=false;$('#save-button').disabled=false;$('#editor-close').disabled=false;$('#discard-button').disabled=false;}
}
async function discard(){if(busy)return;try{await commit(next=>{delete next.drafts[editorId];return next;});delete memoryDrafts[editorId];$('#editor').close();render();restoreEditorFocus();}catch(e){setStatus(errorText(e),true);}}
async function changeStage(nextStage){
 const id=view.selected,now=new Date().toISOString(),button=$('[data-next]');if(button)button.disabled=true;
 try{await commit(next=>{const r=next.records.find(x=>x.id===id);const prev=r.stage;delete r.redoStages;const field={ready:'finishedAt',notified:'notifiedAt',collected:'collectedAt'}[nextStage];r.history.push({type:'stage',at:now,text:{ready:'維修完成',notified:'已通知客人',collected:'客人已取件'}[nextStage],from:prev,to:nextStage,field,previousValue:r[field]??null});r.stage=nextStage;r[field]=now;r.updatedAt=now;next.view.filter=nextStage;next.view.selected=id;return next;});view=structuredClone(workspace.view);render();$('.work-ticket')?.focus({preventScroll:true});toast({ready:'已修好 · 可以通知客人',notified:'已記錄通知 · 等候取件',collected:'已記錄取件'}[nextStage]);}catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);if(button)button.disabled=false;}
}
async function undoStage(){
 try{await commit(next=>{const r=next.records.find(x=>x.id===view.selected),i=stageEventIndex(r);if(i<0)return next;
 const h=r.history[i],now=new Date().toISOString();(r.redoStages??=[]).push({eventIndex:i,from:h.from,to:h.to,field:h.field,value:r[h.field],at:now});r.stage=h.from;if(h.previousValue===null)delete r[h.field];else r[h.field]=h.previousValue;h.undoneAt=now;
 r.history.push({at:now,type:'stage-undo',text:'撤回進度 · '+labels[h.to],from:h.to,to:h.from,targetAt:h.at});r.updatedAt=now;next.view.filter=r.stage;return next;});
 view=structuredClone(workspace.view);render();$('[data-action="redo-stage"]')?.focus({preventScroll:true});toast('已撤回進度');
 }catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);}
}

function openPhoto(index){const r=workspace.records.find(x=>x.id===view.selected),p=r.photos[index];$('#photo-title').textContent='原始照片';$('#photo-filename').textContent=p.name;$('#photo-full').src=p.data;$('#photo-full').alt=r.shoe;$('#photo-info').textContent=p.type+' · '+p.size.toLocaleString()+' bytes';$('#photo-download').href=p.data;$('#photo-download').download=p.name;$('#photo-dialog').showModal();}
async function openCancellation(){await serial;const r=workspace.records.find(x=>x.id===editorId);if(!r)return;if(r.stage==='cancelled'){await restoreCancellation(r.id);$('#editor').close();return;}$('#cancel-reason').value='';$('#cancel-error').textContent='';$('#cancel-dialog').showModal();$('#cancel-reason').focus();}
async function cancelTicket(e){e.preventDefault();const reason=$('#cancel-reason').value.trim();if(!reason)return;const id=editorId,now=new Date().toISOString();$('#cancel-confirm').disabled=true;try{await commit(next=>{const r=next.records.find(x=>x.id===id);if(r.stage==='cancelled')return next;r.cancellation={from:r.stage,reason,at:now};r.history.push({at:now,type:'cancel',from:r.stage,to:'cancelled',reason,text:'取消維修 · '+reason});r.stage='cancelled';r.updatedAt=now;next.view={...next.view,selected:id,filter:'cancelled',query:''};return next;});view=structuredClone(workspace.view);$('#search').value='';$('#cancel-dialog').close();$('#editor').close();render();$('.work-ticket')?.focus({preventScroll:true});toast('已取消維修');}catch(e){$('#cancel-error').textContent=errorText(e);}finally{$('#cancel-confirm').disabled=false;}}
async function restoreCancellation(id=view.selected){try{await commit(next=>{const r=next.records.find(x=>x.id===id);if(r.stage!=='cancelled')return next;const stage=r.cancellation?.from||'repair',now=new Date().toISOString();r.history.push({at:now,type:'restore',from:'cancelled',to:stage,reason:r.cancellation?.reason||'',text:'恢復維修 · '+labels[stage]});r.stage=stage;delete r.cancellation;r.updatedAt=now;next.view.filter=stage;next.view.selected=id;return next;});view=structuredClone(workspace.view);render();$('.work-ticket')?.focus({preventScroll:true});toast('已恢復維修');}catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);}}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
async function exportAll(){
 $('#data-status').textContent='正在整理全部資料…';try{await serial;if($('#editor').open)await persistDraft();const transfer=structuredClone(workspace);transfer.view=structuredClone(view);transfer.drafts={...transfer.drafts,...structuredClone(memoryDrafts)};download('履修所-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(transfer,null,2),'application/json');$('#data-status').textContent='已開始下載 '+workspace.records.length+' 張維修單、'+Object.keys({...workspace.drafts,...memoryDrafts}).length+' 份草稿，含原始照片。';}catch(e){$('#data-status').textContent=errorText(e);}
}
function clearImport(){importData=null;$('#import-confirm').innerHTML='';$('#import-file').value='';}
function importWorkspace(data){
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x),strings=(x,keys)=>object(x)&&keys.every(k=>typeof x[k]==='string');
 if(!object(data)||data.format!=='shoebench-1'||!Array.isArray(data.records)||!object(data.drafts)||!Number.isInteger(data.nextNumber)||data.nextNumber<1||
 !data.records.every(r=>strings(r,['id','customer','phone','shoe','repair','pickup','notes'])&&Number.isInteger(r.number)&&Object.hasOwn(labels,r.stage)&&Array.isArray(r.photos)&&Array.isArray(r.history)&&r.history.every(h=>strings(h,['at','text']))&&Number.isFinite(Number(r.quote))&&Number(r.quote)>=0&&(!hasPayment(r)||(Number.isFinite(Number(r.amountReceived))&&Number(r.amountReceived)>=0)))||
 !Object.values(data.drafts).every(d=>object(d)&&object(d.data))||(data.view!==undefined&&!object(data.view)))throw Error('format');
 const view={...initial().view,...(data.view===undefined?{filter:'all',selected:data.records[0]?.id||null}:data.view)};
 if(typeof view.query!=='string'||!Object.hasOwn({...labels,all:''},view.filter)||(view.selected!==null&&typeof view.selected!=='string'))throw Error('view');
 return {...data,view};
}
async function inspectImport(file){importData=null;$('#import-confirm').innerHTML='';if(!file)return;try{const data=importWorkspace(JSON.parse(await file.text()));if($('#import-file').files[0]!==file)return;importData=data;$('#data-status').textContent='檔案內有 '+data.records.length+' 張維修單與 '+Object.keys(data.drafts).length+' 份草稿。';$('#import-confirm').innerHTML='<p>'+(workspace.records.length?'匯入後會以這份資料取代此裝置現有店務資料。':'匯入完整照片與未完成工作。')+'</p><button class="primary" id="confirm-import">匯入這份資料</button><button id="cancel-import">取消</button>';}catch(e){if($('#import-file').files[0]===file)$('#data-status').textContent='請選擇從履修所下載的完整店務資料檔。';}}
async function importAll(){const incoming=importData;if(!incoming)return;try{await commit(()=>structuredClone(incoming));memoryDrafts={};view=structuredClone(workspace.view);$('#search').value=view.query;$('#data-status').textContent='已匯入全部資料。';$('#import-confirm').innerHTML='';$('#import-file').value='';importData=null;$('#data-dialog').close();render();($('.work-ticket')||$('#detail [data-action=new]')||$('#new-button')).focus({preventScroll:true});toast('已匯入全部店務資料');}catch(e){$('#data-status').textContent=errorText(e);}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.filter){const key=b.dataset.filter;updateView({filter:key,selected:null});render();document.querySelector('[data-filter="'+key+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.record){select(b.dataset.record);return;}
 if(b.dataset.select){const record=workspace.records.find(r=>r.id===b.dataset.select);if(record){updateView({selected:record.id,filter:record.stage,query:''});$('#search').value='';render();$('.work-ticket')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}return;}
 if(b.dataset.next){changeStage(b.dataset.next);return;}
 if(b.dataset.photo!==undefined){openPhoto(Number(b.dataset.photo));return;}
 if(b.dataset.removePhoto!==undefined){editData.photos.splice(Number(b.dataset.removePhoto),1);renderEditPhotos();persistDraft();return;}
 const a=b.dataset.action;if(a==='new'||a==='resume-new')openEditor(null);if(a==='edit'||a==='resume')openEditor(view.selected);if(a==='pickup')openEditor(view.selected,'pickup');if(a==='money')openEditor(view.selected,'money');if(a==='receive')openEditor(view.selected,'receive');if(a==='receive-balance')receiveBalance();if(a==='undo-payment')undoPayment();if(a==='redo-payment')redoPayment();if(a==='restore-cancel')restoreCancellation();if(a==='back'){updateView({selected:null});render();$('#search').focus({preventScroll:true});}if(a==='undo-stage')undoStage();if(a==='redo-stage')redoStage();if(a==='copy-message'){const r=workspace.records.find(x=>x.id===view.selected);navigator.clipboard.writeText(notificationText(r)).then(()=>{$('#copy-status').textContent='已複製，傳送後再記錄已通知。';}).catch(()=>{$('#copy-status').textContent='請選取上方通知文字複製。';});}
 if(b.id==='confirm-import')importAll();if(b.id==='cancel-import')clearImport();
});
$('#search').addEventListener('input',()=>{const query=$('#search').value;let returnSelection=view.searchReturnSelection;if(!view.query&&query)returnSelection=view.selected;const selected=query?view.selected:(returnSelection??view.selected);updateView({query,selected,searchReturnSelection:query?returnSelection:null});render();});
$('#new-button').onclick=()=>openEditor(null);
$('#editor-close').onclick=closeEditor;
$('#editor').addEventListener('cancel',e=>{e.preventDefault();closeEditor();});
$('#edit-form').addEventListener('submit',saveEditor);
$('#edit-form').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.isComposing)e.preventDefault();});
$('#editor-fields').addEventListener('input',e=>{if(e.target.name){if(['quote','amountReceived','paymentAmount'].includes(e.target.name))updateEditBalance();persistDraft();}});
$('#editor-fields').addEventListener('change',async e=>{if(e.target.id!=='photos-input')return;setStatus('讀取原始照片…');try{for(const file of e.target.files){const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file);});editData.photos.push({name:file.name,type:file.type,size:file.size,lastModified:file.lastModified,data});}renderEditPhotos();await persistDraft();}catch(err){setStatus('照片讀取失敗，請再選一次。',true);}e.target.value='';});
$('#discard-button').onclick=discard;
$('#cancel-ticket').onclick=openCancellation;
$('#cancel-close').onclick=()=>$('#cancel-dialog').close();
$('#cancel-form').onsubmit=cancelTicket;
$('#data-button').onclick=()=>{clearImport();$('#data-status').textContent='';$('#data-dialog').showModal();};
$('#data-dialog').addEventListener('close',clearImport);
$('#data-close').onclick=()=>$('#data-dialog').close();
$('#export-button').onclick=exportAll;
$('#import-file').onchange=e=>inspectImport(e.target.files[0]);
$('#photo-close').onclick=()=>$('#photo-dialog').close();
matchMedia('(max-width:760px)').addEventListener('change',()=>{if(workspace)placeNewEntry();});
window.addEventListener('online',updateConnectivity);window.addEventListener('offline',updateConnectivity);
(async()=>{try{db=await openDatabase();workspace=await load();workspace.view={...initial().view,...workspace.view};view=structuredClone(workspace.view);$('#search').value=view.query;render();updateConnectivity();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js?release=r20261212-import').catch(()=>{});}catch(e){$('#detail').innerHTML='<div class="inline-error">店務資料尚未開啟。請重新整理後再試。</div>';}})();
})();

