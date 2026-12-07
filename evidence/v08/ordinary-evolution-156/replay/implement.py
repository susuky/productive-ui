from pathlib import Path
import re,json
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/ordinary-evolution-156'
S=R/'docs/studies/stillwork/refinement-49/demo';B=R/'docs/studies/plain-brief-bookshop/refinement-12';P=R/'docs/studies/plain-brief-photography/refinement-15'
def replace(t,old,new):
 if t.count(old)!=1:raise ValueError('Expected exact source once: '+old[:100]+' count '+str(t.count(old)))
 return t.replace(old,new)
f=S/'evolution.css'
css=(E/'alternative-a.css').read_text()+"""
@media(max-width:760px){
 .mode-after.design-a .document-title{font-size:1rem!important;line-height:1.4!important;padding-bottom:18px!important;border-bottom:1px solid #d7cfc2!important;margin-bottom:18px!important}
}
/* The empty workspace starts with the subject and message, at their natural height. */
body.mode-after.direction-b.design-a.empty-conversations .conversation-entry{align-items:flex-start}
body.mode-after.direction-b.design-a.empty-conversations .entry-form{max-width:48rem!important;min-height:0;grid-template-rows:auto auto auto auto;gap:20px!important;padding:20px 24px 24px!important}
body.mode-after.direction-b.design-a.empty-conversations .entry-subject{grid-row:2!important}
body.mode-after.direction-b.design-a.empty-conversations .entry-message{grid-row:3!important}
body.mode-after.direction-b.design-a.empty-conversations .entry-contact{grid-row:4!important}
body.mode-after.direction-b.design-a.empty-conversations .entry-message textarea{height:12rem;min-height:10rem;flex:none}
@media(max-width:760px){body.mode-after.direction-b.design-a.empty-conversations .entry-form{padding:12px 8px 20px!important}}
"""
f.write_text(f.read_text()+'\n'+css)
f=S/'demo.js';t=f.read_text()
t=replace(t,"let scene = ['inbox','editor','analytics'].includes(params.get('scene')) ? params.get('scene') : 'inbox';",
"""let returnView={};
try{returnView=JSON.parse(localStorage.getItem(storageKey+'.view')||'{}');}catch(_){}
let scene = ['inbox','editor','analytics'].includes(params.get('scene')) ? params.get('scene') : ['inbox','editor','analytics'].includes(returnView.scene) ? returnView.scene : !state.tickets.length&&state.notes.length ? 'editor' : 'inbox';""")
t=replace(t,"let selectedTicket = state.tickets.find(t=>t.status!=='archived')?.id ?? null;","let selectedTicket = state.tickets.some(t=>t.id===returnView.selectedTicket) ? returnView.selectedTicket : state.tickets.find(t=>t.status!=='archived')?.id ?? null;")
t=replace(t,"let inboxQuery = '', inboxFilter = 'active', detailOpen = scene==='editor'&&state.documentView?.detailOpen===true, notesQuery = '';","let inboxQuery = '', inboxFilter = 'active', detailOpen = returnView.scene===scene ? returnView.detailOpen===true : scene==='editor'&&state.documentView?.detailOpen===true, notesQuery = '';")
t=replace(t,"function setUrl() {","""function setUrl() {
  try{localStorage.setItem(storageKey+'.view',JSON.stringify({scene,selectedTicket,detailOpen}));}catch(_){}""")
