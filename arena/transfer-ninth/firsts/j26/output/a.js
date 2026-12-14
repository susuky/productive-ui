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

