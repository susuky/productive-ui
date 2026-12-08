const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const KEY='borrow-room-evolution-243';
const today=()=>new Date().toISOString().slice(0,10);
const dateLabel=s=>s?Number(s.slice(5,7))+'/'+Number(s.slice(8,10)):'';
const afterDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
let state,notice='',noticeTool=null,isError=false,activeForm=null,imported=null;
const clone=v=>structuredClone(v);
const editor=$('#editor'),detailDialog=$('#detail-dialog');
const filterDefs=[['all','全部'],['loan','借用中'],['available','可借'],['hold','待領取'],['maintenance','保養']];
function kind(t){return t.condition==='maintenance'?'maintenance':t.loan?'loan':t.queue.length?'hold':'available'}
function stateText(t){return t.condition==='maintenance'?'保養中':t.loan?(t.loan.due<today()?'已逾期':'借用中'):t.queue.length?'已保留':'可借用'}
function draftKey(mode,id,reservationId){return mode+':'+(id||'new')+(reservationId?':'+reservationId:'')}
function hasDraft(id){return Object.values(state.drafts).some(d=>d.toolId===id)}
function pendingLabel(id){
 const labels={reserve:'預約',lend:'借出',return:'歸還',edit:'工具更正','loan-edit':'借用更正','reservation-edit':'預約更正'};
 return [...new Set(Object.values(state.drafts).filter(d=>d.toolId===id).map(d=>labels[d.mode]||'輸入'))].join('、')+'待完成';
}
function currentContact(loan){
 const location=loan.location.replace(/\s/g,'').toLocaleLowerCase();
 return loan.contact.split(/\s*[·｜|]\s*/).filter(part=>part.trim()&&!location.includes(part.replace(/\s/g,'').toLocaleLowerCase())).join(' · ');
}
function loanSummary(loan,overdue){
 const contact=loan.contact;
 return '<dl class="loan-facts"><div><dt>工具所在地</dt><dd>'+esc(loan.location)+'</dd></div>'+(contact?'<div><dt>聯絡方式</dt><dd>'+esc(contact)+'</dd></div>':'')+'</dl><span class="due '+(overdue?'overdue':'')+'">'+dateLabel(loan.started)+' 借出 → '+dateLabel(loan.due)+' 歸還'+(overdue?' · 逾期'+Math.ceil((Date.parse(today())-Date.parse(loan.due))/86400000)+'天':'')+'</span>'+(loan.note?'<div class="loan-note"><h3>這次借用</h3><p>'+esc(loan.note)+'</p></div>':'');
}

