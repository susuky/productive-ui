const books = [
{id:'quiet-day',title:'The Shape of a Quiet Day',author:'Mara Ellis',category:'Essays',description:'A collection about noticing the small rituals that shape an ordinary day.',note:'For the morning you choose the slow route. Small observations, with room to breathe.',stage:'#e2e4d7'},
{id:'rooms',title:'Rooms for Looking',author:'Theo Bell',category:'Art',description:"Visits to artists’ working rooms, with reflections on objects, light, and attention.",note:'A reminder that the things we keep around us can change the way we see.',stage:'#dedfdc'},
{id:'elsewhere',title:'A Field Guide to Elsewhere',author:'June Park',category:'Travel',description:'Short journeys on foot through familiar cities seen from unfamiliar routes.',note:'For anyone who has ever taken a wrong turn and decided to keep going.',stage:'#e6dfcc'},
{id:'lightkeeper',title:'The Last Lightkeeper',author:'Iris Hale',category:'Fiction',description:'Two siblings return to an island lighthouse and the unfinished story their father left behind.',note:'An island, a family, and the stories that find their way back to shore.',stage:'#d7e0dc'},
{id:'growing',title:'Growing in Company',author:'Ada North',category:'Nature',description:'A gardener follows the friendships between plants through one changing year.',note:'For the windowsill gardener and anyone learning to grow alongside others.',stage:'#e8dcd2'},
{id:'night-train',title:'Notes from the Night Train',author:'Luca Vale',category:'Poetry',description:'Poems about distance, chance meetings, and the places we carry home.',note:'A companion for the journey, and for the quiet after you arrive.',stage:'#dedce4'}
];
const bookmark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
const storageKey = 'margin-reading-list';
const contextKey = 'margin-browsing-context';
const $ = id => document.getElementById(id);
let saved;
try { saved = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]').filter(id => books.some(b=>b.id===id))); } catch { saved = new Set(); }
let view = 'shelves', selected = null, lastOpener = null, lastReviewed = null, toastTimer, toastReturnFocus = null;
const views = {shelves:{category:'All',query:''}, list:{category:'All',query:''}};
const state = () => views[view];
const categories = ['All','Fiction','Essays','Art','Travel','Nature','Poetry'];

try {
  const remembered = JSON.parse(localStorage.getItem(contextKey) || 'null');
  if(remembered) {
    lastReviewed = books.some(book=>book.id===remembered.lastReviewed) ? remembered.lastReviewed : null;
    view = remembered.view === 'list' ? 'list' : 'shelves';
    for(const name of ['shelves','list']) {
      const previous = remembered.views?.[name];
      if(previous) {
        views[name].category = categories.includes(previous.category) ? previous.category : 'All';
        views[name].query = typeof previous.query === 'string' ? previous.query : '';
      }
    }
  }
} catch {}
if(['view','category','q'].some(key=>new URLSearchParams(location.search).has(key))) readRoute();

function readRoute() {
  const params = new URLSearchParams(location.search);
  view = params.get('view') === 'list' ? 'list' : 'shelves';
  state().category = categories.includes(params.get('category')) ? params.get('category') : 'All';
  state().query = params.get('q') || '';
}
function rememberContext({push=false,clearHash=false}={}) {
  const url = new URL(location.href), s = state();
  for(const key of ['view','category','q']) url.searchParams.delete(key);
  if(view==='list' || s.category!=='All' || s.query) url.searchParams.set('view',view);
  if(s.category!=='All') url.searchParams.set('category',s.category);
  if(s.query) url.searchParams.set('q',s.query);
  if(clearHash) url.hash='';
  history[push?'pushState':'replaceState'](push?null:history.state,'',url.pathname+url.search+url.hash);
  try { localStorage.setItem(contextKey,JSON.stringify({view,views,lastReviewed})); } catch {}
}
function filteredBooks() {
  const s = state(), query = s.query.trim().toLowerCase();
  return books.filter(book=>(view!=='list'||saved.has(book.id)) &&
    (s.category==='All'||book.category===s.category) &&
    (!query||(book.title+' '+book.author).toLowerCase().includes(query)));
}

