'use strict';
const el = id => document.getElementById(id);
const dialog=el('editor'), field=el('target'), storageKey='gallery-desk/current-v1';
const names={approved:'Approved',draft:'Draft',empty:'Empty'};
const entry=i=>catalog.entries[i], unfinished=i=>entry(i).status!=='approved';
const edits=new Map();
let catalog,past=[],future=[],visible=[],eligible=[],queue=null,step=0,selected,composing=false,original;
const slots=t=>t.match(/\{\w+\}/g)||[];
function tag(type,text,classes){
 const node=document.createElement(type);
 if(text!=null)node.textContent=text;
 if(classes)node.className=classes;
 return node;
}
function badge(node,status){
 node.className='badge '+status;
 node.textContent=names[status]||'Unsaved';
 return node;
}
function addSlots(node,text,insert=false){
 node.replaceChildren();
 for(const part of text.split(/(\{\w+\})/g)){
   if(!/^\{\w+\}$/.test(part)){node.append(part);continue}
   const token=tag(insert?'button':'span',part,'token');
   if(insert){
     token.type='button';
     token.title='Insert '+part+' at cursor';
     token.setAttribute('aria-label','Insert '+part);
     token.onmousedown=e=>e.preventDefault();
     token.onclick=()=>{
       field.focus();
       if(!document.execCommand('insertText',false,part)){
         field.setRangeText(part,field.selectionStart,field.selectionEnd,'end');
         field.dispatchEvent(new Event('input'));
       }
     };
   }
   node.append(token);
 }
}
function row(i){
 const li=tag('li'), button=tag('button',null,'row columns'), e=entry(i);
 const label=tag('span',null,'original'),source=tag('span'),translation=tag('span',null,'translated');
 label.append(tag('span',e.key,'key'),source);
 addSlots(source,e.source);
 addSlots(translation,e.target||'—');
 translation.lang=catalog.locale;
 const edit=tag('span',null,'edit');
 edit.innerHTML='<svg aria-hidden="true"><use href="#i-pencil"/></svg><span>Edit</span>';
 button.append(label,translation,badge(tag('span'),e.status),edit);
 button.dataset.index=i;
 button.onclick=()=>openEntry(i);
 li.append(button);
 return li;
}
function historyControls(){
 for(const [stack,main,inside,undo] of [[past,'undo','uncommit',true],[future,'redo','recommit',false]]){
   const change=stack.at(-1);
   const title=(undo?'Undo':'Redo')+(change?' '+entry(change.i).key+' → '+names[(undo?change.before:change.after).entries[change.i].status]:'');
   for(const id of [main,inside]){
     el(id).disabled=!change||(id===inside&&!queue?.includes(change.i));
     el(id).title=title;
     el(id).setAttribute('aria-label',title);
   }
 }
}
function displayList(){
 const query=el('search').value.trim().toLowerCase(),filter=el('filter').value;
 const approved=catalog.entries.filter(e=>e.status==='approved').length,size=catalog.entries.length;
 el('project').textContent=catalog.project;
 el('edition').textContent=[catalog.locale,catalog.edition].filter(Boolean).join(' · ');
 el('language').textContent='Translation · '+catalog.locale;
 el('stats').textContent=approved+' of '+size+' approved';
 el('fill').style.width=(size?approved/size*100:0)+'%';
 visible=[];
 const list=document.createDocumentFragment();
 catalog.entries.forEach((e,i)=>{
   if(filter==='unfinished'?!unfinished(i):filter!=='all'&&e.status!==filter)return;
   if(![e.key,e.source,e.target].some(v=>v.toLowerCase().includes(query)))return;
   visible.push(i);list.append(row(i));
 });
 el('rows').replaceChildren(list);
 eligible=visible.filter(unfinished);
 el('count').textContent=visible.length+' shown';
 el('review').disabled=!eligible.length;
 el('review').querySelector('span').textContent=eligible.length?'Review '+eligible.length+' unfinished':size===approved?'All approved':'No unfinished in view';
 el('noResults').hidden=!!visible.length;
 document.querySelector('.headings').hidden=!visible.length;
 historyControls();
}
function persist(data){
 try {localStorage.setItem(storageKey,JSON.stringify(data))}
 catch{
   const node=dialog.open?el('saveError'):el('failure');
   node.textContent='Not saved. Free up browser storage and retry.';
   node.scrollIntoView({block:'nearest'});
   return false;
 }
 el('saveError').textContent=el('failure').textContent='';
 return true;
}
function readCatalog(data,existing=false){
 if(!existing&&!persist(data)&&catalog)return;
 catalog=data;past=[];future=[];
 el('search').value='';el('filter').value='all';
 displayList();
 el('saved').textContent=el('failure').textContent?'':'Saved on device';
}
function focusRow(i){
 const nearest=visible.find(j=>j>=i)??visible.at(-1);
 const button=document.querySelector('[data-index="'+nearest+'"]')||el('reset');
 button.focus({preventScroll:true});button.scrollIntoView({block:'nearest'});
}

