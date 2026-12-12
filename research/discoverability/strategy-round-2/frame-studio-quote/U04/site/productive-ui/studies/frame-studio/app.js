const zh = localStorage.getItem('frame-language')==='zh-Hant';
const L = (traditional,english)=>zh?traditional:english;
if(zh){
  document.documentElement.lang='zh-Hant';
  for(const node of document.querySelectorAll('[data-zh]'))node.textContent=node.dataset.zh;
  for(const attr of ['aria-label','title','placeholder','alt']){
    for(const node of document.querySelectorAll('[data-zh-'+attr+']'))node.setAttribute(attr,node.getAttribute('data-zh-'+attr));
  }
}
const $=s=>document.querySelector(s);
const STATUSES={waiting:L('等待確認','Pending'),making:L('製作中','Making'),ready:L('可取件','Ready'),collected:L('已取件','Collected')};
const FRAME={wood:{name:L('木框','Wood'),rate:420},aluminum:{name:L('鋁框','Aluminum'),rate:360}};
const GLASS={standard:{name:L('一般玻璃','Standard glass'),rate:800},low:{name:L('低反光玻璃','Low-reflection glass'),rate:1600}};
const DB_NAME='frame-studio-201';
let db,records=[],drafts=new Map(),settings={id:'main',shopName:L('裱框工作室','Frame Studio'),initialized:false,filter:'all',query:'',selected:null},active=null,selected=null,pending=Promise.resolve(),editVersion=0,saveBusy=false,saveInFlight=null,noticeState=null,confirmAction=null,photoOriginal=null,listScroll=0,draftFeedbackTimer=null;
const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>Number(n).toLocaleString('zh-TW',{minimumFractionDigits:0,maximumFractionDigits:0});
const decimal=n=>Number(n).toLocaleString('zh-TW',{maximumFractionDigits:8});
const clone=v=>structuredClone(v);
function localDate(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function estimate(r){const w=Number(r.width),h=Number(r.height);if(!(w>0&&h>0&&Number.isFinite(w)&&Number.isFinite(h))||!FRAME[r.frame]||!GLASS[r.glass])return null;const perimeter=2*(w+h)/100,area=w*h/10000,frameCost=perimeter*FRAME[r.frame].rate,glassCost=area*GLASS[r.glass].rate;return {perimeter,area,frameCost,glassCost,labor:450,total:Math.round(frameCost+glassCost+450)};}
function openDatabase(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{for(const name of ['jobs','drafts','settings'])req.result.createObjectStore(name,{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function write(stores,perform){return new Promise((resolve,reject)=>{let tx;try{tx=db.transaction(stores,'readwrite');perform(tx);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error(L('儲存未完成','Could not save')));}catch(e){try{tx?.abort();}catch{}reject(e);}});}
function readAll(name){return new Promise((resolve,reject)=>{const req=db.transaction(name).objectStore(name).getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function notice(text,action=null,reverse=null,reverseText=L('已復原','Undone'),recordId=null,label=L('復原','Undo')){noticeState=text?{text,action,reverse,reverseText,recordId,label}:null;renderNotice();}
function renderNotice(){const list=$('#list-notice'),detail=$('#detail-notice'),saved=$('#save-feedback');if(list){list.hidden=true;list.replaceChildren();}if(detail){detail.hidden=true;detail.replaceChildren();}if(saved)saved.hidden=!drafts.has(active?.id)&&!saved.classList.contains('error');if(!noticeState)return;const state=noticeState,target=detail&&active?.id===state.recordId?detail:list;if(!target)return;target.hidden=false;const text=document.createElement('span');text.textContent=state.text;target.append(text);if(target===detail&&saved)saved.hidden=true;if(state.action){const button=document.createElement('button');button.textContent=state.label;button.onclick=async()=>{button.disabled=true;try{await state.action();renderAll();notice(state.reverseText,state.reverse,state.action,state.text,state.recordId,state.label===L('復原','Undo')?L('重做','Redo'):L('復原','Undo'));const next=$('#detail-notice:not([hidden]) button')||$('#list-notice:not([hidden]) button');if(next)next.focus({preventScroll:true});else focusCurrent();}catch{button.disabled=false;text.textContent=state.label+L('未成功，請再試一次',' failed. Try again.');}};target.append(button);}}
function replaceRecord(rows,next){return rows.some(r=>r.id===next.id)?rows.map(r=>r.id===next.id?next:r):rows.concat(next);}
function ordered(rows,ids=[]){const byId=new Map(rows.map(r=>[r.id,r]));return [...ids.filter(id=>byId.has(id)).map(id=>byId.get(id)),...rows.filter(r=>!ids.includes(r.id))];}
function putOrder(tx,rows=records,working=[...drafts.values()]){tx.objectStore('settings').put({id:'workspace-order',records:rows.map(r=>r.id),drafts:working.map(r=>r.id)});}
function mergeIncoming(existing,incoming){const ids=new Set(incoming.map(r=>r.id));return [...incoming,...existing.filter(r=>!ids.has(r.id))];}
function feedback(text,error=false){const el=$('#save-feedback');if(el){if(el.textContent!==text)el.firstChild.nodeValue=text;el.classList.toggle('error',error);el.hidden=!error&&(!text||text===L('已儲存在本機','Saved locally'));}}
function focusCurrent(){const row=selected&&$('[data-id="'+selected+'"]');if(row?.getClientRects().length)row.focus({preventScroll:true});else if(active)$('#detail-pane').focus({preventScroll:true});else $('#filters [aria-pressed="true"]')?.focus({preventScroll:true});}
function persistSettings(){settings.selected=selected;settings.filter=currentFilter();settings.query=$('#search').value;const snapshot=clone(settings);pending=pending.catch(()=>{}).then(()=>write(['settings'],tx=>tx.objectStore('settings').put({id:'main',...snapshot}))).catch(()=>{});return pending;}
function currentFilter(){return settings.filter||'all';}
function allVisibleRecords(){const merged=new Map(records.map(r=>[r.id,r]));for(const [id,r] of drafts)merged.set(id,r);return [...merged.values()];}
function matches(r){const q=settings.query.trim().toLocaleLowerCase();return (currentFilter()==='all'||r.status===currentFilter())&&(!q||[r.title,r.customer,r.phone,r.code,r.notes].some(v=>String(v||'').toLocaleLowerCase().includes(q)));}
function filtered(){return allVisibleRecords().filter(matches).sort((a,b)=>(a.status==='collected')-(b.status==='collected')||String(a.due||'9999').localeCompare(String(b.due||'9999'))||a.code.localeCompare(b.code));}
function dateLabel(r){if(!r.due)return {text:L('未定交期','No due date'),cls:''};const today=localDate();if(r.status==='collected')return{text:r.due.slice(5).replace('-','/')+' '+L('· 已交件','· Collected'),cls:''};if(r.due<today)return{text:r.due.slice(5).replace('-','/')+' '+L('· 逾期','· Overdue'),cls:'late'};if(r.due===today)return{text:L('今天交件','Due today'),cls:'today'};return{text:r.due.slice(5).replace('-','/')+' '+L('交件','due'),cls:''};}
function renderList(){const all=allVisibleRecords();$('#open-count').textContent=all.filter(r=>r.status!=='collected').length+' '+L('件','open');$('#sample-label').textContent=all.some(r=>r.sample)?L('含示範案件','Includes samples'):'';$('#filters').innerHTML=[['all',L('全部','All')],...Object.entries(STATUSES)].map(([key,name])=>'<button data-filter="'+key+'" aria-pressed="'+(currentFilter()===key)+'">'+name+' <span class="count">'+all.filter(r=>key==='all'||r.status===key).length+'</span></button>').join('');const shown=filtered();$('#records').innerHTML=shown.length?shown.map(r=>{const e=estimate(r),date=dateLabel(r);return '<button class="record" data-id="'+r.id+'" aria-current="'+(selected===r.id)+'">'+(r.photo?'<img src="'+r.photo.data+'" alt="">':'<span class="thumb-empty" aria-hidden="true">＋</span>')+'<div class="record-main"><h2>'+escapeHTML(r.title||L('新接件','New job'))+'</h2><p class="customer">'+escapeHTML(r.customer||L('未填客人','No customer'))+'</p><span class="record-price">'+(e?'NT$ '+money(e.total):L('待估價','No estimate'))+'</span><div class="record-meta"><span class="record-progress"><span class="badge '+r.status+'">'+STATUSES[r.status]+'</span>'+(drafts.has(r.id)?'<span class="draft-tag">'+L('未完成編輯','Draft')+'</span>':'')+'</span><span class="due '+date.cls+'">'+date.text+'</span></div></div></button>';}).join(''):'<div class="empty-list"><p>'+(all.length?L('沒有符合的案件','No matching jobs'):L('從第一件作品開始','Add your first artwork'))+'</p><button id="empty-action">'+(all.length?L('清除篩選','Clear filters'):L('新接一件','New job'))+'</button></div>';$('#empty-action')?.addEventListener('click',()=>all.length?resetFilters():newJob());}
function resetFilters(){settings.filter='all';settings.query='';$('#search').value='';renderAll();persistSettings();}
function selectedAvailable(){return selected&&filtered().some(r=>r.id===selected);}
function renderAll(){renderList();if(selectedAvailable()){const r=drafts.get(selected)||records.find(r=>r.id===selected);if(!active||active.id!==selected)active=clone(r);renderDetail();}else{active=null;$('#detail-pane').innerHTML='<div class="empty-panel">'+(filtered().length?L('選一件作品，查看原圖與估價。','Select a job to see its artwork and estimate.'):L('目前篩選沒有案件。','No matching jobs.'))+'</div>';document.body.classList.remove('detail-view');}}
function routeTo(id,push=true){calculatorView(false);if(noticeState)notice('');selected=id;active=null;if(push)history.pushState(null,'',id?'#job='+encodeURIComponent(id):'#list');renderAll();if(id&&selectedAvailable()){document.body.classList.add('detail-view');if(matchMedia('(max-width:760px)').matches)window.scrollTo(0,0);}else{document.body.classList.remove('detail-view');}persistSettings();}
function selectJob(id){if(!document.body.classList.contains('detail-view'))listScroll=window.scrollY;routeTo(id);$('#detail-pane')?.focus({preventScroll:true});}
function newJob(spec={}){notice('');const id=crypto.randomUUID();const number=Math.max(100,...allVisibleRecords().map(r=>parseInt(String(r.code).replace(/\D/g,''))||0))+1;const r={id,code:'F-'+String(number).padStart(4,'0'),title:'',customer:'',phone:'',width:'',height:'',frame:'wood',glass:'standard',...spec,due:localDate(7),status:'waiting',notes:'',photo:null,sample:false,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};drafts.set(id,r);settings.filter='all';settings.query='';$('#search').value='';selected=id;active=clone(r);queueDraft();routeTo(id);$('#title').focus();}
function photoFilename(name){const dot=name.lastIndexOf('.');return dot>0?'<span class="filename-base">'+escapeHTML(name.slice(0,dot))+'</span><span class="filename-ext">'+escapeHTML(name.slice(dot))+'</span>':escapeHTML(name);}
function renderDetail(){const r=active,e=estimate(r);$('#detail-pane').innerHTML='<form id="job-form" class="job-form" novalidate><div class="detail-header"><button type="button" class="mobile-back" id="back-list" aria-label="'+L('回案件清單','Back to jobs')+'"><span aria-hidden="true">←</span><span class="back-list-label">'+L('案件','Jobs')+'</span></button><label class="title-field"><span class="sr-only">'+L('作品名稱','Artwork title')+'</span><textarea id="title" name="title" rows="1" required placeholder="'+L('例如：山霧之間','Artwork title')+'" autocomplete="off"></textarea></label><div class="detail-actions"><button type="button" id="next-stage">'+({waiting:L('確認並製作','Start work'),making:L('完成製作','Mark ready'),ready:L('完成取件','Collect'),collected:L('改回可取件','Reopen')}[r.status])+'</button><button type="button" class="icon-button danger-button" id="delete-job" aria-label="'+L('刪除此案件','Delete job')+'" title="'+L('刪除此案件','Delete job')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button></div></div><details class="identity" open><summary><span id="identity-summary">'+escapeHTML(r.customer||L('客人與交件資料','Customer and due date'))+'</span><span class="record-code">'+escapeHTML(r.code)+'</span><span class="badge '+r.status+'">'+STATUSES[r.status]+'</span><span id="identity-date">'+(r.due?r.due.slice(5).replace('-','/')+' '+L('交件','due'):'')+'</span><span aria-hidden="true">⌄</span></summary><div class="identity-fields"><label>'+L('客人姓名','Customer')+'<input id="customer" name="customer" required autocomplete="name"></label><label>'+L('交件日期','Due date')+'<input id="due" name="due" type="date" required></label><label class="contact">'+L('聯絡方式','Contact')+'<input id="phone" name="phone" type="text" autocomplete="tel" placeholder="'+L('手機或','Phone or')+' LINE"></label><label class="status-field">'+L('進度','Status')+'<select id="status" name="status">'+Object.entries(STATUSES).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label></div></details><div class="art-and-quote"><div class="photo-area"><button type="button" class="photo-preview" id="photo-preview" aria-label="'+(r.photo?L('查看原始作品圖片','View original artwork'):L('加入原始作品照片','Add artwork photo'))+'">'+(r.photo?'<img src="'+r.photo.data+'" alt="'+escapeHTML(r.title||L('作品','Artwork'))+'"><span class="expand"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/></svg><span>'+L('原圖','Original')+'</span></span>':'<span class="photo-placeholder"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h5l2-3h4l2 3h5v14H3z"/><circle cx="12" cy="12" r="4"/></svg>'+L('加入原始作品照片','Add artwork photo')+'</span>')+'</button><div class="photo-tools"><span id="photo-label">'+(r.photo?photoFilename(r.photo.name):'')+'</span><button type="button" id="upload-photo" aria-label="'+(r.photo?L('更換照片','Replace photo'):L('選擇照片','Add photo'))+'" title="'+(r.photo?escapeHTML(r.photo.name):L('選擇原始作品照片','Choose original photo'))+'">'+(r.photo?'<span>'+L('更換','Replace')+'</span>':L('選擇照片','Add photo'))+'</button></div><input id="photo-file" type="file" accept="image/*" hidden><div id="photo-error" class="field-error" role="alert"></div></div><section class="pricing" aria-label="'+L('尺寸與估價','Size and estimate')+'"><div class="dimensions"><label>'+L('作品寬（cm）','Width (cm)')+'<input id="width" name="width" type="number" inputmode="decimal" min="0.01" step="any" required></label><label>'+L('作品高（cm）','Height (cm)')+'<input id="height" name="height" type="number" inputmode="decimal" min="0.01" step="any" required></label></div><input id="frame" name="frame" type="hidden"><input id="glass" name="glass" type="hidden"><fieldset class="materials"><legend>'+L('框材與玻璃','Frame and glass')+'</legend><div id="material-options" class="material-options"></div></fieldset><details class="breakdown"><summary>'+L('計價明細','Price breakdown')+'</summary><div id="estimate-lines" class="estimate-lines"></div></details><div class="total-line"><span class="quote-tax">'+L('含稅總價','Tax included')+'</span><strong class="total"><small>NT$</small><span id="total">'+(e?money(e.total):'—')+'</span></strong></div><div id="price-change" class="price-change"></div></section></div><details class="notes" open><summary>'+L('客戶備註','Customer notes')+'</summary><label class="sr-only" for="notes">'+L('客戶備註，會列入報價','Notes included in the quote')+'</label><textarea id="notes" name="notes" placeholder="'+L('例如：保留畫作四周白邊，完成後以 LINE 通知。','Keep the paper border. Call when ready.')+'"></textarea></details><p id="form-error" class="field-error" role="alert" hidden></p></form><div class="save-bar"><div class="save-feedback-group"><span id="save-feedback" class="save-feedback" role="status">'+(drafts.has(r.id)?L('未完成編輯 · 草稿已保留','Draft saved'):L('已儲存在本機','Saved locally'))+'</span><span id="detail-notice" class="inline-notice" role="status" hidden></span></div><div class="save-buttons"><button id="export-job" title="'+L('儲存並匯出這件案件及原圖為 JSON','Save and export this job and its artwork as JSON')+'">'+L('匯出單件','Export job')+'</button><button id="quote-download">'+L('下載報價','Download quote')+'</button><button id="save-job" class="primary">'+L('儲存案件','Save job')+'</button></div></div>';
for(const key of ['title','customer','due','phone','status','width','height','frame','glass','notes'])$('#'+key).value=r[key]??'';
fitTitle();fitNotes();renderNotice();updateEstimate();$('#material-options').onclick=e=>{const b=e.target.closest('[data-material]');if(!b)return;const [frame,glass]=b.dataset.material.split(':');$('#frame').value=frame;$('#glass').value=glass;notice('');capture();active.sample=false;queueDraft();updateEstimate();$('#material-options [data-material="'+b.dataset.material+'"]').focus({preventScroll:true});};$('#back-list').onclick=()=>{routeTo(null);requestAnimationFrame(()=>window.scrollTo(0,listScroll));const row=$('[data-id="'+r.id+'"]');row?.focus({preventScroll:true});};$('#job-form').addEventListener('input',onEdit);$('#job-form').addEventListener('submit',e=>{e.preventDefault();save();});$('#job-form').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||e.keyCode===229))e.preventDefault();});$('#save-job').onclick=()=>save();$('#quote-download').onclick=downloadQuote;$('#export-job').onclick=exportJob;$('#next-stage').onclick=()=>save({waiting:'making',making:'ready',ready:'collected',collected:'ready'}[active.status]);$('#photo-preview').onclick=()=>active.photo?openPhoto():$('#photo-file').click();$('#upload-photo').onclick=()=>$('#photo-file').click();$('#photo-file').onchange=uploadPhoto;$('#delete-job').onclick=deleteJob;}
function fitTitle(){const el=$('#title');if(!el)return;el.classList.toggle('long-title',el.value.length>48);el.style.height='auto';if(!CSS.supports('field-sizing','content'))el.style.height=el.scrollHeight+'px';}
function fitNotes(){const el=$('#notes');if(!el)return;el.style.height='auto';if(!CSS.supports('field-sizing','content'))el.style.height=el.scrollHeight+'px';}
addEventListener('resize',()=>{fitTitle();fitNotes();});
function capture(){if(!active||!$('#job-form'))return;for(const key of ['title','customer','due','phone','status','width','height','frame','glass','notes'])active[key]=$('#'+key).value;}
function onEdit(e){if(e.target.id==='photo-file')return;if(noticeState)notice('');capture();active.sample=false;queueDraft();if(['width','height','frame','glass'].includes(e.target.id))updateEstimate();if(e.target.id==='title')fitTitle();if(e.target.id==='notes')fitNotes();if(e.target.id==='customer')$('#identity-summary').firstChild.nodeValue=active.customer||L('客人與交件資料','Customer and due date');if(e.target.id==='due')$('#identity-date').textContent=active.due?active.due.slice(5).replace('-','/')+' '+L('交件','due'):'';$('#form-error').hidden=true;}
function queueDraft(){if(!active)return;if(!saveBusy&&$('#save-job'))$('#save-job').textContent=L('儲存案件','Save job');const snapshot=clone(active),v=++editVersion;drafts.set(snapshot.id,snapshot);clearTimeout(draftFeedbackTimer);feedback(L('正在保留草稿…','Saving draft…'));pending=pending.catch(()=>{}).then(()=>write(['drafts','settings'],tx=>{tx.objectStore('drafts').put(snapshot);putOrder(tx);})).then(()=>{if(!saveBusy&&v===editVersion){draftFeedbackTimer=setTimeout(()=>{if(active?.id===snapshot.id&&v===editVersion&&drafts.has(snapshot.id))feedback(L('未完成編輯 · 草稿已保留','Draft saved'));renderList();},300);}}).catch(err=>{if(active?.id===snapshot.id&&v===editVersion)feedback(L('草稿未儲存。請按「儲存案件」重試。','Draft failed. Select Save job to retry.'),true);throw err;});pending.catch(()=>{});}
function updateEstimate(){const e=estimate(active);const choices=[];for(const frame of Object.keys(FRAME))for(const glass of Object.keys(GLASS)){const price=estimate({...active,frame,glass});const chosen=active.frame===frame&&active.glass===glass;choices.push('<button type="button" class="material-choice" data-material="'+frame+':'+glass+'" aria-pressed="'+chosen+'"><span>'+FRAME[frame].name+' · '+(glass==='standard'?L('一般玻璃','Standard glass'):L('低反光','Low reflection'))+'</span><strong>'+(price?'NT$ '+money(price.total):L('填入尺寸','Enter size'))+'</strong>'+(chosen?'<i aria-hidden="true">✓</i>':'')+'</button>');}$('#material-options').innerHTML=choices.join('');const previous=records.find(r=>r.id===active.id),baseline=previous&&estimate(previous);$('#price-change').textContent=e&&baseline&&e.total!==baseline.total?L('已存報價','Saved quote')+' NT$ '+money(baseline.total)+' → '+(e.total>baseline.total?L('增加','up'):L('減少','down'))+' NT$ '+money(Math.abs(e.total-baseline.total)):'';$('#total').textContent=e?money(e.total):'—';$('#estimate-lines').innerHTML=e?'<div><span>'+L('框料','Frame')+' '+decimal(e.perimeter)+' m × '+FRAME[active.frame].rate+'</span><span>'+decimal(e.frameCost)+'</span></div><div><span>'+L('玻璃','Glass')+' '+decimal(e.area)+' m² × '+GLASS[active.glass].rate+'</span><span>'+decimal(e.glassCost)+'</span></div><div><span>'+L('裝裱工資','Labor')+'</span><span>450</span></div>':'<p>'+L('填入作品寬、高後即時計價。','Enter the artwork width and height for a price.')+'</p>';$('#quote-download').disabled=!e||$('#quote-download').hasAttribute('aria-busy');const next=$('#next-stage');if(next)next.textContent={waiting:L('確認並製作','Start work'),making:L('完成製作','Mark ready'),ready:L('完成取件','Collect'),collected:L('改回可取件','Reopen')}[active.status];}
function validate(){const fields=[['title',L('請填作品名稱','Enter an artwork title.')],['customer',L('請填客人姓名','Enter a customer name.')],['due',L('請選交件日期','Choose a due date.')],['width',L('作品寬須大於','Width must exceed')+' 0 cm'],['height',L('作品高須大於','Height must exceed')+' 0 cm']];for(const [key,message]of fields){const val=active[key];if(!String(val||'').trim()||(['width','height'].includes(key)&&!(Number(val)>0))){$('#form-error').textContent=message;$('#form-error').hidden=false;$('#'+key).setAttribute('aria-invalid','true');$('#'+key).focus();return false;}$('#'+key).removeAttribute('aria-invalid');}return !!estimate(active);}
function save(nextStatus=null){
 if(!active)return Promise.resolve(false);
 capture();if(!validate())return Promise.resolve(false);
 const snapshot=clone(active),requestedDraft=drafts.get(active.id);
 if(nextStatus)snapshot.status=nextStatus;
 snapshot.sample=false;snapshot.updatedAt=new Date().toISOString();
 saveBusy=true;clearTimeout(draftFeedbackTimer);
 feedback(L('儲存中…','Saving…'));$('#save-job').disabled=true;$('#save-job').textContent=L('儲存中…','Saving…');$('#save-job').setAttribute('aria-busy','true');
 const operation=(saveInFlight||Promise.resolve()).then(async()=>{
  const previous=records.find(r=>r.id===snapshot.id);
  try{
   await pending.catch(()=>{});
   const nextRecords=replaceRecord(records,snapshot),clearDraft=drafts.get(snapshot.id)===requestedDraft;
   await write(['jobs','drafts','settings'],tx=>{
    tx.objectStore('jobs').put(snapshot);
    if(clearDraft)tx.objectStore('drafts').delete(snapshot.id);
    putOrder(tx,nextRecords,[...drafts.values()].filter(r=>!clearDraft||r.id!==snapshot.id));
   });
   records=nextRecords;
   if(drafts.get(snapshot.id)===requestedDraft)drafts.delete(snapshot.id);
   const selectedHere=active?.id===snapshot.id,hasNewerDraft=drafts.has(snapshot.id);
   if(selectedHere&&!hasNewerDraft)active=clone(snapshot);
   renderList();
   if(nextStatus){
    const previousSnapshot=previous?clone(previous):null;
    const restore=async value=>{const next=replaceRecord(records,value);await write(['jobs','settings'],tx=>{tx.objectStore('jobs').put(value);putOrder(tx,next);});records=next;active=null;};
    if(selectedHere&&!hasNewerDraft){
     if(!matches(snapshot)){routeTo(null);$('#filters button[data-filter="'+snapshot.status+'"]')?.focus();}
     else{renderDetail();$('#next-stage')?.focus({preventScroll:true});}
    }
    notice(snapshot.code+' · '+STATUSES[snapshot.status],previousSnapshot?()=>restore(previousSnapshot):null,previousSnapshot?()=>restore(snapshot):null,snapshot.code+' · '+STATUSES[previousSnapshot?.status||snapshot.status],snapshot.id);
   }else if(selectedHere){
    if(noticeState)notice('');
    feedback(hasNewerDraft?L('未完成編輯 · 草稿已保留','Draft saved'):L('已儲存在本機','Saved locally'));
    updateEstimate();
    if(previous&&!hasNewerDraft&&['title','customer','phone','due','status','width','height','frame','glass','notes','photo'].some(key=>JSON.stringify(previous[key])!==JSON.stringify(snapshot[key]))){
      const before=clone(previous),after=clone(snapshot);
      const restore=async value=>{const next=replaceRecord(records,value);await write(['jobs','settings'],tx=>{tx.objectStore('jobs').put(value);putOrder(tx,next);});records=next;active=null;};
      notice(snapshot.code+' '+L('· 修改已儲存','· Changes saved'),()=>restore(before),()=>restore(after),snapshot.code+' '+L('· 已恢復儲存前內容','· Previous version restored'),snapshot.id);
    }
    $('#save-job').disabled=saveInFlight!==operation;$('#save-job').textContent=saveInFlight!==operation?L('儲存中…','Saving…'):hasNewerDraft?L('儲存案件','Save job'):L('已儲存','Saved');
   }
   return snapshot;
  }catch(err){
   if(active?.id===snapshot.id){feedback(L('儲存失敗，輸入仍在。請再按「儲存案件」。','Changes are still here. Select Save job to retry.'),true);$('#save-job').disabled=false;$('#save-job').textContent=L('儲存案件','Save job');}
   else notice(snapshot.code+' '+L('儲存失敗，請回到案件重試。','could not be saved. Reopen the job and try again.'),null,null,'',snapshot.id);
   return false;
  }
 });
 saveInFlight=operation;
 return operation.finally(()=>{
  if(saveInFlight===operation){saveInFlight=null;saveBusy=false;if(active?.id===snapshot.id)$('#save-job')?.removeAttribute('aria-busy');}
 });
}
async function uploadPhoto(){const file=$('#photo-file').files[0];if(!file)return;const id=active.id;$('#photo-error').textContent=L('正在讀取原圖…','Reading original…');try{const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file);});await new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=reject;img.src=data;});if(active?.id!==id)return;capture();active.photo={data,name:file.name,type:file.type,size:file.size};active.sample=false;queueDraft();renderDetail();}catch{$('#photo-error').textContent=L('這張圖片無法開啟，請選擇 JPG、PNG、WebP 或 SVG 圖檔。','Choose a JPG, PNG, WebP or SVG image.');}}
function openPhoto(){photoOriginal=active.photo;$('#photo-title').textContent=active.title||L('原始作品','Original artwork');$('#photo-full').src=photoOriginal.data;$('#photo-info').textContent=photoOriginal.name+' · '+(photoOriginal.size/1024).toFixed(1)+' KB '+L('· 原始檔','· Original file');$('#photo-stage').classList.remove('actual');$('#photo-dialog').showModal();$('#photo-fit').focus();}
function download(data,name,type){const blob=typeof data==='string'?new Blob([data],{type}):data;const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
function safeName(s){return String(s).replace(/[\\/:*?"<>|]/g,'_');}
function quoteHTML(r){const e=estimate(r),esc=escapeHTML;return '<!doctype html><html lang="'+document.documentElement.lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>'+esc(r.title)+' '+L('· 裱框報價','· Framing quote')+'</title><style>body{font:16px/1.65 system-ui,sans-serif;color:#243b31;background:#f1efe7;margin:0}main{max-width:780px;margin:30px auto;padding:40px;background:white}header{display:flex;justify-content:space-between;border-bottom:2px solid #243b31;padding-bottom:18px}h1{font-size:27px;margin:0}h2{font-size:23px}small{color:#5b675c}.specimen{display:flex;gap:28px;align-items:flex-start;margin:25px 0}.specimen img{width:220px;max-height:280px;object-fit:contain;background:#eee8da}.quote-art{width:220px;max-width:100%;flex:none}.quote-art small{display:block;overflow-wrap:anywhere}.original-download{display:inline-flex;align-items:center;min-height:44px;color:#294b3b;font-size:14px;text-underline-offset:3px}.facts{flex:1;min-width:0}table{width:100%;border-collapse:collapse}td,th{text-align:left;border-bottom:1px solid #ddd;padding:11px 4px}td:last-child,th:last-child{text-align:right;white-space:nowrap}.total{text-align:right;font-size:32px;font-weight:bold;margin:20px 0 0;padding-top:18px;border-top:2px solid #243b31}.tax{text-align:right;margin:0}.quote-breakdown{margin:20px 0}.quote-breakdown summary{cursor:pointer;padding:12px 0;border-block:1px solid #ddd;font-size:14px}.quote-breakdown[open] summary{border-bottom:0}.notes{white-space:pre-wrap;overflow-wrap:anywhere}button{padding:10px 16px;background:#243b31;color:white;border:0;cursor:pointer}footer{margin-top:28px;color:#5b675c;font-size:13px}@media(max-width:600px){main{margin:0;padding:22px}.specimen{flex-direction:column}.specimen img{width:100%;max-height:300px}.quote-art{width:100%}header{gap:15px;flex-wrap:wrap}td,th{font-size:13px;padding:8px 3px}main{overflow-wrap:anywhere}}@media print{body{background:white}main{margin:0;padding:20px}button{display:none}}</style><main><header><div><small>'+esc(settings.shopName)+'</small><h1>'+L('裱框報價單','Picture framing quote')+'</h1></div><div><small>'+esc(r.code)+'<br>'+localDate()+'</small></div></header><div class="specimen">'+(r.photo?'<div class="quote-art"><img src="'+r.photo.data+'" alt="'+esc(r.title)+'"><small>'+esc(r.photo.name)+'</small><a class="original-download" href="'+esc(r.photo.data)+'" download="'+esc(r.photo.name)+'">'+L('下載原圖','Download original')+'</a></div>':'')+'<div class="facts"><h2>'+esc(r.title)+'</h2><p>'+L('客人：','Customer · ')+esc(r.customer)+(r.phone?' · '+esc(r.phone):'')+'<br>'+L('作品尺寸：','Artwork · ')+esc(r.width)+' × '+esc(r.height)+' cm<br>'+L('框材：','Frame · ')+FRAME[r.frame].name+'<br>'+L('玻璃：','Glass · ')+GLASS[r.glass].name+'<br>'+L('預定交件：','Due · ')+esc(r.due)+'</p></div></div><p class="total">NT$ '+money(e.total)+'</p><p class="tax"><small>'+L('含稅總價 · 四捨五入到元','Tax included · Rounded to the nearest NT dollar')+'</small></p><details class="quote-breakdown" open><summary>'+L('計價明細','Price breakdown')+'</summary><table><thead><tr><th>'+L('項目','Item')+'</th><th>'+L('計算','Calculation')+'</th><th>'+L('金額（NT$）','Amount (NT$)')+'</th></tr></thead><tbody><tr><td>'+FRAME[r.frame].name+'</td><td>'+decimal(e.perimeter)+' m × '+FRAME[r.frame].rate+'</td><td>'+decimal(e.frameCost)+'</td></tr><tr><td>'+GLASS[r.glass].name+'</td><td>'+decimal(e.area)+' m² × '+GLASS[r.glass].rate+'</td><td>'+decimal(e.glassCost)+'</td></tr><tr><td>'+L('裝裱工資','Labor')+'</td><td>1 '+L('件','piece')+'</td><td>450</td></tr></tbody></table></details>'+(r.notes?'<h2>'+L('作品備註','Customer notes')+'</h2><p class="notes">'+esc(r.notes)+'</p>':'')+'<footer>'+L('請確認作品尺寸、框材、玻璃及交件日期。','Please confirm the size, frame, glass and due date.')+'<p><button onclick="window.print()">'+L('列印／存成','Print / Save as')+' PDF</button></p></footer></main></html>';}
async function downloadQuote(){
 const button=$('#quote-download');button.disabled=true;button.textContent=L('準備報價…','Preparing quote…');button.setAttribute('aria-busy','true');
 const saved=await save();
 if(!saved){if(button.isConnected){button.disabled=false;button.textContent=L('重試下載報價','Retry download');button.removeAttribute('aria-busy');}return;}
 download(quoteHTML(saved),L('報價','Quote')+'-'+saved.code+'-'+safeName(saved.title)+'.html','text/html;charset=utf-8');
 if(button.isConnected){button.disabled=false;button.textContent=L('報價已下載','Quote downloaded');button.setAttribute('aria-label',L('下載報價','Download quote'));button.title=L('再次下載完整報價','Download another copy');button.removeAttribute('aria-busy');}
}
async function exportWorkspace(){await pending.catch(()=>{});const archive={format:'frame-studio',version:1,exportedAt:new Date().toISOString(),records:clone(records),drafts:clone([...drafts.values()]),settings:clone(settings)};download(JSON.stringify(archive,null,2),L('裱框案件','Frame-jobs')+'-'+localDate()+'.json','application/json');$('#data-notice').textContent=L('已匯出','Exported')+' '+records.length+' '+L('件案件與','jobs and')+' '+drafts.size+' '+L('份草稿。','drafts.');}
function confirm(title,description,label,action){$('#confirm-title').textContent=title;$('#confirm-description').textContent=description;$('#confirm-action').textContent=label;$('#confirm-error').hidden=true;confirmAction=action;$('#confirm-dialog').showModal();}
async function deleteJob(){const id=active.id,r=records.find(r=>r.id===id),d=drafts.get(id),oldRecords=records.slice(),oldDrafts=[...drafts.values()];confirm(L('刪除這件作品？','Delete this artwork?'),active.title||L('未命名的新接件','Untitled job'),L('刪除案件','Delete job'),async()=>{await pending.catch(()=>{});const next=records.filter(x=>x.id!==id),working=[...drafts.values()].filter(x=>x.id!==id);await write(['jobs','drafts','settings'],tx=>{tx.objectStore('jobs').delete(id);tx.objectStore('drafts').delete(id);putOrder(tx,next,working);});records=next;drafts.delete(id);routeTo(null);notice(L('案件已刪除','Job deleted'),async()=>{const restored=ordered(r?records.concat(r):records,oldRecords.map(x=>x.id)),working=ordered(d?[...drafts.values(),d]:[...drafts.values()],oldDrafts.map(x=>x.id));await write(['jobs','drafts','settings'],tx=>{if(r)tx.objectStore('jobs').put(r);if(d)tx.objectStore('drafts').put(d);putOrder(tx,restored,working);});records=restored;drafts=new Map(working.map(x=>[x.id,x]));selected=id;active=null;persistSettings();});});}
function removeSamples(){const untouched=records.filter(r=>r.sample&&!drafts.has(r.id)),originalIds=records.map(r=>r.id);confirm(L('移除示範案件？','Remove sample jobs?'),L('移除','Remove')+' '+untouched.length+' '+L('件尚未修改的示範案件。你新增或編輯的案件會保留。','untouched samples. Your edits will stay.'),L('移除示範案件','Remove samples'),async()=>{const next=records.filter(r=>!untouched.some(x=>x.id===r.id));await write(['jobs','settings'],tx=>{untouched.forEach(r=>tx.objectStore('jobs').delete(r.id));putOrder(tx,next);});records=next;active=null;calculatorView(false);renderAll();$('#data-dialog').close();notice(L('已移除','Removed')+' '+untouched.length+' '+L('件示範案件','samples'),async()=>{const restored=ordered(records.concat(untouched),originalIds);await write(['jobs','settings'],tx=>{untouched.forEach(r=>tx.objectStore('jobs').put(r));putOrder(tx,restored);});records=restored;});});}
async function importFile(){const file=$('#import-file').files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(data.format!=='frame-studio'||data.version!==1||!Array.isArray(data.records)||!Array.isArray(data.drafts))throw new Error(L('請選擇由此工作台匯出的 JSON 檔案。','Choose a Frame Studio JSON file.'));for(const r of [...data.records,...data.drafts])if(typeof r.id!=='string'||!STATUSES[r.status]||!FRAME[r.frame]||!GLASS[r.glass])throw new Error(L('檔案中的案件格式不完整。','The job file is incomplete.'));const updates=data.records.filter(r=>records.some(x=>x.id===r.id)).length;confirm(L('匯入案件','Import jobs'),L(`檔案包含 ${data.records.length} 件案件、${data.drafts.length} 份草稿，會更新 ${updates} 件同編號案件。`,`Jobs · ${data.records.length} — Drafts · ${data.drafts.length} — Matching jobs to update · ${updates}`),L('匯入並合併','Import and merge'),async()=>{await pending.catch(()=>{});const nextRecords=mergeIncoming(records,data.records),nextDrafts=mergeIncoming([...drafts.values()],data.drafts),nextSettings=data.settings?clone(data.settings):clone(settings);
  if(!data.settings){
    nextSettings.filter='all';nextSettings.query='';
    nextSettings.selected=data.drafts[0]?.id||data.records[0]?.id||null;
  }
  await write(['jobs','drafts','settings'],tx=>{for(const r of data.records)tx.objectStore('jobs').put(r);for(const r of data.drafts)tx.objectStore('drafts').put(r);tx.objectStore('settings').put({id:'main',...nextSettings});putOrder(tx,nextRecords,nextDrafts);});records=nextRecords;drafts=new Map(nextDrafts.map(r=>[r.id,r]));settings=nextSettings;active=null;$('#search').value=settings.query||'';selected=Object.hasOwn(settings,'selected')?settings.selected:(data.drafts[0]?.id||data.records[0]?.id||null);calculatorView(false);history.replaceState(null,'',selected?'#job='+encodeURIComponent(selected):'#list');renderAll();document.body.classList.toggle('detail-view',!!selectedAvailable());$('#data-dialog').close();notice(L('已匯入','Imported')+' '+data.records.length+' '+L('件案件與','jobs and')+' '+data.drafts.length+' '+L('份草稿。','drafts.'));});}catch(e){$('#data-notice').textContent=e.message||L('匯入失敗，請選擇案件 JSON 檔案。','Import failed. Choose a valid job JSON file.');}finally{$('#import-file').value='';}}
async function seed(){const rows=[['sample-101','F-0101','山霧之間','林以安',30,40,'wood','standard',2,'waiting','mountain','保留紙張四周白邊，木框選淺色。'],['sample-102','F-0102','野花與午後','陳婉庭',42,59.4,'wood','low',0,'making','botanical','作品左下有鉛筆簽名，裝裱時請保留。'],['sample-103','F-0103','城市散步','黃啟文',50,70,'aluminum','low',-1,'ready','city','週末前來取件。'],['sample-104','F-0104','光的練習','許書維',40,60,'wood','standard',5,'waiting','abstract','想比較一般與低反光玻璃。'],['sample-105','F-0105','海岸遠行','洪佩珊',60,80,'wood','standard',8,'making','mountain',''],['sample-106','F-0106','給春天的信','葉淑芬',30,40,'wood','standard',-5,'collected','botanical','已取件。']];const photos={};for(const name of ['mountain','botanical','city','abstract']){const response=await fetch('assets/'+name+'.svg');if(!response.ok)throw new Error(L('示範圖片讀取失敗','Could not load the sample artwork.'));const blob=await response.blob();const data=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);});photos[name]={data,name:name+'.svg',type:'image/svg+xml',size:blob.size};}const seeds=rows.map(([id,code,title,customer,width,height,frame,glass,offset,status,asset,notes])=>({id,code,title,customer,phone:'',width:String(width),height:String(height),frame,glass,due:localDate(offset),status,notes,photo:photos[asset],sample:true,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}));settings.initialized=true;settings.selected='sample-101';await write(['jobs','settings'],tx=>{seeds.forEach(r=>tx.objectStore('jobs').put(r));tx.objectStore('settings').put({id:'main',...settings});putOrder(tx,seeds,[]);});}
function updateConnection(){const ready=!!navigator.serviceWorker?.controller;$('#connection').textContent=navigator.onLine?(ready?L('離線可用 · 本機儲存','Offline ready · Saved locally'):L('本機儲存','Saved locally')):L('離線 · 本機可用','Offline · Local storage');}
function enableWorkspace(){
$('#new-job').onclick=()=>newJob();$('#filters').onclick=e=>{const b=e.target.closest('[data-filter]');if(!b)return;settings.filter=b.dataset.filter;active=null;renderAll();persistSettings();};$('#records').onclick=e=>{const b=e.target.closest('[data-id]');if(b)selectJob(b.dataset.id);};$('#search').oninput=()=>{settings.query=$('#search').value;active=null;renderAll();persistSettings();};window.addEventListener('popstate',()=>{
  if(location.hash==='#estimate'){calculatorView(true);return;}
const id=new URLSearchParams(location.hash.slice(1)).get('job');routeTo(id,false);});document.querySelector('.brand').onclick=e=>{e.preventDefault();routeTo(null);};$('#data-open').onclick=()=>{$('#shop-name').value=settings.shopName;$('#data-notice').textContent='';$('#remove-samples').disabled=!records.some(r=>r.sample&&!drafts.has(r.id));$('#data-dialog').showModal();};$('#shop-form').onsubmit=async e=>{e.preventDefault();const name=$('#shop-name').value.trim();if(!name)return;try{await write(['settings'],tx=>tx.objectStore('settings').put({id:'main',...settings,shopName:name}));settings.shopName=name;$('#data-notice').textContent=L('工作室名稱已儲存。','Studio name saved.');}catch{$('#data-notice').textContent=L('名稱未儲存，請再試一次。','Could not save the name. Try again.');}};$('#export-workspace').onclick=exportWorkspace;$('#import-open').onclick=()=>$('#import-file').click();$('#import-file').onchange=importFile;$('#remove-samples').onclick=removeSamples;
  $('.brand').inert=false;
  $('#new-job').disabled=$('#data-open').disabled=$('#search').disabled=false;
}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).close());$('#confirm-action').onclick=async()=>{const b=$('#confirm-action');b.disabled=true;try{await confirmAction();$('#confirm-dialog').close();const undo=$('#list-notice button');if(undo)undo.focus({preventScroll:true});else focusCurrent();}catch{$('#confirm-error').textContent=L('操作未儲存，請再試一次。','Could not save. Try again.');$('#confirm-error').hidden=false;}finally{b.disabled=false;}};
$('#photo-fit').onclick=()=>{$('#photo-stage').classList.remove('actual');$('#photo-stage').scrollTo(0,0);};$('#photo-actual').onclick=()=>$('#photo-stage').classList.add('actual');$('#photo-download').onclick=async()=>{const response=await fetch(photoOriginal.data);download(await response.blob(),photoOriginal.name,photoOriginal.type);};addEventListener('online',updateConnection);addEventListener('offline',updateConnection);navigator.serviceWorker?.addEventListener('controllerchange',updateConnection);
// The public calculator and saved jobs share the same prices and rounding.
const quick = () => ({
  width: $('#quick-w').value, height: $('#quick-h').value,
  frame: $('#quick-frame').value, glass: $('#quick-glass').value
});
function priceQuick(){
  const input=quick(), e=$('#quick').checkValidity() && estimate(input);
  $('#quick-length').textContent=e?decimal(e.perimeter)+' m × '+FRAME[input.frame].rate:'';
  $('#quick-area').textContent=e?decimal(e.area)+' m² × '+GLASS[input.glass].rate:'';
  $('#quick-frame-cost').textContent=e?decimal(e.frameCost):'—';
  $('#quick-glass-cost').textContent=e?decimal(e.glassCost):'—';
  $('#quick-total').value=e?'NT$ '+money(e.total):'—';
  $('#create-estimate').disabled=!e;
}
function calculatorView(show){
  document.body.classList.toggle('estimating',show);
  $('#change-view').textContent=show?L('案件','Jobs'):L('試算','Estimate');
  if(show)document.body.classList.remove('detail-view');
}
function setupCalculator(firstVisit){
  const language=$('#language');
  if(zh)language.lang='en';
  language.disabled=false;
  language.onclick=async()=>{
    await pending;
    localStorage.setItem('frame-language',zh?'en':'zh-Hant');
    const show=document.body.classList.contains('estimating');
    history.replaceState(null,'',show?'#estimate':location.hash||'#list');
    location.reload();
  };
  $('#change-view').disabled=false;
  $('#change-view').onclick=()=>{
    const show=!document.body.classList.contains('estimating');
    history.pushState(null,'',show?'#estimate':'#list');
    calculatorView(show);
    (show?$('#quick-w'):$('#search')).focus({preventScroll:true});
  };
  $('#quick-fields').disabled=false;
  $('#quick').oninput=priceQuick;
  $('#quick').onsubmit=event=>{
    event.preventDefault();
    if(estimate(quick()))newJob(quick());
  };
  if(firstVisit&&!location.hash)history.replaceState(null,'','#estimate');
  priceQuick();
  calculatorView(location.hash==='#estimate'||(!location.hash&&firstVisit));
}
async function exportJob(){
  const saved=await save();
  if(!saved)return;
  // Same archive format, limited to the selected job. The recipient keeps their settings.
  const archive={format:'frame-studio',version:1,exportedAt:new Date().toISOString(),records:[saved],drafts:[]};
  download(JSON.stringify(archive,null,2),safeName(saved.code)+'-job.json','application/json');
  notice(saved.code+L(' · 已匯出單件',' · Job exported'),null,null,'',saved.id);
}

