(() => {
'use strict';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
inbox:'M4 4h16v16H4z M4 13h5l2 3h2l2-3h5',
note:'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h5',
chart:'M4 3v17h17 M8 16v-5 M13 16V7 M18 16v-9',
search:'m21 21-5-5 M18 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
archive:'M4 4h16v5H4z M6 9v11h12V9 M10 13h4',
arrow:'m10 5-7 7 7 7 M3 12h18',
send:'m3 3 19 9-19 9 4-9-4-9 M7 12h15',
plus:'M12 5v14 M5 12h14',
check:'m5 12 4 4L19 6',
file:'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h5',
chevron:'m8 4 8 8-8 8',
more:'M4 12h.01 M12 12h.01 M20 12h.01',
undo:'M4 9h10a6 6 0 0 1 0 12 M4 9l5-5 M4 9l5 5',
redo:'M20 9H10a6 6 0 0 0 0 12 M20 9l-5-5 M20 9l-5 5',
grid:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
filter:'M3 5h18 M6 12h12 M9 19h6',
clock:'M12 7v5l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
download:'M12 3v12 m-5-5 5 5 5-5 M4 16v5h16v-5',
bolt:'m13 2-8 12h6l-1 8 9-13h-6z',
list:'M8 6h12 M8 12h12 M8 18h12 M3 6h1 M3 12h1 M3 18h1',
image:'M3 3h18v18H3z M3 17l6-6 5 5 3-3 4 4 M15 7h.01'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
const seedTickets = [
{id:1042,name:'Maya Chen',email:'maya@example.com',time:'3m',subject:'Can we move the launch date?',preview:'The team would love a few extra days to review.',body:'Hi Alex,\n\nWe finished the first round of testing. The workspace feels great, and the team would love a few extra days to review the import flow.\n\nCould we move the launch from Thursday to Monday? That would give us time to check the last few edge cases together.\n\nThanks,\nMaya',status:'open',color:'purple'},
{id:1041,name:'Leo Martin',email:'leo@example.com',time:'12m',subject:'A quick question about exports',preview:'Does the CSV include archived records too?',body:'Hi Alex,\n\nI am putting together our monthly report. Does the CSV export include archived records, or just the items in the current view?\n\nI need both for the finance team.\n\nThanks,\nLeo',status:'open',color:'orange'},
{id:1040,name:'Priya Shah',email:'priya@example.com',time:'24m',subject:'The new workspace is ready',preview:'Everything is set up for our Monday onboarding.',body:'Hi Alex,\n\nThe new workspace is ready and everyone has accepted their invitation. We are looking forward to the onboarding session on Monday.\n\nIs there anything you would like us to prepare?\n\nPriya',status:'waiting',color:'green'},
{id:1039,name:'Noah Wilson',email:'noah@example.com',time:'38m',subject:'Keyboard shortcut for search',preview:'Is there a way to jump directly to search?',body:'Hi,\n\nI spend a lot of time moving between projects. Is there a keyboard shortcut to focus search from anywhere in the app?\n\nNoah',status:'open',color:'blue'},
{id:1038,name:'Sofia Rossi',email:'sofia@example.com',time:'51m',subject:'Invoice details for November',preview:'Could you update the billing contact?',body:'Hi Alex,\n\nCould you update the billing contact for the November invoice? We now use accounts@example.com for all invoices.\n\nThank you,\nSofia',status:'waiting',color:'purple'},
{id:1037,name:'Ethan Park',email:'ethan@example.com',time:'1h',subject:'Import finished successfully',preview:'All 240 records came through. Thank you!',body:'Hi Alex,\n\nThe import finished and all 240 records came through with their attachments. Thank you for the quick help yesterday.\n\nEthan',status:'open',color:'green'},
{id:1036,name:'Amara Okafor',email:'amara@example.com',time:'1h',subject:'Feedback on the mobile view',preview:'The message composer is much easier to find.',body:'Hi,\n\nI tried the new mobile layout this morning. The message composer is much easier to find now. It would be useful to keep my draft when I switch tickets.\n\nAmara',status:'open',color:'orange'},
{id:1035,name:'Oliver Lee',email:'oliver@example.com',time:'2h',subject:'Sharing a saved report',preview:'Can I send the same view to the whole team?',body:'Hi Alex,\n\nI have a saved report with a few custom filters. Can I share that exact view with the rest of the team?\n\nOliver',status:'waiting',color:'blue'},
{id:1034,name:'Isabella Garcia',email:'isabella@example.com',time:'2h',subject:'A small change to our plan',preview:'We would like to add two more seats.',body:'Hello,\n\nWe have two new teammates joining next week and would like to add two seats to our current plan. What is the easiest way to do that?\n\nIsabella',status:'open',color:'purple'},
{id:1033,name:'Lucas Brown',email:'lucas@example.com',time:'3h',subject:'Thanks for sorting that out',preview:'The data looks right after the refresh.',body:'Hi Alex,\n\nThe dashboard data looks right after the refresh. Everything matches the numbers in our export now.\n\nThanks again,\nLucas',status:'open',color:'green'},
{id:1032,name:'Ava Thompson',email:'ava@example.com',time:'3h',subject:'Setting up our first project',preview:'We have a few questions about the workflow.',body:'Hi Alex,\n\nWe are setting up our first project and have a few questions about how statuses work across the team. Could we walk through an example together?\n\nAva',status:'waiting',color:'orange'},
{id:1031,name:'James Kim',email:'james@example.com',time:'4h',subject:'Keeping our notes in sync',preview:'Our team switches between desktop and mobile.',body:'Hi Alex,\n\nOur team switches between desktop and mobile during the day. How do we know when a note has finished syncing?\n\nJames',status:'open',color:'blue'}
];
const seedNotes = [
{id:1,title:'A quieter workspace',body:'# The goal\n\nHelp people finish the work they opened the app to do. Give their content the clearest space on the screen.\n\n# What changes\n\nKeep the page title, search, and primary action together. Move occasional actions into the places where they belong.\n\nRemove the subtitle that repeats the title. Let alignment and spacing show what belongs together.\n\n# Everyday interactions\n\nMake common actions feel immediate. Keep drafts when people switch views. Let them undo an accidental archive.\n\nUse a visible label for an unfamiliar action. Keep keyboard focus easy to follow.\n\n# Ready to ship\n\nOpen the app at a narrow width. Create something, edit it, save it, and reopen it. Try the same task with the keyboard.\n\nThe finished screen should feel calm because every element has a job.',time:'Edited just now'},
{id:2,title:'Customer interview notes',body:'# What we heard\n\nPeople switch between the inbox and their notes several times an hour. They want the selected conversation to stay in place when they return.\n\n# Useful details\n\nShow the sender and subject together. Keep the latest reply readable without opening another panel.\n\n# Next session\n\nAsk someone to find an old conversation and send a reply on their phone.',time:'Edited 20 min ago'},
{id:3,title:'Release checklist',body:'# Before release\n\n- Open every navigation destination.\n- Complete the main task with a keyboard.\n- Save an edit and reload the page.\n- Check empty results and a long title.\n- Keep the composer visible on a small screen.\n\n# Screenshots\n\nUse the same viewport and data for the comparison.\n\n# Publish\n\nExplain the useful change in one sentence. Include a working example.',time:'Edited 1 hour ago'},
{id:4,title:'Inbox improvements',body:'# Find the next reply\n\nShow open conversations first, with a short subject and preview. Keep the filter next to search.\n\n# Keep the flow\n\nAfter archiving, move to the next conversation. Offer Undo in the confirmation.\n\n# Drafts\n\nKeep a separate draft for each conversation.',time:'Edited yesterday'},
{id:5,title:'Chart decisions',body:'# Meaning first\n\nGive the chart a clear unit and date range. Leave a gap where data is missing.\n\n# Table view\n\nKeep the same date range in the table. Show missing observations as a dash.\n\n# Readable on mobile\n\nReduce tick labels while keeping the data points.',time:'Edited yesterday'},
{id:6,title:'Design tokens',body:'# Color\n\nUse one accent for the selected item and primary action.\n\n# Type\n\nUse a familiar system font. Reserve the largest type for the document itself.\n\n# Spacing\n\nUse tighter spacing for related controls and larger gaps between separate tasks.',time:'Edited 2 days ago'}
];
const storageKey = 'productive-ui-demo-v1';
const fresh = () => ({tickets:[],notes:[],activity:[]});
let state = fresh();
try { const saved = localStorage.getItem(storageKey); if (saved) { const parsed=JSON.parse(saved); if (Array.isArray(parsed.tickets)&&Array.isArray(parsed.notes)) state=parsed; }} catch (_) {}
state.activity = Array.isArray(state.activity) ? state.activity : [];
let savedNotes = state.notes.map(n=>({...n}));
const recoveredDrafts = Array.isArray(state.noteDrafts) ? state.noteDrafts : [];
const recoveredSelection = state.selectedNote;
const recoveredNotes = new Map([...savedNotes,...recoveredDrafts].map(n=>[n.id,{...n}]));
const recoveredOrder = Array.isArray(state.noteOrder) ? state.noteOrder : [...recoveredNotes.keys()];
state.notes = [...recoveredOrder.filter(id=>recoveredNotes.has(id)).map(id=>recoveredNotes.get(id)),...Array.from(recoveredNotes.values()).filter(n=>!recoveredOrder.includes(n.id))];
const params = new URLSearchParams(location.search);
document.body.classList.toggle('direction-a',params.get('layout')==='rail');
document.body.classList.toggle('direction-b',params.get('layout')!=='rail');
let returnView={};
try{returnView=JSON.parse(localStorage.getItem(storageKey+'.view')||'{}');}catch(_){}
let scene = ['inbox','editor','analytics'].includes(params.get('scene')) ? params.get('scene') : ['inbox','editor','analytics'].includes(returnView.scene) ? returnView.scene : !state.tickets.length&&state.notes.length ? 'editor' : 'inbox';
let mode = params.get('mode') === 'before' ? 'before' : 'after';
let selectedTicket = state.tickets.some(t=>t.id===returnView.selectedTicket) ? returnView.selectedTicket : state.tickets.find(t=>t.status!=='archived')?.id ?? null;
let selectedNote = state.notes.some(n=>n.id===recoveredSelection) ? recoveredSelection : state.notes[0]?.id ?? null;
let replyPosition = returnView.replyPosition || null;
let inboxQuery = returnView.inboxQuery || '', inboxFilter = returnView.inboxFilter || 'active', detailOpen = returnView.scene===scene ? returnView.detailOpen===true : scene==='editor'&&state.documentView?.detailOpen===true, notesQuery = '';
let range = 14, analyticsView = 'chart', editorPreview = true;
let undoArchive = null, toastTimer;
const positions = new Map(state.documentView?.positions);
let renderedScene = null;
let renderedRecord = null;
const histories = new Map(), dirtyNotes = new Set();
let lastNoteId = Math.max(0,...state.notes.map(n=>n.id));
for(const n of recoveredDrafts){
  const saved=savedNotes.find(item=>item.id===n.id);
  if(noteChanged(n,saved)){
    dirtyNotes.add(n.id);
    histories.set(n.id,{past:[{title:saved?.title??'Untitled',body:saved?.body??'',...(saved?.attachments?{attachments:saved.attachments}:{})}],future:[]});
  }
}
document.body.classList.toggle('embed',params.get('embed')==='1');
const ticketById = () => state.tickets.find(t=>t.id===selectedTicket);
const noteById = () => state.notes.find(n=>n.id===selectedNote);

function readOriginalImage(file) {
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('read'));
  reader.onload=()=>{const image=new Image();image.onerror=()=>reject(new Error('image'));image.onload=()=>resolve({id:crypto.randomUUID(),name:file.name,type:file.type,size:file.size,lastModified:file.lastModified,width:image.naturalWidth,height:image.naturalHeight,dataURL:reader.result});image.src=reader.result;};
  reader.readAsDataURL(file);
 });
}
function validOriginalImage(image) {
 return image&&typeof image.id==='string'&&typeof image.name==='string'&&typeof image.type==='string'&&Number.isFinite(image.size)&&Number.isFinite(image.lastModified)&&image.width>0&&image.height>0&&typeof image.dataURL==='string'&&/^data:image\/[a-z0-9.+-]+;base64,/i.test(image.dataURL);
}
function noteChanged(note,saved) {
 const images=note.attachments||[],previous=saved?.attachments||[];
 return !saved||saved.title!==note.title||saved.body!==note.body||images.length!==previous.length||images.some((image,index)=>image.id!==previous[index]?.id);
}
function noteImages(note) {
 return (note.attachments||[]).map(image=>'<figure data-image="'+esc(image.id)+'"><button type="button" class="document-image-link" data-open-image="'+esc(image.id)+'" aria-label="View original '+esc(image.name)+'"><img src="'+esc(image.dataURL)+'" alt="" width="'+image.width+'" height="'+image.height+'"><span>'+esc(image.name)+'</span></button><a class="document-image-download" href="'+esc(image.dataURL)+'" download="'+esc(image.name)+'">Download original</a></figure>').join('');
}
function refreshNoteImages(){
 const container=$('#note-images'),note=noteById();if(!container||!note)return;
 container.innerHTML=noteImages(note);container.hidden=!note.attachments?.length;
 for(const button of $$('[data-open-image]',container))button.onclick=()=>openNoteImage(button.dataset.openImage);
}
function openNoteImage(id){
 const note=noteById(),image=note?.attachments?.find(item=>item.id===id);if(!image)return;
 const dialog=$('#note-original-dialog'),stage=$('#note-original-stage'),view=$('#note-original-image'),size=$('#note-original-size');
 $('#note-original-title').textContent=image.name;
 $('#note-original-meta').textContent=image.width+' × '+image.height+' · '+image.type+' · '+image.size.toLocaleString()+' bytes';
 view.src=image.dataURL;view.alt=image.name;stage.classList.remove('actual');size.textContent='Actual size';size.setAttribute('aria-pressed','false');
 const link=$('#note-original-download');link.href=image.dataURL;link.download=image.name;
 size.onclick=()=>{const actual=stage.classList.toggle('actual');size.textContent=actual?'Fit image':'Actual size';size.setAttribute('aria-pressed',String(actual));};
 $('#note-original-close').onclick=()=>dialog.close();
 $('#note-original-remove').onclick=()=>{pushHistory(note);note.attachments=note.attachments.filter(item=>item.id!==id);markDirty(note);refreshNoteImages();dialog.close();$('#attach-note-image')?.focus();};
 dialog.showModal();
}
async function attachNoteImages(files){
 if(!files.length)return;const note=noteById(),button=$('#attach-note-image');button.disabled=true;
 try{
  const images=await Promise.all([...files].map(readOriginalImage));
  pushHistory(note);note.attachments=[...(note.attachments||[]),...images];
  if(note.id===selectedNote){markDirty(note);refreshNoteImages();$('#note-images').scrollIntoView({block:'nearest'});}else persist();
 }catch(_){toast('That image could not be opened. Choose an image file.');}
 finally{button.disabled=false;$('#note-image-file').value='';}
}
function workspaceSnapshot(notes = savedNotes, working = state.notes, selection = selectedNote) {
  const noteDrafts=working.filter(n=>noteChanged(n,notes.find(item=>item.id===n.id))).map(n=>({...n}));
  return {tickets:state.tickets,notes,noteDrafts,noteOrder:working.map(n=>n.id),selectedNote:selection,activity:state.activity};
}
function documentViewSnapshot() {
  rememberWorkspacePosition();
  return {preview:editorPreview,detailOpen:scene==='editor'&&detailOpen,positions:[...positions].filter(([key])=>key.startsWith('editor-'))};
}
let workspaceStored = true;
function persist(notes = savedNotes, working = state.notes, selection = selectedNote) {
  const documentView=documentViewSnapshot();
  try { localStorage.setItem(storageKey,JSON.stringify({...workspaceSnapshot(notes,working,selection),documentView})); workspaceStored=true; return true; }
  catch (_) { workspaceStored=false; return false; }
}


