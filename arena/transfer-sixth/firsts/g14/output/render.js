function spacing(){
  const {boxes,alerts}=currentAlerts,a=alerts[selectedIndex],box=boxes[selectedIndex];
  const warning=$('#warning');
  warning.replaceChildren();
  warning.parentNode.classList.toggle('problem',flagged(a));
  $('#clear').hidden=!flagged(a);
  function related(j){
    const other=sheet.stickers[j],link=el('button'),dot=el('i');
    dot.style.setProperty('--color',other.color);
    link.append(dot,el('span','#'+(j+1)+' '+labelOf(other)));
    link.title='Select '+identity(other,j);
    link.setAttribute('aria-label',link.title);
    link.onclick=()=>select(sheet,other);
    warning.append(link);
  }
  if(a.edges)warning.append(el('strong','Outside 5 mm safe area'));
  if(a.others.length){
    warning.append(el('strong','Overlaps'));
    a.others.forEach(related);
  }
  if(!flagged(a)){
    let nearest=-1,gap=Infinity;
    boxes.forEach((b,i)=>{
      if(i===selectedIndex)return;
      const d=separation(box,b);
      if(d<gap){gap=d;nearest=i}
    });
    if(nearest!==-1){
      const mm=gap<eps?'0':gap<.01?'<0.01':String(+gap.toFixed(2));
      warning.append(el('strong',mm+' mm gap to'));
      related(nearest);
    }else warning.append(el('strong','Inside the 5 mm safe area'));
  }
  warning.title=describe(a);
}
function populate(){
  const list=$('#list');
  list.replaceChildren(...sheet.stickers.map((s,i)=>{
    const row=el('button');
    row.onclick=()=>select(sheet,s);
    row.dataset.index=i;
    return row;
  }));
  $('#pages').replaceChildren(...project.pages.map(page=>{
    const b=el('button',page.name);
    b.onclick=()=>{
      const target=page.stickers.find(s=>s.id===pageMemory.get(page.id))||page.stickers[0];
      select(page,target);
      $('#pages').children[project.pages.indexOf(page)].focus({preventScroll:true});
    };
    return b;
  }));
}
function render(activeField){
  currentAlerts=inspect();
  const {alerts}=currentAlerts, count=alerts.filter(flagged).length;
  selectedIndex=sheet.stickers.indexOf(item);
  $('#project').textContent=$('#mobileTitle').textContent=project.name;
  $('#count').textContent=sheet.stickers.length;
  const status=$('#status');
  status.disabled=!count;
  status.classList.toggle('problem',!!count);
  status.title=count?'Select the next flagged sticker':'Ready to print';
  status.setAttribute('aria-label',count?count+' stickers flagged. Select next flagged sticker':'Ready to print');
  status.replaceChildren(icon(count?'M12 8v5m0 4v.2M12 2 1.5 21h21Z':'m4 12 5 5L20 6'),
    document.createTextNode(count?count+' flagged':mobile.matches?'Ready':'Ready to print'));
  if(!activeField && !gesture)for(const f of form.elements)if(f.matches('input'))f.value=item[f.name];
  if(gesture)for(const key of ['x','y'])form.elements[key].value=item[key];
  $('#selected').replaceChildren(chip(item),makeCopy(item,selectedIndex,true));
  $('#selected').title=identity(item,selectedIndex);
  for(const id of ['prev','next'])$('#'+id).disabled=sheet.stickers.length===1;
  for(const [i,btn] of Array.from($('#pages').children).entries())btn.setAttribute('aria-pressed',project.pages[i]===sheet);
  for(const [i,row] of Array.from($('#list').children).entries()){
    const s=sheet.stickers[i],bad=flagged(alerts[i]);
    row.setAttribute('aria-pressed',s===item);
    row.setAttribute('aria-label',identity(s,i)+(bad?'. '+describe(alerts[i]):''));
    row.title=identity(s,i)+(bad?' · '+describe(alerts[i]):'');
    row.replaceChildren(chip(s),makeCopy(s,i),el('span',(bad?'! ':'')+'#'+(i+1),bad?'order flag':'order'));
  }
  spacing();draw();
}
function listing(on){
  main.classList.toggle('listing',on);
  $('#openList').setAttribute('aria-expanded',on);
  if(on){
    writing(false);
    $('#list [aria-pressed=true]').scrollIntoView({block:'nearest'});
  }
}
function writing(on){
  main.classList.toggle('writing',on);
  $('#rename').setAttribute('aria-pressed',on);
  if(on)$('#text').focus();
}
function select(page,s,center=true){
  const changed=sheet!==page;
  listing(false);
  if(changed){
    zoom=1;panX=panY=0;
    sheet=page;populate();
  }
  item=s;
  pageMemory.set(sheet.id,item.id);
  render();
  if(changed)layout();
  if(center)reveal();
  if(!matchMedia('(max-width:950px)').matches)
    $('#list [aria-pressed=true]').scrollIntoView({block:'nearest'});
  savePlace();
}
function snapshot(){
  return {project:structuredClone(project),page:sheet.id,sticker:item.id};
}
function restore(data){
  project=data.project;
  sheet=project.pages.find(p=>p.id===data.page)||project.pages[0];
  item=sheet.stickers.find(s=>s.id===data.sticker)||sheet.stickers[0];
  pageMemory=new Map([[sheet.id,item.id]]);
  populate();
  listing(false);
  render();layout();reveal();
  $('#pages [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
}
function historyUI(){
  const previous=historyStack.at(-1);
  $('#undo').disabled=!previous;
  $('#undo').title=previous?'Undo '+previous.action+' (Ctrl or ⌘ + Z)':'Undo (Ctrl or ⌘ + Z)';
  $('#undo').setAttribute('aria-label',previous?'Undo '+previous.action:'Undo');
  $('#project').classList.toggle('dirty',dirty);
  document.body.classList.toggle('dirty',dirty);
}
function record(before,action){
  historyStack.push({...before,action});
  if(historyStack.length>80)historyStack.shift();
  dirty=true;historyUI();
}
function change(values,action){
  if(Object.keys(values).every(k=>values[k]===item[k]))return;
  record(snapshot(),action+' · #'+(selectedIndex+1));
  Object.assign(item,values);
  render();
}
function undo(){
  const before=historyStack.pop();
  if(!before)return;
  if(sheet.id!==before.page||before.action==='Import'){zoom=1;panX=panY=0}
  restore(before);
  dirty=JSON.stringify(project)!==JSON.stringify(storedProject);
  canResume=!dirty || (canResume && before.action!=='Import');
  savePlace();historyUI();notify('Undid '+before.action);
}
function savePlace(){
  if(!canResume || !storedProject)return;
  const page=storedProject.pages.find(p=>p.id===sheet.id);
  if(!page?.stickers.some(s=>s.id===item.id))return;
  try {localStorage.setItem(storage,JSON.stringify({project:storedProject,page:sheet.id,sticker:item.id}))} catch {}
}
function notify(text){
  const toast=$('#toast');
  toast.hidden=false;toast.textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.hidden=true,2400);
}
function save(){
  try {
    const data=snapshot();
    localStorage.setItem(storage,JSON.stringify(data));
    storedProject=data.project;dirty=false;canResume=true;historyUI();
    notify('Saved · '+sheet.name+' · #'+(selectedIndex+1));
  }catch{notify('Storage unavailable. Use Project → Export JSON.')}
}
