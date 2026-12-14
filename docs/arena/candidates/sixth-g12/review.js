'use strict';

window.reviewController = (() => {
  const byId = id => document.getElementById(id);
  const root = document.documentElement;
  const engine = document.querySelector('#engine select');
  const format = document.querySelector('#format select');
  const raw = document.querySelector('#raw input');
  const phone = matchMedia('(max-width: 760px)');
  const compact = matchMedia('(max-width: 1120px)');
  const params = new URLSearchParams(location.search);
  const presentation = params.has('presentation');
  const note = byId('note');
  const inspector = byId('inspector');
  const diagram = byId('review');
  const dependencies = byId('editor').textContent;
  const original = byId('original-dot').content.textContent;
  const icons = {
    code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
    open:'M3 18V5h7l2 3h8v3M3 19h16l3-8H6z',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    save:'M4 3h13l4 4v14H3V3Zm4 0v6h8V3M7 21v-7h10v7',
    share:'M9 6a3 3 0 1 1 0 .01M3 18a3 3 0 1 1 0 .01M15 18a3 3 0 1 1 0 .01M11 9 7 15m6-6 4 6',
    undo:'M3 10h12a5 5 0 0 1 0 10h-4M8 5l-5 5 5 5',
    redo:'M21 10H9a5 5 0 0 0 0 10h4m3-15 5 5-5 5',
    find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
    settings:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h3m4 0h9M9 4h4v4H9zM14 10h4v4h-4zM7 16h4v4H7z',
    graph:'M2 9h6v6H2zM16 3h6v6h-6zM16 15h6v6h-6zM8 12h2q2 0 2-3t2-3h2M8 12h2q2 0 2 3t2 3h2',
    more:'M4 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
    minus:'M5 12h14',plus:'M5 12h14M12 5v14',
    fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M8 9h8v6H8z',
    node:'M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM1 12h2m18 0h2',
    note:'M4 3h16v12l-6 6H4ZM14 21v-6h6M8 8h8m-8 4h5',
    down:'m6 9 6 6 6-6',close:'M5 5l14 14M19 5 5 19',arrow:'M2 12h19m-6-6 6 6-6 6'
  };
  function icon(name) {
    const s = document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('viewBox','0 0 24 24');
    s.setAttribute('aria-hidden','true');
    s.classList.add('icon');
    const p = document.createElementNS(s.namespaceURI,'path');
    p.setAttribute('d', icons[name]); s.append(p);
    return s;
  }
  document.querySelectorAll('i[data-icon]').forEach(el=>el.replaceWith(icon(el.dataset.icon)));
  let editor, render, graph, viewport, previousSize, camera, currentSvg;
  let nodes = new Map(), edges = [], notes = new Map(), selected = null;
  let lastEngine, shown, lastDot, split = 38, first = true;
  const plural = (n,word) => n+' '+word+(n===1?'':'s');
  const set = (id,value) => {byId(id).textContent=value};
  function restore({selected: key, notes: entries}) {
    notes = new Map(Object.entries(entries || {}));
    selected = key ?? null;
    shown = undefined;
    camera = null;
    lastEngine = undefined;
  }
  function metadata() {
    return {selected,notes:Object.fromEntries(notes)};
  }
  function remember(graphChanged = false) {
    const dot = editor.getValue();
    const state = {...metadata(), engine:engine.value,content:encodeURIComponent(dot)};
    const url = new URL(location.href);
    for (const key of ['compressed','raw','url']) url.searchParams.delete(key);
    url.searchParams.set('engine',engine.value);
    if (!presentation || notes.size) {
      url.searchParams.set('review', LZString.compressToEncodedURIComponent(JSON.stringify(metadata())));
    }
    url.hash = state.content;
    url.search = url.searchParams.toString().replaceAll('%2C',',');
    const distinct = lastDot !== dot || history.state?.engine !== state.engine;
    try {
      history[!first && graphChanged && distinct ? 'pushState':'replaceState'](state,'',url);
      set('saved', notes.has(selected) ? 'Saved in URL' : '');
      first = false;
      lastDot = dot;
    } catch {
      set('saved','Use Save review to keep changes');
    }
  }
  function share(url) {
    const target = new URL(url);
    target.searchParams.delete('presentation');
    target.searchParams.set('review', LZString.compressToEncodedURIComponent(JSON.stringify(metadata())));
    byId('review-url').value = target.toString();
    set('snapshot', [graph?.name || 'Graph',engine.value,plural(notes.size,'note'),selected].filter(Boolean).join(' · '));
    set('copy-status','');
    byId('share-dialog').showModal();
    byId('review-url').select();
  }
  function save() {
    const review = {dot:editor.getValue(),engine:engine.value,...metadata()};
    const a = document.createElement('a');
    a.download = 'graph-review.json';
    a.href = URL.createObjectURL(new Blob([JSON.stringify(review,null,2)],{type:'application/json'}));
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  async function load(data) {
    if (typeof data?.dot !== 'string' || ![...engine.options].some(o=>o.value===data.engine) ||
        (data.selected != null && typeof data.selected !== 'string') ||
        (data.notes != null && (typeof data.notes !== 'object' || Array.isArray(data.notes) ||
         Object.values(data.notes).some(value=>typeof value !== 'string')))) {
      throw Error('Choose a Graphviz review file with DOT, an engine and text notes.');
    }
    const viz = await Viz.instance();
    const parsed = viz.render(data.dot,{engine:data.engine,format:'dot_json'});
    if (parsed.status !== 'success') throw Error(parsed.errors?.[0]?.message || 'Check the DOT in this file.');
    engine.value = data.engine;
    format.value='svg';
    raw.checked=false;
    restore(data);
    byId('open-dialog').close();
    if (phone.matches) showEditor(false);
    editor.session.setValueAndRenderGraphImmediately(data.dot);
    editor.moveCursorTo(0,0);
    editor.session.setScrollTop(0);
  }

  // The Graphviz JSON indices are local to a layout. Only the DOT names travel
  // between renders and devices. Never infer identity from text or SVG order.
  function prepare(data, result) {
    const wasGraph = !!viewport;
    if (viewport) {
      if (lastEngine===engine.value && !fitted) {
        const {width,height,realZoom} = viewport.getSizes();
        const {x,y} = viewport.getPan();
        camera = {x:(width/2-x)/realZoom,y:(height/2-y)/realZoom,scale:realZoom};
      }
      viewport.destroy();
      viewport=null;
      currentSvg=null;
    }
    if (lastEngine!==engine.value || (wasGraph && fitted)) camera=null;
    lastEngine=engine.value;
    graph=data;
    const objects=(data.objects||[]).slice(data._subgraph_cnt||0);
    const labels = new Map();
    if (result instanceof SVGElement) {
      for (const shape of result.querySelectorAll('g.node')) {
        const title=shape.querySelector('title')?.textContent;
        const label=[...shape.querySelectorAll('text')].map(t=>t.textContent).join(' ');
        if (label) labels.set(title,label);
      }
    }
    const indices = new Map();
    const frequency = new Map();
    nodes = new Map();
    for (const obj of objects) {
      const key=obj.name;
      const label=labels.get(key) || (obj.label && obj.label!=='\\N' ? obj.label : key);
      frequency.set(label,(frequency.get(label)||0)+1);
      indices.set(obj._gvid,key);
      nodes.set(key,{key,label,incoming:new Map(),outgoing:new Map()});
    }
    const add = (map,key) => map.set(key,(map.get(key)||0)+1);
    edges = [];
    for (const edge of data.edges||[]) {
      const a=indices.get(edge.tail), b=indices.get(edge.head);
      if (!nodes.has(a) || !nodes.has(b)) continue;
      add(nodes.get(a).outgoing,b);
      add(nodes.get(b).incoming,a);
      if (!data.directed && a!==b) {
        add(nodes.get(b).outgoing,a);
        add(nodes.get(a).incoming,b);
      }
      const left=a+(edge.tailport?':'+edge.tailport:'');
      const right=b+(edge.headport?':'+edge.headport:'');
      edges.push({a,b,title:left+(data.directed?'->':'--')+right});
    }
    const list=byId('nodes');
    list.replaceChildren();
    for (const item of nodes.values()) {
      item.duplicate = frequency.get(item.label)>1;
      item.option = new Option(describe(item),item.key);
      list.add(item.option);
    }
    if (!nodes.has(selected)) selected = objects.find(o=>nodes.get(o.name).duplicate)?.name ?? objects[0]?.name ?? null;
    const visual = format.value==='svg' && !raw.checked;
    byId('return').hidden=visual;
    byId('zoom').hidden=!visual || presentation;
    inspector.hidden = !nodes.size || !visual || presentation;
    byId('code-error').hidden=true;
    set('graph-name',data.name||'Diagram');
    set('stats',plural(nodes.size,'node')+' · '+plural(edges.length,'edge'));
    byId('review-pane').classList.toggle('output',!visual);
    if (nodes.size) refresh();
  }
  function describe(item) {
    return item.label===item.key ? item.key : item.label+' · '+item.key;
  }
  function identify(item, target, always=false) {
    const label=document.createElement('strong');
    label.textContent=item.label;
    target.replaceChildren(label);
    if (always || item.duplicate || item.key.toLowerCase()!==item.label.toLowerCase()) {
      const key=document.createElement('code');
      key.textContent=item.key;
      target.append(key);
    }
  }
  function showConnections(direction, map) {
    const area=byId(direction);
    const heading=area.querySelector('h2');
    const count=document.createElement('span');
    count.textContent=map.size;
    heading.replaceChildren(icon('arrow'), graph.directed ? direction==='incoming'?'Incoming':'Outgoing' : 'Connected',count);
    const list=area.querySelector('div');
    list.replaceChildren();
    if (map.size===0) {
      const empty=document.createElement('span');
      empty.textContent='None';
      list.append(empty);
    }
    for (const [key,n] of map) {
      const item=nodes.get(key);
      const button=document.createElement('button');
      identify(item,button);
      if (n>1) button.append(' ×'+n);
      button.title=describe(item);
      button.addEventListener('click',e=> {
        choose(key,true);
        if (!e.detail) byId('nodes').focus({preventScroll:true});
      });
      list.append(button);
    }
  }
  function refresh() {
    const item=nodes.get(selected);
    if (!item) return;
    byId('nodes').value=selected;
    identify(item,byId('identity'),true);
    byId('selection').title='Select node · '+describe(item);
    showConnections('incoming',item.incoming);
    byId('outgoing').hidden=!graph.directed;
    if (graph.directed) showConnections('outgoing',item.outgoing);
    if (shown!==selected) {
      note.value=notes.get(selected) ?? '';
      shown=selected;
      note.setAttribute('aria-label','Note for '+describe(item));
      note.scrollTop=0;
      inspector.scrollTop=0;
    }
    paint();
  }
  function paint() {
    const item=nodes.get(selected);
    if (!item) return;
    let marked=0;
    for (const node of nodes.values()) {
      const has=notes.has(node.key);
      if (has) marked++;
      node.option.textContent=describe(node)+(has?' • Note':'');
      if (!node.shape) continue;
      const s=node.shape;
      s.setAttribute('aria-pressed',String(node===item));
      s.classList.toggle('marked',has);
      s.classList.toggle('before',item.incoming.has(node.key));
      s.classList.toggle('after',item.outgoing.has(node.key));
      if (node.caption) node.caption.classList.toggle('current',node===item);
    }
    for (const edge of edges) {
      edge.shape?.classList.toggle('incoming',edge.b===selected);
      edge.shape?.classList.toggle('outgoing',edge.a===selected);
    }
    set('note-count',marked ? plural(marked,'note') : '');
  }
  function choose(key, reveal=false) {
    if (!nodes.has(key)) return;
    selected=key;
    refresh();
    remember();
    const shape=nodes.get(key).shape;
    if (reveal && shape && viewport) {
      const r=shape.getBoundingClientRect(), a=diagram.getBoundingClientRect();
      if (r.left<a.left || r.right>a.right || r.top<a.top || r.bottom>a.bottom) {
        fitted=false;
        viewport.panBy({x:a.left+a.width/2-r.left-r.width/2,y:a.top+a.height/2-r.top-r.height/2});
      }
    }
  }
  function error(message) {
    byId('code-error').hidden=false;
    set('code-error',message);
    set('saved','');
    byId('download').removeAttribute('href');
  }

  let fitted=true, resizeFrame;
  function fit() {
    if (!viewport) return;
    fitted=true;
    camera=null;
    viewport.resize().fit().center();
    const z=viewport.getZoom();
    const margin = phone.matches && diagram.clientHeight < 115 ? .8 : phone.matches ? .965 : .89;
    viewport.zoom(z*margin).center();
  }
  function resize() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame=requestAnimationFrame(()=>{
      editor.resize(true);
      if (!viewport) return;
      const {clientWidth:w,clientHeight:h}=diagram;
      if (w===previousSize?.w && h===previousSize?.h) return;
      if (fitted) fit();
      else viewport.resize().panBy({x:(w-previousSize.w)/2,y:(h-previousSize.h)/2});
      previousSize={w,h};
    });
  }
  function attach(svg, instance) {
    viewport=instance;
    currentSvg=svg;
    previousSize={w:diagram.clientWidth,h:diagram.clientHeight};
    if (camera) {
      fitted=false;
      const {realZoom,width,height}=viewport.getSizes();
      viewport.zoom(viewport.getZoom()*camera.scale/realZoom);
      viewport.pan({x:width/2-camera.x*camera.scale,y:height/2-camera.y*camera.scale});
    } else fit();
    if (presentation) return;
    svg.setAttribute('aria-label','Dependency graph');
    svg.setAttribute('role','group');
    svg.addEventListener('wheel',()=>{fitted=false},{passive:true});
    svg.addEventListener('dblclick',()=>{fitted=false});
    let down;
    svg.addEventListener('pointerdown',event=>{
      if (down) fitted=false;
      down={x:event.clientX,y:event.clientY,target:event.target.closest('g.node'),moved:false};
    });
    svg.addEventListener('pointermove',event=>{
      if (down && Math.hypot(event.clientX-down.x,event.clientY-down.y)>5) {
        down.moved=true;
        fitted=false;
      }
    });
    svg.addEventListener('pointercancel',()=>{down=null});
    svg.addEventListener('pointerup',event=>{
      if (down && !down.moved && down.target && event.button===0 &&
          event.target.closest('g.node')===down.target) {
        choose(down.target.dataset.key);
      }
      down=null;
    });
    const captionScale = phone.matches ? 12 : 7.3;
    const body = svg.querySelector('g.graph');
    const frame = body.getBBox();
    const groups=[...svg.querySelectorAll('g.node')];
    const boxList=groups.map(g=>g.getBBox());
    for (const [index,g] of groups.entries()) {
      const id=g.querySelector('title')?.textContent;
      const node=nodes.get(id);
      if (!node) continue;
      node.shape=g;
      g.dataset.key=id;
      g.setAttribute('tabindex','0');
      g.setAttribute('role','button');
      g.setAttribute('aria-label',describe(node));
      g.addEventListener('keydown',e=>{
        if (e.key==='Enter'||e.key===' ') {
          e.preventDefault();
          choose(id,true);
        }
      });
      g.addEventListener('click',e=>{
        if (!e.detail) choose(id);
      });
      const box=boxList[index];
      // Pin text to the same width as the original DOT geometry when interface
      // text size changes independently of SVG coordinates.
      for (const t of g.querySelectorAll('text')) {
        const width=t.getComputedTextLength();
        if (width>0) {
          t.setAttribute('textLength',width);
          t.setAttribute('lengthAdjust','spacingAndGlyphs');
        }
      }
      const mark=document.createElementNS(svg.namespaceURI,'circle');
      mark.setAttribute('cx',box.x+box.width-3);
      mark.setAttribute('cy',box.y+3);
      mark.setAttribute('r','3.4');
      mark.classList.add('note-mark');
      g.append(mark);
      // Only label duplicates where there is space around the rendered node.
      if (node.duplicate && id.length<26) {
        const top=box.y+box.height/2<frame.y+frame.height/2;
        const x=box.x+box.width/2,y=top ? box.y-5 : box.y+box.height+captionScale+3;
        const half=id.length*captionScale*.31;
        if (boxList.some(b=>b.x<x+half && b.x+b.width>x-half && b.y<y+2 && b.y+b.height>y-captionScale)) continue;
        const text=document.createElementNS(svg.namespaceURI,'text');
        text.setAttribute('x',x);
        text.setAttribute('y',y);
        text.setAttribute('text-anchor','middle');
        text.setAttribute('font-size',captionScale);
        text.setAttribute('aria-hidden','true');
        text.classList.add('caption');
        text.textContent=id;
        node.caption=text;
        body.append(text);
      }
    }
    const grouped=new Map();
    for (const edge of edges) {
      if (!grouped.has(edge.title)) grouped.set(edge.title,[]);
      grouped.get(edge.title).push(edge);
    }
    for (const group of svg.querySelectorAll('g.edge')) {
      const key=group.querySelector('title')?.textContent;
      const edge=grouped.get(key)?.shift();
      if (edge) edge.shape=group;
    }
    paint();
  }
  function setSplit(value) {
    split=Math.max(10,Math.min(90,value));
    root.style.setProperty('--editor-width',split+'%');
    byId('splitter').setAttribute('aria-valuenow',Math.round(split));
  }
  function showEditor(visible) {
    root.classList.toggle('editor-collapsed',!visible);
    byId('toggle-btn').setAttribute('aria-pressed',visible);
    byId('diagram-mode').setAttribute('aria-pressed',!visible);
    byId('editor-pane').inert=!visible;
    byId('review-pane').inert=phone.matches && visible;
    resize();
  }
  function menu(open) {
    byId('more').setAttribute('aria-expanded',open);
    byId('tools').classList.toggle('visible',open);
  }
  function showDiagram() {
    showEditor(false);
    if (format.value!=='svg' || raw.checked) {
      format.value='svg';raw.checked=false;
      render();
    }
  }
  function mount(source, renderGraph) {
    editor=source;
    render=renderGraph;
    if (params.has('review')) {
      try {
        const bundle=JSON.parse(LZString.decompressFromEncodedURIComponent(params.get('review')));
        restore(bundle);
      } catch {
        set('status','Unable to read the review. Open a saved file.');
      }
    }
    showEditor(!phone.matches && !presentation);
    phone.addEventListener('change',()=>showEditor(!phone.matches && !presentation));
    compact.addEventListener('change',()=>menu(false));
    const observer=new ResizeObserver(resize);
    observer.observe(diagram);
    observer.observe(byId('editor-pane'));
    byId('toggle-btn').onclick=()=>showEditor(phone.matches || root.classList.contains('editor-collapsed'));
    byId('diagram-mode').onclick=showDiagram;
    byId('splitter').onkeydown=e=>{
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();
        setSplit(split+(e.key==='ArrowLeft'?-2:2));
      }
    };
    byId('return').onclick=()=>{
      format.value='svg';raw.checked=false;
      render();
    };
    byId('zoom').onclick=e=>{
      if (!viewport) return;
      const control=e.target.closest('button')?.id;
      if (control==='fit') fit();
      if (control==='in' || control==='out') {
        fitted=false;
        viewport[control==='in'?'zoomIn':'zoomOut']();
      }
    };
    byId('nodes').onchange=e=>choose(e.target.value,true);
    note.addEventListener('input',()=>{
      if (!nodes.has(selected)) return;
      if (note.value.length) notes.set(selected,note.value);
      else notes.delete(selected);
      paint();
      remember();
    });
    byId('more').onclick=()=>menu(!byId('tools').classList.contains('visible'));
    document.addEventListener('click',e=>{
      if (!e.target.closest('#tools,#more') || e.target.closest('#share,#open,#download')) menu(false);
    });
    document.addEventListener('keydown',e=>{
      if (e.key==='Escape' && byId('tools').classList.contains('visible')) {
        menu(false);
        byId('more').focus();
      }
    });
    for (const control of [raw,format]) control.addEventListener('change',()=>{
      menu(false);
      if (phone.matches) showEditor(false);
    });
    byId('save').onclick=save;
    byId('open').onclick=()=>{
      set('open-error','');
      byId('file').value='';
      byId('open-dialog').showModal();
    };
    for (const close of document.querySelectorAll('.close')) close.onclick=()=>close.closest('dialog').close();
    for (const [id,dot] of [['dependencies',dependencies],['original',original]]) {
      byId(id).onclick=()=>load({engine:'dot',dot}).catch(e=>set('open-error',e.message));
    }
    byId('file').onchange=async e=>{
      const file=e.target.files[0];
      if (!file) return;
      try {
        const text=await file.text();
        const data=file.name.endsWith('.json')||text.trimStart().startsWith('{') ?
          JSON.parse(text) : {dot:text,engine:'dot'};
        await load(data);
      } catch (err) {
        set('open-error',err instanceof SyntaxError ? 'Invalid JSON. Choose a saved review file.' : err.message);
        e.target.value='';
      }
    };
    for (const btn of document.querySelectorAll('[data-copy]')) {
      const input=byId(btn.dataset.copy);
      input.onclick=()=>input.select();
      btn.onclick=async()=>{
        input.select();
        try {
          if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(input.value);
          else if (!document.execCommand('copy')) throw Error();
          set('copy-status',input===byId('review-url')?'Review link copied':'Graph link copied');
        } catch {
          set('copy-status','Link selected. Use Copy on your device.');
        }
      };
    }
    byId('undo').onclick=()=>{editor.undo();editor.focus()};
    byId('redo').onclick=()=>{editor.redo();editor.focus()};
    byId('search').onclick=()=>{editor.focus();editor.execCommand('find')};
    byId('settings').onclick=()=>editor.showSettingsMenu();
    document.addEventListener('focusin',event=>{
      if (!event.target.closest('#ace_settingsmenu')) return;
      const close=document.querySelector('.ace_closeButton');
      if (!close || close.hasAttribute('role')) return;
      close.setAttribute('aria-label','Close settings');
      close.setAttribute('role','button');
      close.tabIndex=0;
      close.onkeydown=e=>{
        if (e.key===' ' || e.key==='Enter') {
          e.preventDefault();
          close.click();
        }
      };
    });
    function updateCursor() {
      const {row,column}=editor.getCursorPosition();
      set('cursor','Ln '+(row+1)+', Col '+(column+1));
      set('lines',plural(editor.session.getLength(),'line'));
    }
    editor.selection.on('changeCursor',updateCursor);
    editor.session.on('change',updateCursor);
    updateCursor();
  }
  return {mount,prepare,attach,resize,setSplit,share,remember,restore,error};
})();
