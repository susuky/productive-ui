'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const modal = $('#dialog');
const icons = {
  folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
  import:'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4 M12 3v12m-5-5 5 5 5-5',
  export:'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4 M12 15V3m-5 5 5-5 5 5',
  save:'M4 3h12l5 5v12H3V3ZM8 3v6h8V3M7 20v-7h10v7',
  edit:'m4 15-1 6 6-1L21 8l-5-5ZM13 6l5 5',
  undo:'M9 5 3 11l6 6m-6-6h12a6 6 0 0 1 6 6v2',
  redo:'m15 5 6 6-6 6m6-6H9a6 6 0 0 0-6 6v2',
  compare:'M3 4h7v16H3ZM14 4h7v16h-7Z',
  plus:'M5 12h14M12 5v14',
  close:'M6 6l12 12M6 18 18 6',
  check:'m4 12 5 5L20 6',
  alert:'M12 3 2 21h20ZM12 9v5m0 3v.2',
  trash:'M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7M14 10v7',
  next:'m9 5 7 7-7 7',
  download:'M5 20h14M12 3v12m-5-4 5 5 5-5'
};
const icon = k => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
for(const b of $$('[data-icon]')) b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));
const esc = v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const need = (test,msg) => { if (!test) throw Error(msg); };
const hasText = x => typeof x==='string' && x.trim().length>0;
const same = (a,b)=>JSON.stringify(a)===JSON.stringify(b);
const storeKey='stackline:assemblies:v1:'+location.pathname.replace(/index\.html$/,'');
const time = ()=>new Date().toISOString();
const dateLabel = s => new Date(s).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'});

