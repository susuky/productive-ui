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

