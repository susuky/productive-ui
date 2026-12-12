'use strict';
const $=s=>document.querySelector(s);
const paper={oat100:{name:'Oat',weight:100,cost:.12,color:'#eee3cb',note:'Warm, uncoated. Everyday flyers and inserts.'},chalk120:{name:'Chalk',weight:120,cost:.18,color:'#f7f3e9',note:'Soft white. Crisp type and graphic posters.'},fern160:{name:'Fern',weight:160,cost:.30,color:'#dfe5cb',note:'Pale green. Sturdy postcards and covers.'}};
const inks={Cobalt:'#2351A2',Orange:'#E96739',Forest:'#32654A',Coral:'#D85D78',Black:'#202321'};
const KEY='morrow-press-v1';
let state,selected,query='',filter='all',incoming,writeError='',detailArtworks={},lastSaved=null,saveFeedback='';
const clone=v=>JSON.parse(JSON.stringify(v));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const dateLabel=s=>new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
function cost(j){const sheets=Math.ceil(Number(j.quantity)/(j.format==='A5'?2:1)),setup=12*j.inks.length*j.sides,ink=.035*sheets*j.inks.length*j.sides,pap=sheets*paper[j.paper].cost,trim=j.trim?8:0;return{sheets,setup,ink,paper:pap,trim,total:Math.round((setup+ink+pap+trim)*100)/100};}
function base(id){return state.jobs.find(j=>j.id===id);}
function current(id=selected){return state.drafts[id]||base(id);}
function records(){return [...state.jobs.map(j=>current(j.id)),...Object.values(state.drafts).filter(j=>!base(j.id))];}
function matches(){return records().filter(j=>(filter==='all'||j.status===filter)&&[j.title,j.client,j.contact,j.id].join(' ').toLowerCase().includes(query.toLowerCase()));}
function persist(next){try{localStorage.setItem(KEY,JSON.stringify(next));writeError='';return true;}catch(e){writeError='Could not save on this device. Keep this tab open and try Save job again.';return false;}}
function hasArtwork(key){return typeof state.artworks[key]==='string';}
function artworkLabel(key){return hasArtwork(key)?(/\.svg(?: \(\d+\))?$/i.test(key)?key:records().find(j=>j.art===key)?.title||key):(key?'Missing artwork · '+key:'Missing artwork');}
function detailArtworkExists(key){return hasArtwork(key)||Object.hasOwn(detailArtworks,key);}
function imageURL(j){if(!hasArtwork(j.art))return '';return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(state.artworks[j.art].replaceAll('INK_A',inks[j.inks[0]]).replaceAll('INK_B',inks[j.inks[1]]).replaceAll('PAPER',paper[j.paper].color));}
function setStatus(text,error=false){const n=$('#save-message');n.dataset.label=text;n.setAttribute('aria-label',text);n.parentElement.classList.toggle('error',error);}
function renderList(){
 for(const row of document.querySelectorAll('#jobs [data-job]')){const marker=row.querySelector('.pending');if(marker)marker.hidden=!state.drafts[row.dataset.job];}
 const html=matches().map(j=>'<button class="job-item" data-job="'+esc(j.id)+'" aria-current="'+(j.id===selected)+'">'+(hasArtwork(j.art)?'<img src="'+imageURL(j)+'" alt="">':'<span class="art-missing-thumb" aria-label="Missing artwork">—</span>')+'<span><strong>'+esc(j.title)+'</strong><small>'+esc(j.quantity)+' copies · '+esc(j.format)+' · '+dateLabel(j.due)+'</small><small>'+esc(j.status)+'</small>'+'<small class="pending"'+(state.drafts[j.id]?'':' hidden=""')+'>Pending edits</small>'+'</span></button>').join('')||'<p class="no-results">No matching jobs.</p>';
 if($('#jobs').innerHTML!==html)$('#jobs').innerHTML=html;
}
function renderSummary(){
 const j=current();if(!j)return;
 const c=cost(j),text=(selector,value)=>{const el=$(selector),next=String(value);if(el.textContent!==next)el.textContent=next;};
 text('#job-id',j.id+' · '+j.status.toUpperCase());text('#job-title',j.title);text('#job-client',j.client);
 text('#paper-note',paper[j.paper].note);text('#sheets',Number.isFinite(c.sheets)?c.sheets:'—');
 const total=Number.isFinite(c.total)?money(c.total):'—';if($('#total').value!==total)$('#total').value=total;
 const usesPrintTokens=/INK_A|INK_B|PAPER/.test(state.artworks[j.art]||'');
 text('#art-caption',usesPrintTokens?j.format+' · '+paper[j.paper].name+' '+paper[j.paper].weight+' gsm':'Original · '+artworkLabel(j.art));
 const url=imageURL(j),missing=!url;$('#artwork').hidden=missing;$('#missing-art').hidden=!missing;
 if(missing)$('#artwork').removeAttribute('src');else if($('#artwork').getAttribute('src')!==url)$('#artwork').src=url;
 $('#open-art').setAttribute('aria-label',missing?'Choose missing artwork in Details':'View full artwork');
 $('#artwork').alt=usesPrintTokens?j.title+' — print preview with '+j.inks.join(' and ')+' inks':artworkLabel(j.art)+' — original artwork for '+j.title;
 const samples=j.inks.map(i=>'<span style="background:'+inks[i]+'"></span>').join('');
 if($('#ink-samples').dataset.inks!==j.inks.join(',')){$('#ink-samples').innerHTML=samples;$('#ink-samples').dataset.inks=j.inks.join(',');}
 const lines=[['Press setup',c.setup],['Ink impressions',c.ink],['Paper · '+c.sheets+' sheets',c.paper],['Trimming',c.trim]].map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+money(v)+'</dd></div>').join('');
 if($('#cost-lines').innerHTML!==lines)$('#cost-lines').innerHTML=lines;
 $('#discard').hidden=!state.drafts[selected];
 $('#undo-save').hidden=!(lastSaved?.id===selected&&!state.drafts[selected]);
 $('.save-state').classList.toggle('restored',saveFeedback==='Previous version restored');
 $('#save-message').disabled=!state.drafts[selected]&&!missing;
 const saved=!state.drafts[selected]&&!missing&&!writeError; text('#save',saved?'Saved':'Save job'); $('#save').disabled=saved; $('#save').setAttribute('aria-label','Save job');
 setStatus(writeError||(missing?'Artwork missing · choose in Details':state.drafts[selected]?'Pending edits · kept on this device':saveFeedback||'Saved on this device'),!!writeError||missing);
}
function renderForm(){
 const j=current();if(!j)return;
 for(const key of ['quantity','format','paper','sides','due','status','notes'])$('#'+key).value=j[key];
 $('#ink1').value=j.inks[0];$('#ink2').value=j.inks[1];$('#trim').checked=j.trim;
 $('#ink2').setCustomValidity('');
 renderSummary();
}
function render(){const list=matches();if(!list.some(j=>j.id===selected))selected=list[0]?.id;$('#work').hidden=!selected;$('#empty').hidden=!!selected;renderList();if(selected)renderForm();}
function selectJob(id){selected=id;document.body.classList.remove('list-mode');history.replaceState(null,'','#'+id);render();window.scrollTo(0,0);}
function draft(j,artworks){saveFeedback='';const next=clone(state);if(artworks)Object.assign(next.artworks,artworks);if(same(j,base(j.id)))delete next.drafts[j.id];else next.drafts[j.id]=j;persist(next);state=next;renderList();renderSummary();}
function readFields(){const j=clone(current());for(const k of ['format','paper','due','status','notes'])j[k]=$('#'+k).value;j.quantity=Number($('#quantity').value);j.sides=Number($('#sides').value);j.inks=[$('#ink1').value,$('#ink2').value];j.trim=$('#trim').checked;return j;}