function render() {
  const s = state();
  const pool = view === 'list' ? books.filter(b=>saved.has(b.id)) : books;
  const results = filteredBooks();
  $('catalogue-title').textContent = view==='list' ? 'Your reading list' : 'On our shelves';
  $('result-count').textContent = String(results.length).padStart(2,'0') + (results.length===1?' book':' books');
  $('search-input').value = s.query;
  $('clear-search').hidden = !s.query;
  $('search-wrap').hidden = view==='list' && !pool.length;
  const availableCategories=view==='list'?categories.filter(category=>category==='All'||category===s.category||pool.some(book=>book.category===category)):categories;
  const onlyCategory=pool.length&&pool.every(book=>book.category===pool[0].category);
  $('filters').hidden = view==='list' && (!pool.length || (onlyCategory && (s.category==='All'||s.category===pool[0].category)));
  $('filters').innerHTML = availableCategories.map(category=>'<button class="filter-button" data-category="'+category+'" aria-pressed="'+(s.category===category)+'">'+category+'</button>').join('');
  $('book-grid').innerHTML = results.map(book=>'<article class="book-card" data-book="'+book.id+'"><button class="book-stage" style="--stage:'+book.stage+'" data-open="'+book.id+'" aria-label="Explore '+book.title+'"><img src="assets/'+book.id+'.svg" alt="" width="360" height="500"><span class="folio" aria-hidden="true">'+String(books.indexOf(book)+1).padStart(2,'0')+'</span><span class="stage-arrow" aria-hidden="true">↗</span></button><div class="book-meta"><div><p class="book-category">'+book.category+'</p><h3 class="book-title"><button data-open="'+book.id+'">'+book.title+'</button></h3><p class="book-author">'+book.author+'</p><p class="book-summary">'+book.description+'</p></div><button class="save-button" data-save="'+book.id+'">'+bookmark+'</button></div></article>').join('');
  $('empty-state').hidden = results.length!==0;
  if(!results.length) {
    const noList=view==='list'&&!pool.length;
    $('empty-state').innerHTML = '<div class="empty-symbol" aria-hidden="true">'+(noList?'✳':'⌕')+'</div><h3>'+(noList?'A shelf of your own.':'No books on this shelf.')+'</h3><p>'+(noList?'Save a book that catches your eye.<br>It will be waiting here when you return.':'Try another title, author, or category.')+'</p><button class="primary-button" id="empty-action">'+(noList?'Browse the shelves':'Clear filters')+' <span aria-hidden="true">↗</span></button>';
    $('empty-action').onclick=()=>{if(noList)switchView('shelves');else{state().category='All';state().query='';rememberContext();render();$('search-input').focus();}};
  }
  document.body.classList.toggle('list-view',view==='list');
  document.body.classList.toggle('filtered-view',view==='shelves' && Boolean(s.query.trim() || s.category!=='All'));
  $('shelves-nav').classList.toggle('active',view==='shelves');
  $('list-nav').classList.toggle('active',view==='list');
  $('shelves-nav').setAttribute('aria-pressed',view==='shelves');
  $('list-nav').setAttribute('aria-pressed',view==='list');
  $('detail-back-label').textContent = view==='list' ? 'Reading list' : 'The shelves';
  syncSaved();
  if(selected && !lastOpener?.isConnected)lastOpener=document.querySelector('[data-book="'+selected+'"] .book-stage')||lastOpener;
}
function syncSaved() {
  $('list-count').textContent=saved.size;
  $('list-nav').setAttribute('aria-label','Reading list, '+saved.size+' '+(saved.size===1?'book':'books'));
  document.querySelectorAll('[data-save]').forEach(el=>{
    const book=books.find(b=>b.id===el.dataset.save), has=saved.has(book.id);
    el.setAttribute('aria-pressed',has);
    el.setAttribute('aria-label',(has?'Remove ':'Save ')+book.title+(has?' from':' to')+' reading list');
    el.title=has?'Remove from reading list':'Save to reading list';
  });
  if(selected) {
    const has=saved.has(selected);
    $('detail-save').innerHTML=bookmark+(has?'Saved to reading list':'Save to reading list');
    $('detail-save').setAttribute('aria-pressed',has);
    $('detail-save').setAttribute('aria-label',(has?'Remove from':'Save to')+' reading list');
  }
  const candidates=filteredBooks();
  const resume=candidates.find(book=>book.id===lastReviewed)||candidates[0];
  $('review-list').hidden=view!=='list'||!resume;
  if(resume) {
    $('review-list').dataset.open=resume.id;
    $('review-list').innerHTML=(resume.id===lastReviewed?'Continue review':'Review list')+' <span aria-hidden="true">↗</span>';
    $('review-list').setAttribute('aria-label',(resume.id===lastReviewed?'Continue reviewing ':'Review reading list, starting with ')+resume.title);
  }
  syncReview();
}
function switchView(next) {
  const changed=view!==next;
  view=next;rememberContext({push:changed,clearHash:true});render();
  if(view==='list') window.scrollTo({top:0,behavior:'instant'});
  else $('catalogue').scrollIntoView({behavior:'instant',block:'start'});
}
function syncReview() {
  const pool = filteredBooks(), index = pool.findIndex(book=>book.id===selected);
  const bookIndex = books.findIndex(book=>book.id===selected);
  const previous = pool.filter(book=>books.indexOf(book)<bookIndex).at(-1);
  const next = pool.find(book=>books.indexOf(book)>bookIndex);
  const reviewing = selected && (pool.length>1 || (index<0 && pool.length>0));
  $('detail-review').hidden = !reviewing;
  $('detail-hint').hidden = false;
  $('detail-review').setAttribute('aria-label',view==='list'?'Review reading list':'Browse books');
  if(!reviewing)return;
  $('detail-position').textContent = index<0 ? (saved.has(selected)?'Outside selection':'Removed') : (index+1)+' of '+pool.length;
  for(const [direction,book] of [['previous',previous],['next',next]]) {
    const button=$('detail-'+direction);
    button.disabled=!book;
    button.dataset.review=book?.id||'';
    button.setAttribute('aria-label',book ? (direction==='next'?'Next':'Previous')+' book: '+book.title : (direction==='next'?'Next':'Previous')+' book');
  }
  $('detail-announcement').textContent = index<0 ? 'Book removed from this selection.' : 'Book '+(index+1)+' of '+pool.length+': '+books[bookIndex].title;
}
function reviewBook(id) {
  if(!filteredBooks().some(book=>book.id===id))return;
  const focusedNavigation=document.activeElement;
  lastOpener=document.querySelector('[data-book="'+id+'"] .book-stage');
  history.replaceState(history.state,'','#book/'+id);
  syncLocation();
  if(focusedNavigation?.matches('[data-review]') && focusedNavigation.disabled) {
    $(focusedNavigation.id==='detail-next'?'detail-previous':'detail-next').focus({preventScroll:true});
  }
  $('book-dialog').scrollTop=0;
}
function feedbackFocus() {
  const target=$('book-dialog').open ? $('detail-save') : (toastReturnFocus?.isConnected && toastReturnFocus!==document.body ? toastReturnFocus : document.querySelector('[data-save]')||$('empty-action')||$('catalogue'));
  target.focus({preventScroll:true});
}
function dismissToast() {
  const heldFocus=$('toast').contains(document.activeElement);
  clearTimeout(toastTimer);
  $('toast').hidden=true;
  if(heldFocus)feedbackFocus();
}
function showToast(message, action, label, permanent=false) {
  const actionHadFocus=document.activeElement===$('toast-action');
  if(!$('toast').contains(document.activeElement))toastReturnFocus=document.activeElement;
  clearTimeout(toastTimer);
  ($('book-dialog').open ? $('book-dialog').querySelector('.detail-actions') : document.body).appendChild($('toast'));
  $('toast-message').textContent=message;
  $('toast-action').hidden=!action;
  $('toast-action').textContent=label||'';
  $('toast-action').onclick=()=>{action?.();};
  $('toast').hidden=false;
  if(actionHadFocus&&!action)feedbackFocus();
  if(!permanent)toastTimer=setTimeout(()=>{
    if(!$('toast').contains(document.activeElement))dismissToast();
  },6500);
}
function commitList(next, message, undo=true) {
  const previous = new Set(saved);
  try { localStorage.setItem(storageKey,JSON.stringify([...next])); }
  catch { showToast("Your list couldn’t be saved.",()=>commitList(next,message,undo),'Try again',true);return false; }
  saved=next;
  if(view==='list')render();else syncSaved();
  showToast(message,undo?()=>commitList(previous,'Change undone.',false):null,undo?'Undo':'');
  return true;
}
function toggleSave(id) {
  const next=new Set(saved), removing=next.has(id);
  if(removing)next.delete(id);else next.add(id);
  const focusWasCard=document.activeElement?.dataset.save===id;
  if(commitList(next,removing?'Removed from your reading list.':'Saved to your reading list.')&&focusWasCard&&view==='list'){
    const nextFocus=document.querySelector('[data-save]')||$('empty-action');
    nextFocus?.focus({preventScroll:true});
  }
}
function openBook(id, opener) {
  if(!books.some(b=>b.id===id))return;
  lastOpener=opener||document.activeElement;
  history.pushState({marginBook:true},'','#book/'+id);
  syncLocation();
}
function closeBook() {
  if(history.state?.marginBook)history.back();
  else {history.replaceState(null,'',location.pathname+location.search);syncLocation();}
}
function syncLocation() {
  const previousView=view, previousCategory=state().category, previousQuery=state().query;
  readRoute();
  if(previousView!==view || previousCategory!==state().category || previousQuery!==state().query)render();
  rememberContext();
  const id=location.hash.startsWith('#book/')?location.hash.slice(6):null;
  const book=books.find(b=>b.id===id);
  if(!book) {
    if($('book-dialog').open){
      $('book-dialog').close();
      document.body.style.overflow='';
      document.body.appendChild($('toast'));

    }
    selected=null;
    document.title='Margin — A little room for a good book';
    return;
  }
  selected=book.id;
  document.title=book.title+' — Margin';
  if(view==='list'&&saved.has(book.id)){lastReviewed=book.id;rememberContext();}
  if(!lastOpener)lastOpener=document.querySelector('[data-book="'+book.id+'"] .book-stage');
  $('detail-cover').style.setProperty('--stage',book.stage);
  $('detail-cover').innerHTML='<img src="assets/'+book.id+'.svg" alt="Cover of '+book.title+'" width="360" height="500">';
  $('detail-title').textContent=book.title;
  $('detail-category').textContent=book.category+' / '+String(books.indexOf(book)+1).padStart(2,'0');
  $('detail-author').textContent='by '+book.author;
  $('detail-description').textContent=book.description;
  $('detail-note').textContent=book.note;
  syncSaved();
  if(!$('book-dialog').open) {
    $('book-dialog').showModal();
    document.body.style.overflow='hidden';
    $('close-dialog').focus({preventScroll:true});
  }
}
document.addEventListener('click',event=>{
  const opener=event.target.closest('[data-open]');
  if(opener)openBook(opener.dataset.open,opener);
  const save=event.target.closest('[data-save]');
  if(save)toggleSave(save.dataset.save);
  const category=event.target.closest('[data-category]');
  if(category){state().category=category.dataset.category;rememberContext();render();document.querySelector('[data-category="'+state().category+'"]').focus({preventScroll:true});}
});
$('search-input').addEventListener('input',event=>{state().query=event.target.value;rememberContext();render();});
$('clear-search').onclick=()=>{state().query='';rememberContext();render();$('search-input').focus();};
$('list-nav').onclick=()=>switchView('list');
$('shelves-nav').onclick=()=>switchView('shelves');
$('detail-save').onclick=()=>toggleSave(selected);
$('detail-previous').onclick=event=>reviewBook(event.currentTarget.dataset.review);
$('detail-next').onclick=event=>reviewBook(event.currentTarget.dataset.review);
$('close-dialog').onclick=closeBook;
$('book-dialog').addEventListener('cancel',event=>{event.preventDefault();closeBook();});
$('book-dialog').addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  const controls=[...$('book-dialog').querySelectorAll('button')].filter(el=>!el.disabled&&el.getClientRects().length);
  const first=controls[0],last=controls[controls.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});

$('book-dialog').addEventListener('click',event=>{
  if(event.target===$('book-dialog')){
    const r=$('book-dialog').getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeBook();
  }
});
$('book-dialog').addEventListener('close',()=>{
  if($('book-dialog').open)return;
  document.body.style.overflow='';
  document.body.appendChild($('toast'));
  // Restore after native fragment navigation has focused its anchor.
  requestAnimationFrame(()=>{
    if($('book-dialog').open)return;
    if(lastOpener?.isConnected)lastOpener.focus({preventScroll:true});
    else ($('book-grid').querySelector('[data-open]')||$('catalogue')).focus({preventScroll:true});
  });
});
$('toast-close').onclick=dismissToast;
window.addEventListener('popstate',syncLocation);
window.addEventListener('hashchange',syncLocation);
window.addEventListener('storage',event=>{
  if(event.key!==storageKey)return;
  try{saved=new Set(JSON.parse(event.newValue||'[]'));if(view==='list')render();else syncSaved();}catch{}
});
rememberContext();render();syncLocation();