t=replace(t,"function pushHistory(n){const h=histories.get(n.id)||{past:[],future:[]};h.past.push({title:n.title,body:n.body});if(h.past.length>60)h.past.shift();h.future=[];histories.set(n.id,h);}",
"""let editGroup=null,preparedEdit=null;
function editSnapshot(n,field=document.activeElement){
  const isField=field?.matches?.('#note-title,#note-body');
  return {title:n.title,body:n.body,...(isField?{field:field.id,start:field.selectionStart,end:field.selectionEnd,scrollTop:field.scrollTop}:{})};
}
function pushHistory(n,field){
  editGroup=null;
  const h=histories.get(n.id)||{past:[],future:[]};h.past.push(editSnapshot(n,field));
  if(h.past.length>60)h.past.shift();h.future=[];histories.set(n.id,h);
}
function beginNoteEdit(event){
  const field=event.target,n=noteById(),kind=event.inputType;
  const consecutive=['insertText','deleteContentBackward','deleteContentForward'].includes(kind)&&field.selectionStart===field.selectionEnd;
  const composing=event.isComposing||kind==='insertCompositionText';
  const joins=editGroup?.id===n.id&&editGroup.field===field.id&&editGroup.kind===kind&&(composing||(consecutive&&editGroup.caret===field.selectionStart));
  if(!joins)pushHistory(n,field);
  editGroup={id:n.id,field:field.id,kind,caret:field.selectionStart};preparedEdit=field;
}
function inputNote(event,key){
  const field=event.target,n=noteById();if(n[key]===field.value){preparedEdit=null;return;}
  if(preparedEdit!==field)pushHistory(n,field);
  n[key]=field.value;preparedEdit=null;if(editGroup)editGroup.caret=field.selectionStart;markDirty(n);
}""")
t=replace(t,"  to.push({title:n.title,body:n.body});\n  const next=from.pop();n.title=next.title;n.body=next.body;\n  $('#note-title').value=n.title;$('#note-body').value=n.body;markDirty(n);field?.focus({preventScroll:true});",
"""  editGroup=null;preparedEdit=null;to.push(editSnapshot(n,field));
  const next=from.pop();n.title=next.title;n.body=next.body;
  $('#note-title').value=n.title;$('#note-body').value=n.body;markDirty(n);
  const target=$('#'+(next.field||field?.id||'note-body'));target?.focus({preventScroll:true});
  if(target){const start=Math.min(next.start??target.selectionStart,target.value.length),end=Math.min(next.end??start,target.value.length);target.setSelectionRange(start,end);if(next.scrollTop!==undefined)target.scrollTop=next.scrollTop;}""")
t=replace(t,"$('#note-title')?.addEventListener('input',e=>{const n=noteById();if(n.title===e.target.value)return;pushHistory(n);n.title=e.target.value;markDirty(n);});","$('#note-title')?.addEventListener('input',e=>inputNote(e,'title'));")
t=replace(t,"$('#note-body')?.addEventListener('input',e=>{const n=noteById();if(n.body===e.target.value)return;pushHistory(n);n.body=e.target.value;markDirty(n);});","$('#note-body')?.addEventListener('input',e=>inputNote(e,'body'));")
t=replace(t,"  for(const field of [$('#note-title'),$('#note-body')]) field?.addEventListener('keydown',e=>{",
"""  for(const field of [$('#note-title'),$('#note-body')]){
    field?.addEventListener('beforeinput',beginNoteEdit);
    for(const type of ['pointerdown','blur','compositionstart','compositionend'])field?.addEventListener(type,()=>{editGroup=null;});
    field?.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))editGroup=null;});
  }
  for(const field of [$('#note-title'),$('#note-body')]) field?.addEventListener('keydown',e=>{""")
f.write_text(t)
f=B/'app.js';t=f.read_text()
t=replace(t,'function storageError(text){const el=$("#storageNotice");el.textContent=text;el.hidden=!text;}','function storageError(text){const el=$("#storageNotice");if(el.textContent!==text)el.textContent=text;if(el.hidden!==!text)el.hidden=!text;}')
t=replace(t,'function saveDrafts(){','function saveDrafts({feedback=false}={}){')
t=replace(t,'if(el){el.hidden=false;el.textContent=ok?"草稿已留在這台電腦":"草稿尚未存入這台電腦；輸入仍保留在畫面中。";}',
'if(el&&(feedback||!ok)){if(el.hidden)el.hidden=false;const text=ok?"草稿已留在這台電腦":"草稿尚未存入這台電腦；輸入仍保留在畫面中。";if(el.textContent!==text)el.textContent=text;}')
t=replace(t,"'<div class=\"cart-row\">'+cover(b,{mini:true})+'<div><h3>'+esc(b.title)+'</h3>","'<div class=\"cart-row\">'+cover(b,{mini:true})+'<div><h3><button type=\"button\" class=\"cart-title\" data-action=\"book\" data-id=\"'+esc(b.id)+'\">'+esc(b.title)+'</button></h3>")
old="""+'</span></button>').join("")+'</div><button class="icon-button desk-search-toggle" """
new="""+'</span></button>').join("")+'</div><select class="status-select" aria-label="預留狀態">'+Object.keys(statusText).map(s=>'<option value="'+s+'" '+(deskStatus===s?'selected':'')+'>'+statusText[s]+' '+counts[s]+'</option>').join("")+'</select><button class="icon-button desk-search-toggle" """
t=replace(t,old,new)
t=replace(t,'document.addEventListener("change",event=>{','''document.addEventListener("focusout",event=>{
 if(event.target.matches("[data-draft],[data-record-draft],[data-book-draft]"))saveDrafts({feedback:true});
});
document.addEventListener("change",event=>{
 if(event.target.matches(".status-select")){deskStatus=event.target.value;deskFeedback=null;renderReservations();return;}''')
