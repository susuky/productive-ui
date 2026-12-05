'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
const stages=['待拍攝','修圖中','待回饋','待交付','已交付'];
const clone=v=>structuredClone(v), iso=()=>new Date().toISOString();
const shortDate=d=>d?d.slice(5,10).replace('-','.'): '—';
const dateText=d=>d?Number(d.slice(5,7))+' 月 '+Number(d.slice(8,10))+' 日':'尚未安排日期';
const bytes=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
let db,state={projects:[]},saveQueue=Promise.resolve(),pendingSaves=0,route={},undoState=null,formReturn=null,showResolved=false,viewerId=null,pendingUpload=null,listScroll=0;
function samplePhoto(id,name,file,n){return {id,name,src:'assets/'+file,bytes:n,type:'image/jpeg',addedAt:'2026-12-04T09:00:00Z'};}
function seed(){
 const photos=[samplePhoto('coffee-1','MO_001.jpg','coffee.jpg',124019),samplePhoto('coffee-2','MO_014.jpg','pour.jpg',140440),samplePhoto('coffee-3','MO_028.jpg','cup.jpg',379121)];
 return {projects:[
 {id:'morning',title:'晨霧咖啡・冬季形象',client:'陳以安 / 晨霧咖啡',due:'2026-12-06',stage:'修圖中',notes:'官網與冬季菜單使用。保留自然光，整體色調偏暖。',sample:true,archived:false,updatedAt:'2026-12-04T10:30:00Z',photos,feedback:[{id:'f1',author:'陳以安',text:'主視覺的色溫再暖一點，保留窗邊自然光的感覺。',photoId:'coffee-1',photoName:'MO_001.jpg',done:false,createdAt:'2026-12-04T10:30:00Z'},{id:'f2',author:'陳以安',text:'這張會放在菜單封面，請多留一點上方空間放標題。',photoId:'coffee-3',photoName:'MO_028.jpg',done:false,createdAt:'2026-12-04T10:40:00Z'}],deliveries:[]},
 {id:'wedding',title:'庭安 & 子晴',client:'庭安 / 婚禮紀實',due:'2026-12-09',stage:'待回饋',notes:'先挑選一張作為謝卡照片。',sample:true,archived:false,updatedAt:'2026-12-03T12:00:00Z',photos:[samplePhoto('wed-1','WED_086.jpg','wedding.jpg',101549)],feedback:[{id:'f3',author:'子晴',text:'喜歡這一張的光線，謝卡想用直式裁切。',photoId:'wed-1',photoName:'WED_086.jpg',done:false,createdAt:'2026-12-03T12:00:00Z'}],deliveries:[]},
 {id:'space',title:'一日之間・空間紀錄',client:'日常設計 / 李念',due:'2026-12-12',stage:'待拍攝',notes:'上午 9:00 到場，先拍廚房與客廳。這張是客戶提供的空間參考。',sample:true,archived:false,updatedAt:'2026-12-02T09:00:00Z',photos:[samplePhoto('space-1','空間參考.jpg','interior.jpg',126191)],feedback:[],deliveries:[]},
 {id:'mia',title:'Mia・個人寫真',client:'Mia Chen',due:'2026-12-16',stage:'修圖中',notes:'交付橫式與直式各一組，方便個人網站使用。',sample:true,archived:false,updatedAt:'2026-12-01T08:00:00Z',photos:[samplePhoto('mia-1','MIA_032.jpg','portrait.jpg',225634)],feedback:[],deliveries:[]}
 ]};
}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('lightbox-photo-refinement-1',1);req.onupgradeneeded=()=>req.result.createObjectStore('data');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function readState(){return new Promise((resolve,reject)=>{const req=db.transaction('data').objectStore('data').get('workspace');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function writeState(value){return new Promise((resolve,reject)=>{
 let tx;try{tx=db.transaction('data','readwrite');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('儲存空間無法寫入'));tx.onabort=()=>reject(tx.error||new Error('儲存作業已中止'));tx.objectStore('data').put(value,'workspace');tx.commit();}catch(e){reject(e);}
});}
function syncSaveControls(){
 const busy=pendingSaves>0;$('#save-state').setAttribute('aria-busy',String(busy));
 for(const control of $$('#stage-select,[data-action="toggle-feedback"],[data-action="mark-delivered"],[data-action="archive"],[data-action="remove-photo"],[data-action="undo"]'))control.disabled=busy;
}
function saved(text='已儲存'){ $('#save-state').textContent=text; }
function notice(text,opts={}){
 const n=$('#notice');n.hidden=false;n.className='notice'+(opts.error?' error':'');
 n.innerHTML='<span>'+esc(text)+'</span>'+(opts.undo?'<button data-action="undo">復原</button>':'')+(opts.retry?'<button data-action="'+esc(opts.retry)+'">再試一次</button>':'')+'<button class="dismiss" data-action="dismiss" aria-label="關閉訊息">×</button>';
}
function commit(change,options={}){
 const queued=pendingSaves>0;
 pendingSaves++;saved('儲存中…');syncSaveControls();
 const job=async()=>{
  const before=clone(state),beforeRoute={...route},next=clone(state);change(next);
  await writeState(next);state=next;
  if(options.undo){undoState={state:before,route:beforeRoute};notice(options.undo,{undo:true});}else{$('#notice').hidden=true;undoState=null;}
  return next;
 };
 // Start the first transaction in this input event; later writes keep their order.
 const writing=queued?saveQueue.then(job,job):job();
 saveQueue=writing.then(next=>{pendingSaves--;syncSaveControls();saved(pendingSaves?'儲存中…':'已儲存');return next;},error=>{pendingSaves--;syncSaveControls();saved(pendingSaves?'儲存中…':'尚未儲存');throw error;});
 return saveQueue;
}
function changeProject(id,change,options={}){return commit(s=>{const p=s.projects.find(x=>x.id===id);if(!p)throw new Error('案件已移除');change(p);p.sample=false;p.updatedAt=iso();},options);}
function readRoute(){const p=new URLSearchParams(location.hash.slice(1));return {id:p.get('id')||'',tab:['photos','feedback','delivery'].includes(p.get('tab'))?p.get('tab'):'photos',q:p.get('q')||'',scope:['active','done','all','archived'].includes(p.get('scope'))?p.get('scope'):'active',sort:p.get('sort')==='recent'?'recent':'due'};}
function saveRoute(replace=false){const p=new URLSearchParams();for(const [k,v] of Object.entries(route)){if(v&&(k!=='tab'||v!=='photos')&&(k!=='scope'||v!=='active')&&(k!=='sort'||v!=='due'))p.set(k,v);}history[replace?'replaceState':'pushState']({},'',location.pathname+location.search+(p.size?'#'+p:''));}
function navigate(change,replace=false){route={...route,...change};saveRoute(replace);render();}
function filtered(){const q=route.q.toLocaleLowerCase();return state.projects.filter(p=>(route.scope==='archived'?p.archived:!p.archived)&&(route.scope==='active'?p.stage!=='已交付':route.scope==='done'?p.stage==='已交付':true)&&(!q||(p.title+' '+p.client+' '+p.notes).toLocaleLowerCase().includes(q))).sort((a,b)=>route.sort==='recent'?String(b.updatedAt).localeCompare(String(a.updatedAt)):String(a.due||'9999').localeCompare(String(b.due||'9999')));}
function selected(){return state.projects.find(p=>p.id===route.id)||filtered()[0]||null;}
function dueLabel(d){if(!d)return '未排交付';const t=new Date();t.setHours(0,0,0,0);const delta=Math.round((new Date(d+'T00:00:00')-t)/86400000);return delta===0?'今天交付':delta===1?'明天交付':delta<0?'逾期 '+(-delta)+' 天':'交付';}
function empty(title,text,button=''){return '<div class="empty"><div class="empty-symbol" aria-hidden="true">◧</div><h2>'+esc(title)+'</h2><p>'+esc(text)+'</p>'+button+'</div>';}
function render(){
 const p=selected(),rows=filtered();document.body.classList.toggle('detail-open',!!route.id&&!!p);
 if($('#search').value!==route.q)$('#search').value=route.q;$('#scope').value=route.scope;
 $('#sort').textContent=route.sort==='due'?'日期 ↑':'最近 ↓';$('#sort').setAttribute('aria-label',route.sort==='due'?'目前依交付日期排序，切換為最近更新':'目前依最近更新排序，切換為交付日期');
 $('#sort').hidden=!!route.q;$('#clear-search').hidden=!route.q;
 $('#project-count').textContent=rows.length+' 件';
 $('#list-notice').textContent='';
 $('#project-list').innerHTML=rows.length?rows.map(x=>{const count=x.feedback.filter(f=>!f.done).length,im=x.photos[0];return '<button class="project-row '+(p?.id===x.id?'selected':'')+'" data-action="open-project" data-id="'+esc(x.id)+'" aria-current="'+(p?.id===x.id)+'"><span>'+(im?'<img class="cover" src="'+esc(im.src)+'" alt="">':'<span class="cover placeholder" aria-hidden="true">◧</span>')+'</span><span class="project-info"><span class="project-title">'+esc(x.title)+'</span><span class="project-client muted">'+esc(x.client)+'</span><span class="project-bottom"><span class="state">'+esc(x.stage)+'</span>'+(count?'<span class="feedback-count">'+count+' 則待處理</span>':'')+'</span></span><span class="row-date"><strong>'+esc(shortDate(x.due))+'</strong><span class="muted">'+esc(x.stage==='已交付'?'已交付':dueLabel(x.due))+'</span></span></button>';}).join(''):route.q?'':empty(route.scope==='archived'?'目前沒有封存案件':'從第一個案件開始','把客戶、交付日期和這次要做的事記在一起。','<button class="primary" data-action="new-project">新增案件</button>');
 if(!p){$('#detail-pane').innerHTML=route.q?empty('沒有符合的案件',''):empty('每份作品，都有一個位置。','新增案件，開始整理照片、交付與客戶回饋。','<button class="primary" data-action="new-project">新增案件</button>');syncSaveControls();return;}
 const count=p.feedback.filter(x=>!x.done).length;
 const tabs=[['photos','照片',p.photos.length],['feedback','回饋',count],['delivery','交付',p.deliveries.length]];
 $('#detail-pane').innerHTML='<div class="detail-top"><button class="mobile-back" data-action="back" aria-label="返回案件" title="返回案件">←</button><button class="detail-client muted quiet" data-action="edit-project" title="'+esc(p.client)+'"><span>'+esc(p.client)+'</span></button><details class="menu"><summary aria-label="案件選單" title="案件選單"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="12" r="2"/></svg></summary><div class="menu-content"><button data-action="edit-project">編輯案件</button><button data-action="archive">'+(p.archived?'移出封存':'封存案件')+'</button></div></details></div><h2 class="detail-title"><button class="title-button" data-action="edit-project" title="編輯案件"><span>'+esc(p.title)+'</span></button></h2><div class="detail-meta"><button class="due-button" data-action="edit-project" aria-label="編輯交付日期"><strong>'+esc(dateText(p.due))+'</strong> 交付</button><label><span class="sr-only">案件進度</span><select class="stage-select" id="stage-select" aria-label="案件進度">'+stages.map(s=>'<option'+(s===p.stage?' selected':'')+'>'+s+'</option>').join('')+'</select></label>'+(p.notes?'<details class="project-notes"><summary>案件筆記</summary><p class="detail-note">'+esc(p.notes)+'</p></details>':'')+(p.sample?'<span class="muted small">範例</span>':'')+'</div>'+'<nav class="tabs" role="tablist" aria-label="案件內容">'+tabs.map(([id,label,n])=>'<button id="tab-'+id+'" role="tab" aria-controls="tab-content" aria-selected="'+(route.tab===id)+'" tabindex="'+(route.tab===id?'0':'-1')+'" data-action="tab" data-id="'+id+'">'+label+'<span class="tab-count '+(id==='feedback'&&n?'attention':'')+'">'+n+'</span></button>').join('')+'</nav><div id="tab-content" role="tabpanel" aria-labelledby="tab-'+route.tab+'">'+(route.tab==='photos'?photosView(p):route.tab==='feedback'?feedbackView(p):deliveriesView(p))+'</div>';
 syncSaveControls();
}
function photosView(p){
 const next=p.feedback.find(f=>!f.done);
 return '<div class="section-tools"><button id="upload-photos" data-action="upload">＋ 加入照片</button><button class="primary" data-action="new-delivery">整理交付 →</button></div>'+(p.photos.length?'<div class="photo-grid">'+p.photos.map((im,i)=>{const count=p.feedback.filter(f=>f.photoId===im.id&&!f.done).length;return '<article class="photo-card"><button class="photo-open" data-action="photo" data-id="'+esc(im.id)+'" aria-label="開啟照片 '+esc(im.name)+'"><img src="'+esc(im.src)+'" alt="'+esc(im.name)+'"><span class="photo-index">'+String(i+1).padStart(2,'0')+'</span></button><div class="photo-caption"><div><p class="photo-filename">'+esc(im.name)+'</p><p class="photo-size">'+bytes(im.bytes)+'</p></div>'+(count?'<button class="photo-comment" data-action="photo" data-id="'+esc(im.id)+'">'+count+' 則回饋</button>':'')+'</div></article>';}).join('')+'</div>':empty('加入這次拍攝的照片','選擇 JPEG、PNG 或 WebP，之後可下載原檔或整理成交付頁。','<button class="primary" data-action="upload">選擇照片</button>'))+(next?'<div class="work-note">'+feedbackItem(p,next)+'</div>':'');
}
function feedbackItem(p,f){
 const has=p.photos.some(im=>im.id===f.photoId);
 return '<article class="feedback-item '+(f.done?'resolved':'')+'" data-feedback="'+esc(f.id)+'"><div class="feedback-head"><strong>'+esc(f.author)+'</strong>'+(f.done?'<span class="resolved-label">✓ 已處理</span>':'')+'<time datetime="'+esc(f.createdAt)+'">'+shortDate(f.createdAt)+'</time></div>'+(f.photoName?(has?'<button class="feedback-source" data-action="photo" data-id="'+esc(f.photoId)+'">'+esc(f.photoName)+' ↗</button>':'<span class="file-chip">'+esc(f.photoName)+'</span>'):'')+'<p>'+esc(f.text)+'</p><div class="feedback-actions"><button data-action="toggle-feedback" data-id="'+esc(f.id)+'">'+(f.done?'重新開啟':'✓ 標記已處理')+'</button><button class="quiet" data-action="edit-feedback" data-id="'+esc(f.id)+'">編輯</button></div></article>';
}
function feedbackView(p){
 const rows=p.feedback.filter(f=>showResolved||!f.done);
 return '<div class="section-tools"><label class="check-label"><input id="show-resolved" type="checkbox"'+(showResolved?' checked':'')+'>顯示已處理</label><button id="add-feedback" class="primary" data-action="new-feedback">＋ 記錄回饋</button></div>'+(rows.length?'<div class="feedback-list">'+rows.map(f=>feedbackItem(p,f)).join('')+'</div>':empty(p.feedback.length?'回饋都處理好了':'還沒有客戶回饋',p.feedback.length?'新的修改需求，可以隨時加進來。':'把訊息中的修改需求記下來，也可以對應到一張照片。','<button data-action="new-feedback">記錄回饋</button>'));
}
function deliveriesView(p){
 return '<div class="section-tools"><span class="muted small">'+p.deliveries.length+' 次交付紀錄</span><button class="primary" data-action="new-delivery">＋ 整理交付</button></div>'+(p.deliveries.length?p.deliveries.map(d=>'<article class="delivery-card"><div class="delivery-title-line"><h3>'+esc(d.title)+'</h3><span class="badge '+(d.deliveredAt?'':'pending')+'">'+(d.deliveredAt?'✓ '+shortDate(d.deliveredAt)+' 已交付':'待交付')+'</span></div>'+(d.notes?'<p class="delivery-note">'+esc(d.notes)+'</p>':'')+(d.link?'<a class="delivery-link" href="'+esc(d.link)+'" target="_blank" rel="noopener">開啟交付連結 ↗</a>':'')+'<div class="delivery-files">'+d.photos.map(im=>'<span class="file-chip">'+esc(im.name)+'</span>').join('')+'</div><div class="delivery-actions"><button class="primary" data-action="download-delivery" data-id="'+esc(d.id)+'">↓ 下載交付頁</button><button data-action="mark-delivered" data-id="'+esc(d.id)+'">'+(d.deliveredAt?'改回待交付':'標記已交付')+'</button><button class="quiet" data-action="edit-delivery" data-id="'+esc(d.id)+'">編輯</button></div></article>').join(''):empty('把準備好的作品，整理成一次交付。','選擇照片，附上交付說明或雲端連結，下載一份可開啟的交付頁。','<button data-action="new-delivery">整理第一份交付</button>'));
}
function draftLoad(key){try{return JSON.parse(sessionStorage.getItem('lightbox-photo-refinement-1-draft-'+key)||'null');}catch{return null;}}
function draftSave(key,form){const v=Object.fromEntries(new FormData(form));if(form.elements.photos)v.photos=new FormData(form).getAll('photos');try{sessionStorage.setItem('lightbox-photo-refinement-1-draft-'+key,JSON.stringify(v));}catch{}}
function draftClear(key){try{sessionStorage.removeItem('lightbox-photo-refinement-1-draft-'+key);}catch{}}
function closeForm(){ $('#form-dialog').close();if(formReturn?.isConnected)formReturn.focus();else $('#new-project').focus(); }
function showForm(title,fields,onSave,key,saveLabel='儲存'){
 formReturn=document.activeElement;const dialog=$('#form-dialog');
 $('#form-shell').innerHTML='<form id="active-form"><div class="dialog-head"><h2 id="form-title">'+esc(title)+'</h2><button type="button" class="icon-button" data-action="close-form" aria-label="關閉">×</button></div><div class="form-body">'+fields+'</div><div class="dialog-footer"><p class="form-status" role="status"></p><button type="button" data-action="close-form">取消</button><button id="form-save" class="primary" type="submit">'+saveLabel+'</button></div></form>';
 const form=$('#active-form'),draft=draftLoad(key);if(draft){for(const el of form.elements){if(!el.name||draft[el.name]===undefined)continue;if(el.type==='checkbox')el.checked=Array.isArray(draft[el.name])?draft[el.name].includes(el.value):draft[el.name]===el.value;else el.value=draft[el.name];}}
 let composing=false;
 form.addEventListener('compositionstart',()=>composing=true);form.addEventListener('compositionend',()=>composing=false);
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||composing))e.preventDefault();});
 form.addEventListener('input',()=>draftSave(key,form));form.addEventListener('change',()=>draftSave(key,form));
 form.addEventListener('submit',async e=>{e.preventDefault();if(composing)return;const button=$('#form-save'),status=$('.form-status',form);if(button.disabled)return;button.disabled=true;status.textContent='儲存中…';try{await onSave(new FormData(form));draftClear(key);dialog.close();if(formReturn?.isConnected)formReturn.focus();else ($('#detail-pane .tabs button[aria-selected=true]')||$('#new-project')).focus();}catch(err){status.textContent='儲存失敗：'+err.message+'。內容已保留，請再試一次。';button.disabled=false;button.textContent='再試一次';}});
 dialog.showModal();const field=$('input:not([type=checkbox]),textarea,select',form);(field||$('#form-save')).focus();
}
function projectForm(id){
 const p=state.projects.find(x=>x.id===id)||{title:'',client:'',due:'',stage:'待拍攝',notes:''};
 const fields='<label>案件名稱<input name="title" required value="'+esc(p.title)+'" placeholder="例如：海邊的週年紀念"></label><label>客戶<input name="client" required value="'+esc(p.client)+'" placeholder="姓名或品牌"></label><div class="field-pair"><label>交付日期<input name="due" type="date" value="'+esc(p.due)+'"></label><label>進度<select name="stage" aria-label="進度">'+stages.map(s=>'<option'+(s===p.stage?' selected':'')+'>'+s+'</option>').join('')+'</select></label></div><label>案件筆記<textarea name="notes" aria-label="案件筆記" placeholder="拍攝安排、交付規格或其他提醒">'+esc(p.notes)+'</textarea></label>';
 showForm(id?'編輯案件':'新增案件',fields,async fd=>{const data={title:fd.get('title').trim(),client:fd.get('client').trim(),due:fd.get('due'),stage:fd.get('stage'),notes:fd.get('notes')};if(!data.title||!data.client)throw new Error('請填寫案件名稱與客戶');let newId=id;if(id)await changeProject(id,x=>Object.assign(x,data));else{newId=uid();await commit(s=>s.projects.push({id:newId,...data,sample:false,archived:false,updatedAt:iso(),photos:[],feedback:[],deliveries:[]}));}navigate({id:newId,q:id?route.q:'',scope:data.stage==='已交付'?'done':'active',tab:route.tab||'photos'});},'project-'+(id||'new'));
}
function feedbackForm(id,photoId=''){
 const p=selected();if(!p)return;const f=p.feedback.find(x=>x.id===id)||{author:p.client,text:'',photoId};const fields='<label>客戶<input name="author" required value="'+esc(f.author)+'"></label><label>對應照片<select name="photoId" aria-label="對應照片"><option value="">整個案件</option>'+p.photos.map(im=>'<option value="'+esc(im.id)+'"'+(im.id===f.photoId?' selected':'')+'>'+esc(im.name)+'</option>').join('')+'</select></label><label>回饋內容<textarea name="text" aria-label="回饋內容" required placeholder="例如：請把背景調亮，保留人物膚色。">'+esc(f.text)+'</textarea></label>';
 if($('#photo-dialog').open)$('#photo-dialog').close();
 showForm(id?'編輯回饋':'記錄客戶回饋',fields,async fd=>{const text=fd.get('text').trim(),author=fd.get('author').trim(),pid=fd.get('photoId');if(!text||!author)throw new Error('請填寫客戶與回饋內容');const data={text,author,photoId:pid,photoName:p.photos.find(x=>x.id===pid)?.name||''};await changeProject(p.id,x=>{if(id)Object.assign(x.feedback.find(y=>y.id===id),data);else x.feedback.push({id:uid(),...data,done:false,createdAt:iso()});});navigate({id:p.id,tab:'feedback'});},'feedback-'+p.id+'-'+(id||'new'));
}
function deliveryForm(id){
 const p=selected();if(!p)return;const d=p.deliveries.find(x=>x.id===id)||{title:'照片交付 · '+(p.deliveries.length+1),notes:'',link:'',photos:p.photos};
 const available=[...p.photos];for(const im of d.photos)if(!available.some(x=>x.id===im.id))available.push(im);
 const fields='<label>交付名稱<input name="title" required value="'+esc(d.title)+'"></label><label>交付連結（選填）<input name="link" type="url" value="'+esc(d.link)+'" placeholder="https://"></label><label>交付說明<textarea name="notes" aria-label="交付說明" placeholder="照片用途、下載方式或後續提醒">'+esc(d.notes)+'</textarea></label><div><p class="small" style="margin-bottom:8px">交付照片</p><div class="photo-choices">'+(available.length?available.map(im=>'<label class="choice"><input type="checkbox" name="photos" value="'+esc(im.id)+'"'+(d.photos.some(x=>x.id===im.id)?' checked':'')+'><img src="'+esc(im.src)+'" alt=""><span>'+esc(im.name)+'</span></label>').join(''):'<p class="hint">還沒有照片，可以先填寫雲端交付連結。</p>')+'</div></div>';
 showForm(id?'編輯交付':'整理交付',fields,async fd=>{const ids=fd.getAll('photos'),link=fd.get('link').trim(),title=fd.get('title').trim();if(!title)throw new Error('請填寫交付名稱');if(!ids.length&&!link)throw new Error('請選擇至少一張照片，或填寫交付連結');if(link&&!['http:','https:'].includes(new URL(link).protocol))throw new Error('請使用 http 或 https 連結');const data={title,link,notes:fd.get('notes'),photos:clone(available.filter(im=>ids.includes(im.id)))};await changeProject(p.id,x=>{if(id)Object.assign(x.deliveries.find(y=>y.id===id),data);else x.deliveries.push({id:uid(),...data,createdAt:iso(),deliveredAt:null});});navigate({id:p.id,tab:'delivery'});},'delivery-'+p.id+'-'+(id||'new'),'儲存交付');
}
function showPhoto(id){
 const p=selected(),im=p?.photos.find(x=>x.id===id);if(!im)return;viewerId=id;
 $('#photo-shell').innerHTML='<div class="dialog-head"><h2 id="photo-title">'+esc(im.name)+'</h2><button class="icon-button" data-action="close-photo" aria-label="關閉照片">×</button></div><div class="viewer-layout"><div class="viewer-image"><img src="'+esc(im.src)+'" alt="'+esc(im.name)+'"></div><div class="viewer-side"><h3>客戶回饋</h3>'+(p.feedback.filter(f=>f.photoId===id).map(f=>feedbackItem(p,f)).join('')||'<p class="viewer-note">這張照片還沒有回饋。</p>')+'<button data-action="new-feedback" data-id="'+esc(id)+'">＋ 記錄回饋</button><div class="viewer-actions"><button data-action="download-photo" data-id="'+esc(id)+'">↓ 下載原檔</button><button class="quiet danger" data-action="remove-photo" data-id="'+esc(id)+'">移除照片</button></div></div></div>';
 if(!$('#photo-dialog').open)$('#photo-dialog').showModal();
}
function asDataURL(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(file);});}
async function materializePhoto(im){if(im.src.startsWith('data:'))return clone(im);const response=await fetch(im.src);if(!response.ok)throw new Error('無法讀取 '+im.name);const blob=await response.blob();return {...im,src:await asDataURL(blob),bytes:blob.size};}
async function upload(files,id){pendingUpload={files,id};saved('正在加入照片…');try{const list=[];for(const f of files){if(!['image/jpeg','image/png','image/webp'].includes(f.type))throw new Error(f.name+' 請使用 JPEG、PNG 或 WebP');list.push({id:uid(),name:f.name,type:f.type,bytes:f.size,src:await asDataURL(f),addedAt:iso()});}await changeProject(id,p=>p.photos.push(...list));pendingUpload=null;$('#photo-input').value='';render();$('#upload-photos')?.focus();}catch(e){saved('尚未儲存');notice('照片尚未儲存：'+e.message,{error:true,retry:'retry-upload'});}}
function download(name,blob){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
async function exportBackup(){await saveQueue.catch(()=>{});saved('準備備份…');const data=clone(state);for(const p of data.projects){p.photos=await Promise.all(p.photos.map(materializePhoto));for(const d of p.deliveries)d.photos=await Promise.all(d.photos.map(materializePhoto));}download('光盒備份-'+iso().slice(0,10)+'.json',new Blob([JSON.stringify({app:'lightbox',version:1,exportedAt:iso(),...data},null,2)],{type:'application/json'}));saved('備份已產生');}
async function exportDelivery(id){const p=selected(),d=p.deliveries.find(x=>x.id===id);saved('準備交付頁…');const photos=await Promise.all(d.photos.map(materializePhoto));const html='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(p.title)+' — '+esc(d.title)+'</title><style>:root{--serif:"Noto Serif CJK TC","Songti TC",PMingLiU,Georgia,serif;--sans:"Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif}*{box-sizing:border-box}body{margin:0;background:#f3f1e9;color:#25332b;font:16px/1.75 var(--sans)}main{max-width:1080px;margin:auto;padding:40px 24px}h1{font:600 32px/1.4 var(--serif);overflow-wrap:anywhere}h2{font:600 21px/1.5 var(--serif);overflow-wrap:anywhere}p{white-space:pre-wrap;overflow-wrap:anywhere}.photos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:28px}figure{margin:0}img{width:100%;height:300px;object-fit:contain;background:#e8e9df}figcaption{overflow-wrap:anywhere;margin:8px 0}a{display:inline-block;color:#25332b;padding:8px 12px;border:1px solid #809277;border-radius:4px}header{border-bottom:1px solid #bcc5b6;margin-bottom:28px;padding-bottom:22px}.label{font-size:14px;color:#59675a}a{min-height:44px}header>p{max-width:52em}@media(max-width:600px){main{padding:24px 20px}h1{font-size:26px}h2{font-size:20px}.photos{gap:30px}figcaption{font-size:15px}}</style><main><header><p class="label">'+esc(p.client)+'</p><h1>'+esc(p.title)+'</h1><h2>'+esc(d.title)+'</h2>'+(d.notes?'<p>'+esc(d.notes)+'</p>':'')+(d.link?'<a href="'+esc(d.link)+'" target="_blank" rel="noopener">開啟交付連結 ↗</a>':'')+'<p class="label">'+photos.length+' 張照片 · '+esc(d.deliveredAt?'交付紀錄：'+d.deliveredAt.slice(0,10):'準備交付')+'</p></header><section class="photos">'+photos.map(im=>'<figure><img src="'+esc(im.src)+'" alt="'+esc(im.name)+'"><figcaption>'+esc(im.name)+' · '+bytes(im.bytes)+'</figcaption><a href="'+esc(im.src)+'" download="'+esc(im.name)+'">下載原檔</a></figure>').join('')+'</section></main></html>';download(p.title+'-'+d.title+'.html',new Blob([html],{type:'text/html;charset=utf-8'}));saved('交付頁已產生');}
async function importBackup(file){const data=JSON.parse(await file.text());if(data.app!=='lightbox'||!Array.isArray(data.projects)||data.projects.some(p=>!p.id||typeof p.title!=='string'||typeof p.client!=='string'||!Array.isArray(p.photos)||!Array.isArray(p.feedback)||!Array.isArray(p.deliveries)))throw new Error('請選擇由光盒匯出的 JSON 備份');const n=data.projects.length;showForm('匯入備份','<p>加入 '+n+' 件案件。相同案件會以這份備份更新。</p>',async()=>{await commit(s=>{for(const p of data.projects){const i=s.projects.findIndex(x=>x.id===p.id);if(i<0)s.projects.push(p);else s.projects[i]=p;}},{undo:'已匯入 '+n+' 件案件'});navigate({id:'',q:'',scope:'all'});},'import','匯入 '+n+' 件');}
async function action(name,id,element){
 const p=selected();
 if(name==='new-project')projectForm();
 else if(name==='open-project'){listScroll=scrollY;navigate({id,tab:'photos'});window.scrollTo(0,0);}
 else if(name==='back'){navigate({id:''});window.scrollTo(0,listScroll);$('.project-row[data-id="'+p?.id+'"]')?.focus({preventScroll:true});}
 else if(name==='clear-search'){navigate({q:''},true);$('#search').focus();}
 else if(name==='edit-project')projectForm(p.id);
 else if(name==='tab'){navigate({id:p.id,tab:id});$('#tab-'+id)?.focus({preventScroll:true});}
 else if(name==='upload'){$('#photo-input').dataset.project=p.id;$('#photo-input').click();}
 else if(name==='photo')showPhoto(id);
 else if(name==='new-feedback')feedbackForm(null,id);
 else if(name==='edit-feedback')feedbackForm(id);
 else if(name==='toggle-feedback'){const isViewer=$('#photo-dialog').open;await changeProject(p.id,x=>{const f=x.feedback.find(y=>y.id===id);f.done=!f.done;});render();if(isViewer){showPhoto(viewerId);$('#photo-shell [data-action="toggle-feedback"][data-id="'+id+'"]')?.focus();}else{$('[data-action="toggle-feedback"]')?.focus()||$('#add-feedback')?.focus();}}
 else if(name==='new-delivery')deliveryForm();
 else if(name==='edit-delivery')deliveryForm(id);
 else if(name==='mark-delivered'){await changeProject(p.id,x=>{const d=x.deliveries.find(y=>y.id===id);d.deliveredAt=d.deliveredAt?null:iso();});render();$('[data-action="mark-delivered"][data-id="'+id+'"]')?.focus();}
 else if(name==='archive'){const archived=!p.archived;await changeProject(p.id,x=>x.archived=archived,{undo:archived?'已封存「'+p.title+'」':'已移出封存「'+p.title+'」'});navigate({id:''});$('#notice [data-action="undo"]')?.focus();}
 else if(name==='remove-photo'){await changeProject(p.id,x=>x.photos=x.photos.filter(im=>im.id!==id),{undo:'已移除照片；已整理的交付保留原檔'});$('#photo-dialog').close();render();$('#notice [data-action="undo"]').focus();}
 else if(name==='download-photo'){const im=await materializePhoto(p.photos.find(x=>x.id===id));download(im.name,await (await fetch(im.src)).blob());}
 else if(name==='download-delivery')await exportDelivery(id);
 else if(name==='export')await exportBackup();
 else if(name==='import')$('#import-input').click();
 else if(name==='clean-samples'){const n=state.projects.filter(x=>x.sample).length;if(!n){notice('沒有未修改的範例可清除');return;}showForm('清除未修改範例','<p>清除 '+n+' 件未修改的範例。你新增或修改過的案件會保留。</p>',async()=>{await commit(s=>s.projects=s.projects.filter(x=>!x.sample),{undo:'已清除 '+n+' 件未修改範例'});navigate({id:'',q:'',scope:'all'});},'clean','清除 '+n+' 件');}
 else if(name==='undo'&&undoState){const previous=undoState;await writeState(previous.state);state=previous.state;route=previous.route;undoState=null;saved();saveRoute(true);render();notice('已復原');}
 else if(name==='close-form')closeForm();
 else if(name==='close-photo'){$('#photo-dialog').close();$('[data-action="photo"][data-id="'+viewerId+'"]')?.focus();}
 else if(name==='dismiss')$('#notice').hidden=true;
 else if(name==='retry-upload'&&pendingUpload)await upload(pendingUpload.files,pendingUpload.id);
 else if(name==='retry-open')await boot();
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-action]');if(button){if(button.closest('.menu'))button.closest('.menu').open=false;Promise.resolve(action(button.dataset.action,button.dataset.id,button)).catch(err=>{saved('尚未完成');notice(err.message,{error:true});});}for(const menu of $$('details.menu[open]'))if(!menu.contains(e.target))menu.open=false;});
$('#new-project').addEventListener('click',()=>projectForm());
$('.brand').addEventListener('click',e=>{e.preventDefault();navigate({id:''});});
$('#search').addEventListener('input',e=>{route.q=e.target.value;route.id='';saveRoute(true);render();});
$('#search').addEventListener('keydown',e=>{if(e.key==='Escape'&&route.q){e.preventDefault();navigate({q:''},true);$('#search').focus();}});
$('#scope').addEventListener('change',e=>navigate({scope:e.target.value,id:''}));
$('#sort').addEventListener('click',()=>navigate({sort:route.sort==='due'?'recent':'due'},true));
document.addEventListener('change',e=>{
 if(e.target.id==='stage-select'){const p=selected(),stage=e.target.value;changeProject(p.id,x=>x.stage=stage).then(()=>{if(stage==='已交付')route.scope='done';else if(route.scope==='done')route.scope='active';saveRoute(true);render();$('#stage-select')?.focus();}).catch(err=>{render();$('#stage-select')?.focus();notice('進度尚未儲存：'+err.message,{error:true});});}
 if(e.target.id==='show-resolved'){showResolved=e.target.checked;render();$('#show-resolved')?.focus();}
});
$('#photo-input').addEventListener('change',e=>{if(e.target.files.length)upload([...e.target.files],e.target.dataset.project);});
$('#import-input').addEventListener('change',e=>{if(e.target.files[0])importBackup(e.target.files[0]).catch(err=>notice(err.message,{error:true}));e.target.value='';});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const m of $$('details[open]'))m.open=false;const t=e.target.closest('[role=tab]');if(t&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const tabs=['photos','feedback','delivery'];let i=tabs.indexOf(route.tab);i=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;navigate({id:selected().id,tab:tabs[i]});$('#tab-'+tabs[i]).focus();}});
window.addEventListener('popstate',()=>{route=readRoute();render();});
window.addEventListener('hashchange',()=>{if(location.hash==='#project-list')return;route=readRoute();render();});
async function boot(){
 try{db=await openDB();state=await readState();if(!state){state=seed();await writeState(state);}route=readRoute();render();saved('此裝置');if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.warn('離線快取未啟用',e.message));}
 catch(e){$('#detail-pane').innerHTML=empty('交件簿尚未開啟',e.message,'<button data-action="retry-open">再試一次</button>');notice('無法開啟儲存空間：'+e.message,{error:true,retry:'retry-open'});}
}
boot();
