const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const KEY = 'aftertaste.notes.v1';
const DRAFT_KEY = 'aftertaste.drafts.v1';
const icon = (name, cls='') => '<svg aria-hidden="true" class="'+cls+'"><use href="#i-'+name+'"/></svg>';
const esc = v => String(v ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const today = () => { const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
const samples = [
 {id:'sample-gotiti',bean:'果丁丁',origin:'衣索比亞',roaster:'禾日烘焙',roast:'淺焙',process:'水洗',method:'V60 手沖',date:'2026-12-03',rating:5,favorite:true,flavors:['佛手柑','白花','蜂蜜'],notes:'入口是明亮的佛手柑，放涼後有白花香。尾韻像一小匙蜂蜜，很乾淨，想再喝一杯。',dose:18,water:270,temperature:93,duration:'2:45',grind:'Comandante · 24 格',recipe:'悶蒸 30 秒，分三次注水：50 → 150 → 270 g。保持細水流，不攪拌。',sample:true,archived:false},
 {id:'sample-bourbon',bean:'粉紅波旁',origin:'哥倫比亞',roaster:'山嵐製所',roast:'中淺焙',process:'厭氧',method:'愛樂壓',date:'2026-12-02',rating:4,favorite:true,flavors:['蜜桃','莓果','可可'],notes:'像蜜桃果汁，口感圓潤。這次浸泡久一點，甜感比上次更完整。',dose:16,water:220,temperature:89,duration:'2:00',grind:'中細研磨 · 20 格',recipe:'注水後輕攪 3 圈，浸泡 90 秒，緩慢下壓 30 秒。',sample:true,archived:false},
 {id:'sample-antigua',bean:'花神',origin:'瓜地馬拉',roaster:'巷口烘豆',roast:'中焙',process:'水洗',method:'義式濃縮',date:'2026-12-01',rating:4,favorite:false,flavors:['巧克力','榛果','焦糖'],notes:'厚實的巧克力香，加牛奶後很像榛果糖。明天想把出杯量拉長一點試試。',dose:18,water:38,temperature:92,duration:'0:29',grind:'Niche Zero · 17',recipe:'均勻布粉、壓粉，預浸 5 秒。出杯 38 g 停止。',sample:true,archived:false},
 {id:'sample-kiambu',bean:'吉安布',origin:'肯亞',roaster:'禾日烘焙',roast:'淺焙',process:'水洗',method:'V60 手沖',date:'2026-11-29',rating:3,favorite:false,flavors:['黑醋栗','葡萄柚','紅糖'],notes:'莓果香很鮮明，但這杯有點太尖銳。下次磨細一格，讓甜感多一點。',dose:15,water:240,temperature:94,duration:'2:20',grind:'Comandante · 25 格',recipe:'悶蒸 30 秒，再分兩次注水。',sample:true,archived:false},
 {id:'sample-brazil',bean:'黃波旁',origin:'巴西',roaster:'窗邊咖啡',roast:'中深焙',process:'日曬',method:'法式濾壓',date:'2026-11-27',rating:4,favorite:true,flavors:['堅果','巧克力','焦糖'],notes:'奶油般的口感，適合週末配一片吐司。沒有太多酸味，家人也喜歡。',dose:24,water:360,temperature:92,duration:'4:00',grind:'粗研磨',recipe:'注水後等 4 分鐘，輕輕破渣，再靜置 2 分鐘，緩慢倒出。',sample:true,archived:false},
 {id:'sample-sidamo',bean:'西達摩',origin:'衣索比亞',roaster:'山嵐製所',roast:'中淺焙',process:'日曬',method:'冷萃',date:'2026-11-25',rating:3,favorite:false,flavors:['莓果','葡萄','可可'],notes:'加冰後有淡淡葡萄香，清爽順口。下次縮短浸泡時間，試試更輕盈的口感。',dose:50,water:500,temperature:20,duration:'12 小時',grind:'粗研磨',recipe:'冷水浸泡後放入冰箱，12 小時後濾出。',sample:true,archived:false}
];
const flavorChoices=['柑橘','莓果','白花','蜂蜜','巧克力','堅果','焦糖','茶感'];
const ratingWords=['還沒評分','不太喜歡','普通','還不錯','很喜歡','超喜歡'];
const originEnglish={'衣索比亞':'ETHIOPIA','哥倫比亞':'COLOMBIA','瓜地馬拉':'GUATEMALA','肯亞':'KENYA','巴西':'BRAZIL','巴拿馬':'PANAMA','哥斯大黎加':'COSTA RICA','台灣':'TAIWAN'};
let notes=[], drafts={last:null,items:{}}, state={view:'all',q:'',method:'',sort:'newest',note:null};
let selectedId=null, formSession=null, formFlavors=[], formRating=0, composing=false, opener=null, statusAction=null, listScroll=0, windowListScroll=0, lastOpenedId=null, exportFeedbackTimer, statusTimer;
try { const raw=localStorage.getItem(KEY); notes=raw?JSON.parse(raw):samples.map(x=>({...x})); if(!Array.isArray(notes)) throw Error('notes'); }
catch { notes=samples.map(x=>({...x})); }
try { const value=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null'); if(value?.items) drafts=value; } catch {}
function persist(next){localStorage.setItem(KEY,JSON.stringify(next));notes=next;}
function notify(message,{action,actionLabel,error=false}={}) {
 const el=$('#appStatus'); statusAction=action; clearTimeout(statusTimer);
 el.classList.toggle('error',error); el.innerHTML='<span>'+esc(message)+'</span>'+(action?'<button data-status-action>'+esc(actionLabel)+'</button>':'')+'<button class="status-close" aria-label="關閉訊息" data-dismiss>×</button>';el.hidden=false;
 if(!action&&!error)statusTimer=setTimeout(()=>{el.hidden=true;},4000);
}
$('#appStatus').addEventListener('click',e=>{if(e.target.closest('[data-dismiss]'))$('#appStatus').hidden=true;if(e.target.closest('[data-status-action]'))statusAction?.();});
function readLocation(){const p=new URLSearchParams(location.search);state={view:['all','favorites','archive'].includes(p.get('view'))?p.get('view'):'all',q:p.get('q')||'',method:p.get('method')||'',sort:['newest','rating','oldest'].includes(p.get('sort'))?p.get('sort'):'newest',note:p.get('note')||null};}
function navigate(changes,{push=false,focus=false}={}) {
 const wasDetail=Boolean(state.note); state={...state,...changes}; const url=new URL(location.href);url.search='';
 for(const [k,v] of Object.entries(state))if(v&&!(k==='view'&&v==='all')&&!(k==='sort'&&v==='newest'))url.searchParams.set(k,v);
 const enteredFromList=Boolean(state.note)&&((push&&!wasDetail)||Boolean(history.state?.aftertasteDetail));
 if(push&&state.note&&wasDetail)push=false;
 history[push?'pushState':'replaceState']({aftertasteDetail:enteredFromList},'',url);
 render();
 if(focus&&state.note) focusDetail();
 if(wasDetail&&!state.note&&matchMedia('(max-width:920px)').matches){window.scrollTo(0,windowListScroll);$('#noteList [data-open="'+CSS.escape(lastOpenedId||selectedId||'')+'"]')?.focus({preventScroll:true});}
}
function visibleNotes(){
 const q=state.q.normalize('NFKC').trim().toLocaleLowerCase();
 return notes.filter(n=>(state.view==='archive'?n.archived:!n.archived)&&(state.view!=='favorites'||n.favorite)&&(!state.method||n.method===state.method)&&(!q||[n.bean,n.origin,n.roaster,n.method,n.process,n.roast,n.notes,...(n.flavors||[])].join(' ').normalize('NFKC').toLocaleLowerCase().includes(q)))
 .sort((a,b)=>state.sort==='rating'?(b.rating||0)-(a.rating||0)||b.date.localeCompare(a.date):state.sort==='oldest'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
}
const fullName=n=>[n.origin,n.bean].filter(Boolean).join('・');
function dateLabel(d){const parts=d.split('-');return parts.length===3?parts[1]+'.'+parts[2]:d;}
function longDate(d){const parts=d.split('-');return parts.length===3?parts[0]+' / '+parts[1]+' / '+parts[2]:d;}
function art(method='V60 手沖'){
 let shape='<path class="paper" d="M47 62h111l-39 72H83L47 62Z"/><path class="line" d="m64 63 29 68m9-68-1 67m39-67-30 67M42 58h121M77 137h51m-47 0-16 47q36 19 73 0l-15-47M71 174q29 12 61 0"/>';
 if(method==='義式濃縮')shape='<path class="paper" d="M54 86h83v47a35 35 0 0 1-35 35H89a35 35 0 0 1-35-35V86Z"/><path class="line" d="M138 93h11a21 21 0 0 1 0 42h-12M43 177q52 16 105 0M59 100h72"/><ellipse cx="95" cy="87" rx="40" ry="8" fill="#a1643d" stroke="#344d41" stroke-width="1.5"/>';
 if(['法式濾壓','冷萃','愛樂壓'].includes(method))shape='<path class="paper" d="M63 68h73v107q-37 12-73 0V68Z"/><path class="line" d="M59 63h81M70 57h60m-31-14v112M87 42h25M67 153h64m5-65h15v62h-15M66 106h66"/><path d="M65 108h69v63q-35 11-69 0Z" fill="#b98c60" opacity=".45"/>';
 return '<svg class="coffee-art" viewBox="0 0 200 220" aria-hidden="true"><circle class="accent" cx="102" cy="120" r="81"/><circle cx="102" cy="120" r="91" fill="none" stroke="#c5c0af" stroke-width=".7" stroke-dasharray="2 5"/>'+shape+'<path class="steam" d="M85 42q-8-12 3-24m24 21q10-13 3-25"/><path d="m160 36 0 8m-4-4h8" stroke="#a6412b" stroke-width="1.4"/></svg>';
}
function noteMarkup(n){
 const active=n.id===selectedId&&(Boolean(state.note)||!matchMedia('(max-width:920px)').matches);
 return '<button class="note'+(active?' active':'')+'" data-open="'+esc(n.id)+'"'+(active?' aria-current="true"':'')+'><div class="note-top"><time datetime="'+esc(n.date)+'">'+esc(dateLabel(n.date))+'</time><span class="divider">/</span><span>'+esc(n.method)+'</span>'+(n.favorite?icon('heart','note-heart'):'')+'</div><h2 class="note-title">'+esc(n.bean)+'</h2><p class="note-taste">'+esc(n.flavors?.length?n.flavors.join(' · '):n.notes||'尚未記下風味')+'</p><div class="note-bottom"><span class="note-roaster">'+esc([n.origin,n.roaster,n.roast].filter(Boolean).join(' · ')||'我的咖啡筆記')+'</span><span class="note-score">'+(n.rating?icon('star')+n.rating+'.0':'未評分')+'</span></div></button>';
}
function emptyMarkup(){
 const filtered=Boolean(state.q||state.method);
 if(filtered)return '<div class="empty-list">'+icon('search')+'<h2>沒有符合的咖啡</h2><p>'+esc(state.q?'試試其他豆子或風味，或清除篩選。':'換個沖法，看看其他筆記。')+'</p><button class="secondary" data-reset>清除篩選</button></div>';
 if(state.view==='favorites')return '<div class="empty-list">'+icon('heart')+'<h2>下一杯，可能就是最愛</h2><p>把喜歡的咖啡標為「值得再喝」，下次就能在這裡找到。</p><button class="secondary" data-show-all>看看所有筆記</button></div>';
 if(state.view==='archive')return '<div class="empty-list">'+icon('archive')+'<h2>沒有封存的筆記</h2><button class="secondary" data-show-all>回到品飲手記</button></div>';
 return '<div class="empty-list">'+art()+'<h2>從這一杯開始</h2><p>記下豆子和喝到的味道，留給下次的自己。</p><button class="primary" data-new>記下第一杯 '+icon('plus')+'</button></div>';
}

function renderTastingSummary(){
 const el=$('#tastingSummary');
 if(!el)return;
 const active=notes.filter(n=>!n.archived);
 const favs=active.filter(n=>n.favorite).length;
 const rated=active.filter(n=>Number(n.rating)>0);
 const avg=rated.length?(rated.reduce((s,n)=>s+Number(n.rating),0)/rated.length).toFixed(1):'—';
 el.innerHTML='<span>已記錄 <strong>'+active.length+'</strong> 杯</span><span>平均 <strong>★ '+avg+'</strong></span><span>值得再喝 <strong>'+favs+'</strong> 杯</span><span class="ts-hint" aria-hidden="true">按 / 搜尋</span>';
}

function render(){
 renderTastingSummary();
 const visible=visibleNotes();
 const current=(state.note&&notes.find(n=>n.id===state.note))||visible[0]||null;
 selectedId=current?.id||null;
 const previousScroll=$('#noteList').scrollTop;
 $('#searchNotes').value=state.q;$('#methodFilter').value=state.method;$('#sortNotes').value=state.sort;
 $('#allNotes').setAttribute('aria-pressed',String(state.view==='all'));
 $('#favoriteNotes').setAttribute('aria-pressed',String(state.view==='favorites'));
 $('#allCount').textContent=notes.filter(n=>!n.archived).length;
 $('#favoriteCount').textContent=notes.filter(n=>!n.archived&&n.favorite).length;
 $('#archiveCount').textContent=notes.filter(n=>n.archived).length;
 $('#listTitle').textContent=state.view==='archive'?'封存筆記':'品飲手記';
 $('#noteList').innerHTML=visible.length?visible.map(noteMarkup).join(''):emptyMarkup();
 $('#noteList').scrollTop=previousScroll;
 $('#clearSearch').hidden=!state.q;
 $('#resetFilters').hidden=!(state.q||state.method)||visible.length===0;
 $('#listFoot').textContent=visible.length&&(state.q||state.method)?visible.length+' 杯符合條件':'';
 $('.list-foot').hidden=!$('#listFoot').textContent&&$('#resetFilters').hidden;
 $('#removeExamples').hidden=!notes.some(n=>n.sample);
 $('#journal').classList.toggle('detail-open',Boolean(state.note));
 $('#noteDetail').innerHTML=current?detailMarkup(current):'';
 const cover=$('#noteDetail .detail-cover');cover?.classList.toggle('long-title',(current?.bean||'').length>12);
 const repeat=$('#noteDetail [data-repeat]');if(repeat){$('#noteDetail .recipe-heading').append(repeat);$('#noteDetail .detail-bottom').remove();}
 $('#journal').classList.toggle('journal-empty',notes.length===0);
 updateDraftButton();
}
function detailMarkup(n){
 const rating=n.rating?'<div class="detail-rating" role="img" aria-label="喜好 '+n.rating+' 顆星，'+ratingWords[n.rating]+'">'+[1,2,3,4,5].map(i=>icon('star',i>n.rating?'empty':'')).join('')+'<span>'+ratingWords[n.rating]+'</span></div>':'<span class="no-taste">尚未評分</span>';
 const ratio=n.dose>0&&n.water>0?'1 : '+Number((n.water/n.dose).toFixed(1)):'';
 const liquid=n.method==='義式濃縮'?'出杯量':'注水量';
 const field=(label,val,unit='')=>'<div><dt>'+label+'</dt><dd>'+esc(val!==''&&val!=null?val:'—')+(val!==''&&val!=null&&unit?'<small>'+unit+'</small>':'')+'</dd></div>';
 const sample=n.sample?'<span class="sample-tag">示範</span>':'';
 return '<div class="detail-top"><button class="mobile-back" data-back>'+icon('back')+'筆記</button><time class="detail-date" datetime="'+esc(n.date)+'">'+esc(longDate(n.date))+'</time>'+sample+'<div class="detail-tools"><button type="button" class="text-button recipe-jump" data-recipe>配方</button><button class="icon-button" data-edit="'+esc(n.id)+'" aria-label="編輯這杯" title="編輯這杯">'+icon('edit')+'<span>編輯</span></button><button class="icon-button" data-archive="'+esc(n.id)+'" aria-label="'+(n.archived?'還原這杯':'封存這杯')+'" title="'+(n.archived?'還原這杯':'封存這杯')+'">'+icon(n.archived?'restore':'archive')+'<span>'+(n.archived?'還原':'封存')+'</span></button></div></div><div class="detail-cover"><div><p class="origin-line">'+esc(n.origin||'COFFEE JOURNAL')+'</p><h1 class="detail-title" tabindex="-1">'+esc(n.bean)+'</h1><div class="detail-meta">'+[n.origin,n.roaster,n.process,n.roast].filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div></div>'+art(n.method)+'</div><div class="taste-tags">'+(n.flavors?.length?n.flavors.map(t=>'<span class="taste-tag">'+esc(t)+'</span>').join(''):'<span class="no-taste">尚未記下風味</span>')+'</div><div class="preference-line">'+rating+'<button class="favorite-button" data-favorite="'+esc(n.id)+'" aria-pressed="'+Boolean(n.favorite)+'">'+icon('heart')+'值得再喝</button></div>'+(n.notes?'<p class="tasting-note"><span class="quote-mark" aria-hidden="true">“</span>'+esc(n.notes)+'</p>':'')+'<section class="recipe-block" aria-label="沖煮配方" tabindex="-1"><div class="recipe-heading">'+icon('cup')+'<h2>'+esc(n.method)+'</h2>'+(ratio?'<span class="ratio">'+(n.method==='義式濃縮'?'粉液比 ':'粉水比 ')+ratio+'</span>':'')+'</div><dl class="recipe-stats">'+field('咖啡豆',n.dose,'g')+field(liquid,n.water,'g')+field('水溫',n.temperature,'°C')+field('時間',n.duration)+'</dl>'+(n.grind?'<p class="recipe-grind"><span>研磨</span>'+esc(n.grind)+'</p>':'')+(n.recipe?'<p class="recipe-copy">'+esc(n.recipe)+'</p>':'')+(!n.dose&&!n.water&&!n.grind&&!n.recipe?'<button class="text-button" data-edit="'+esc(n.id)+'">補上沖煮配方</button>':'')+'</section><div class="detail-bottom"><button class="primary" data-repeat="'+esc(n.id)+'">照這杯再沖 '+icon('arrow')+'</button></div>';
}
function focusDetail(){if(matchMedia('(max-width:920px)').matches){window.scrollTo(0,0);$('.detail-title')?.focus({preventScroll:true});}}
$('#noteList').addEventListener('click',e=>{
 const b=e.target.closest('[data-open]');
 if(b){lastOpenedId=b.dataset.open;listScroll=$('#noteList').scrollTop;windowListScroll=scrollY;navigate({note:b.dataset.open},{push:true,focus:true});if(!matchMedia('(max-width:920px)').matches)$('#noteList [data-open="'+CSS.escape(lastOpenedId||selectedId||'')+'"]')?.focus({preventScroll:true});}
 if(e.target.closest('[data-reset]'))resetFilters();
 if(e.target.closest('[data-show-all]'))navigate({view:'all',q:'',method:'',note:null});
 if(e.target.closest('[data-new]'))openForm('new');
});
$('#noteDetail').addEventListener('click',e=>{
 const edit=e.target.closest('[data-edit]'),favorite=e.target.closest('[data-favorite]'),archive=e.target.closest('[data-archive]'),repeat=e.target.closest('[data-repeat]');
 if(e.target.closest('[data-recipe]')){const recipe=$('.recipe-block');recipe.focus({preventScroll:true});recipe.scrollIntoView({block:'start',behavior:'instant'});}
 if(edit)openForm('edit',edit.dataset.edit);
 if(repeat)openForm('repeat',repeat.dataset.repeat);
 if(favorite)toggleFavorite(favorite.dataset.favorite);
 if(archive)archiveNote(archive.dataset.archive);
 if(e.target.closest('[data-back]'))backToList();
});
function backToList(){if(history.state?.aftertasteDetail)history.back();else navigate({note:null});}
window.addEventListener('popstate',()=>{readLocation();render();if(!state.note){$('#noteList').scrollTop=listScroll;window.scrollTo(0,windowListScroll);$('#noteList [data-open="'+CSS.escape(lastOpenedId||selectedId||'')+'"]')?.focus({preventScroll:true});}else focusDetail();});
function toggleFavorite(id){
 const n=notes.find(x=>x.id===id);if(!n)return;
 try{persist(notes.map(x=>x.id===id?{...x,favorite:!x.favorite}:x));render();$('[data-favorite]')?.focus({preventScroll:true});notify(n.favorite?'已移出值得再喝。':'已收進值得再喝。');}
 catch{notify('這次沒有儲存成功。請再試一次。',{error:true});}
}
function archiveNote(id){
 const n=notes.find(x=>x.id===id);if(!n)return;
 try{
  persist(notes.map(x=>x.id===id?{...x,archived:!x.archived}:x));
  navigate({note:null});
  $('#searchNotes').focus({preventScroll:true});
  notify(n.archived?'已還原「'+fullName(n)+'」。':'已封存「'+fullName(n)+'」。',{actionLabel:'復原',action:()=>{
   try{persist(notes.map(x=>x.id===id?{...x,archived:n.archived}:x));navigate({view:n.archived?'archive':'all',note:id},{push:true});notify('已復原。');$('[data-open="'+id+'"]')?.focus({preventScroll:true});}
   catch{notify('復原沒有儲存成功，請再試一次。',{error:true});}
  }});
 }catch{notify('封存狀態沒有儲存成功，請再試一次。',{error:true});}
}
function resetFilters(){navigate({view:state.view==='archive'?'archive':'all',q:'',method:'',note:null});$('#searchNotes').focus();}
$('#searchNotes').addEventListener('input',e=>navigate({q:e.target.value,note:null}));
$('#clearSearch').addEventListener('click',()=>{navigate({q:'',note:null});$('#searchNotes').focus();});
$('#methodFilter').addEventListener('change',e=>navigate({method:e.target.value,note:null}));
$('#sortNotes').addEventListener('change',e=>navigate({sort:e.target.value}));
$('#allNotes').addEventListener('click',()=>navigate({view:'all',note:null}));
$('#favoriteNotes').addEventListener('click',()=>navigate({view:'favorites',note:null}));
$('#resetFilters').addEventListener('click',resetFilters);
$('#archiveView').addEventListener('click',()=>{closeMenu();navigate({view:'archive',note:null,q:'',method:''});$('#listTitle').focus?.();});
function closeMenu(){$('#dataMenu').open=false;}
document.addEventListener('click',e=>{if(!$('#dataMenu').contains(e.target))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#noteDialog').open&&!$('#confirmDialog').open&&$('#dataMenu').open){closeMenu();$('#dataMenu summary').focus();}});
function blankValues(){return{bean:'',origin:'',roaster:'',roast:'',process:'',method:'V60 手沖',date:today(),rating:0,favorite:false,flavors:[],notes:'',dose:'',water:'',temperature:'',duration:'',grind:'',recipe:''};}
function comparableValues(values){
 const v={};
 for(const key of ['bean','origin','roaster','roast','process','method','date','notes','duration','grind','recipe'])v[key]=String(values[key]??'').trim();
 for(const key of ['dose','water','temperature'])v[key]=values[key]===''||values[key]==null?'':Number(values[key]);
 v.rating=Number(values.rating)||0;v.favorite=Boolean(values.favorite);v.flavors=[...(values.flavors||[])];return v;
}
function hasDraftChanges(session,values){
 const source=session.mode==='edit'?notes.find(n=>n.id===session.sourceId):null;
 const base=comparableValues(source||blankValues()),next=comparableValues(values);
 return Object.keys(base).some(key=>key==='flavors'?base.flavors.length!==next.flavors.length||base.flavors.some(value=>!next.flavors.includes(value)):base[key]!==next[key]);
}
function updateDraftButton(){const exists=drafts.last&&drafts.items[drafts.last];$('#newNote span').textContent=exists?'繼續記錄':'記一杯';}
function writeDrafts(){localStorage.setItem(DRAFT_KEY,JSON.stringify(drafts));}
function currentValues(){
 const fd=new FormData($('#noteForm')),v={};
 for(const key of ['bean','origin','roaster','roast','process','method','date','notes','duration','grind','recipe'])v[key]=['notes','recipe'].includes(key)?String(fd.get(key)||''):String(fd.get(key)||'').trim();
 for(const key of ['dose','water','temperature'])v[key]=fd.get(key)===''?'':Number(fd.get(key));
 v.rating=formRating;v.flavors=[...formFlavors];v.favorite=fd.get('favorite')==='on';return v;
}
function rememberDraft(){
 if(!formSession)return;
 const values=currentValues();
 if(!hasDraftChanges(formSession,values)){clearCurrentDraft();return true;}
 drafts.last=formSession.key;drafts.items[formSession.key]={...formSession,values};
 let stored=true;
 try{writeDrafts();}catch{stored=false;$('#formStatus').hidden=false;$('#formStatus').textContent='草稿尚未寫入此裝置。先保留這個視窗，再試一次儲存。';}
 updateDraftButton();return stored;
}
function openForm(mode='new',sourceId=null){
 closeMenu();opener=document.activeElement;
 let key=mode==='new'?'new':mode+':'+sourceId;
 if(mode==='new'&&drafts.last&&drafts.items[drafts.last]){const saved=drafts.items[drafts.last];key=drafts.last;mode=saved.mode;sourceId=saved.sourceId;}
 let values=blankValues(),source=notes.find(n=>n.id===sourceId);
 if(source&&mode==='edit')values={...source,flavors:[...(source.flavors||[])]};
 if(source&&mode==='repeat'){for(const f of ['bean','origin','roaster','roast','process','method','dose','water','temperature','duration','grind','recipe'])values[f]=source[f]??'';}
 if(drafts.items[key])values={...drafts.items[key].values};
 formSession={key,mode,sourceId};formFlavors=[...(values.flavors||[])];formRating=Number(values.rating)||0;
 $('#noteForm').reset();
 for(const [name,value]of Object.entries(values)){const el=$('#noteForm [name="'+name+'"]');if(el){if(el.type==='checkbox')el.checked=Boolean(value);else el.value=value??'';}}
 $('#formTitle').textContent=mode==='edit'?'編輯這杯':mode==='repeat'?'再沖一杯':'記一杯';
 $('#formKicker').textContent=mode==='edit'?'調整這杯的紀錄':mode==='repeat'?'沿用豆子與配方':'新的品飲記憶';
 $('#formStatus').hidden=true;$('#saveNote').innerHTML='儲存 '+icon('check');$('#saveNote').setAttribute('aria-label','儲存筆記');
 $('#recipeFields').open=false;
 renderRating();renderFlavors();updateLiquidLabel();
 $('#noteDialog').showModal();$('#noteForm [name="bean"]').focus({preventScroll:true});$('.form-body').scrollTop=0;
}
function renderRating(){
 $('#ratingStars').innerHTML=[1,2,3,4,5].map(i=>'<label class="rating-choice'+(i<=formRating?' selected':'')+'"><input type="radio" name="rating" value="'+i+'" aria-label="'+i+' 顆星，'+ratingWords[i]+'"'+(i===formRating?' checked':'')+'>'+icon('star')+'</label>').join('');
 $('#ratingCaption').textContent=ratingWords[formRating]||ratingWords[0];$('#clearRating').hidden=!formRating;
}
function renderFlavors(){
 const choices=[...new Set([...flavorChoices,...formFlavors])];
 $('#flavorOptions').innerHTML=choices.map(t=>'<button type="button" data-flavor="'+esc(t)+'" aria-pressed="'+formFlavors.includes(t)+'">'+esc(t)+'</button>').join('');
}
$('#ratingStars').addEventListener('change',e=>{
 if(e.target.matches('input')){formRating=Number(e.target.value);$$('.rating-choice').forEach((el,i)=>el.classList.toggle('selected',i<formRating));$('#ratingCaption').textContent=ratingWords[formRating];$('#clearRating').hidden=false;rememberDraft();}
});
$('#clearRating').addEventListener('click',()=>{formRating=0;renderRating();rememberDraft();$('#ratingStars input').focus();});
$('#flavorOptions').addEventListener('click',e=>{
 const b=e.target.closest('[data-flavor]');if(!b)return;
 const t=b.dataset.flavor;formFlavors=formFlavors.includes(t)?formFlavors.filter(v=>v!==t):[...formFlavors,t];b.setAttribute('aria-pressed',String(formFlavors.includes(t)));rememberDraft();
});
function addFlavor(){const value=$('#customFlavor').value.trim();if(!value)return;if(!formFlavors.includes(value))formFlavors.push(value);renderFlavors();$('#customFlavor').value='';rememberDraft();$('#customFlavor').focus();}
$('#addFlavor').addEventListener('click',addFlavor);
$('#customFlavor').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!e.isComposing&&!composing)addFlavor();}});
function updateLiquidLabel(){$('#liquidFieldLabel').textContent=$('#noteForm [name="method"]').value==='義式濃縮'?'出杯量':'注水量';}
$('#noteForm [name="method"]').addEventListener('change',updateLiquidLabel);
$('#noteForm').addEventListener('input',e=>{if(e.target.id!=='customFlavor')rememberDraft();});
$('#noteForm').addEventListener('change',()=>rememberDraft());
$('#noteForm').addEventListener('compositionstart',()=>{composing=true;});
$('#noteForm').addEventListener('compositionend',()=>{composing=false;});
$('#noteForm').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||composing))e.preventDefault();});
function clearCurrentDraft(){
 if(!formSession)return;
 delete drafts.items[formSession.key];
 drafts.last=Object.keys(drafts.items).at(-1)||null;
 try{writeDrafts();}catch{}
 updateDraftButton();
}
function closeForm(keep=true){
 if(keep&&formSession&&!rememberDraft())return;
 $('#noteDialog').close();
 if(keep&&drafts.items[formSession?.key])notify('草稿已保留，隨時繼續。');
}
$('#newNote').addEventListener('click',()=>openForm('new'));
$('#closeForm').addEventListener('click',()=>closeForm());
$('#discardDraft').addEventListener('click',()=>{clearCurrentDraft();closeForm(false);notify('已捨棄這份草稿。');});
$('#noteDialog').addEventListener('cancel',e=>{e.preventDefault();closeForm();});
$('#noteDialog').addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});else $('#newNote').focus({preventScroll:true});});
$('#noteForm').addEventListener('submit',e=>{
 e.preventDefault();if(composing)return;
 if(!$('#noteForm').reportValidity())return;
 if($('#customFlavor').value.trim())addFlavor();
 const values=currentValues();
 if(!values.bean){$('#noteForm [name="bean"]').focus();return;}
 const existing=formSession.mode==='edit'?notes.find(n=>n.id===formSession.sourceId):null;
 const record={...values,id:existing?.id||'cup-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),sample:false,archived:existing?.archived||false};
 const next=existing?notes.map(n=>n.id===existing.id?record:n):[record,...notes];
 try{
  persist(next);clearCurrentDraft();navigate({note:record.id},{push:true});
  opener=existing?$('[data-edit="'+CSS.escape(record.id)+'"]'):$('.detail-title');
  $('#noteDialog').close();notify('這杯已儲存在此裝置。');
  if(!existing)focusDetail();
 }catch{
  $('#formStatus').hidden=false;$('#formStatus').textContent='沒有儲存成功：此瀏覽器目前無法寫入筆記。內容已留在表單，請重試。';
  $('#saveNote').innerHTML='重試儲存 '+icon('check');$('#saveNote').setAttribute('aria-label','重試儲存');$('#saveNote').focus({preventScroll:true});
 }
});
function exportNotes(){
 const blob=new Blob([JSON.stringify({app:'Aftertaste',exportedAt:new Date().toISOString(),notes},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='aftertaste-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);closeMenu();acknowledgeExport();
}
$('#exportNotes').addEventListener('click',exportNotes);
$('#importNotes').addEventListener('click',()=>{closeMenu();$('#importFile').click();});
function untouchedSample(note){
 const example=samples.find(n=>n.id===note.id);
 return Boolean(note.sample&&example&&Object.entries(example).every(([key,value])=>Array.isArray(value)?Array.isArray(note[key])&&value.length===note[key].length&&value.every((item,index)=>item===note[key][index]):note[key]===value));
}
$('#importFile').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;
 closeMenu();
 try{
  const data=JSON.parse(await file.text());
  if(!Array.isArray(data.notes)||data.notes.some(n=>!n||typeof n.bean!=='string'||!n.bean.trim()||typeof n.date!=='string'))throw Error('format');
  const incoming=data.notes.map(n=>{
   const v=blankValues();for(const key of ['bean','origin','roaster','roast','process','method','date','notes','duration','grind','recipe'])v[key]=String(n[key]??v[key]);
   for(const key of ['dose','water','temperature'])v[key]=n[key]!==''&&n[key]!=null&&Number.isFinite(Number(n[key]))?Number(n[key]):'';
   v.rating=Math.min(5,Math.max(0,Math.round(Number(n.rating)||0)));v.favorite=Boolean(n.favorite);v.flavors=Array.isArray(n.flavors)?n.flavors.map(String):[];
   return{...v,id:String(n.id||'cup-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)),sample:Boolean(n.sample),archived:Boolean(n.archived)};
  });
  const retired=incoming.some(n=>!n.sample)?notes.filter(untouchedSample):[];
  const merged=new Map(notes.filter(n=>!retired.includes(n)).map(n=>[n.id,n]));for(const n of incoming)merged.set(n.id,n);
  persist([...merged.values()]);navigate({view:'all',note:null,q:'',method:''});
  notify('已匯入 '+incoming.length+' 杯筆記。',retired.length?{actionLabel:'保留示範',action:()=>{const restored=new Map(retired.map(n=>[n.id,n]));for(const n of notes)restored.set(n.id,n);try{persist([...restored.values()]);render();notify('已保留示範筆記。');}catch{notify('尚未儲存成功，請再試一次。',{error:true});}}}:{});

 }catch(err){notify(err.message==='format'||err instanceof SyntaxError?'無法讀取這個檔案。請選擇從回甘匯出的 JSON 筆記。':'匯入沒有儲存成功，請再試一次。',{error:true});}
 e.target.value='';
});
$('#removeExamples').addEventListener('click',()=>{
 closeMenu();const count=notes.filter(n=>n.sample).length;
 $('#confirmDialog p').textContent='移除 '+count+' 杯示範內容，保留你自己新增與編輯的筆記。';$('#confirmDialog').showModal();$('#cancelRemove').focus();
});
$('#cancelRemove').addEventListener('click',()=>$('#confirmDialog').close());
$('#confirmRemove').addEventListener('click',()=>{
 const removed=notes.filter(n=>n.sample);
 try{
  persist(notes.filter(n=>!n.sample));$('#confirmDialog').close();navigate({note:null});$('#newNote').focus();
  notify('已移除示範筆記。',{actionLabel:'復原',action:()=>{try{persist([...notes,...removed.filter(r=>!notes.some(n=>n.id===r.id))]);render();notify('示範筆記已復原。');$('#newNote').focus();}catch{notify('復原沒有儲存成功，請再試一次。',{error:true});}}});
 }catch{$('#confirmDialog').close();notify('示範筆記尚未移除，請再試一次。',{error:true});}
});
// Retire unchanged drafts retained by earlier versions; keep every authored change.
for(const [key,saved] of Object.entries(drafts.items))if(!hasDraftChanges(saved,saved.values))delete drafts.items[key];
if(!drafts.items[drafts.last])drafts.last=Object.keys(drafts.items).at(-1)||null;
try{writeDrafts();}catch{}
readLocation();render();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});

// Keep keyboard focus in the active dialog at either end of its native tab order.
$('#noteDialog').addEventListener('keydown',e=>{
 if(e.key!=='Tab')return;
 if(!e.shiftKey&&document.activeElement===$('#saveNote')){e.preventDefault();$('#closeForm').focus();}
 if(e.shiftKey&&document.activeElement===$('#closeForm')){e.preventDefault();$('#saveNote').focus();}
});
$('#confirmDialog').addEventListener('keydown',e=>{
 if(e.key!=='Tab')return;
 if(!e.shiftKey&&document.activeElement===$('#confirmRemove')){e.preventDefault();$('#cancelRemove').focus();}
 if(e.shiftKey&&document.activeElement===$('#cancelRemove')){e.preventDefault();$('#confirmRemove').focus();}
});

function acknowledgeExport(){
 clearTimeout(exportFeedbackTimer);
 const menu=$('#dataMenu'),feedback=$('#exportFeedback');
 menu.classList.add('exported');feedback.hidden=false;feedback.textContent='已匯出';
 if(!statusAction&&!$('#appStatus').classList.contains('error'))$('#appStatus').hidden=true;
 exportFeedbackTimer=setTimeout(()=>{menu.classList.remove('exported');feedback.hidden=true;feedback.textContent='';},4000);
}
matchMedia('(max-width:920px)').addEventListener('change',render);

document.addEventListener('keydown',e=>{
 if(e.isComposing||$('#noteDialog')?.open||$('#confirmDialog')?.open)return;
 const editing=e.target.matches('input,select,textarea,[contenteditable="true"]');
 if(e.key==='/'&&!editing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  e.preventDefault();$('#searchNotes')?.focus();
 }else if(e.key==='Escape'&&$('#dataMenu')?.open){
  $('#dataMenu').open=false;
 }
});
