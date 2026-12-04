(() => {
'use strict';
const films = [
 {id:'everyday',number:'01',title:'The Shape of Everyday',theme:'OBJECTS & IDEAS',start:660,end:730,room:'Hall 1',art:'everyday.svg',line:'Extraordinary stories hiding in ordinary things.',synopsis:'A chair, a kettle, a door handle. We spend our lives among designed objects, but rarely stop to look. This quietly playful film follows the small decisions that turn familiar things into the shape of our everyday lives.'},
 {id:'letters',number:'02',title:'Letters in Motion',theme:'TYPE & CULTURE',start:700,end:755,room:'Studio',art:'letters.svg',line:'The alphabet leaves the page and finds its voice.',synopsis:'From hand-painted shopfronts to words moving across a screen, letters are always telling us more than they say. A vivid journey through the rhythms, personalities and cultural memory of typography.'},
 {id:'city',number:'03',title:'A City, Unfinished',theme:'SPACE & PLACE',start:780,end:865,room:'Hall 1',art:'city.svg',line:'Who gets to shape the places we share?',synopsis:'A city is never really complete. Through a series of intimate observations, this film traces the spaces between a master plan and a lived-in neighbourhood: the shortcuts, meeting places and tiny acts of adaptation that make somewhere feel like home.'},
 {id:'colour',number:'04',title:'Ways of Seeing Colour',theme:'COLOUR & PERCEPTION',start:840,end:900,room:'Studio',art:'colour.svg',line:'A spectrum of possibilities, seen through new eyes.',synopsis:'Colour is a relationship. Place one shade beside another and a new world appears. Moving between material experiments, changing light and unexpected pairings, this sensory essay explores how colour shapes the way we feel and see.'},
 {id:'machines',number:'05',title:'Soft Machines',theme:'CRAFT & TECHNOLOGY',start:960,end:1035,room:'Hall 1',art:'machines.svg',line:'Where the human hand meets the machine.',synopsis:'In a workshop of improbable tools, makers ask what technology might feel like if it began with care. Woven circuits, responsive materials and beautifully imperfect prototypes offer a more tactile vision of the future.'},
 {id:'frame',number:'06',title:'The Last Frame',theme:'IMAGE & MEMORY',start:1080,end:1160,room:'Hall 1',art:'frame.svg',line:'What stays with us after the screen goes dark?',synopsis:'An image can last a fraction of a second and stay with us for years. Our closing film moves through a collection of imagined archives, exploring the frames we keep, the details we lose and the strange design of visual memory.'}
];
const key = 'afterimage-day-2027';
const $ = s => document.querySelector(s);
const filmById = id => films.find(f => f.id === id);
const time = min => String(Math.floor(min / 60)).padStart(2,'0') + ':' + String(min % 60).padStart(2,'0');
const duration = film => film.end - film.start;
const overlap = (a,b) => a.id !== b.id && a.start < b.end && b.start < a.end;
const bookmark = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h10v14l-5-3-5 3Z"/></svg>';
let saved = new Set(), readError = false, currentRoom = 'all', toastAction = null, toastTimer, dialogOpener = null, currentFilm = null, currentView = 'programme', programmeScroll=0;
function readSaved() {
 try { const value = JSON.parse(localStorage.getItem(key) || '[]'); saved = new Set((Array.isArray(value) ? value : []).filter(id => filmById(id))); readError = false; }
 catch { saved = new Set(); readError = true; }
}
readSaved();
function conflictsFor(film) { return films.filter(other => saved.has(other.id) && overlap(film,other)); }
function pairs() { const selected=films.filter(f=>saved.has(f.id)); return selected.flatMap((f,i)=>selected.slice(i+1).filter(g=>overlap(f,g)).map(g=>[f,g])); }
function saveLabel(film) { return saved.has(film.id) ? 'In my day' : 'Add to my day'; }
function saveButton(film) { return '<button class="save-button" data-save="'+film.id+'" aria-pressed="'+saved.has(film.id)+'" aria-label="'+(saved.has(film.id)?'In my day: '+film.title+'. Remove from my day':'Add to my day: '+film.title)+'">'+bookmark+'<span>'+saveLabel(film)+'</span></button>'; }
function showMessage(message, action, label='Undo') {
 clearTimeout(toastTimer); const feedback=$('#feedback');
 ($('#film-dialog').open?$('#detail-feedback'):document.body).appendChild(feedback);
 $('#feedback-message').textContent=message; toastAction=action || null;
 $('#feedback-action').hidden=!action; $('#feedback-action').textContent=label; feedback.hidden=false;
 if(!action) toastTimer=setTimeout(()=>feedback.hidden=true,4200);
}
function commit(next, message, undo=true) {
 const previous = new Set(saved);
 try { localStorage.setItem(key,JSON.stringify([...next])); }
 catch { showMessage('Couldn’t save on this device.',()=>{if(commit(next,message,undo))focusSavedControl([...next].at(-1));},'Try again'); return false; }
 saved=new Set(next);readError=false;
 renderAll();
 showMessage(message,undo?()=>{ if(commit(previous,'Change undone.',false)) focusSavedControl([...previous][0]); }:null);
 return true;
}
function focusSavedControl(id) {
 const target = $('#film-dialog').open ? $('#film-dialog [data-save]') : currentView==='plan' ? document.querySelector('[data-planned="'+id+'"] a') || document.querySelector('#plan-content [data-view]') || $('#plan-title') : document.querySelector('[data-save="'+id+'"]') || $('[data-view="programme"]');
 if(target) { if(!target.matches('button,a')) target.setAttribute('tabindex','-1'); target.focus({preventScroll:true}); }
}
function toggleSave(id) {
 const f=filmById(id); if(!f) return;
 const was=saved.has(id), next=new Set(saved);
 was?next.delete(id):next.add(id);
 if(commit(next,was?f.title+' removed.':f.title+' added.',was)) focusSavedControl(id);
}
function renderFilms() {
 document.body.classList.toggle('programme-filtered',currentRoom!=='all');
 $('#film-grid').innerHTML=films.filter(f=>currentRoom==='all'||f.room===currentRoom).map(f=>{
 const conflicts=conflictsFor(f);
 return '<article class="film-card" data-film="'+f.id+'"><a href="?film='+f.id+'" class="film-open" data-detail="'+f.id+'"><div class="film-art"><img src="./assets/'+f.art+'" alt="" width="900" height="600"><span class="film-index">'+f.number+' / 06</span><span class="film-genre">'+f.theme+'</span><span class="art-arrow" aria-hidden="true">↗</span></div><div class="film-time"><span>'+time(f.start)+'–'+time(f.end)+'</span><span>'+f.room+' · '+duration(f)+' min</span></div><h3>'+f.title+'</h3></a><p class="film-description">'+f.line+'</p><div class="card-actions"><button class="details-button" data-detail="'+f.id+'" aria-label="View film: '+f.title+'">View film <span aria-hidden="true">↗</span></button>'+saveButton(f)+'</div>'+(conflicts.length?'<div class="card-conflict">Overlaps with '+conflicts.map(c=>c.title).join(' and ')+'</div>':'')+'</article>';
 }).join('');
 $('#programme-title span').textContent=String(films.filter(f=>currentRoom==='all'||f.room===currentRoom).length).padStart(2,'0');
}
function renderPlan() {
 const selected=films.filter(f=>saved.has(f.id)), clashes=pairs();
 $('#save-state').hidden=!selected.length||readError;
 const error=readError?'<div class="storage-error"><p>Your saved day couldn’t be loaded.</p><button data-retry-load>Try again</button></div>':'';
 if(!selected.length) {
 $('#plan-content').innerHTML=error+'<div class="empty-plan"><div class="empty-art" aria-hidden="true"><span>your<br>day.</span></div><div class="empty-copy"><h2>Leave room for a new perspective.</h2><p>Add a film from the programme to start your day. We’ll keep your choices here and flag any overlaps.</p><button class="primary-button" data-view="programme">Explore the films <span aria-hidden="true">↗</span></button></div></div>'; return;
 }
 const conflictHtml=clashes.length?'<section class="conflict-panel" aria-label="Screening overlaps">'+clashes.map(([a,b])=>'<div class="conflict-pair"><h2>'+time(Math.max(a.start,b.start))+'–'+time(Math.min(a.end,b.end))+' overlap <small>'+(Math.min(a.end,b.end)-Math.max(a.start,b.start))+' min</small></h2><div class="conflict-choice"><button data-keep="'+a.id+'" data-drop="'+b.id+'">Keep '+a.title+'</button><button data-keep="'+b.id+'" data-drop="'+a.id+'">Keep '+b.title+'</button></div></div>').join('')+'</section>':'';
 $('#plan-content').innerHTML=error+conflictHtml+'<div class="plan-summary"><strong>'+selected.length+' screening'+(selected.length===1?'':'s')+' · '+selected.reduce((n,f)=>n+duration(f),0)+' min</strong><span>'+(clashes.length?clashes.length+' overlap'+(clashes.length===1?'':'s')+'':'No overlaps')+'</span></div><ol class="plan-list">'+selected.map(f=>'<li class="plan-row" data-planned="'+f.id+'"><div class="plan-time">'+time(f.start)+'<small>until '+time(f.end)+'</small></div><img src="./assets/'+f.art+'" alt="" width="900" height="600"><div class="plan-film"><h2><a href="?view=plan&film='+f.id+'" data-detail="'+f.id+'">'+f.title+'</a></h2><p>'+f.room+' · '+duration(f)+' min</p></div><button class="plan-remove" data-remove="'+f.id+'" aria-label="Remove '+f.title+' from my day"><span class="remove-label">Remove</span><span aria-hidden="true">×</span></button></li>').join('')+'</ol><div class="plan-bottom"><p>Make a day of it.</p><button class="text-button" data-view="programme">Back to programme <span aria-hidden="true">↗</span></button></div>';
}
function renderDetail(id) {
 const f=filmById(id);if(!f)return;
 currentFilm=id;const conflicts=conflictsFor(f);
 $('#detail-content').innerHTML='<div class="detail-art"><img src="./assets/'+f.art+'" alt="" width="900" height="600"><span class="film-index">'+f.number+' / 06 · '+f.theme+'</span></div><div class="detail-body"><div class="detail-meta"><span>SAT 19 JUNE</span><span>'+time(f.start)+'–'+time(f.end)+' · '+duration(f)+' min</span><span>'+f.room+'</span></div><h2 id="detail-title">'+f.title+'</h2><p class="detail-synopsis">'+f.synopsis+'</p><dl class="detail-facts"><div><dt>Festival</dt><dd>The Assembly, Bristol</dd></div></dl></div>'+(conflicts.length?'<p class="detail-conflict"><strong>Time overlap:</strong> '+conflicts.map(c=>c.title+' ('+time(c.start)+'–'+time(c.end)+')').join('; ')+'. You can choose between them in My day.</p>':'');
 $('#detail-actions').innerHTML='<p>'+(saved.has(id)?'Saved on this device.':'Make this film part of your day.')+'</p>'+saveButton(f);
}
function renderAll() {
 const focusedSave=document.activeElement?.dataset?.save;
 $('#plan-count').textContent=saved.size;
 renderFilms();renderPlan();
 if(currentFilm) renderDetail(currentFilm);
 if(focusedSave && $('#film-dialog').open) $('#film-dialog [data-save]')?.focus({preventScroll:true});
}
function route(patch,replace=false) {
 const url=new URL(location.href);
 for(const [k,v] of Object.entries(patch)) v?url.searchParams.set(k,v):url.searchParams.delete(k);
 history[replace?'replaceState':'pushState']({},'',url);
 renderRoute();
}
function renderRoute() {
 const url=new URL(location.href), view=url.searchParams.get('view')==='plan'?'plan':'programme',id=url.searchParams.get('film');
 const requestedRoom=url.searchParams.get('room');
 const nextRoom=films.some(f=>f.room===requestedRoom)?requestedRoom:'all';
 if(nextRoom!==currentRoom){currentRoom=nextRoom;$('#room-filter').value=currentRoom;renderFilms();}
 const changed=view!==currentView;
 if(changed&&currentView==='programme')programmeScroll=window.scrollY;
 currentView=view;
 $('#programme-view').hidden=view!=='programme';$('#plan-view').hidden=view!=='plan';
 document.querySelectorAll('.site-header [data-view]').forEach(b=>{const active=b.dataset.view===view;b.classList.toggle('active',active);active?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');});
 if(id && filmById(id)) {
  renderDetail(id);
  if(!$('#film-dialog').open){$('#film-dialog').showModal();$('#close-dialog').focus();}
 } else if($('#film-dialog').open) {
  currentFilm=null;$('#film-dialog').close();document.body.appendChild($('#feedback'));
  requestAnimationFrame(()=>{const target=dialogOpener?.isConnected?dialogOpener:document.querySelector('#'+(view==='plan'?'plan':'programme')+'-view [data-detail="'+dialogOpener?.dataset?.detail+'"]')||document.querySelector('.site-header [data-view="'+view+'"]');target?.focus({preventScroll:true});});
 }
 if(changed && !id)window.scrollTo({top:view==='programme'?programmeScroll:0,behavior:'instant'});
 document.title=(id&&filmById(id)?filmById(id).title+' — ':view==='plan'?'My day — ':'')+'AFTERIMAGE';
}
document.addEventListener('click',e=>{
 const control=e.target.closest('[data-detail],[data-save],[data-view],[data-remove],[data-keep],[data-retry-load]');
 if(!control)return;
 if(control.dataset.detail){e.preventDefault();dialogOpener=control;route({film:control.dataset.detail});}
 else if(control.dataset.save){toggleSave(control.dataset.save);}
 else if(control.dataset.view){e.preventDefault();route({view:control.dataset.view==='plan'?'plan':null,film:null});}
 else if(control.dataset.remove){const id=control.dataset.remove;const next=new Set(saved);next.delete(id);if(commit(next,filmById(id).title+' removed.')) {const target=document.querySelector('.plan-remove')||document.querySelector('#plan-content [data-view]');target?.focus({preventScroll:true});}}
 else if(control.dataset.keep){const next=new Set(saved);next.delete(control.dataset.drop);if(commit(next,'Kept '+filmById(control.dataset.keep).title+'.')) {const target=document.querySelector('[data-planned="'+control.dataset.keep+'"] a');target?.focus({preventScroll:true});}}
 else if(control.hasAttribute('data-retry-load')){readSaved();renderAll();document.querySelector('#plan-content button')?.focus();}
});
$('#room-filter').addEventListener('change',e=>route({room:e.target.value==='all'?null:e.target.value}));
$('#close-dialog').addEventListener('click',()=>route({film:null},true));
$('#film-dialog').addEventListener('cancel',e=>{e.preventDefault();route({film:null},true);});
$('#film-dialog').addEventListener('keydown',e=>{
 if(e.key!=='Tab')return;
 const controls=[...$('#film-dialog').querySelectorAll('button,a[href],input,select,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&el.getClientRects().length);
 const first=controls[0],last=controls.at(-1);
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
});

$('#film-dialog').addEventListener('click',e=>{if(e.target===$('#film-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)route({film:null},true);}});
$('#feedback-action').addEventListener('click',()=>{const action=toastAction;$('#feedback').hidden=true;action?.();});
$('#feedback-close').addEventListener('click',()=>{$('#feedback').hidden=true;($('#film-dialog').open?$('#film-dialog [data-save]'):document.querySelector('.site-header [data-view].active'))?.focus({preventScroll:true});});
window.addEventListener('popstate',renderRoute);
window.addEventListener('storage',e=>{if(e.key===key){readSaved();renderAll();}});
renderAll();renderRoute();
})();
