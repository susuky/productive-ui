// Route a published chapter through its existing Kanso note before the reader changes context.
export function installCourseNoteNavigation(parentOrigin, routes = {}, doc = document) {
  const view = doc.defaultView;
  if (!view) return () => {};
  const pagePath = value => value.replace(/^\/course-preview\/[^/]+/, "").replace(/\/index\.html?$/i, "/");
  const path = pagePath(view.location.pathname);
  const decode = value => { try { return decodeURIComponent(value); } catch { return value; } };
  const routeNote = (key, file = path) => {
    const target = file + (key ? "#" + key : "");
    return Object.prototype.hasOwnProperty.call(routes,target) ? routes[target] : undefined;
  };
  const anchors = Object.keys(routes).filter(key => key.startsWith(path + "#")).map(key => key.slice(path.length + 1));
  const owners = new Set(anchors.map(id => doc.getElementById(id)?.parentElement).filter(Boolean));
  const fullReader = url => {
    url.searchParams.delete("kansoParent"); url.searchParams.delete("kansoEmbedded");
    view.open(url.href,"_blank","noopener");
  };
  const owner = hash => {
    const id = decode(hash.slice(1)), noteId = routeNote(id);
    if (noteId) return { id,noteId };
    for (let node = doc.getElementById(id); node; node = node.parentElement) {
      if (routeNote(node.id)) return { id:node.id,noteId:routeNote(node.id) };
      if (node.id && owners.has(node.parentElement)) return { id:node.id };
    }
    return null;
  };
  const current = owner(view.location.hash);
  const click = event => {
    const anchor = event.target?.closest?.("a[href]");
    if (!anchor || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || anchor.target === "_blank") return;
    const url = new URL(anchor.href,view.location.href);
    const internal = anchor.getAttribute("data-kanso-note") || url.searchParams.get("note");
    if (internal && (anchor.hasAttribute("data-kanso-note") || url.pathname === "/" || url.origin === parentOrigin)) {
      event.preventDefault(); event.stopImmediatePropagation();
      view.parent.postMessage({type:"kanso-open-note",id:internal,block:url.searchParams.get("block") || undefined},parentOrigin);
      return;
    }
    if (url.origin !== view.location.origin) {
      if (url.protocol === "http:" || url.protocol === "https:") {
        event.preventDefault(); event.stopImmediatePropagation();
        view.open(url.href, "_blank", "noopener,noreferrer");
      }
      return;
    }
    const image = anchor.querySelector("img");
    if (image && !anchor.hasAttribute("download") && /\.(?:avif|bmp|gif|jpe?g|png|webp|svg)$/i.test(url.pathname)) {
      event.preventDefault(); event.stopImmediatePropagation();
      view.parent.postMessage({ type: "kanso-open-image", url: url.href, alt: image.alt || "" }, parentOrigin);
      return;
    }
    const targetPath = pagePath(url.pathname);
    if (targetPath !== path) {
      const noteId = routeNote(decode(url.hash.slice(1)),targetPath);
      if (!noteId && !/\.html?$|\/$/i.test(url.pathname)) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (noteId) view.parent.postMessage({type:"kanso-open-note",id:noteId,block:url.hash ? "course-anchor:"+decode(url.hash.slice(1)) : undefined},parentOrigin);
      else fullReader(url);
      return;
    }
    if (!url.hash) return;
    const target = owner(url.hash);
    if (!target || target.id === current?.id) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (target.noteId) view.parent.postMessage({type:"kanso-open-note",id:target.noteId,block:"course-anchor:"+decode(url.hash.slice(1))},parentOrigin);
    else fullReader(url);
  };
  doc.addEventListener("click",click,true);
  return () => doc.removeEventListener("click",click,true);
}