function viewTools(){const q=state.prefs.query.trim().toLocaleLowerCase();return state.tools.filter(t=>(state.prefs.filter==='all'||kind(t)===state.prefs.filter)&&(!q||[t.id,t.name,t.category,t.home,t.location,t.loan?.person,t.loan?.location,t.loan?.contact,...t.queue.map(q=>q.person)].join(' ').toLocaleLowerCase().includes(q)))}
function persist(next){try{localStorage.setItem(KEY,JSON.stringify(next));state=next;updateStorage();return true}catch(e){if(activeForm){setFormStatus('儲存失敗，請重試。',true)}else{notice='儲存失敗，請重試。';isError=true;renderNotice()}return false}}
function updateStorage(){const text=(navigator.onLine?'':'離線 · ')+'儲存於此裝置';if($('#storage-status').textContent!==text)$('#storage-status').textContent=text}
function prefs(update){const next={...state,prefs:{...state.prefs,...update}};try{localStorage.setItem(KEY,JSON.stringify(next))}catch{}state=next}
function renderNotice(){const box=$('#notice');box.hidden=!notice&&!state.undo;box.classList.toggle('error',isError);$('#notice-message').textContent=notice||state.undo?.description||'';$('#undo').hidden=!state.undo}
function detailFeedback(t){if(!matchMedia('(max-width:1000px)').matches)return '<span class="state-label">'+stateText(t)+'</span>';const message=noticeTool===t.id?notice:state.undo?.toolId===t.id?state.undo.description:'';return message?'<span class="detail-feedback"><span role="status">'+esc(message)+'</span>'+(state.undo?.toolId===t.id?'<button data-undo aria-label="'+esc(message)+'，復原上一步">復原</button>':'')+'</span>':'<span class="state-label">'+stateText(t)+'</span>'}
function toolName(name){
 const match=String(name).match(/^([\s\S]*?)([（(]含[\s\S]*[）)])$/);
 const core=match?match[1]:String(name);
 return '<span class="tool-core">'+esc(core).split(' · ').map(part=>'<span class="tool-name-part">'+part+'</span>').join(' · ')+'</span>'+(match?'<span class="tool-accessories">'+esc(match[2])+'</span>':'');
}
function toolSymbol(t){
 const name=t.name,shape=/電鑽/.test(name)?'<path d="M12 20h43l9 9v17H24V32H12zM57 25h19v12H64M77 27h13v8H77M31 46v23H16V42M17 69h28M37 24v13M46 24v13"/>':/鋁梯/.test(name)?'<path d="M25 70 38 9h25l13 61M31 56h38M34 43h32M37 30h26M40 17h20M21 70h13M68 70h13"/>':/清洗/.test(name)?'<path d="M27 60V25h32v35M31 25V12h25v13M34 36h19M34 44h19M59 34c28-28 31 3 15 14L63 58M74 48l11 15M84 61l7 8"/><circle cx="29" cy="66" r="7"/><circle cx="60" cy="66" r="7"/>':/推車/.test(name)?'<path d="M29 60V13h13M29 21h8v33h39v8H29M29 62l-6 5M62 62l6 5"/><circle cx="26" cy="68" r="7"/><circle cx="70" cy="68" r="7"/>':/砂磨/.test(name)?'<path d="M18 51h64v12H18zM25 50V31l15-9h19l13 12v16M40 23V13h18v10M27 39h42M74 34h13v15H75"/>':/修枝/.test(name)?'<path d="m39 44 32-31c5-5 12-5 17-3L53 47M47 45 24 16c-4-5-11-5-16-3l30 35M40 48c-7 2-15 15-11 20s15-4 18-12M50 48c7 2 15 15 11 20s-15-4-18-12"/><circle cx="44" cy="45" r="5"/>':/水平/.test(name)?'<path d="M28 21h38v39H28zM28 21l10-10h29l9 10v39H66M47 21v39M19 42H8M86 42h9M47 10V4M47 69v7"/><circle cx="47" cy="40" r="9"/>':/扳手/.test(name)?'<path d="M12 24c-4-10 2-18 11-19l-3 12 10 5 10-8c2 10-4 18-15 20L16 70 6 67l13-37M10 56l9 3M12 49l9 3M15 42l9 3M52 49h9v19h-9zM68 49h9v19h-9zM83 49h9v19h-9z"/>':/工作台/.test(name)?'<path d="M9 20h82v13H9zM22 33l48 38M79 33 32 71M22 71h18M62 71h18M30 12v15M70 12v15M17 26h10M73 26h10M47 20v13"/>':'<path d="M14 27h72v39H14zM14 39h72M36 27V15h28v12M43 15v-3h14v3M44 37h12v8H44M25 49v9M33 49v9M69 49v9"/>';
 return '<svg class="tool-silhouette" viewBox="0 0 100 80" aria-hidden="true">'+shape+'</svg>';
}
function toolImage(t){return t.photo?.dataURL?'<img src="'+esc(t.photo.dataURL)+'" alt="">':toolSymbol(t);}
function openToolPhoto(t){
 if(!t?.photo)return;const photo=t.photo,dialog=$('#tool-photo-dialog');
 $('#tool-photo-title').textContent=photo.name;$('#tool-photo-image').src=photo.dataURL;$('#tool-photo-image').alt=t.name;
 $('#tool-photo-meta').textContent=photo.width+' × '+photo.height+' · '+photo.size.toLocaleString()+' bytes';
 $('#tool-photo-download').href=photo.dataURL;$('#tool-photo-download').download=photo.name;
 $('#tool-photo-stage').classList.remove('actual');$('#tool-photo-size').textContent='原始尺寸';dialog.showModal();
}
function renderPhotoField(){
 const photo=activeForm?.photo,preview=$('#tool-photo-preview');if(!preview)return;
 preview.innerHTML=photo?'<img src="'+esc(photo.dataURL)+'" alt=""><span>'+esc(photo.name)+'</span>':'<span>＋ 工具原圖</span>';
 $('#remove-tool-photo').hidden=!photo;
}
async function readToolPhoto(file){
 if(!file)return;const button=$('#choose-tool-photo');button.disabled=true;
 try{const dataURL=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)}),image=new Image();image.src=dataURL;await image.decode();
 activeForm.photo={name:file.name,type:file.type,size:file.size,lastModified:file.lastModified,width:image.naturalWidth,height:image.naturalHeight,dataURL};renderPhotoField();$('#operation-form').dispatchEvent(new Event('input',{bubbles:true}));
 }catch{setFormStatus('請選擇可開啟的 JPG、PNG、WebP 或 SVG 原圖。',true)}finally{button.disabled=false}
}
function row(t){const overdue=t.loan&&t.loan.due<today(),mode=t.loan?'return':'lend',label=t.loan?'歸還':'借出';return '<article class="tool-record"><button class="tool-row" data-select="'+esc(t.id)+'" aria-pressed="'+(state.prefs.selected===t.id)+'"><span class="tool-title"><span class="tool-thumbnail">'+toolImage(t)+'</span><span class="tool-identity-text"><span class="code">'+esc(t.id)+' / '+esc(t.category)+'</span><strong>'+toolName(t.name)+'</strong></span></span><span class="tool-location">'+esc(t.loan?.person||t.location||t.home)+(t.loan?'<small>'+esc(t.loan.location)+'</small>':'')+'</span><span class="tool-state"><span class="state '+(overdue?'overdue':kind(t)==='hold'?'hold':'')+'">'+(t.loan?dateLabel(t.loan.due)+' 歸還'+(overdue?' · 逾期':''):stateText(t))+'</span><small>'+(t.queue.length?'下一位 '+esc(t.queue[0].person):'無預約')+'</small>'+(hasDraft(t.id)?'<small class="draft-tag">'+esc(pendingLabel(t.id))+'</small>':'')+'</span></button>'+(t.condition!=='maintenance'?'<button class="quick-action" data-quick="'+mode+'" data-tool="'+t.id+'" aria-label="'+label+' '+esc(t.name)+'">'+label+'</button>':'')+'</article>'}
function loanFacts(loan){return '<div class="loan-facts"><p class="history-dates">'+dateLabel(loan.started)+' 借出 → '+dateLabel(loan.due)+' 約定歸還</p><dl><div><dt>聯絡</dt><dd>'+esc(loan.contact)+'</dd></div><div><dt>借用位置</dt><dd>'+esc(loan.location)+'</dd></div></dl>'+(loan.note?'<p class="history-note">'+esc(loan.note)+'</p>':'')+'</div>'}
function reservationFacts(reservation){return '<div class="loan-facts"><p class="history-dates">'+dateLabel(reservation.created)+' 預約</p><dl><div><dt>聯絡</dt><dd>'+esc(reservation.contact)+'</dd></div></dl>'+(reservation.note?'<p class="history-note">'+esc(reservation.note)+'</p>':'')+'</div>'}
function historyItem(h,i){
 if(!h.loan&&!h.reservation)return '<li>'+esc(h.action)+' · '+esc(h.person)+'<small>'+dateLabel(h.at)+(h.note?'　'+esc(h.note):'')+'</small></li>';
 const facts=h.loan?loanFacts(h.loan):reservationFacts(h.reservation),previous=h.previousLoan?loanFacts(h.previousLoan):h.previousReservation?reservationFacts(h.previousReservation):'';
 const currentRecord=h.loan||h.reservation,previousRecord=h.previousLoan||h.previousReservation,previousLabel='更正前'+(previousRecord?.person&&previousRecord.person!==currentRecord.person?' · '+esc(previousRecord.person):'');
 return '<li><details class="history-entry"'+(i===0?' open':'')+'><summary><strong>'+esc(h.action)+' · '+esc(h.person)+'</strong><time datetime="'+esc(h.at)+'">'+dateLabel(h.at)+'</time></summary>'+facts+(h.action==='歸還'?'<div class="return-check"><p><strong>歸還檢查</strong><span>'+esc(h.location)+'</span></p><p class="history-note">'+esc(h.note)+'</p></div>':'')+(previous?'<details class="previous-loan"><summary>'+previousLabel+'</summary>'+previous+'</details>':'')+'</details></li>'
}
function snapshotLoan(t){if(!t.loan.id)t.loan.id=t.id+'-L'+Date.now();return clone(t.loan)}
function detail(t){
 if(!t)return '<div class="empty">選擇工具，查看借還與預約。</div>';
 const overdue=t.loan&&t.loan.due<today(),q=t.queue;
 const primary=t.loan?'<button class="primary" data-action="return" data-tool="'+t.id+'">登記歸還</button>':t.condition!=='maintenance'?'<button class="primary" data-action="lend" data-tool="'+t.id+'">'+(state.drafts[draftKey('lend',t.id)]?'續填借出':q.length?'交給 '+esc(q[0].person):'登記借出')+'</button>':'';
 return '<div class="detail-head"><button class="detail-back quiet" data-return-list type="button">← 台帳</button><div class="detail-identity">'+(t.photo?'<button class="tool-portrait" type="button" data-view-photo="'+t.id+'" aria-label="開啟工具原圖">'+toolImage(t)+'</button>':'<span class="tool-portrait">'+toolImage(t)+'</span>')+'<div><div class="detail-code"><span>'+t.id+' / '+esc(t.category)+'</span>'+detailFeedback(t)+'</div><h2>'+toolName(t.name)+'</h2></div></div></div><div class="detail-body"><div class="current"><div class="current-head"><p class="eyebrow">'+(t.loan?'目前借用人':'目前位置')+'</p>'+(t.loan?'<button class="quiet correction" data-action="loan-edit" data-tool="'+t.id+'">更正借用</button>':'')+'</div><p class="person">'+esc(t.loan?.person||t.location||t.home)+'</p>'+(t.loan?loanSummary(t.loan,overdue):'')+'</div><div class="actions detail-actions">'+primary+(t.condition!=='maintenance'?'<button data-action="reserve" data-tool="'+t.id+'">'+(state.drafts[draftKey('reserve',t.id)]?'續填預約':'新增預約')+'</button>':'<p class="muted">保養完成後，可在編輯工具中恢復借用。</p>')+'</div>'+(q.length?'<div class="queue-head"><h3>預約順位 · '+q.length+'</h3></div><ol class="queue-list">'+q.map((p,i)=>'<li><span class="seq">'+String(i+1).padStart(2,'0')+'</span><span><strong>'+esc(p.person)+'</strong><small>'+esc(p.contact)+'</small>'+(p.note?'<small>'+esc(p.note)+'</small>':'')+'</span><span class="queue-actions"><button aria-label="更正 '+esc(p.person)+' 的預約" title="更正預約" data-action="reservation-edit" data-reservation="'+p.id+'" data-tool="'+t.id+'"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z"/></svg></button><button aria-label="取消 '+esc(p.person)+' 的預約" data-cancel="'+p.id+'" data-tool="'+t.id+'">×</button></span></li>').join('')+'</ol>':'')+(t.note?'<p class="note">'+esc(t.note)+'</p>':'')+'<div class="detail-meta">'+(t.loan||t.location!==t.home?'<p>收納位置<br>'+esc(t.home)+'</p>':'')+'<button class="quiet" data-action="edit" data-tool="'+t.id+'">編輯工具</button></div><details class="history"><summary>借還紀錄 · '+t.history.length+'</summary><ul>'+t.history.map(historyItem).join('')+'</ul></details></div>'
}
function bindDetail(root){
 root.querySelector('[data-view-photo]')?.addEventListener('click',e=>openToolPhoto(state.tools.find(t=>t.id===e.currentTarget.dataset.viewPhoto)));
 root.querySelector('[data-return-list]')?.addEventListener('click',()=>{document.body.classList.remove('detail-selected');$('#list [data-select="'+state.prefs.selected+'"]')?.focus({preventScroll:true});});
 root.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>openForm(b.dataset.action,b.dataset.tool,b.dataset.reservation,b));
 root.querySelectorAll('[data-undo]').forEach(b=>b.onclick=undoLast);
 root.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>{const tool=state.tools.find(t=>t.id===b.dataset.tool),p=tool.queue.find(x=>x.id===b.dataset.cancel);commit(next=>{const t=next.tools.find(x=>x.id===tool.id);t.queue=t.queue.filter(x=>x.id!==p.id);t.history.unshift({at:today(),action:'取消預約',person:p.person,note:p.note,reservation:clone(p)})},'預約已取消')});
}
function render(){
 const tools=viewTools();if(!tools.some(t=>t.id===state.prefs.selected)){prefs({selected:tools[0]?.id||null});if(detailDialog.open)detailDialog.close()}
 $('#new-tool').textContent=state.drafts['new:new']?'繼續新增':'＋ 工具';$('#new-tool').setAttribute('aria-label',state.drafts['new:new']?'繼續新增工具':'新增工具');
 $('.filters').innerHTML=filterDefs.map(([id,label])=>'<button data-filter="'+id+'" aria-pressed="'+(state.prefs.filter===id)+'">'+label+'<span class="count">'+state.tools.filter(t=>id==='all'||kind(t)===id).length+'</span></button>').join('');
 $('.filters').querySelectorAll('button').forEach(b=>b.onclick=()=>{prefs({filter:b.dataset.filter});render();$('.filters [data-filter="'+b.dataset.filter+'"]')?.focus()});
 $('#list').innerHTML=tools.length?tools.map(row).join(''):'<div class="empty"><strong>'+(state.tools.length?'沒有符合的工具':'還沒有工具')+'</strong><span>'+(state.tools.length?'換個關鍵字，或查看所有工具。':'新增第一件工具，或從「資料」還原台帳。')+'</span><br><button data-empty="'+(state.tools.length?'reset':'new')+'">'+(state.tools.length?'顯示全部工具':'新增工具')+'</button></div>';
 $('#list').querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>select(b.dataset.select));
 $('#list').querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{const mode=b.dataset.quick,id=b.dataset.tool;prefs({selected:id});render();openForm(mode,id,null,b)});
 $('#list [data-empty]')?.addEventListener('click',e=>{if(e.currentTarget.dataset.empty==='new')openForm('new');else{$('#query').value='';prefs({filter:'all',query:''});render();$('#query').focus()}});
 const selected=tools.find(t=>t.id===state.prefs.selected);$('#detail').innerHTML=detail(selected);bindDetail($('#detail'));
 if(detailDialog.open){$('#mobile-detail').innerHTML=detail(selected);bindDetail($('#mobile-detail'))}
 renderNotice();
}
function select(id){document.body.classList.add('detail-selected');prefs({selected:id});render();$('#detail').scrollTop=0;if(matchMedia('(max-width:1000px)').matches){$('#mobile-detail').innerHTML=detail(state.tools.find(t=>t.id===id));bindDetail($('#mobile-detail'));detailDialog.showModal();$('.detail-close').focus()}}
function focusSelected(){requestAnimationFrame(()=>{if(editor.open)return;if(detailDialog.open){$('#mobile-detail [data-action]')?.focus()}else{$('#list [data-select="'+state.prefs.selected+'"]')?.focus()}})}
function returnToOrigin(origin){
 render();
 if(origin?.detail&&matchMedia('(max-width:1000px)').matches&&viewTools().some(t=>t.id===origin.toolId)){select(origin.toolId)}
 requestAnimationFrame(()=>{
  if(editor.open)return;
  const area=detailDialog.open?$('#mobile-detail'):$('#detail');
  const action=[...area.querySelectorAll('[data-action]')].find(b=>b.dataset.action===origin?.action&&b.dataset.tool===origin?.toolId&&(b.dataset.reservation||null)===(origin?.reservationId||null));
  if(origin?.source==='new')$('#new-tool').focus();
  else if(origin?.source==='quick'){const quick=[...document.querySelectorAll('#list [data-quick]')].find(b=>b.dataset.tool===origin.toolId&&b.dataset.quick===origin.action);(quick||$('#list [data-select="'+state.prefs.selected+'"]'))?.focus()}
  else if(action&&(!matchMedia('(max-width:1000px)').matches||detailDialog.open))action.focus();
  else focusSelected();
 });
}
function commit(mutate,label,draft){
 const before=clone(state),next=clone(state);mutate(next);if(draft)delete next.drafts[draft];
 next.undo={tools:before.tools,drafts:before.drafts,description:label,toolId:before.prefs.selected};next.revision=(next.revision||0)+1;
 if(!persist(next))return false;notice=label;noticeTool=before.prefs.selected;isError=false;render();return true
}
function field(name,label,options={}){
 const type=options.type||'text';return '<label class="field"><span>'+esc(label)+'</span>'+(type==='textarea'?'<textarea name="'+name+'" rows="'+(options.rows||3)+'"></textarea>':type==='select'?'<select name="'+name+'">'+options.choices.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select>':'<input name="'+name+'" type="'+type+'"'+(options.required?' required':'')+(options.readonly?' readonly':'')+(options.minDate?' min="'+esc(options.minDate)+'"':'')+'>')+(options.hint?'<small>'+esc(options.hint)+'</small>':'')+'</label>'
}
function setFormStatus(message,error=false){const el=editor.querySelector('.form-status');if(el){if(el.textContent!==message)el.textContent=message;el.classList.toggle('error',error)}}
function formValues(form){const result={};for(const el of form.elements)if(el.name)result[el.name]=el.value;return result}
function closeEditor(){const origin=activeForm?.origin;editor.close();activeForm=null;returnToOrigin(origin)}
function openForm(mode,id,reservationId,opener){
 $('#data-menu').open=false;
 const tool=state.tools.find(t=>t.id===id),key=draftKey(mode,id,reservationId),savedDraft=state.drafts[key];
 const origin={detail:detailDialog.open,toolId:id,action:mode,reservationId:reservationId||null,source:opener?.id==='new-tool'?'new':opener?.dataset.quick?'quick':'detail'};
 let title,body='',submit,defaults={};
 if(mode==='lend'){
  title=tool.queue.length?'交給下一位':'登記借出';submit='借出';
  defaults={person:tool.queue[0]?.person||'',contact:tool.queue[0]?.contact||'',location:'',due:afterDays(7),note:tool.queue[0]?.note||''};
  body='<div class="context-line">'+esc(tool.name)+(tool.queue.length?'<br>已保留給 '+esc(tool.queue[0].person):'')+'</div>'+field('person','借用人',{required:true,readonly:!!tool.queue.length})+field('contact','聯絡方式',{required:true})+field('location','工具會放在哪裡',{required:true})+field('due','約定歸還日期',{type:'date',required:true,minDate:today()})+field('note','借用備註',{type:'textarea'});
 }else if(mode==='reserve'){
  title='新增預約';submit='預約';defaults={person:'',contact:'',note:''};
  body='<div class="context-line">'+esc(tool.name)+'<br>'+(tool.queue.length?'排在 '+esc(tool.queue.at(-1).person)+' 之後':'將成為下一位借用人')+'</div>'+field('person','借用人',{required:true})+field('contact','聯絡方式',{required:true})+field('note','用途 / 交接備註',{type:'textarea'});
 }else if(mode==='loan-edit'){
  title='更正借用';submit='儲存';defaults={person:tool.loan.person,contact:tool.loan.contact,location:tool.loan.location,due:tool.loan.due,note:tool.loan.note};
  body='<div class="context-line">'+esc(tool.name)+'</div>'+field('person','借用人',{required:true})+field('contact','聯絡方式',{required:true})+field('location','工具目前在哪裡',{required:true})+field('due','約定歸還日期',{type:'date',required:true})+field('note','借用備註',{type:'textarea'});
 }else if(mode==='reservation-edit'){
  const p=tool.queue.find(p=>p.id===reservationId);
  title='更正預約';submit='儲存';defaults={person:p.person,contact:p.contact,note:p.note};
  body='<div class="context-line">'+esc(tool.name)+' · 第 '+(tool.queue.indexOf(p)+1)+' 位</div>'+field('person','借用人',{required:true})+field('contact','聯絡方式',{required:true})+field('note','用途 / 交接備註',{type:'textarea'});
 }else if(mode==='return'){
  title='登記歸還';submit='歸還';defaults={location:tool.home,note:''};
  body='<div class="context-line">'+esc(tool.name)+'<br>借用人：'+esc(tool.loan.person)+'</div>'+field('location','歸還位置',{required:true})+field('note','配件與狀況',{type:'textarea',hint:'記下缺件、損壞或已確認的狀況。'})+(tool.queue.length?'<p class="preview">歸還後將保留給 <strong>'+esc(tool.queue[0].person)+'</strong>。</p>':'');
 }else if(mode==='edit'||mode==='new'){
  title=mode==='new'?'新增工具':'編輯工具';submit=mode==='new'?'新增':'儲存';defaults={name:tool?.name||'',category:tool?.category||'手工具',home:tool?.home||'',condition:tool?.condition||'ready',note:tool?.note||''};
  body='<div class="tool-photo-field"><button type="button" id="choose-tool-photo"><span id="tool-photo-preview"></span></button><button type="button" id="remove-tool-photo" class="quiet" hidden>移除</button><input type="file" id="tool-photo-file" accept="image/*" hidden></div>'+field('name','工具名稱',{required:true})+'<div class="form-grid">'+field('category','分類',{required:true})+field('home','收納位置',{required:true})+'</div>'+field('condition','工具狀態',{type:'select',choices:[['ready','可正常使用'],['maintenance','保養中']]})+field('note','配件與使用提醒',{type:'textarea',rows:4});
 }
 activeForm={mode,id,key,reservationId,origin,...(mode==='edit'||mode==='new'?{photo:savedDraft&&Object.hasOwn(savedDraft,'photo')?savedDraft.photo:tool?.photo}:{})};
 if(detailDialog.open)detailDialog.close();
 editor.innerHTML='<form id="operation-form"><div class="editor-head'+(origin.detail?' from-detail':'')+'">'+(origin.detail?'<button type="button" class="icon-button" id="close-editor" aria-label="返回工具詳情，保留未完成輸入">‹</button>':'')+'<div><h2 id="editor-title">'+title+'</h2></div>'+(origin.detail?'':'<button type="button" class="icon-button" id="close-editor" aria-label="關閉，保留未完成輸入">×</button>')+'</div><div class="form-body">'+body+'</div><div class="form-footer"><div class="actions"><p class="form-status" role="status">'+(savedDraft?'已恢復未完成輸入':'輸入自動保留')+'</p><button type="button" id="discard-draft">放棄</button><button class="primary" type="submit">'+submit+'</button></div></div></form>';
 const form=$('#operation-form');
 if(mode==='edit'||mode==='new'){renderPhotoField();$('#choose-tool-photo').onclick=()=>$('#tool-photo-file').click();$('#tool-photo-file').onchange=e=>readToolPhoto(e.target.files[0]);$('#remove-tool-photo').onclick=()=>{activeForm.photo=null;renderPhotoField();form.dispatchEvent(new Event('input',{bubbles:true}));};}
 const values=savedDraft?.values||defaults;
 for(const [name,value] of Object.entries(values))if(form.elements.namedItem(name))form.elements.namedItem(name).value=value;
 $('#close-editor').onclick=closeEditor;
 $('#discard-draft').onclick=()=>{const next=clone(state);delete next.drafts[key];if(persist(next))closeEditor()};
 let composing=false;
 form.addEventListener('compositionstart',()=>composing=true);form.addEventListener('compositionend',()=>composing=false);
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||composing))e.preventDefault()});
 form.oninput=()=>{const next=clone(state);next.drafts[key]={mode,toolId:id||null,...(reservationId?{reservationId}:{}),values:formValues(form),...(activeForm.photo!==undefined?{photo:clone(activeForm.photo)}:{})};if(persist(next)&&editor.querySelector('.form-status').classList.contains('error'))setFormStatus(savedDraft?'已恢復未完成輸入':'輸入自動保留')};
 form.onchange=form.oninput;
 form.onsubmit=e=>{e.preventDefault();if(composing)return;submitForm(form)};
 editor.showModal();
 const first=form.querySelector('input:not([readonly]),textarea,select');first?.focus();
}
function submitForm(form){
 const {mode,id,key,reservationId}=activeForm,values=formValues(form),tool=state.tools.find(t=>t.id===id);
 const required=mode==='new'||mode==='edit'?['name','category','home']:mode==='return'?['location']:(mode==='lend'||mode==='loan-edit')?['person','contact','location','due']:['person','contact'];
 for(const name of required){if(!values[name]?.trim()){setFormStatus('請填寫'+form.elements.namedItem(name).closest('label').querySelector('span').textContent+'。',true);form.elements.namedItem(name).focus();return}}
 if((mode==='new'||mode==='edit')&&values.condition==='maintenance'&&tool?.loan){setFormStatus('請先登記歸還，再將工具設為保養中。',true);return}
 let newId;
 const labels={lend:'已借出',reserve:'已加入預約',return:'已歸還',edit:'工具已更新',new:'工具已新增','loan-edit':'借用已更正','reservation-edit':'預約已更正'};
 const ok=commit(next=>{
  const t=next.tools.find(t=>t.id===id);
  if(mode==='lend'){t.loan={id:t.id+'-L'+Date.now(),person:values.person,contact:values.contact,location:values.location,due:values.due,started:today(),note:values.note,...(t.queue.length?{reservation:clone(t.queue[0])}:{})};if(t.queue.length)t.queue.shift();t.history.unshift({at:today(),action:'借出',person:values.person,note:values.note,loan:clone(t.loan)})}
  if(mode==='reserve'){const reservation={id:'Q'+Date.now(),person:values.person,contact:values.contact,note:values.note,created:today()};t.queue.push(reservation);t.history.unshift({at:today(),action:'預約',person:values.person,note:values.note,reservation:clone(reservation)})}
  if(mode==='loan-edit'){const previousLoan=snapshotLoan(t);Object.assign(t.loan,values);t.history.unshift({at:today(),action:'更正借用',person:t.loan.person,note:t.loan.note,loan:clone(t.loan),previousLoan})}
  if(mode==='reservation-edit'){const reservation=t.queue.find(p=>p.id===reservationId),previousReservation=clone(reservation);Object.assign(reservation,values);t.history.unshift({at:today(),action:'更正預約',person:reservation.person,note:reservation.note,reservation:clone(reservation),previousReservation})}
  if(mode==='return'){t.history.unshift({at:today(),action:'歸還',person:t.loan.person,note:values.note,location:values.location,loan:snapshotLoan(t)});t.location=values.location;t.loan=null}
  if(mode==='edit'){if(activeForm.photo===null)delete t.photo;else if(activeForm.photo)t.photo=clone(activeForm.photo);if(!t.loan&&(!t.location||t.location===t.home))t.location=values.home;Object.assign(t,values)}
  if(mode==='new'){newId='T'+String(Math.max(0,...next.tools.map(t=>Number(t.id.slice(1))||0))+1).padStart(2,'0');next.tools.push({id:newId,...values,...(activeForm.photo?{photo:clone(activeForm.photo)}:{}),loan:null,queue:[],history:[]});next.prefs={...next.prefs,filter:'all',query:'',selected:newId}}
 },labels[mode],key);
 if(ok){if(newId)$('#query').value='';closeEditor()}
}
function simpleDialog(title,body,button,action){
 activeForm=null;editor.innerHTML='<div class="editor-head"><h2 id="editor-title">'+title+'</h2><button class="icon-button" id="close-editor" aria-label="關閉">×</button></div><div class="form-body">'+body+'</div><div class="form-footer"><p class="form-status" role="status"></p><div class="actions"><button id="cancel-simple">取消</button><button class="primary" id="confirm-simple">'+button+'</button></div></div>';
 $('#close-editor').onclick=()=>editor.close();$('#cancel-simple').onclick=()=>editor.close();$('#confirm-simple').onclick=action;$('#data-menu').open=false;editor.showModal()
}
$('#query').addEventListener('input',e=>{prefs({query:e.target.value});render()});
$('#new-tool').onclick=e=>openForm('new',null,null,e.currentTarget);
$('.detail-close').onclick=()=>{document.body.classList.remove('detail-selected');detailDialog.close();focusSelected()};
$('#tool-photo-close').onclick=()=>$('#tool-photo-dialog').close();
$('#tool-photo-size').onclick=()=>{const actual=$('#tool-photo-stage').classList.toggle('actual');$('#tool-photo-size').textContent=actual?'符合視窗':'原始尺寸';};
detailDialog.addEventListener('close',()=>{if(!editor.open&&!activeForm&&!detailDialog.open)focusSelected()});
editor.addEventListener('cancel',e=>{if(activeForm){e.preventDefault();closeEditor()}});
function undoLast(){if(!state.undo)return;const toolId=state.undo.toolId,next=clone(state);next.tools=next.undo.tools;next.drafts=next.undo.drafts;next.undo=null;next.revision++;if(persist(next)){notice='已復原';noticeTool=toolId;isError=false;render();focusSelected()}}
$('#undo').onclick=undoLast;
$('#export').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)+'\n'],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='借物所-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('#data-menu').open=false;notice='已匯出';noticeTool=null;isError=false;renderNotice()};
$('#import').onclick=()=>$('#import-file').click();
$('#import-file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{imported=JSON.parse(await file.text());if(imported.format!=='borrow-room/1'||!Array.isArray(imported.tools)||!imported.drafts||!imported.prefs)throw new Error('format');
 simpleDialog('還原工具台帳','<p class="preview">'+esc(file.name)+'</p><p>內含 <strong>'+imported.tools.length+' 件工具</strong>、'+imported.tools.reduce((n,t)=>n+t.queue.length,0)+' 筆預約與 '+Object.keys(imported.drafts).length+' 份未完成輸入。</p><p class="muted">還原後會取代目前的台帳。</p>','還原資料',()=>{
 if(persist(imported)){editor.close();imported=null;notice='台帳已還原';noticeTool=null;isError=false;$('#query').value=state.prefs.query;render()}
 })}catch{simpleDialog('讀取失敗','<p>請選擇由借物所匯出的 JSON 資料檔。</p>','重新選擇',()=>{editor.close();$('#import-file').click()})}
 e.target.value=''
};
$('#clear').onclick=()=>simpleDialog('清空資料','<p>將清除這個裝置的 '+state.tools.length+' 件工具、借還紀錄、預約與未完成輸入。</p><p class="muted">需要保留時，先從「資料」匯出。</p>','清空全部資料',()=>{const next={format:'borrow-room/1',tools:[],drafts:{},prefs:{filter:'all',query:'',selected:null},revision:0};if(persist(next)){editor.close();if(detailDialog.open)detailDialog.close();notice='台帳已清空';noticeTool=null;$('#query').value='';render()}});
window.addEventListener('online',updateStorage);window.addEventListener('offline',updateStorage);
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue&&!activeForm){state=JSON.parse(e.newValue);$('#query').value=state.prefs.query;render()}});
try{
 const stored=localStorage.getItem(KEY);state=stored?JSON.parse(stored):await fetch('../fixture.json').then(r=>r.json());
 if(!stored)persist(state);$('#query').value=state.prefs.query;updateStorage();render();
 if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{})}
}catch(e){$('#list').innerHTML='<div class="empty"><strong>台帳尚未載入</strong><p>重新整理以再次讀取。</p><button onclick="location.reload()">重新整理</button></div>';console.error(e)}