f.write_text(t)
f=B/'evolution.css';f.write_text(f.read_text()+"""
/* Book names in a selection are navigation; the full identity opens in its detail. */
.cart-title{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;padding:0;text-align:left;font:inherit;color:inherit;width:100%;min-height:44px}
.cart-title:hover{text-decoration:underline;text-underline-offset:4px}
.cart-row h3{min-width:0}
.status-select{display:none}
@media(max-width:760px){
 .header-inner{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;padding:8px 16px;min-height:0}
 .header-inner>.brand{grid-column:1;grid-row:1}
 .header-inner>.header-actions{grid-column:2;grid-row:1}
 .header-inner>.main-nav{grid-column:1/-1;grid-row:2;display:flex;justify-content:space-between;margin:0;gap:4px}
 .main-nav button,.main-nav .staff-entry{font-size:.875rem;line-height:1.5;padding:6px 4px;margin:0}
 .brand-name{font-size:1.5rem;line-height:1.2}
 .cart-button{font-size:.8125rem;line-height:1.5;padding:6px 8px;gap:6px}
 .cart-button b{font-size:inherit}
 main{padding-top:12px}
 .desk-head{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
 .desk-toolbar{border-top:0;padding:0 0 8px;gap:12px}
 .desk-toolbar .status-tabs{display:none}
 .status-select{display:block;flex:1 1 0;min-width:0;min-height:44px;border:1px solid var(--control);border-radius:2px;background:var(--surface);font-size:1rem;line-height:1.5;padding:6px 10px}
 .desk-search-toggle{flex:none;min-width:44px;min-height:44px;margin:0}
 .desk-search.is-open{flex-basis:100%}
 .reservation-table .customer-button{font-size:1rem;line-height:1.5}
 .reservation-table .reservation-books>span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
 .row-actions{justify-content:flex-start;gap:12px}
 .row-actions>.text-button,.row-actions>.row-collect{font-size:.875rem;line-height:1.5;min-height:44px}
 dialog.sheet>.dialog-heading{padding:8px 16px}
 dialog.sheet>.dialog-heading h2{font-size:1.125rem;line-height:1.4}
 .cart-row{padding:12px 0}
 .cart-row h3{font-size:1rem;line-height:1.5;margin:0}
}
""")
f=P/'app.js';t=f.read_text()
t=replace(t,"function save({manual=false,edited=true}={}){","function save({manual=false,edited=true,quiet=false}={}){")
t=replace(t,"draft=next;dirty=false;storageError=false;setSaveStatus(manual?'詢問草稿已保存':'草稿已自動保存');return true;","draft=next;dirty=false;const recovered=storageError;storageError=false;if(!quiet||recovered)setSaveStatus(manual?'詢問草稿已保存':'草稿已自動保存');return true;")
t=replace(t,"form.addEventListener('input',event=>{if(!fields.includes(event.target.name)||draft[event.target.name]===event.target.value)return;draft[event.target.name]=event.target.value;dirty=true;syncTiming();save();renderSummary();fitBrief();});",
"""form.addEventListener('input',event=>{
 if(!fields.includes(event.target.name)||draft[event.target.name]===event.target.value)return;
 draft[event.target.name]=event.target.value;dirty=true;
 const selection=event.target.tagName==='SELECT'||['number','month','date'].includes(event.target.type);
 save({quiet:!selection});
 if(selection){syncTiming();renderSummary();}
});""")
t=replace(t,"form.addEventListener('change',event=>{if(!fields.includes(event.target.name)||draft[event.target.name]===event.target.value)return;draft[event.target.name]=event.target.value;syncTiming();save();renderSummary();});",
"""form.addEventListener('change',event=>{
 if(!fields.includes(event.target.name))return;
 const changed=draft[event.target.name]!==event.target.value;draft[event.target.name]=event.target.value;
 syncTiming();save({edited:changed});renderSummary();
});""")
start=t.index("let briefMeasurements=new Map();")
end=t.index("$('download-text').addEventListener",start)
t=t[:start]+"""document.querySelector('.text-preview').addEventListener('toggle',()=>{$('inquiry-text').value=inquiryText();});
"""+t[end:]
t=t.replace('requestAnimationFrame(fitBrief);','').replace('fitBrief();','')
t=t.replace('window.addEventListener(\'resize\',fitBrief);','')
# Mobile menu follows the same native destinations.
t=t.replace("window.addEventListener('hashchange',route);","window.addEventListener('hashchange',()=>{document.querySelector('.site-menu').open=false;route();});")
f.write_text(t)
f=P/'index.html';t=f.read_text()
t=replace(t,'<a class="inquiry-link" href="#inquiry">詢問草稿 <span id="draft-indicator" aria-hidden="true">↗</span></a>',
'''<a class="inquiry-link" href="#inquiry" aria-label="詢問草稿"><span class="inquiry-full-label">詢問草稿</span><span class="inquiry-short-label">詢問</span> <span id="draft-indicator" aria-hidden="true">↗</span></a>
<details class="site-menu"><summary aria-label="網站導覽" title="網站導覽"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><nav aria-label="網站導覽"><a href="#work">作品選輯</a><a href="#services">拍攝服務</a><a href="#about">關於慢日</a></nav></details>''')
f.write_text(t)
f=P/'evolution.css';f.write_text(f.read_text()+"""
/* Native field sizing lets continuous prose retain its browser editing transaction. */
#notes,#inquiry-text{field-sizing:content;height:auto;min-height:10em}
.inquiry-short-label,.site-menu{display:none}
@media(max-width:600px){
 .site-header{display:grid;grid-template-columns:minmax(0,1fr) auto 44px;align-items:center;gap:8px;padding-block:10px;position:relative}
 .site-header>.wordmark{grid-column:1;grid-row:1;font-size:1.375rem;line-height:1.15;min-width:0}
 .site-header>.wordmark>span{font-size:.625rem;line-height:1.4;letter-spacing:0;white-space:nowrap}
 .site-header>nav{display:none}
 .site-header>.inquiry-link{grid-column:2;grid-row:1;order:0;font-size:.875rem;line-height:1.5;margin:0;white-space:nowrap;min-height:44px;display:inline-flex;align-items:center;gap:4px}
 .inquiry-full-label{display:none}.inquiry-short-label{display:inline}
 #draft-indicator{font-size:.625rem}
 .site-menu{display:block;grid-column:3;grid-row:1;position:relative}
 .site-menu>summary{display:grid;place-items:center;list-style:none;min-width:44px;min-height:44px;border:1px solid var(--rule);cursor:pointer}
 .site-menu>summary::-webkit-details-marker{display:none}
 .site-menu>summary svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.5}
 .site-menu>nav{position:absolute;z-index:30;right:0;top:calc(100% + 8px);display:flex;flex-direction:column;align-items:stretch;background:var(--paper);border:1px solid var(--rule);padding:8px;width:min(18rem,calc(100vw - 32px));box-shadow:0 8px 24px #2b302e15;gap:0}
 .site-menu>nav>a{padding:8px 12px;font-size:1rem;line-height:1.5;min-height:44px;white-space:normal}
 .hero{padding-top:16px;gap:14px}
 .hero .hero-photo img{aspect-ratio:16/9;object-position:20% 50%}
 .hero h1{font-size:1.5rem;line-height:1.25}
 .hero .hero-photo figcaption{font-size:.75rem;line-height:1.5;margin-top:6px}
 .hero .hero-copy{gap:12px}
 .hero-description{font-size:.9375rem;line-height:1.6}
}
""")
(E/'composition-decision.json').write_text(json.dumps({'selected':'A desktop plus B mobile full-title scale and divider','reviewer':'root inspected actual A/B screenshots','fullTitlePreserved':True},indent=2))
print('Edited successor sources only')