function travel(undo){
 const from=undo?past:future, change=from.at(-1);
 if(!change||(dialog.open&&!queue?.includes(change.i)))return;
 const data=undo?change.before:change.after;
 if(!persist(data))return;
 (undo?future:past).push(from.pop());
 catalog=data;displayList();
 const message=(undo?'Undid ':'Redid ')+entry(change.i).key+' · '+names[entry(change.i).status];
 el('saved').textContent=message;
 if(dialog.open)show(queue.indexOf(change.i),message);
 else focusRow(change.i);
}
// Scratch translations on skipped items never enter downloads or history.
function remember(){
 if(selected==null)return;
 if(field.value!==entry(selected).target){
   edits.set(selected,{value:field.value,start:field.selectionStart,end:field.selectionEnd,scroll:field.scrollTop});
 } else edits.delete(selected);
}
function drawQueue(){
 if(!queue)return;
 const list=el('lineup');
 list.replaceChildren();
 queue.forEach((i,n)=>{
   const li=tag('li'),button=tag('button');
   button.type='button';
   if(n===step)button.setAttribute('aria-current','step');
   const stage=edits.has(i)?'changed':entry(i).status;
   button.append(tag('span',String(n+1).padStart(2,'0'),'number'),tag('span',entry(i).key),tag('span',names[stage]||'Unsaved','stage '+stage));
   button.onclick=()=>move(n);
   li.append(button);list.append(li);
 });
 list.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
}
function openEntry(i,review=false){
 queue=review?eligible.slice():null;
 original=selected=i;
 edits.clear();
 el('inHistory').hidden=!review;
 el('cancel').hidden=review;
 document.querySelector('aside').hidden=!review;
 dialog.classList.toggle('reviewing',review);
 el('scope').textContent='Review list'+(el('filter').value!=='all'?' · '+el('filter').selectedOptions[0].textContent:'')+(el('search').value.trim()?' · “'+el('search').value.trim()+'”':'');
 historyControls();
 show(0);
}
const remaining=()=>queue.filter(i=>unfinished(i)||edits.has(i));
function show(n,message=''){
 step=n;
 const done=!!queue&&step===queue.length;
 if(queue)selected=queue[step];
 el('sheet').hidden=el('approve').hidden=el('draft').hidden=done;
 el('finished').hidden=el('done').hidden=!done;
 el('again').hidden=!done||!remaining().length;
 document.querySelector('.moves').hidden=!queue;
 el('prev').disabled=!step;
 el('skip').hidden=done;
 el('problem').textContent=el('saveError').textContent='';
 el('feedback').textContent=message;
 field.removeAttribute('aria-invalid');
 el('mode').textContent=!queue?'Edit translation':done?'Review summary':'Review · '+(step+1)+' of '+queue.length;
 if(done){
   const count=s=>queue.filter(i=>entry(i).status===s).length;
   el('result').textContent=remaining().length?'End of review list':'All '+queue.length+' approved';
   el('totals').textContent=count('approved')+' approved · '+count('draft')+' draft · '+count('empty')+' empty';
   el('pending').textContent=edits.size?'Unsaved edits in '+edits.size+' messages. Review them before leaving.':'';
   el('again').textContent='Review '+remaining().length+' remaining';
   el('done').classList.toggle('primary',!remaining().length);
 } else {
   const e=entry(selected),edit=edits.get(selected);
   el('key').textContent=e.key;
   addSlots(el('source'),e.source,true);
   el('note').textContent=e.note||'';
   el('locale').textContent=field.lang=catalog.locale;
   field.value=edit?.value??e.target;
   field.setSelectionRange(edit?.start??field.value.length,edit?.end??field.value.length);
   field.scrollTop=edit?.scroll??0;
   const more=queue&&step<queue.length-1;
   el('approve').querySelector('span').textContent=queue?(more?'Approve & next':'Approve & finish'):'Approve';
   el('draft').title='Save draft'+(more?' & next':queue?' & finish':'')+' ('+modifier+'+S)';
   validate();
 }
 if(!dialog.open)dialog.showModal();
 drawQueue();
 document.querySelector('.workspace').scrollTop=0;
 (done?el('result'):field).focus({preventScroll:true});
 if(!done&&field.getBoundingClientRect().top>document.querySelector('footer').getBoundingClientRect().top-30)field.scrollIntoView({block:'nearest'});
}
function leave(){
 const review=!!queue;
 dialog.close();queue=null;selected=null;edits.clear();
 if(review&&!el('review').disabled)el('review').focus();
 else focusRow(original);
}
function requestClose(){
 remember();
 if(!edits.size)return leave();
 el('warning').textContent='Unsaved edits to '+Array.from(edits.keys(),i=>entry(i).key).join(', ')+' will be lost. Saved changes will stay.';
 el('confirm').showModal();
}
function move(n){
 if(!queue||n<0||n>queue.length)return;
 remember();show(n);
}