// Shared by the isolated course preview and the parent-owned Markdown preview.
export function installCourseReadingBridge(parentOrigin, doc = document, onEvent) {
  const view=doc.defaultView;
  if(!view)return()=>{};
  let timer, pending, highlight, observer, settledTarget, settledHash, restoreFrame = 0, routed = false, disposed = false, interacted = false;
  const send=data=>{if(disposed)return;if(onEvent)onEvent(data);else view.parent.postMessage(data,parentOrigin);};
  const position=()=>{
    const sourceLength=Number(doc.documentElement.dataset.kansoSourceLength),source=anchor().match(/^kanso-md-pos-(\d+)$/);
    if(sourceLength>0&&source)return Math.max(0,Math.min(1,Number(source[1])/sourceLength));
    const el=doc.scrollingElement||doc.documentElement;return Math.max(0,Math.min(1,el.scrollTop/Math.max(1,el.scrollHeight-el.clientHeight)));
  };
  const rendered=el=>{const rect=el.getBoundingClientRect();return rect.width>0&&rect.height>0&&view.getComputedStyle(el).visibility!=="hidden";};
  const readingBlocks="h1,h2,h3,h4,h5,h6,p,li,pre,blockquote,td,th,figcaption";
  // Published reading blocks stay stable when the interactive labs redraw.
  const blocks=scope=>Array.from(scope.querySelectorAll(readingBlocks)).filter(el=>!el.closest(".topic-lab,.algorithm-lab,[data-sd-scene]")&&!el.querySelector(readingBlocks));
  const readingEdge=()=>Math.max(0,doc.querySelector(".reader-tools")?.getBoundingClientRect().bottom||0);
  const readerAnchor=()=>{
    const article=Array.from(doc.querySelectorAll("article[data-reading-view]")).find(rendered);
    if(!article)return "";
    const edge=readingEdge(),target=blocks(article).find(el=>rendered(el)&&el.getBoundingClientRect().bottom>edge);
    if(!target||target.getBoundingClientRect().top>=view.innerHeight)return "";
    const unit=target.closest(".lesson-unit[data-lesson]");
    if(!unit&&article.dataset.readingView==="unit")return "";
    const scope=unit||article,rect=target.getBoundingClientRect();
    // Positive offsets keep the block within the viewport; negative offsets keep the same part of a tall block.
    const offset=(rect.top-edge)/(rect.top<edge?rect.height:Math.max(1,view.innerHeight-edge));
    return "kanso-reader:"+JSON.stringify({owner:unit?.getAttribute("data-lesson")||article.id,view:article.dataset.readingView,block:blocks(scope).indexOf(target),offset:Number(offset.toFixed(5))});
  };
  const anchor=()=>{
    const reader=readerAnchor();if(reader)return reader;
    const units=Array.from(doc.querySelectorAll(".lesson-unit[data-lesson]")).filter(rendered);
    // The practice panel belongs to every unit. Keep the actual unit even below its last heading.
    if(units.length===1)return units[0].getAttribute("data-lesson")||"";
    return Array.from(doc.querySelectorAll("h1[id],h2[id],h3[id],section[id],p[id]")).find(el=>rendered(el)&&el.getBoundingClientRect().bottom>0)?.id||"";
  };
  const sample=()=>doc.readyState==="complete"&&rendered(doc.documentElement)?{type:"kanso-reading-position",position:position(),anchor:anchor()}:null;
  const report=()=>{const data=sample();if(data)send(data);};
  const input=()=>{const first=!interacted;interacted=true;if(pending){pending=null;routed=false;view.cancelAnimationFrame(restoreFrame);restoreFrame=0;send({type:"kanso-reading-restored",found:false});}if(first)report();};
  const scroll=()=>{
    if(!interacted||pending)return;
    // Hidden iframes lose their layout and report scrollTop=0. Preserve the
    // last visible sample even when its delayed send runs after navigation.
    const data=sample();
    if(!data)return;
    clearTimeout(timer);timer=setTimeout(()=>send(data),400);
  };
  const selection=()=>{
    const text=doc.getSelection()?.toString().trim()||"";
    const data=text?sample():null;
    if(data)send({...data,type:"kanso-reading-selection",text:text.slice(0,10000)});
    else if(!text)send({type:"kanso-reading-selection",text:""});
  };
  const routeFor=target=>{
    const routes=Array.from(doc.querySelectorAll('a[href^="#"]')).map(link=>{
      const hash=link.getAttribute("href");
      try{return {hash,id:decodeURIComponent(hash.slice(1)),values:[...new URLSearchParams(hash.slice(1)).values()]};}catch{return {hash,id:"",values:[]};}
    });
    for(let node=target;node&&!node.matches("main,[role=main],body,html");node=node.parentElement){
      const ids=[node.id,node.getAttribute("data-lesson")].filter(Boolean);
      const route=routes.find(item=>ids.includes(item.id)||item.values.some(value=>ids.includes(value)));
      if(route)return route.hash;
    }
    return "";
  };
  const nextFrame=()=>{if(!restoreFrame)restoreFrame=view.requestAnimationFrame(()=>{restoreFrame=0;restore();});};
  const hashchange=()=>{if(pending){routed=false;settledTarget=settledHash=undefined;nextFrame();}else if(interacted){clearTimeout(timer);view.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{if(interacted&&!pending){clearTimeout(timer);report();}}));}};
  const reveal=(target,readingView)=>{
    const route=routeFor(target);
    if(route&&view.location.hash!==route){routed=true;view.location.replace(new URL(route,view.location.href).href);return false;}
    if(readingView&&target.closest("article")?.dataset.readingView!==readingView){
      const toggle=doc.querySelector('button[data-reading-view="'+readingView+'"]');
      if(toggle){toggle.click();nextFrame();return false;}
    }
    return rendered(target);
  };
  const restore=()=>{
    if(!pending||routed||restoreFrame||doc.readyState!=="complete"||!rendered(doc.documentElement))return;
    let cursor=null;
    if(pending.anchor?.startsWith("kanso-reader:")){try{cursor=JSON.parse(pending.anchor.slice("kanso-reader:".length));}catch{}}
    const savedAnchor=pending.anchor?doc.getElementById(cursor?.owner||pending.anchor):null;
    const scope=savedAnchor?.closest(".lesson-unit[data-lesson]")||savedAnchor;
    let target=cursor&&scope?blocks(scope)[cursor.block]:savedAnchor;
    let quoteFound=true;
    const markdown=/^kanso-md-pos-\d+$/.test(pending.anchor||"");
    // Routed readers fetch their article after the document load event.
    if(pending.anchor&&!target&&!markdown&&!pending.quote)return;
    if(target&&!pending.quote&&!reveal(target,cursor?.view))return;
    if(!target&&markdown){
      const offset=Number(pending.anchor.slice("kanso-md-pos-".length));
      target=Array.from(doc.querySelectorAll('[id^="kanso-md-pos-"]')).filter(el=>Number(el.id.slice("kanso-md-pos-".length))<=offset).at(-1)||null;
    }
    if(pending.quote){
      const quote=String(pending.quote).replace(/\s+/g," ").toLowerCase(),quoteScope=scope?.closest("article")||scope;
      target=Array.from(doc.querySelectorAll("p,li,h1,h2,h3,h4,h5,h6,blockquote,td,th,pre,.cm-line"))
        .filter(el=>!el.closest('nav,[role="navigation"],.toc,.mobile-toc')&&el.textContent?.replace(/\s+/g," ").toLowerCase().includes(quote))
        .sort((a,b)=>Number(Boolean(quoteScope?.contains(b)))-Number(Boolean(quoteScope?.contains(a)))||Number(rendered(b))-Number(rendered(a))||(a.textContent?.length||0)-(b.textContent?.length||0))[0]||null;
      quoteFound=Boolean(target);
      // Edited quotations return to their saved section and release restoration.
      // Waiting indefinitely here suppresses subsequent reading-position updates.
      if(!target)target=savedAnchor;
      if(!target||!reveal(target,cursor?.view))return;
    }
    // Publisher routers focus their section in animation frames after rendering.
    // Finish that route focus before applying the exact saved reading position.
    if(settledTarget!==target||settledHash!==view.location.hash){settledTarget=target;settledHash=view.location.hash;nextFrame();return;}
    const useAnchor=target&&(pending.quote||markdown||typeof pending.position!=="number");
    if(target&&cursor&&!pending.quote){
      const rect=target.getBoundingClientRect(),edge=readingEdge();
      const offset=cursor.offset*(cursor.offset<0?rect.height:Math.max(1,view.innerHeight-edge));
      const el=doc.scrollingElement||doc.documentElement;
      el.scrollTop+=rect.top-edge-offset;
    } else if(useAnchor){target.scrollIntoView({block:pending.quote?"center":"start"});if(highlight)highlight.style.removeProperty("background");highlight=pending.quote&&quoteFound?target:null;if(highlight)highlight.style.background="color-mix(in srgb,#e8bd50 25%,transparent)";}
    else if(typeof pending.position==="number"){const el=doc.scrollingElement||doc.documentElement;if(el.scrollHeight<=el.clientHeight&&pending.position>0)return;el.scrollTop=pending.position*(el.scrollHeight-el.clientHeight);}
    send({type:"kanso-reading-restored",found:!pending.quote||quoteFound});
    pending=null;report();
  };
  const message=event=>{
    if(event.source!==view.parent||event.origin!==parentOrigin||event.data?.type!=="kanso-reading-restore")return;
    clearTimeout(timer);view.cancelAnimationFrame(restoreFrame);restoreFrame=0;interacted=false;settledTarget=settledHash=undefined;
    pending=event.data;restore();
  };
  for(const name of ["wheel","pointerdown","touchstart","keydown"])doc.addEventListener(name,input,{capture:true,passive:true});
  doc.addEventListener("scroll",scroll,true);
  doc.addEventListener("selectionchange",selection);
  view.addEventListener("message",message);
  view.addEventListener("load",restore);
  view.addEventListener("hashchange",hashchange);
  observer=new view.MutationObserver(()=>{if(pending)restore();});
  observer.observe(doc.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class","style"]});
  send({type:"kanso-reading-ready"});
  return()=>{disposed=true;clearTimeout(timer);view.cancelAnimationFrame(restoreFrame);observer.disconnect();for(const name of ["wheel","pointerdown","touchstart","keydown"])doc.removeEventListener(name,input,true);doc.removeEventListener("scroll",scroll,true);doc.removeEventListener("selectionchange",selection);try{view.removeEventListener("message",message);view.removeEventListener("load",restore);view.removeEventListener("hashchange",hashchange);}catch{/* Removed iframe windows no longer expose their listeners. */}};
}