const activityKinds = ['conversation','reply','document','archive','restore','edit'];
function persistActivity(kind, recordId, notes = savedNotes, working = state.notes, selection = selectedNote) {
  const id = state.activity.reduce((latest, item) => Math.max(latest, item.id + 1), Date.now());
  state.activity.push({id, kind, recordId, at:new Date().toISOString()});
  if (persist(notes,working,selection)) return true;
  state.activity.pop();
  return false;
}
function latestActivity(kind,id) {
  return state.activity.filter(item=>item.recordId===id&&(kind==='document'?item.kind==='document':item.kind!=='document')).reduce((latest,item)=>!latest||Date.parse(item.at)>Date.parse(latest)?item.at:latest,'');
}
function activityLabel(at,now=Date.now()) {
  const date=new Date(at),age=now-date.getTime();
  if(age>=0&&age<60000)return 'Just now';
  if(age>=60000&&age<3600000)return Math.floor(age/60000)+'m ago';
  if(age>=3600000&&age<86400000)return Math.floor(age/3600000)+'h ago';
  return new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',...(date.getFullYear()!==new Date(now).getFullYear()?{year:'numeric'}:{})}).format(date);
}
function activityTime(kind,id) {
  return activityTimestamp(latestActivity(kind,id));
}
function activityTimestamp(at) {
  if(!at)return '';
  const absolute=new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(new Date(at));
  return '<time data-activity-time datetime="'+esc(at)+'" title="'+esc(absolute)+'">'+esc(activityLabel(at))+'</time>';
}
function refreshActivityTimes() {
  $$('time[data-activity-time]').forEach(node=>{node.textContent=activityLabel(node.dateTime);});
}
setInterval(refreshActivityTimes,30000);
window.addEventListener('focus',refreshActivityTimes);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshActivityTimes();});
function hasUntouchedExamples() {
  return state.tickets.some(t=>seedTickets.some(s=>s.id===t.id&&Object.keys(s).every(k=>s[k]===t[k])&&!t.replies.length&&!t.draft)&&!state.notes.some(n=>n.conversationId===t.id)&&!state.activity.some(e=>e.recordId===t.id&&e.kind!=='document')) ||
    state.notes.some(n=>seedNotes.some(s=>s.id===n.id&&s.title===n.title&&s.body===n.body)&&n.conversationId===undefined&&!dirtyNotes.has(n.id)&&!state.activity.some(e=>e.recordId===n.id&&e.kind==='document'));
}
function openConversationForm(id = null) {
  const t = state.tickets.find(item=>item.id===id);
  const form = $('#conversation-form');
  form.dataset.record = t ? String(t.id) : '';
  $('#conversation-form-title').textContent = t ? 'Edit conversation' : 'New conversation';
  for (const key of ['name','email','subject','body']) form.elements[key].value = t?.[key] ?? '';
  $('#conversation-dialog').showModal();
  form.elements[t ? 'body' : 'subject'].focus({preventScroll:true});
  $('#conversation-dialog').scrollTop=0;
}
function saveConversation(event) {
  event.preventDefault();
  const form = event.currentTarget, values = Object.fromEntries(new FormData(form));
  if (!values.name.trim() || !values.subject.trim() || !values.body.trim()) return;
  const id = form.dataset.record ? Number(form.dataset.record) : state.tickets.reduce((latest,t)=>Math.max(latest,t.id+1),1);
  const previous = state.tickets.find(t=>t.id===id);
  const next = {...(previous || {id,time:'Now',status:'open',color:'blue',replies:[],draft:''}), ...values, preview:values.body};
  if(previous) state.tickets[state.tickets.indexOf(previous)] = next;
  else state.tickets.unshift(next);
  if (!persistActivity(previous ? 'edit' : 'conversation',id)) {
    if(previous) state.tickets[state.tickets.indexOf(next)] = previous; else state.tickets.shift();
    toast('Conversation remains in the form. Browser storage is unavailable.');
    return;
  }
  if(form.id==='inbox-start-form')conversationEntry=null;
  selectedTicket=id;inboxQuery='';inboxFilter=next.status==='archived'?'archived':'active';detailOpen=true;
  $('#conversation-dialog').close();scene='inbox';render();
  toast(previous?'Conversation updated.':'Conversation saved.');
  $('#reply-text')?.focus({preventScroll:true});
}
$('#conversation-form').addEventListener('submit',saveConversation);
$('#cancel-conversation').addEventListener('click',()=>$('#conversation-dialog').close());
function downloadReply(index) {
  const t=ticketById(),reply=t?.replies[index];if(typeof reply!=='string')return;
  const content='To: '+t.name+(t.email?' <'+t.email+'>':'')+'\nSubject: '+t.subject+'\nConversation: #'+t.id+'\n\n'+reply;
  const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');
  a.href=url;a.download='stillwork-reply-'+t.id+'-'+(index+1)+'.txt';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Reply downloaded.',null,null,true);
}

