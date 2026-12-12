const $ = id => document.getElementById(id);
const key = 'lantern-rail-v1';
const tripKey = key + '-trip';
const escapeText = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const shortDate = stamp => new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(stamp+'Z'));
// The schedule uses local clock readings throughout. Use a uniform scale for calendar arithmetic.
const minutes = (a,b) => (Date.parse(b.departure+'Z')-Date.parse(a.arrival+'Z')) / 60000;
function download(obj,name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
  link.download = name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
const star = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 2 3.1 6.5 7 1-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-1Z"/></svg>';
let firstDate;
const clock = stamp => '<time datetime="'+escapeText(stamp)+'">'+stamp.slice(11,16)+'</time>';
function stop(train,field,full=false) {
  const stamp=train[field];
  return '<span class="stop">'+clock(stamp)+'<small>'+(stamp.slice(0,10)!==firstDate?'<b class="tomorrow">'+shortDate(stamp)+'</b>':shortDate(stamp))+' · '+(full?'Platform ':'Pl. ')+escapeText(train[field+'Platform'])+'</small></span>';
}
const arrow = '<span class="arrow" aria-hidden="true">→</span>';

async function openTimetable() {
  const stored=localStorage.getItem(key);
  const data=stored ? JSON.parse(stored) : await fetch('timetable.json').then(r=>r.json());
  const {origin,changeAt,destination,services,minimumTransferMinutes:min,timetableId}=data;
  const trains=from=>services.filter(s=>s.from===from).sort((a,b)=>a.departure.localeCompare(b.departure));
  firstDate=trains(origin)[0].departure.slice(0,10);
  const find=(id,from)=>trains(from).find(t=>t.id===id);
  const prev=JSON.parse(localStorage.getItem(tripKey)||'{}');
  let first=find(prev.first,origin),next=find(prev.next,changeAt);
  const valid=t=>first && t && minutes(first,t)>=min;
  if(!valid(next)) next=undefined;
  let saved=prev.saved;
  let writingFailed=false;
  const favored=t=>data.favorites.includes(t.id);
  const matches=t=>!$('favorites').checked||favored(t);
  const same=()=>next && saved?.[0]===first.id && saved[1]===next.id;
  function write() {
    try{
      localStorage.setItem(tripKey,JSON.stringify({first:first?.id,next:next?.id,saved}));
      writingFailed=false;
      $('alert').textContent='';
    }catch{
      writingFailed=true;
      $('alert').innerHTML='Trip could not be stored on this device. <button id="retry">Retry</button>';
    }
  }
  function trainRow(t,isFirst) {
    const chosen=t===(isFirst?first:next);
    const canPick=isFirst||valid(t);
    let label='';
    if(!isFirst && first) {
      const gap=minutes(first,t);
      label='<span class="gap '+(canPick?'ok':'')+'">'+(gap<0?'Departed':gap+' min'+(canPick?'':' · too short'))+'</span>';
    }
    const id=escapeText(t.id);
    const tag=canPick?'button':'div';
    return '<div class="row'+(chosen?' chosen':'')+(!canPick?' blocked':'')+'">'+
      '<'+tag+' class="train" '+(canPick?'id="pick-'+id+'" data-pick="'+id+'" aria-pressed="'+chosen+'"':'')+'>'+
      '<span class="identity">'+(canPick?'<span class="mark" aria-hidden="true">'+(chosen?'✓':'')+'</span>':'')+
      '<strong>'+id+'</strong><span class="name">'+escapeText(t.name)+'</span>'+label+'</span>'+
      '<span class="times">'+stop(t,'departure')+arrow+stop(t,'arrival')+'</span>'+
      '<span class="note">'+escapeText(t.note)+'</span></'+tag+'>'+
      '<button class="favorite" id="fav-'+id+'" data-fav="'+id+'" aria-label="Favorite '+id+'" aria-pressed="'+favored(t)+'">'+star+'</button></div>';
  }
  function leg(t,i) {
    return '<div class="leg"><div class="legname"><strong>'+escapeText(t.id)+' · '+escapeText(t.name)+'</strong><button class="link" id="edit'+i+'">Change '+(i===1?'first':'onward')+' train</button></div>'+
      '<div class="times"><span>'+escapeText(t.from)+stop(t,'departure',true)+'</span>'+arrow+'<span>'+escapeText(t.to)+stop(t,'arrival',true)+'</span></div></div>';
  }
  function renderTrip() {
    const box=$('trip');
    const revert=saved && !same()?'<button id="restore" class="link">Restore saved trip · '+saved.map(escapeText).join(' + ')+'</button>':'';
    box.hidden=!next&&!revert;
    box.innerHTML= next ? '<div class="legs">'+leg(first,1)+'<div class="transfer"><b>'+minutes(first,next)+' min</b> change</div>'+leg(next,2)+'</div>'+
      '<div class="actions">'+(same()&&!writingFailed?'<b class="saved">✓ Trip saved</b>':'<button id="save" class="primary">Save trip</button>')+
      '<button id="export">Download trip JSON</button>'+revert+'</div>':revert;
  }
  const changeButton='<button class="link" id="back" aria-label="Change first train">Change<span> first train</span></button>';
  const empty='<p class="message">No trains match. <button class="link" data-clear>Show all trains</button></p>';
  function render() {
    renderTrip();
    const a=$('first'),b=$('next'),route=$('route').value;
    a.hidden=route===changeAt;
    b.hidden=route===origin;
    const incoming=trains(origin).filter(matches);
    const all=trains(changeAt), onward=all.filter(matches);
    const available=all.filter(valid), options=onward.filter(valid);
    const title=(id,n,name)=>'<h2 id="'+id+'" tabindex="-1"><span>'+n+'</span>'+name+'</h2>';
    a.innerHTML=title('origin',1,'Elmbank → North Cross')+
      '<p class="context">'+(first?'First train · '+escapeText(first.id)+' selected':'Choose your first train')+'</p>'+
      (incoming.map(t=>trainRow(t,true)).join('')||empty);
    let header='',content='';
    if(!first){
      header=(a.hidden?'<button class="link" id="back">Choose a first train</button>':'')+'<span class="minimum">'+min+' min minimum change at North Cross</span>';
      content=onward.map(t=>trainRow(t,false)).join('')||empty;
    }else{
      header='<span>'+escapeText(first.id)+' arrives '+first.arrival.slice(11,16)+' · '+shortDate(first.arrival)+' · Pl. '+escapeText(first.arrivalPlatform)+'</span>'+changeButton;
      const count=options.length;
      if(!available.length){
        content='<p class="message"><b>No connection from '+escapeText(first.id)+'.</b> You need '+min+' minutes at North Cross. Choose an earlier first train.</p>';
      }else if(!count){
        content='<p class="message">No favorite connections. <button class="link" data-clear>Show all trains</button></p>';
      }else{
        content='<div class="count">'+count+' connection'+(count===1?'':'s')+' · '+min+' min minimum change</div>'+options.map(t=>trainRow(t,false)).join('');
      }
      const missed=onward.filter(t=>!valid(t));
      if(missed.length) content+='<details '+($('next').querySelector('details[open]')?'open':'')+'><summary>Unavailable trains ('+missed.length+')</summary>'+missed.map(t=>trainRow(t,false)).join('')+'</details>';
    }
    b.innerHTML=title('change',2,'North Cross → Slate Bay')+'<div class="context">'+header+'</div>'+content;
  }
  function go(el,start=false) {
    if(!el) return;
    if(el.tagName==='SECTION')el.tabIndex=-1;
    el.focus({preventScroll:true});
    el.scrollIntoView({block:start?'start':'nearest'});
  }
  function edit(i) {
    $('route').value='';
    $('favorites').checked=false;
    render();
    go($(i===1?'origin':'change'),true);
  }
  $('route').onchange=render;
  $('favorites').onchange=render;
  $('download').onclick=()=>download(data,'lantern-rail.json');
  document.querySelector('main').addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button) return;
    const {fav,pick,clear}=button.dataset;
    if(fav){
      const old=data.favorites;
      data.favorites=old.includes(fav)?old.filter(id=>id!==fav):[...old,fav];
      try{ localStorage.setItem(key,JSON.stringify(data));$('alert').textContent=''; }
      catch{data.favorites=old;$('alert').textContent='Could not save favorite '+fav+'. Select the star to retry.';return}
      render();
      go($('fav-'+fav)||$('favorites'));
    }else if(clear!==undefined){
      $('favorites').checked=false;
      const target=button.closest('section').id;
      render();go($(target==='first'?'origin':'change'));
    }else if(pick){
      const incoming=find(pick,origin);
      const oldNext=next;
      if(incoming){
        first=incoming;
        if(!valid(next)) next=undefined;
        if($('route').value===origin)$('route').value='';
      }else{
        const t=find(pick,changeAt);
        if(!valid(t))return;
        next=t;
      }
      write();render();
      $('updates').textContent=oldNext&&!next ? oldNext.id+' no longer connects. Choose a new onward train.': pick+' selected';
      if(next)go($('trip'),true);
      else go($('change'),matchMedia('(max-width: 940px)').matches);
    }else switch(button.id) {
      case 'back': case 'edit1': edit(1);break;
      case 'edit2': edit(2);break;
      case 'save':
        saved=[first.id,next.id];write();renderTrip();
        $('updates').textContent=writingFailed?'Unable to save trip':'Trip saved';
        go(writingFailed?$('retry'):$('export'));break;
      case 'retry':write();renderTrip();go($('retry')||$('export')||$('change'));break;
      case 'restore':
        first=find(saved[0],origin);next=find(saved[1],changeAt);write();render();go($('trip'),true);break;
      case 'export':
        if(valid(next))download({timetableId,legs:[first,next],transferMinutes:minutes(first,next)},'lantern-trip.json');break;
    }
  });
  render();
}
openTimetable();
