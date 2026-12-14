'use strict';
/* Graphviz Online · review workspace. The distribution and its notices are
   retained alongside this entry. See upstream/ for the original UI source. */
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
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const GraphvizOnline = globalThis.GraphvizOnline ?? (globalThis.GraphvizOnline = new EventTarget());
  const reviewElement = $('#review');
  const surface = $('#surface');
  const engineEl = $('#engine select');
  const formatEl = $('#format select');
  const rawEl = $('#raw input');
  const downloadBtn = $('#download');
  const errorEl = $('#error');
  const note = $('#note');
  const mobile = matchMedia('(max-width:730px)');
  const params = new URLSearchParams(location.search);
  const saveKey = 'GraphvizOnline:review:' + location.pathname;
  const dependencyExample = $('#editor').textContent;
  const originalExample = $('#original-example').content.textContent;
  const scale = window.devicePixelRatio || 1;
  const icons = {
    diagram:'M8 12h3m0 0V6h5m-5 6v6h5M2 9h6v6H2zM16 3h6v6h-6zM16 15h6v6h-6z',
    split:'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM12 4v16',
    code:'m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16',
    folder:'M3 18V5h6l3 3h8v3M3 19l2-8h17l-2 8H3Z',
    save:'M4 3h12l5 5v12H3V3h1ZM7 3v6h9V3M7 20v-7h10v7',
    share:'M8 10.5 16 6M8 13.5l8 4.5M8 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0ZM22 5a3 3 0 1 0-6 0 3 3 0 1 0 6 0ZM22 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z',
    undo:'M4 5v7h7M4 12a8.5 8.5 0 1 1 3 7',
    redo:'M20 5v7h-7m7 0a8.5 8.5 0 1 0-3 7',
    find:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0Zm-2 5 6 6',
    settings:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h5m4 0h9M12 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0Zm6 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0Zm-6 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0Z',
    layout:'m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    nodes:'M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z',
    minus:'M5 12h14', plus:'M5 12h14M12 5v14', fit:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    focus:'M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0Z',
    list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
    previous:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',
    incoming:'M4 4v9a3 3 0 0 0 3 3h13m-5-5 5 5-5 5',
    outgoing:'M4 20v-9a3 3 0 0 1 3-3h13m-5-5 5 5-5 5',
    note:'M5 3h14a1 1 0 0 1 1 1v11l-6 6H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm9 18v-6h6M8 8h8m-8 4h5',
    x:'m6 6 12 12M6 18 18 6',external:'M13 4h7v7m0-7-10 10M9 4H4v16h16v-5',
    copy:'M9 9h12v12H9zM15 6V3H3v12h3'
  };
  $$('[data-icon]').forEach(el => {
    if(!el.childNodes.length) el.classList.add("icon-only");
    el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[el.dataset.icon]+'"/></svg>');
  });
  let timer;
  function notify(message) {
    clearTimeout(timer);
    $('#status').textContent = message;
    timer = setTimeout(() => $('#status').textContent = '', 2200);
  }
  function elem(tag, text, name) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (name) el.className = name;
    return el;
  }
  function plural(count, word) { return count+' '+word+(count===1?'':'s'); }
  function validOption(control, value) {
    return Array.from(control.options).some(o => o.value === value);
  }
  const editor = ace.edit('editor');
  const session = editor.getSession();
  editor.setTheme('ace/theme/tomorrow');
  session.setMode('ace/mode/dot');
  editor.setOptions({fontSize:mobile.matches?16:14,showPrintMargin:false,wrap:true});
  editor.renderer.setPadding(12);
  editor.renderer.setScrollMargin(12,12);
  (function initEditorStableWidthGutterRenderer() {
    let numberOfLines;
    let gutterChars;
    let gutterWidth;
    let gutterPad;
    function ensureGutterPad(session) {
      const n = session.doc.$lines.length;
      if (n !== numberOfLines) {
        numberOfLines = n;
        gutterChars = String(n).length;
        gutterPad = ' '.repeat(gutterChars < 3 ? 3 : gutterChars);
        gutterWidth = undefined;
      }
    }
    function ensureGutterWidth(session, config) {
      ensureGutterPad(session);
      if (gutterWidth === undefined) {
        gutterWidth = gutterChars * config.characterWidth;
      }
      return gutterWidth;
    }
    editor.session.gutterRenderer = {
      getText: function (session, row) {
        ensureGutterPad(session);
        return (gutterPad + (row+1)).slice(-gutterChars);
      },
      getWidth: function (session, lastLineNumber, config) {
        ensureGutterWidth(session, config);
        return gutterWidth;
      },
    };
  }).call();


  ace.require('ace/ext/settings_menu').init(editor);
  const nativeSettings = editor.showSettingsMenu.bind(editor);
  editor.showSettingsMenu = () => {
    nativeSettings();
    const menu = $('#ace_settingsmenu');
    if (!menu || menu.querySelector('.settings-close')) return;
    const close = elem('button','Done','settings-close');
    close.onclick = () => menu.parentElement.parentElement.click();
    menu.prepend(close);
    menu.scrollTop = 0;
  };
  editor.commands.addCommand({name:'showSettingsMenu',bindKey:{win:'Ctrl-,',mac:'Command-,'},exec:() => editor.showSettingsMenu(),readOnly:true});
  document.addEventListener('keydown',event=>{
    if ((event.ctrlKey||event.metaKey)&&event.key===','&&document.body.dataset.view!=='diagram'&&!$('dialog[open]')) {
      event.preventDefault();event.stopPropagation();editor.showSettingsMenu();
    }
  },true);
  $('#settings').onclick = () => editor.showSettingsMenu();
  $('#search').onclick = () => editor.execCommand('find');
  $('#undo').onclick = () => {editor.undo();editor.focus()};
  $('#redo').onclick = () => {editor.redo();editor.focus()};
  function cursorStatus() {
    const p = editor.getCursorPosition();
    $('#position').textContent = 'Ln '+(p.row+1)+', Col '+(p.column+1);
  }
  editor.selection.on('changeCursor',cursorStatus);
  cursorStatus();

  let notes = new Map();
  let selected = null;
  let nodes = new Map();
  let edges = [];
  let directed = true;
  let graphSVG = null;
  let panZoom = null;
  let lastSize, blobURL, previewTimer, linkTimer;
  let changing = false;
  let valid = false;
  let viz;
  let renderNumber = 0;
  let previousView = 'diagram';

  // The review file and link describe one independent snapshot, keyed by DOT ID.
  function snapshot() {
    return {dot:editor.getValue(),engine:engineEl.value,selected,notes:Object.fromEntries(notes)};
  }
  function reviewURL(state, share) {
    const url = new URL(location.href);
    if (share) url.search = '';
    url.hash = '';
    for (const key of ['raw','url','compressed','review']) url.searchParams.delete(key);
    url.searchParams.set('engine',state.engine);
    url.searchParams.set('compressed',LZString.compressToEncodedURIComponent(state.dot));
    url.searchParams.set('review',LZString.compressToEncodedURIComponent(JSON.stringify({selected:state.selected,notes:state.notes})));
    return url;
  }
  function writeLink(push=false) {
    clearTimeout(linkTimer);
    const event = new Event('updateState',{cancelable:true});
    if (!GraphvizOnline.dispatchEvent(event)) return;
    const state = snapshot();
    const url = reviewURL(state,false);
    if (url.href !== location.href || !history.state?.review) {
      history[push?'pushState':'replaceState']({review:state},'',url);
    }
  }
  function storeReview(update='replace') {
    try {
      localStorage.setItem(saveKey,JSON.stringify(snapshot()));
      $('#saved').textContent = notes.has(selected)?'Saved locally':'';
    } catch {
      $('#saved').textContent = 'Use Save review';
    }
    clearTimeout(linkTimer);
    if (update==='later') linkTimer = setTimeout(writeLink,300);
    else if (update!=='none') writeLink(update==='push');
  }
  function readReview(data) {
    if (!data || typeof data.dot!=='string' || !validOption(engineEl,data.engine) ||
        !data.notes || typeof data.notes!=='object' || Array.isArray(data.notes) ||
        Object.values(data.notes).some(n=>typeof n!=='string') ||
        !(data.selected===null || typeof data.selected==='string')) throw new Error('Choose a Graphviz review file or a DOT graph.');
    return data;
  }
  function rawGraph(dot,engine='dot') {
    return {dot,engine,selected:dot===dependencyExample?'records':null,notes:{}};
  }
  function openReview(state, push=false) {
    clearTimeout(previewTimer);
    clearTimeout(linkTimer);
    changing = true;
    notes = new Map(Object.entries(state.notes));
    selected = state.selected;
    engineEl.value = state.engine;
    session.setValue(state.dot);
    editor.moveCursorTo(0,0);
    editor.clearSelection();
    session.setScrollTop(0);
    changing = false;
    if (push) {
      formatEl.value='svg'; rawEl.checked=false;
      setView('diagram');
    }
    nodes = new Map(); edges = [];
    renderGraph(push);
  }
  window.addEventListener('popstate', e => {
    if (e.state?.review) openReview(e.state.review);
    else if (location.hash.length>1) openReview(rawGraph(decodeURIComponent(location.hash.slice(1))));
  });
  function makeDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = elem('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function saveReview() {
    const data = JSON.stringify(snapshot(),null,2);
    makeDownload(new Blob([data],{type:'application/json'}),'graphviz-review.json');
    notify('Review file downloaded');
    storeReview();
  }
  $('#save').onclick = saveReview;
  document.addEventListener('keydown',e=>{
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='s') {
      e.preventDefault(); saveReview();
    }
  },true);
  $$('[data-close]').forEach(button=>button.onclick=()=>button.closest('dialog').close());
  $$('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{
    if (e.target===dialog) {
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
    }
  }));
  $('#open').onclick=()=>{
    $('#file-error').textContent='';
    $('#open-panel').showModal();
  };
  $('#choose').onclick=()=>$('#file').click();
  function replaceGraph(state) {
    $('#open-panel').close();
    $('#status').textContent='';
    collapseReview(false);
    openReview(state,true);
  }
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file) return;
    try {
      const text=await file.text();
      const state=/\.json$/i.test(file.name)||text.trimStart().startsWith('{')?readReview(JSON.parse(text)):rawGraph(text);
      replaceGraph(state);
    } catch {
      $('#file-error').textContent='Choose a Graphviz review (.json) or a DOT graph (.dot, .gv).';
    }
    e.target.value='';
  };
  $('#original').onclick=()=>replaceGraph(rawGraph(originalExample));
  $('#dependencies').onclick=()=>replaceGraph(rawGraph(dependencyExample));

  const shareURL=$('#shareurl');
  $('#share').onclick=()=>{
    shareURL.value=reviewURL(snapshot(),true).toString();
    $('#copy').lastChild.textContent='Copy link';
    $('#share-panel').showModal();
    shareURL.focus();
    shareURL.select();
  };
  shareURL.onclick=()=>shareURL.select();
  $('#copy').onclick=async()=>{
    shareURL.focus();shareURL.select();
    let ok;
    try {await navigator.clipboard.writeText(shareURL.value);ok=true}
    catch {ok=document.execCommand('copy')}
    $('#copy').lastChild.textContent=ok?'Copied':'Select and copy the link';
  };

  // Use the same Graphviz layout for both representations. Names in JSON0
  // match SVG node titles, even with ports, HTML labels, implicit nodes and clusters.
  function indexGraph(graph, svg, source) {
    const objects=graph.objects||[];
    const nextNodes=new Map();
    const labels=new Map();
    directed=graph.directed;
    const byID=new Map(objects.map(n=>[n._gvid,n.name]));
    const svgNodes=new Map(Array.from(svg.querySelectorAll('g.node'),g=>[g.querySelector('title')?.textContent,g]));
    for (const n of objects.slice(graph._subgraph_cnt||0)) {
      const g=svgNodes.get(n.name);
      const actual=g ? Array.from(g.querySelectorAll('text'),t=>t.textContent).join(' ') : '';
      const label=actual||((n.label&&n.label!=='\\N')?n.label:n.name);
      nextNodes.set(n.name,{id:n.name,label,g,shape:n,incoming:new Map(),outgoing:new Map()});
      labels.set(label,(labels.get(label)||0)+1);
    }
    nodes=nextNodes;
    const edgeTitles=new Map();
    for(const g of svg.querySelectorAll('g.edge')) {
      const key=g.querySelector('title')?.textContent;
      if(!edgeTitles.has(key)) edgeTitles.set(key,[]);
      edgeTitles.get(key).push(g);
    }
    function connect(list,id) {list.set(id,(list.get(id)||0)+1)}
    edges=[];
    for(const edge of graph.edges||[]) {
      const tail=byID.get(edge.tail),head=byID.get(edge.head);
      const a=nodes.get(tail),b=nodes.get(head);
      if(!a||!b) continue;
      connect(a.outgoing,head); connect(b.incoming,tail);
      if(!directed && tail!==head) {connect(b.outgoing,tail);connect(a.incoming,head)}
      const title=tail+(edge.tailport?':'+edge.tailport:'')+(directed?'->':'--')+head+(edge.headport?':'+edge.headport:'');
      edges.push({tail,head,g:edgeTitles.get(title)?.shift()});
    }
    if (graph.bgcolor==='#f7f8fb') svg.classList.add('sample-graph');
    for(const {id,label,g,shape} of nodes.values()) {
      if(!g) continue;
      g.setAttribute('tabindex','0');
      g.setAttribute('role','button');
      g.setAttribute('aria-label',label===id?id:label+' · '+id);
      g.setAttribute('data-id',id);
      const text=g.querySelector('text');
      if (engineEl.value==='patchwork' && text && g.querySelectorAll('text').length===1) {
        const width=Number(shape.width)*72;
        const fontSize=Number(text.getAttribute('font-size'));
        if(width && fontSize && width < label.length*fontSize*.63+4) {
          text.setAttribute('font-size',Math.max(1,(width-3)/(.6*label.length)));
        }
      }
      if (labels.get(label)>1 && text && g.querySelectorAll('text').length===1 &&
          ['box','rect','rectangle'].includes(shape?.shape) &&
          shape.width*72>id.length*5.3 && shape.height*72>=36 && text.getAttribute('text-anchor')==='middle') {
        const sub=document.createElementNS('http://www.w3.org/2000/svg','text');
        text.setAttribute('y',Number(text.getAttribute('y'))-2);
        sub.setAttribute('x',text.getAttribute('x'));
        sub.setAttribute('y',Number(text.getAttribute('y'))+11);
        sub.setAttribute('class','id-tag');sub.textContent=id;
        g.appendChild(sub);
      }
      let down=null;
      g.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
      g.addEventListener('click',e=>{
        e.preventDefault();
        if(!down||Math.hypot(down.x-e.clientX,down.y-e.clientY)<9) selectNode(id);
        down=null;
      });
      g.addEventListener('keydown',e=>{
        if (e.key==='Enter'||e.key===' ') {e.preventDefault();selectNode(id)}
      });
    }
    $('#graph-name').textContent=graph.name||'Graph';
    $('#stats').textContent=plural(nodes.size,'node')+' · '+plural(edges.length,'edge');
    $('#count').textContent=nodes.size;
    if(selected===null) selected=nodes.keys().next().value??null;
  }
  function selectNode(id) {
    if(!nodes.has(id)&&!notes.has(id)) return;
    selected=id;
    collapseReview(false);
    updatePanel();
    storeReview();
    $('#inspector').scrollTop=0;
  }
  function collapseReview(collapsed) {
    $('#inspector').classList.toggle('compact',collapsed);
    const btn=$('#collapse');
    btn.title=(collapsed?'Expand':'Collapse')+' review';
    btn.setAttribute('aria-label',btn.title);
    btn.setAttribute('aria-expanded',String(!collapsed));
  }
  $('#collapse').onclick=()=>collapseReview(!$('#inspector').classList.contains('compact'));
  function step(direction) {
    const ids=Array.from(nodes.keys());
    if(!ids.length)return;
    const i=ids.indexOf(selected);
    selectNode(ids[i<0?0:(i+direction+ids.length)%ids.length]);
  }
  $('#previous').onclick=()=>step(-1);
  $('#next').onclick=()=>step(1);
  function peer(id,multiple=1) {
    const n=nodes.get(id);
    const label=n?n.label:'Removed';
    const button=elem('button',undefined,'peer');
    button.append(elem('span',label+(multiple>1?' ×'+multiple:'')));
    if(id!==label) button.append(elem('code',id));
    button.dataset.id=id;
    button.title=id;
    button.classList.toggle('has-note',notes.has(id));
    if(selected===id) button.setAttribute('aria-current','true');
    button.onclick=()=>{
      if($('#node-panel').open) $('#node-panel').close();
      selectNode(id);
    };
    return button;
  }
  function listPeers(which, group) {
    const section=$('#links .'+which);
    section.querySelector('h2 small').textContent=group.size;
    const container=section.querySelector('div');
    container.replaceChildren(...Array.from(group,([id,size])=>peer(id,size)));
    if(!group.size) container.append(elem('span','None','empty'));
    container.scrollTop=0;
  }
  function updatePanel() {
    const item=nodes.get(selected);
    $('#selected h1').textContent=item?item.label:selected!==null?'Node removed':'No nodes';
    $('#selected code').textContent=selected??'';
    $('#selected code').hidden=selected===null;
    $('#previous').disabled=$('#next').disabled=nodes.size<2&&!!item||!nodes.size;
    $('.outgoing').hidden=!directed;
    $('.incoming h2').childNodes[1].textContent=directed?'Incoming ':'Neighbors ';
    listPeers('incoming',item?.incoming||new Map());
    listPeers('outgoing',item?.outgoing||new Map());
    note.disabled=selected===null;
    const value=notes.get(selected)||'';
    if(note.value!==value) { note.value=value; note.scrollTop=0 }
    $('#note-count').textContent=plural(notes.size,'note');
    for (const n of nodes.values()) {
      if(!n.g) continue;
      n.g.classList.toggle('current',n===item);
      n.g.setAttribute('aria-pressed',String(n===item));
      if(item?.incoming.has(n.id)) n.g.dataset.way='in';
      else if(item?.outgoing.has(n.id)) n.g.dataset.way='out';
      else delete n.g.dataset.way;
    }
    for(const edge of edges) {
      if(!edge.g) continue;
      if(edge.head===selected) edge.g.dataset.way='in';
      else if(edge.tail===selected) edge.g.dataset.way=directed?'out':'in';
      else delete edge.g.dataset.way;
    }
  }
  note.addEventListener('input',()=>{
    if(selected===null) return;
    if(note.value.length) notes.set(selected,note.value);
    else notes.delete(selected);
    $('#note-count').textContent=plural(notes.size,'note');
    storeReview('later');
  });
  function fillList() {
    const q=$('#filter').value.trim().toLowerCase();
    const onlyNotes=$('#noted').getAttribute('aria-pressed')==='true';
    const ids=new Set([...nodes.keys(),...notes.keys()]);
    const results=[];
    for(const id of ids) {
      if(onlyNotes&&!notes.has(id))continue;
      const label=nodes.get(id)?.label||'';
      if((id+' '+label).toLowerCase().includes(q))results.push(peer(id));
    }
    $('#list').replaceChildren(...(results.length?results:[elem('p',onlyNotes?'No notes here.':'No matching nodes.')]));
  }
  function browse(onlyNotes) {
    $('#filter').value='';
    $('#noted').setAttribute('aria-pressed',String(onlyNotes));
    fillList();
    $('#node-panel').showModal();
    if(!mobile.matches) $('#filter').focus();
  }
  $('#nodes').onclick=()=>browse(false);
  $('#catalog').onclick=()=>browse(notes.size>0);
  $('#filter').oninput=fillList;
  $('#noted').onclick=e=>{
    const b=e.currentTarget;
    b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
    fillList();
  };

  // Keep the same Ace session and zoomed SVG mounted while switching views.
  function setView(view) {
    if (view==='split'&&mobile.matches) view='diagram';
    previousView=view;
    document.body.dataset.view=view;
    $$('nav [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    if(view!=='diagram') {
      editor.resize(true);
      if(!mobile.matches&&view==='dot') editor.focus();
    }
    if(view!=='dot' && previewTimer) {clearTimeout(previewTimer);renderGraph(true)}
    resizeWorkspace();
  }
  $$('nav button').forEach(button=>button.onclick=()=>{
    if(button.dataset.view==='diagram'&&(!$('#return').hidden)) showDiagram();
    setView(button.dataset.view);
  });
  mobile.addEventListener('change',()=>setView(previousView));
  const splitter=$('#splitter');
  function setWidth(px) {
    const width=$('#workspace').clientWidth;
    const x=Math.min(width-326,Math.max(270,px));
    document.documentElement.style.setProperty('--editor-width',x+'px');
    splitter.setAttribute('aria-valuenow',Math.round(100*x/width));
  }
  splitter.onpointerdown=e=>{splitter.setPointerCapture(e.pointerId);e.preventDefault()};
  splitter.onpointermove=e=>{if(splitter.hasPointerCapture(e.pointerId))setWidth(e.clientX)};
  splitter.ondblclick=()=>setWidth($('#workspace').clientWidth/2);
  splitter.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      setWidth(splitter.offsetLeft+(e.key==='ArrowLeft'?-24:24));
    }
  };
  function zoomStatus() {
    if(panZoom) $('#scale').textContent=Math.round(100*panZoom.getZoom())+'%';
  }
  function fit() {
    if(!panZoom)return;
    panZoom.resize().fit().center();
    zoomStatus();
  }
  $('#out').onclick=()=>panZoom?.zoomOut();
  $('#in').onclick=()=>panZoom?.zoomIn();
  $('#scale').onclick=$('#fit').onclick=fit;
  function resizeWorkspace() {
    if($('#editor-pane').clientWidth)editor.resize(true);
    const w=surface.clientWidth,h=surface.clientHeight;
    if(!graphSVG||!w||!h||!graphSVG.isConnected)return;
    if (!panZoom) {
      panZoom=svgPanZoom(graphSVG, {
        zoomEnabled:true, controlIconsEnabled:false, fit:true,center:true,
        minZoom:0.05,maxZoom:80,zoomScaleSensitivity:.23,
        onZoom:()=>requestAnimationFrame(zoomStatus),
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
    } else if(lastSize&&(w!==lastSize.w||h!==lastSize.h)) {
      const {realZoom,viewBox}=panZoom.getSizes();
      const pos=panZoom.getPan();
      const cx=(lastSize.w/2-pos.x)/realZoom,cy=(lastSize.h/2-pos.y)/realZoom;
      const k=realZoom/Math.min(lastSize.w/viewBox.width,lastSize.h/viewBox.height);
      panZoom.resize().fit().center();
      if(Math.abs(k-1)>.01) {
        panZoom.zoom(panZoom.getZoom()*k);
        const s=panZoom.getSizes().realZoom;
        panZoom.pan({x:w/2-cx*s,y:h/2-cy*s});
      }
    }
    lastSize={w,h};
    zoomStatus();
  }
  const observer=new ResizeObserver(resizeWorkspace);
  observer.observe(surface);
  observer.observe($('#editor-pane'));
  function clearOutput() {
    if(panZoom) panZoom.destroy();
    panZoom=null; graphSVG=null; lastSize=null;
    surface.replaceChildren();
    if(blobURL) URL.revokeObjectURL(blobURL);
    blobURL=null;
    downloadBtn.removeAttribute('href');
    downloadBtn.setAttribute('aria-disabled','true');
    $('#review-pane').style.removeProperty('--paper');
  }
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


  function show_error(e) {
    valid=false;
    const message=e.message||'Graphviz could not render this graph.';
    errorEl.hidden=false;
    errorEl.textContent=message;
    $('#syntax').classList.add('invalid');
    $('#syntax').textContent=message;
    downloadBtn.removeAttribute('href');
    downloadBtn.setAttribute('aria-disabled','true');
  }
  function readyDownload(href,format) {
    downloadBtn.href=href; downloadBtn.download='graphviz.'+format;
    downloadBtn.title='Download '+format.toUpperCase();
    downloadBtn.removeAttribute('aria-disabled');
  }
  function updateOutput(svg,values,format,version) {
    clearOutput();
    const result=['svg','png'].includes(format)?svg:{status:'success',output:values[format]};
    GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));
    const isDiagram=format==='svg'&&!rawEl.checked;
    $('#zoom').hidden=!isDiagram;
    $('#return').hidden=isDiagram;
    rawEl.disabled=format!=='svg';
    if(format==='png') {
      svgXmlToImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(values.svg),(err,image)=>{
        if(version!==renderNumber)return;
        if(err){show_error(err);return}
        image.alt='Graphviz PNG';
        surface.append(image);
        readyDownload(image.src,format);
      });
    } else {
      const types={svg:'image/svg+xml',json:'application/json',ps:'application/postscript'};
      blobURL=URL.createObjectURL(new Blob([values[format]],{type:(types[format]||'text/plain')+';charset=utf-8'}));
      readyDownload(blobURL,format);
      if(isDiagram) {
        graphSVG=svg;
        surface.append(svg);
        resizeWorkspace();
      } else {
        const text=elem('pre',values[format]);
        text.id='text';text.tabIndex=0;
        surface.append(text);
      }
    }
  }
  function renderGraph(push=false) {
    clearTimeout(previewTimer);
    previewTimer=null;
    if(!viz)return;
    const version=++renderNumber;
    const content=editor.getValue();
    const format=formatEl.value;
    const formats=['svg','json0'];
    if(!['svg','png'].includes(format)) formats.push(format);
    try {
      const result=viz.renderFormats(content,formats,{engine:engineEl.value});
      if (result.status!=='success') {
        throw new Error(result.errors?.find(e=>e.level==='error')?.message||'Enter a DOT graph to begin.');
      }
      const svg=new DOMParser().parseFromString(result.output.svg,'image/svg+xml').documentElement;
      if(svg.localName!=='svg')throw new Error('Could not display this SVG.');
      const data=JSON.parse(result.output.json0);
      indexGraph(data,svg,content);
      updatePanel();
      errorEl.hidden=true;
      errorEl.textContent='';
      $('#syntax').classList.remove('invalid');
      $('#syntax').textContent=plural(nodes.size,'node')+' · '+plural(edges.length,'edge');
      updateOutput(svg,result.output,format,version);
      valid=true;
    } catch(e) {
      show_error(e);
      if(!nodes.size){clearOutput();updatePanel()}
    }
    storeReview(push&&valid?'push':'replace');
  }
  session.setValueAndRenderGraphImmediately=value=>{
    changing=true; session.setValue(value); changing=false; renderGraph(true);
  };
  session.on('change',()=>{
    if(changing)return;
    clearTimeout(previewTimer);
    $('#syntax').textContent='Editing…';
    $('#syntax').classList.remove('invalid');
    downloadBtn.setAttribute('aria-disabled','true');
    downloadBtn.removeAttribute('href');
    storeReview('none');
    previewTimer=setTimeout(()=>renderGraph(true),260);
  });
  function showDiagram() {
    formatEl.value='svg';rawEl.checked=false;renderGraph();
  }
  $('#return').onclick=showDiagram;
  engineEl.onchange=()=>renderGraph(true);
  formatEl.onchange=()=>{rawEl.checked=false;renderGraph()};
  rawEl.onchange=()=>renderGraph();
  window.addEventListener('pagehide',()=>{
    if(linkTimer||previewTimer) writeLink();
  });
  Object.assign(GraphvizOnline,{editor,reviewElement,show_error});
  if(!GraphvizOnline.dispatchEvent(new Event('startup',{cancelable:true}))) return;
  async function startup() {
    if(params.has('presentation')) {
      const classes=document.documentElement.classList;
      classes.add('presentation','hide-editor-toggle');
      for(const flag of params.get('presentation').split(',')) {
        if(flag==='editable')classes.remove('hide-editor-toggle');
        if(/^(show|hide)-[a-z-]+$/.test(flag))classes.add(flag);
      }
    }
    viz=await Viz.instance();
    const engine=params.get('engine')||'dot';
    const format=params.get('format')||'svg';
    if(!validOption(engineEl,engine))throw new Error('Invalid engine '+engine);
    if(!validOption(formatEl,format))throw new Error('Invalid format '+format);
    formatEl.value=format;
    let dot;
    let state;
    if (params.has('raw')) dot=params.get('raw');
    else if(params.has('compressed')) dot=LZString.decompressFromEncodedURIComponent(params.get('compressed'));
    else if(params.has('url')) {
      const response=await fetch(params.get('url'));
      if(!response.ok)throw new Error(await response.text());
      dot=await response.text();
    }
    else if (location.hash.length>1) dot=decodeURIComponent(location.hash.slice(1));
    else if (!params.has('engine')&&!params.has('format')&&!params.has('presentation')) {
      try {
        const saved=localStorage.getItem(saveKey);
        if(saved)state=readReview(JSON.parse(saved));
      } catch {}
    }
    if(!state) {
      state=rawGraph(dot??dependencyExample,engine);
      if(params.has('review')) {
        const extra=JSON.parse(LZString.decompressFromEncodedURIComponent(params.get('review')));
        state=readReview({...state,selected:extra.selected,notes:extra.notes});
      }
    }
    openReview(state);
  }
  startup().catch(show_error);
})(document);