// Physical calculations use signed whole micrometres. Apply direction to both endpoints.
function micro(v,unit,field){
  const factor=unit==='mm'?1000:1;
  const n=Math.round(v*factor);
  need(Number.isSafeInteger(n) && n/factor===v,field+' must resolve to whole µm. Use up to three decimals in mm or an integer in µm.');
  return n;
}
const fromMicro=(v,u)=>u==='mm'?v/1000:v;
const shown=(v,u='mm')=>u==='mm'?(v/1000).toFixed(3):String(v);
const signed=(v,u)=> (v>0?'+':'')+shown(v,u);
function checkedRow(row){
  const {id,name,direction,unit,nominal,lower,upper}=row;
  need(hasText(id),'Enter a part ID.');
  need(hasText(name),'Enter a part name.');
  need(direction===1||direction===-1,'Direction must be 1 or -1.');
  need(unit==='mm'||unit==='µm','Unit must be mm or µm.');
  need([nominal,lower,upper].every(Number.isFinite),'Nominal, lower and upper must be numbers.');
  need(nominal>=0,'Nominal must be zero or positive.');
  const n=micro(nominal,unit,'Nominal'), lo=micro(lower,unit,'Lower'), hi=micro(upper,unit,'Upper');
  need(lo<=hi,'Lower deviation must be less than or equal to upper.');
  need(n+lo>=0,'Nominal plus lower must be zero or positive.');
  const first=(n+lo)*direction, last=(n+hi)*direction;
  need([first,last,hi-lo].every(Number.isSafeInteger),'Length exceeds the supported range.');
  return {n:n*direction,min:Math.min(first,last),max:Math.max(first,last),span:hi-lo};
}
function measure(a){
  const sums={n:0,min:0,max:0,span:0,rank:[]};
  const ids=new Set();
  a.dimensions.forEach((d,i)=>{
    try{
      const r=checkedRow(d);
      need(!ids.has(d.id),'ID “'+d.id+'” is already used. Each part needs a unique ID.');
      ids.add(d.id);
      for(const k of ['n','min','max','span'])sums[k]+=r[k];
      sums.rank.push({d,i,span:r.span});
    }catch(e){throw Error('Dimension '+(i+1)+' · '+e.message);}
  });
  need(['n','min','max','span'].every(k=>Number.isSafeInteger(sums[k])),'The stack is outside the supported range.');
  sums.rank.sort((a,b)=>b.span-a.span);
  return sums;
}
function loadDrawing(data){
  need(data && hasText(data.name) && hasText(data.id),'Assembly name and ID must both be nonempty text.');
  need(Array.isArray(data.dimensions) && data.dimensions.length,'Expected a nonempty dimensions list.');
  const {id,name}=data;
  const dimensions=data.dimensions.map((r,i)=>{
    need(r && typeof r==='object','Dimension '+(i+1)+' must be a record.');
    const {id,name,direction,nominal,lower,upper,unit}=r;
    return {id,name,direction,nominal,lower,upper,unit};
  });
  const a={id,name,dimensions};
  measure(a);
  return a;
}
function condition({min,max}){
  if(min>0)return ['Clearance',''];
  if(max<0)return ['Interference','neg'];
  if(min===0 && max===0)return ['Just touching','warn'];
  if(min===0)return ['Touching to clearance','warn'];
  if(max===0)return ['Interference to touching','neg'];
  return ['Interference to clearance','warn'];
}
function stats(r,u,prev){
  return '<dl class="values '+(Math.max(...[r.min,r.n,r.max].map(v=>shown(v,u).length))>6?'long':'')+'">'+[['min','Minimum'],['n','Nominal'],['max','Maximum']].map(([k,name])=>'<div><dt>'+name+'</dt><dd data-gap="'+k+'">'+shown(r[k],u)+(prev?'<small>Δ '+signed(r[k]-prev[k],u)+'</small>':'')+'</dd></div>').join('')+'</dl>';
}
function instrument(r,u){
  const lo=Math.min(0,r.min,r.n),hi=Math.max(0,r.max,r.n);
  const raw=(hi-lo||10)/10, base=10**Math.floor(Math.log10(raw));
  const step=Math.max(1,Math.ceil([1,2,2.5,5,10].find(x=>x*base>=raw)*base));
  const left=Math.floor(lo/step)*step,right=Math.ceil(hi/step)*step||(!lo?10:0);
  const pos=v=>100*(v-left)/(right-left), split=100*(-r.min)/(r.span||1);
  const color=r.max<=0 && r.min<0?'#ff9b9b':r.min<0?'linear-gradient(to right,#ffa2a1 '+split+'%,#66e5c1 '+split+'%)':r.max===0?'#ffd188':'#66e5c1';
  const [label,kind]=condition(r);
  return stats(r,u)+'<figure aria-hidden="true"><div class="ruler"><div class="track"></div>'+
    '<div class="interval" style="left:'+pos(r.min)+'%;width:'+(pos(r.max)-pos(r.min))+'%;background:'+color+'"></div>'+
    '<div class="zero" style="left:'+pos(0)+'%"></div><div class="pin" style="left:'+pos(r.n)+'%"></div></div>'+
    '<div class="scale"><span>'+shown(left,u)+'</span><span class="touch">0 = touching</span><span>'+shown(right,u)+'</span></div></figure>'+
    '<div class="state '+kind+'">'+icon(kind?'alert':'check')+label+'</div>';
}
function makeDoc(a){
  return {a,changed:time(),versions:[],past:[],future:[]};
}
const example={
  "id": "ac-42",
  "name": "Rotor cover",
  "dimensions": [
    {
      "id": "case",
      "name": "Housing depth",
      "direction": 1,
      "nominal": 32.5,
      "lower": -0.025,
      "upper": 0.05,
      "unit": "mm"
    },
    {
      "id": "spindle",
      "name": "Spindle shoulder",
      "direction": -1,
      "nominal": 31.95,
      "lower": -0.04,
      "upper": 0.03,
      "unit": "mm"
    },
    {
      "id": "thrust",
      "name": "Thrust washer",
      "direction": -1,
      "nominal": 400,
      "lower": -10,
      "upper": 25,
      "unit": "µm"
    },
    {
      "id": "spacer",
      "name": "Cover shim",
      "direction": 1,
      "nominal": 50,
      "lower": -5,
      "upper": 5,
      "unit": "µm"
    }
  ]
};
let state;
try{state=JSON.parse(localStorage.getItem(storeKey))}catch{}
if(!state)state={active:0,docs:[makeDoc(example)],display:'mm'};
const doc=()=>state.docs[state.active];
const drawing=()=>doc().a;
let timer;
function toast(msg){
  $('#message').textContent=msg;
  clearTimeout(timer);timer=setTimeout(()=>$('#message').textContent='',3400);
}
function persist(){
  const warn=$('#problem');
  try{
    localStorage.setItem(storeKey,JSON.stringify(state));
    warn.hidden=true;
    $('#saved').className='';
    $('#saved').textContent='Saved on this device';
  }catch{
    warn.innerHTML='Local save failed. Export JSON to keep your changes. <button data-do="retry" class="border">Retry save</button>';
    warn.hidden=false;
    $('#saved').textContent='Unsaved changes';
    $('#saved').className='bad';
  }
}
function apply(a,label){
  if(same(a,drawing())){modal.close();return;}
  const d=doc();
  d.past.push({a:d.a,label});
  d.future=[];
  d.a=a;
  finish(label.replace(/^add /,'Added ').replace(/^move /,'Moved ').replace(/^remove /,'Removed ').replace(/^restore /,'Restored ').replace(/^edit /,'Edited ').replace(/^rename /,'Renamed '));
}
function travel(undo){
  const d=doc(),from=undo?d.past:d.future,to=undo?d.future:d.past;
  if(!from.length)return;
  const {a,label}=from.pop();
  to.push({a:d.a,label});
  d.a=a;
  finish((undo?'Undid ':'Redid ')+label);
}
function finish(msg){
  doc().changed=time();
  modal.close();
  persist();
  render();
  const a=drawing();
  const r=measure(a),u=state.display;
  const label=msg[0].toUpperCase()+msg.slice(1);
  toast(label+(a.dimensions.length&&!msg.startsWith('Saved version')?' · Gap '+shown(r.min,u)+' to '+shown(r.max,u)+' '+u:''));
}
function openDoc(i){
  state.active=i;
  modal.close();
  persist();render();window.scrollTo(0,0);
}
function create(a,versions=[]){
  openDoc(state.docs.push({...makeDoc(a),versions})-1);
}
function render(){
  const a=drawing(),r=measure(a),u=state.display;
  $('#title').textContent=a.name;
  $('#code').textContent=a.id;
  document.title=a.name+' · Stackline';
  for(const [id,stack,name] of [['undo',doc().past,'Undo'],['redo',doc().future,'Redo']]){
    const b=$('#'+id);
    b.disabled=!stack.length;
    b.title=name+(stack.length?' '+stack.at(-1).label:'');
    b.setAttribute('aria-label',b.title);
  }
  for(const b of $$('#units button'))b.setAttribute('aria-pressed',b.dataset.do===u);
  const n=a.dimensions.length;
  $('#count').textContent=n;
  $('#gap').innerHTML=n?instrument(r,u):'<p class="blank">Add a dimension to calculate the gap.</p>';
  $('#total').textContent=n?shown(r.span,u)+' '+u+' total':'';
  const names=new Set(),dups=new Set();
  for(const d of a.dimensions){if(names.has(d.name))dups.add(d.name);names.add(d.name);}
  $('#rank').innerHTML=n?r.rank.map(({d,i,span})=>{
    const peak=r.rank[0].span;
    return '<button data-do="part" data-i="'+i+'" class="contributor '+(span===peak?'top':'')+'" title="Edit '+esc(d.name)+' ('+esc(d.id)+')"><span>'+esc(d.name)+(dups.has(d.name)?'<small>'+esc(d.id)+'</small>':'')+'</span>'+
      '<span class="bar"><i style="width:'+(peak?100*span/peak:0)+'%"></i></span><strong>'+shown(span,u)+'</strong></button>';
  }).join(''):'<p class="blank">Each part adds its tolerance span to the range.</p>';
  $('#parts').innerHTML=n?a.dimensions.map((d,i)=>{
    const asVal=(v,label,sign=false)=>'<span><em>'+label+'</em>'+(sign&&v>0?'+':'')+esc(v)+'</span>';
    return '<button class="line part" data-do="part" data-i="'+i+'" title="Edit '+esc(d.name)+'"><b>'+esc(d.name)+'<small class="mono">'+esc(d.id)+'</small></b>'+
      '<span class="sig '+(d.direction===1?'':'minus')+'"><i aria-hidden="true">'+(d.direction===1?'+':'−')+'</i>'+(d.direction===1?'Add':'Subtract')+'</span>'+
      asVal(d.nominal,'Nominal')+asVal(d.lower,'Lower',true)+asVal(d.upper,'Upper',true)+asVal(d.unit,'Unit')+icon('edit')+'</button>';
  }).join(''):'<p class="blank">Start with a drawing dimension or <button data-do="import" class="border">Import JSON</button></p>';
  for(const key of ['version','export'])$('[data-do="'+key+'"]').disabled=!n;
}
function popup(title,body,foot='',wide=false){
  $('#message').textContent='';
  modal.className=wide?'wide':'';
  modal.innerHTML='<form novalidate><div class="dialogtop between"><h2 id="dialog-title">'+esc(title)+'</h2><button data-do="close" type="button" aria-label="Close">'+icon('close')+'</button></div>'+
    '<div class="content">'+body+'<p id="error" class="error" role="alert"></p></div>'+(foot?'<div class="footer">'+foot+'</div>':'')+'</form>';
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  const focus=modal.querySelector('[autofocus]')||modal.querySelector('input:not([readonly]),select')||modal.querySelector('button');
  focus.focus({preventScroll:true});
  modal.querySelector('form').onsubmit=e=>{e.preventDefault();};
}
function fail(m){
  $('#error').textContent=m;
  $('#error').scrollIntoView({block:'nearest'});
}
const btn=(action,text,cls='',tag='')=>'<button type="button" data-do="'+action+'" class="'+cls+'">'+(tag?icon(tag):'')+esc(text)+'</button>';
const submit=(text)=>'<button class="primary" type="submit">'+esc(text)+'</button>';
const field=(id,name,v='',attr='',cls='')=>'<div class="'+cls+'"><label for="'+id+'">'+esc(name)+'</label><input id="'+id+'" value="'+esc(v)+'" '+attr+'></div>';
const val=id=>$('#'+id).value;
function formSubmit(callback){
  modal.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    try{callback()}catch(e){fail(e.message)}
  };
}
function assemblyForm(isNew){
  const a=isNew?{id:'assembly-'+(state.docs.length+1),name:''}:drawing();
  popup(isNew?'New assembly':'Edit assembly details',field('aname','Assembly name',a.name,'required autofocus')+field('aid','Assembly ID',a.id,isNew?'required':'readonly'),btn('close','Cancel')+submit(isNew?'Create assembly':'Apply changes'));
  formSubmit(()=>{
    const name=val('aname'),id=val('aid');
    need(hasText(name)&&hasText(id),'Enter an assembly name and ID.');
    if(isNew)create({id,name,dimensions:[]});else apply({...a,name},'rename assembly to '+name);
  });
}
function assemblies(){
  const list=state.docs.map(({a,changed,versions},i)=>'<button type="button" data-do="open" data-i="'+i+'" class="choice '+(i===state.active?'selected':'')+'"><span>'+esc(a.name)+'<small>'+esc(a.id)+' · '+versions.length+' version'+(versions.length===1?'':'s')+'</small><small>'+esc(dateLabel(changed))+'</small></span>'+(i===state.active?'Current':icon('next'))+'</button>').reverse().join('');
  popup('Assemblies on this device','<div class="split">'+btn('new','New assembly','primary','plus')+btn('import','Import JSON','border','import')+'</div>'+list);
}
function nextId(){
  const ids=new Set(drawing().dimensions.map(row=>row.id));
  let i=1;
  while(ids.has('part-'+i))i++;
  return 'part-'+i;
}
function editPart(index,origin){
  const a=drawing(),adding=index===undefined,count=a.dimensions.length;
  const before=measure(a),source=adding?{id:nextId(),name:'',direction:1,unit:'mm',nominal:'',lower:0,upper:0}:a.dimensions[index];
  let unit=source.unit,direction=source.direction;
  const numeric='inputmode="decimal" autocomplete="off" required';
  const deviation=(key,label)=>'<div><label for="'+key+'">'+label+'</label><div class="signed"><button type="button" id="flip-'+key+'" aria-label="Change sign of '+key+' deviation">±</button><input id="'+key+'" value="'+source[key]+'" '+numeric+'></div></div>';
  const group=(id,label,options)=>'<fieldset><legend>'+label+'</legend><div id="'+id+'" class="unitbox">'+options.map(([v,text])=>'<button type="button" data-choice="'+v+'">'+text+'</button>').join('')+'</div></fieldset>';
  const orderCount=count+(adding?1:0);
  const order='<div><label for="position">Position</label><select id="position">'+Array.from({length:orderCount},(_,i)=>'<option value="'+i+'" '+((adding?count:index)===i?'selected':'')+'>'+(i+1)+' of '+orderCount+'</option>').join('')+'</select></div>';
  popup(adding?'Add dimension':'Edit dimension',
    '<div class="split">'+field('part-name','Part name',source.name,adding?'autofocus required':'required','long')+
    field('part-id','Part ID',source.id,adding?'required':'readonly')+'</div>'+
    '<div class="split chooser">'+group('direction','Direction',[[1,'+ Add'],[-1,'− Subtract']])+group('unit','Unit',[['mm','mm'],['µm','µm']])+'</div>'+
    '<div class="split">'+field('nominal','Nominal',source.nominal,numeric+(adding?'':' autofocus'),'long')+order+'</div>'+
    '<div class="split">'+deviation('lower','Lower deviation')+deviation('upper','Upper deviation')+'</div>'+
    '<div id="preview" class="preview" aria-live="polite"></div>',
    (adding?'':btn('remove','Remove','danger','trash'))+btn('close','Cancel')+submit(adding?'Add dimension':'Apply changes'));
  const numberKeys=['nominal','lower','upper'];
  const labels=['Nominal','Lower','Upper'];
  function readNumber(k){
    const s=val(k).trim().replace('−','-');
    const label=labels[numberKeys.indexOf(k)];
    need(/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s),'Enter a number for '+label.toLowerCase()+'. Use a decimal point for fractions.');
    const fraction=(s.split('.')[1]||'').replace(/0+$/,'');
    need(fraction.length<=(unit==='mm'?3:0),label+' must resolve to whole µm. '+(unit==='mm'?'Use at most three decimal places.':'Use an integer.'));
    const n=Number(s);
    micro(n,unit,label);
    return n;
  }
  function candidate(preview=false){
    const id=adding?val('part-id'):source.id,name=val('part-name');
    const [nominal,lower,upper]=numberKeys.map(readNumber);
    const row={id,name:preview&&!hasText(name)?'Unnamed':name,direction,nominal,lower,upper,unit};
    checkedRow(row);
    need(!a.dimensions.some((d,i)=>i!==index&&id===d.id),'This ID is already used. Choose another part ID.');
    const next=[...a.dimensions];
    if(!adding)next.splice(index,1);
    next.splice(Number(val('position')),0,row);
    return {...a,dimensions:next};
  }
  function refresh(){
    for(const button of $$('#unit button'))button.setAttribute('aria-pressed',button.dataset.choice===unit);
    for(const button of $$('#direction button'))button.setAttribute('aria-pressed',Number(button.dataset.choice)===direction);
    const el=$('#preview');
    $('#error').textContent='';
    el.hidden=false;
    if(adding&&!val('nominal')){
      el.textContent='Enter a nominal length to preview the gap.';
      return;
    }
    try{
      const r=measure(candidate(true));
      el.innerHTML='<div class="previewhead"><strong>Gap · '+state.display+'</strong><span>'+condition(r)[0]+'</span></div>'+stats(r,state.display,count?before:null);
    }catch(e){
      el.hidden=true;
      $('#error').textContent=e.message;
    }
  }
  for(const button of $$('#direction button'))button.onclick=()=>{
    direction=Number(button.dataset.choice);
    refresh();
  };
  for(const button of $$('#unit button'))button.onclick=()=>{
    const next=button.dataset.choice;
    if(next===unit)return;
    try{
      const lengths=numberKeys.map(k=>val(k).trim()===''?'':fromMicro(micro(readNumber(k),unit,k),next));
      numberKeys.forEach((k,i)=>$('#'+k).value=lengths[i]);
      unit=next;refresh();
    }catch(e){fail(e.message);}
  };
  for(const key of ['lower','upper'])$('#flip-'+key).onclick=()=>{
    const el=$('#'+key);
    const s=el.value.trim().replace('−','-');
    el.value=s.startsWith('-')?s.slice(1):'-'+s.replace(/^\+/,'');
    el.focus();if(Math.abs(Number(s))===0)el.setSelectionRange(el.value.length-1,el.value.length);
    refresh();
  };
  modal.querySelector('form').oninput=refresh;
  if(!adding)$('[data-do="remove"]').onclick=()=>{
    const next={...a,dimensions:a.dimensions.filter((_,i)=>i!==index)};
    apply(next,'remove '+source.name+' ('+source.id+')');
    const anchor=$$('#parts .part')[Math.min(index,count-2)]||$('[data-do="add"]');
    anchor.focus({preventScroll:true});
  };
  formSubmit(()=>{
    const next=candidate(),pos=Number(val('position')),row=next.dimensions[pos];
    measure(next);
    const diff=['unit','nominal','lower','upper','direction','name'].filter(k=>row[k]!==source[k]);
    const label=adding?'add ':diff.length===0?'move ':diff.length===1?'edit '+diff[0]+' of ':'edit ';
    apply(next,label+row.name+' ('+row.id+')');
    const anchor=origin?.classList.contains('contributor')?$('#rank [data-i="'+pos+'"]'):$$('#parts .part')[pos];
    if(anchor){
      anchor.focus({preventScroll:true});
      if(adding||pos!==index)anchor.scrollIntoView({block:'nearest'});
    }
  });
  refresh();
}
function versionForm(){
  const d=doc(),u=state.display;
  if(!d.a.dimensions.length)return;
  popup('Save version',field('version-name','Version name','Version '+(d.versions.length+1),'required autofocus')+
    '<div class="preview"><strong>'+esc(d.a.name)+' · '+u+'</strong>'+stats(measure(d.a),u)+'</div><p class="meta">Open Compare to review or restore versions. Export Project JSON to take them to another device.</p>',
    btn('close','Cancel')+submit('Save version'));
  $('#version-name').select();
  formSubmit(()=>{
    const name=val('version-name');
    need(hasText(name),'Name this version.');
    need(!d.versions.some(v=>v.name===name),'That version name is in use. Choose a new one.');
    d.versions.push({a:d.a,name,created:time()});
    finish('Saved version “'+name+'”');
  });
}
function partText(d,i){
  if(!d)return 'Absent';
  return '#'+(i+1)+' · '+esc(d.name)+' · '+(d.direction===1?'Add':'Subtract')+' '+d.nominal+' '+d.unit+' · lower '+d.lower+' / upper '+d.upper;
}
function comparison(){
  const d=doc(),u=state.display;
  if(!d.versions.length){
    popup('Compare versions','<p>Save a version of '+esc(d.a.name)+', then try a change to see how the gap shifts.</p>',btn('close','Close')+(d.a.dimensions.length?btn('version','Save version','primary','save'):''));
    return;
  }
  const versions=[...d.versions,{name:'Current',a:d.a}];
  const current=versions.length-1;
  const chooser=(key,title,idx)=>'<div><label for="'+key+'">'+title+'</label><select id="'+key+'">'+versions.map((v,i)=>'<option value="'+i+'" '+(i===idx?'selected':'')+'>'+esc(i===current?v.name:'V'+(i+1)+' · '+v.name)+'</option>').reverse().join('')+'</select></div>';
  popup('Compare versions','<div class="split">'+chooser('version-a','A · Baseline',current-1)+chooser('version-b','B · Compare with',current)+'</div><div id="diff"></div>',btn('close','Close'),true);
  function show(){
    const i=Number(val('version-a')),j=Number(val('version-b'));
    const left=versions[i].a,right=versions[j].a;
    const a=measure(left),b=measure(right);
    const l=new Map(left.dimensions.map((r,k)=>[r.id,[r,k]])),r=new Map(right.dimensions.map((r,k)=>[r.id,[r,k]]));
    const changes=[];
    if(left.name!==right.name)changes.push('<div class="changes"><strong>Assembly name</strong><p>A · '+esc(left.name)+'</p><p>B · '+esc(right.name)+'</p></div>');
    for(const id of new Set([...l.keys(),...r.keys()])){
      const x=l.get(id),y=r.get(id);
      if(same(x,y))continue;
      changes.push('<div class="changes"><strong>'+esc(id)+' · '+(!x?'Added':!y?'Removed':same(x[0],y[0])?'Moved':'Changed')+'</strong><p>A · '+partText(...(x||[]))+'</p><p>B · '+partText(...(y||[]))+'</p></div>');
    }
    const hasA=left.dimensions.length,hasB=right.dimensions.length;
    const reopen=(k,p)=>k===current?'':'<button type="button" class="border" data-do="restore" data-i="'+k+'">Restore '+p+'</button>';
    $('#diff').innerHTML='<div class="comparison note"><b>Gap · '+u+'</b><b>A</b><b>B</b><b>B − A</b></div>'+
      [['min','Minimum'],['n','Nominal'],['max','Maximum'],['span','Span']].map(([k,title])=>'<div class="comparison"><span>'+title+'</span><span>'+(hasA?shown(a[k],u):'—')+'</span><span>'+(hasB?shown(b[k],u):'—')+'</span><span class="delta">'+(hasA&&hasB?signed(b[k]-a[k],u):'—')+'</span></div>').join('')+
      '<p class="meta">A · '+(hasA?condition(a)[0]:'Empty')+' &nbsp; / &nbsp; B · '+(hasB?condition(b)[0]:'Empty')+'</p><br><h3>'+(changes.length?'Drawing changes':'Identical drawings')+'</h3>'+changes.join('')+
      '<div class="versions">'+[i,j].map((k,t)=>'<div><span><strong>'+(t?'B':'A')+' · '+esc(versions[k].name)+'</strong><small>'+esc(k===current?'Working copy':dateLabel(versions[k].created))+'</small></span>'+reopen(k,t?'B':'A')+'</div>').join('')+'</div>';
  }
  $('#version-a').onchange=$('#version-b').onchange=show;
  show();
}
function restoreVersion(i){
  const v=doc().versions[i];
  apply(v.a,'restore '+v.name);
}
function readFileData(raw){
  const data=JSON.parse(raw);
  if(data?.format!=='Stackline project')return {a:loadDrawing(data),versions:[]};
  const a=loadDrawing(data.drawing);
  need(Array.isArray(data.versions),'This project is missing its versions.');
  const versions=data.versions.map((v,i)=>{
    need(hasText(v?.name)&&hasText(v.created)&&Number.isFinite(Date.parse(v.created)),'Invalid version '+(i+1)+'.');
    const row=loadDrawing(v.drawing);
    need(row.id===a.id,'Version '+(i+1)+' belongs to another assembly.');
    return {name:v.name,created:v.created,a:row};
  });
  return {a,versions};
}
function importFile(){
  popup('Import assembly','<p class="meta">Open a drawing as a separate assembly. Your existing assemblies stay saved on this device.</p>'+
    '<div><label for="upload">Drawing or project JSON</label><input id="upload" type="file" accept=".json,application/json"></div><div id="import-detail" hidden class="preview"></div>',
    btn('close','Cancel')+'<button type="submit" class="primary" disabled>Open assembly</button>');
  let received;
  const file=$('#upload'),go=modal.querySelector('[type=submit]'),info=$('#import-detail');
  file.onchange=async()=>{
    const selected=file.files[0];
    received=null;go.disabled=true;
    info.hidden=true;$('#error').textContent='';
    if(!selected)return;
    try{
      const text=await selected.text();
      if(file.files[0]!==selected||!file.isConnected)return;
      const {a,versions}=readFileData(text.replace(/^\uFEFF/,''));
      received={a,versions};
      info.innerHTML='<strong>'+esc(a.name)+' · '+esc(a.id)+'</strong><p>'+a.dimensions.length+' dimensions'+(versions.length?' · '+versions.length+' saved versions':'')+' · '+state.display+'</p>'+stats(measure(a),state.display);
      info.hidden=false;go.disabled=false;
    }catch(e){
      if(file.isConnected&&file.files[0]===selected)fail(e instanceof SyntaxError?'Invalid JSON. Choose a drawing with an assembly ID, name and dimensions.':e.message);
    }
  };
  formSubmit(()=>{if(received)create(received.a,received.versions);});
}
function exportMenu(){
  const a=drawing();
  popup('Export assembly','<p class="meta">'+esc(a.name)+' · '+esc(a.id)+' · '+a.dimensions.length+' dimensions</p>'+
    '<button type="button" class="choice" data-do="json"><span>Editable JSON<small>Current drawing for another device</small></span>'+icon('download')+'</button>'+
    (doc().versions.length?'<button type="button" class="choice" data-do="project"><span>Project JSON<small>Current drawing and all saved versions</small></span>'+icon('download')+'</button>':'')+
    '<button type="button" class="choice" data-do="csv"><span>Spreadsheet CSV<small>Original dimensions with spans and gap results in mm</small></span>'+icon('download')+'</button>');
}
function csv(a){
  const r=measure(a),rows=['assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm'];
  const quote=v=>typeof v==='string'?'"'+v.replaceAll('"','""')+'"':String(v);
  for(const d of a.dimensions){
    rows.push([a.id,a.name,d.id,d.name,d.direction,d.nominal,d.lower,d.upper,d.unit,checkedRow(d).span/1000,r.n/1000,r.min/1000,r.max/1000].map(quote).join(','));
  }
  return rows.join('\r\n')+'\r\n';
}
function download(type){
  const a=drawing(),json=type!=='csv';
  const data=type==='project'?{format:'Stackline project',drawing:a,
    versions:doc().versions.map(v=>({name:v.name,created:v.created,drawing:v.a}))}:a;
  const blob=new Blob([json?JSON.stringify(data,null,2):csv(a)],{type:json?'application/json':'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=a.id.replace(/[\\/:*?"<>|]/g,'-')+(type==='project'?'.stackline.json':'.'+type);
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(!b||b.disabled)return;
  const act=b.dataset.do,i=Number(b.dataset.i);
  switch(act){
    case 'close':modal.close();break;
    case 'files':assemblies();break;
    case 'open':openDoc(i);break;
    case 'new':assemblyForm(true);break;
    case 'rename':assemblyForm(false);break;
    case 'version':versionForm();break;
    case 'compare':comparison();break;
    case 'restore':restoreVersion(i);break;
    case 'import':importFile();break;
    case 'export':exportMenu();break;
    case 'json':case 'project':case 'csv':download(act);break;
    case 'add':editPart();break;
    case 'part':editPart(i,b);break;
    case 'undo':case 'redo':travel(act==='undo');break;
    case 'mm':case 'µm':state.display=act;persist();render();break;
    case 'retry':persist();break;
  }
});
document.addEventListener('keydown',e=>{
  if(modal.open||e.isComposing||!(e.metaKey||e.ctrlKey))return;
  const key=e.key.toLowerCase();
  if(key==='z'||key==='y'){
    e.preventDefault();travel(key==='z'&&!e.shiftKey);
  }
  if(key==='s'&&drawing().dimensions.length){e.preventDefault();versionForm();}
});
render();
persist();
