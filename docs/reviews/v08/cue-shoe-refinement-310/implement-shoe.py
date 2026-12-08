from pathlib import Path
root=Path('docs/reviews/v08/cue-shoe-refinement-310/shoe/source')
for p in root.iterdir():
 if p.is_file():p.chmod(0o644)
p=root/'app.js';s=p.read_text()
s=s.replace("const scopedKeys=mode=>mode==='money'?['quote','amountReceived']:mode==='pickup'?['pickup']:fieldKeys;","const scopedKeys=mode=>mode==='receive'?['amountReceived']:mode==='money'?['quote','amountReceived']:mode==='pickup'?['pickup']:fieldKeys;")
s=s.replace("const labels={repair:", "if(new URLSearchParams(location.search).get('layout')==='receipt')document.body.classList.add('receipt-route');\nconst labels={repair:")
insert=r'''
const fieldLabels={customer:'客人姓名',phone:'電話',shoe:'鞋款與原始鞋況',repair:'維修工作',quote:'報價',amountReceived:'累計已收',pickup:'取件時間',notes:'客人交代',photos:'原始照片'};
const paymentFields=r=>Object.fromEntries(['quote','amountReceived'].filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]]));
function paymentEventIndex(r){return r.history.findLastIndex(h=>h.type==='payment'&&!h.undoneAt&&h.from&&h.to&&['quote','amountReceived'].filter(k=>JSON.stringify(h.from[k])!==JSON.stringify(h.to[k])).every(k=>JSON.stringify(r[k])===JSON.stringify(h.to[k])));}
function addPaymentHistory(r,from,at,received){r.history.push({at,type:'payment',text:received===undefined?paymentText(r):'收款 '+money(received)+' · 累計 '+money(r.amountReceived),from,to:paymentFields(r),...(received===undefined?{}:{received:String(received)})});}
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
 try{await commit(next=>{const r=next.records.find(x=>x.id===view.selected),index=paymentEventIndex(r);if(index<0)return next;const h=r.history[index],from=paymentFields(r),now=new Date().toISOString();for(const key of ['quote','amountReceived'])if(JSON.stringify(h.from[key])!==JSON.stringify(h.to[key])){if(Object.hasOwn(h.from,key))r[key]=structuredClone(h.from[key]);else delete r[key];}h.undoneAt=now;r.updatedAt=now;r.history.push({at:now,type:'payment-undo',text:'撤回收款'+(h.received===undefined?'修改':' '+money(h.received)),from,to:paymentFields(r)});syncMoneyDraft(next,r.id,from,paymentFields(r));return next;});render();($('[data-action="receive-balance"]')||$('[data-action="receive"]')||$('.money-options summary'))?.focus({preventScroll:true});toast('已撤回收款');}catch(e){$('#record-error').className='inline-error';$('#record-error').textContent=errorText(e);}
}
function moneyPanel(r){
 const balance=remaining(r),undo=paymentEventIndex(r)>=0;
 return '<div class="fact money-fact"><div class="money-summary"><div><small>報價</small><strong>'+money(r.quote)+'</strong></div><div><small>已收</small><strong class="'+(hasPayment(r)?'':'unrecorded')+'">'+(hasPayment(r)?money(r.amountReceived):'未填寫')+'</strong></div><div><small>'+balanceLabel(r)+'</small><strong class="balance">'+(hasPayment(r)?money(Math.abs(balance)):'—')+'</strong></div></div><div class="money-actions">'+(hasPayment(r)&&balance>0?'<button class="primary" data-action="receive-balance">收尾款 '+Number(balance).toLocaleString('zh-TW')+'</button>':!hasPayment(r)?'<button class="primary" data-action="receive">收款</button>':'<span class="paid-label">'+(balance===0?'已付清':'溢收 '+money(-balance))+'</span>')+(undo?'<button class="quiet payment-undo" data-action="undo-payment">撤回收款</button>':'')+'<details class="money-options"><summary aria-label="其他收款操作" title="其他收款操作">⋯</summary><div class="money-menu"><button data-action="receive">部分收款</button><button data-action="money">調整報價與已收</button></div></details></div></div>';
}
'''
s=s.replace('function renderDetail(){',insert+'\nfunction renderDetail(){',1)
a=s.index('function renderDetail(){');b=s.index('function render(){',a)
render=r'''function renderDetail(){
 const r=workspace.records.find(x=>x.id===view.selected&&filtered().some(y=>y.id===x.id));
 document.body.classList.toggle('has-selection',!!r);
 if(!r){
  if(!workspace.records.length){const draft=pending('new'),data=draft?.data;$('#detail').innerHTML='<section class="intake-start" aria-labelledby="intake-start-title"><span class="ticket-no">#'+String(workspace.nextNumber).padStart(3,'0')+'</span><h1 id="intake-start-title">'+(draft?'未完成的接件單':'新的維修單')+'</h1>'+(draft?'<p>'+esc([data?.customer,data?.shoe].filter(Boolean).join(' · '))+'</p>':'')+'<button class="primary" data-action="'+(draft?'resume-new':'new')+'">'+(draft?'繼續接件':'＋ 接件')+'</button></section>';}
  else $('#detail').innerHTML='<div class="empty"><h2>維修單</h2></div>';
  return;
 }
 const action=stageAction(r),hasPending=!!pending(r.id),undoIndex=stageEventIndex(r);
 const undo=undoIndex>=0?'<button class="quiet stage-undo" data-action="undo-stage" aria-label="撤回「'+labels[r.stage]+'」" title="撤回「'+labels[r.stage]+'」"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 10h9a6 6 0 0 1 0 12M4 10l5-5M4 10l5 5" transform="translate(0 -3)"/></svg></button>':'';
 const ordered=workspace.records.slice().sort((a,b)=>(a.pickup||'9999').localeCompare(b.pickup||'9999')||a.number-b.number),current=ordered.findIndex(x=>x.id===r.id);
 const pager=ordered.length>1?'<nav class="ticket-pager" aria-label="切換維修單">'+[-1,1].map(step=>{const next=ordered[current+step];return '<button class="quiet" '+(next?'data-select="'+next.id+'" aria-label="'+(step<0?'上一張':'下一張')+'維修單：'+esc(next.customer)+'" title="'+esc(next.customer)+'"':'disabled aria-label="'+(step<0?'已是第一張':'已是最後一張')+'"')+'>'+(step<0?'←':'→')+'</button>';}).join('')+'</nav>':'';
 const progress=r.stage==='collected'?'':'<div class="stage-actions">'+(action?'<button class="primary" data-next="'+action[1]+'">'+action[0]+'</button>':'<button data-action="restore-cancel">恢復維修</button>')+undo+(r.stage==='cancelled'?'<span class="stage-note">'+esc(r.cancellation?.reason||'')+'</span>':['ready','notified'].includes(r.stage)?'<span class="stage-note">'+(r.stage==='ready'?'修妥 '+stamp(r.finishedAt):'通知 '+stamp(r.notifiedAt))+'</span>':'')+'</div>';
 const photos=r.photos.length?'<div class="ticket-photos">'+r.photos.map((p,i)=>'<button class="lead-photo" data-photo="'+i+'" aria-label="開啟原始照片 '+esc(p.name)+'"><img src="'+esc(p.data)+'" alt="'+esc(p.name)+'"></button>').join('')+'</div>':'';
 $('#detail').innerHTML='<article class="work-ticket" tabindex="-1" aria-labelledby="shoe-title"><div class="ticket-header"><div class="ticket-identity"><button class="quiet back-button" data-action="back" aria-label="返回維修工作清單">←<span class="back-word"> 清單</span></button><span class="ticket-no">#'+String(r.number).padStart(3,'0')+'</span><span class="row-stage '+r.stage+'">'+labels[r.stage]+'</span>'+(r.stage==='collected'?undo:'')+'</div><div class="ticket-tools">'+pager+'<button class="quiet '+(hasPending?'has-pending':'')+'" data-action="'+(hasPending?'resume':'edit')+'"'+(hasPending?' aria-label="繼續編輯未儲存的修改"':'')+'>'+(hasPending?'<span aria-hidden="true">●</span> 編輯':'編輯')+'</button></div></div><div id="record-error" role="status"></div><div class="ticket-layout"><div class="ticket-overview"><div class="title-group"><div class="identity"><h1 id="shoe-title">'+esc(r.customer)+'</h1><p class="shoe-description">'+esc(r.shoe)+'</p><a class="phone" href="tel:'+esc(r.phone)+'">'+esc(r.phone)+'</a></div>'+photos+'</div><div class="facts"><div class="fact pickup-fact"><div><small>約定取件</small><strong class="due '+pickupPriority(r)+'">'+esc(pickupLabel(r))+'</strong></div><button data-action="pickup">改時間</button></div>'+moneyPanel(r)+'</div></div><div class="ticket-work"><div class="working-copy"><section class="content-block"><h2>維修工作</h2><p class="longtext">'+esc(r.repair)+'</p></section>'+(r.notes?'<section class="content-block customer-commitments"><h2>客人交代</h2><p class="longtext">'+esc(r.notes)+'</p></section>':'')+(r.stage==='ready'?'<section class="notification-block" aria-label="取件通知"><div class="notification-head"><h2>取件通知</h2><button data-action="copy-message">複製通知</button></div><p class="msg-preview">'+esc(notificationText(r))+'</p><p id="copy-status" role="status"></p></section>':'')+'</div><details class="history-section"><summary>進度記錄 · '+r.history.length+'</summary><ul class="events">'+r.history.slice().reverse().map(historyHtml).join('')+'</ul></details></div></div>'+progress+'</article>';
}
'''
s=s[:a]+render+s[b:]
s=s.replace("repair:['標記修好了','ready']","repair:['修好了','ready']").replace("notified:['記錄已取件','collected']","notified:['完成取件','collected']")
s=s.replace("['quote','amountReceived'].includes(name)","['quote','amountReceived','paymentAmount'].includes(name)")
s=s.replace("+(name==='phone'?", "+(name==='paymentAmount'?'required ':'')+(name==='phone'?")
s=s.replace("field('已收金額（NT$）','amountReceived','number')","field('累計已收（NT$）','amountReceived','number')")
a=s.index('function updateEditBalance(){');b=s.index('function scheduleFields',a)
s=s[:a]+r'''function receiveFields(){return '<div class="schedule-fields money-fields full">'+field('本次收款（NT$）','paymentAmount','number')+'<output id="edit-balance" aria-live="polite"></output></div>';}
function updateEditBalance(){
 if(editorMode==='receive'){const record=workspace.records.find(r=>r.id===editorId),amount=$('[name=paymentAmount]')?.value||'',paid=Number(record.amountReceived||0),total=paid+Number(amount||0);if($('#edit-balance'))$('#edit-balance').textContent='原已收 '+money(paid)+(amount?' → 收款後 '+money(total):'')+' · '+(total>Number(record.quote)?'溢收 ':'尚欠 ')+money(Math.abs(Number(record.quote)-total));return;}
 const r={quote:$('[name=quote]')?.value??editData.quote,amountReceived:$('[name=amountReceived]')?.value??editData.amountReceived};if($('#edit-balance'))$('#edit-balance').textContent=hasPayment(r)?balanceLabel(r)+' '+money(Math.abs(remaining(r))):'';
}
''' +s[b:]
s=s.replace("editorMode==='money'?'收款':record?", "editorMode==='receive'?'部分收款':editorMode==='money'?'調整收款':record?")
s=s.replace("$('#save-button').textContent='儲存';", "$('#save-button').textContent=editorMode==='receive'?'記錄收款':'儲存';")
s=s.replace("editorMode==='money'?'儲存收款':'儲存維修單'", "editorMode==='receive'?'記錄本次收款':editorMode==='money'?'儲存收款':'儲存維修單'")
s=s.replace("editorMode==='money'?moneyFields():field(", "editorMode==='receive'?receiveFields():editorMode==='money'?moneyFields():field(")
s=s.replace("input.value=input.name==='pickupDate'?", "input.value=input.name==='paymentAmount'?(Number(editData.amountReceived||0)>Number(record?.amountReceived||0)?String(Number(editData.amountReceived)-Number(record?.amountReceived||0)):''):input.name==='pickupDate'?")
s=s.replace("return structuredClone(editData);}", "if(editorMode==='receive'){const amount=$('[name=paymentAmount]').value,record=workspace.records.find(r=>r.id===editorId);editData.amountReceived=amount===''?(record.amountReceived??''):String(Number(record.amountReceived||0)+Number(amount));}return structuredClone(editData);}",1)
s=s.replace("const snapshot=capture(),id=editorId,now=new Date().toISOString();", "if(editorMode==='receive'){const value=$('[name=paymentAmount]').value;if(value===''||!Number.isFinite(Number(value))||Number(value)<=0){setStatus('輸入這次實際收到的金額。',true);$('[name=paymentAmount]').focus();return;}}\n const snapshot=capture(),id=editorId,now=new Date().toISOString();",1)
s=s.replace("const previous=fieldsOf(record),changed=", "const previous=fieldsOf(record),moneyBefore=paymentFields(record),changed=",1)
s=s.replace("for(const key of keys)record[key]=structuredClone(snapshot[key]);", "for(const key of changed)record[key]=structuredClone(snapshot[key]);",1)
old="record.history.push({at:now,type:'payment',text:paymentText(record),from:{quote:previous.quote,amountReceived:previous.amountReceived},to:{quote:record.quote,amountReceived:record.amountReceived}})"
s=s.replace(old,"addPaymentHistory(record,moneyBefore,now,editorMode==='receive'?Number(record.amountReceived)-Number(previous.amountReceived||0):undefined)",1)
old="record.history.push({at:now,type:'edit',text:previous.pickup!==record.pickup?'取件改為 '+dt(record.pickup):'更新維修內容'})"
s=s.replace(old,"record.history.push({at:now,type:'edit',text:previous.pickup!==record.pickup?'取件改為 '+dt(record.pickup):'更正維修內容',changes:changed.filter(key=>!['quote','amountReceived'].includes(key)).map(field=>({field,from:historyValue(previous[field]),to:historyValue(record[field])}))})",1)
s=s.replace("toast('已儲存維修單');","toast(editorMode==='receive'?'已記錄本次收款':'已儲存維修單');",1)
s=s.replace("importData=null;render();}catch(e){$('#data-status')", "importData=null;$('#data-dialog').close();render();($('.work-ticket')||$('#detail [data-action=new]')||$('#new-button')).focus({preventScroll:true});toast('已匯入全部店務資料');}catch(e){$('#data-status')",1)
s=s.replace("if(a==='money')openEditor(view.selected,'money');", "if(a==='money')openEditor(view.selected,'money');if(a==='receive')openEditor(view.selected,'receive');if(a==='receive-balance')receiveBalance();if(a==='undo-payment')undoPayment();",1)
p.write_text(s)
p=root/'sw.js';s=p.read_text().replace("const CACHE='shoebench-307-v1';","const CACHE='shoebench-310-v1-'+self.registration.scope;");p.write_text(s)
print('Shoe behavior and workbench structure updated')