// Remove one occurrence at a time. Slot order is immaterial.
function mismatch(target){
 const missing=slots(entry(selected).source),extra=[];
 for(const token of slots(target)){
   const i=missing.indexOf(token);
   if(i<0)extra.push(token);
   else missing.splice(i,1);
 }
 return [missing.length?'Missing '+missing.join(' '):'',extra.length?'Extra '+extra.join(' '):''].filter(Boolean).join(' · ');
}
function validate(){
 const e=entry(selected);
 const warning=mismatch(field.value);
 el('validation').textContent=warning||(slots(e.source).length?'✓ Placeholders match':'');
 el('validation').classList.toggle('warning',!!warning);
 el('clear').disabled=e.status==='empty'&&!field.value;
 badge(el('state'),field.value!==e.target?'changed':e.status);
}
function saveEntry(status){
 if(selected==null||composing)return;
 const e=entry(selected),target=status==='empty'?'':field.value.trim();
 const error=!target&&status!=='empty'?(queue?'Enter a translation or skip this message.':'Enter a translation to save.'):status==='approved'?mismatch(target):'';
 if(error){
   el('problem').textContent=error;
   el('validation').textContent='';
   field.setAttribute('aria-invalid','true');
   field.focus();el('problem').scrollIntoView({block:'nearest'});
   return;
 }
 if(e.status!==status||e.target!==target){
   const entries=catalog.entries.slice();
   entries[selected]={...e,target,status};
   const data={...catalog,entries};
   if(!persist(data))return;
   past.push({before:catalog,after:data,i:selected});future=[];
   catalog=data;displayList();
 }
 edits.delete(selected);
 const saved=(status==='approved'?'Approved ':status==='draft'?'Saved draft · ':'Cleared ')+e.key;
 el('saved').textContent=saved;
 if(queue)show(step+1,saved);
 else leave();
}
function download(data,name) {
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 a.download=name+'.json';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
el('copy').onclick=()=>download(catalog,catalog.locale+'-catalog');
el('publish').onclick=()=>{
 const strings=Object.fromEntries(catalog.entries.map(e=>[e.key,e.status==='approved'?e.target:e.source]));
 download({locale:catalog.locale,strings},catalog.locale+'-visitor');
};
el('open').onclick=()=>el('file').click();
el('file').onchange=async e=>{
 const file=e.target.files[0];
 if(!file)return;
 e.target.value='';
 try {
   const data=JSON.parse(await file.text());
   if(data.format!=='gallery-catalog/1'||!Array.isArray(data.entries)||!data.entries.every(e=>
     ['key','source','target'].every(k=>typeof e[k]==='string')&&Object.hasOwn(names,e.status)))throw Error();
   readCatalog(data);
 } catch {el('failure').textContent='Choose a Gallery Desk catalog (gallery-catalog/1 JSON).'}
};
el('search').oninput=displayList;
el('filter').onchange=displayList;
el('reset').onclick=()=>{el('search').value='';el('filter').value='all';displayList();el('search').focus()};
el('review').onclick=()=>openEntry(eligible[0],true);
el('again').onclick=()=>{queue=remaining();historyControls();show(0)};
el('prev').onclick=()=>move(step-1);
el('skip').onclick=()=>move(step+1);
el('cancel').onclick=el('close').onclick=el('done').onclick=requestClose;
dialog.oncancel=e=>{e.preventDefault();requestClose()};
el('discard').onclick=()=>{el('confirm').close();leave()};
el('stay').onclick=()=>el('confirm').close();
el('draft').onclick=()=>saveEntry('draft');
el('clear').onclick=()=>saveEntry('empty');
document.querySelector('form').onsubmit=e=>{e.preventDefault();saveEntry('approved')};
el('undo').onclick=el('uncommit').onclick=()=>travel(true);
el('redo').onclick=el('recommit').onclick=()=>travel(false);
field.oninput=()=>{
 el('problem').textContent=el('feedback').textContent='';
 field.removeAttribute('aria-invalid');
 remember();validate();
 const stage=el('lineup').querySelector('[aria-current] .stage');
 if(stage){stage.textContent=el('state').textContent;stage.className=el('state').className.replace('badge','stage')}
};
field.oncompositionstart=()=>{composing=true};
field.oncompositionend=()=>{composing=false};
const modifier=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘':'Ctrl';
el('draft').querySelector('kbd').textContent=modifier+' S';
el('approve').querySelector('kbd').textContent=modifier+' ↵';
document.addEventListener('keydown',event=>{
 if(event.isComposing||composing||event.keyCode===229||el('confirm').open)return;
 const key=event.key.toLowerCase();
 const command=(event.ctrlKey||event.metaKey)&&!event.altKey;
 const alt=event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey;
 const editing=event.target.matches('input,textarea,select,[contenteditable]');
 let run;
 if(dialog.open&&selected!=null&&command&&!event.shiftKey){
   if(key==='enter')run=()=>saveEntry('approved');
   if(key==='s')run=()=>saveEntry('draft');
 }
 if(queue&&alt){
   if(key==='arrowright')run=()=>move(step+1);
   if(key==='arrowleft')run=()=>move(step-1);
 }
 if(!dialog.open&&!editing&&alt&&key==='r')run=()=>el('review').click();
 if(!editing&&command&&(key==='z'||key==='y'))run=()=>travel(key==='z'&&!event.shiftKey);
 if(run){event.preventDefault();if(!event.repeat)run()}
});
const saved=localStorage.getItem(storageKey);
if(saved)readCatalog(JSON.parse(saved),true);
else fetch('catalogs/zh-Hant.json').then(r=>r.json()).then(data=>readCatalog(data));