async function start(){
  $('#records').innerHTML='<div class="empty-list" role="status">'+L('正在讀取案件…','Loading jobs…')+'</div>';
  try{
    db=await openDatabase();
    const storedSettings=await readAll('settings');
    const saved=storedSettings.find(x=>x.id==='main'),order=storedSettings.find(x=>x.id==='workspace-order');
    if(saved)settings={...settings,...saved};
    if(!saved?.initialized)await seed();
    records=ordered(await readAll('jobs'),order?.records);
    drafts=new Map(ordered(await readAll('drafts'),order?.drafts).map(r=>[r.id,r]));
    $('#search').value=settings.query;
    selected=new URLSearchParams(location.hash.slice(1)).get('job')||settings.selected||records[0]?.id||null;
    renderAll();
    setupCalculator(!saved?.initialized);
    if(location.hash.startsWith('#job='))document.body.classList.add('detail-view');
  }catch(e){
    calculatorView(false);
    $('#records').innerHTML='<div class="empty-list" role="alert"><p>'+L('工作台未能讀取本機資料。','Could not read local jobs.')+'</p><p>'+escapeHTML(e.message)+'</p><button id="retry-start">'+L('重試開啟','Retry')+'</button></div>';
    $('#retry-start').onclick=start;
    return;
  }
  enableWorkspace();
  if('serviceWorker'in navigator){
    try{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;}catch{}
    updateConnection();
  }
}
start();
