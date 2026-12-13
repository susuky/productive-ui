'use strict';

(function adjustGithubRepositoryUrl(a) {
  if (!(a && location.host.match('^([^.]+)\.github\.io$'))) { return; }
  const ghuser = RegExp.$1;
  const url = new URL(a.href);
  const pathSplit = url.pathname.split('/');
  pathSplit[1] = ghuser;
  url.pathname = pathSplit.join('/');
  a.href = url.href;
})(document.querySelector('#github-link'));

(function (document) {
  const GraphvizOnline = globalThis.GraphvizOnline ?? (globalThis.GraphvizOnline = new EventTarget());

  const editorPaneElement = document.getElementById('editor-pane');
  const reviewElement = document.getElementById('review');
  const toggleBtn = document.getElementById('toggle-btn');
  const splitter = document.getElementById('splitter');

  // Splitter drag and double-click functionality

  splitter.addEventListener('dblclick', (e) => {
    document.documentElement.style.setProperty('--editor-width', `calc(50% - var(--splitter-width))`);
  });
  splitter.addEventListener('mousedown', (e) => {
    document.documentElement.classList.add('splitter-is-dragging');
    // overlay to prevent mouse pointer flickering when dragging the splitter to the left
    const overlayElement = editorPaneElement.appendChild(document.createElement('div'));
    Object.assign(overlayElement.style, { position: 'absolute', inset: 0, zIndex: 10 });
    document.addEventListener('mousemove', handleMouseMoveWhileDraggingSplitter);
    document.addEventListener('mouseup', () => {
      document.documentElement.classList.remove('splitter-is-dragging');
      overlayElement.remove();
      document.removeEventListener('mousemove', handleMouseMoveWhileDraggingSplitter);
      resizeSVG();
    }, { once: true });
    e.preventDefault();
  });

  function handleMouseMoveWhileDraggingSplitter(e) {
    const windowWidth = window.innerWidth;
    const newLeft = e.clientX;
    const percentage = (newLeft / windowWidth) * 100;

    // Limit the splitter to reasonable bounds (10% to 90%)
    if (percentage >= 10 && percentage <= 90) {
      document.documentElement.style.setProperty('--editor-width', `${percentage}%`);
      splitter.setAttribute('aria-valuenow',Math.round(percentage));
    }
  }

  var el_stetus = document.getElementById("status"),
    t_stetus = -1,
    reviewer = document.getElementById("review"),
    scale = window.devicePixelRatio || 1,
    downloadBtn = document.getElementById("download"),
    editor = ace.edit("editor"),
    lastHD = -1,
    worker = null,
    parser = new DOMParser(),
    showError = null,
    formatEl = document.querySelector("#format select"),
    engineEl = document.querySelector("#engine select"),
    rawEl = document.querySelector("#raw input"),
    shareEl = document.querySelector("#share"),
    shareURLEl = document.querySelector("#shareurl"),
    errorEl = document.querySelector("#error");

  function svgXmlToImage(svgXml, callback) {
    var pngImage = new Image(), svgImage = new Image();

    svgImage.onload = function () {
      var canvas = document.createElement("canvas");
      canvas.width = svgImage.width * scale;
      canvas.height = svgImage.height * scale;

      var context = canvas.getContext("2d");
      context.drawImage(svgImage, 0, 0, canvas.width, canvas.height);

      pngImage.src = canvas.toDataURL("image/png");
      pngImage.width = svgImage.width;
      pngImage.height = svgImage.height;

      if (callback !== undefined) {
        callback(null, pngImage);
      }
    }

    svgImage.onerror = function (e) {
      if (callback !== undefined) {
        callback(e);
      }
    }
    svgImage.src = svgXml;
  }


  function mountPanZoom(svg) {
    return svgPanZoom(svg, {
      minZoom: .08, maxZoom: 100, zoomScaleSensitivity:.25, fit:true, center:true,
      onPan:updateView, onZoom:updateView,
        customEventsHandler: {
          haltEventListeners: ['touchstart', 'touchend', 'touchmove', 'touchleave', 'touchcancel']
          , init: function (options) {
            var instance = options.instance
              , initialScale = 1
              , pannedX = 0
              , pannedY = 0
              , clientX = 0
              , clientY = 0
            // Init Hammer
            // Listen only for pointer and touch events
            this.hammer = Hammer(options.svgElement, {
              inputClass: Hammer.SUPPORT_POINTER_EVENTS ? Hammer.PointerEventInput : Hammer.TouchInput
            })
            // Enable pinch
            this.hammer.get('pinch').set({ enable: true })
            // Handle double tap
            this.hammer.on('doubletap', function (ev) {
              instance.zoomIn()
            })
            // Handle pan
            this.hammer.on('panstart panmove', function (ev) {
              // On pan start reset panned variables
              if (ev.type === 'panstart') {
                pannedX = 0
                pannedY = 0
              }
              // Pan only the difference
              instance.panBy({ x: ev.deltaX - pannedX, y: ev.deltaY - pannedY })
              pannedX = ev.deltaX
              pannedY = ev.deltaY
            })
            // Handle pinch
            this.hammer.on('pinchstart pinchmove', function (ev) {
              // On pinch start remember initial zoom
              if (ev.type === 'pinchstart') {
                ({x: clientX, y: clientY } = options.svgElement.getBoundingClientRect());
                initialScale = instance.getZoom()
              }
              instance.zoomAtPoint(initialScale * ev.scale, {
                x: ev.center.x - clientX,
                y: ev.center.y - clientY,
              });
            })
            // Prevent moving the page on some devices when panning over SVG
            options.svgElement.addEventListener('touchmove', function (e) { e.preventDefault(); });
          }
          , destroy: function () {
            this.hammer.destroy()
          }
        },

    });
  }
  const $ = id=>document.getElementById(id);
  const root=document.documentElement, params=new URLSearchParams(location.search);
  const small=matchMedia('(max-width:900px)'), presented=params.has('presentation');
  const storeKey='GraphvizOnline:'+location.pathname;
  const exhibit=editor.getValue(), vizPromise=Viz.instance();
  const initial=()=>({dot:exhibit,engine:'dot',format:'svg',raw:false,notes:{},selected:null,trail:[],index:-1,deep:false,filter:'both',camera:null});
  let state=initial(), model, nodes=new Map(), edges=[], pan, frame, frameChange=0, busy=false, ready=false, renderNo=0, startNew=true;
  let notes=new Map(), undo=new Map(), saved=true, pickNotes=false, restoring=false;
  const note=$('note'), inspector=$('inspector');
  const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
  const write=(id,value)=>$(id).textContent=value;
  function create(tag,text,className){
    const el=document.createElement(tag); el.textContent=text;
    if(className)el.className=className; return el;
  }
  function historyState(push=false) {
    if (!ready || restoring) return;
    const url=new URL(location.href);
    for(const key of ['url','compressed','raw','workspace'])url.searchParams.delete(key);
    url.searchParams.set('engine',state.engine);
    if(state.format!=='svg')url.searchParams.set('format',state.format);else url.searchParams.delete('format');
    url.hash=encodeURIComponent(state.dot);
    const e=new Event('updateState',{cancelable:true});
    if(GraphvizOnline.dispatchEvent(e))history[push?'pushState':'replaceState']({content:url.hash.slice(1),engine:state.engine,selected:state.selected,index:state.index},'',url);
  }
  function snapshot(){
    return {...state,dot:editor.getValue(),notes:Object.fromEntries(notes),cursor:editor.getCursorPosition(),scrollTop:editor.session.getScrollTop()};
  }
  function persist(){
    if(!ready||restoring)return;
    try{localStorage.setItem(storeKey,JSON.stringify(snapshot()));saved=true}
    catch{saved=false}
    $('retry').hidden=saved;
    write('saved',saved?(notes.has(state.selected)?'Saved locally':''):'Unsaved');
    $('saved').style.color=saved?'':'#a32322';
  }
  $('retry').onclick=persist;
  function status(msg,error=false){write('status',msg);$('status').classList.toggle('error',error)}
  function show_error(err){
    errorEl.hidden=false;errorEl.textContent=err.message||String(err);
    status('Check DOT',true);downloadBtn.removeAttribute('href');
  }
  function toggleEditor(open){
    root.classList.toggle('editor-collapsed',!open);pressed(toggleBtn,open);editor.resize(true);
    if(open)editor.focus();else editor.blur();
    hideSettings();
  }
  toggleBtn.onclick=()=>toggleEditor(root.classList.contains('editor-collapsed'));
  $('hideEditor').onclick=()=>toggleEditor(false);
  small.onchange=()=>toggleEditor(!small.matches&&!presented);
  function hideSettings(){$('settings').setAttribute('aria-expanded','false')}
  $('settings').onclick=()=>$('settings').setAttribute('aria-expanded',$('settings').getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',e=>{if(!e.target.closest('#settings,#settingsPane'))hideSettings()});
  splitter.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    const pct=Math.min(90,Math.max(10,Math.round(editorPaneElement.offsetWidth/innerWidth*100)+(e.key==='ArrowLeft'?-3:3)));
    root.style.setProperty('--editor-width',pct+'%');splitter.setAttribute('aria-valuenow',pct);
  };
  new ResizeObserver(()=>editor.resize(true)).observe(editorPaneElement);

  // Store the graph point at the center of the viewport in Graphviz units.
  function updateView(){
    if(!pan||busy||restoring)return;
    const {width,height,realZoom}=pan.getSizes(),where=pan.getPan();
    const z=pan.getZoom();
    write('percent',Math.round(z*100)+'%');
    state.camera={x:(width/2-where.x)/realZoom,y:(height/2-where.y)/realZoom,scale:realZoom};
    clearTimeout(frameChange);frameChange=setTimeout(persist,120);
  }
  function moveTo(x,y){
    const {width,height,realZoom}=pan.getSizes();
    pan.pan({x:width/2-x*realZoom,y:height/2-y*realZoom});
  }
  function centerSelected(onlyIfClipped=false){
    const g=nodes.get(state.selected)?.mark;
    if(!pan||!g)return;
    const r=g.getBBox(),m=g.closest('.graph').transform.baseVal.consolidate().matrix;
    const pt=new DOMPoint(r.x+r.width/2,r.y+r.height/2).matrixTransform(m);
    const size=pan.getSizes(),s=size.realZoom,offset=pan.getPan();
    const x=pt.x*s+offset.x,y=pt.y*s+offset.y;
    if(!onlyIfClipped||Math.min(x,size.width-x)<s*r.width/2+4||Math.min(y,size.height-y)<s*r.height/2+4)moveTo(pt.x,pt.y);
  }
  function place(camera,newSize=false) {
    if(!pan)return;
    busy=true;
    if(newSize)pan.resize();
    pan.fit().center();
    const size=pan.getSizes();
    if(camera?.scale>0){
      pan.zoom(pan.getZoom()*camera.scale/size.realZoom);
      moveTo(camera.x,camera.y);
    } else if(state.selected!==null && size.realZoom<.96 && size.width<590){
      const initialScale=Math.min(.96,size.width/373,size.height/173);
      pan.zoom(pan.getZoom()*initialScale/size.realZoom);centerSelected();
      pan.panBy({x:-size.width*.138,y:-Math.min(25,size.height*.17)});
    }
    busy=false;updateView();
  }
  function resizeSVG(){
    if(!pan||busy||restoring)return;
    const {width,height}=pan.getSizes();
    if(Math.abs(width-reviewer.clientWidth)<1&&Math.abs(height-reviewer.clientHeight)<1)return;
    const camera=state.camera;
    place(camera,true);
    centerSelected(true);
  }
  new ResizeObserver(resizeSVG).observe(reviewer);
  $('minus').onclick=()=>pan?.zoomOut();$('plus').onclick=()=>pan?.zoomIn();
  $('percent').onclick=$('fit').onclick=()=>{if(pan)pan.fit().center()};
  $('locate').onclick=()=>centerSelected();
  window.addEventListener('pagehide',persist);

  function graphModel(data,svg){
    model=data;nodes=new Map();
    const objects=data.objects||[],clusters=objects.slice(0,data._subgraph_cnt||0);
    for(const obj of objects.slice(clusters.length)){
      const group=clusters.filter(c=>c.nodes?.includes(obj._gvid)&&c.name.startsWith('cluster')).at(-1);
      const label=obj.label&&obj.label!=='\\N'?obj.label:obj.name;
      nodes.set(obj.name,{id:obj.name,label,group:group?.label||'',incoming:[],outgoing:[]});
    }
    const routes=new Map();
    edges=(data.edges||[]).map(edge=>{
      const a=objects[edge.tail].name,b=objects[edge.head].name;
      const row={a,b,label:edge.label||''};
      nodes.get(a).outgoing.push(row);nodes.get(b).incoming.push(row);
      if(!data.directed&&a!==b){nodes.get(b).outgoing.push(row);nodes.get(a).incoming.push(row)}
      const key=a+(edge.tailport?':'+edge.tailport:'')+(data.directed?'->':'--')+b+(edge.headport?':'+edge.headport:'');
      if(!routes.has(key))routes.set(key,[]);
      routes.get(key).push(row);return row;
    });
    for(const g of svg?.querySelectorAll('g.edge')||[]){
      const r=routes.get(g.querySelector('title')?.textContent)?.shift();if(r)r.mark=g;
    }
    let point;
    for(const g of svg?.querySelectorAll('g.node')||[]){
      const id=g.querySelector('title')?.textContent,n=nodes.get(id);if(!n)continue;
      n.mark=g;
      g.addEventListener('focus',()=>{if(!g.matches(':focus-visible')||!pan)return;const r=g.getBoundingClientRect(),canvas=reviewer.getBoundingClientRect();if(r.left<canvas.left||r.right>canvas.right||r.top<canvas.top||r.bottom>canvas.bottom)pan.panBy({x:canvas.left+canvas.width/2-r.left-r.width/2,y:canvas.top+canvas.height/2-r.top-r.height/2})});
      const display=[...g.querySelectorAll('text')].map(t=>t.textContent).join(' ');
      if(display)n.label=display;
      g.setAttribute('tabindex',0);g.setAttribute('role','button');
      g.onpointerdown=e=>point=[e.clientX,e.clientY];
      g.onclick=e=>{
        if(e.target.closest('a'))return;
        if(!point||Math.hypot(e.clientX-point[0],e.clientY-point[1])<6)select(id);
      };
      g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(id)}};
    }
    write('stats',nodes.size+' nodes  ·  '+edges.length+' edges');
    write('filename',(data.name||'graph')+'.dot');
  }
  function explore(dir){
    const from=state.selected,queue=[{id:from,depth:0}],seen=new Set([from]),rows=[],links=new Set();
    for(const item of queue){
      for(const edge of nodes.get(item.id)?.[dir]||[]){
        links.add(edge);
        const id=edge.a===item.id?edge.b:edge.a;
        if(state.deep&&seen.has(id))continue;
        const row={id,depth:item.depth+1,label:edge.label};
        rows.push(row);seen.add(id);if(state.deep)queue.push(row);
      }
    }
    return {rows,links,seen};
  }
  function badges(){
    write('count',notes.size);
    for(const n of nodes.values()){
      if(!n.mark)continue;
      const hasNote=notes.has(n.id);
      n.mark.setAttribute('aria-label',[n.label,n.group,n.id,hasNote?'Has note':''].filter(Boolean).join(', '));
      const old=n.mark.querySelector('.badge');
      if(!hasNote)old?.remove();
      if(hasNote&&!old){
        const b=n.mark.getBBox(),mark=document.createElementNS('http://www.w3.org/2000/svg','circle');
        mark.setAttribute('class','badge');mark.setAttribute('cx',b.x+.86*b.width);mark.setAttribute('cy',b.y+.12*b.height);mark.setAttribute('r',4.5);
        n.mark.append(mark);
      }
    }
    $('clear').disabled=!notes.has(state.selected);
    $('undo').disabled=!undo.get(state.selected)?.length;
  }
  function rowButton(n,tag='',preview){
    const button=create('button','','item'),name=create('span','');
    name.append(create('b',n.label),create('code',n.id));
    if(preview!==undefined)name.append(create('span',preview,'preview'));
    button.append(name);
    if(tag)button.append(create('small',tag));
    button.onclick=()=>{$('picker').close();select(n.id,true)};
    return button;
  }
  function showLinks(dir,list,all,other){
    const rows=all.rows;
    list.replaceChildren();
    $(dir).querySelector('span').textContent=rows.length;
    pressed($(dir),state.filter===dir);
    $(dir).title='Highlight '+dir+' paths';
    for(const row of rows){
      const n=nodes.get(row.id);
      const tags=[n.label!==n.id&&[...nodes.values()].some(m=>n.id!==m.id&&n.label===m.label)?n.group:'',row.label,state.deep&&row.depth>1?row.depth+' steps':'',other.seen.has(n.id)&&model.directed?'↻ Loop':''];
      list.append(rowButton(n,tags.filter(Boolean).join(' · ')));
    }
    if(!rows.length)list.append(create('div','None','empty'));
  }
  function details(){
    const n=nodes.get(state.selected),up=explore('incoming'),down=explore('outgoing');
    const active=!!n;
    inspector.hidden=!active;
    const css=(g,a,b)=>{
      if(!g)return;
      g.classList.toggle('up',active&&a&&state.filter!=='outgoing');
      g.classList.toggle('down',active&&b&&state.filter!=='incoming');
      g.classList.toggle('both',active&&a&&b&&state.filter==='both');
    };
    for(const row of nodes.values()){
      if(!row.mark)continue;
      css(row.mark,up.seen.has(row.id),down.seen.has(row.id));
      row.mark.classList.toggle('chosen',row.id===state.selected);
      pressed(row.mark,row.id===state.selected);
    }
    for(const e of edges)css(e.mark,up.links.has(e),down.links.has(e));
    badges();
    if(!n)return;
    write('label',n.label);write('nodeId',n.id);write('cluster',n.group);
    $('locate').title='Center '+n.label+' · '+n.id;
    $('back').disabled=state.index<=0;$('forward').disabled=state.index>=state.trail.length-1;
    pressed($('direct'),!state.deep);pressed($('all'),state.deep);
    showLinks('incoming',$('before'),up,down);showLinks('outgoing',$('after'),down,up);
    note.setAttribute('aria-label','Node note for '+n.id);
    note.placeholder='Write a note for '+n.id+'…';
    const body=notes.get(n.id)||'';if(note.value!==body)note.value=body;
    write('saved',saved?(body?'Saved locally':''):'Unsaved');
  }
  function select(id,focus=false,push=true){
    const changed=state.selected!==id;
    if(id!==null&&push&&state.trail[state.index]!==id){
      state.trail=state.trail.slice(0,state.index+1);state.index=state.trail.push(id)-1;
    }
    state.selected=id;details();$('details').scrollTop=0;
    if(focus||changed)centerSelected(true);
    if(focus&&!inspector.hidden)$('locate').focus({preventScroll:true});
    historyState(changed&&push);persist();
  }
  $('close').onclick=()=>select(null);
  $('back').onclick=()=>select(state.trail[--state.index],true,false);
  $('forward').onclick=()=>select(state.trail[++state.index],true,false);
  for(const dir of ['incoming','outgoing'])$(dir).onclick=()=>{
    state.filter=state.filter===dir?'both':dir;details();persist();
  };
  for(const id of ['direct','all'])$(id).onclick=()=>{state.deep=id==='all';details();persist()};
  $('source').onclick=()=>{
    toggleEditor(true);editor.find(state.selected,{caseSensitive:true,wrap:true,wholeWord:true});editor.focus();
  };
  function remember(){
    const id=state.selected,stack=undo.get(id)||[],value=notes.get(id)||'';
    if(stack.at(-1)!==value)stack.push(value);
    undo.set(id,stack);
  }
  function updateNote(){
    const id=state.selected;
    if(note.value.length)notes.set(id,note.value);else notes.delete(id);
    badges();persist();
  }
  note.onfocus=remember;
  note.oninput=updateNote;
  $('clear').onclick=()=>{remember();note.value='';updateNote()};
  $('undo').onclick=()=>{
    const stack=undo.get(state.selected);
    while(stack.length&&stack.at(-1)===note.value)stack.pop();
    if(stack.length)note.value=stack.pop();
    updateNote();
  };
  function results(){
    const query=$('query').value.toLowerCase();
    const list=$('results');list.replaceChildren();
    const ids=pickNotes?[...notes.keys()]:[...nodes.keys()];
    for(const id of ids){
      const n=nodes.get(id)||{id,label:'Missing node'};
      if(![n.label,id,n.group,notes.get(id)].join(' ').toLowerCase().includes(query))continue;
      const button=rowButton(n,[n.group,notes.has(id)?'● Note':''].filter(Boolean).join(' · '),pickNotes?notes.get(id):undefined);
      if(!nodes.has(id)){button.disabled=true;button.title='Restore this ID in DOT to reconnect the note'}
      list.append(button);
    }
    if(!list.children.length)list.append(create('p',pickNotes&&!notes.size?'Select a node to write its first note.':'No matching nodes.','empty'));
  }
  function picker(onlyNotes){
    pickNotes=onlyNotes;write('pickerTitle',onlyNotes?'Notes':'Find node');
    $('query').value='';results();$('picker').showModal();$('query').focus();
  }
  $('find').onclick=()=>picker(false);$('notes').onclick=()=>picker(true);
  $('query').oninput=results;
  $('query').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('results').querySelector('button:enabled')?.click()};
  for(const btn of document.querySelectorAll('[data-close]'))btn.onclick=()=>btn.closest('dialog').close();
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
    if(e.key==='Escape'){hideSettings();if(small.matches&&!root.classList.contains('editor-collapsed'))toggleEditor(false);else if(!editor.isFocused()&&e.target!==note)select(null);return}
    if(e.target.matches('textarea,input,select')||editor.isFocused())return;
    if(e.key==='/'){e.preventDefault();picker(false)}
  });
  function offer(data,type,name){
    downloadBtn.href='data:'+type+';charset=utf-8,'+encodeURIComponent(data);
    downloadBtn.download='graphviz.'+name;
  }
  async function renderGraph(push=false){
    const serial=++renderNo;
    clearTimeout(lastHD);
    const dot=editor.getValue(),engine=engineEl.value,format=formatEl.value;
    const raw=rawEl.checked&&format==='svg',vector=format==='svg'&&!raw;
    rawEl.disabled=format!=='svg';$('raw').classList.toggle('disabled',rawEl.disabled);
    if(engine!==state.engine)state.camera=null;
    Object.assign(state,{dot,engine,format,raw});
    status('Rendering…');downloadBtn.removeAttribute('href');
    try{
      const viz=await vizPromise;
      if(serial!==renderNo)return;
      const data=viz.render(dot,{engine,format:'json0'});
      if(data.status!=='success')throw data.errors.at(-1);
      const structure=JSON.parse(data.output);
      const rendered=viz.render(dot,{engine,format:format==='png'?'svg':format});
      if(rendered.status!=='success')throw rendered.errors.at(-1);
      const source=rendered.output;
      const svg=vector?document.importNode(parser.parseFromString(source,'image/svg+xml').documentElement,true):null;
      GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput',{detail:{result:svg||rendered}}));
      errorEl.hidden=true;
      busy=true;const incomingCamera=state.camera;
      if(pan){pan.destroy();pan=null}
      reviewer.replaceChildren();
      graphModel(structure,svg);
      if(startNew){
        startNew=false;
        if(!presented&&dot===exhibit){
          const first=[...nodes.values()].find(n=>[...nodes.values()].some(m=>m.id!==n.id&&m.label===n.label));
          if(first){state.selected=first.id;state.trail=[first.id];state.index=0}
        }
      }
      if(state.selected!==null&&!nodes.has(state.selected))state.selected=null;
      state.trail=state.trail.filter(id=>nodes.has(id));
      state.index=Math.min(state.index,state.trail.length-1);
      $('zoom').hidden=!vector;
      offer(source,format==='svg'?'image/svg+xml':format==='json'?'application/json':'text/plain',format);
      if(vector)reviewer.append(svg);
      details();
      busy=false;
      if(vector){
        busy=true;pan=mountPanZoom(svg);busy=false;place(incomingCamera);
      }else if(format==='png'){
        downloadBtn.removeAttribute('href');
        svgXmlToImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source),(err,img)=>{
          if(serial!==renderNo)return;
          if(err){show_error(err);return}
          img.alt='Graphviz';reviewer.append(img);downloadBtn.href=img.src;downloadBtn.download='graphviz.png';
        });
      }else{
        const text=create('div',source);text.id='text';text.tabIndex=0;reviewer.append(text);
      }
      status('Rendered');
      historyState(push);persist();
    }catch(error){busy=false;if(serial===renderNo){show_error(error);persist();console.warn(error)}}
  }
  editor.setTheme('ace/theme/twilight');editor.session.setMode('ace/mode/dot');
  editor.setOptions({wrap:true,fontSize:'13px',showPrintMargin:false,scrollPastEnd:.2});
  editor.renderer.setPadding(10);editor.renderer.setScrollMargin(12,12);
  editor.textInput.getElement().setAttribute('aria-label','DOT source');
  function cursorMoved(){
    const {row,column}=editor.getCursorPosition();
    write('cursor','Ln '+(row+1)+'   Col '+(column+1));
  }
  editor.selection.on('changeCursor',cursorMoved);
  editor.session.on('change',()=>{
    if(restoring)return;
    clearTimeout(lastHD);status('Editing…');persist();lastHD=setTimeout(()=>renderGraph(true),400);
  });
  editor.session.setValueAndRenderGraphImmediately=value=>{editor.session.setValue(value);renderGraph(true)};
  for(const el of [engineEl,formatEl,rawEl])el.onchange=()=>renderGraph(true);
  function valid(s){
    if(!s||typeof s.dot!=='string'||!s.notes||Array.isArray(s.notes)||typeof s.notes!=='object'||
      !Object.values(s.notes).every(t=>typeof t==='string')||
      !Array.isArray(s.trail)||!s.trail.every(t=>typeof t==='string')||
      ![...engineEl.options].some(o=>o.value===s.engine)||![...formatEl.options].some(o=>o.value===s.format))
      throw Error('Choose a Graphviz workspace JSON file or a .dot file.');
    return s;
  }
  async function restore(s,fresh=false){
    restoring=true;busy=true;
    state={...initial(),...s};notes=new Map(Object.entries(state.notes));
    undo.clear();startNew=fresh;
    engineEl.value=state.engine;formatEl.value=state.format;rawEl.checked=state.raw;
    editor.setValue(state.dot,-1);
    if(state.cursor)editor.moveCursorToPosition(state.cursor);
    editor.session.setScrollTop(state.scrollTop||0);
    restoring=false;ready=true;
    await renderGraph();cursorMoved();persist();
  }
  function saveFile(body,name){
    const a=document.createElement('a');
    const url=URL.createObjectURL(new Blob([body],{type:name.endsWith('json')?'application/json':'text/plain'}));
    a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  $('export').onclick=$('fileShare').onclick=()=>saveFile(JSON.stringify(snapshot(),null,2),'graphviz-workspace.json');
  $('dot').onclick=()=>saveFile(editor.getValue(),$('filename').textContent);
  let pending;
  $('import').onclick=()=>$('file').click();
  $('file').onchange=async()=>{
    const file=$('file').files[0];if(!file)return;
    $('file').value='';$('fileError').hidden=true;$('confirm').hidden=true;
    try{
      const content=await file.text();
      const next=/\.(dot|gv)$/i.test(file.name)?{...initial(),dot:content}:valid(JSON.parse(content));
      const test=(await vizPromise).render(next.dot,{format:'json0',engine:next.engine});
      if(test.status!=='success')throw test.errors.at(-1);
      pending=next;
      write('summary',file.name+' · '+JSON.parse(test.output).name+' · '+Object.keys(next.notes).length+' notes'+(next.selected?' · '+next.selected:''));
      $('confirm').hidden=false;$('replace').focus();
    }catch(err){$('fileError').hidden=false;write('fileError','Could not open file. '+err.message)}
  };
  $('replace').onclick=()=>{$('exchange').close();if(small.matches)toggleEditor(false);restore(pending)};
  function link(whole){
    const url=new URL(location.origin+location.pathname);
    if(params.has('presentation'))url.searchParams.set('presentation',params.get('presentation'));
    url.searchParams.set('engine',engineEl.value);
    if(formatEl.value!=='svg')url.searchParams.set('format',formatEl.value);
    const key=whole?'workspace':'compressed';
    url.searchParams.set(key,LZString.compressToEncodedURIComponent(whole?JSON.stringify(snapshot()):editor.getValue()));
    pressed($('whole'),whole);pressed($('plain'),!whole);
    write('scope',whole?'Includes DOT, all notes, the selected node and your current view.':'Includes DOT and layout settings only.');
    shareURLEl.value=url.href;$('copy').lastChild.textContent='Copy link';
  }
  function exchange(files){
    $('files').hidden=!files;$('sharing').hidden=files;
    $('confirm').hidden=$('fileError').hidden=true;
    write('exchangeTitle',files?'Workspace':'Share link');
    if(!files)link(true);
    $('exchange').showModal();
  }
  $('workspace').onclick=()=>exchange(true);
  shareEl.onclick=()=>exchange(false);
  $('whole').onclick=()=>link(true);$('plain').onclick=()=>link(false);
  shareURLEl.onclick=()=>shareURLEl.select();
  $('copy').onclick=async()=>{
    shareURLEl.select();
    try{await navigator.clipboard.writeText(shareURLEl.value);$('copy').lastChild.textContent='Copied'}
    catch{$('copy').lastChild.textContent=document.execCommand('copy')?'Copied':'Select and copy the link'}
  };
  window.onpopstate=e=>{
    if(!e.state?.content)return;
    const dot=decodeURIComponent(e.state.content);
    if(editor.getValue()!==dot||engineEl.value!==e.state.engine){
      restore({...snapshot(),dot,engine:e.state.engine,selected:e.state.selected,index:e.state.index});
    }else{
      state.index=e.state.index;select(e.state.selected,true,false);
    }
  };
  Object.assign(GraphvizOnline,{editor,reviewElement,show_error});
  if(!GraphvizOnline.dispatchEvent(new Event('startup',{cancelable:true})))return;
  if(presented){
    const options=params.get('presentation').split(',');
    if(!options.includes('editable'))root.classList.add('hide-editor-toggle');
    for(const option of options)if(/^(hide|show)-[\w-]+$/.test(option))root.classList.add(option);
  }
  root.classList.add('ready');root.classList.toggle('editor-collapsed',presented||small.matches);
  pressed(toggleBtn,!presented&&!small.matches);editor.resize(true);
  async function boot(){
    let previous;
    try{previous=valid(JSON.parse(localStorage.getItem(storeKey)))}catch{}
    try{
      if(params.has('workspace'))return restore(valid(JSON.parse(LZString.decompressFromEncodedURIComponent(params.get('workspace')))));
      const next=initial();
      if(params.has('raw'))next.dot=params.get('raw');
      else if(params.has('compressed'))next.dot=LZString.decompressFromEncodedURIComponent(params.get('compressed'));
      else if(params.has('url')){
        const response=await fetch(params.get('url'));if(!response.ok)throw Error(await response.text());
        next.dot=await response.text();
      }else if(location.hash.length>1)next.dot=decodeURIComponent(location.hash.slice(1));
      if(!presented&&previous&&(!location.search&&!location.hash||(location.hash&&previous.dot===next.dot)))Object.assign(next,previous);
      next.engine=params.get('engine')||next.engine;next.format=params.get('format')||next.format;
      valid(next);
      await restore(next,next.notes!==previous?.notes);
    }catch(err){show_error(err);ready=true}
  }
  boot();
})(document);