function placeToast(){
 const box=$('#toast');if(!box)return;
 box.classList.remove('inline-feedback');if(box.parentElement!==document.body)document.body.append(box);
 box.style.bottom='';
 if(box.hidden)return;
 if(scene==='editor'&&$('.editor-panel')){
  box.classList.add('inline-feedback');$('.editor-panel').append(box);return;
 }
 const action=scene==='inbox'?$('#send-reply'):scene==='editor'?$('#save-note'):null;
 if(!action||!action.getClientRects().length)return;
 const notice=box.getBoundingClientRect(),button=action.getBoundingClientRect();
 if(notice.bottom>button.top&&notice.top<button.bottom)box.style.bottom=Math.max(12,innerHeight-button.top+8)+'px';
}
function toast(message,action,callback,completed=false) {
  const box=$('#toast');if(completed&&!action&&!box.hidden&&$('button',box))return;
  if(scene==='editor'&&completed&&!action&&/^Document (?:is )?saved\.$/.test(message)){box.hidden=true;return;}
  clearTimeout(toastTimer);box.replaceChildren();box.dataset.completed=String(completed);
  const text=document.createElement('span');text.textContent=message;box.append(text);
  if(action){const b=document.createElement('button');b.textContent=action;b.addEventListener('click',()=>{box.hidden=true;callback();});box.append(b);}
  box.hidden=false;placeToast();
  if(!action)toastTimer=setTimeout(()=>{box.hidden=true;},4200);
}
function saveView() {
  const activeDraft = ticketById()?.draft?.trim();
  const reply = activeDraft ? {inboxQuery,inboxFilter,replyPosition} : {};
  try{localStorage.setItem(storageKey+'.view',JSON.stringify({scene,selectedTicket,detailOpen,...reply}));}catch(_){}
}
function setUrl() {
  saveView();
  const u=new URL(location.href);u.searchParams.set('scene',scene);u.searchParams.set('mode',mode);
  try {history.replaceState(null,'',u);} catch (_) {}
}
function nav() {
  return '<aside class="app-sidebar"><div class="app-logo"><span class="logo-icon">'+icon('bolt')+'</span><span class="app-name">Stillwork</span></div><div class="sidebar-label">Workspace</div><nav class="side-nav" aria-label="Workspace"><button data-nav="inbox"'+(scene==='inbox'?' aria-current="page"':'')+'>'+icon('inbox')+'Conversations<span class="count">'+state.tickets.filter(t=>t.status!=='archived').length+'</span></button><button data-nav="editor"'+(scene==='editor'?' aria-current="page"':'')+'>'+icon('note')+'Documents</button><button data-nav="analytics"'+(scene==='analytics'?' aria-current="page"':'')+'>'+icon('chart')+'Analytics</button></nav></aside>';
}
function heading(title,subtitle,actions,count='') {
  return '<header class="workspace-heading"><div><h1>'+title+'</h1><p class="heading-subtitle before-only">'+subtitle+'</p></div>'+(count?'<span class="heading-count">'+count+'</span>':'')+'<div class="heading-actions">'+actions+'</div></header>';
}
function banner(title,body) {return '<section class="intro-banner before-only"><h2>'+title+'</h2><p>'+body+'</p></section>';}
function syncControls() {
  document.body.dataset.scene=scene;
  document.body.classList.toggle('empty-conversations',scene==='inbox'&&!state.tickets.length);
  document.body.classList.toggle('compact-document',mode==='after'&&scene==='editor'&&detailOpen&&matchMedia('(max-width:760px)').matches);
  document.body.classList.toggle('compact-conversation',mode==='after'&&scene==='inbox'&&detailOpen&&matchMedia('(max-width:760px)').matches);
  $('#current-scene').textContent=({inbox:'Conversations',editor:'Documents',analytics:'Analytics'})[scene];
  $('.scene-picker>summary').setAttribute('aria-label','Workspace: '+$('#current-scene').textContent+'; change view');
  $('.current-mode').textContent=mode==='after'?'':'Before';
  $$('[data-comparison]').forEach(el=>el.hidden=params.get('compare')!=='1');
  $('#reset-data').hidden=!hasUntouchedExamples();
  document.body.classList.toggle('mode-before',mode==='before');
  document.body.classList.toggle('mode-after',mode==='after');
  $$('button[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===scene)));
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  setUrl();
  if(params.get('embed')==='1' && parent!==window) parent.postMessage({type:'productive-ui-state',scene,mode},location.origin==='null'?'*':location.origin);
}
function setMode(next) {
  const row=scene==='inbox'?$('[data-ticket="'+selectedTicket+'"]'):scene==='editor'?$('[data-note="'+selectedNote+'"]'):null;
  const list=scene==='inbox'?$('#ticket-list'):$('.notes-panel');
  const rect=row?.getBoundingClientRect(),clip=list?.getBoundingClientRect();
  const wasVisible=rect&&clip&&rect.height>0&&rect.bottom>clip.top&&rect.top<clip.bottom;
  mode=next;render();
  if(scene==='analytics'&&$('.chart-area'))$('.chart-area').innerHTML=chart(activityDays().slice(-range));
  if(scene==='editor'){fitDocumentTitle();placeDocumentMeta();}
  if(wasVisible)row.scrollIntoView({block:'nearest',inline:'nearest'});
}
function rememberWorkspacePosition() {
  if(!renderedScene)return;
  const list=$('#ticket-list') || $('.notes-panel');
  if(list && list.clientHeight) positions.set(renderedScene+'-list',list.scrollTop);
  const content=$('.thread-content') || documentScrollport() || $('.analytics-workspace');
  if(content && content.clientHeight) positions.set(renderedScene+'-'+renderedRecord,content.scrollTop);
  if(renderedScene==='editor')rememberDocumentPosition(renderedRecord);
  const reply=$('#reply-text');
  if(renderedScene==='inbox' && reply?.clientHeight && reply.value.trim()){
    replyPosition={id:renderedRecord,start:reply.selectionStart,end:reply.selectionEnd,direction:reply.selectionDirection,scrollTop:reply.scrollTop,threadTop:content.scrollTop};
  }
}
function render() {
  $('.demo-bar').append($('.demo-options'));
  rememberWorkspacePosition();
  if(scene==='inbox'&&!visibleTickets().some(t=>t.id===selectedTicket))selectedTicket=visibleTickets()[0]?.id??null;
  syncControls();
  $$('button[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===scene)));
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  const content=scene==='inbox'?inbox():scene==='editor'?editor():analytics();
  const feedback=$('#toast');if(feedback)document.body.appendChild(feedback);
  $('#workspace').innerHTML='<div class="app-shell">'+nav()+'<section class="app-main">'+content+'</section></div>';
  $$('[data-nav]').forEach(b=>b.addEventListener('click',()=>changeScene(b.dataset.nav)));
  if(scene==='inbox')bindInbox();else if(scene==='editor')bindEditor();else bindAnalytics();
  renderedScene=scene;renderedRecord=scene==='inbox'?selectedTicket:scene==='editor'?selectedNote:'data';
  const list=$('#ticket-list') || $('.notes-panel');
  if(list) list.scrollTop=positions.get(scene+'-list')||0;
  const region=$('.thread-content') || documentScrollport() || $('.analytics-workspace');
  if(region) region.scrollTop=positions.get(scene+'-'+renderedRecord)||0;
  if(scene==='editor'){
    const area=$('#note-body'),saved=positions.get('editor-write-'+selectedNote),reading=positions.get('editor-read-'+selectedNote);
    if(editorPreview&&reading?.offset===0&&reading.top>=0)region.scrollTop=0;
    if(area&&saved){area.setSelectionRange(saved.start,saved.end,saved.direction);area.scrollTop=saved.areaScrollTop;}
  }
  placeTransfer();placeToast();bindWorkspaceMenus();
}
function resumeReply() {
  const reply=$('#reply-text');
  if(mode!=='after'||!reply?.value.trim()||!reply.clientHeight)return;
  reply.focus({preventScroll:true});
  if(replyPosition?.id===selectedTicket){
    const {start,end,direction,scrollTop}=replyPosition;
    reply.setSelectionRange(start,end,direction);
    reply.scrollTop=scrollTop;
    $('.thread-content').scrollTop=replyPosition.threadTop;
  }else{
    reply.setSelectionRange(reply.value.length,reply.value.length);
  }
  fitReply();
}
function changeScene(next){
  $('.scene-picker').open=false;
  if(next===scene)return;
  const fromSidebar=document.activeElement?.matches('[data-nav]');
  scene=next;
  const ticket=ticketById();
  detailOpen=Boolean(scene==='inbox'&&mode==='after'&&ticket?.draft.trim()&&ticket.status!=='archived');
  render();
  if(detailOpen)resumeReply();
  else if(fromSidebar)$('[data-nav="'+scene+'"]')?.focus();
}
function visibleTickets() {
  return state.tickets.filter(t=>(inboxFilter==='archived'?t.status==='archived':inboxFilter==='open'?t.status==='open':inboxFilter==='waiting'?t.status==='waiting':t.status!=='archived')&&(t.name+' '+t.email+' '+t.subject+' '+t.body+' '+t.replies.join(' ')).toLowerCase().includes(inboxQuery.toLowerCase()));
}
let conversationEntry=null;
function inbox() {
  if(mode==='after'&&!state.tickets.length)return heading('Conversations','','','0 conversations')+
    '<section class="conversation-entry" aria-label="New conversation"><form id="inbox-start-form" class="entry-form"><div class="entry-heading"><h1>New conversation</h1><div class="entry-actions"><button class="btn primary" type="submit" aria-label="Save conversation">Save</button></div></div><label class="entry-subject">Subject<input name="subject" placeholder="Conversation subject" value="'+esc(conversationEntry?.subject||'')+'" required></label><label class="entry-message">Message or call note<textarea name="body" rows="10" placeholder="Write the message…" required>'+esc(conversationEntry?.body||'')+'</textarea></label><div class="entry-contact"><label>Name<input name="name" autocomplete="name" placeholder="Full name" value="'+esc(conversationEntry?.name||'')+'" required></label><label>Email<input name="email" type="email" autocomplete="email" placeholder="name@example.com" value="'+esc(conversationEntry?.email||'')+'"></label></div></form></section>';
  const active=state.tickets.filter(t=>t.status!=='archived').length;
  return heading('Conversations','Keep conversations and reply drafts together on this device.','<button class="btn before-control" id="show-archive">'+icon('archive')+'Archived</button>',active+(active===1?' conversation':' conversations'))+
    banner('Your conversations, all in one place','Save conversations, prepare replies, and keep a record of your work.')+
    '<div class="workspace-toolbar inbox-filters before-control"><button aria-pressed="'+(inboxFilter==='active')+'" class="filter-chip '+(inboxFilter==='active'?'active':'')+'" data-filter="active">All messages</button><button aria-pressed="'+(inboxFilter==='open')+'" class="filter-chip '+(inboxFilter==='open'?'active':'')+'" data-filter="open">Needs reply</button><button aria-pressed="'+(inboxFilter==='waiting')+'" class="filter-chip '+(inboxFilter==='waiting'?'active':'')+'" data-filter="waiting">Waiting</button></div>'+
    '<div class="inbox-workspace '+(detailOpen?'mobile-detail':'')+'" data-workspace data-role="workspace-content"><section class="inbox-list-panel" aria-label="Conversations"><div class="list-top"><label class="search">'+icon('search')+'<span class="visually-hidden">Search conversations</span><input id="inbox-search" type="search" placeholder="Search" value="'+esc(inboxQuery)+'"></label><label class="visually-hidden" for="inbox-filter">Conversation status</label><select id="inbox-filter"><option value="active"'+(inboxFilter==='active'?' selected':'')+'>All active</option><option value="open"'+(inboxFilter==='open'?' selected':'')+'>Needs reply</option><option value="waiting"'+(inboxFilter==='waiting'?' selected':'')+'>Waiting</option><option value="archived"'+(inboxFilter==='archived'?' selected':'')+'>Archived</option></select><button class="btn" id="new-conversation" aria-label="New conversation" title="New conversation">'+icon('plus')+'</button></div><div class="ticket-list" id="ticket-list">'+ticketList()+'</div></section><section class="thread" id="thread" aria-label="Conversation">'+thread()+'</section></div>';
}
function ticketList() {
 const tickets=visibleTickets();
 if(!tickets.length)return '<div class="empty"><strong>No conversations</strong>'+(inboxQuery?'Try a different search.':inboxFilter==='archived'?'Archived messages will appear here.':'You are all caught up.')+'</div>';
 return tickets.map(t=>'<button class="ticket '+(selectedTicket===t.id?'selected':'')+'" data-ticket="'+t.id+'" data-record aria-pressed="'+(selectedTicket===t.id)+'"><span class="ticket-avatar" aria-hidden="true">'+esc(t.name.split(/\s+/).map(x=>x[0]).slice(0,2).join(''))+'</span><span class="ticket-copy"><span class="ticket-top"><span class="ticket-name">'+esc(t.name)+'</span>'+(t.draft?.trim()?'<span class="ticket-draft">Draft</span>':t.status==='open'?'<span class="ticket-dot" aria-label="Needs reply"></span>':'')+'<span class="ticket-time">'+activityTime('conversation',t.id)+'</span></span><span class="ticket-subject">'+esc(t.subject)+'</span><span class="ticket-preview">'+esc(t.draft?.trim()||t.preview)+'</span></span></button>').join('');
}
function thread() {
  const t=ticketById();
  if(!t)return '<div class="empty"><strong>No conversation selected</strong></div>';
  const status=t.status==='waiting'?'Waiting':t.status==='archived'?'Archived':'Open';
  const linked=state.notes.filter(n=>n.conversationId===t.id);
  const replyEvents=state.activity.filter(item=>item.kind==='reply'&&item.recordId===t.id);
  const replyTime=i=>activityTimestamp(replyEvents[i-(t.replies.length-replyEvents.length)]?.at);
  const documentAction='<details class="thread-documents-menu"><summary aria-label="Conversation documents">'+icon('note')+'<span>Documents</span>'+(linked.length?'<span class="linked-count">'+linked.length+'</span>':'')+'</summary><div>'+linkedDocumentActions(t.id)+'<button id="new-linked-note" type="button">'+icon('plus')+'New document</button>'+(state.notes.length?'<button id="link-existing-note" type="button">'+icon('note')+'Link existing document</button>':'')+'</div></details>';
  const reply=t.status==='archived'?'':'<form class="reply-box" id="reply-form"><div class="reply-heading-row"><label class="reply-label" for="reply-text">Reply to '+esc(t.name.split(' ')[0])+'</label><span id="reply-draft-state" role="status" aria-live="polite"'+(!t.draft.trim()?' hidden':'')+'>'+(workspaceStored?'Draft kept':'Kept in this tab')+'</span></div><textarea id="reply-text" placeholder="Write a reply…">'+esc(t.draft)+'</textarea><div class="reply-bottom"><span class="shortcut">Ctrl / ⌘ + Enter</span><button type="submit" class="btn primary"'+(!t.draft.trim()?' disabled':'')+' id="send-reply">Save reply '+icon('send')+'</button></div></form>';
  return '<header class="thread-top"><button class="btn mobile-back" id="back-inbox" aria-label="Back to conversations">'+icon('arrow')+'</button>'+(t.status==='archived'?'':'<button class="btn reply-jump" id="jump-reply" type="button">Reply</button>') +documentAction+'<details class="thread-actions"><summary aria-label="Conversation actions" title="Conversation actions">'+icon('more')+'</summary><div><button id="edit-conversation" type="button">Edit conversation</button><button id="archive-ticket" type="button">'+(t.status==='archived'?'Restore conversation':'Archive conversation')+'</button></div></details></header><div class="thread-content"><h2>'+esc(t.subject)+'</h2><div class="conversation-contact"><span class="person-avatar" aria-hidden="true">'+esc(t.name.split(/\s+/).map(x=>x[0]).slice(0,2).join(''))+'</span><span><strong>'+esc(t.name)+'</strong>'+(t.email?'<a href="mailto:'+esc(t.email)+'">'+esc(t.email)+'</a>':'')+'</span></div><div class="thread-meta"><span class="tag '+t.status+'">'+status+'</span><span>#'+t.id+'</span>'+activityTime('conversation',t.id)+'</div><div class="message original-message">'+esc(t.body)+'</div>'+t.replies.map((r,i)=>'<article class="sent-message reply-entry" aria-label="Reply '+(i+1)+'"><span class="reply-heading"><strong>Saved reply</strong>'+replyTime(i)+'<button class="btn reply-download" type="button" data-download-reply="'+i+'" aria-label="Download reply '+(i+1)+'" title="Download reply '+(i+1)+'">'+icon('download')+'<span>Download</span></button></span><p>'+esc(r)+'</p></article>').join('')+(mode==='after'?reply:'')+'</div>'+(mode==='before'?reply:'');
}
function bindTicketList() {
  $$('[data-ticket]').forEach(b=>b.addEventListener('click',()=>{selectedTicket=Number(b.dataset.ticket);detailOpen=true;render();if(matchMedia('(max-width:760px)').matches)$('#back-inbox')?.focus();else $('[data-ticket="'+selectedTicket+'"]')?.focus({preventScroll:true});}));
}
function bindInbox() {
  const start=$('#inbox-start-form');
  if(start){start.addEventListener('input',()=>{conversationEntry=Object.fromEntries(new FormData(start));});start.addEventListener('submit',saveConversation);return;}
  bindTicketList();
  $('#new-conversation').addEventListener('click',()=>openConversationForm());
  $('#inbox-search').addEventListener('input',e=>{
    inboxQuery=e.target.value;
    const previous=selectedTicket;
    if(!visibleTickets().some(t=>t.id===selectedTicket))selectedTicket=visibleTickets()[0]?.id??null;
    $('#ticket-list').innerHTML=ticketList();$('#ticket-list').scrollTop=0;bindTicketList();
    if(previous!==selectedTicket){$('.demo-bar').append($('.demo-options'));$('#thread').innerHTML=thread();renderedRecord=selectedTicket;bindThread();placeTransfer();}
  });
  $('#inbox-filter').addEventListener('change',e=>{inboxFilter=e.target.value;selectedTicket=visibleTickets()[0]?.id??null;render();$('#inbox-filter').focus();});
  $$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{inboxFilter=b.dataset.filter;selectedTicket=visibleTickets()[0]?.id??null;render();$('[data-filter="'+inboxFilter+'"]')?.focus();}));
  $('#show-archive').addEventListener('click',()=>{inboxFilter=inboxFilter==='archived'?'active':'archived';detailOpen=false;selectedTicket=visibleTickets()[0]?.id??null;render();$('#show-archive').focus();});
  bindThread();
}
function fitReply(){
  const field=$('#reply-text');if(!field)return;
  if(mode!=='after'){field.style.removeProperty('height');return;}
  field.style.removeProperty('height');
  if(document.activeElement===field){
    const form=$('#reply-form'),region=$('.thread-content');
    const clipped=form.getBoundingClientRect().bottom-region.getBoundingClientRect().bottom;
    if(clipped>0&&form.offsetHeight<=region.clientHeight)region.scrollTop+=clipped;
    else if(field.getBoundingClientRect().top>=region.getBoundingClientRect().bottom)field.scrollIntoView({block:'start'});
  }
}
function bindThread() {
  fitReply();
  $$('[data-open-linked-note]').forEach(button=>button.addEventListener('click',()=>openDocument(Number(button.dataset.openLinkedNote))));
  $('#new-linked-note')?.addEventListener('click',()=>newNote(selectedTicket));
  $('#link-existing-note')?.addEventListener('click',openDocumentLink);

  $('#jump-reply')?.addEventListener('click',()=>{$('#reply-text')?.focus();fitReply();});
  $('#edit-conversation')?.addEventListener('click',()=>openConversationForm(selectedTicket));
  $$('[data-download-reply]').forEach(button=>button.addEventListener('click',()=>downloadReply(Number(button.dataset.downloadReply))));
  $('#back-inbox')?.addEventListener('click',()=>{detailOpen=false;render();$('[data-ticket="'+selectedTicket+'"]')?.focus({preventScroll:true});});
  $('#archive-ticket')?.addEventListener('click',()=>{
    const t=ticketById();if(!t)return;
    if(t.status==='archived'){t.status=t.archivedFrom||'open';delete t.archivedFrom;const stored=persistActivity('restore',t.id);detailOpen=false;render();$('#inbox-filter')?.focus();toast(stored?'Conversation restored.':'Conversation restored in this tab. Browser storage is unavailable.');return;}
    undoArchive={id:t.id,status:t.status,filter:inboxFilter,detail:detailOpen};t.archivedFrom=t.status;t.status='archived';const stored=persistActivity('archive',t.id);selectedTicket=visibleTickets()[0]?.id??null;detailOpen=false;render();$('#inbox-filter')?.focus({preventScroll:true});
    toast(stored?'Conversation archived.':'Conversation archived in this tab. Browser storage is unavailable.','Undo',()=>{const undo=state.tickets.find(x=>x.id===undoArchive?.id);if(undo){undo.status=undoArchive.status;delete undo.archivedFrom;selectedTicket=undo.id;inboxFilter=undoArchive.filter;detailOpen=undoArchive.detail;const restored=persistActivity('restore',undo.id);render();(detailOpen&&matchMedia('(max-width:760px)').matches?$('#back-inbox'):$('[data-ticket="'+undo.id+'"]'))?.focus();toast(restored?'Conversation restored.':'Conversation restored in this tab. Browser storage is unavailable.');}undoArchive=null;});
  });
  $('#reply-text')?.addEventListener('input',e=>{
    fitReply();
    const ticket=ticketById(),hadDraft=Boolean(ticket.draft.trim());
    ticket.draft=e.target.value;
    const draft=ticket.draft.trim();
    if(hadDraft!==Boolean(draft)){
      $('#ticket-list').innerHTML=ticketList();
      bindTicketList();
    }else{
      const preview=$('[data-ticket="'+selectedTicket+'"] .ticket-preview');
      if(preview)preview.textContent=draft||ticket.preview;
    }
    $('#send-reply').disabled=!draft;
    const kept=persist(),signal=$('#reply-draft-state');
    signal.hidden=!draft;
    signal.textContent=kept?'Draft kept':'Kept in this tab';
    if(!kept)toast('Draft kept in this tab. Browser storage is unavailable.');
  });
  $('#reply-form')?.addEventListener('submit',e=>{e.preventDefault();sendReply();});
  $('#reply-text')?.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();sendReply();}});
}
function sendReply() {
  const t=ticketById();if(!t?.draft.trim()||t.status==='archived')return;
  const draft=t.draft,previousStatus=t.status;t.replies.push(draft);t.draft='';t.status='waiting';
  const stored=persistActivity('reply',t.id);if(!stored){t.replies.pop();t.draft=draft;t.status=previousStatus;}
  if(stored&&!visibleTickets().some(x=>x.id===t.id)){selectedTicket=visibleTickets()[0]?.id??null;detailOpen=false;}
  render();toast(stored?'Reply saved.':'Reply draft kept in this tab. Browser storage is unavailable.');if(detailOpen||!matchMedia('(max-width:760px)').matches)$('#reply-text')?.focus();else $('#inbox-search')?.focus();const area=$('.thread-content');if(area)area.scrollTop=area.scrollHeight;
}

