'use strict';
function createWorkspace({editor,renderGraph,copyToClipboard,show_error,GraphvizOnline}) {
  const $=q=>document.querySelector(q), root=document.documentElement;
  const engine=$('#engine select'), format=$('#format select'), raw=$('#raw input');
  const phone=matchMedia('(max-width:760px)');
  const msg=$('#status');
  const paths={
    code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
    settings:'M3 7h6m4 0h8M3 17h11m4 0h3M9 4h4v6H9zM14 14h4v6h-4z',
    download:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
    folder:'M2 19V5h8l2 3h9v11zM2 12h19',
    share:'M9 8V5h12v12h-3M3 10h12v11H3z',
    search:'M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15 15l6 6',
    note:'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h4',
    close:'M5 5l14 14M5 19 19 5',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    back:'M15 5l-7 7 7 7',forward:'M9 5l7 7-7 7'
  };
  for(const el of document.querySelectorAll('i[data-icon]')) {
    el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[el.dataset.icon]+'"/></svg>';
  }
  const make=(tag,text,cls)=>{
    const el=document.createElement(tag);
    if(text!==undefined) el.textContent=text;
    if(cls) el.className=cls;
    return el;
  };
  let flashId;
  function flash(message){
    clearTimeout(flashId);msg.textContent=message;
    flashId=setTimeout(()=>msg.textContent='',3200);
  }
  const blank=()=>({selected:null,direction:'both',depth:'direct',view:null,trail:[],step:-1});
  let state=blank(),notes=new Map(),nodes=new Map(),edges=[],directed=true;
  let valid=false, loading=false, first=true, isRemote=false, historyPending=false;
  let pendingPosition,resizeTimer,saveTimer,previousSize;
  const key='GraphvizOnline.workspace.'+location.pathname;
  const api={start,render,resize,editing,failed,detach,pan:null,moved};
  const svg=()=>$('#review svg');
  const value=()=>editor.getValue();
  const collapsed=()=>root.classList.contains('editor-collapsed');
  const current=()=>nodes.get(state.selected);
  function toggleEditor(hide) {
    root.classList.toggle('editor-collapsed',hide);
    $('#toggle-btn').setAttribute('aria-pressed',!hide);
    $('#editor-pane').inert=hide;
    editor.resize(true);
    if(!hide) editor.focus(); else editor.blur();
    deferSave();
  }
  $('#toggle-btn').onclick=()=>toggleEditor(!collapsed());
  phone.addEventListener('change',()=>toggleEditor(phone.matches || root.classList.contains('hide-editor-toggle')));
  $('#tools').onclick=()=>$('#tools').setAttribute('aria-expanded',$('#tools').getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',e=>{
    if(!e.target.closest('#options,#tools')||e.target.closest('#download')) $('#tools').setAttribute('aria-expanded','false');
  });
  document.addEventListener('keydown',e=>{
    if(e.target.closest('dialog,input,select,textarea,[contenteditable=true],#editor'))return;
    if(e.key==='Escape'){
      if($('#tools').getAttribute('aria-expanded')==='true')$('#tools').click();
      else if(state.selected!=null)choose(null);
    }else if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();picker(false)}
  });
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  $('#plus').onclick=()=>api.pan?.zoomIn();
  $('#minus').onclick=()=>api.pan?.zoomOut();
  $('#fit').onclick=()=>{api.pan?.resize().fit().center();state.view=null;deferSave()};
  $('#to-svg').onclick=()=>{format.value='svg';raw.checked=false;renderGraph()};
  function cursor(){
    const {row,column}=editor.getCursorPosition();
    $('#location').textContent='Ln '+(row+1)+', Col '+(column+1);
    deferSave();
  }
  editor.selection.on('changeCursor',cursor);
  editor.session.on('changeScrollTop',()=>deferSave());
  editor.session.on('changeScrollLeft',()=>deferSave());
  new ResizeObserver(()=>editor.resize()).observe($('#editor-pane'));
  new ResizeObserver(()=>resize()).observe($('#review'));
  function readView(){
    const p=api.pan;
    if(!p||!svg())return state.view;
    const {width,height,realZoom,viewBox}=p.getSizes();
    const pan=p.getPan();
    if(!realZoom||!width||!height)return state.view;
    return {x:(width/2-pan.x)/(realZoom*viewBox.width),y:(height/2-pan.y)/(realZoom*viewBox.height),zoom:p.getZoom()};
  }
  function applyView(v){
    const p=api.pan;if(!p||!svg())return;
    const {width,height,viewBox}=p.getSizes();
    previousSize={width,height};
    if(!v){p.fit().center();return}
    p.zoom(v.zoom);
    const scale=p.getSizes().realZoom;
    p.pan({x:width/2-v.x*viewBox.width*scale,y:height/2-v.y*viewBox.height*scale});
  }
  function moved(){if(valid && api.pan && !resizeTimer){state.view=readView();deferSave()}}
  function resize(){
    if(!api.pan||!svg())return;
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>{
      resizeTimer=null;
      const p=api.pan;if(!p||!svg())return;
      const v=state.view;
      p.resize();
      const sz=p.getSizes();
      if(!previousSize||sz.width!==previousSize.width||sz.height!==previousSize.height)applyView(v);
    },25);
  }
  function detach(){
    if(api.pan){api.pan.destroy();api.pan=null}
    clearTimeout(resizeTimer);resizeTimer=null;
  }
  function editing(){
    valid=false;
    historyPending=true;
    $('#download').removeAttribute('href');
    $('#review').classList.remove('error');
    if(!loading)deferSave();
  }
  function failed(){
    valid=false;
    $('#download').removeAttribute('href');
    $('#stats').textContent='Check DOT';
    $('#zoom').hidden=true;
    $('#review').classList.remove('working');
    $('#review').classList.add('error');
  }
  function render(graph){
    const all=graph.objects||[], groups=graph._subgraph_cnt||0;
    const items=all.slice(groups);
    const names=new Map(all.map(n=>[n._gvid,n.name]));
    nodes=new Map(items.map(n=>[n.name,{id:n.name,label:n.label && n.label!=='\\N'?n.label:n.name,in:[],out:[]}]));
    directed=graph.directed;
    edges=(graph.edges||[]).map(e=>{
      const a=nodes.get(names.get(e.tail)),b=nodes.get(names.get(e.head));
      a.out.push(b.id);b.in.push(a.id);
      if(!directed && a!==b){a.in.push(b.id);b.out.push(a.id)}
      return {a:a.id,b:b.id,id:e.id,label:e.label||'',title:a.id+(e.tailport?':'+e.tailport:'')+(directed?'->':'--')+b.id+(e.headport?':'+e.headport:'')};
    });
    const labels=new Map();
    for(const n of nodes.values())labels.set(n.label,(labels.get(n.label)||0)+1);
    for(const n of nodes.values()) n.duplicate=labels.get(n.label)>1;
    if(!current()&&state.selected!==null){
      state.selected=null;state.view=null;
      flash('Selected node removed. Saved notes stay in Notes.');
    }
    $('#index').hidden=state.selected!==null;
    $('#inspector').hidden=state.selected===null;
    const graphSVG=svg();
    if(graphSVG){
      for(const el of graphSVG.querySelectorAll('g.node')){
        const id=el.querySelector('title')?.textContent,n=nodes.get(id);
        if(!n)continue;
        n.el=el;
        el.setAttribute('tabindex','0');el.setAttribute('role','button');
        el.setAttribute('aria-label',n.label+' · '+id);
        el.dataset.nodeId=id;
        let at;
        el.addEventListener('pointerdown',e=>{at=[e.clientX,e.clientY]});
        el.addEventListener('click',e=>{
          if(e.target.closest('a')&&(e.ctrlKey||e.metaKey))return;
          e.preventDefault();
          if(at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])>6)return;
          choose(id);
        });
        el.addEventListener('keydown',e=>{
          if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(id)}
        });
      }
      const byId=new Map(edges.filter(e=>e.id).map(e=>[e.id,e]));
      const byTitle=new Map();
      for(const e of edges){
        if(!byTitle.has(e.title))byTitle.set(e.title,[]);
        byTitle.get(e.title).push(e);
      }
      for(const el of graphSVG.querySelectorAll('g.edge')){
        const title=el.querySelector('title')?.textContent;
        const e=byId.get(el.id)||byTitle.get(title)?.shift();
        if(e)e.el=el;
      }
    }
    $('#stats').textContent=nodes.size+' nodes · '+edges.length+' edges';
    $('#filename').textContent=(graph.name||'graph')+'.dot';
    $('#zoom').hidden=!graphSVG;
    $('#to-svg').hidden=!!graphSVG;
    valid=true;
    showPanel();
    if(graphSVG){api.pan.resize();applyView(state.view)}
    if(pendingPosition){
      editor.moveCursorTo(pendingPosition.row,pendingPosition.column);
      editor.clearSelection();
      editor.session.setScrollTop(pendingPosition.top||0);
      editor.session.setScrollLeft(pendingPosition.left||0);
      pendingPosition=null;
    }
    writeHistory();
    first=false;
    deferSave();
  }
  function trace(side){
    const distances=new Map(), start=current();
    if(!start)return distances;
    const queue=[start.id];
    for(let i=0;i<queue.length;i++){
      const id=queue[i],hop=(distances.get(id)||0)+1;
      for(const next of nodes.get(id)[side]){
        if(next===start.id||distances.has(next))continue;
        distances.set(next,hop);
        if(state.depth==='all')queue.push(next);
      }
    }
    return distances;
  }
  function color(el,active,up,down){
    if(!el)return;
    el.classList.remove('active','up','down','loop','unrelated');
    if(!current())return;
    el.classList.add(active?'active':up&&down?'loop':up?'up':down?'down':'unrelated');
  }
  function annotate(n){
    if(!n.el)return;
    n.el.querySelector('.marker')?.remove();
    if(!notes.has(n.id))return;
    const r=n.el.getBBox(), marker=document.createElementNS('http://www.w3.org/2000/svg','circle');
    marker.setAttribute('class','marker');
    marker.setAttribute('cx',r.x+r.width*.88);marker.setAttribute('cy',r.y+4);marker.setAttribute('r',4.3);
    n.el.append(marker);
  }
  function traceView(){
    const up=trace('in'),down=trace('out'),id=state.selected;
    const seeUp=state.direction!=='down',seeDown=state.direction!=='up';
    for(const n of nodes.values()){
      color(n.el,n.id===id,seeUp&&up.has(n.id),seeDown&&down.has(n.id));
      n.el?.setAttribute('aria-pressed',String(n.id===id));
    }
    for(const e of edges){
      const within=(end,set)=>end===id||(state.depth==='all'&&set.has(end));
      color(e.el,false,seeUp&&(within(e.b,up)||!directed&&within(e.a,up)),seeDown&&(within(e.a,down)||!directed&&within(e.b,down)));
    }
    if(!current())return;
    $('#depth').value=state.depth;
    for(const b of document.querySelectorAll('[data-direction]'))b.setAttribute('aria-pressed',b.dataset.direction===state.direction);
    const lists=$('#lists');lists.replaceChildren();
    for(const [side,set,show,title] of [['up',up,seeUp,'Upstream'],['down',down,seeDown,'Downstream']]){
      if(!show)continue;
      const pane=make('div',undefined,side);
      pane.append(make('strong',title+' · '+set.size));
      if(!set.size)pane.append(make('p','No '+title.toLowerCase()+' nodes'));
      for(const [key,hop] of set){
        const cycle=up.has(key)&&down.has(key)&&directed;
        const b=nodeButton(key);
        if(cycle||hop>1)b.append(make('small',cycle?'↻ Loop':hop+' hops'));
        pane.append(b);
      }
      if(current().out.includes(id))pane.append(make('p','↻ Self-loop'));
      lists.append(pane);
    }
    lists.scrollTop=0;
  }
  function nodeButton(id){
    const n=nodes.get(id);
    const b=make('button',undefined,'jump'),label=make('div');
    label.append(make('span',n?.label||id));
    if(n?.label!==id)label.append(make('code',n?id:'Removed node'));
    b.append(label);b.title=id;
    b.onclick=()=>{if($('#picker').open)$('#picker').close();choose(id)};
    return b;
  }
  function showIndex(){
    const table=$('#index');
    table.replaceChildren();
    const row=(cells,n)=>{
      const el=make(n?'button':'div',undefined,'index-row');
      cells.forEach((cell,i)=>el.append(make(n&&i===1?'code':'span',cell)));
      if(n){el.onclick=()=>choose(n.id);el.title=n.id}
      table.append(el);
    };
    row(['Node','DOT ID','In','Out','Note']);
    for(const n of nodes.values())row([n.label,n.id,n.in.length,n.out.length,notes.get(n.id)||'—'],n);
    if(!nodes.size)table.append(make('p','Add a node in the DOT editor.'));
  }
  function showPanel(){
    const id=state.selected,n=current(),open=id!==null;
    $('#index').hidden=open;
    $('#inspector').hidden=!open;
    $('#note-count').textContent=notes.size;
    for(const item of nodes.values())annotate(item);
    traceView();
    if(!open){showIndex();return}
    $('#identity').replaceChildren(make('strong',n?n.label:'Removed node'),make('code',id));
    $('#identity').title=id;
    $('#relations').hidden=!n;
    $('#back').disabled=state.step<1;
    $('#forward').disabled=state.step>=state.trail.length-1;
    $('#note').value=notes.get(id)||'';
    $('#saved').textContent=notes.has(id)?'Saved':'';
    $('#remove').hidden=!notes.has(id);
    $('#inspector').scrollTop=0;
  }
  function choose(id,record=true){
    if(phone.matches&&!collapsed())toggleEditor(true);
    state.selected=id;
    if(record&&id!==null&&state.trail[state.step]!==id){
      state.trail=state.trail.slice(0,state.step+1);
      state.trail.push(id);state.step=state.trail.length-1;
    }
    showPanel();
    if(id===null){state.view=null;api.pan?.fit().center()}
    else if(current()?.el && api.pan){
      const node=current().el.getBoundingClientRect(),r=svg().getBoundingClientRect();
      if(phone.matches && node.height<25 && node.height>0){
        api.pan.zoomAtPoint(Math.min(2.4,api.pan.getZoom()*29/node.height),{x:node.left+node.width/2-r.left,y:node.top+node.height/2-r.top});
        api.pan.panBy({x:r.left+r.width/2-node.left-node.width/2,y:r.top+r.height/2-node.top-node.height/2});
      }else
      if(node.left<r.left||node.right>r.right||node.top<r.top||node.bottom>r.bottom){
        api.pan.panBy({x:r.left+r.width/2-node.left-node.width/2,y:r.top+r.height/2-node.top-node.height/2});
      }
    }
    deferSave();
  }
  $('#back').onclick=()=>choose(state.trail[--state.step],false);
  $('#forward').onclick=()=>choose(state.trail[++state.step],false);
  $('#clear').onclick=()=>choose(null);
  $('#depth').onchange=e=>{state.depth=e.target.value;traceView();deferSave()};
  for(const b of document.querySelectorAll('[data-direction]'))b.onclick=()=>{
    state.direction=b.dataset.direction;traceView();deferSave();
  };
  function saveNote(){
    const id=state.selected,content=$('#note').value;
    if(id===null)return;
    if(content.trim())notes.set(id,content);else notes.delete(id);
    if(current())annotate(current());
    $('#note-count').textContent=notes.size;
    $('#remove').hidden=!notes.has(id);
    const ok=save();
    $('#saved').textContent=ok?(notes.has(id)?'Saved':''):'In memory';
  }
  $('#note').oninput=saveNote;
  $('#note').onfocus=()=>{if(phone.matches)setTimeout(()=>$('#note').scrollIntoView({block:'nearest'}),160)};
  $('#save').onclick=()=>{saveNote();flash(notes.has(state.selected)?'Note saved for '+state.selected:'Note cleared')};
  $('#remove').onclick=()=>{
    $('#note').value='';saveNote();
    if(!current())choose(null);
    flash('Note deleted');
  };
  function picker(onlyNotes){
    $('#picker-heading').textContent=onlyNotes?'Notes':'Find node';
    const query=$('#query');
    query.value='';
    query.oninput=()=>{
      const term=query.value.toLowerCase().trim(),matches=$('#matches');matches.replaceChildren();
      const ids=onlyNotes?notes.keys():nodes.keys();
      for(const id of ids){
        const note=notes.get(id)||'';
        if(![id,nodes.get(id)?.label||'',note].join(' ').toLowerCase().includes(term))continue;
        const b=nodeButton(id);
        if(note)b.append(make('small',note));
        matches.append(b);
      }
      if(!matches.children.length)matches.append(make('p',term?'No matches':onlyNotes?'Select a node to write your first note.':'No nodes'));
    };
    query.onkeydown=e=>{if(e.key==='Enter')$('#matches button')?.click()};
    query.oninput();$('#picker').showModal();query.focus();
  }
  $('#choose').onclick=()=>picker(false);
  $('#notes-open').onclick=()=>picker(true);
  function snapshot(){
    const {row,column}=editor.getCursorPosition();
    return {version:1,dot:value(),notes:Object.fromEntries(notes),
      engine:engine.value,format:format.value,raw:raw.checked,
      ...state,view:readView(),editor:{row,column,top:editor.session.getScrollTop(),left:editor.session.getScrollLeft(),collapsed:collapsed()}};
  }
  function save(){
    if(first||loading)return false;
    const data=snapshot();
    try{
      history.replaceState({...history.state,workspace:data},'');
      if(!isRemote)localStorage.setItem(key,JSON.stringify(data));
      return true;
    }catch(e){return false}
  }
  function deferSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,130)}
  addEventListener('pagehide',save);
  function writeHistory(){
    const event=new Event('updateState',{cancelable:true});
    GraphvizOnline.dispatchEvent(event);
    if(event.defaultPrevented)return;
    const url=new URL(location.href);
    const content=encodeURIComponent(value());
    for(const q of ['raw','compressed','url'])url.searchParams.delete(q);
    url.searchParams.set('engine',engine.value);
    if(format.value==='svg')url.searchParams.delete('format');else url.searchParams.set('format',format.value);
    url.hash=content;
    const method=!first&&historyPending?'pushState':'replaceState';
    history[method]({content,engine:engine.value,workspace:snapshot(),remote:isRemote},'',url);
    historyPending=false;
  }
  function validate(data){
    if(!data||data.version!==1||typeof data.dot!=='string'||!data.notes||typeof data.notes!=='object'||Array.isArray(data.notes)||
      Object.values(data.notes).some(x=>typeof x!=='string')||
      data.selected!=null&&typeof data.selected!=='string'||
      !['both','up','down'].includes(data.direction)||!['all','direct'].includes(data.depth)||
      data.view&&(![data.view.x,data.view.y,data.view.zoom].every(Number.isFinite)||data.view.zoom<=0)||
      ![...engine.options].some(o=>o.value===data.engine)||![...format.options].some(o=>o.value===data.format))
      throw new Error('Choose a Graphviz workspace JSON file.');
    return data;
  }
  function load(data){
    validate(data);
    loading=true;
    notes=new Map(Object.entries(data.notes));
    const {selected,direction,depth,view,trail,step}=data;
    state={...blank(),selected:selected??null,direction,depth,view};
    if(Array.isArray(trail)&&trail.every(id=>typeof id==='string')&&Number.isInteger(step)&&step>=-1&&step<trail.length){state.trail=trail;state.step=step}
    engine.value=data.engine;format.value=data.format;raw.checked=!!data.raw;
    pendingPosition=Number.isInteger(data.editor?.row)&&Number.isInteger(data.editor?.column)?data.editor:null;
    toggleEditor(phone.matches||root.classList.contains('hide-editor-toggle')||!!data.editor?.collapsed);
    editor.session.setValue(data.dot);
    loading=false;historyPending=false;
    renderGraph();
  }
  function start(params){
    toggleEditor(phone.matches||collapsed());
    cursor();
    try {
      isRemote=params.has('url')||params.has('raw')||params.has('compressed')||location.hash.length>1;
      if(history.state?.workspace){
        isRemote=!!history.state.remote;
        load(history.state.workspace);
      }else if(params.has('raw'))editor.session.setValueAndRenderGraphImmediately(params.get('raw'));
      else if(params.has('compressed'))editor.session.setValueAndRenderGraphImmediately(LZString.decompressFromEncodedURIComponent(params.get('compressed')));
      else if(params.has('url')){
        fetch(params.get('url')).then(async r=>{if(!r.ok)throw Error(r.statusText);return r.text()}).then(s=>editor.session.setValueAndRenderGraphImmediately(s)).catch(show_error);
      }else if(location.hash.startsWith('#workspace=')){
        load(JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(11))));
      }else if(location.hash.length>1)editor.session.setValueAndRenderGraphImmediately(decodeURIComponent(location.hash.slice(1)));
      else{
        let data;
        try{if(!location.search)data=JSON.parse(localStorage.getItem(key))}catch{}
        if(data)load(data);else renderGraph();
      }
    }catch(err){flash('Could not open workspace');renderGraph()}
  }
  window.onpopstate=e=>{
    if(e.state?.workspace){isRemote=!!e.state.remote;load(e.state.workspace)}
    else if(e.state?.content)editor.session.setValueAndRenderGraphImmediately(decodeURIComponent(e.state.content));
    else if(location.hash)start(new URLSearchParams(location.search));
  };
  const share=$('#sharing'),link=$('#shareurl');
  let mode='workspace',exportData;
  function shareMode(next){
    mode=next;
    const withNotes=mode==='workspace',url=new URL(location.href);
    for(const q of ['raw','compressed','url'])url.searchParams.delete(q);
    url.searchParams.set('engine',exportData.engine);
    if(withNotes){
      url.searchParams.delete('presentation');
      url.hash='workspace='+LZString.compressToEncodedURIComponent(JSON.stringify(exportData));
    }else{
      url.hash='';
      url.searchParams.set('compressed',LZString.compressToEncodedURIComponent(exportData.dot));
    }
    link.value=url.href;
    $('#copy').textContent='Copy link';
    $('#summary').textContent=withNotes?'Includes DOT, '+notes.size+' note'+(notes.size===1?'':'s')+' and your reading position. To transfer offline, download the file and choose Open on the other device.':'Includes the DOT source and layout engine.';
    $('#export span').textContent=withNotes?'Download workspace (.json)':'Download DOT (.dot)';
    $('#shorten').hidden=withNotes;
    $('#notice').textContent='';
    for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode);
  }
  $('#share').onclick=()=>{exportData=snapshot();shareMode('workspace');share.showModal()};
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>shareMode(b.dataset.mode);
  $('#copy').onclick=async()=>{
    link.select();
    let done=false;
    try{await navigator.clipboard.writeText(link.value);done=true}catch{done=copyToClipboard(link.value)}
    $('#copy').textContent=done?'Copied':'Select link';if(!done){link.focus();link.select()}
  };
  $('#shorten').onclick=async()=>{
    const original=link.value;
    try{
      const url='https://is.gd/create.php?'+new URLSearchParams({format:'simple',url:original});
      const r=await fetch('https://api.allorigins.win/get?url='+encodeURIComponent(url));
      const data=await r.json();
      if(!data.contents.startsWith('https://is.gd/'))throw Error();
      if(link.value===original)link.value=data.contents;
    }catch{if(link.value===original)$('#notice').textContent='Short link unavailable. The local link is ready to copy.'}
  };
  $('#export').onclick=()=>{
    const a=make('a'),ws=mode==='workspace';
    a.download=ws?'graphviz-workspace.json':'graph.dot';
    a.href=URL.createObjectURL(new Blob([ws?JSON.stringify(exportData,null,2):exportData.dot],{type:ws?'application/json':'text/plain'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  $('#open-file').onclick=()=>$('#import').click();
  $('#import').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    e.target.value='';
    try{
      const text=await file.text();
      const data=/\.(dot|gv)$/i.test(file.name)?{...snapshot(),...blank(),dot:text,notes:{},engine:'dot',format:'svg',raw:false,editor:null}:validate(JSON.parse(text));
      const viz=await Viz.instance();
      const test=viz.render(data.dot,{format:'json0',engine:data.engine});
      if(test.status!=='success')throw Error();
      isRemote=false;
      load(data);flash('Opened '+file.name);
    }catch{flash('Could not open file. Choose a workspace JSON or a valid DOT file.')}
  };
  return api;
}