function quoteHTML(j){
 const c=cost(j),stock=paper[j.paper],art=state.artworks[j.art],original='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art),fileName=/\.svg$/i.test(j.art)?j.art:j.art+'.svg';
 const line=(label,calculation,value)=>'<tr><td><strong>'+esc(label)+'</strong><small>'+esc(calculation)+'</small></td><td>'+money(value)+'</td></tr>';
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(j.id+' · '+j.title)+' — Morrow Press quote</title><style>'+
 'body{margin:0;background:#e7dfd1;color:#302934;font:16px/1.55 Arial,Helvetica,sans-serif}main{max-width:780px;margin:32px auto;padding:40px;background:#fffdf8}header{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #372c3d;padding-bottom:20px}h1,h2,p{margin:0}h1{font:32px Georgia,serif}h2{font:26px Georgia,serif;margin:24px 0 12px}small{display:block;color:#6b625e;font-size:13px}.job{display:grid;grid-template-columns:180px minmax(0,1fr);gap:28px;margin:24px 0}.job img{display:block;width:100%;max-height:280px;object-fit:contain}.job figure{margin:0}.job figcaption{margin-top:8px;font-size:13px;overflow-wrap:anywhere}.facts{margin:0;display:grid;grid-template-columns:max-content minmax(0,1fr);gap:8px 16px}.facts dt{color:#6b625e}.facts dd{margin:0;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%}td{border-bottom:1px solid #cdc4b7;padding:12px 0;vertical-align:top}td:last-child{text-align:right;white-space:nowrap;padding-left:20px}.total{display:flex;justify-content:space-between;gap:20px;font-size:24px;padding:18px 0;border-bottom:2px solid #372c3d}.notes{white-space:pre-wrap;overflow-wrap:anywhere}footer{margin-top:28px;display:flex;gap:20px;align-items:center;justify-content:space-between}button{font:inherit;background:#372c3d;color:#fff;border:0;border-radius:4px;padding:12px 18px;cursor:pointer}a{color:inherit}@media(max-width:600px){main{margin:0;padding:22px}.job{grid-template-columns:1fr}.job figure{max-width:180px}.facts{grid-template-columns:1fr;gap:2px}.facts dd{margin-bottom:10px}header,footer{flex-wrap:wrap}}@media print{@page{margin:14mm}body,main{background:white}body{line-height:1.4}main{margin:0;padding:0;max-width:none}header{padding-bottom:12px}.job{margin:16px 0;gap:20px}.facts{row-gap:3px}h2{margin:16px 0 8px;break-after:avoid}td{padding:8px 0}.total{padding:12px 0}footer{margin-top:16px}button,.original-download{display:none}header,.job,tr,.total,.pricing{break-inside:avoid}}'+
 '</style><main><header><div><small>MORROW PRESS · 17 Harker Lane</small><h1>Print quote</h1></div><div>'+esc(j.id)+'<small>'+esc(new Date().toLocaleDateString('en-GB'))+'</small></div></header><h2>'+esc(j.title)+'</h2><p>'+esc(j.client)+'</p><div class="job"><figure><img src="'+esc(imageURL(j))+'" alt="'+esc(j.title+' — '+j.art)+'"><figcaption>'+esc(fileName)+'<br><a class="original-download" href="'+esc(original)+'" download="'+esc(fileName)+'">Download original artwork</a></figcaption></figure><dl class="facts">'+
 '<dt>Client</dt><dd>'+esc(j.client)+'</dd><dt>Contact</dt><dd>'+esc([j.contact,j.email].filter(Boolean).join(' · ')||'—')+'</dd><dt>Quantity</dt><dd>'+esc(j.quantity)+' copies</dd><dt>Format</dt><dd>'+esc(j.format)+' · '+(j.format==='A5'?'148 × 210':'210 × 297')+' mm</dd><dt>Paper</dt><dd>'+esc(stock.name)+' · '+stock.weight+' gsm</dd><dt>Inks</dt><dd>'+esc(j.inks.join(' + '))+'</dd><dt>Printed sides</dt><dd>'+(j.sides===2?'Two-sided':'One-sided')+'</dd><dt>Finishing</dt><dd>'+(j.trim?'Trim to size':'Untrimmed')+'</dd><dt>Press sheets</dt><dd>'+c.sheets+' A4 sheets</dd><dt>Due</dt><dd>'+esc(j.due)+'</dd><dt>Artwork</dt><dd>'+esc(fileName)+'</dd></dl></div>'+
 '<section class="pricing"><h2>Price breakdown</h2><table aria-label="Price breakdown in USD"><tbody>'+
 line('Press setup','$12.00 × '+j.inks.length+' inks × '+j.sides+' sides',c.setup)+
 line('Ink impressions','$0.035 × '+c.sheets+' sheets × '+j.inks.length+' inks × '+j.sides+' sides',c.ink)+
 line('Paper',money(stock.cost)+' × '+c.sheets+' sheets',c.paper)+
 line('Trimming',j.trim?'One trimming charge':'No trimming charge',c.trim)+
 '</tbody></table><p class="total"><strong>Estimated total · USD</strong><strong>'+money(c.total)+'</strong></p></section>'+
 '<h2>Production notes</h2><p class="notes">'+esc(j.notes||'—')+'</p><footer><small>Confirm the artwork, print specification and due date with Morrow Press.</small><button type="button" onclick="window.print()">Print / Save PDF</button></footer></main></html>';
}
function downloadQuote(){
 const j=save();if(!j)return;
 const url=URL.createObjectURL(new Blob([quoteHTML(j)],{type:'text/html;charset=utf-8'})),a=document.createElement('a');
 a.href=url;a.download=j.id+'-'+j.title.replace(/[\\/:*?"<>|]/g,'_')+'-quote.html';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
 $('#quote-download').title='Quote downloaded · download again';
}

function save(event){
 event?.preventDefault();const j=readFields();if(!hasArtwork(j.art)){details();return;}
 $('#ink2').setCustomValidity(j.inks[0]===j.inks[1]?'Choose a different second ink.':'');if(!$('#job-form').reportValidity())return;
 const next=clone(state),idx=next.jobs.findIndex(x=>x.id===selected),previous=idx<0?null:clone(next.jobs[idx]);
 if(idx<0)next.jobs.push(j);else next.jobs[idx]=j;delete next.drafts[selected];
 if(persist(next)){state=next;if(previous&&!same(previous,j))lastSaved={id:selected,previous};saveFeedback='Saved on this device';renderList();renderSummary();return clone(j);}renderSummary();return null;
}
function undoSave(){
 if(!lastSaved||lastSaved.id!==selected||state.drafts[selected])return;
 const next=clone(state),idx=next.jobs.findIndex(j=>j.id===selected);if(idx<0)return;
 next.jobs[idx]=clone(lastSaved.previous);
 if(persist(next)){state=next;lastSaved=null;saveFeedback='Previous version restored';renderList();renderForm();$('#edit-details').focus({preventScroll:true});}else renderSummary();
}
function details(){
 const j=current(),form=$('#details-form'),art=form.elements.art;detailArtworks={};$('#art-file').value='';$('#upload-art').disabled=false;form.querySelector('[type=submit]').disabled=false;
 art.innerHTML=Object.keys(state.artworks).map(key=>'<option value="'+esc(key)+'">'+esc(artworkLabel(key))+'</option>').join('');
 if(!hasArtwork(j.art))art.insertAdjacentHTML('afterbegin','<option value="'+esc(j.art)+'" disabled>'+esc(artworkLabel(j.art))+' — choose an original</option>');
 for(const k of ['title','client','contact','email','art'])form.elements[k].value=j[k];
 art.setCustomValidity(hasArtwork(j.art)?'':'Choose artwork from this workspace.');
 $('#details-dialog').showModal();
}
function download(){const blob=new Blob([JSON.stringify(state,null,2)+'\n'],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='MorrowPress-workspace.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('#workspace-menu').open=false;$('#connection').textContent='Workspace exported';}
function importWorkspace(value){
 const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 if(!record(value)||value.format!=='morrow-press'||!Array.isArray(value.jobs)||!record(value.drafts)||!record(value.artworks))
  throw new Error('Choose a complete Morrow Press workspace JSON file.');
 if(Object.values(value.artworks).some(art=>typeof art!=='string'))
  throw new Error('This workspace contains unreadable artwork.');
 const checkJob=(job,label,pending=false)=>{
  if(!record(job)||['id','title','client','contact','email','art','due','status','notes'].some(key=>typeof job[key]!=='string')||!job.id.trim())
   throw new Error(label+' has incomplete job details.');
  if(!Object.hasOwn(paper,job.paper))throw new Error(label+' is missing a valid paper selection.');
  if(!Array.isArray(job.inks)||job.inks.length!==2||job.inks.some(ink=>!Object.hasOwn(inks,ink)))
   throw new Error(label+' is missing its two production inks.');
  if(!['A4','A5'].includes(job.format)||![1,2].includes(job.sides)||typeof job.trim!=='boolean'||!['Draft','Ready'].includes(job.status))
   throw new Error(label+' has incomplete print settings.');
  if(!Number.isFinite(job.quantity))throw new Error(label+' is missing its copy quantity.');
  if(!pending&&(!Number.isInteger(job.quantity)||job.quantity<25||job.quantity>2000||job.inks[0]===job.inks[1]||!/^\d{4}-\d{2}-\d{2}$/.test(job.due)))
   throw new Error(label+' has invalid saved print settings.');
 };
 const ids=new Set();
 value.jobs.forEach((job,index)=>{checkJob(job,'Job '+(index+1));if(ids.has(job.id))throw new Error('This file repeats a saved job.');ids.add(job.id);});
 for(const [id,job] of Object.entries(value.drafts)){checkJob(job,'Pending edit '+id,true);if(job.id!==id)throw new Error('A pending edit does not match its job.');}
 // Missing originals stay selectable in Details so existing recovery remains available.
 return value;
}

function compareQuantities(){
 if(!$('#quantity').reportValidity())return;
 const j=readFields(),q=j.quantity,quantities=[...new Set([Math.max(25,Math.round(q*.8)),q,Math.min(2000,Math.round(q*1.4))])];
 $('#compare-options').innerHTML=quantities.map(n=>{const total=cost({...j,quantity:n}).total;return '<button type="button" class="quantity-option" data-quantity="'+n+'" aria-current="'+(n===q)+'"><span class="option-quantity">'+n+' <small>copies</small></span> <span class="option-price"><span class="option-total">'+money(total)+'</span> <span class="option-unit">'+money(total/n)+' / copy</span></span></button>';}).join('');
 $('#compare-dialog').showModal();
}

function reviewChanges(){
 const saved=base(selected),pending=current();
 const fields=[['title','Job title'],['client','Client'],['contact','Contact'],['email','Email'],['art','Artwork'],['quantity','Copies'],['format','Format'],['paper','Paper'],['inks','Ink colours'],['sides','Printed sides'],['trim','Trim to size'],['due','Due date'],['status','Production state'],['notes','Production notes']];
 const value=(key,v)=>v===undefined?'—':key==='paper'?paper[v].name+' · '+paper[v].weight+' gsm':key==='inks'?v.join(' + '):key==='trim'?(v?'Yes':'No'):key==='sides'?(v===2?'Two-sided':'One-sided'):key==='art'?artworkLabel(v):String(v);
 const row=(label,before,after,cls='')=>'<div class="'+cls+'"><dt>'+esc(label)+'</dt><dd><span><span class="sr">Saved: </span>'+esc(before)+'</span><span aria-hidden="true">→</span><strong><span class="sr">Pending: </span>'+esc(after)+'</strong></dd></div>';
 $('#changed-values').innerHTML=fields.filter(([key])=>!same(saved?.[key],pending[key])).map(([key,label])=>row(label,value(key,saved?.[key]),value(key,pending[key]))).join('')+row('Estimated total',saved?money(cost(saved).total):'—',money(cost(pending).total),'price-change');
 $('#changes-dialog').showModal();
}

function placeArtwork(){const image=$('.specimen'),host=matchMedia('(max-width:900px)').matches?$('.work-heading'):$('.work-body');if(image.parentElement!==host)host.prepend(image);}
function wire(){
 $('#save-message').textContent='';
 placeArtwork();matchMedia('(max-width:900px)').addEventListener('change',placeArtwork);
 for(const id of ['ink1','ink2'])$('#'+id).innerHTML=Object.keys(inks).map(i=>'<option>'+i+'</option>').join('');
 $('#jobs').addEventListener('click',e=>{const b=e.target.closest('[data-job]');if(b){selectJob(b.dataset.job);$('#quantity').focus({preventScroll:true});}});
 $('#search').addEventListener('input',e=>{query=e.target.value;render();});
 $('#filter').addEventListener('change',e=>{filter=e.target.value;render();});
 $('#clear-search').onclick=()=>{query='';filter='all';$('#search').value='';$('#filter').value='all';render();$('#search').focus();};
 $('#job-form').addEventListener('input',e=>{if(e.target.matches('input,select,textarea')){$('#ink2').setCustomValidity('');draft(readFields());}});
 $('#job-form').addEventListener('submit',save);
 $('#undo-save').onclick=undoSave;
 $('#discard').onclick=()=>{const next=clone(state);delete next.drafts[selected];if(persist(next)){state=next;render();$('#quantity').focus();}else renderSummary();};
   $('#compare').onclick=compareQuantities;
  $('.breakdown').addEventListener('toggle',event=>{
    if(!event.currentTarget.open)return;
    requestAnimationFrame(()=>{
      const detail=$('.breakdown'),form=$('#job-form'),quote=$('.quote');
      const box=detail.getBoundingClientRect(),bar=quote.getBoundingClientRect();
      const bottom=Math.min(innerHeight,bar.top>0&&bar.top<innerHeight?bar.top:innerHeight);
      const overflow=box.bottom-bottom+16;
      if(overflow>0){
        if(getComputedStyle(form).overflowY==='auto')form.scrollTop+=overflow;
        else window.scrollBy({top:overflow,behavior:'instant'});
      }
    });
  });
 $('#save-message').onclick=()=>hasArtwork(current().art)?reviewChanges():details();
 $('#compare-options').onclick=e=>{const option=e.target.closest('[data-quantity]');if(!option)return;const j=readFields();j.quantity=Number(option.dataset.quantity);draft(j);renderForm();$('#compare-dialog').close();$('#compare').focus({preventScroll:true});};
 $('#quote-download').onclick=downloadQuote;
 $('#edit-details').onclick=details;
 $('#upload-art').onclick=()=>$('#art-file').click();
 $('#details-dialog').addEventListener('close',()=>{detailArtworks={};$('#art-file').value='';$('#upload-art').disabled=false;$('#details-form [type=submit]').disabled=false;});
 $('#art-file').onchange=async event=>{
  const file=event.target.files[0];if(!file)return;
  const staged=detailArtworks,form=$('#details-form'),art=form.elements.art,apply=form.querySelector('[type=submit]');
  $('#upload-art').disabled=true;apply.disabled=true;
  try{
   const svg=await file.text(),document=new DOMParser().parseFromString(svg,'image/svg+xml');
   if(document.querySelector('parsererror')||document.documentElement.localName!=='svg')throw new Error('Choose an SVG artwork file.');
   if(staged!==detailArtworks||!$('#details-dialog').open)return;
   let key=file.name,index=2;while(hasArtwork(key)||Object.hasOwn(staged,key))key=file.name+' ('+(index++)+')';
   staged[key]=svg;art.add(new Option(key,key));art.value=key;art.setCustomValidity('');
  }catch(error){if(staged===detailArtworks&&$('#details-dialog').open){art.setCustomValidity(error.message);art.reportValidity();}}
  finally{if(staged===detailArtworks){$('#upload-art').disabled=false;apply.disabled=false;event.target.value='';}}
 };
 $('#details-form').elements.art.onchange=e=>e.target.setCustomValidity(detailArtworkExists(e.target.value)?'':'Choose artwork from this workspace.');
 $('#details-form').onsubmit=e=>{e.preventDefault();const form=e.currentTarget,art=form.elements.art;art.setCustomValidity(detailArtworkExists(art.value)?'':'Choose artwork from this workspace.');if(!form.reportValidity())return;const j=clone(current());for(const k of ['title','client','contact','email'])j[k]=form.elements[k].value;if(art.value!==j.art)j.art=art.value;draft(j,detailArtworks);$('#details-dialog').close();if(save())$('#edit-details').focus({preventScroll:true});};
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).close());
 $('#open-art').onclick=()=>{const j=current();if(!hasArtwork(j.art)){details();return;}$('#full-art').src=imageURL(j);$('#full-art').alt=$('#artwork').alt;$('#art-dialog-title').textContent=j.title;$('#art-dialog').showModal();};
 $('#download-original').onclick=()=>{const j=current();if(!hasArtwork(j.art))return;const url=URL.createObjectURL(new Blob([state.artworks[j.art]],{type:'image/svg+xml;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=/\.svg$/i.test(j.art)?j.art:j.art+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 $('#back').onclick=()=>{document.body.classList.add('list-mode');$('#search').focus({preventScroll:true});window.scrollTo(0,0);};
 $('#home').onclick=()=>{document.body.classList.add('list-mode');$('#search').focus();};
 $('#new').onclick=()=>{const id='MP-'+(Math.max(1042,...records().map(j=>Number(j.id.split('-')[1])||0))+1);const j={id,title:'Untitled print job',client:'New client',contact:'',email:'',art:'seed',quantity:100,format:'A5',paper:'oat100',inks:['Cobalt','Orange'],sides:1,trim:false,due:'2026-12-18',status:'Draft',notes:''};const next=clone(state);next.drafts[id]=j;persist(next);state=next;query='';filter='all';$('#search').value='';$('#filter').value='all';selectJob(id);details();};
 $('#export').onclick=download;
 $('#import').onclick=()=>{incoming=null;$('#confirm-import').hidden=true;$('#import-file').click();};
 $('#import-file').onchange=async e=>{
  const input=e.target,file=input.files[0];incoming=null;$('#confirm-import').hidden=true;if(!file)return;
  $('#workspace-menu').open=false;
  try{
   const text=await file.text();if(input.files[0]!==file)return;
   const value=importWorkspace(JSON.parse(text));
   incoming=value;$('#import-description').textContent=value.jobs.length+' saved jobs and '+Object.keys(value.drafts).length+' pending edits from '+file.name;
   $('#import-error').textContent='';$('#confirm-import').hidden=false;
  }catch(error){
   if(input.files[0]!==file)return;
   incoming=null;$('#import-description').textContent='This file could not be opened.';$('#import-error').textContent=error.message;
  }
  $('#import-dialog').showModal();input.value='';
 };
 $('#import-dialog').addEventListener('close',()=>{incoming=null;$('#confirm-import').hidden=true;});
 $('#confirm-import').onclick=()=>{if(incoming&&persist(incoming)){state=incoming;incoming=null;lastSaved=null;saveFeedback='';selected=state.jobs[0]?.id||Object.keys(state.drafts)[0];query='';filter='all';$('#search').value='';$('#filter').value='all';render();$('#import-dialog').close();$('#quantity').focus();}else $('#import-error').textContent=writeError;};
 document.addEventListener('click',e=>{if(!e.target.closest('#workspace-menu'))$('#workspace-menu').open=false;});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#workspace-menu').open){$('#workspace-menu').open=false;$('#workspace-menu summary').focus();}if((e.ctrlKey||e.metaKey)&&e.key==='s'&&!e.isComposing){e.preventDefault();if(current())save();}});
 window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(current(id)){selected=id;render();}});
 window.addEventListener('offline',()=>$('#connection').textContent='Offline · local workspace');
 window.addEventListener('online',()=>$('#connection').textContent='Local workspace');
}
async function init(){
 const seed=await fetch('seed.json').then(r=>r.json());
 try{const stored=localStorage.getItem(KEY);state=stored?JSON.parse(stored):seed;if(!stored)persist(seed);}catch(e){state=seed;writeError='Could not read local workspace. Export your work before closing.';}
 selected=location.hash.slice(1)||state.jobs[0]?.id||Object.keys(state.drafts)[0];wire();render();
 $('#loading').hidden=true;$('.masthead').inert=false;$('#app').hidden=false;
 if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('#connection').textContent=navigator.onLine?'Available offline':'Offline · local workspace').catch(()=>$('#connection').textContent='Local workspace');}
}
init().catch(error=>{$('#loading').textContent='Workspace could not open. '+error.message;console.error(error);});