function editor() {
  const n=noteById();
  const linkedConversation=n&&state.tickets.find(t=>t.id===n.conversationId);
  const rows=state.notes.map(note=>'<button class="note-row '+(note.id===selectedNote?'selected':'')+'" data-note="'+note.id+'" data-record aria-pressed="'+(note.id===selectedNote)+'"><strong>'+esc(note.title||'Untitled')+'</strong><small>'+(dirtyNotes.has(note.id)?'Draft':activityTime('document',note.id))+'</small><p>'+esc(noteExcerpt(note.body,note.title))+'</p></button>').join('');
  return heading('Documents','Create, organize, and manage your documents in your personal workspace.','<button class="btn" id="new-note">'+icon('plus')+'New</button>'+(linkedConversation?'<button class="btn linked-conversation" id="open-linked-conversation" aria-label="Reply in linked conversation" title="Open linked conversation">'+icon('arrow')+'<span class="linked-desktop-label">'+esc(linkedConversation.name)+'</span><span class="linked-phone-label">Reply</span></button>':'')+'<button class="btn primary" id="save-note"'+(!n||!dirtyNotes.has(n.id)?' disabled':'')+'>'+icon('check')+'<span class="save-label">'+(dirtyNotes.has(n?.id)?'Save':'Saved')+'</span></button><details class="notes-data-menu"><summary aria-label="Document actions" title="Document actions">'+icon('more')+'</summary><div>'+(linkedConversation?'<button type="button" id="unlink-conversation">Unlink conversation</button>':'')+(n?'<button type="button" id="download-document">Download document (.html)</button><button type="button" id="delete-note">Delete document</button>':'')+'</div></details>',state.notes.length+(state.notes.length===1?' note':' notes'))+
    banner('A home for your ideas','Capture your thoughts, revise your documents, and keep your work together.')+
    '<div class="editor-workspace '+(detailOpen?'mobile-detail':'')+'" data-workspace data-role="workspace-content"><section class="notes-panel" aria-label="Documents"><div class="notes-list-head"><label class="note-search">'+icon('search')+'<span class="visually-hidden">Search notes</span><input type="search" id="notes-search" placeholder="Search notes" value="'+esc(notesQuery)+'"></label></div>'+rows+'<p class="notes-empty" hidden>No notes found.</p></section><section class="editor-panel" aria-label="Document editor">'+(n?'<div class="document-tools"><button class="btn mobile-back" id="back-notes" aria-label="Back to documents">'+icon('arrow')+'</button><button class="icon-btn" data-format="heading" aria-label="Insert heading" title="Heading"><strong>H</strong></button><span class="separator"></span><button class="icon-btn" data-format="bold" aria-label="Make selection bold" title="Bold"><strong>B</strong></button><button class="icon-btn" data-format="italic" aria-label="Make selection italic" title="Italic"><em>I</em></button><button class="icon-btn" data-format="list" aria-label="Insert list" title="List">'+icon('list')+'</button><span class="separator"></span><button class="icon-btn" id="undo-edit" aria-label="Undo edit" title="Undo">'+icon('undo')+'</button><button class="icon-btn" id="redo-edit" aria-label="Redo edit" title="Redo">'+icon('redo')+'</button><button class="icon-btn" id="attach-note-image" aria-label="Attach image" title="Attach image">'+icon('image')+'</button><input id="note-image-file" type="file" accept="image/*" multiple hidden><details class="outline-menu"><summary aria-label="Document outline" title="Document outline">'+icon('list')+'<span class="outline-action-label">Outline</span></summary><div class="outline-menu-items">'+outline(n.body)+'</div></details></div><div class="document-content"><label class="visually-hidden" for="note-title">Document title</label><textarea class="document-title" id="note-title" rows="1" placeholder="Untitled">'+esc(n.title)+'</textarea><div id="note-images" class="document-images"'+(n.attachments?.length?'':' hidden')+'>'+noteImages(n)+'</div><label class="visually-hidden" for="note-body">Document text</label><textarea class="document-text" id="note-body"'+(editorPreview?' hidden':'')+' spellcheck="false" placeholder="Start writing…">'+esc(n.body)+'</textarea><article class="document-preview" id="document-preview" aria-label="Document text" role="textbox" aria-multiline="true" contenteditable="true" spellcheck="true" tabindex="0"'+(editorPreview?'':' hidden')+'>'+renderMarkdown(n.body)+'</article></div><div class="document-status"><span id="word-count">'+words(n.body)+' words · Markdown</span><button type="button" class="preview-toggle" id="preview-note" aria-controls="document-preview" aria-pressed="'+editorPreview+'">'+(editorPreview?'Edit':'Read')+'</button><span class="'+(dirtyNotes.has(n.id)?'':'saved')+'" id="save-state">'+(dirtyNotes.has(n.id)?'Unsaved changes':'Saved')+'</span></div>':'<div class="empty document-start"><button class="btn" id="empty-new-note"><span class="start-document-plus" aria-hidden="true">+</span>New document</button></div>')+'</section><aside class="outline" aria-label="Document outline"><strong>On this page</strong><div id="outline-links">'+outline(n?.body||'')+'</div></aside></div>';
}
function filterNotes() {
  const query=notesQuery.trim().toLocaleLowerCase();
  let count=0;
  for(const row of $$('[data-note]')){
    const note=state.notes.find(n=>n.id===Number(row.dataset.note));
    const matches=!query||(note.title+'\n'+note.body).toLocaleLowerCase().includes(query);
    row.hidden=!matches;if(matches)count++;
  }
  $('.notes-empty').hidden=!query||count>0;
  const selected=$('[data-note="'+selectedNote+'"]');
  const showSelection=!query||!!(selected&&!selected.hidden);
  const panel=$('.editor-panel');
  if(panel)panel.hidden=mode==='after'&&!matchMedia('(max-width:760px)').matches?false:!showSelection;
  let empty=$('.editor-search-empty');
  if(!empty){
    empty=document.createElement('div');empty.className='editor-search-empty empty';empty.setAttribute('role','status');
    $('.editor-workspace').append(empty);
  }
  empty.hidden=showSelection||mode==='after'&&!matchMedia('(max-width:760px)').matches;
  empty.textContent=count?'Choose a document from the results.':'No documents match this search.';
  syncDocumentOutline();
}

