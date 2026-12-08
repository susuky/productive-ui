(async () => {
"use strict";
const KEY = "yebian-bookshop.v1";
const $ = (s,root=document) => root.querySelector(s);
// HTML consumes the first LF after a textarea start tag; the explicit separator preserves authored leading line breaks.
const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone = value => JSON.parse(JSON.stringify(value));
const blankDraft = () => ({items:[],name:"",contact:"",pickupDate:"",notes:""});
const freshData = () => ({version:1,shop:shopSnapshot(window.YEBIAN_SHOP),books:clone(window.YEBIAN_BOOKS),reservations:[],draft:blankDraft(),recordDrafts:{},bookDraft:null,bookDrafts:{},nextReservation:1,nextBook:1});
const weekdays = ["日","一","二","三","四","五","六"];
const pickupSchedule = shop => shop.pickupSchedule || window.YEBIAN_SHOP.pickupSchedule;
function validPickupSchedule(s){
 if(!s||!Array.isArray(s.days)||!s.days.length||!s.days.every(d=>Number.isInteger(d)&&d>=0&&d<=6)||typeof s.timeZone!=="string")return false;
 const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
 if(!time.test(s.opensAt)||!time.test(s.closesAt)||s.opensAt>=s.closesAt)return false;
 try{new Intl.DateTimeFormat("en",{timeZone:s.timeZone}).format();return true;}catch(_){return false;}
}
function pickupDayLabel(days){
 const open=[1,2,3,4,5,6,0].filter(d=>days.includes(d));
 if(open.length===7)return "每日";
 if(open.length===6){const closed=weekdays.findIndex((_,d)=>!days.includes(d));return "週"+weekdays[(closed+1)%7]+"至週"+weekdays[(closed+6)%7];}
 return open.map(d=>"週"+weekdays[d]).join("、");
}
function shopHours(shop){
 const s=pickupSchedule(shop),closed=[1,2,3,4,5,6,0].filter(d=>!s.days.includes(d));
 return pickupDayLabel(s.days)+" "+s.opensAt+"–"+s.closesAt+(closed.length?"；"+pickupDayLabel(closed)+"休息":"");
}
const shopSnapshot = shop => ({...clone(shop),pickupSchedule:clone(pickupSchedule(shop)),hours:shopHours(shop)});
const shopTime = () => {
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:pickupSchedule(db.shop).timeZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).map(p=>[p.type,p.value]));
 return {date:parts.year+"-"+parts.month+"-"+parts.day,time:parts.hour+":"+parts.minute};
};
const localDay = () => shopTime().date;
function pickupDateError(date,originalDate=""){
 if(!date||date===originalDate)return "";
 const s=pickupSchedule(db.shop),now=shopTime(),day=new Date(date+"T12:00:00Z").getUTCDay();
 if(date<now.date)return "請選今天或之後的取書日期。";
 if(!s.days.includes(day))return "週"+weekdays[day]+"休息，請改選"+pickupDayLabel(s.days)+"取書。";
 if(date===now.date&&now.time>=s.closesAt)return "今天的取書時段已結束，請選下一個營業日。";
 return "";
}
function refreshPickupDate(input){
 const record=input.form.id==="recordEditForm"?db.reservations.find(r=>r.id===input.form.dataset.id):null;
 const originalDate=record?.pickupDate||"",message=pickupDateError(input.value,originalDate);
 input.min=input.value===originalDate&&originalDate?"":localDay();
 input.setCustomValidity(message);
 if(message){input.setAttribute("aria-invalid","true");input.setAttribute("aria-describedby","dialogFeedback");}
 else{input.removeAttribute("aria-invalid");input.removeAttribute("aria-describedby");}
 $("button[type=submit]",input.form).disabled=!!message;
 feedback(message,!!message);
 return !message;
}
const dateLabel = (date,year=false) => new Intl.DateTimeFormat("zh-TW",{...(year?{year:"numeric"}:{}),month:"long",day:"numeric",weekday:"short"}).format(new Date(date+"T12:00:00"));
const money = n => "NT$ "+Number(n).toLocaleString("zh-TW");
const shortDate = date => {const p=date.split("-");return Number(p[1])+" / "+Number(p[2]);};
const statusText = {pending:"待取",collected:"已取",cancelled:"已取消"};
// A completed transaction is the durable boundary for saved and pending work.
let database;
const openDatabase=()=>new Promise((resolve,reject)=>{
 const request=indexedDB.open(KEY,1);
 request.onupgradeneeded=()=>request.result.createObjectStore("workspace");
 request.onsuccess=()=>resolve(request.result);
 request.onerror=()=>reject(request.error);
});
function readWorkspace(){
 return new Promise((resolve,reject)=>{const request=database.transaction("workspace").objectStore("workspace").get("current");request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
}
function writeWorkspace(snapshot){
 return new Promise((resolve,reject)=>{const transaction=database.transaction("workspace","readwrite",{durability:"strict"});transaction.objectStore("workspace").put(snapshot,"current");transaction.oncomplete=()=>resolve();transaction.onabort=()=>reject(transaction.error);transaction.onerror=()=>{};});
}
let loadError="",db;
try {
 database=await openDatabase();db=await readWorkspace();
 if(db===undefined){const legacy=localStorage.getItem(KEY);db=legacy?JSON.parse(legacy):freshData();await writeWorkspace(db);}
 if(!db||db.version!==1||!Array.isArray(db.books)||!Array.isArray(db.reservations))throw new Error("格式");
}catch(e){db=freshData();loadError="資料未能讀取。可從「書目與資料」匯入備份。";}
let writes=Promise.resolve();
const changes=new BroadcastChannel(KEY);
db.shop=db.shop||clone(window.YEBIAN_SHOP);
// Each book owns its pending edit; the empty key is the unfinished new book.
function readBookDrafts(data){
 const pending=clone(data.bookDrafts||{});
 const legacy=data.bookDraft;
 if(legacy&&!Object.hasOwn(pending,legacy.editingId||""))pending[legacy.editingId||""]=clone(legacy);
 return pending;
}
const legacyBookDraft=pending=>pending[""]||Object.values(pending)[0]||null;
let draft=clone(db.draft||blankDraft()),recordDrafts=clone(db.recordDrafts||{}),bookDrafts=readBookDrafts(db);
let view=location.hash==="#desk"?"desk":location.hash==="#books"?"books":"shelf",category="全部",query="",deskStatus="pending",deskQuery="";
let modalType="",returnFocus=null,activeRecord=null,bookEditingId=null,editingCoverMedia,pendingImport=null,composing=false,lastTransition=null,deskFeedback=null,deskSearchOpen=false;
const modal=$("#modal");
const closeIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
const searchIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';
function announce(text){$("#announcer").textContent="";requestAnimationFrame(()=>{$("#announcer").textContent=text;});}
function storageError(text){const el=$("#storageNotice");if(el.textContent!==text)el.textContent=text;if(el.hidden!==!text)el.hidden=!text;}
function commit(next,{quiet=false}={}){
 const snapshot=clone(next);
 const result=writes.then(async()=>{
  try{await writeWorkspace(snapshot);db=snapshot;storageError("");if(!quiet)updateHeader();changes.postMessage("saved");return true;}
  catch(e){storageError("尚未存入這台電腦。請保留畫面，釋出瀏覽器儲存空間後再試，或先匯出資料。");return false;}
 });
 writes=result.then(()=>{});return result;
}
function workspace(){return {...clone(db),draft:clone(draft),recordDrafts:clone(recordDrafts),bookDraft:clone(legacyBookDraft(bookDrafts)),bookDrafts:clone(bookDrafts)};}
let draftWrite=0;
async function saveDrafts({feedback=false}={}){
 const serial=++draftWrite,el=$("#draftState");
 const show=text=>{if(el){el.dataset.label=text;el.setAttribute("aria-label",text);if(feedback)el.hidden=false;}};
 show("儲存中…");
 const ok=await commit(workspace(),{quiet:true});
 if(serial===draftWrite)show(ok?"草稿已留在這台電腦":"草稿尚未存入這台電腦；輸入仍保留在畫面中。");
 return ok;
}
function updateHeader(){
 const shop=db.shop;$("#shop-location").textContent=shop.name+" · "+(shop.demo?"示範取書點 · ":"")+shop.address+" · "+shopHours(shop);
 const count=draft.items.reduce((n,item)=>n+item.qty,0);
 $("#cartCount").textContent=count;$("#cartButton").classList.toggle("has-items",count>0);
 $("#cartButton").setAttribute("aria-label","待預留，"+count+" 本");
 $("#navShelf").setAttribute("aria-current",view==="shelf"?"page":"false");
 $("#navDesk").setAttribute("aria-current",view==="desk"?"page":"false");
 $("#navBooks").setAttribute("aria-current",view==="books"?"page":"false");
}
function cover(book,{mini=false,interactive=false}={}){
 if(book.cover==="uploaded"&&book.coverMedia)return '<div class="'+(mini?'mini-cover':'cover')+' uploaded-cover"'+(interactive?'':' aria-hidden="true"')+'><img src="'+esc(book.coverMedia.dataURL)+'" alt="" width="'+book.coverMedia.width+'" height="'+book.coverMedia.height+'"></div>';
 const kind=window.YEBIAN_ART[book.cover]?book.cover:"pages";
 const art='<svg viewBox="0 0 240 320" aria-hidden="true">'+window.YEBIAN_ART[kind]+'</svg>';
 if(mini)return '<div class="mini-cover '+kind+'" aria-hidden="true">'+art+'</div>';
 return '<div class="cover '+kind+'"'+(interactive?'':' aria-hidden="true"')+'><div class="cover-identity"><span class="cover-series" aria-hidden="true">頁邊</span><span class="cover-title">'+esc(book.title)+'</span><span class="cover-meta">'+esc(book.author)+' 著</span></div><div class="cover-art">'+art.replace('viewBox="0 0 240 320"','viewBox="0 70 240 250" preserveAspectRatio="xMidYMid slice"')+'</div></div>';
}
function addBook(id){
 const book=db.books.find(b=>b.id===id);if(!book||!book.visible||!book.available)return;
 const item=draft.items.find(i=>i.bookId===id);
 if(item)item.qty++;else draft.items.push({bookId:id,qty:1});
 saveDrafts();updateHeader();renderResults();
 if(modalType==="book"){openBook(id,false);requestAnimationFrame(()=>$(".dialog-footer .primary",modal)?.focus());}
 announce("已加入《"+book.title+"》，待預留共有 "+draft.items.reduce((n,x)=>n+x.qty,0)+" 本。");
}
function card(book,featured=false){
 const count=draft.items.find(i=>i.bookId===book.id)?.qty||0;
 return '<article class="book '+(featured?"featured":"")+'" data-book="'+esc(book.id)+'"><button class="cover-button" data-action="book" data-id="'+esc(book.id)+'" aria-label="查看《'+esc(book.title)+'》">'+cover(book,{interactive:true})+'</button><div class="book-details"><p class="book-category">'+esc(book.category)+(featured?' · 頁邊推薦':"")+'</p><button class="book-title-button" data-action="book" data-id="'+esc(book.id)+'">'+esc(book.title)+'</button><p class="book-author">'+esc(book.author)+'</p><p class="book-note">'+esc(book.note||book.description.split("\n")[0])+'</p><div class="book-footer"><span class="book-price">'+money(book.price)+'</span>'+(book.available?'<button class="reserve-button '+(count?"added":"")+'" data-action="add" data-id="'+esc(book.id)+'" aria-label="'+(count?'已加入 · '+count+' 本，再預留《':'預留《')+esc(book.title)+'》">'+(count?"已加入 · "+count+" 本":"＋ 預留")+'</button>':'<span class="unavailable">暫停預留</span>')+'</div></div></article>';
}
function categories(){return ["全部",...new Set(db.books.filter(b=>b.visible).map(b=>b.category))];}
function renderShelf(){
 const month=new Intl.DateTimeFormat("en",{month:"long"}).format(new Date()).toUpperCase();
 $("#main").innerHTML='<section class="masthead"><div><p class="eyebrow">頁邊選書 / '+month+'</p><h1>今天，想讀哪一頁？</h1></div></section><div class="catalog-toolbar"><div class="category-tabs" aria-label="書籍分類">'+categories().map(c=>'<button data-action="category" data-category="'+esc(c)+'" aria-pressed="'+(category===c)+'">'+(c==="全部"?"全部選書":esc(c))+'</button>').join("")+'</div><select id="bookCategory" class="category-select" aria-label="書籍分類">'+categories().map(c=>'<option value="'+esc(c)+'"'+(category===c?' selected':'')+'>'+(c==="全部"?"全部選書":esc(c))+'</option>').join("")+'</select><label class="search-field">'+searchIcon+'<span class="sr-only">搜尋書籍</span><input id="bookSearch" type="search" value="'+esc(query)+'" placeholder="搜尋" autocomplete="off"></label></div><p id="resultCount" class="result-count" hidden></p><section id="bookGrid" class="book-grid" aria-label="書架"></section>';
 renderResults();
}
function renderResults(){
 if(view!=="shelf"||!$("#bookGrid"))return;
 const q=query.trim().toLocaleLowerCase();
 const books=db.books.filter(b=>b.visible&&(category==="全部"||b.category===category)&&(!q||(b.title+" "+b.author+" "+b.description).toLocaleLowerCase().includes(q)));
 const filtered=!!q||category!=="全部";
 $("#resultCount").hidden=!filtered;
 $("#resultCount").textContent=(query?"「"+query+"」 · ":"")+(category==="全部"?"":category+" · ")+books.length+" 本";
 $("#bookGrid").classList.toggle("empty-grid",!books.length);
 $("#bookGrid").innerHTML=books.length?books.map((b,i)=>card(b,!filtered&&i===0)).join(""):'<div class="empty" style="grid-column:1/-1"><span class="empty-mark" aria-hidden="true">頁</span><h2>這一頁，還沒有找到書。</h2><p>換個書名、作者，或看看全部選書。</p><button class="button secondary" data-action="clear-search">看全部選書</button></div>';
}
function setRoute(next){
 view=next;location.hash=next;render();window.scrollTo(0,0);
}
function render(){updateHeader();view==="desk"?renderDesk():view==="books"?renderBookManager():renderShelf();}
function dialogHeader(title){return '<div class="dialog-heading"><h2 id="dialogTitle" tabindex="-1">'+title+'</h2><button class="icon-button" data-action="close" aria-label="關閉">'+closeIcon+'</button></div>';}
function showDialog(type,title,body,footer="",opts={}){
 const wasOpen=modal.open;if(!wasOpen)returnFocus=document.activeElement;
 modal.className=[opts.sheet?"sheet":"",opts.wide?"wide":"",type==="book"?"book-dialog":type==="data"?"data-dialog":""].join(" ");modalType=type;
 modal.innerHTML=(type==="book"?"":dialogHeader(title))+body+footer;
 modal.setAttribute("aria-labelledby",type==="book"?"book-detail-title":"dialogTitle");
 if(!wasOpen)modal.showModal();
 if(opts.focus){requestAnimationFrame(()=>$(opts.focus,modal)?.focus());}
 else if(!opts.keepScroll){requestAnimationFrame(()=>$(type==="book"?"#book-detail-title":"#dialogTitle",modal)?.focus());}
 if(!opts.keepScroll)modal.scrollTop=0;
}
function footer(html){return '<div class="dialog-footer"><p id="dialogFeedback" class="feedback" role="status"></p>'+html+'</div>';}
function feedback(text,error=false){const el=modal.open?$("#dialogFeedback",modal):$("#management-feedback");if(el){el.textContent=text;el.className="feedback"+(error?" error":"");el.setAttribute("role",error?"alert":"status");}}
function openBook(id,reset=true){
 const b=db.books.find(b=>b.id===id);if(!b)return;
 const count=draft.items.find(i=>i.bookId===id)?.qty||0;
 showDialog("book","頁邊選書",'<div class="dialog-body" role="region" aria-label="書籍介紹" tabindex="0"><h2 class="book-detail-title" id="book-detail-title" tabindex="-1">'+esc(b.title)+'</h2><div class="detail-layout"><div class="detail-cover">'+cover(b)+(b.coverMedia?'<a class="cover-original" href="'+esc(b.coverMedia.dataURL)+'" download="'+esc(b.coverMedia.name)+'" aria-label="下載完整書封：'+esc(b.coverMedia.name)+'">原始書封 ↓</a>':"")+'</div><div class="detail-copy"><p class="book-category">'+esc(b.category)+'</p><p class="book-author">'+esc(b.author)+'</p><span class="detail-price">'+money(b.price)+'</span></div></div><div class="detail-description">'+esc(b.description)+'</div></div>',footer((b.available?'<button class="button secondary" data-action="cart" aria-label="查看待預留">清單</button><button class="button primary" data-action="add" data-id="'+esc(id)+'">'+(count?"再加一本":"＋ 預留")+'</button>':'<span class="muted">這本書暫停預留</span><button class="button secondary" data-action="close">繼續逛書</button>')+'<button class="text-button detail-edit" data-action="edit-book" data-id="'+esc(id)+'">編輯</button><button class="icon-button book-close" data-action="close" aria-label="關閉">'+closeIcon+'</button>'),{keepScroll:!reset});
 if(count)feedback("已加入待預留 · "+count+" 本");
}
function pickupInfo(record){return record?.pickup||shopSnapshot(db.shop);}
function pickupBlock(record){
 const p=pickupInfo(record);
 return '<div class="pickup-info"><p><strong>'+esc(p.name)+(p.demo?' · 示範取書點':' · 取書地點')+'</strong><span>'+esc(p.address)+'</span></p><p>'+esc(p.hours)+'</p></div>';
}
function openShopSettings(){
 const p=db.shop,s=pickupSchedule(p);
 showDialog("shop-settings","店家設定",'<form id="shopSettingsForm"><div class="dialog-body"><div class="field"><label for="shopName">店名</label><input id="shopName" name="name" required value="'+esc(p.name)+'"></div><div class="field"><label for="shopAddress">取書地址</label><input id="shopAddress" name="address" required value="'+esc(p.address)+'"></div><div class="field pickup-schedule"><span id="shopScheduleLabel" class="field-label">取書時段</span><div class="pickup-weekdays" role="group" aria-label="營業星期">'+[1,2,3,4,5,6,0].map(day=>'<label><input type="checkbox" name="pickupDays" value="'+day+'" aria-label="週'+weekdays[day]+'" '+(s.days.includes(day)?'checked':'')+'>'+weekdays[day]+'</label>').join("")+'</div><div class="pickup-times"><label for="shopOpensAt">開始<input id="shopOpensAt" name="opensAt" type="time" required value="'+esc(s.opensAt)+'"></label><label for="shopClosesAt">結束<input id="shopClosesAt" name="closesAt" type="time" required value="'+esc(s.closesAt)+'"></label></div></div><label class="owner-demo"><input type="checkbox" name="demo" '+(p.demo?'checked':'')+'>示範店家設定</label></div>'+footer('<button type="button" class="text-button" data-action="data">返回</button><button type="submit" class="button primary">儲存設定</button>')+'</form>');
}
async function saveShopSettings(form){
 const values=new FormData(form),next=workspace();
 const schedule={...pickupSchedule(db.shop),days:values.getAll("pickupDays").map(Number),opensAt:String(values.get("opensAt")),closesAt:String(values.get("closesAt"))};
 if(!schedule.days.length){feedback("請至少選一個營業日。",true);return;}
 if(!validPickupSchedule(schedule)){feedback("結束時間需晚於開始時間。",true);return;}
 next.shop=shopSnapshot({...db.shop,name:String(values.get("name")).trim(),address:String(values.get("address")).trim(),pickupSchedule:schedule,demo:values.has("demo")});
 if(!next.shop.name||!next.shop.address){feedback("請填妥店名與地址。",true);return;}
 if(!await commit(next)){feedback("設定尚未儲存，請再試一次。",true);return;}
 render();openData();feedback("店家設定已儲存");announce("店家設定已儲存");
}

function cartTotal(){return draft.items.reduce((n,item)=>n+(db.books.find(b=>b.id===item.bookId)?.price||0)*item.qty,0);}
function renderCart(){
 if(!draft.items.length){showDialog("cart","待預留",'<div class="dialog-body"><div class="empty"><span class="empty-mark" aria-hidden="true">書</span><h3>留一個位置，給喜歡的書。</h3><p>在書架按「＋ 預留」，就會放進這裡。</p><button class="button primary" data-action="close">繼續逛書</button></div></div>',"",{sheet:true});return;}
 const rows=draft.items.map(item=>{
  const b=db.books.find(x=>x.id===item.bookId);if(!b)return "";
  return '<div class="cart-row">'+cover(b,{mini:true})+'<div><h3><button type="button" class="cart-title" data-action="book" data-id="'+esc(b.id)+'">'+esc(b.title)+'</button></h3><span class="numeric">'+money(b.price)+'</span><div class="quantity"><button type="button" data-action="quantity" data-id="'+esc(b.id)+'" data-delta="-1" aria-label="減少《'+esc(b.title)+'》數量">−</button><output aria-label="《'+esc(b.title)+'》數量">'+item.qty+'</output><button type="button" data-action="quantity" data-id="'+esc(b.id)+'" data-delta="1" aria-label="增加《'+esc(b.title)+'》數量">＋</button></div></div><button type="button" class="icon-button remove-button" data-action="remove" data-id="'+esc(b.id)+'" aria-label="移除《'+esc(b.title)+'》">'+closeIcon+'</button></div>';
 }).join("");
 const body='<form id="reservationForm"><div class="dialog-body"><div class="cart-items">'+rows+'</div><div class="field-row"><div class="field"><label for="customerName">怎麼稱呼你</label><input id="customerName" name="name" data-draft="name" autocomplete="name" required value="'+esc(draft.name)+'"></div><div class="field"><label for="customerContact">電話或 Email</label><input id="customerContact" name="contact" data-draft="contact" autocomplete="email" required value="'+esc(draft.contact)+'"></div></div><div class="field"><label for="pickupDate">哪天來取書</label><input id="pickupDate" name="pickupDate" data-draft="pickupDate" type="date" min="'+localDay()+'" required value="'+esc(draft.pickupDate)+'">'+pickupBlock()+'</div><div class="field"><label for="reservationNotes">給書店的備註 <span>選填</span></label><textarea id="reservationNotes" name="notes" data-draft="notes" rows="5" placeholder="取書時間、包裝，或想交代的事，都可以寫在這裡。">\n'+esc(draft.notes)+'</textarea><span id="draftState" class="draft-state" role="status" data-label="草稿會留在這台電腦" aria-label="草稿會留在這台電腦"></span></div><div class="form-total"><span>'+draft.items.reduce((n,i)=>n+i.qty,0)+' 本書 · 到店取書</span><b>'+money(cartTotal())+'</b></div></div>'+footer('<button type="button" class="text-button" data-action="close">繼續逛書</button><button id="reserveSubmit" class="button primary" type="submit">確認預留</button>')+'</form>';
 showDialog("cart","替你留一本好書",body,"",{sheet:true});
 refreshPickupDate($("#pickupDate"));
}
function quantity(id,delta){
 const active=document.activeElement?.getAttribute("aria-label");const item=draft.items.find(i=>i.bookId===id);if(!item)return;
 item.qty+=delta;if(item.qty<=0)draft.items=draft.items.filter(i=>i.bookId!==id);
 saveDrafts();updateHeader();renderResults();renderCart();
 requestAnimationFrame(()=>{const btn=[...modal.querySelectorAll("button")].find(b=>b.getAttribute("aria-label")===active);(btn||$("#customerName")||$(".dialog-heading button",modal))?.focus();});
}
async function submitReservation(form){
 if(composing)return;
 const values=new FormData(form);
 const data={name:String(values.get("name")||""),contact:String(values.get("contact")||""),pickupDate:String(values.get("pickupDate")||""),notes:String(values.get("notes")||"")};
 Object.assign(draft,data);
 if(!data.name.trim()||!data.contact.trim()){feedback("請填寫姓名與聯絡方式。",true);$("#customerName").focus();return;}
 if(!refreshPickupDate($("#pickupDate"))){$("#pickupDate").focus();return;}
 const missing=draft.items.find(i=>{const b=db.books.find(b=>b.id===i.bookId);return !b||!b.available||!b.visible;});
 if(missing){feedback("清單裡有暫停預留的書，請先移除後再送出。",true);return;}
 if(!draft.items.length)return;
 const now=new Date().toISOString(),seq=db.nextReservation;
 const record={id:"r-"+seq,code:"YB-"+String(seq).padStart(4,"0"),name:data.name,contact:data.contact,pickupDate:data.pickupDate,notes:data.notes,status:"pending",pickup:shopSnapshot(db.shop),createdAt:now,updatedAt:now,items:draft.items.map(i=>{const b=db.books.find(x=>x.id===i.bookId);return {bookId:b.id,title:b.title,author:b.author,price:b.price,qty:i.qty,cover:b.cover,...(b.coverMedia?{coverMedia:clone(b.coverMedia)}:{})};})};
 const next=workspace();next.reservations.push(record);next.nextReservation=seq+1;next.draft=blankDraft();
 if(!await commit(next)){feedback("預留尚未送出。資料仍在這裡，釋出瀏覽器儲存空間後可再按「確認預留」。",true);return;}
 draft=blankDraft();updateHeader();render();showReceipt(record);announce("預留成功，編號 "+record.code+"。");
}
function recordTotal(r){return r.items.reduce((n,i)=>n+i.price*i.qty,0);}
function originalCoverLink(item){const media=item.coverMedia||db.books.find(book=>book.id===item.bookId)?.coverMedia;return media?'<a class="record-original" href="'+esc(media.dataURL)+'" download="'+esc(media.name)+'" aria-label="下載《'+esc(item.title)+'》完整書封">原始書封 ↓</a>':'';}
function recordItems(r){return '<ul class="summary-list">'+r.items.map(i=>'<li><span>'+esc(i.title)+'<br><small class="muted">'+esc(i.author)+'</small>'+originalCoverLink(i)+'</span><span>'+i.qty+' 本 · '+money(i.price*i.qty)+'</span></li>').join("")+'</ul>';}
function recordNotes(r){return '<section class="note-section"><h3>給書店的備註</h3><p class="full-notes">'+(r.notes?esc(r.notes):'未填寫備註')+'</p></section>';}
function showReceipt(r){
 activeRecord=r.id;
 showDialog("receipt","預留成功",'<div class="dialog-body"><div class="receipt-header"><div class="receipt-code">'+esc(r.code)+'</div><p>'+esc(r.name)+'</p></div><div class="receipt-date"><span>取書日期</span><b>'+dateLabel(r.pickupDate,true)+'</b></div>'+pickupBlock(r)+recordItems(r)+'<div class="form-total"><span>'+r.items.reduce((n,i)=>n+i.qty,0)+' 本書</span><b>'+money(recordTotal(r))+'</b></div><section class="note-section"><h3>聯絡方式</h3><p class="contact-line">'+esc(r.contact)+'</p></section>'+recordNotes(r)+'</div>',footer(receiptDownloadMenu(r.id)+'<button class="button primary" data-action="route" data-view="shelf">繼續逛書</button>'),{sheet:true});
}
function renderDesk(){
 const counts=Object.fromEntries(Object.keys(statusText).map(s=>[s,db.reservations.filter(r=>r.status===s).length]));
 $("#main").innerHTML='<h1 class="sr-only">取書台</h1><div class="desk-toolbar"><div id="desk-context" class="desk-context"></div><div class="status-tabs" aria-label="預留狀態">'+Object.keys(statusText).map(s=>'<button data-action="status-filter" data-status="'+s+'" aria-pressed="'+(deskStatus===s)+'">'+statusText[s]+'<span>'+counts[s]+'</span></button>').join("")+'</div><select class="status-select" aria-label="預留狀態">'+Object.keys(statusText).map(s=>'<option value="'+s+'" '+(deskStatus===s?'selected':'')+'>'+statusText[s]+' '+counts[s]+'</option>').join("")+'</select><button class="icon-button desk-search-toggle" data-action="toggle-desk-search" aria-label="搜尋預留" aria-expanded="'+deskSearchOpen+'">'+searchIcon+'</button><label class="search-field desk-search '+(deskSearchOpen?"is-open":"")+'">'+searchIcon+'<span class="sr-only">搜尋預留姓名、編號、書名</span><input id="deskSearch" type="search" value="'+esc(deskQuery)+'" placeholder="姓名、編號、書名" autocomplete="off"></label></div><section id="reservationList" aria-label="預留記錄"></section>';
 renderReservations();
}
function filteredReservations(){
 const q=deskQuery.trim().toLocaleLowerCase();
 return db.reservations.filter(r=>r.status===deskStatus&&(!q||(r.name+" "+r.code+" "+r.contact+" "+r.items.map(i=>i.title).join(" ")).toLocaleLowerCase().includes(q))).sort((a,b)=>a.pickupDate.localeCompare(b.pickupDate)||a.createdAt.localeCompare(b.createdAt));
}
function reservationRow(r){
 const note=r.notes?'<p class="note-preview">'+esc(r.notes)+'</p>':"";
 const action=r.status==="pending"?'<button class="row-collect" data-action="quick-collect" data-id="'+esc(r.id)+'" aria-label="將 '+esc(r.name)+' 的 '+esc(r.code)+' 記為已取書">已取書</button>':"";
 return '<tr data-reservation="'+esc(r.id)+'"><td><div class="pickup-day">'+shortDate(r.pickupDate)+'</div><div class="pickup-week">週'+weekdays[new Date(r.pickupDate+"T12:00:00").getDay()]+'</div></td><td><button class="customer-button" data-action="record" data-id="'+esc(r.id)+'">'+esc(r.name)+'</button><div class="record-code">'+esc(r.code)+'</div></td><td><div class="reservation-books">'+r.items.map(i=>'<span>'+esc(i.title)+(i.qty>1?' × '+i.qty:"")+'</span>').join("")+'</div><p class="record-meta">'+r.items.reduce((n,i)=>n+i.qty,0)+' 本 · '+money(recordTotal(r))+(recordDrafts[r.id]?' · 有未儲存修改':"")+'</p>'+note+'</td><td><div class="row-actions"><button class="text-button" data-action="edit-record" data-id="'+esc(r.id)+'" aria-label="修改 '+esc(r.code)+' '+esc(r.name)+' 的預留">修改</button>'+action+'</div></td></tr>';
}
function renderReservations(){
 const el=$("#reservationList");if(!el)return;
 const records=filteredReservations();
 const context=$("#desk-context");
 if(context){context.innerHTML=deskFeedback?'<div class="queue-feedback '+(deskFeedback.error?"error":"")+'" role="status"><span>'+esc(deskFeedback.short||deskFeedback.text)+'</span>'+(deskFeedback.undo?'<button id="quickUndo" class="text-button" data-action="quick-undo">復原</button>':"")+'</div>':'<p class="desk-date">'+dateLabel(localDay())+'</p>';}
 let html="";
 if(!records.length){el.innerHTML=html+'<div class="empty"><span class="empty-mark" aria-hidden="true">頁</span><h2>'+(deskQuery?'沒有符合的預留':deskStatus==="pending"?"還沒有待取的書":deskStatus==="collected"?"取書的故事，會留在這裡。":"目前沒有取消的預留")+'</h2><p>'+(deskQuery?"換個姓名、編號或書名再試一次。":deskStatus==="pending"?"從書架選書、填好取書日期，預留就會出現在這裡。":"每一筆預留的書籍與備註，都會完整保留。")+'</p>'+(deskQuery?'<button class="button secondary" data-action="clear-desk">清除搜尋</button>':'<button class="button secondary" data-action="route" data-view="shelf">去逛書</button>')+'</div>';return;}
 let groups;
 if(deskStatus==="pending"){
  const today=localDay();
  groups=[{name:"今天取書",kind:"today",records:records.filter(r=>r.pickupDate===today)},{name:"已過取書日",kind:"overdue",records:records.filter(r=>r.pickupDate<today)},{name:"接下來",kind:"future",records:records.filter(r=>r.pickupDate>today)}].filter(g=>g.records.length);
 }else groups=[{name:"",kind:"history",records:records.slice().sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))}];
 html+='<table class="reservation-table"><thead><tr><th scope="col">取書日期</th><th scope="col">讀者</th><th scope="col">預留書籍</th><th scope="col"><span class="sr-only">操作</span></th></tr></thead>'+groups.map(g=>'<tbody class="queue-group '+g.kind+'">'+(g.name?'<tr class="group-header"><th scope="rowgroup" colspan="4"><span>'+g.name+'</span><small>'+g.records.length+' 筆</small></th></tr>':"")+g.records.map(reservationRow).join("")+'</tbody>').join("")+'</table>';
 el.innerHTML=html;
}
async function quickCollect(id){
 const r=db.reservations.find(r=>r.id===id);if(!r||r.status!=="pending")return;
 const next=workspace();const target=next.reservations.find(r=>r.id===id);target.status="collected";target.updatedAt=new Date().toISOString();
 if(!await commit(next)){deskFeedback={error:true,text:"狀態尚未儲存，這筆預留仍為待取。請釋出儲存空間後再試。"};renderReservations();return;}
 deskFeedback={text:r.name+" · "+r.code+" 已記為已取書",short:r.code+" 已取",undo:{id,previous:"pending"}};
 renderDesk();requestAnimationFrame(()=>$("#quickUndo")?.focus());announce(deskFeedback.text);
}
async function quickUndo(){
 const undo=deskFeedback?.undo;if(!undo)return;
 const next=workspace();const r=next.reservations.find(r=>r.id===undo.id);if(!r)return;r.status=undo.previous;r.updatedAt=new Date().toISOString();
 if(!await commit(next)){deskFeedback.text="復原尚未儲存，請再試一次。";deskFeedback.short="";deskFeedback.error=true;renderReservations();return;}
 const id=undo.id;deskFeedback={text:r.name+" · "+r.code+" 已恢復待取",short:r.code+" 待取"};renderDesk();requestAnimationFrame(()=>[...document.querySelectorAll('[data-action="quick-collect"]')].find(b=>b.dataset.id===id)?.focus());announce(deskFeedback.text);
}
function openRecord(id,message=""){
 const r=db.reservations.find(r=>r.id===id);if(!r)return;activeRecord=id;
 const actions=r.status==="pending"?'<button class="button secondary danger" data-action="transition" data-status="cancelled" data-id="'+esc(id)+'">取消預留</button><button class="button primary" data-action="transition" data-status="collected" data-id="'+esc(id)+'">已取書</button>':'<button class="button secondary" data-action="close">回到取書台</button><button class="button primary" data-action="transition" data-status="pending" data-id="'+esc(id)+'">恢復待取</button>';
 showDialog("record","預留資料",'<div class="dialog-body"><div class="record-summary"><div class="record-toolbar"><div class="record-state"><span class="record-code">'+esc(r.code)+'</span><span class="status-label '+r.status+'">'+statusText[r.status]+'</span></div><div class="record-secondary"><button class="text-button" data-action="edit-record" data-id="'+esc(id)+'" aria-label="修改取書資料">'+(recordDrafts[id]?"繼續修改":"修改")+'</button>'+receiptDownloadMenu(id,true)+'</div></div><h3 class="reader-name">'+esc(r.name)+'</h3><div class="receipt-date"><span>取書日期</span><b>'+dateLabel(r.pickupDate,true)+'</b></div>'+pickupBlock(r)+'</div>'+recordItems(r)+'<div class="form-total"><span>'+r.items.reduce((n,i)=>n+i.qty,0)+' 本書</span><b>'+money(recordTotal(r))+'</b></div><section class="note-section"><h3>聯絡方式</h3><p class="contact-line">'+esc(r.contact)+'</p></section>'+recordNotes(r)+'</div>',footer(actions),{sheet:true});
 if(message){feedback(message);if(lastTransition?.id===id){const b=document.createElement("button");b.className="text-button";b.dataset.action="undo-transition";b.type="button";b.textContent="復原";$("#dialogFeedback").append(b);}}
}
function recordValues(r){return {name:r.name,contact:r.contact,pickupDate:r.pickupDate,notes:r.notes};}
function openRecordEditor(id){
 const r=db.reservations.find(r=>r.id===id);if(!r)return;activeRecord=id;
 const d=recordDrafts[id]||recordValues(r);
 const body='<form id="recordEditForm" data-id="'+esc(id)+'"><div class="dialog-body"><p class="record-code" style="margin-bottom:20px">'+esc(r.code)+' · '+statusText[r.status]+'</p><div class="field"><label for="editName">讀者姓名</label><input id="editName" name="name" data-record-draft="name" value="'+esc(d.name)+'" required></div><div class="field"><label for="editContact">電話或 Email</label><input id="editContact" name="contact" data-record-draft="contact" value="'+esc(d.contact)+'" required></div><div class="field"><label for="editDate">取書日期</label><input id="editDate" name="pickupDate" data-record-draft="pickupDate" type="date" value="'+esc(d.pickupDate)+'" required></div><div class="field"><label for="editNotes">給書店的備註</label><textarea id="editNotes" name="notes" data-record-draft="notes" rows="8">\n'+esc(d.notes)+'</textarea><span id="draftState" class="draft-state" role="status"'+(recordDrafts[id]?'':' hidden')+' data-label="'+(recordDrafts[id]?"有未儲存修改":"")+'"></span></div></div>'+footer('<button type="button" class="text-button" data-action="discard-record" data-id="'+esc(id)+'">取消修改</button><button class="button primary" type="submit" id="recordSave">儲存修改</button>')+'</form>';
 showDialog("edit-record","修改預留",body,"",{sheet:true,focus:"#editName"});
 refreshPickupDate($("#editDate"));
}
async function saveRecord(form){
 const id=form.dataset.id,r=db.reservations.find(r=>r.id===id);if(!r)return;
 const values=Object.fromEntries(new FormData(form).entries());
 if(!values.name.trim()||!values.contact.trim()){feedback("請填寫讀者姓名與聯絡方式。",true);return;}
 if(!refreshPickupDate($("#editDate"))){$("#editDate").focus();return;}
 const next=workspace();const updated=next.reservations.find(x=>x.id===id);Object.assign(updated,values,{updatedAt:new Date().toISOString()});if(values.pickupDate!==r.pickupDate)updated.pickup=shopSnapshot(db.shop);delete next.recordDrafts[id];
 if(!await commit(next)){feedback("修改尚未儲存，輸入仍保留。釋出儲存空間後，請再按「儲存修改」。",true);return;}
 delete recordDrafts[id];lastTransition=null;renderDesk();openRecord(id,"取書資料已儲存");requestAnimationFrame(()=>$('.dialog-footer .primary',modal)?.focus());announce("取書資料已儲存");
}
async function transition(id,status){
 const r=db.reservations.find(r=>r.id===id);if(!r||!statusText[status])return;
 const next=workspace();const target=next.reservations.find(x=>x.id===id);target.status=status;target.updatedAt=new Date().toISOString();
 if(!await commit(next)){feedback("狀態尚未儲存。釋出儲存空間後，請再試一次。",true);return;}
 lastTransition={id,previous:r.status};renderDesk();openRecord(id,"已改為「"+statusText[status]+"」");requestAnimationFrame(()=>$('.dialog-footer .primary',modal)?.focus());announce(r.code+" 已改為"+statusText[status]);
}
async function undoTransition(){
 if(!lastTransition)return;const {id,previous}=lastTransition;
 const next=workspace(),r=next.reservations.find(x=>x.id===id);if(!r)return;r.status=previous;r.updatedAt=new Date().toISOString();
 if(!await commit(next)){feedback("復原尚未儲存，請再試一次。",true);return;}
 lastTransition=null;renderDesk();openRecord(id,"已復原為「"+statusText[previous]+"」");requestAnimationFrame(()=>$('.dialog-footer .primary',modal)?.focus());announce(r.code+" 已復原為"+statusText[previous]);
}
function download(filename,text,type="text/plain;charset=utf-8"){
 const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function receiptDownloadMenu(id,compact=false){
 return '<details class="receipt-download-menu"><summary class="'+(compact?'text-button':'button secondary')+'" aria-label="下載預留單">'+(compact?'下載':'下載預留單')+'</summary><div><button type="button" data-action="receipt-sheet" data-id="'+esc(id)+'">預留單 .html</button><button type="button" data-action="receipt-download" data-id="'+esc(id)+'">純文字 .txt</button></div></details>';
}
function downloadReceiptSheet(id){
 const r=db.reservations.find(x=>x.id===id);if(!r)return;
 const pickup=pickupInfo(r),items=r.items.map(i=>{const m=i.coverMedia||db.books.find(b=>b.id===i.bookId)?.coverMedia;return '<li><div><h2>'+esc(i.title)+'</h2><p>'+esc(i.author)+'</p>'+(m?'<a href="'+esc(m.dataURL)+'" download="'+esc(m.name)+'">原始書封 · '+esc(m.name)+'</a>':'')+'</div><div class="item-price"><span>'+i.qty+' 本 × '+money(i.price)+'</span><strong>'+money(i.qty*i.price)+'</strong></div></li>';}).join('');
 const html='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>頁邊 · '+esc(r.code)+' · '+esc(r.name)+'</title><style>body{margin:0;background:#eeeade;color:#243b31;font:16px/1.7 system-ui,sans-serif}main{max-width:740px;margin:32px auto;padding:40px;background:#fffdf6}header{display:flex;align-items:baseline;justify-content:space-between;gap:16px;border-bottom:2px solid #315345;padding-bottom:18px}header h1{font:500 30px/1.3 Georgia,serif;margin:0}header p{margin:0}header strong{font-size:20px}.customer{display:flex;flex-wrap:wrap;gap:8px 24px;margin:24px 0}.customer strong{font:500 24px/1.5 Georgia,serif}.customer span{overflow-wrap:anywhere}.pickup{padding:18px 20px;background:#e7ebdd}.pickup h2{margin:0 0 6px;font-size:21px}.pickup p{margin:4px 0;overflow-wrap:anywhere}.pickup small{font-size:14px;color:#52624f}ul{list-style:none;padding:0;margin:24px 0 0}li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px;border-bottom:1px solid #d4dacb;padding:18px 0;break-inside:avoid}li h2{font:500 22px/1.4 Georgia,serif;margin:0;overflow-wrap:anywhere}li p{margin:4px 0;color:#52624f}a{color:inherit;font-size:14px;text-underline-offset:3px;overflow-wrap:anywhere}.item-price{text-align:right;white-space:nowrap}.item-price span,.item-price strong{display:block}.total{display:flex;justify-content:space-between;gap:16px;padding:20px 0;border-bottom:2px solid #315345}.total strong{font-size:25px}.notes h2{font-size:19px;font-weight:500;margin-top:26px}.notes p{white-space:pre-wrap;overflow-wrap:anywhere}.print{text-align:right;margin-top:28px}button{background:#284b39;color:white;border:0;padding:12px 18px;font:inherit;cursor:pointer}@media(max-width:520px){main{margin:0;padding:22px}header{flex-wrap:wrap}li{grid-template-columns:1fr;gap:8px}.item-price{display:flex;justify-content:space-between;text-align:left}.pickup{padding:14px}}@media print{body{background:white}main{max-width:none;margin:0;padding:0}.print{display:none}}</style><main><header><div><h1>'+esc(pickup.name)+' · 預留單</h1><p>'+esc(statusText[r.status])+'</p></div><strong>'+esc(r.code)+'</strong></header><section class="customer"><strong>'+esc(r.name)+'</strong><span>'+esc(r.contact)+'</span></section><section class="pickup"><h2>取書 · '+esc(dateLabel(r.pickupDate,true))+'</h2><p>'+esc(pickup.name)+(pickup.demo?'（示範店家）':'')+' · '+esc(pickup.address)+'</p><small>'+esc(pickup.hours)+'</small></section><ul>'+items+'</ul><div class="total"><span>'+r.items.reduce((n,i)=>n+i.qty,0)+' 本書</span><strong>'+money(recordTotal(r))+'</strong></div><section class="notes"><h2>給書店的備註</h2><p>'+esc(r.notes||'未填寫備註')+'</p></section><div class="print"><button onclick="window.print()">列印／存成 PDF</button></div></main></html>';
 download('頁邊-'+r.code+'.html',html,'text/html;charset=utf-8');feedback('預留單已下載');
}
function downloadReceipt(id){
 const r=db.reservations.find(x=>x.id===id);if(!r)return;
 const pickup=pickupInfo(r);
 const text="頁邊 · 預留單\n"+r.code+" · "+statusText[r.status]+"\n\n讀者："+r.name+"\n聯絡："+r.contact+"\n取書："+r.pickupDate+"\n取書地點："+pickup.name+(pickup.demo?"（示範店家）":"")+"\n地址："+pickup.address+"\n取書時段："+pickup.hours+"\n\n"+r.items.map(i=>i.title+"｜"+i.author+"｜"+i.qty+" 本｜"+money(i.price*i.qty)).join("\n")+"\n\n合計："+money(recordTotal(r))+"\n\n給書店的備註：\n"+r.notes;
 download("頁邊-"+r.code+".txt",text);feedback("預留單已下載");
}
async function exportBackup(){
 await writes;
 download("頁邊資料-"+localDay()+".json",JSON.stringify({app:"yebian",version:1,exportedAt:new Date().toISOString(),data:workspace()},null,2),"application/json;charset=utf-8");
 feedback("資料已匯出，包含未送出的待預留與草稿。");announce("資料已匯出");
}
function openData(){
 pendingImport=null;
 showDialog("data","書目與資料",'<div class="dialog-body"><div class="data-actions"><button class="button primary" data-action="manage-books">管理書目</button><button class="button secondary" data-action="export">匯出全部資料</button></div><p class="data-summary-line"><span>'+db.books.length+' 本書目</span><span>'+db.reservations.length+' 筆預留</span><span>'+draft.items.reduce((n,i)=>n+i.qty,0)+' 本未送出</span></p><section class="import-panel"><h3>匯入資料</h3><label class="field-label" for="backupFile">選擇頁邊資料檔（JSON）</label><input id="backupFile" type="file" class="file-input" accept=".json,application/json"><div id="importPreview"></div></section></div>',footer('<button class="text-button" data-action="shop-settings">店家設定</button><button class="text-button" data-action="close">完成</button>'));
}
function validBackup(value){
 if(value?.app!=="yebian"||value.version!==1||value.data?.version!==1)return false;
 const d=value.data;
 if(d.shop?.pickupSchedule&&!validPickupSchedule(d.shop.pickupSchedule))return false;
 if(!Array.isArray(d.books)||!Array.isArray(d.reservations)||!Array.isArray(d.draft?.items)||!Number.isInteger(d.nextReservation)||!Number.isInteger(d.nextBook))return false;
 if(!d.books.every(b=>["id","title","author","category","description"].every(k=>typeof b[k]==="string")&&Number.isFinite(b.price)&&b.price>=0&&typeof b.available==="boolean"&&typeof b.visible==="boolean"))return false;
 if(d.bookDrafts!=null&&(typeof d.bookDrafts!=="object"||Array.isArray(d.bookDrafts)||!Object.entries(d.bookDrafts).every(([id,pending])=>pending&&pending.editingId===id)))return false;
 if(!d.books.every(book=>book.coverMedia==null||validOriginalImage(book.coverMedia))||!Object.values(readBookDrafts(d)).every(pending=>pending.coverMedia==null||validOriginalImage(pending.coverMedia)))return false;
 if(!d.reservations.every(r=>["id","code","name","contact","pickupDate","notes","createdAt","updatedAt"].every(k=>typeof r[k]==="string")&&statusText[r.status]&&/^\d{4}-\d{2}-\d{2}$/.test(r.pickupDate)&&Array.isArray(r.items)&&r.items.every(i=>typeof i.title==="string"&&Number.isInteger(i.qty)&&i.qty>0&&Number.isFinite(i.price))))return false;
 if(!["name","contact","pickupDate","notes"].every(k=>typeof d.draft[k]==="string")||!d.draft.items.every(i=>typeof i.bookId==="string"&&Number.isInteger(i.qty)&&i.qty>0&&d.books.some(b=>b.id===i.bookId)))return false;
 return true;
}
async function readImport(file){
 if(!file)return;
 try{
  const value=JSON.parse(await file.text());if(!validBackup(value))throw new Error("格式");
  pendingImport=value.data;
  $("#importPreview").innerHTML='<div class="import-preview"><p><strong>'+pendingImport.books.length+' 本書目 · '+pendingImport.reservations.length+' 筆預留</strong><br>包含預留狀態、完整備註與未完成草稿。<br>匯入後，會取代這個瀏覽器目前的資料。</p><button class="button primary" data-action="confirm-import">匯入並取代</button></div>';
  feedback("");
 }catch(e){pendingImport=null;$("#importPreview").innerHTML="";feedback("這份檔案不是可讀取的頁邊資料。請選擇從「匯出全部資料」下載的 JSON 檔。",true);}
}
async function confirmImport(){
 if(!pendingImport)return;
 const next=clone(pendingImport);next.shop=next.shop||clone(window.YEBIAN_SHOP);next.recordDrafts=next.recordDrafts||{};next.bookDrafts=readBookDrafts(next);next.bookDraft=legacyBookDraft(next.bookDrafts);
 if(!await commit(next)){feedback("資料尚未匯入，原本資料保持不變。請釋出儲存空間後再試。",true);return;}
 draft=clone(next.draft);recordDrafts=clone(next.recordDrafts);bookDrafts=clone(next.bookDrafts);pendingImport=null;category="全部";query="";deskQuery="";render();openData();feedback("資料已匯入。書目、預留與草稿都已接續。");announce("資料已匯入");
}
function manageBooks(){if(modal.open)modal.close();setRoute("books");}
function renderBookManager(){
 const body='<div class="dialog-body"><div class="book-manager">'+db.books.map(b=>'<div class="manager-row">'+cover(b,{mini:true})+'<div><h3>'+esc(b.title)+'</h3><p>'+esc(b.author)+' · '+money(b.price)+' · '+(!b.visible?"未上架":b.available?"可預留":"暫停預留")+'</p></div><button class="text-button" data-action="edit-book" data-id="'+esc(b.id)+'" aria-label="'+(bookDrafts[b.id]?'接續草稿':'編輯')+'《'+esc(b.title)+'》">'+(bookDrafts[b.id]?'接續草稿':'編輯')+'</button></div>').join("")+'</div></div>';
 $("#main").innerHTML='<section class="catalog-management"><header class="management-heading"><h1>書目</h1><span>'+db.books.length+' 本</span><div><button class="button primary" data-action="edit-book" data-id="">'+(bookDrafts[""]?"接續新書草稿":"新增書目")+'</button></div></header>'+body+'<p id="management-feedback" class="feedback" role="status"></p></section>';
}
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
function bookCoverField(book) {
 const media=book.coverMedia;
 return '<div class="field book-cover-field" id="book-cover-field"><label for="editBookCover">書封</label><div class="cover-editor"><div class="cover-editor-preview">'+cover(book,{mini:true})+'</div><div class="cover-editor-controls"><select id="editBookCover" name="cover" data-book-draft="cover">'+Object.entries({river:"河流",pages:"書頁",plant:"植物",table:"餐桌",night:"夜窗",type:"文字",sea:"海岸",small:"日常",...(media?{uploaded:"自訂書封"}:{})}).map(([key,label])=>'<option value="'+key+'" '+(book.cover===key?'selected':'')+'>'+label+'</option>').join('')+'</select><div class="cover-editor-actions"><button type="button" class="text-button" data-action="upload-cover">'+(media?'更換圖片':'上傳書封')+'</button>'+(media?'<button type="button" class="icon-button" data-action="remove-cover" aria-label="移除自訂書封">'+closeIcon+'</button>':'')+'</div>'+(media?'<a class="cover-original" href="'+esc(media.dataURL)+'" download="'+esc(media.name)+'">'+esc(media.name)+'</a>':'')+'<input id="bookCoverFile" type="file" accept="image/*" hidden></div></div></div>';
}
function refreshBookCover(){
 const form=$('#bookEditForm');if(!form)return;
 const book={...bookFormValues(form),coverMedia:editingCoverMedia};
 $('#book-cover-field').outerHTML=bookCoverField(book);
}
async function uploadBookCover(file){
 if(!file)return;const form=$('#bookEditForm'),id=bookEditingId,button=$('[data-action="upload-cover"]',form);button.disabled=true;
 try{
  const media=await readOriginalImage(file);
  if(!form.isConnected||bookEditingId!==id)return;
  editingCoverMedia=media;
  const values=bookFormValues(form);values.cover='uploaded';values.coverMedia=media;
  bookDrafts[id||""]={editingId:id||"",...values};await saveDrafts({feedback:true});
  $('#book-cover-field').outerHTML=bookCoverField(values);
 }catch(_){feedback('這張圖片無法開啟，請選擇圖片檔。',true);}
 finally{if(button.isConnected)button.disabled=false;}
}
function openBookEditor(id){
 const existing=db.books.find(b=>b.id===id);bookEditingId=id||"";
 const b=bookDrafts[bookEditingId]||{editingId:bookEditingId,...(existing||{title:"",author:"",category:"文學",price:0,description:"",note:"",cover:"pages",available:true,visible:true})};
 editingCoverMedia=b.coverMedia;
 const availability=!b.visible?"hidden":b.available?"available":"paused";
 const body='<form id="bookEditForm"><div class="dialog-body"><div class="field"><label for="editBookTitle">書名</label><textarea id="editBookTitle" name="title" data-book-draft="title" rows="1" required>\n'+esc(b.title)+'</textarea></div><div class="field-row"><div class="field"><label for="editBookAuthor">作者</label><input id="editBookAuthor" name="author" data-book-draft="author" value="'+esc(b.author)+'" required></div><div class="field"><label for="editBookCategory">分類</label><input id="editBookCategory" name="category" data-book-draft="category" value="'+esc(b.category)+'" required></div></div><div class="field-row"><div class="field"><label for="editBookPrice">價格（NT$）</label><input id="editBookPrice" name="price" data-book-draft="price" value="'+esc(b.price)+'" type="number" min="0" step="1" required></div><div class="field"><label for="editBookStatus">上架狀態</label><select id="editBookStatus" name="availability" data-book-draft="availability"><option value="available" '+(availability==="available"?"selected":"")+'>可預留</option><option value="paused" '+(availability==="paused"?"selected":"")+'>暫停預留</option><option value="hidden" '+(availability==="hidden"?"selected":"")+'>未上架</option></select></div></div><div class="field"><label for="editBookDescription">書籍介紹</label><textarea id="editBookDescription" name="description" data-book-draft="description" rows="5">\n'+esc(b.description)+'</textarea></div><div class="field-row"><div class="field"><label for="editBookNote">選書理由 <span>選填</span></label><textarea id="editBookNote" name="note" data-book-draft="note" rows="6">\n'+esc(b.note||"")+'</textarea></div>'+bookCoverField(b)+'</div><p id="draftState" class="draft-state" role="status" data-label="'+(bookDrafts[bookEditingId]?"已接續未完成草稿":"")+'"></p></div>'+footer('<button type="button" class="text-button" data-action="discard-book">取消修改</button><button class="button primary" id="bookSave" type="submit" aria-label="儲存書目">儲存</button>')+'</form>';
 showDialog("edit-book",existing?"編輯書目":"新增書目",body,"",{focus:"#editBookTitle"});
 modal.classList.add("book-editor-dialog");
}
function bookFormValues(form){
 const data=Object.fromEntries(new FormData(form).entries());
 return {title:data.title,author:data.author,category:data.category,price:Number(data.price),description:data.description,note:data.note,cover:data.cover,...(editingCoverMedia===undefined?{}:{coverMedia:editingCoverMedia}),available:data.availability==="available",visible:data.availability!=="hidden"};
}
async function saveBook(form){
 const values=bookFormValues(form);
 if(!values.title.trim()||!values.author.trim()||!values.category.trim()){feedback("請填寫書名、作者與分類。",true);return;}
 const next=workspace(),savedId=bookEditingId||"book-"+next.nextBook;
 if(bookEditingId){const b=next.books.find(x=>x.id===bookEditingId);Object.assign(b,values);}
 else{next.books.push({id:"book-"+next.nextBook,...values});next.nextBook++;}
 delete next.bookDrafts[bookEditingId];next.bookDraft=legacyBookDraft(next.bookDrafts);
 if(!await commit(next)){feedback("書目尚未儲存，輸入仍保留。請釋出儲存空間後再試。",true);return;}
 bookDrafts=clone(next.bookDrafts);category="全部";setRoute("books");returnFocus=[...document.querySelectorAll('[data-action="edit-book"][data-id]')].find(button=>button.dataset.id===savedId);if(modal.open)modal.close();feedback("書目已儲存");announce("書目已儲存");
}
document.addEventListener("click",event=>{
 const button=event.target.closest("[data-action]");if(!button||button.disabled)return;
 const {action,id,status,delta}=button.dataset;
 switch(action){
 case "route":if(modal.open)modal.close();setRoute(button.dataset.view);break;
 case "category":category=button.dataset.category;renderShelf();requestAnimationFrame(()=>[...document.querySelectorAll("[data-category]")].find(b=>b.dataset.category===category)?.focus());break;
 case "clear-search":query="";category="全部";renderShelf();$("#bookSearch").focus();break;
 case "clear-desk":deskQuery="";deskSearchOpen=true;renderDesk();$("#deskSearch").focus();break;
 case "toggle-desk-search":deskSearchOpen=!deskSearchOpen;renderDesk();requestAnimationFrame(()=>{(deskSearchOpen?$("#deskSearch"):$(".desk-search-toggle"))?.focus();});break;
 case "book":openBook(id);break;
 case "add":addBook(id);requestAnimationFrame(()=>{if(!modal.open)[...document.querySelectorAll('[data-action="add"]')].find(b=>b.dataset.id===id)?.focus();});break;
 case "cart":renderCart();break;
 case "quantity":quantity(id,Number(delta));break;
 case "remove":draft.items=draft.items.filter(i=>i.bookId!==id);saveDrafts();updateHeader();renderResults();renderCart();requestAnimationFrame(()=>$("#customerName")?.focus());break;
 case "close":modal.close();break;
 case "status-filter":deskStatus=status;deskFeedback=null;renderDesk();requestAnimationFrame(()=>[...document.querySelectorAll('[data-action="status-filter"]')].find(b=>b.dataset.status===status)?.focus());break;
 case "record":openRecord(id);break;
 case "quick-collect":quickCollect(id);break;
 case "quick-undo":quickUndo();break;
 case "edit-record":openRecordEditor(id);break;
 case "discard-record":delete recordDrafts[id];saveDrafts();openRecord(id);break;
 case "transition":transition(id,status);break;
 case "undo-transition":undoTransition();break;
 case "receipt-download":downloadReceipt(id);break;
 case "receipt-sheet":downloadReceiptSheet(id);break;
 case "data":openData();break;
 case "shop-settings":openShopSettings();break;
 case "export":exportBackup();break;
 case "confirm-import":confirmImport();break;
 case "manage-books":manageBooks();break;
 case "edit-book":openBookEditor(id);break;
 case "upload-cover":$("#bookCoverFile").click();break;
 case "remove-cover":editingCoverMedia=null;if($("#editBookCover").value==="uploaded")$("#editBookCover").value="pages";bookDrafts[bookEditingId]={editingId:bookEditingId,...bookFormValues($("#bookEditForm"))};saveDrafts({feedback:true});refreshBookCover();$('[data-action="upload-cover"]').focus();break;
 case "discard-book":delete bookDrafts[bookEditingId];saveDrafts();manageBooks();break;
 }
});
document.addEventListener("input",event=>{
 const el=event.target;
 if(el.id==="bookSearch"){query=el.value;renderResults();return;}
 if(el.id==="deskSearch"){deskQuery=el.value;renderReservations();return;}
 if(el.id==="pickupDate"||el.id==="editDate")refreshPickupDate(el);
 if(el.dataset.draft){draft[el.dataset.draft]=el.value;saveDrafts();return;}
 if(el.dataset.recordDraft){
  const r=db.reservations.find(r=>r.id===activeRecord);if(!r)return;
  const values=recordDrafts[activeRecord]||recordValues(r);values[el.dataset.recordDraft]=el.value;
  const same=Object.keys(values).every(k=>values[k]===r[k]);if(same)delete recordDrafts[activeRecord];else recordDrafts[activeRecord]=values;
  saveDrafts();return;
 }
 if(el.dataset.bookDraft){bookDrafts[bookEditingId]={editingId:bookEditingId,...bookFormValues($("#bookEditForm"))};saveDrafts();}
});
document.addEventListener("focusout",event=>{
 if(event.relatedTarget?.closest("button"))return;
 if(event.target.matches("[data-draft],[data-record-draft],[data-book-draft]"))saveDrafts({feedback:true});
});
document.addEventListener("change",event=>{
 if(event.target.matches(".status-select")){deskStatus=event.target.value;deskFeedback=null;document.querySelectorAll('[data-action="status-filter"]').forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.status===deskStatus)));renderReservations();return;}
 if(event.target.id==="bookCategory"){category=event.target.value;document.querySelectorAll("[data-category]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.category===category)));renderResults();return;}
  if(event.target.id==="backupFile")readImport(event.target.files[0]);
 if(event.target.id==="bookCoverFile"){uploadBookCover(event.target.files[0]);return;}
 if(event.target.dataset.bookDraft){bookDrafts[bookEditingId]={editingId:bookEditingId,...bookFormValues($("#bookEditForm"))};saveDrafts();if(event.target.id==="editBookCover")refreshBookCover();}
});
document.addEventListener("submit",async event=>{
 const action={reservationForm:submitReservation,recordEditForm:saveRecord,bookEditForm:saveBook,shopSettingsForm:saveShopSettings}[event.target.id];
 if(!action)return;event.preventDefault();if(composing||event.target.inert)return;
 const form=event.target;form.inert=true;form.setAttribute("aria-busy","true");
 try{await action(form);}finally{form.inert=false;form.removeAttribute("aria-busy");}
});
document.addEventListener("compositionstart",()=>{composing=true;});
document.addEventListener("compositionend",()=>{composing=false;});
document.addEventListener("keydown",event=>{if(event.key==="Enter"&&(event.isComposing||composing))event.preventDefault();});
modal.addEventListener("focusin",event=>{
 if(event.target.closest("#bookEditForm .dialog-body")&&event.target.matches("input,textarea,select,button,a"))event.target.scrollIntoView({block:"nearest"});
});
modal.addEventListener("close",()=>{modalType="";const target=returnFocus?.isConnected?returnFocus:(view==="desk"?$("#navDesk"):view==="books"?$("#navBooks"):$("#cartButton"));target?.focus();});
window.addEventListener("hashchange",()=>{const next=location.hash==="#desk"?"desk":location.hash==="#books"?"books":"shelf";if(next!==view){view=next;render();}});
changes.onmessage=async()=>{if(!modal.open){try{db=await readWorkspace();db.shop=db.shop||clone(window.YEBIAN_SHOP);draft=clone(db.draft);recordDrafts=clone(db.recordDrafts||{});bookDrafts=readBookDrafts(db);render();}catch(e){storageError("另一個視窗的資料未能讀取，請重新整理。");}}};

render();if(loadError)storageError(loadError);
if("serviceWorker" in navigator && /^https?:$/.test(location.protocol)){navigator.serviceWorker.register("sw.js").catch(()=>{});}
})();