function noteExcerpt(body,title='') {
 const el=document.createElement('div');el.innerHTML=renderMarkdown(body);
 const text=[...el.children].map(node=>node.textContent).filter(line=>line.trim()!==title.trim()).join(' ').replace(/\s+/g,' ').trim();
 if(text.length<=100)return text;
 const cut=text.slice(0,100),boundary=cut.lastIndexOf(' ');
 return cut.slice(0,boundary>65?boundary:100)+'…';
}
function renderMarkdown(body) {
  const inline=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
  const output=[], paragraph=[], items=[];
  let offset=0, paragraphOffset=0, listOffset=0;
  const flushParagraph=()=>{if(paragraph.length)output.push('<p data-preview-offset="'+paragraphOffset+'">'+paragraph.splice(0).map(inline).join('<br>')+'</p>');};
  const flushList=()=>{if(items.length)output.push('<ul data-preview-offset="'+listOffset+'">'+items.splice(0).map(line=>'<li>'+inline(line)+'</li>').join('')+'</ul>');};
  for(const raw of body.split('\n')) {
    const line=raw.replace(/\r$/,''), heading=/^(#{1,6}) (.*)$/.exec(line);
    if(heading){
      flushParagraph();flushList();
      const level='h'+heading[1].length;
      output.push('<'+level+' tabindex="-1" data-preview-offset="'+offset+'">'+inline(heading[2])+'</'+level+'>');
    } else if(/^- /.test(line)) {
      flushParagraph();if(!items.length)listOffset=offset;items.push(line.slice(2));
    } else if(!line.trim()) {
      flushParagraph();flushList();
    } else {
      flushList();if(!paragraph.length)paragraphOffset=offset;paragraph.push(line);
    }
    offset+=raw.length+1;
  }
  flushParagraph();flushList();
  return output.join('');
}
let richTextValue=null;
function syncEditorPreview() {
  const area=$('#note-body'),preview=$('#document-preview'),button=$('#preview-note');
  if(!area||!preview||!button)return;
  area.hidden=editorPreview;preview.hidden=!editorPreview;
  $('#note-title').readOnly=false;
  richTextValue=noteById()?.body||'';StillworkMarkdown.mount(preview,richTextValue,renderMarkdown(richTextValue));
  button.textContent=editorPreview?'Markdown source':'Formatted document';
  button.setAttribute('aria-pressed',String(editorPreview));
  $$('[data-format]').forEach(b=>{b.disabled=false;});
}


function documentScrollport() {
  return document.body.classList.contains('mode-after')?$('.document-content'):$('#note-body:not([hidden])')||$('#document-preview');
}
function rememberDocumentPosition(id) {
  const area=$('#note-body'),preview=$('#document-preview'),content=$('.document-content');
  if(!area||!content?.clientHeight)return;
  if(area.hidden){
    const top=content.getBoundingClientRect().top;
    const block=$$('[data-preview-offset]',preview).find(el=>el.getBoundingClientRect().bottom>top);
    positions.set('editor-read-'+id,{offset:Number(block?.dataset.previewOffset||0),top:block?block.getBoundingClientRect().top-top:0,scrollTop:preview.scrollTop});
  }else{
    positions.set('editor-write-'+id,{start:area.selectionStart,end:area.selectionEnd,direction:area.selectionDirection,scrollTop:content.scrollTop,areaScrollTop:area.scrollTop});
  }
}
function toggleEditorPreview() {
  const area=$('#note-body'),preview=$('#document-preview'),content=$('.document-content');
  if(!area||!preview)return;
  const scrollport=mode==='after'?content:editorPreview?preview:area;
  const scrollTop=scrollport.scrollTop,overflow=scrollport.style.overflow;
  // End the outgoing scroller's native keyboard animation before changing its content.
  scrollport.style.overflow='clip';void scrollport.offsetHeight;scrollport.style.overflow=overflow;
  scrollport.scrollTo({top:scrollTop,behavior:'instant'});
  const writeKey='editor-write-'+selectedNote,readKey='editor-read-'+selectedNote;
  rememberDocumentPosition(selectedNote);
  const transitionOffset=editorPreview?(positions.get(readKey)?.offset??0):area.selectionStart;
  editorPreview=!editorPreview;
  syncEditorPreview();
  $('.notes-data-menu').open=false;
  if(editorPreview){
    const saved=mode==='after'?null:positions.get(readKey),offset=mode==='after'?transitionOffset:(saved?.offset??area.selectionStart);
    const blocks=$$('[data-preview-offset]',preview);
    const target=blocks.filter(el=>Number(el.dataset.previewOffset)<=offset).at(-1)||blocks[0];
    preview.focus({preventScroll:true});
    if(mode==='after'&&target===blocks[0]&&(!saved||saved.top>=0))content.scrollTop=0;
    else if(mode==='after'&&target)content.scrollTop+=target.getBoundingClientRect().top-content.getBoundingClientRect().top-(saved?.top??16);
    else preview.scrollTop=saved?.scrollTop||0;
  }else{
    const saved=positions.get(writeKey);
    area.focus({preventScroll:true});
    if(mode==='after'){
      area.setSelectionRange(transitionOffset,transitionOffset);
      requestAnimationFrame(()=>{if(!editorPreview&&area.isConnected)scrollDocumentPosition(area,transitionOffset);});
    }else if(saved){
      area.setSelectionRange(saved.start,saved.end,saved.direction);
      requestAnimationFrame(()=>{if(!editorPreview&&area.isConnected){content.scrollTo({top:saved.scrollTop,behavior:'instant'});area.scrollTo({top:saved.areaScrollTop,behavior:'instant'});}});
    }
  }
}

function placeDocumentMetaLegacy(){
  const status=$('.document-status'),details=$('.notes-data-menu'),menu=$('.notes-data-menu>div');
  if(!menu)return;
  const documentHeading=$('.workspace-heading h1')||$('.editor-workspace>.mobile-document-heading');
  const headingHost=$('.workspace-heading>div:not(.heading-actions)');
  if(documentHeading&&headingHost){
    const phone=mode==='after'&&matchMedia('(max-width:760px)').matches;
    documentHeading.classList.toggle('visually-hidden',phone);
    documentHeading.classList.toggle('mobile-document-heading',phone);
    (phone?$('.editor-workspace'):headingHost).prepend(documentHeading);
  }
  const compact=mode==='after'&&detailOpen&&matchMedia('(max-width:760px)').matches;
  const phoneList=mode==='after'&&!detailOpen&&matchMedia('(max-width:760px)').matches;
  document.body.classList.toggle('compact-document',compact);
  const create=$('#new-note'),actions=$('.heading-actions'),listHead=$('.notes-list-head');
  if(phoneList){listHead.append(create);actions.append(details);}
  else {actions.append(details);if(!compact)actions.insertBefore(create,$('#save-note'));}
  syncDocumentOutline();
  if(!status)return;
  const preview=$('#preview-note'),words=$('#word-count'),saved=$('#save-state');
  if(mode==='after'){preview.classList.add('btn');actions.insertBefore(preview,$('#save-note'));menu.append(words,saved);status.hidden=true;}
  else{preview.classList.remove('btn');status.append(words,preview,saved);status.hidden=false;}
  const tools=$('.document-tools'),back=$('#back-notes'),undo=$('#undo-edit'),redo=$('#redo-edit'),outline=$('.outline-menu');
  if(compact){
    $('.workspace-heading').prepend(back);
    tools.append(undo,redo);
    menu.prepend(create,tools);
    actions.insertBefore(outline,preview);
  }else{
    tools.prepend(back);
    tools.append(undo,redo,outline);
    $('.editor-panel').prepend(tools);
  }
}
function placeTransfer(){
 const transfer=$('.demo-options'),phone=matchMedia('(max-width:760px)').matches;
 let host=$('.demo-bar');
 if(mode==='after'){
  if(scene==='inbox')host=phone&&!detailOpen?$('.demo-bar'):$('.thread-top')||$('.entry-actions')||$('.heading-actions');
  else if(scene==='editor'&&phone&&!detailOpen)host=state.notes.length?$('.notes-list-head'):$('.demo-bar');
  else host=$('.heading-actions');
 }
 transfer.classList.toggle('work-transfer',mode==='after');(host||$('.demo-bar')).append(transfer);
}
function placeDocumentMeta(){
 if(mode!=='after'){placeDocumentMetaLegacy();return;}
 const menu=$('.notes-data-menu>div'),actions=$('.heading-actions'),tools=$('.document-tools');
 if(!menu)return;
 const phone=matchMedia('(max-width:760px)').matches,compact=phone&&detailOpen;
 document.body.classList.toggle('compact-document',compact);
 const heading=$('.workspace-heading h1'),create=$('#new-note'),back=$('#back-notes');
 if(heading&&!heading.querySelector('button')){
  heading.innerHTML='<button type="button" class="documents-toggle" id="documents-toggle" title="Choose a document" aria-expanded="false" aria-controls="document-list">Documents <small>'+state.notes.length+'</small><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button>';
  $('.notes-panel').id='document-list';
  $('#documents-toggle').onclick=()=>{const open=$('.editor-workspace').classList.toggle('notes-picker-open');$('#documents-toggle').setAttribute('aria-expanded',String(open));if(open)$('#notes-search').focus();};
  $('.editor-panel')?.addEventListener('pointerdown',()=>{$('.editor-workspace').classList.remove('notes-picker-open');$('#documents-toggle')?.setAttribute('aria-expanded','false');});
  $('.notes-panel').addEventListener('keydown',e=>{if(e.key==='Escape'){$('.editor-workspace').classList.remove('notes-picker-open');$('#documents-toggle').setAttribute('aria-expanded','false');$('#documents-toggle').focus();}});
 }
 if(phone&&!detailOpen)$('.notes-list-head').append(create);else if(compact)menu.prepend(create);else actions.insertBefore(create,$('#save-note'));
 if(!tools){placeTransfer();return;}
 const source=$('#preview-note'),words=$('#word-count'),saved=$('#save-state');
 menu.append(source,words,saved);$('.document-status').hidden=true;
 if(compact){$('.workspace-heading').prepend(back);}else tools.prepend(back);
 $('.editor-panel').prepend(tools);
 let history=$('.history-actions');if(!history){history=document.createElement('div');history.className='history-actions';menu.append(history);}
 if(phone)history.append($('#undo-edit'),$('#redo-edit'));else tools.insertBefore($('#undo-edit'),$('.outline-menu')),tools.insertBefore($('#redo-edit'),$('.outline-menu'));
 syncDocumentOutline();placeTransfer();
}
function inputRichNote(event){
 const field=event.currentTarget,n=noteById(),body=StillworkMarkdown.read(field);
 if(n.body===body){preparedEdit=null;return;}
 if(preparedEdit!==field)pushHistory(n,field);
 n.body=body;richTextValue=body;$('#note-body').value=body;preparedEdit=null;
 if(editGroup)editGroup.caret=undefined;markDirty(n);
}
function syncDocumentOutline(){
  const selected=$('[data-note="'+selectedNote+'"]');
  const show=(mode==='before'||/^#{1,6} /m.test(noteById()?.body||''))&&(!notesQuery.trim()||!!(selected&&!selected.hidden));
  $('.editor-workspace')?.classList.toggle('without-outline',!show);
  const outline=$('.outline'),menu=$('.outline-menu');
  if(outline)outline.hidden=!show;
  if(menu)menu.hidden=!show;
}

function fitDocumentTitle(){
  const title=$('#note-title');if(!title)return;
  if(mode==='after'){title.style.removeProperty('height');return;}
  title.style.height='auto';title.style.height=title.scrollHeight+'px';
}
function scrollDocumentPosition(area,offset){
  const content=$('.document-content'),cs=getComputedStyle(area),probe=area.cloneNode(false);
  probe.removeAttribute('id');probe.setAttribute('aria-hidden','true');probe.tabIndex=-1;
  Object.assign(probe.style,{position:'fixed',left:'-10000px',top:'0',visibility:'hidden',width:area.getBoundingClientRect().width+'px',height:'auto',minHeight:'0',maxHeight:'none',font:cs.font,lineHeight:cs.lineHeight,letterSpacing:cs.letterSpacing,padding:cs.padding,border:cs.border,boxSizing:cs.boxSizing,whiteSpace:cs.whiteSpace,overflowWrap:cs.overflowWrap});
  probe.value=area.value.slice(0,offset)+' ';document.body.append(probe);
  const position=Math.max(0,probe.scrollHeight-parseFloat(cs.lineHeight));probe.remove();
  content.scrollTop+=area.getBoundingClientRect().top-content.getBoundingClientRect().top+position-Math.min(48,content.clientHeight/4);
}
const wordSegmenter=new Intl.Segmenter(undefined,{granularity:'word'});
function words(s){let count=0;for(const part of wordSegmenter.segment(s))if(part.isWordLike)count++;return count;}
function outline(body) {
  let offset=0;const headings=[];
  body.split('\n').forEach(line=>{const match=/^(#{1,6}) (.*)$/.exec(line);if(match)headings.push({offset,title:match[2],level:match[1].length});offset+=line.length+1;});
  const base=Math.min(...headings.map(h=>h.level));
  return headings.length?headings.map(h=>'<button data-offset="'+h.offset+'" data-heading-level="'+h.level+'" class="outline-h'+h.level+'" style="--outline-depth:'+(h.level-base)+'">'+esc(h.title)+'</button>').join(''):'<span style="font-size:11px;color:#95a0af">Add a # heading</span>';
}
let editGroup=null,preparedEdit=null;
function editSnapshot(n,field=document.activeElement){
  const isField=field?.matches?.('#note-title,#note-body');
  return {title:n.title,body:n.body,...(n.attachments?{attachments:n.attachments}:{}),...(isField?{field:field.id,start:field.selectionStart,end:field.selectionEnd,scrollTop:field.scrollTop}:{})};
}
function pushHistory(n,field){
  editGroup=null;
  const h=histories.get(n.id)||{past:[],future:[]};h.past.push(editSnapshot(n,field));
  if(h.past.length>60)h.past.shift();h.future=[];histories.set(n.id,h);
}
function beginNoteEdit(event){
  const field=event.target,n=noteById();
  const kind=['insertText','insertLineBreak','insertParagraph'].includes(event.inputType)?'insert':event.inputType;
  const consecutive=['insert','deleteContentBackward','deleteContentForward'].includes(kind)&&field.selectionStart===field.selectionEnd;
  const composing=event.isComposing||kind==='insertCompositionText';
  const joins=editGroup?.id===n.id&&editGroup.field===field.id&&editGroup.kind===kind&&(composing||(consecutive&&editGroup.caret===field.selectionStart));
  if(!joins)pushHistory(n,field);
  editGroup={id:n.id,field:field.id,kind,caret:field.selectionStart};preparedEdit=field;
}
function inputNote(event,key){
  const field=event.target,n=noteById();if(n[key]===field.value){preparedEdit=null;return;}
  if(preparedEdit!==field)pushHistory(n,field);
  n[key]=field.value;preparedEdit=null;if(editGroup)editGroup.caret=field.selectionStart;markDirty(n);
}
function markDirty(n) {
  fitDocumentTitle();syncHistoryControls();
  const saved=savedNotes.find(note=>note.id===n.id);
  const dirty=noteChanged(n,saved);
  if(dirty)dirtyNotes.add(n.id);else dirtyNotes.delete(n.id);
  const kept=persist();
  $('#save-state').title=kept?'Draft kept on this device':'Changes are only in this tab';
  $('#save-state').textContent=dirty?'Unsaved changes':'Saved';$('#save-state').className=dirty?'':'saved';
  $('.save-label').textContent=dirty?'Save':'Saved';$('#save-note').disabled=!dirty;
  $('#word-count').textContent=words(n.body)+' words · Markdown';$('#outline-links').innerHTML=outline(n.body);$('.outline-menu-items').innerHTML=outline(n.body);syncDocumentOutline();bindOutline();
  if(editorPreview&&richTextValue!==n.body){richTextValue=n.body;StillworkMarkdown.mount($('#document-preview'),n.body,renderMarkdown(n.body));}
  const row=$('[data-note="'+n.id+'"]');if(row){$('strong',row).textContent=n.title||'Untitled';$('p',row).textContent=noteExcerpt(n.body,n.title);$('small',row).textContent=dirty?'Draft':n.time;}
}
function bindOutline() {
  $$('[data-offset]').forEach(b=>b.onclick=()=>{const area=$('#note-body');const offset=Number(b.dataset.offset);const menu=b.closest('details');if(menu)menu.open=false;const actions=b.closest('.notes-data-menu');if(actions)actions.open=false;if(editorPreview){const target=$('[data-preview-offset="'+offset+'"]');target?.scrollIntoView({block:'start'});target?.focus({preventScroll:true});return;}area.focus({preventScroll:true});area.setSelectionRange(offset,offset);if(mode==='after')scrollDocumentPosition(area,offset);else{const lines=area.value.slice(0,offset).split('\n').length-1;area.scrollTop=lines*parseFloat(getComputedStyle(area).lineHeight);}});
}
function newNote(conversationId = null) {
  rememberWorkspacePosition();
  notesQuery='';editorPreview=true;
  const conversation=state.tickets.find(t=>t.id===conversationId);
  const id=Math.max(lastNoteId,...state.notes.map(n=>n.id),...savedNotes.map(n=>n.id),...state.activity.filter(e=>e.kind==='document').map(e=>e.recordId))+1;lastNoteId=id;
  state.notes.unshift({id,title:conversation?.subject||'Untitled',body:'',time:'Created just now',...(conversation?{conversationId:conversation.id}:{})});
  selectedNote=id;detailOpen=true;scene='editor';dirtyNotes.add(id);persist();render();$('#note-title').focus();$('#note-title').select();
}

function linkedDocumentActions(conversationId) {
  return state.notes.filter(n=>n.conversationId===conversationId).map(n=>'<button type="button" data-open-linked-note="'+n.id+'" aria-label="Open document: '+esc(n.title||'Untitled')+'">'+icon('note')+'<span>'+esc(n.title||'Untitled')+'</span></button>').join('');
}
function openDocument(id) {
  if(!state.notes.some(n=>n.id===id))return;
  selectedNote=id;notesQuery='';scene='editor';detailOpen=true;editorPreview=true;
  render();persist();
  (editorPreview?$('#document-preview'):$('#note-body'))?.focus({preventScroll:true});
}
function openLinkedConversation() {
  const t=state.tickets.find(item=>item.id===noteById()?.conversationId);if(!t)return;
  selectedTicket=t.id;inboxQuery='';inboxFilter=t.status==='archived'?'archived':'active';scene='inbox';detailOpen=true;
  render();$('#reply-text')?.focus();
}
function setNoteConversation(id,conversationId) {
  const n=state.notes.find(note=>note.id===id);if(!n)return false;
  const previous=n.conversationId;
  const assign=note=>{const result={...note};if(conversationId===undefined)delete result.conversationId;else result.conversationId=conversationId;return result;};
  const nextSaved=savedNotes.map(note=>note.id===id?assign(note):note);
  if(conversationId===undefined)delete n.conversationId;else n.conversationId=conversationId;
  if(!persist(nextSaved)){if(previous===undefined)delete n.conversationId;else n.conversationId=previous;return false;}
  savedNotes=nextSaved;return true;
}
function relationUndo(id,previous) {
  if(!setNoteConversation(id,previous)){toast('The document link was kept. Browser storage is unavailable.','Retry',()=>relationUndo(id,previous));return;}
  render();($('.notes-data-menu>summary')||$('#back-inbox'))?.focus({preventScroll:true});
  toast('Document link restored.');
}
function openDocumentLink() {
  const t=ticketById();if(!t)return;
  $('.thread-actions').open=false;
  const documents=$('.thread-documents-menu');if(documents)documents.open=false;
  const form=$('#document-link-form');form.dataset.conversation=String(t.id);
  $('#link-document-title').textContent='Link document';
  $('#link-note').innerHTML=state.notes.map(n=>'<option value="'+n.id+'">'+esc(n.title||'Untitled')+(n.conversationId&&n.conversationId!==t.id?' — '+esc(state.tickets.find(x=>x.id===n.conversationId)?.name||''):'')+'</option>').join('');
  $('#document-link-error').hidden=true;
  $('#document-link-dialog').showModal();
}
$('#document-link-form').addEventListener('submit',event=>{
  event.preventDefault();
  const id=Number($('#link-note').value),conversationId=Number(event.currentTarget.dataset.conversation),n=state.notes.find(note=>note.id===id);
  if(!n)return;const previous=n.conversationId;
  if(!setNoteConversation(id,conversationId)){$('#document-link-error').hidden=false;return;}
  $('#document-link-dialog').close();render();$('#jump-reply')?.focus({preventScroll:true});
  toast('Document linked.','Undo',()=>relationUndo(id,previous));
});
$('#cancel-document-link').addEventListener('click',()=>$('#document-link-dialog').close());
function unlinkConversation() {
  const n=noteById();if(!n||n.conversationId===undefined)return;
  const id=n.id,previous=n.conversationId;
  if(!setNoteConversation(id,undefined)){toast('The document link was kept. Browser storage is unavailable.');return;}
  render();$('.notes-data-menu>summary')?.focus({preventScroll:true});
  toast('Document unlinked.','Undo',()=>relationUndo(id,previous));
}
function deleteNote() {
  const n=noteById();if(!n)return;
  const id=n.id,index=state.notes.indexOf(n),savedIndex=savedNotes.findIndex(note=>note.id===id),saved=savedNotes[savedIndex],wasDirty=dirtyNotes.has(id),history=histories.get(id);
  const oldNotes=state.notes;
  state.notes=state.notes.filter(note=>note.id!==id);
  const nextSaved=savedNotes.filter(note=>note.id!==id),nextSelection=state.notes[Math.min(index,state.notes.length-1)]?.id??null;
  if(!persist(nextSaved,state.notes,nextSelection)){state.notes=oldNotes;toast('Document kept. Browser storage is unavailable.');return;}
  savedNotes=nextSaved;selectedNote=nextSelection;dirtyNotes.delete(id);histories.delete(id);detailOpen=selectedNote!==null;render();
  ($('#note-title')||$('#empty-new-note'))?.focus({preventScroll:true});
  const restoreDeleted=()=>{
    state.notes.splice(Math.min(index,state.notes.length),0,n);
    const restoredSaved=[...savedNotes];if(saved)restoredSaved.splice(Math.min(savedIndex,restoredSaved.length),0,saved);
    if(!persist(restoredSaved,state.notes,id)){state.notes=state.notes.filter(note=>note.id!==id);toast('Document could not be restored. Browser storage is unavailable.','Retry',restoreDeleted);return;}
    savedNotes=restoredSaved;selectedNote=id;if(wasDirty)dirtyNotes.add(id);if(history)histories.set(id,history);
    scene='editor';detailOpen=true;render();$('#note-title')?.focus({preventScroll:true});toast('Document restored.');
  };
  toast('Document deleted.','Undo',restoreDeleted);
}

function saveNote() {
  const n=noteById();if(!n)return;
  if(!dirtyNotes.has(n.id)){toast('Document is saved.',null,null,true);return;}
  const saved={...n,time:'Edited just now'};
  const nextNotes=savedNotes.some(note=>note.id===n.id)?savedNotes.map(note=>note.id===n.id?saved:note):[saved,...savedNotes];
  if(persistActivity('document',n.id,nextNotes)){savedNotes=nextNotes;n.time=saved.time;dirtyNotes.delete(n.id);$('#save-state').textContent='Saved';$('#save-state').className='saved';$('.save-label').textContent='Saved';$('#save-note').disabled=true;const row=$('[data-note="'+n.id+'"]');if(row)$('small',row).innerHTML=activityTime('document',n.id);toast('Document saved.',null,null,true);}
  else{markDirty(n);toast('Document kept in this tab. Browser storage is unavailable.');}
}
function moveEdit(direction,field=$('#note-body')) {
  const n=noteById(),h=histories.get(n?.id),from=h?.[direction==='undo'?'past':'future'];
  if(!from?.length){toast(direction==='undo'?'No edits to undo.':'No edits to redo.');return;}
  const to=h[direction==='undo'?'future':'past'];
  editGroup=null;preparedEdit=null;to.push(editSnapshot(n,field));
  const next=from.pop();n.title=next.title;n.body=next.body;if(next.attachments)n.attachments=next.attachments;else delete n.attachments;refreshNoteImages();
  $('#note-title').value=n.title;$('#note-body').value=n.body;markDirty(n);
  const target=$('#'+(next.field||field?.id||'note-body'));target?.focus({preventScroll:true});
  if(editorPreview&&target?.id!=='note-title'){const rich=$('#document-preview');rich.focus();const range=document.createRange();range.selectNodeContents(rich);range.collapse(false);getSelection().removeAllRanges();getSelection().addRange(range);}else if(target){const start=Math.min(next.start??target.selectionStart,target.value.length),end=Math.min(next.end??start,target.value.length);target.setSelectionRange(start,end);if(next.scrollTop!==undefined)target.scrollTop=next.scrollTop;}
}
function syncHistoryControls(){const h=histories.get(selectedNote);if($('#undo-edit'))$('#undo-edit').disabled=!h?.past.length;if($('#redo-edit'))$('#redo-edit').disabled=!h?.future.length;}
function undoEdit(field){moveEdit('undo',field);}
function redoEdit(field){moveEdit('redo',field);}

function downloadDocument(){
 const n=noteById();if(!n)return;
 const customer=state.tickets.find(t=>t.id===n.conversationId);
 const images=(n.attachments||[]).map(image=>'<figure><a href="'+esc(image.dataURL)+'" download="'+esc(image.name)+'"><img src="'+esc(image.dataURL)+'" alt="'+esc(image.name)+'" width="'+image.width+'" height="'+image.height+'"></a><figcaption>'+esc(image.name)+' · <a href="'+esc(image.dataURL)+'" download="'+esc(image.name)+'">Download original</a></figcaption></figure>').join('');
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(n.title||'Document')+'</title><style>*{box-sizing:border-box}body{margin:0;background:#f3f5f7;color:#172b3b;font:17px/1.75 system-ui,sans-serif}main{max-width:880px;margin:0 auto;padding:clamp(20px,5vw,64px);background:#fff;min-height:100vh}header{border-bottom:2px solid #2e5f9e;padding-bottom:24px;margin-bottom:32px}header p{margin:0;color:#526679;font-size:.9em}h1{font-size:2em;line-height:1.25;letter-spacing:-.035em;margin:.4em 0 0}h2,h3,h4{line-height:1.4;margin-top:1.6em}article{overflow-wrap:anywhere}article p{white-space:pre-wrap}figure{margin:2em 0;border-top:1px solid #d5dfe7;padding-top:1.5em}img{display:block;width:100%;height:auto;max-height:85vh;object-fit:contain;background:#eef2f5}figcaption{font-size:.875em;overflow-wrap:anywhere;padding-top:.5em}a{color:#255b9c;text-underline-offset:3px}figcaption a{display:inline-flex;align-items:center;min-height:44px}pre{white-space:pre-wrap}@media print{body,main{background:#fff}main{padding:0}figure{break-inside:avoid}}</style><main><header>'+(customer?'<p>For '+esc(customer.name)+'</p>':'')+'<h1>'+esc(n.title||'Document')+'</h1></header><article>'+renderMarkdown(n.body)+'</article>'+images+'</main></html>';
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=(n.title||'Document').replace(/[\/:*?"<>|]/g,'-')+'.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('.notes-data-menu').open=false;toast('Document downloaded.',null,null,true);
}

function downloadBackup(payload,prefix,message){
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=prefix+'-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast(message,null,null,true);
}
function exportNotes(){
  downloadBackup({app:'stillwork-notes',version:1,exportedAt:new Date().toISOString(),notes:state.notes.map(n=>({...n})),conversations:state.tickets.filter(t=>state.notes.some(n=>n.conversationId===t.id)).map(t=>({...t,replies:[...t.replies]}))},'stillwork-notes','Documents exported.');
  $('.demo-options').open=false;
}
function exportWorkspace(){
  downloadBackup({app:'stillwork-workspace',version:1,exportedAt:new Date().toISOString(),workspace:workspaceSnapshot()},'stillwork-workspace','Workspace exported.');
  $('.demo-options').open=false;
}
function validNotes(notes){
  return Array.isArray(notes)&&notes.every(n=>Number.isSafeInteger(n.id)&&typeof n.title==='string'&&typeof n.body==='string'&&typeof n.time==='string'&&(n.conversationId===undefined||Number.isSafeInteger(n.conversationId))&&(n.attachments===undefined||Array.isArray(n.attachments)&&n.attachments.every(validOriginalImage)))&&new Set(notes.map(n=>n.id)).size===notes.length;
}
function validTickets(tickets){
  return Array.isArray(tickets)&&new Set(tickets.map(t=>t.id)).size===tickets.length&&tickets.every(t=>Number.isSafeInteger(t.id)&&['name','email','time','subject','preview','body','color','draft'].every(k=>typeof t[k]==='string')&&['open','waiting','archived'].includes(t.status)&&Array.isArray(t.replies)&&t.replies.every(r=>typeof r==='string')&&(t.archivedFrom===undefined||['open','waiting'].includes(t.archivedFrom)));
}
function validNoteLinks(notes,tickets){
  return notes.every(n=>n.conversationId===undefined||tickets.some(t=>t.id===n.conversationId));
}
function validWorkspace(w){
  if(w?.activity!==undefined&&(!Array.isArray(w.activity)||!w.activity.every(e=>Number.isSafeInteger(e.id)&&Number.isSafeInteger(e.recordId)&&activityKinds.includes(e.kind)&&typeof e.at==='string'&&Number.isFinite(Date.parse(e.at)))))return false;
  if(!w||!validNotes(w.notes)||!validNotes(w.noteDrafts)||!Array.isArray(w.noteOrder)||!w.noteOrder.every(Number.isSafeInteger)||new Set(w.noteOrder).size!==w.noteOrder.length||!Array.isArray(w.tickets))return false;
  const ids=new Set([...w.notes,...w.noteDrafts].map(n=>n.id));
  if(w.noteOrder.length!==ids.size||!w.noteOrder.every(id=>ids.has(id))||(w.selectedNote!==null&&!ids.has(w.selectedNote)))return false;
  return validTickets(w.tickets)&&validNoteLinks([...w.notes,...w.noteDrafts],w.tickets);
}
let pendingBackup=null;
async function readNotesImport(file){
  if(!file)return;
  try{
    const p=JSON.parse(await file.text());
    if(p?.version!==1)throw new Error('format');
    if(p.app==='stillwork-notes'&&validNotes(p.notes)&&validTickets(p.conversations||[])&&validNoteLinks(p.notes,p.conversations||[])){
      pendingBackup={kind:'notes',notes:p.notes.map(n=>({...n})),conversations:(p.conversations||[]).map(t=>({...t,replies:[...t.replies]}))};
      $('#notes-import-title').textContent='Import documents?';
      $('#notes-import-description').textContent=p.notes.length+' documents from '+file.name;
      $('#notes-import-scope').textContent=p.conversations?.length?'This will replace the documents and their '+p.conversations.length+' linked conversations. Other conversations are kept.':'This will replace the documents saved in this browser.';
      $('#confirm-notes-import').textContent='Import documents';
    }else if(p.app==='stillwork-workspace'&&validWorkspace(p.workspace)){
      pendingBackup={kind:'workspace',workspace:p.workspace};
      $('#notes-import-title').textContent='Import workspace?';
      $('#notes-import-description').textContent=p.workspace.tickets.length+' conversations and '+p.workspace.noteOrder.length+' documents from '+file.name;
      $('#notes-import-scope').textContent='This will replace conversations, replies, documents and drafts saved in this browser.';
      $('#confirm-notes-import').textContent='Import workspace';
    }else throw new Error('format');
    $('#notes-import-dialog').showModal();
  }catch{pendingBackup=null;toast('Choose a Stillwork workspace or documents backup.');}
  finally{$('#notes-import-file').value='';}
}
$('#notes-import-file').addEventListener('change',e=>readNotesImport(e.target.files[0]));
$('#notes-import-dialog form').addEventListener('submit',event=>{
  if(event.submitter?.value!=='import'||!pendingBackup){pendingBackup=null;return;}
  const next=pendingBackup;pendingBackup=null;
  if(next.kind==='notes'){
    const previousTickets=state.tickets;
    state.tickets=[...state.tickets.filter(t=>!next.conversations.some(c=>c.id===t.id)),...next.conversations];
    if(!persist(next.notes,next.notes,next.notes[0]?.id??null)){state.tickets=previousTickets;toast('Notes were not imported. Browser storage is unavailable.');return;}
    state.notes=next.notes;savedNotes=next.notes.map(n=>({...n}));selectedNote=next.notes[0]?.id??null;histories.clear();dirtyNotes.clear();scene='editor';
  }else{
    const w=next.workspace;
    try{localStorage.setItem(storageKey,JSON.stringify(w));}catch{toast('Workspace was not imported. Browser storage is unavailable.');return;}
    state={...w,activity:Array.isArray(w.activity)?w.activity:[],tickets:w.tickets.map(t=>({...t,replies:[...t.replies]}))};
    savedNotes=w.notes.map(n=>({...n}));
    const recovered=new Map([...savedNotes,...w.noteDrafts].map(n=>[n.id,{...n}]));
    state.notes=w.noteOrder.map(id=>recovered.get(id));
    selectedNote=w.selectedNote;
    selectedTicket=state.tickets.find(t=>t.status!=='archived')?.id??null;
    histories.clear();dirtyNotes.clear();
    for(const n of w.noteDrafts){
      const saved=savedNotes.find(item=>item.id===n.id);
      if(noteChanged(n,saved)){dirtyNotes.add(n.id);histories.set(n.id,{past:[{title:saved?.title??'Untitled',body:saved?.body??'',...(saved?.attachments?{attachments:saved.attachments}:{})}],future:[]});}
    }
    inboxQuery='';inboxFilter='active';undoArchive=null;replyPosition=null;scene='inbox';
  }
  notesQuery='';positions.clear();renderedScene=null;editorPreview=true;detailOpen=false;render();
  toast(next.kind==='notes'?'Imported '+next.notes.length+' documents.':'Workspace imported.',null,null,true);
});
$('#notes-import-dialog').addEventListener('close',()=>{pendingBackup=null;});
function bindEditor() {
  $('#attach-note-image')?.addEventListener('click',()=>$('#note-image-file').click());
  $('#note-image-file')?.addEventListener('change',event=>attachNoteImages(event.target.files));
  refreshNoteImages();
  syncEditorPreview();
  $('#open-linked-conversation')?.addEventListener('click',openLinkedConversation);
  $('#unlink-conversation')?.addEventListener('click',unlinkConversation);
  $('#delete-note')?.addEventListener('click',deleteNote);
  $('#download-document')?.addEventListener('click',downloadDocument);
  filterNotes();
  $('#notes-search').addEventListener('input',e=>{notesQuery=e.target.value;filterNotes();});
  placeDocumentMeta();
  fitDocumentTitle();
  $('#preview-note')?.addEventListener('click',toggleEditorPreview);
  const dataMenu=$('.notes-data-menu'),outlineMenu=$('.outline-menu');
  dataMenu.addEventListener('toggle',e=>{if(e.target.open){if(outlineMenu)outlineMenu.open=false;if($('#toast').textContent==='Document saved.')$('#toast').hidden=true;}});
  outlineMenu?.addEventListener('toggle',e=>{if(e.target.open&&!dataMenu.contains(outlineMenu))dataMenu.open=false;});
  $('#new-note').addEventListener('click',newNote);$('#save-note').addEventListener('click',saveNote);$('#empty-new-note')?.addEventListener('click',newNote);
  $$('[data-note]').forEach(b=>b.addEventListener('click',()=>{selectedNote=Number(b.dataset.note);detailOpen=true;editorPreview=true;persist();render();if(matchMedia('(max-width:760px)').matches)$('#back-notes')?.focus();else $('[data-note="'+selectedNote+'"]')?.focus({preventScroll:true});}));
  $('#back-notes')?.addEventListener('click',()=>{detailOpen=false;render();$('[data-note="'+selectedNote+'"]')?.focus({preventScroll:true});});
  $('#note-title')?.addEventListener('input',e=>inputNote(e,'title'));
  $('#note-title')?.addEventListener('blur',e=>{if(mode==='after')e.target.scrollTop=0;});
  $('#note-body')?.addEventListener('input',e=>inputNote(e,'body'));
  $('#document-preview')?.addEventListener('input',inputRichNote);
  $('#document-preview')?.addEventListener('paste',event=>{
    const text=event.clipboardData?.getData('text/plain');
    if(text===undefined)return;
    event.preventDefault();
    document.execCommand('insertHTML',false,'<span data-plain-paste="true" style="white-space:pre-wrap">'+esc(text)+'</span>');
  });
  document.execCommand('defaultParagraphSeparator',false,'p');
  $('#undo-edit')?.addEventListener('click',()=>undoEdit());
  $('#redo-edit')?.addEventListener('click',()=>redoEdit());syncHistoryControls();
  for(const field of [$('#note-title'),$('#note-body'),$('#document-preview')]){
    field?.addEventListener('beforeinput',event=>{
      beginNoteEdit(event);
      if(field.id==='document-preview'&&event.cancelable&&event.inputType==='insertText'&&typeof event.data==='string'&&event.data.includes('\n')){
        event.preventDefault();
        document.execCommand('insertHTML',false,'<span data-plain-input="true" style="white-space:pre-wrap">'+esc(event.data)+'</span>');
      }
    });
    for(const type of ['pointerdown','blur','compositionstart','compositionend'])field?.addEventListener(type,()=>{editGroup=null;});
    field?.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))editGroup=null;});
  }
  for(const field of [$('#note-title'),$('#note-body'),$('#document-preview')]) field?.addEventListener('keydown',e=>{
    if(!(e.ctrlKey||e.metaKey)||e.altKey||e.isComposing||e.keyCode===229)return;
    const key=e.key.toLowerCase();
    if(key==='z'||key==='y'){e.preventDefault();if(key==='y'||e.shiftKey)redoEdit(field);else undoEdit(field);}
  });
  $$('[data-format]').forEach(b=>b.addEventListener('mousedown',e=>e.preventDefault()));
  $$('[data-format]').forEach(b=>b.addEventListener('click',()=>{const n=noteById(),area=$('#note-body');if(editorPreview){const rich=$('#document-preview');rich.focus({preventScroll:true});const kind=b.dataset.format;document.execCommand(kind==='heading'?'formatBlock':kind==='list'?'insertUnorderedList':kind,false,kind==='heading'?'h2':null);return;}pushHistory(n);const a=area.selectionStart,z=area.selectionEnd,selected=area.value.slice(a,z),kind=b.dataset.format;const insert=kind==='bold'?'**'+(selected||'bold text')+'**':kind==='italic'?'*'+(selected||'italic text')+'*':kind==='heading'?'\n# '+(selected||'Heading')+'\n':'\n- '+(selected||'List item');area.setRangeText(insert,a,z,'end');n.body=area.value;markDirty(n);if(document.body.classList.contains('compact-document'))$('.notes-data-menu').open=false;area.focus();}));
  bindOutline();
}

function activityDays() {
  const today=new Date();today.setUTCHours(0,0,0,0);
  const days=Array.from({length:30},(_,i)=>{
    const date=new Date(today.getTime()-(29-i)*86400000).toISOString().slice(0,10);
    return {date,conversations:0,replies:0,documents:0,other:0,total:0};
  });
  const byDate=new Map(days.map(d=>[d.date,d]));
  for(const event of state.activity){
    const day=byDate.get(event.at.slice(0,10));if(!day)continue;
    day.total++;
    if(event.kind==='conversation')day.conversations++;
    else if(event.kind==='reply')day.replies++;
    else if(event.kind==='document')day.documents++;
    else day.other++;
  }
  return days;
}
function shortDate(iso) {
  return new Date(iso+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
}
function analytics() {
  const data=activityDays().slice(-range),sum=key=>data.reduce((total,d)=>total+d[key],0);
  const dates=shortDate(data[0].date)+'–'+shortDate(data.at(-1).date)+', '+data.at(-1).date.slice(0,4)+' · UTC';
  return heading('Analytics','Saved activity in your local workspace.','')+
    '<div class="workspace-toolbar"><div class="range-controls"><label class="visually-hidden" for="date-range">Date range</label><select class="select-control" id="date-range"><option value="7"'+(range===7?' selected':'')+'>7 days</option><option value="14"'+(range===14?' selected':'')+'>14 days</option><option value="30"'+(range===30?' selected':'')+'>30 days</option></select><button class="btn secondary-action" id="export-data" aria-label="Export CSV" title="Export CSV">'+icon('download')+'<span class="export-label">Export</span></button></div><div class="view-tabs"><button data-view="chart" aria-pressed="'+(analyticsView==='chart')+'" title="Overview">'+icon('chart')+'<span class="view-label">Overview</span></button><button data-view="table" aria-pressed="'+(analyticsView==='table')+'" title="Table">'+icon('list')+'<span class="view-label">Table</span></button></div></div>'+
    '<div class="analytics-workspace '+(analyticsView==='table'?'table-only':'')+'" data-workspace data-role="workspace-content"><section class="metric-grid" aria-label="Summary"><div class="metric"><p class="metric-label">Conversations added</p><div class="metric-value">'+sum('conversations')+'</div></div><div class="metric"><p class="metric-label">Replies saved</p><div class="metric-value">'+sum('replies')+'</div></div><div class="metric"><p class="metric-label">Documents saved</p><div class="metric-value">'+sum('documents')+'</div></div></section><section class="chart-card"><header class="chart-head"><div><h2>Saved changes</h2><small class="activity-range">'+dates+'</small></div><span class="chart-legend"><i></i>Daily total</span></header><div class="chart-area">'+chart(data)+'</div><div class="chart-foot">'+(sum('total')?sum('total')+' saved change'+(sum('total')===1?'':'s')+' in this period.':'Save a conversation, reply or document to begin tracking activity.')+'</div></section><section aria-label="Daily results"><div class="data-head"><h2>Daily activity</h2><small class="activity-range">'+dates+'</small></div><div class="table-wrap" tabindex="0" aria-label="Daily activity table"><table><thead><tr><th scope="col">Date</th><th scope="col">Conversations</th><th scope="col">Replies</th><th scope="col">Documents</th><th scope="col">Other changes</th><th scope="col">Total</th></tr></thead><tbody>'+[...data].reverse().map(d=>'<tr data-record><th scope="row">'+d.date+'</th><td data-label="Conversations">'+d.conversations+'</td><td data-label="Replies">'+d.replies+'</td><td data-label="Documents">'+d.documents+'</td><td data-label="Other changes">'+d.other+'</td><td data-label="Total">'+d.total+'</td></tr>').join('')+'</tbody></table></div></section></div>';
}
function chart(data) {
  const mobile=matchMedia('(max-width:760px)').matches,workspaceStyle=getComputedStyle($('#workspace'));
  const usable=$('#workspace').clientWidth-parseFloat(workspaceStyle.paddingLeft)-parseFloat(workspaceStyle.paddingRight);
  const sidebar=mobile||mode==='after'?0:parseFloat(getComputedStyle(document.body).getPropertyValue('--sidebar'));
  const w=mobile?Math.max(230,innerWidth-84):Math.max(480,usable-sidebar-96),h=215,left=37,right=20,top=18,bottom=34;
  const max=Math.max(4,Math.ceil(Math.max(...data.map(d=>d.total))/4)*4),step=(w-left-right)/data.length;
  const x=i=>left+(i+.5)*step,y=v=>top+(max-v)*(h-top-bottom)/max;
  const ticks=Array.from({length:5},(_,i)=>i*max/4).map(v=>'<line x1="'+left+'" x2="'+(w-right)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#edf0f6"/><text x="'+(left-12)+'" y="'+(y(v)+3)+'" text-anchor="end" fill="#526074" font-size="12">'+v+'</text>').join('');
  const indexes=new Set((w<450?[0,.5,1]:[0,.25,.5,.75,1]).map(f=>Math.round(f*(data.length-1))));
  const labels=data.map((d,i)=>indexes.has(i)?'<text x="'+x(i)+'" y="'+(h-10)+'" text-anchor="middle" fill="#526074" font-size="12">'+shortDate(d.date)+'</text>':'').join('');
  const width=Math.min(32,step*.62),zero=y(0);
  const marks=data.map((d,i)=>'<rect class="chart-bar" data-date="'+d.date+'" data-total="'+d.total+'" x="'+(x(i)-width/2)+'" y="'+y(d.total)+'" width="'+width+'" height="'+(zero-y(d.total))+'" rx="2" fill="#5479af"><title>'+d.date+': '+d.total+' saved change'+(d.total===1?'':'s')+'</title></rect>').join('');
  return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-labelledby="chart-title chart-description"><title id="chart-title">Saved changes per day</title><desc id="chart-description">Local workspace activity from '+data[0].date+' to '+data.at(-1).date+'. Exact counts appear in the daily activity table.</desc>'+ticks+marks+labels+'</svg>';
}
function bindAnalytics() {
  $('#date-range').addEventListener('change',e=>{range=Number(e.target.value);render();$('#date-range').focus();});
  $$('[data-view]').forEach(b=>b.addEventListener('click',()=>{analyticsView=b.dataset.view;render();$('[data-view="'+analyticsView+'"]').focus();}));
  $('#export-data').addEventListener('click',()=>{
    const csv='date,conversations_created,replies_saved,documents_saved,other_changes,total_changes\n'+activityDays().slice(-range).map(d=>[d.date,d.conversations,d.replies,d.documents,d.other,d.total].join(',')).join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
    a.href=url;a.download='stillwork-activity-'+range+'-days.csv';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);toast('CSV exported.',null,null,true);
  });
}
$$('button[data-scene]').forEach(b=>b.addEventListener('click',()=>changeScene(b.dataset.scene)));
$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>{setMode(b.dataset.mode);if(matchMedia('(max-width:760px)').matches)$('.demo-options').open=false;}));
addEventListener('resize',()=>{if(scene==='analytics'&&$('.chart-area'))$('.chart-area').innerHTML=chart(activityDays().slice(-range));
  if(scene==='editor'){fitDocumentTitle();placeDocumentMeta();}
  if(scene==='inbox')fitReply();});

function removeExamples(){
  const previous=JSON.parse(JSON.stringify(workspaceSnapshot())),working=state.notes.map(n=>({...n})),previousScene=scene;
  const untouchedTicket=t=>seedTickets.some(s=>s.id===t.id&&Object.keys(s).every(k=>s[k]===t[k])&&!t.replies.length&&!t.draft)&&!state.notes.some(n=>n.conversationId===t.id)&&!state.activity.some(e=>e.recordId===t.id&&e.kind!=='document');
  const untouchedNote=n=>seedNotes.some(s=>s.id===n.id&&s.title===n.title&&s.body===n.body)&&n.conversationId===undefined&&!dirtyNotes.has(n.id)&&!state.activity.some(e=>e.recordId===n.id&&e.kind==='document');
  const removeNoteIds=new Set(state.notes.filter(untouchedNote).map(n=>n.id));
  const tickets=state.tickets.filter(t=>!untouchedTicket(t)),notes=state.notes.filter(n=>!removeNoteIds.has(n.id));
  const count=state.tickets.length-tickets.length+state.notes.length-notes.length;
  if(!count){toast('There are no untouched examples to remove.');return;}
  state.tickets=tickets;state.notes=notes;
  const nextSaved=savedNotes.filter(n=>!removeNoteIds.has(n.id)),nextSelection=notes.some(n=>n.id===selectedNote)?selectedNote:notes[0]?.id??null;
  if(!persist(nextSaved,notes,nextSelection)){state.tickets=previous.tickets;state.notes=working;toast('Examples were kept. Browser storage is unavailable.');return;}
  savedNotes=nextSaved;selectedNote=nextSelection;selectedTicket=tickets.find(t=>t.status!=='archived')?.id??null;
  detailOpen=false;render();
  toast(count+' untouched examples removed.','Undo',()=>{
    state.tickets=previous.tickets;state.notes=working;state.activity=previous.activity;savedNotes=previous.notes;selectedNote=previous.selectedNote;scene=previousScene;
    persist();render();toast('Examples restored.');
  });
}

$('#export-workspace').addEventListener('click',exportWorkspace);
$('#export-notes').addEventListener('click',exportNotes);
$('#import-notes').addEventListener('click',()=>{$('.demo-options').open=false;$('#notes-import-file').click();});
$('#import-workspace').addEventListener('click',()=>{$('.demo-options').open=false;$('#notes-import-file').click();});
$('#reset-data').addEventListener('click',()=>{removeExamples();if(matchMedia('(max-width:760px)').matches)$('.demo-options').open=false;});
$('.demo-options').open=false;
document.addEventListener('input',()=>{const notice=$('#toast');if(notice.dataset.completed==='true')notice.hidden=true;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const menu=document.activeElement?.closest('details[open]');if(menu?.open){menu.open=false;$('summary',menu)?.focus();}}});
document.addEventListener('keydown',e=>{if(scene==='editor'&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!e.isComposing&&e.keyCode!==229&&$('.editor-panel')?.getClientRects().length){e.preventDefault();saveNote();}});
window.addEventListener('message',event=>{
  if(event.source!==parent||event.origin!==location.origin||event.data?.type!=='productive-ui-demo')return;
  const next=event.data;
  if(next.reset===true){removeExamples();return;}
  if(['before','after'].includes(next.mode)&&next.mode!==mode)setMode(next.mode);
  if(['inbox','editor','analytics'].includes(next.scene)&&next.scene!==scene)changeScene(next.scene);
});
addEventListener('pagehide',()=>{
  try {
    const saved=localStorage.getItem(storageKey);
    if(!saved)return;
    const workspace=JSON.parse(saved);
    workspace.documentView=documentViewSnapshot();
    saveView();
    localStorage.setItem(storageKey,JSON.stringify(workspace));
  } catch (_) {}
});

let menuResizeObserver;
function placeWorkspaceMenu(details){
  if(!details.open)return;
  const panel=details.querySelector(':scope > div,:scope > nav');
  const trigger=details.querySelector(':scope > summary');
  if(!panel||!trigger)return;
  const r=trigger.getBoundingClientRect(),gutter=12;
  let top=Math.min(r.bottom+6,innerHeight-72),available=innerHeight-top-gutter;
  if(details.classList.contains('demo-options')||details.classList.contains('thread-documents-menu')){
    const rect=panel.getBoundingClientRect(),height=panel.scrollHeight+rect.height-panel.clientHeight;
    const above=r.top-gutter-6,below=innerHeight-r.bottom-gutter-6;
    const opensAbove=height>below&&above>below;
    available=Math.max(48,opensAbove?above:below);
    top=opensAbove?r.top-6-Math.min(height,available):r.bottom+6;
    panel.style.setProperty('--menu-left',Math.max(gutter,Math.min(r.left,innerWidth-rect.width-gutter))+'px');
  }
  panel.style.setProperty('--menu-top',Math.max(gutter,top)+'px');
  panel.style.setProperty('--menu-height',Math.max(48,available)+'px');
}
function bindWorkspaceMenus(){
  menuResizeObserver?.disconnect();menuResizeObserver=new ResizeObserver(()=>document.querySelectorAll('details[open]').forEach(placeWorkspaceMenu));
  document.querySelectorAll('.notes-data-menu,.thread-actions,.thread-documents-menu,.demo-options,.scene-picker').forEach(details=>{
    details.ontoggle=()=>{if(details.open){document.querySelectorAll('.notes-data-menu[open],.thread-actions[open],.thread-documents-menu[open],.demo-options[open],.scene-picker[open]').forEach(other=>{if(other!==details)other.open=false;});placeWorkspaceMenu(details);}};
    menuResizeObserver.observe(details.querySelector('summary'));
  });
}
addEventListener('resize',()=>document.querySelectorAll('details[open]').forEach(placeWorkspaceMenu));

addEventListener('resize',placeTransfer);
render();
if(scene==='inbox'&&detailOpen)resumeReply();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
