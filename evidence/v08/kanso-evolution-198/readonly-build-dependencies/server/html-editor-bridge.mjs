import { installTextEditing } from "./html-text-editing.mjs";
import { installImageEditing } from "./html-image-editing.mjs";
import { installSvgEditing } from "./html-svg-editing.mjs";
import { installRenderedEditing } from "./html-rendered-runtime.mjs";

function previewBridge(expected, filename, initialSource, setupSvgEditing, setupRenderedEditing, setupImageEditing, setupTextEditing) {
  const renderedEditing = setupRenderedEditing();
  let channel = null, selecting = false, selected = null, editing = null, inspectorOpen = false;
  let savedRange = null, composing = false, held = false, pendingCommit = false;
  let pendingTabFocus = null;
  const outline = document.createElement("div");
  outline.setAttribute("data-kanso-overlay", "");
  outline.setAttribute("data-kanso-selection-outline", "");
  outline.setAttribute("aria-hidden", "true");
  outline.style.cssText = "position:fixed;pointer-events:none;border:2px solid #73816b;background:#73816b08;z-index:2147483646;display:none;box-sizing:border-box;border-radius:3px";
  document.documentElement.append(outline);
  const hoverOutline = outline.cloneNode();
  hoverOutline.removeAttribute("data-kanso-selection-outline");
  hoverOutline.setAttribute("data-kanso-hover-outline", "");
  hoverOutline.style.border = "1px dashed #73816b";
  hoverOutline.style.background = "transparent";
  document.documentElement.append(hoverOutline);
  const toolsHost = document.createElement("div");
  toolsHost.setAttribute("data-kanso-overlay", "");
  toolsHost.setAttribute("popover", "manual");
  toolsHost.style.cssText = "position:fixed;inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;z-index:2147483647";
  const shadow = toolsHost.attachShadow({mode:"open"});
  const sheet = document.createElement("style");
  sheet.textContent = ":host{font:13px system-ui,sans-serif;color:#243127}*{box-sizing:border-box}.bar{display:flex;align-items:center;gap:2px;padding:4px;border:1px solid #d2d9ce;border-radius:9px;background:#fff;box-shadow:0 4px 16px #18241a24;max-inline-size:calc(100vw - 16px);overflow-x:auto;scrollbar-width:thin}.bar button{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:none;min-inline-size:32px;min-block-size:32px;padding:5px 7px;border:0;border-radius:5px;background:transparent;color:inherit;font:inherit;cursor:pointer;white-space:nowrap}.bar button[hidden]{display:none}.bar button:focus-visible{outline:2px solid #49643e;outline-offset:1px}.bar button[aria-pressed=true]{background:#dfe9d8;box-shadow:inset 0 0 0 1px #73816b}.bar button[data-action=remove]{color:#9a382b}.bar svg{inline-size:16px;block-size:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.bar [role=separator]{block-size:20px;border-inline-start:1px solid #dfe3db;margin-inline:3px}.bar [role=group]{display:flex;align-items:center;gap:2px}@media(hover:hover){.bar button:hover{background:#eff2eb}}@media(pointer:coarse){.bar button{min-inline-size:44px;min-block-size:44px}}@media(forced-colors:active){.bar{border-color:ButtonText}.bar button[aria-pressed=true]{outline:2px solid Highlight}}";
  const bar=document.createElement("div");
  bar.className="bar";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","內容操作");
  shadow.append(sheet,bar);document.documentElement.append(toolsHost);
  const nativePopover=typeof toolsHost.showPopover==="function";
  if(!nativePopover)toolsHost.style.display="none";
  let toolbarTarget=null,toolbarKind="",dragSource=null,toolsDismissed=false,toolbarDocked=false;
  const dockTools = enabled => { if (toolbarDocked !== enabled) { toolbarDocked=enabled; channel?.postMessage({type:"toolbar-docked",enabled}); } };
  let blockTarget=null,insertion=null,dragPlacement=null,dragGesture=null,dragScroll=0,suppressGripClick=false,hoveredElement=null;
  const generatedInfo = new WeakMap(), tabStops = new Map();
  let pendingGenerated = null, generatedSequence = 0;
  const generatedIds = new WeakMap(), outlineElements = new Map();
  let outlineOpen = false, outlineFrame = 0;
  const icons={menu:'<circle cx="3" cy="8" r="1"/><circle cx="8" cy="8" r="1"/><circle cx="13" cy="8" r="1"/>',add:'<path d="M8 2v12M2 8h12"/>',up:'<path d="m3 9 5-5 5 5M8 4v10"/>',down:'<path d="m3 7 5 5 5-5M8 2v10"/>',copy:'<rect x="5" y="5" width="9" height="9" rx="1"/><path d="M11 3V2H2v9h1"/>',remove:'<path d="M2 4h12M6 4V2h4v2M4 4l1 10h6l1-10M6 7v4M10 7v4"/>',settings:'<path d="M2 4h12M2 12h12M5 2v4M11 10v4"/>',drag:'<path d="M5 3h0M11 3h0M5 8h0M11 8h0M5 13h0M11 13h0" stroke-width="3"/>',image:'<rect x="1" y="2" width="14" height="12" rx="1"/><path d="m1 11 4-4 4 4 3-3 3 3"/><circle cx="11" cy="5" r="1"/>',link:'<path d="m6 10 4-4M5 11l-1 1a3 3 0 0 1-4-4l3-3a3 3 0 0 1 4 0m2 0 1-1a3 3 0 0 1 4 4l-3 3a3 3 0 0 1-4 0"/>',assistant:'<path d="m8 1 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>',close:'<path d="m3 3 10 10M13 3 3 13"/>'};
  const toolButton=(action,label,icon,text)=>{
    const b=document.createElement("button");b.type="button";b.dataset.action=action;b.setAttribute("aria-label",label);b.title=label;
    if(icon)b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true">'+icons[icon]+'</svg>';
    if(text)b.append(document.createTextNode(text));return b;
  };
  const toolbarVisible=(visible)=>{
    if(nativePopover){if(visible&&!toolsHost.matches(":popover-open"))toolsHost.showPopover();if(!visible&&toolsHost.matches(":popover-open"))toolsHost.hidePopover();}
    else toolsHost.style.display=visible?"block":"none";
  };
  const blockElement=(el)=>{
    const widget = el?.closest("[data-kanso-widget]");
    if (widget) return widget;
    // A heading and its number/icon form one layout row. Insert and drag next
    // to that row instead of adding another item inside its flex layout.
    const heading=el?.closest("h1,h2,h3,h4,h5,h6")||el?.parentElement?.querySelector(":scope > h1,:scope > h2,:scope > h3,:scope > h4,:scope > h5,:scope > h6");
    const row=heading?.parentElement;
    if(row&&/^(DIV|HEADER|HGROUP)$/.test(row.tagName)&&[...row.children].every(child=>child===heading||/^(SPAN|B|STRONG|I|EM|SVG)$/.test(child.tagName)))return row;
    if (generatedInfo.has(el)) return el;
    let block=el;
    while(block?.parentElement&&/^(A|ABBR|B|CODE|EM|I|MARK|SMALL|SPAN|STRONG|SUB|SUP|U|TD|TH|TR|TBODY|THEAD|TFOOT|LI)$/.test(block.tagName))block=block.parentElement.closest("[data-kanso-node]");
    return block||el;
  };
  const showTools=(el)=>{
    if(!selecting||!el||!el.isConnected||el.matches("html,body,main,[role=main]")||inspectorOpen||dragSource||toolsDismissed){toolbarVisible(false);dockTools(false);return;}
    toolbarTarget=el;
    const image=el.tagName==="IMG"||el.tagName==="FIGURE"&&el.querySelector("img");
    const dynamic = generatedInfo.has(el), widget = el.hasAttribute("data-kanso-widget");
    const item = generatedInfo.get(el);
    const kind=widget?"widget":dynamic?(item.row?"generated-row":canEdit(el)?"generated":"generated-view"):image?"image":"block";
    const svgPart = svgEditing.isPart(el);
    if(svgPart) {
      const text = svgEditing.isText(el);
      const svgKind = text ? "svg-text" : "svg-shape";
      if (toolbarKind !== svgKind) {
        toolbarKind = svgKind;
        const label = text ? "改圖中文字" : "調整圖形";
        bar.replaceChildren(toolButton("settings", label, "settings", label), toolButton("close", "收起內容操作", "close"));
      }
    } else if(toolbarKind!==kind){
      toolbarKind=kind;bar.replaceChildren();
      const group=document.createElement("div");group.setAttribute("role","group");group.setAttribute("aria-label","區塊操作");
      if(widget)group.append(toolButton("widget","編輯互動","settings","編輯互動"));
      else if(image)group.append(toolButton("image","更換圖片","image","更換"));
      else if(dynamic){
        group.append(toolButton("add","在後面新增","add"));
        if(canEdit(el))group.append(toolButton("edit-text","編輯文字","settings","編輯文字"));
        group.append(toolButton("up","上移","up"),toolButton("down","下移","down"));
      }
      else group.append(toolButton("add","在後面新增","add"),toolButton("up","上移","up"),toolButton("down","下移","down"));
      const sep=document.createElement("span");sep.setAttribute("role","separator");sep.setAttribute("aria-orientation","vertical");
      const more=document.createElement("div");more.setAttribute("role","group");more.setAttribute("aria-label","其他操作");
      more.append(toolButton("copy","複製","copy"),toolButton("remove","刪除","remove"));

      more.append(toolButton("menu","區塊操作","menu"),toolButton("close","收起內容操作","close"));
      bar.append(group,sep,more);
      [...bar.querySelectorAll("button")].forEach((b,i)=>b.tabIndex=i?-1:0);
    }
    if(item?.row && !item.rendered){
      const up=bar.querySelector('[data-action="up"]');if(up)up.disabled = item.row.index === 0;
      const down=bar.querySelector('[data-action="down"]');if(down)down.disabled = item.row.index === item.row.count - 1;
    }
    if(!bar.querySelector('button:not(:disabled)[tabindex="0"]')){
      for(const b of bar.querySelectorAll("button"))b.tabIndex=-1;
      const first=bar.querySelector("button:not(:disabled)");if(first)first.tabIndex=0;
    }
    const textButton=bar.querySelector('[data-action="edit-text"]');
    if(textButton)textButton.hidden=editing?.element===el;
    // Generated rows can replace their DOM while their text is committed.
    // Keep their actions in the fixed editor toolbar throughout the selection.
    if (dynamic) { dockTools(true); toolbarVisible(false); return; }
    toolbarVisible(true);
    // A diagram is a single interaction surface: the tools for a selected
    // SVG part belong outside the diagram, not over neighboring parts.
    const surface=svgPart?(el.closest("svg")||el):el;
    const rect=surface.getBoundingClientRect(),bounds=bar.getBoundingClientRect();
    const viewport=window.visualViewport,top=viewport?.offsetTop||0,bottom=top+(viewport?.height||innerHeight);
    const x=Math.max(8,Math.min(rect.left,innerWidth-bounds.width-8));
    const candidates=[{x:rect.left-bounds.width-64,y:rect.top},{x:rect.right+10,y:rect.top},{x,y:rect.top-bounds.height-7},{x,y:rect.bottom+7}];
    const obstacles=[...document.body.querySelectorAll("p,h1,h2,h3,h4,h5,h6,li,td,th,dt,dd,figcaption,summary,label,strong,b,em,i,u,a,span,pre,code,button,img,input,select,textarea,canvas,svg,math,[data-kanso-formula],[data-kanso-widget]")]
      .filter(node=>node!==el&&!node.contains(el)&&!node.closest("[data-kanso-overlay]")&&node.getClientRects().length).map(node=>node.getBoundingClientRect());
    for(const host of [blockControl.host,insertControl.host]){const box=host.getBoundingClientRect();if(box.width&&box.height)obstacles.push(box);}
    const place=candidates.find(point=>point.x>=8&&point.x+bounds.width<=innerWidth-8&&point.y>=top+5&&point.y+bounds.height<=bottom-5&&
      !obstacles.some(box=>point.x<box.right&&point.x+bounds.width>box.left&&point.y<box.bottom&&point.y+bounds.height>box.top));
    // Dense pages use the editor's fixed toolbar; no content is covered.
    dockTools(!place);
    if(place){toolsHost.style.left=place.x+"px";toolsHost.style.top=place.y+"px";}
    toolbarVisible(Boolean(place)&&rect.bottom>=top&&rect.top<=bottom);
  };
  bar.addEventListener("pointerdown",event=>{if(event.target.closest("button")?.dataset.action!=="drag")event.preventDefault();});
  bar.addEventListener("focusin",event=>{for(const b of bar.querySelectorAll("button"))b.tabIndex=b===event.target?0:-1;});
  bar.addEventListener("keydown",event=>{
    if(event.key==="Escape"){event.preventDefault();event.stopPropagation();(editing?.element||selected)?.focus({preventScroll:true});toolsDismissed=true;toolbarVisible(false);return;}
    const items=[...bar.querySelectorAll("button:not(:disabled)")].filter(button=>button.getClientRects().length),index=items.indexOf(event.target),rtl=getComputedStyle(bar).direction==="rtl";
    const step=event.key==="ArrowRight"?(rtl?-1:1):event.key==="ArrowLeft"?(rtl?1:-1):0;
    const next=event.key==="Home"?0:event.key==="End"?items.length-1:step?(index+step+items.length)%items.length:-1;
    if(next>=0){event.preventDefault();event.stopPropagation();items[next].focus();}
  });
  bar.addEventListener("click",event=>{
    event.stopPropagation();const action=event.target.closest("button")?.dataset.action;if(!action||!toolbarTarget)return;
    if(["bold","italic","underline"].includes(action)){format({command:action});showTools(toolbarTarget);return;}
    if(action==="close"){toolsDismissed=true;toolbarVisible(false);return;}
    if(action==="menu"){const box=event.target.closest("button").getBoundingClientRect();openContextMenu(toolbarTarget,{x:box.left,y:box.bottom});return;}
    if(action==="edit-text"){beginEdit(toolbarTarget);return;}
    const target=toolbarTarget;
    if(editing && ["up","down","copy","remove","assistant"].includes(action))finishEdit(true);
    const dynamic = generatedInfo.get(target);
    if(action==="add"){openInsertion(target,"after");return;}
    if(action==="link")held=true;
    channel?.postMessage({type:"action",action,id:target.dataset.kansoNode,path:filename,generated:dynamic?.target});
  });
  // Handles belong to the content, independently of the context toolbar.
  const makeOverlay = name => {
    const host=document.createElement("div");host.setAttribute("data-kanso-overlay","");host.setAttribute(name,"");host.setAttribute("popover","manual");
    host.style.cssText="position:fixed;inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;z-index:2147483647";
    const root=host.attachShadow({mode:"open"});
    const style=document.createElement("style");
    style.textContent=":host{color:#33482e;font:13px system-ui,sans-serif}button{box-sizing:border-box;display:grid;place-items:center;inline-size:30px;block-size:30px;border:1px solid #d2d9ce;border-radius:6px;background:#fff;color:inherit;box-shadow:0 2px 5px #17251e18;cursor:pointer}button[data-action=drag]{cursor:grab}button:active{cursor:grabbing}button:focus-visible{outline:2px solid #49643e;outline-offset:2px}svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}@media(hover:hover){button:hover{background:#edf2e9}}@media(pointer:coarse){button{inline-size:44px;block-size:44px}}";
    root.append(style);document.documentElement.append(host);
    return {host,root};
  };
  const blockControl=makeOverlay("data-kanso-block-handle"),insertControl=makeOverlay("data-kanso-insert-control");
  const grip=toolButton("drag","移動區塊","drag");grip.style.touchAction="none";blockControl.root.append(grip);
  const insertButton=toolButton("insert","在此新增","add");insertButton.setAttribute("aria-haspopup","menu");insertControl.root.append(insertButton);
  const insertionLine=document.createElement("div");insertionLine.setAttribute("data-kanso-overlay","");insertionLine.setAttribute("data-kanso-insertion-line","");insertionLine.setAttribute("aria-hidden","true");
  insertionLine.style.cssText="position:fixed;pointer-events:none;display:none;background:#496b42;border-radius:2px;z-index:2147483646";document.documentElement.append(insertionLine);
  const visibleLayer=(host,visible)=>{
    if(typeof host.showPopover==="function"){
      if(visible&&!host.matches(":popover-open"))host.showPopover();
      if(!visible&&host.matches(":popover-open"))host.hidePopover();
    }else host.style.display=visible?"block":"none";
  };
  const showBlockHandle=el=>{
    if(dragSource)return;
    if(!selecting||editing||inspectorOpen||!el?.isConnected||svgEditing.isPart(el)){blockTarget=null;visibleLayer(blockControl.host,false);return;}
    const target=blockElement(el),r=target?.getBoundingClientRect();
    if(!r||r.bottom<0||r.top>innerHeight||r.height>innerHeight*1.5||/^(HTML|BODY|MAIN)$/.test(target.tagName)){blockTarget=null;visibleLayer(blockControl.host,false);return;}
    blockTarget=target;
    const size=matchMedia("(pointer:coarse)").matches?44:30;
    // A crowded gutter uses the block menu without covering lesson content.
    if(r.left<size+9){blockTarget=null;visibleLayer(blockControl.host,false);return;}
    blockControl.host.style.left=Math.max(4,r.left-size-5)+"px";
    blockControl.host.style.top=Math.max(4,r.top)+"px";
    visibleLayer(blockControl.host,true);
  };
  const clearInsertion=()=>{insertion=null;insertionLine.style.display="none";visibleLayer(insertControl.host,false);};
  // The content and its controls share a reachable region. Keep their target
  // while crossing the gutter, including diagonal approaches and pauses.
  const inControlRegion=point=>{
    if(!blockTarget?.isConnected)return false;
    const content=blockTarget.getBoundingClientRect();
    const contains=r=>point.x>=r.left&&point.x<=r.right&&point.y>=r.top&&point.y<=r.bottom;
    for(const host of [blockControl.host,insertControl.host]){
      const control=host.getBoundingClientRect();
      if(!control.width||!control.height)continue;
      if(contains(control))return true;
      if(!contains(content)&&contains({left:Math.min(content.left,control.left)-2,right:Math.max(content.right,control.right)+2,top:Math.min(content.top,control.top)-2,bottom:Math.max(content.bottom,control.bottom)+2}))return true;
    }
    return false;
  };
  const paintInsertion=(target,position,withButton=true,vertical=false)=>{
    const r=target.getBoundingClientRect(),atStart=position==="before";
    const x=vertical?(atStart?r.left:r.right):r.left;
    const y=vertical?r.top:position==="inside"?r.top+Math.min(20,r.height/2):atStart?r.top:r.bottom;
    Object.assign(insertionLine.style,{display:"block",left:x+"px",top:y+"px",width:(vertical?2:r.width)+"px",height:(vertical?r.height:2)+"px"});
    const size=matchMedia("(pointer:coarse)").matches?44:30;
    let buttonX=Math.max(4,r.left-size-5),buttonY=Math.max(4,Math.min(y-size/2,innerHeight-size-4));
    const handle=blockControl.host.getBoundingClientRect();
    if(withButton&&handle.width&&buttonX<handle.right&&buttonX+size>handle.left&&buttonY<handle.bottom&&buttonY+size>handle.top)
      buttonX=handle.left>=size+8?handle.left-size-4:Math.min(innerWidth-size-4,handle.right+4);
    Object.assign(insertControl.host.style,{left:buttonX+"px",top:buttonY+"px"});
    visibleLayer(insertControl.host,withButton);
    return {left:Math.max(8,r.left),top:Math.max(8,Math.min(y,innerHeight-8))};
  };
  const prepareTarget=el=>{
    if(el&&!el.hasAttribute("data-kanso-node"))enableGenerated(el,{id:idForGenerated(el),editable:Boolean(generatedTarget(el).editable),rich:true,rendered:true});
    return el;
  };
  const visibleInsertionTarget=()=>{
    if(selected?.isConnected)return blockElement(selected);
    const scope=[...document.querySelectorAll("main,[role=main],article")].find(el=>el.getClientRects().length)||document.body;
    const candidates=[...scope.querySelectorAll("[data-kanso-widget],p,h1,h2,h3,h4,h5,h6,figure,img,table,details,blockquote,ul,ol")].filter(el=>
      !el.closest("nav,dialog,[hidden],[aria-hidden=true],[data-kanso-overlay]")&&el.getClientRects().length&&!el.parentElement?.closest("[data-kanso-widget],figure,table,blockquote,ul,ol"));
    const visible=candidates.filter(el=>{const r=el.getBoundingClientRect();return r.bottom>24&&r.top<innerHeight-48;});
    return visible.find(el=>{const r=el.getBoundingClientRect();return r.top>=24&&r.bottom<innerHeight-48;})||visible[0]||
      [...scope.querySelectorAll("section,article,[data-kanso-node]")].find(el=>el.getClientRects().length&&!el.textContent.trim()&&el.getBoundingClientRect().top<innerHeight-40)||scope;
  };
  const openInsertion=(target=visibleInsertionTarget(),position="after",type="insert-request")=>{
    if(editing)finishEdit(true);
    if(!target)return;
    target=blockElement(target);
    prepareTarget(target);
    if(/^(HTML|BODY|MAIN)$/.test(target.tagName)||!target.childNodes.length&&!target.textContent.trim()&&!/^(P|H[1-6]|IMG|HR)$/.test(target.tagName))position="inside";
    const reveal=()=>{
      reportSelection(target,false);toolsDismissed=true;toolbarVisible(false);
      insertion={target,position,pinned:true};const rect=paintInsertion(target,position);
      channel?.postMessage({type,path:filename,id:target.dataset.kansoNode,generated:generatedInfo.has(target),position,rect});
    };
    const r=target.getBoundingClientRect(),edge=position==="after"?r.bottom:r.top;
    if(edge<0||edge>innerHeight){
      target.scrollIntoView({block:position==="after"?"end":"start",inline:"nearest",behavior:"instant"});
      // Let the scroll notification finish before opening the anchored menu.
      requestAnimationFrame(reveal);
    }else reveal();
  };
  insertButton.addEventListener("pointerdown",event=>event.preventDefault());
  insertButton.addEventListener("click",event=>{event.stopPropagation();if(insertion)openInsertion(insertion.target,insertion.position);});
  grip.addEventListener("click",event=>{event.stopPropagation();if(suppressGripClick){suppressGripClick=false;return;}if(blockTarget){prepareTarget(blockTarget);reportSelection(blockTarget);showTools(blockTarget);}});
  const dropTarget=target=>{
    const excluded="nav,[role=navigation],[data-kanso-overlay]";
    if(!target||target.closest?.(excluded))return null;
    const allowed=el=>el&&el!==dragSource&&!/^(HTML|BODY|MAIN)$/.test(el.tagName)&&!el.closest(excluded)&&!el.contains(dragSource)&&!dragSource?.contains(el);
    for(let el=target;el&&el!==document.body;el=el.parentElement)if(el!==dragSource&&el.parentElement===dragSource?.parentElement)return allowed(el)?el:null;
    const candidate=blockElement(generatedAt(target)?.element||elementAt(target));
    if(!allowed(candidate))return null;
    const scope=dragSource?.closest("main,[role=main]")||dragSource?.closest("article");
    return scope&&!scope.contains(candidate)?null:candidate;
  };
  const placement=(target,event)=>{
    const r=target.getBoundingClientRect();
    const horizontal=[...target.parentElement.children].some(el=>{const s=el.getBoundingClientRect();return el!==target&&s.width&&Math.abs(s.top-r.top)<8&&Math.abs(s.left-r.left)>8;});
    return {target,position:(horizontal?event.clientX<r.left+r.width/2:event.clientY<r.top+r.height/2)?"before":"after",vertical:horizontal};
  };
  const endDrag=()=>{
    cancelAnimationFrame(dragScroll);dragScroll=0;
    const wasDragging=Boolean(dragSource);
    if(dragSource)dragSource.removeAttribute("data-kanso-dragging");
    if(dragGesture&&grip.hasPointerCapture(dragGesture.id))grip.releasePointerCapture(dragGesture.id);
    dragGesture=null;dragSource=null;dragPlacement=null;clearInsertion();if(wasDragging&&selected?.isConnected)reportSelection(selected,false);
  };
  const moveBlock=(target,position)=>{
    if(!dragSource||!target||dragSource.contains(target))return;
    prepareTarget(target);dragSource.removeAttribute("data-kanso-dragging");
    channel?.postMessage({type:"move",path:filename,id:dragSource.dataset.kansoNode,target:target.dataset.kansoNode,position,generated:generatedInfo.has(dragSource)||generatedInfo.has(target)?generatedTarget(dragSource):null,destination:generatedTarget(target)});
  };
  const showDragTarget=point=>{
    const target=dropTarget(document.elementFromPoint(Math.max(1,Math.min(innerWidth-1,point.clientX)),Math.max(1,Math.min(innerHeight-1,point.clientY))));
    if(target&&!dragSource.contains(target)){
      dragPlacement=placement(target,point);paintInsertion(target,dragPlacement.position,false,dragPlacement.vertical);
    }else{dragPlacement=null;insertionLine.style.display="none";}
  };
  const scrollDrag=()=>{
    dragScroll=0;if(!dragSource||!dragGesture?.point)return;
    const point=dragGesture.point,dy=point.clientY<32?-12:point.clientY>innerHeight-32?12:0;
    if(!dy)return;
    const before=scrollY;scrollBy(0,dy);showDragTarget(point);
    if(scrollY!==before)dragScroll=requestAnimationFrame(scrollDrag);
  };
  grip.addEventListener("pointerdown",event=>{
    if(event.button!==0||!blockTarget)return;
    event.preventDefault();event.stopPropagation();
    suppressGripClick=false;
    dragGesture={id:event.pointerId,source:blockElement(blockTarget),x:event.clientX,y:event.clientY};
    grip.setPointerCapture(event.pointerId);grip.focus({preventScroll:true});
  });
  document.addEventListener("pointermove",event=>{
    if(!dragGesture||event.pointerId!==dragGesture.id)return;
    event.preventDefault();
    if(!dragSource){
      if(Math.hypot(event.clientX-dragGesture.x,event.clientY-dragGesture.y)<5)return;
      dragSource=prepareTarget(dragGesture.source);selected=dragSource;hoveredElement=null;hoverOutline.style.display="none";focusOutline(selected);suppressGripClick=true;
      dragSource.setAttribute("data-kanso-dragging","");toolbarVisible(false);clearInsertion();
    }
    dragGesture.point={clientX:event.clientX,clientY:event.clientY};showDragTarget(dragGesture.point);
    if(!dragScroll)dragScroll=requestAnimationFrame(scrollDrag);
  },{capture:true,passive:false});
  document.addEventListener("pointerup",event=>{
    if(!dragGesture||event.pointerId!==dragGesture.id)return;
    if(dragSource&&dragPlacement)moveBlock(dragPlacement.target,dragPlacement.position);
    endDrag();
  },true);
  grip.addEventListener("pointercancel",endDrag);
  document.addEventListener("keydown",event=>{
    if(event.key!=="Escape"||!dragGesture)return;
    event.preventDefault();event.stopImmediatePropagation();endDrag();
  },true);
  const imageFile=transfer=>[...(transfer?.files||[])].find(file=>file.type.startsWith("image/"));
  const draggingFiles=transfer=>[...(transfer?.items||[])].some(item=>item.kind==="file"&&(!item.type||item.type.startsWith("image/")));
  const imageTarget=event=>{
    if(event.target?.closest?.("nav,[role=navigation],[data-kanso-overlay]"))return null;
    const hit=event.target?.closest?.("[data-kanso-overlay]")?null:generatedAt(event.target)?.element||elementAt(event.target);
    const target=blockElement(hit)||visibleInsertionTarget();
    if(!target)return null;
    const r=target.getBoundingClientRect();
    return {target,position:event.clientY<r.top+r.height/2?"before":"after"};
  };
  document.addEventListener("dragover",event=>{
    if(!selecting)return;
    if(dragSource){
      const target=dropTarget(event.target);
      if(target&&!dragSource.contains(target)){event.preventDefault();dragPlacement=placement(target,event);paintInsertion(target,dragPlacement.position,false,dragPlacement.vertical);event.dataTransfer.dropEffect="move";}
      else{dragPlacement=null;insertionLine.style.display="none";}
    }else if(draggingFiles(event.dataTransfer)){
      const candidate=imageTarget(event);event.preventDefault();
      if(candidate){event.dataTransfer.dropEffect="copy";paintInsertion(candidate.target,candidate.position,false);}
      else{event.dataTransfer.dropEffect="none";clearInsertion();}
    }
  },true);
  const insertImage=(file,target,position)=>{
    if(editing)finishEdit(true);prepareTarget(target);reportSelection(target,false);
    if(/^(HTML|BODY|MAIN)$/.test(target.tagName))position="inside";
    channel?.postMessage({type:"insert-image",file,path:filename,id:target.dataset.kansoNode,generated:generatedInfo.has(target)?generatedTarget(target):undefined,position});
    clearInsertion();
  };
  document.addEventListener("drop",event=>{
    if(!selecting)return;
    if(dragSource){
      event.preventDefault();event.stopImmediatePropagation();const target=dropTarget(event.target);
      if(target&&!dragSource.contains(target))moveBlock(target,placement(target,event).position);
      endDrag();
    }else{
      const file=imageFile(event.dataTransfer),candidate=file&&imageTarget(event);
      if(file){event.preventDefault();event.stopImmediatePropagation();if(candidate)insertImage(file,candidate.target,candidate.position);else clearInsertion();}
    }
  },true);
  document.addEventListener("dragend",endDrag,true);
  document.addEventListener("dragleave",event=>{if(!event.relatedTarget&&!dragSource)clearInsertion();},true);
  document.addEventListener("paste",event=>{
    if(!selecting||event.target.closest?.("[data-kanso-overlay],input,textarea"))return;
    const file=imageFile(event.clipboardData);if(!file)return;
    event.preventDefault();event.stopImmediatePropagation();const target=selected?.isConnected?blockElement(selected):visibleInsertionTarget();
    if(target)insertImage(file,target,"after");
  },true);
  const emptyStyle = document.createElement("style");
  emptyStyle.setAttribute("data-kanso-overlay", "");
  emptyStyle.textContent = 'html[data-kanso-inspecting] [data-kanso-dragging]{opacity:.4}html[data-kanso-inspecting] img[data-kanso-broken]{min-inline-size:120px;min-block-size:80px;border:1px dashed #8f9a84;background:#edf1e8;object-fit:contain}html[data-kanso-inspecting] [data-kanso-editable][data-kanso-empty]:empty:not([aria-hidden="true"],[aria-hidden="true"] *){min-block-size:1.6em;min-inline-size:2em;outline:1px dashed #73816b66;outline-offset:3px}html[data-kanso-inspecting] [data-kanso-editable][data-kanso-empty]:empty:not([aria-hidden="true"],[aria-hidden="true"] *)::before{content:"輸入文字";color:#73816b;opacity:.7;pointer-events:none}';
  emptyStyle.textContent += 'html[data-kanso-inspecting] :is(p,h1,h2,h3,h4,h5,h6,li,td,th,figcaption):not([data-kanso-node]):empty{min-block-size:1.6em;min-inline-size:2em;outline:1px dashed #73816b66;outline-offset:3px}';
  emptyStyle.textContent += 'html[data-kanso-inspecting] svg [data-kanso-node]:is(text,tspan,rect,circle,ellipse,line,path,polygon,polyline,image,use){cursor:move;touch-action:none;user-select:none}';
  document.head.append(emptyStyle);
  const markBroken = (image) => { if (image instanceof HTMLImageElement && image.complete && !image.naturalWidth) image.setAttribute("data-kanso-broken",""); };
  for (const image of document.images) markBroken(image);
  document.addEventListener("error",event=>markBroken(event.target),true);
  document.addEventListener("load",event=>{if(event.target instanceof HTMLImageElement&&event.target.naturalWidth)event.target.removeAttribute("data-kanso-broken");},true);
  const find = (id) => document.querySelector('[data-kanso-node="' + CSS.escape(id) + '"]');
  const inlineTags = new Set(["A","ABBR","B","BDI","BDO","BR","CITE","CODE","DEL","EM","I","INS","KBD","MARK","Q","S","SAMP","SMALL","SPAN","STRONG","SUB","SUP","TIME","U","VAR","WBR"]);
  const canEdit = (el) => Boolean(el && el.getAttribute("data-kanso-editable") === "true" &&
    !(el.hasAttribute("data-kanso-empty") && (el.textContent.trim() || (!el.getAttribute("data-kanso-source")?.trim() && el.children.length))) &&
    (el.hasAttribute("data-kanso-source") || ([...el.children].every(child => inlineTags.has(child.tagName)||child.tagName==="IMG") &&
    !el.querySelector("script,style,input,select,textarea,iframe,canvas,svg,video,audio,object,embed") && (!el.querySelector("img") || el.textContent.trim()))));
  const elementAt = (target) => {
    if (!target || target.closest?.("[data-kanso-overlay]")) return null;
    const widget = target.closest?.("[data-kanso-widget][data-kanso-node]");
    if (widget) return widget;
    let el = target.closest?.("[data-kanso-node]");
    const atomic = target.closest?.("img[data-kanso-node],input[data-kanso-node],canvas[data-kanso-node],[data-kanso-formula][data-kanso-node]");
    if (atomic) return atomic;
    if (target instanceof SVGElement) {
      while (el instanceof SVGElement && el.localName !== "svg" && !svgEditing.isPart(el)) el = el.parentElement?.closest("[data-kanso-node]");
      return el;
    }
    const anchor = target.closest?.("a[data-kanso-node]");
    if (anchor) return anchor;
    const text = el?.closest("p,h1,h2,h3,h4,h5,h6,li,td,th,figcaption,summary,label,button");
    if (text && canEdit(text)) el = text;
    return el;
  };
  const generatedTarget = (el) => {
    const ancestry = [];
    for (let current = el; current; current = current.parentElement) {
      let index = 0;
      for (let sibling = current.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
        if (sibling.localName === current.localName) index++;
      }
      let count = index + 1;
      for (let sibling = current.nextElementSibling; sibling; sibling = sibling.nextElementSibling) {
        if (sibling.localName === current.localName) count++;
      }
      ancestry.push({ tag: current.localName, id: current.id || undefined, index, count });
    }
    const text = el.textContent;
    const sameTextCount = el.id ? 1 : [...document.getElementsByTagName(el.localName)].filter(other => other.textContent === text).length;
    const html = cleanMarkup(el), shell = el.cloneNode(false);
    for (const name of ["data-kanso-node","data-kanso-editable","data-kanso-empty","data-kanso-editing","data-kanso-source","data-kanso-visual-key","data-kanso-visual-created","contenteditable"]) shell.removeAttribute(name);
    if (tabStops.has(el)) {
      const previous = tabStops.get(el);
      if (previous == null) shell.removeAttribute("tabindex"); else shell.setAttribute("tabindex", previous);
    }
    shell.innerHTML = html;
    const visual = renderedEditing.identify(el);
    const editable = [...el.children].every(child => inlineTags.has(child.tagName)||child.tagName==="IMG") && !el.matches("img,figure,canvas,svg,input,select,textarea,video,audio,iframe,[data-kanso-widget]") && !el.querySelector("canvas,svg,input,select,textarea,video,audio,iframe") && (!el.querySelector("img") || el.textContent.trim());
    const label = el.matches("section,article,div,aside,figure") ? el.querySelector(":scope > h1,:scope > h2,:scope > h3,:scope > h4,:scope > strong,:scope > figcaption")?.textContent : undefined;
    return { visual, label, ...(el.localName === "img" ? {caption: renderedEditing.caption(el)} : {}), rendered: renderedEditing.has(visual) || generatedInfo.get(el)?.rendered, editable, tag: el.localName, domId: el.id || undefined, attrs: Object.fromEntries([...shell.attributes].map(attr => [attr.name, attr.value])), ancestry, sameTextCount, html, outerHtml: shell.outerHTML, text };
  };
  const generatedAt = (target) => {
    if (!target?.closest || target.closest("[data-kanso-overlay]") || target instanceof SVGElement) return null;
    target = target.closest("[data-kanso-widget]") || target;
    const nearest = target.closest("[data-kanso-node]"), known = generatedInfo.get(nearest);
    if (known && (nearest === target || !target.closest("a,img,[data-kanso-widget]") && canEdit(nearest))) {
      const displayed = generatedTarget(nearest);
      return known.target.text === displayed.text && known.target.html === displayed.html && known.target.domId === displayed.domId ? null : { element: nearest };
    }
    const fallback = elementAt(target);
    if (canEdit(fallback)) {
      const authored = target.closest("[data-kanso-source]");
      if (!authored) return null;
      const original = document.createElement("template");
      original.innerHTML = authored.getAttribute("data-kanso-source");
      // A nonempty loading message may already have been replaced by a JSON
      // caption. Typeset text still opens its authored markup after lookup.
      return original.content.textContent === authored.textContent ? null : { element: authored, fallback };
    }
    const el = target.closest("[data-kanso-widget],img,a,figure,p,h1,h2,h3,h4,h5,h6,li,td,th,figcaption,summary,label,button,strong,em,div,span,section,article,aside,ul,ol,table,details,blockquote,input,select,textarea,canvas,video");
    if (!el || (el.hasAttribute("data-kanso-node") && (!el.hasAttribute("data-kanso-empty") || !el.textContent.trim()))) return null;
    if (!el.textContent.trim() && !el.children.length && !/^(IMG|FIGURE|P|H[1-6]|LI|TD|TH|FIGCAPTION|INPUT|CANVAS|VIDEO)$/.test(el.tagName)) return null;
    return { element: el };
  };
  const idForGenerated = el => {
    if (!generatedIds.has(el)) generatedIds.set(el, el.dataset.kansoNode || "g" + (++generatedSequence));
    return generatedIds.get(el);
  };
  const collectOutline = () => {
    outlineFrame = 0;
    if (!outlineOpen || !channel || editing) return;
    outlineElements.clear();
    const candidates = [], included = new Set();
    for (const el of document.body.querySelectorAll("[data-kanso-widget],img,a,p,h1,h2,h3,h4,h5,h6,strong,li,td,th,figcaption,summary,label,button,div,section,aside")) {
      if (el.tagName === "DIV" && !el.hasAttribute("data-kanso-widget") && !el.querySelector(":scope > strong,:scope > h1,:scope > h2,:scope > h3,:scope > h4")) continue;
      if (el.hasAttribute("data-kanso-node") && !generatedInfo.has(el)) continue;
      if (!generatedInfo.has(el) && generatedAt(el)?.element !== el) continue;
      if (el.closest("[hidden],[aria-hidden=true],nav,[role=navigation]") || !el.getClientRects().length) continue;
      // A paragraph with inline markup is one outline entry.
      if (el.parentElement?.closest("[data-kanso-widget]")) continue;
      if (included.has(el.parentElement) && (inlineTags.has(el.tagName) && canEdit(el.parentElement) || /^(H[1-6]|STRONG)$/.test(el.tagName) && el.parentElement.querySelector(":scope > h1,:scope > h2,:scope > h3,:scope > h4,:scope > h5,:scope > h6,:scope > strong") === el)) continue;
      const id = idForGenerated(el);
      let anchor = el.parentElement;
      while (anchor && (!anchor.dataset.kansoNode || generatedInfo.has(anchor))) anchor = anchor.parentElement;
      let parent=el.parentElement;
      while(parent&&!included.has(parent))parent=parent.parentElement;
      included.add(el); outlineElements.set(id, el);
      candidates.push({ id, parent:parent?idForGenerated(parent):undefined, anchor: anchor?.dataset.kansoNode, target: generatedTarget(el) });
    }
    channel.postMessage({ type: "generated-outline", path: filename, candidates });
  };
  const queueOutline = () => {
    if (outlineOpen && !outlineFrame) outlineFrame = requestAnimationFrame(collectOutline);
  };
  const outlineObserver = new MutationObserver(queueOutline);
  const watchOutline = enabled => {
    outlineOpen = enabled;
    outlineObserver.disconnect();
    if (!enabled) { outlineElements.clear(); return; }
    outlineObserver.observe(document.body, { subtree: true, childList: true, characterData: true });
    queueOutline();
  };
  const requestGenerated = (target, point, sourceInner = null) => {
    pendingGenerated = null;
    const candidate = generatedAt(target);
    if (!candidate || !channel || candidate.element.matches("html,body,main,[role=main]")) return false;
    if (editing) finishEdit(true);
    const id = idForGenerated(candidate.element);
    pendingGenerated = { ...candidate, id, point, sourceInner };
    // The click owns the selection immediately, even while source lookup is in
    // flight. A following toolbar action must not reuse the previous block.
    selected=candidate.element;hoveredElement=null;hoverOutline.style.display="none";toolbarVisible(false);dockTools(false);showBlockHandle(null);focusOutline(selected);
    channel.postMessage({ type: "generated-request", id, path: filename, target: generatedTarget(candidate.element), fallback: Boolean(candidate.fallback), point });
    return true;
  };
  const nativeControls = 'input[data-kanso-node]:is([type="range" i],[type="number" i]),canvas[data-kanso-node]';
  const focusableTargets = '[data-kanso-editable="true"],[data-kanso-widget][data-kanso-node],svg[data-kanso-node],img[data-kanso-node],' + nativeControls;
  const updateTabStops = () => {
    const next=new Set();
    if(selecting)for (const el of document.querySelectorAll(focusableTargets)) {
      if ((!canEdit(el) && !(el instanceof SVGSVGElement) && !(el instanceof HTMLImageElement) && !el.matches(nativeControls) && !el.hasAttribute("data-kanso-widget")) || el.closest("[data-kanso-widget]") !== (el.hasAttribute("data-kanso-widget") ? el : null)) continue;
      const parent = el.parentElement?.closest('[data-kanso-editable="true"]');
      if (parent && canEdit(parent) && !(el instanceof HTMLImageElement)) continue;
      next.add(el);
    }
    // Wide course tables scroll inside the document. Give their scroll area
    // a native keyboard stop in both reading and editing modes.
    for (const el of document.querySelectorAll("table"))
      if (el.scrollWidth > el.clientWidth && /^(auto|scroll)$/.test(getComputedStyle(el).overflowX)) next.add(el);
    // Refreshing the source must not momentarily make the active nested
    // editing host unfocusable. Retain existing tab stops in place.
    for (const [el,value] of tabStops) if(!next.has(el)){
      if(editingContains(el))continue;
      if (value == null) el.removeAttribute("tabindex"); else el.setAttribute("tabindex", value);
      tabStops.delete(el);
    }
    for(const el of next){
      if(!tabStops.has(el))tabStops.set(el,el.getAttribute("tabindex"));
      if(el.getAttribute("tabindex")!=="0")el.setAttribute("tabindex","0");
    }
  };
  const enableGenerated = (el, data) => {
    if (!el.hasAttribute("data-kanso-node")) el.setAttribute("data-kanso-node", data.id);
    el.setAttribute("data-kanso-editable", String(data.editable)); el.removeAttribute("data-kanso-empty");
    generatedInfo.set(el, { target: generatedTarget(el), rich: data.rich, row: data.row, rendered: data.rendered });
    generatedInfo.get(el).target.rendered = data.rendered || generatedInfo.get(el).target.rendered;
    updateTabStops();
  };
  const paintOutline = (layer,el) => {
    if (!el?.isConnected || !selecting) { layer.style.display = "none"; return; }
    const box = el.getBoundingClientRect();
    Object.assign(layer.style, {display:"block",left:box.left+"px",top:box.top+"px",width:box.width+"px",height:box.height+"px"});
  };
  const focusOutline = (el) => {
    svgEditing.refresh();
    imageEditing.refresh();
    paintOutline(outline,el);
    if(!selecting||editing||hoveredElement===el)hoverOutline.style.display="none";
    if(!selecting)toolbarVisible(false);
  };
  const reportSelection = (el, reveal = true) => {
    if (!el) return;
    if(reveal)toolsDismissed=false;
    selected = el; hoveredElement=null;hoverOutline.style.display="none";focusOutline(el);showTools(el);showBlockHandle(el);
    const s = getComputedStyle(el);
    const image=el instanceof HTMLImageElement?el:el.querySelector("img");
    const parentStyle=image?.parentElement&&getComputedStyle(image.parentElement);
    const available=image?.parentElement?image.parentElement.clientWidth-parseFloat(parentStyle.paddingLeft)-parseFloat(parentStyle.paddingRight):0;
    const imageSize=image&&available>0?{pixels:image.getBoundingClientRect().width,available,percent:100*image.getBoundingClientRect().width/available}:undefined;
    channel?.postMessage({ type:"selection",path:filename,id:el.dataset.kansoNode,imageSize,move:{up:!generatedInfo.get(el)?.row||generatedInfo.get(el).rendered||generatedInfo.get(el).row.index>0,down:!generatedInfo.get(el)?.row||generatedInfo.get(el).rendered||generatedInfo.get(el).row.index<generatedInfo.get(el).row.count-1},editable:canEdit(el),generated:generatedInfo.get(el)?.target,generatedRich:generatedInfo.get(el)?.rich,
      style:{display:s.display,"text-align":s.textAlign,"font-family":s.fontFamily,"font-size":s.fontSize,"font-weight":s.fontWeight,
      color:s.color,"background-color":s.backgroundColor,padding:s.padding,margin:s.margin,"margin-block":s.marginBlock,width:s.width,gap:s.gap,"border-radius":s.borderRadius}});
  };
  const sendContextMenu = (el, point) => {
    if (!el?.isConnected || !selecting) return;
    toolsDismissed=true; toolbarVisible(false);
    channel?.postMessage({type:"context-menu",path:filename,id:el.dataset.kansoNode,x:point.x,y:point.y,width:innerWidth,height:innerHeight});
  };
  const openContextMenu = (target, point) => {
    if(requestGenerated(target,point)){
      if(pendingGenerated){pendingGenerated.edit=false;pendingGenerated.contextPoint=point;}
      return true;
    }
    const el=elementAt(target);
    if(!el||el.matches("html,body,main,[role=main]"))return false;
    if(editing)finishEdit(true,el);
    reportSelection(el);sendContextMenu(el,point);
    return true;
  };
  const cleanMarkup = (el) => {
    const copy = el.cloneNode(true), originals=el.querySelectorAll("*");
    for (const [index,child] of [...copy.querySelectorAll("*")].entries()){
      for (const name of ["data-kanso-node","data-kanso-editable","data-kanso-empty","data-kanso-editing","data-kanso-source","data-kanso-visual-key","data-kanso-visual-created","data-kanso-dragging","data-kanso-text-root","data-kanso-broken"]) child.removeAttribute(name);
      const original=originals[index];
      if(tabStops.has(original)){
        const value=tabStops.get(original);
        if(value==null)child.removeAttribute("tabindex");else child.setAttribute("tabindex",value);
      }
    }
    return copy.innerHTML;
  };
  const patchChildren = (parent, html, documentNodes = false) => {
    const template=document.createElement("template");template.innerHTML=html;
    const existing=new Map();
    for(const node of (documentNodes ? document : parent).querySelectorAll("*")) {
      if(node.dataset.kansoNode)existing.set("node:"+node.dataset.kansoNode,node);
      if(node.id)existing.set("id:"+node.id,node);
    }
    const used=new Set();
    const resolve=next=>{
      if(next.nodeType!==Node.ELEMENT_NODE)return next;
      const current=existing.get("node:"+next.dataset.kansoNode)||existing.get("id:"+next.id);
      if(!current||used.has(current)||current.localName!==next.localName){
        const children=[...next.childNodes].map(resolve);next.replaceChildren(...children);return next;
      }
      used.add(current);
      const source=next.getAttribute("data-kanso-source"),sameSource=source!=null&&source===current.getAttribute("data-kanso-source");
      if(!sameSource)current.replaceChildren(...[...next.childNodes].map(resolve));
      for(const attr of next.attributes)if(attr.name.startsWith("data-kanso-"))current.setAttribute(attr.name,attr.value);
      return current;
    };
    parent.replaceChildren(...[...template.content.childNodes].map(resolve));
  };
  // Escape restores the original node objects, including bindings made by the lesson.
  const rememberChildren = (parent) => {
    const children = [...parent.childNodes].map((node) => {
      const value = node.nodeValue;
      const attrs = node.attributes && [...node.attributes].map(({ name, value }) => [name, value]);
      const restoreChildren = attrs && rememberChildren(node);
      return () => {
        if (restoreChildren) {
          for (const attr of [...node.attributes]) if (!attrs.some(([name]) => name === attr.name)) node.removeAttribute(attr.name);
          for (const [name, value] of attrs) if (node.getAttribute(name) !== value) node.setAttribute(name, value);
          restoreChildren();
        } else if (node.nodeValue !== value) node.nodeValue = value;
        return node;
      };
    });
    return () => {
      const nodes = children.map(restore => restore());
      if (nodes.length !== parent.childNodes.length || nodes.some((node, index) => parent.childNodes[index] !== node)) parent.replaceChildren(...nodes);
    };
  };
  const textEditing = setupTextEditing({canEdit,cleanMarkup,rememberChildren,generatedInfo,generatedTarget,idForGenerated,tabStops});
  const editingContains = node => Boolean(editing && (editing.session ? editing.session.contains(node) : editing.element.contains(node)));
  const activeText = () => {
    if (!editing?.session) return;
    const selection = getSelection();
    if (!selection?.rangeCount || !editingContains(selection.anchorNode) || !editingContains(selection.focusNode)) return;
    let el = selection.focusNode.nodeType === Node.ELEMENT_NODE ? selection.focusNode : selection.focusNode.parentElement;
    el = el?.closest("p,h1,h2,h3,h4,h5,h6,blockquote,li");
    if (!el || !editingContains(el)) return;
    if(!selection.isCollapsed) {
      // Selecting a paragraph's trailing space can end at the next paragraph's
      // start. That boundary has not selected any of the next paragraph's text.
      const range=selection.getRangeAt(0),edge=document.createRange();
      const backward=selection.focusNode===range.startContainer&&selection.focusOffset===range.startOffset;
      edge.selectNodeContents(el);
      if(backward)edge.setStart(selection.focusNode,selection.focusOffset);else edge.setEnd(selection.focusNode,selection.focusOffset);
      if(!edge.toString()&&!edge.cloneContents().querySelector("br,img")) {
        const leaves=editing.session.leaves(),adjacent=leaves[leaves.indexOf(el)+(backward?1:-1)];
        if(adjacent&&range.intersectsNode(adjacent))el=adjacent;
      }
    }
    if(el === editing.element) return;
    editing.session.restoreSemantics(editing.element);
    editing.session.rememberAttrs(el);
    editing.element=el; editing.id=el.dataset.kansoNode; selected=el;
    el.setAttribute("contenteditable","true");el.setAttribute("data-kanso-editing","");el.setAttribute("tabindex","0");
    focusOutline(el);showTools(el);showBlockHandle(el);
  };
  let replayingHistory=false, changingHistory=false;
  let draftSequence=0, storedDraft=0;
  const nativeTextHistory = (current,command) => {
    const focus=current.session?.root || current.element;
    focus.focus({preventScroll:true});
    if(savedRange&&editingContains(savedRange.commonAncestorContainer)){getSelection().removeAllRanges();getSelection().addRange(savedRange);}
    let applied;
    changingHistory=true;
    try { applied=document.execCommand(command,false); }
    finally { changingHistory=false; }
    current.session?.normalize();
    publishTextDraft();activeText();
    if(!replayingHistory)reportFormat();
    return applied;
  };
  const textPlan = current => {
    if(current.session)return current.session.plan(current.id).operations;
    const value=cleanMarkup(current.element);
    if(value===current.initial)return [];
    return [{kind:"rich-text",id:current.id,value,
      linkIds:[...current.element.querySelectorAll("a")].map(anchor=>anchor.dataset.kansoNode||null),
      ...(current.rendered?{requiresPreviewRefresh:true}:{}),
      ...(generatedInfo.has(current.element)?{generated:generatedInfo.get(current.element).target}:{})}];
  };
  const publishTextDraft = () => {
    if (!editing || replayingHistory || changingHistory) return;
    const sequence=++draftSequence;
    channel?.postMessage({type:"text-draft",path:filename,operations:textPlan(editing),sequence});
  };
  // Native undo is useful while typing. At a session boundary, transfer
  // its redo branch into document history, including any partially undone
  // changes, instead of dropping it with the contenteditable host.
  const captureRedo = current => {
    if(!current.redoCount)return null;
    const states=[textPlan(current)];
    replayingHistory=true;
    try{
      for(let i=0;i<current.redoCount;i++){
        if(!nativeTextHistory(current,"redo"))break;
        states.push(textPlan(current));
      }
      for(let i=1;i<states.length;i++)nativeTextHistory(current,"undo");
    }finally{replayingHistory=false;current.redoCount=0;}
    return states.length>1?states:null;
  };
  const finishEdit = (commit = true, nextElement = null) => {
    held = false;
    if (!editing) {channel?.postMessage({type:"inline-edit",active:false});return;}
    if (composing && commit) {pendingCommit=true;return;}
    const current=editing;
    const redoStates=commit?captureRedo(current):null;
    if (current.session) {
      editing=null;pendingCommit=false;savedRange=null;
      const operations=current.session.finish(commit,current.id);
      if(redoStates)redoStates[0]=operations;
      channel?.postMessage({type:"text-commit",path:filename,operations,states:redoStates,commit,sequence:++draftSequence});
      for(const el of current.session.leaves())if(generatedInfo.has(el))generatedInfo.get(el).target=generatedTarget(el);
      if(!nextElement && current.element.isConnected)reportSelection(current.element,false);
      channel?.postMessage({type:"inline-edit",active:false,id:current.id});
      channel?.postMessage({type:"pending-change",pending:false});
      if(!current.element.isConnected)selected=null;
      updateTabStops();queueOutline();focusOutline(nextElement || selected);return;
    }
    const value=cleanMarkup(current.element);
    editing=null;pendingCommit=false;savedRange=null;
    for (const [name,value] of Object.entries(current.attributes))
      if (value==null) current.element.removeAttribute(name); else current.element.setAttribute(name,value);
    if (!commit || value === current.initial) current.restore();
    const operations=[];
    if (commit && value!==current.initial) {
      current.element.setAttribute("data-kanso-source", value);
      current.element.toggleAttribute("data-kanso-empty", !current.element.textContent.trim());
      const linkIds = [...current.element.querySelectorAll("a")].map(anchor => anchor.dataset.kansoNode || null);
      operations.push({kind:"rich-text",id:current.id,value,
        ...(linkIds.length ? { linkIds } : {}),
        ...(current.rendered ? {requiresPreviewRefresh:true} : {}),
        ...(generatedInfo.has(current.element) ? {generated:generatedInfo.get(current.element).target} : {}),
        ...(nextElement?.dataset.kansoNode ? {nextSelection:nextElement.dataset.kansoNode} : {})});
    }
    channel?.postMessage({type:"text-commit",path:filename,operations,states:redoStates,commit,sequence:++draftSequence});
    if (generatedInfo.has(current.element)) {
      generatedInfo.get(current.element).target = generatedTarget(current.element);
      if (!nextElement) reportSelection(current.element,false);
    }
    updateTabStops();queueOutline();
    channel?.postMessage({type:"inline-edit",active:false,id:current.id});
    channel?.postMessage({type:"pending-change",pending:false});
    focusOutline(nextElement || current.element);
  };
  const beginEdit = (el, point = null, sourceInner = null, resolved = false) => {
    if (editingContains(el)) {(editing.session?.root || el).focus({preventScroll:true});return;}
    if ((!resolved && requestGenerated(el, point, sourceInner)) || !canEdit(el)) return;
    if (editing) finishEdit(true);
    selected=el;
    const attributes=Object.fromEntries(["contenteditable","role","aria-multiline","aria-label","tabindex","data-kanso-editing"].map(name=>[name,el.getAttribute(name)]));
    const authored = generatedInfo.has(el) ? null : sourceInner ?? el.getAttribute("data-kanso-source");
    let initial = cleanMarkup(el), rendered = false, restore;
    if (authored != null) {
      const template = document.createElement("template");
      template.innerHTML = authored;
      if (template.innerHTML !== initial) {
        // A lesson script has rendered the source (for example, typeset math).
        const originalNodes = [...el.childNodes];
        restore = () => el.replaceChildren(...originalNodes);
        rendered = true;
        initial = template.innerHTML;
        el.replaceChildren(template.content);
      }
    }
    const session=!rendered ? textEditing.start(el) : null;
    session?.rememberAttrs(el);
    editing={element:el,id:el.dataset.kansoNode,initial,rendered,restore:restore || rememberChildren(el),attributes,session,redoCount:0};
    el.setAttribute("contenteditable",generatedInfo.get(el)?.rich===false?"plaintext-only":"true");
    el.setAttribute("tabindex","0");el.setAttribute("data-kanso-editing","");
    if(!session){el.setAttribute("role","textbox");el.setAttribute("aria-multiline","true");el.setAttribute("aria-label","編輯文字");}
    (session?.root || el).focus({preventScroll:true});
    const selection=getSelection();let range;
    if(selection.rangeCount&&!selection.isCollapsed&&el.contains(selection.getRangeAt(0).commonAncestorContainer))range=selection.getRangeAt(0).cloneRange();
    if (!range && point && document.caretPositionFromPoint) {
      const caret=document.caretPositionFromPoint(point.x,point.y);
      if(caret&&el.contains(caret.offsetNode)){range=document.createRange();range.setStart(caret.offsetNode,caret.offset);range.collapse(true);}
    } else if(!range&&point&&document.caretRangeFromPoint) {
      const candidate=document.caretRangeFromPoint(point.x,point.y);
      if(candidate&&el.contains(candidate.startContainer))range=candidate;
    }
    if(!range){range=document.createRange();range.selectNodeContents(el);range.collapse(false);}
    selection.removeAllRanges();selection.addRange(range);savedRange=range.cloneRange();
    focusOutline(el);showTools(el);showBlockHandle(el);channel?.postMessage({type:"inline-edit",active:true,id:editing.id});
  };
  const focusText = (created, mode="all") => {
    const widget=created.closest("[data-kanso-widget]");
    if(widget){reportSelection(widget);updateTabStops();widget.focus({preventScroll:true});return;}
    const text=canEdit(created)?created:[...created.querySelectorAll('[data-kanso-editable="true"]')].find(canEdit);
    reportSelection(text||created);
    if(!text){if(created instanceof HTMLImageElement)created.focus({preventScroll:true});return;}
    beginEdit(text,null,null,true);
    const range=document.createRange();range.selectNodeContents(text);
    if(mode==="start")range.collapse(true);
    getSelection().removeAllRanges();getSelection().addRange(range);savedRange=range.cloneRange();
  };
  const reportFormat = () => {
    if(!editing)return;
    const selection=getSelection();
    if(!selection?.rangeCount||!editingContains(selection.getRangeAt(0).commonAncestorContainer))return;
    const state={};
    for(const command of ["bold","italic","underline"])state[command]=document.queryCommandIndeterm(command)?"mixed":document.queryCommandState(command);
    channel?.postMessage({type:"format-state",state});
  };
  const splitParagraph = () => {
    if (!editing?.session) return false;
    document.execCommand("insertParagraph",false);
    editing.session.normalize();activeText();
    return true;
  };
  const format = (data) => {
    held=false;
    if(!editing)beginEdit(find(data.id)||selected);
    if(!editing)return;
    if(generatedInfo.get(editing.element)?.rich===false)return;
    editing.element.focus({preventScroll:true});
    const selection=getSelection();
    if(savedRange&&editingContains(savedRange.commonAncestorContainer)){selection.removeAllRanges();selection.addRange(savedRange);}
    const range=selection.rangeCount ? selection.getRangeAt(0) : null;
    const linkAt = node => (node?.nodeType === 1 ? node : node?.parentElement)?.closest("a");
    const anchorAtCaret=range && linkAt(range.startContainer);
    if(data.command === "link" && anchorAtCaret && (range.collapsed || anchorAtCaret === linkAt(range.endContainer))) {
      // Attribute changes are document operations, not native text commands.
      // Commit typing first and retain the anchor's node identity and listeners.
      const anchor=anchorAtCaret;
      const generated=generatedInfo.get(anchor)?.target || (generatedInfo.has(editing.element)?{...generatedTarget(anchor),rendered:true}:null);
      if(!anchor.dataset.kansoNode)anchor.dataset.kansoNode=idForGenerated(anchor);
      const id=anchor.dataset.kansoNode;
      finishEdit(true);
      channel?.postMessage({type:"change",path:filename,operation:{kind:"attributes",id,values:{href:data.value||data.href||"","data-kanso-note":data.noteId||null},...(generated?{generated}:{})}});
      return;
    }
    if(data.command === "link" && (!selection.rangeCount || selection.isCollapsed)) {
      const anchor = document.createElement("a");
      anchor.href = data.value || data.href || "";
      if(data.noteId)anchor.dataset.kansoNote=data.noteId;
      anchor.textContent = data.text || data.value || data.href || "連結";
      document.execCommand("insertHTML", false, anchor.outerHTML);
      if (selection.rangeCount) savedRange = selection.getRangeAt(0).cloneRange();
      publishTextDraft();focusOutline(editing.element);
      return;
    }
    const commands={bold:"bold",italic:"italic",underline:"underline",strike:"strikeThrough",strikethrough:"strikeThrough",link:"createLink",unlink:"unlink",clear:"removeFormat",color:"foreColor",highlight:"hiliteColor"};
    // Browser editing commands preserve the active text field's native undo history.
    if(commands[data.command])document.execCommand(commands[data.command],false,data.value||data.href||undefined);
    if(data.command==="link")for(const anchor of (editing.session?.root||editing.element).querySelectorAll("a"))if(anchor.getAttribute("href")===(data.value||data.href)){if(data.noteId)anchor.dataset.kansoNote=data.noteId;else anchor.removeAttribute("data-kanso-note");}
    if(selection.rangeCount)savedRange=selection.getRangeAt(0).cloneRange();
    publishTextDraft();
    reportFormat();focusOutline(editing.element);
  };
  const textHistory = action => {
    if(!editing){channel?.postMessage({type:"history",action,document:true});return;}
    const current=editing;
    const changed=()=>current.session ? current.session.changed() : cleanMarkup(current.element)!==current.initial;
    if(action==="undo" && !changed()){
      finishEdit(true);channel?.postMessage({type:"history",action:"undo",document:true});return;
    }
    if(action==="redo" && !current.redoCount && !changed()){
      finishEdit(true);channel?.postMessage({type:"history",action:"redo",document:true});return;
    }
    if(action==="redo"&&!current.redoCount)return;
    if(nativeTextHistory(current,action))current.redoCount=Math.max(0,current.redoCount+(action==="undo"?1:-1));
  };
  const svgEditing = setupSvgEditing({
    current: () => selected, enabled: () => selecting, hitTest: elementAt,
    select: el => { if (editing) finishEdit(true, el); reportSelection(el); },
    redraw: focusOutline,
    commit: (el, operation) => channel?.postMessage({ type: "change", path: filename, operation: { ...operation, id: el.dataset.kansoNode } }),
    openInspector: el => channel?.postMessage({ type: "action", action: "settings", path: filename, id: el.dataset.kansoNode }),
  });
  const imageEditing = setupImageEditing({
    current:()=>selected,enabled:()=>selecting,
    commit:(el,operation)=>channel?.postMessage({type:"change",path:filename,operation:{...operation,id:el.dataset.kansoNode,...(generatedInfo.has(el)?{generated:generatedInfo.get(el).target}:{})}}),
    changed:el=>{paintOutline(outline,el);reportSelection(el,false);},
  });
  window.addEventListener("message",event=>{
    if(event.source!==parent||event.origin!==expected||event.data?.type!=="kanso-connect"||!event.ports[0])return;
    channel?.close();channel=event.ports[0];selecting=Boolean(event.data.inspect);document.documentElement.toggleAttribute("data-kanso-inspecting",selecting);updateTabStops();
    channel.onmessage=({data})=>{
      if(data.type==="text-draft-stored")storedDraft=Math.max(storedDraft,data.sequence);
      if(data.type==="inspect"){if(!data.enabled){svgEditing.cancel();imageEditing.cancel();finishEdit(true);}selecting=Boolean(data.enabled);document.documentElement.toggleAttribute("data-kanso-inspecting",selecting);if(!selecting){focusOutline(null);visibleLayer(blockControl.host,false);clearInsertion();}updateTabStops();}
      if(data.type==="inspector"){
        inspectorOpen=Boolean(data.open);showTools(editing?.element||selected);
        if(inspectorOpen)requestAnimationFrame(()=>requestAnimationFrame(()=>{
          if(!inspectorOpen || !selected?.isConnected)return;
          const rect=selected.getBoundingClientRect(),viewport=window.visualViewport;
          const top=viewport?.offsetTop||0,left=viewport?.offsetLeft||0;
          if(rect.top<top || rect.bottom>top+(viewport?.height||innerHeight) || rect.left<left || rect.right>left+(viewport?.width||innerWidth))
            selected.scrollIntoView({block:"nearest",inline:"nearest"});
        }));
      }
      if(data.type==="watch-generated-outline")watchOutline(Boolean(data.enabled));
      if(data.type==="insertion-target")openInsertion(visibleInsertionTarget(),"after","insertion-ready");
      if(data.type==="paste-image"&&selecting&&data.file?.type.startsWith("image/")){
        const target=selected?.isConnected?blockElement(selected):visibleInsertionTarget();
        if(target)insertImage(data.file,target,"after");
      }
      if(data.type==="clear-insertion")clearInsertion();
      if(data.type==="select-generated"){
        const el=outlineElements.get(data.id);
        if(el?.isConnected && selecting){
          if(editing)finishEdit(true);
          enableGenerated(el,data);
          el.scrollIntoView({block:"nearest",behavior:"instant"});reportSelection(el);
        }
      }
      if(data.type==="edit-generated" || data.type==="edit-authored"){
        const pending=pendingGenerated;
        if(!pending || data.id!==pending.id || !selecting || !pending.element.isConnected)return;
        pendingGenerated=null;
        const el=pending.element;
        if(data.type==="edit-authored"){
          if(pending.fallback?.isConnected){reportSelection(pending.fallback);if(pending.edit!==false)beginEdit(pending.fallback,pending.point,pending.sourceInner,true);if(pending.contextPoint)sendContextMenu(pending.fallback,pending.contextPoint);}
        }else{
          enableGenerated(el,data);reportSelection(el);
          if(el instanceof HTMLImageElement&&pending.point)el.focus({preventScroll:true});
          if(data.editable&&pending.edit!==false)beginEdit(el,pending.point,null,true);
          if(pending.contextPoint)sendContextMenu(el,pending.contextPoint);
        }
      }
      if(data.type==="select"){const el=find(data.id);if(el){selected=el;el.scrollIntoView({block:"nearest",behavior:"instant"});reportSelection(el);}}
      if(data.type==="edit-text")beginEdit(find(data.id)||selected,null,data.sourceInner ?? null);
      if(data.type==="focus-selection"){const el=editing?.element||selected;if(el?.isConnected){if(!el.hasAttribute("tabindex")){tabStops.set(el,null);el.tabIndex=-1;}el.focus({preventScroll:true});}}
      if(data.type==="focus-created"){const el=find(data.id);if(el){el.scrollIntoView({block:"nearest",inline:"nearest"});focusText(el,data.mode);}}
      if(data.type==="format")format(data);
      if(data.type==="hold-text"){held=Boolean(data.enabled);}
      if(data.type==="link-context"){
        held=true;
        const range=savedRange || (getSelection()?.rangeCount ? getSelection().getRangeAt(0) : null);
        const anchor=(range?.startContainer?.nodeType===1 ? range.startContainer : range?.startContainer?.parentElement)?.closest("a");
        channel?.postMessage({type:"link-context",href:anchor?.getAttribute("href")||""});
      }
      if(data.type==="text-history")textHistory(data.action);
      if(data.type==="commit-text"){if(pendingGenerated)pendingGenerated.edit=false;finishEdit(true);}
      if(data.type==="cancel-text")finishEdit(false);
      if(data.type==="dismiss-tools"){toolsDismissed=true;toolbarVisible(false);dockTools(false);(editing?.element||selected)?.focus({preventScroll:true});}
      if(data.type==="rendered-edits"){
        renderedEditing.set(data.records);
        if(data.focusCreated) {
          const created = document.querySelector('[data-kanso-visual-created="' + CSS.escape(data.focusCreated) + '"]');
          if(created) {
            enableGenerated(created,{id:idForGenerated(created),editable:!created.hasAttribute("data-kanso-widget") && ["P","H1","H2","H3","H4","H5","H6","LI","BLOCKQUOTE"].includes(created.tagName),rich:true,rendered:true});
            created.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});
            selected=created;
            focusText(created,data.focusMode||"all");
          }
        }
        for(const el of document.querySelectorAll("[data-kanso-visual-created]:not([data-kanso-node])"))prepareTarget(el);
        for(const el of document.querySelectorAll("[data-kanso-node]")) if(generatedInfo.has(el)) generatedInfo.get(el).target=generatedTarget(el);
        if(selected&&!selected.isConnected)selected=null;
        if(selected)reportSelection(selected,false);
        updateTabStops();refreshControls(true);queueOutline();
        if(pendingTabFocus){
          const target=pendingTabFocus;pendingTabFocus=null;
          if(target.isConnected && document.hasFocus() && (document.activeElement===document.body || document.activeElement===target))target.focus({preventScroll:true});
        }
      }
      if(data.type==="live-source"){
        for(const item of data.added){
          const parent=find(item.parent)||document.body,existing=find(item.id);
          const temporary=document.createElement("div");
          if(existing&&existing.parentNode===parent){
            const template=document.createElement("template");template.innerHTML=item.html;
            const desired=template.content.firstElementChild;
            if(desired&&existing.localName===desired.localName){
              for(const attr of desired.attributes)if(attr.name.startsWith("data-kanso-"))existing.setAttribute(attr.name,attr.value);
              if(cleanMarkup(existing)!==cleanMarkup(desired))patchChildren(existing,desired.innerHTML,true);
              else for(const [index,child] of [...existing.querySelectorAll("*")].entries())for(const attr of desired.querySelectorAll("*")[index]?.attributes||[])if(attr.name.startsWith("data-kanso-"))child.setAttribute(attr.name,attr.value);
              continue;
            }
          }
          patchChildren(temporary,item.html,true);parent.append(...temporary.childNodes);
        }
        for(const item of data.updates){let el=find(item.id);if(!el)continue;
          if(el.localName!==item.tag){const replacement=document.createElement(item.tag);for(const attr of el.attributes)replacement.setAttribute(attr.name,attr.value);replacement.append(...el.childNodes);el.replaceWith(replacement);if(selected===el)selected=replacement;el=replacement;}
          for(const [name,value] of Object.entries(item.attrs))value==null?el.removeAttribute(name):el.setAttribute(name,value);
          if(item.inner!==undefined && !editingContains(el))patchChildren(el,item.inner);
          if(item.source!==undefined)el.setAttribute("data-kanso-source",item.source);
        }
        for(const id of data.removed)find(id)?.remove();
        for(const order of data.orders){const parent=find(order.parent);if(!parent)continue;let next=null;for(const id of [...order.children].reverse()){const el=find(id);if(el){if(el.parentNode!==parent||el.nextElementSibling!==next)parent.insertBefore(el,next);next=el;}}}
        if(selected&&!selected.isConnected)selected=null;
        updateTabStops();refreshControls(true);queueOutline();
      }
      if(data.type==="patch"){
        const el=find(data.id);if(el){
          if(data.kind==="style")for(const [key,value] of Object.entries(data.values||{}))value?el.style.setProperty(key,value):el.style.removeProperty(key);
          if(data.kind==="image"){el.setAttribute("src",data.src);el.removeAttribute("srcset");if(data.alt!=null)el.setAttribute("alt",data.alt);}
          if(data.kind==="attribute")data.value==null?el.removeAttribute(data.name):el.setAttribute(data.name,String(data.value));
          if(data.kind==="attributes")for(const [name,value] of Object.entries(data.values||{}))value==null?el.removeAttribute(name):el.setAttribute(name,String(value));
          if(data.kind==="text"){
            const nodes = [...el.childNodes].filter(node => node.nodeType === Node.TEXT_NODE);
            const parts = nodes.filter(node => node.data.trim());
            const part = (parts.length ? parts : nodes)[data.part ?? 0];
            if (part) part.data = data.value;
            else el.prepend(document.createTextNode(data.value));
          }
          if(data.kind==="rich-text"&&data.value!=null){el.setAttribute("data-kanso-source",data.value);if(!editingContains(el)&&cleanMarkup(el)!==data.value)patchChildren(el,data.value);}
          if (data.inlineLinks) {
            const anchors = el.querySelectorAll("a");
            data.inlineLinks.forEach((link, index) => {
              const anchor = anchors[index];
              if (!anchor) return;
              anchor.dataset.kansoNode = link.id;
              if (link.html != null) { anchor.dataset.kansoEditable = "true"; anchor.dataset.kansoSource = link.html; }
            });
          }
          for (const update of data.ancestorSources || []) find(update.id)?.setAttribute("data-kanso-source", update.html);
          if(data.lessonData){const json=document.querySelector("#lesson-data");if(json)json.textContent=data.lessonData;}
          if(data.kind!=="rich-text"&&selected===el)reportSelection(el,false);
          else focusOutline(editing?.element||selected);
        }
      }
      if(data.type==="scroll")window.scrollTo(data.x||0,data.y||0);
    };
    for (const error of window.__kansoPreviewErrors || []) channel.postMessage(error);
    channel.postMessage({type:"ready",path:filename,source:initialSource,fragment:location.hash});
  });
  let hoverFrame = 0, hoverPoint = null;
  document.addEventListener("pointermove",event=>{
    hoverPoint={x:event.clientX,y:event.clientY};
    if(!selecting||editing||dragGesture||(svgEditing.dragging()||imageEditing.dragging())||event.target.closest?.("[data-kanso-overlay]")){
      cancelAnimationFrame(hoverFrame);hoverFrame=0;return;
    }
    if(!hoverFrame)hoverFrame=requestAnimationFrame(()=>{
      hoverFrame=0;if(!selecting||editing||dragGesture||(svgEditing.dragging()||imageEditing.dragging()))return;
      const point=hoverPoint,hit=document.elementFromPoint(point.x,point.y);
      if(hit?.closest("[data-kanso-overlay]")||inControlRegion(point))return;
      const candidate=svgEditing.isPart(selected)?selected:generatedAt(hit)?.element||elementAt(hit);
      const el=candidate&&!candidate.matches("html,body,main,nav,[role=navigation]")&&!candidate.closest("nav,[role=navigation]")?candidate:null;
      const block=el&&blockElement(el);
      hoveredElement=block;paintOutline(hoverOutline,block===selected?null:block);showBlockHandle(block);
      if(!insertion?.pinned){
        if(!el){clearInsertion();return;}
        const r=block.getBoundingClientRect();
        if(Math.min(Math.abs(point.y-r.top),Math.abs(point.y-r.bottom))<12&&r.height<innerHeight){
          const position=Math.abs(point.y-r.top)<Math.abs(point.y-r.bottom)?"before":"after";
          insertion={target:block,position,pinned:false};paintInsertion(block,position);
        }else clearInsertion();
      }
    });
  },true);
  document.addEventListener("pointerout",event=>{
    if(event.relatedTarget)return;
    cancelAnimationFrame(hoverFrame);hoverFrame=0;hoveredElement=null;hoverOutline.style.display="none";
    if(!dragGesture){showBlockHandle(selected);if(!insertion?.pinned)clearInsertion();}
  },true);
  const navigationControl = target => target.closest?.("nav a[href],nav button,nav select,[role=navigation] a[href],[role=navigation] button,[role=tab]");
  const navigate = () => {
    if(editing)finishEdit(true);
    pendingGenerated=null;selected=null;hoveredElement=null;hoverOutline.style.display="none";toolbarVisible(false);dockTools(false);visibleLayer(blockControl.host,false);clearInsertion();focusOutline(null);
    channel?.postMessage({type:"clear-selection"});
  };
  let textPointer=null;
  document.addEventListener("pointerdown",event=>{
    textPointer=null;
    channel?.postMessage({type:"outside-pointer"});
    if(!selecting||event.target.closest?.("[data-kanso-overlay]"))return;
    clearInsertion();
    if(navigationControl(event.target)&&!event.altKey){navigate();return;}
    const control=event.target.closest?.("img") || event.target.closest?.("input,select,textarea,button,canvas");
    if(!control){
      if(event.button!==0||event.target.closest?.("summary"))return;
      const el=elementAt(event.target);
      if(editingContains(event.target))return;
      const point={x:event.clientX,y:event.clientY};
      if(requestGenerated(event.target,point)){event.stopImmediatePropagation();return;}
      if(canEdit(el)){if(editing)finishEdit(true,el);reportSelection(el);beginEdit(el,point,null,true);textPointer={id:event.pointerId,element:el};event.stopImmediatePropagation();}
      return;
    }
    event.preventDefault();event.stopImmediatePropagation();
    if(editing)finishEdit(true);
    if(!requestGenerated(control,{x:event.clientX,y:event.clientY})){const el=elementAt(control);if(el){reportSelection(el);if(el instanceof HTMLImageElement)el.focus({preventScroll:true});}}
  },{capture:true,passive:false});
  document.addEventListener("touchstart",event=>{if(navigationControl(event.target))return;if(selecting&&event.target.closest?.("input,select,textarea,button,canvas")&&!event.target.closest?.("[data-kanso-overlay]")){event.preventDefault();event.stopImmediatePropagation();}},{capture:true,passive:false});
  document.addEventListener("click",event=>{
    const textGesture=textPointer;textPointer=null;
    if(event.target.closest?.("[data-kanso-overlay]"))return;
    if(selecting&&textGesture&&event.pointerId===textGesture.id&&editingContains(textGesture.element)&&!editingContains(event.target)){
      event.preventDefault();event.stopImmediatePropagation();return;
    }
    if(!selecting){
      const anchor=event.target.closest?.("a[href]");
      if(anchor)try{
        const url=new URL(anchor.getAttribute("href"),expected),id=(url.origin===expected&&url.pathname==="/" ? url.searchParams.get("note") : null)||anchor.dataset.kansoNote;
        if(id&&(anchor.dataset.kansoNote||url.pathname==="/")){event.preventDefault();event.stopImmediatePropagation();channel?.postMessage({type:"open-note",id});}
      }catch{}
      return;
    }
    if(navigationControl(event.target)&&!event.altKey){navigate();return;}
    const selection=getSelection();
    if(editing && selection?.rangeCount && !selection.isCollapsed && editingContains(selection.anchorNode) && editingContains(selection.focusNode)) {
      event.preventDefault();event.stopPropagation();toolsDismissed=false;showTools(editing.element);return;
    }
    if(event.target.matches?.("html,body,main,[role=main]")){navigate();return;}
    const clickedAnchor = event.target.closest?.("a[data-kanso-node]");
    const summary=event.target.closest?.("summary");
    if(summary?.parentElement?.tagName==="DETAILS" && (event.clientX <= summary.getBoundingClientRect().left + 30 || !summary.parentElement.open)) {
      event.preventDefault();event.stopImmediatePropagation();if(editing)finishEdit(true);
      summary.parentElement.open=!summary.parentElement.open;reportSelection(summary);return;
    }
    if(editingContains(event.target)){
      // Editing a label must not activate its associated control and steal focus.
      if(event.target.closest?.("label"))event.preventDefault();
      if(clickedAnchor){
        event.preventDefault();
        // An explicit click on a link selects that link, even while its
        // surrounding paragraph is being edited. Commit the paragraph first
        // so the inspector and formatting toolbar target the same anchor.
        if(clickedAnchor!==editing.element){
          const point={x:event.clientX,y:event.clientY};
          finishEdit(true,clickedAnchor);
          reportSelection(clickedAnchor);beginEdit(clickedAnchor,point,null,true);
          event.stopPropagation();return;
        }
      }
      toolsDismissed=false;showTools(editing.element);event.stopPropagation();return;
    }
    const point={x:event.clientX,y:event.clientY};
    if(!svgEditing.isPart(elementAt(event.target)) && requestGenerated(event.target,point)){
      event.preventDefault();event.stopImmediatePropagation();
      return;
    }
    const el=elementAt(event.target);if(!el||el.matches("html,body,main,[role=main]")){navigate();return;}
    event.preventDefault();event.stopImmediatePropagation();
    if(editing)finishEdit(true,el);
    reportSelection(el);if(canEdit(el))beginEdit(el,point,null,true);
  },true);
  document.addEventListener("contextmenu",event=>{
    if(!selecting||editingContains(event.target)||event.target.closest?.("[data-kanso-overlay]"))return;
    if(openContextMenu(event.target,{x:event.clientX,y:event.clientY})){
      event.preventDefault();event.stopImmediatePropagation();
    }
  },true);
  document.addEventListener("dblclick",event=>{
    if(!selecting||editingContains(event.target))return;
    const widget=event.target.closest?.("[data-kanso-widget][data-kanso-node]");
    if(widget){
      event.preventDefault();event.stopImmediatePropagation();
      if(editing)finishEdit(true);
      reportSelection(widget);
      channel?.postMessage({type:"action",action:"widget",id:widget.dataset.kansoNode,path:filename});
      return;
    }
    const el=elementAt(event.target);
    if(canEdit(el)){event.preventDefault();event.stopImmediatePropagation();reportSelection(el);beginEdit(el,{x:event.clientX,y:event.clientY});}
  },true);
  document.addEventListener("selectionchange",()=>{
    editing?.session?.clampSelection();
    const selection=getSelection();
    if(editing&&selection?.rangeCount&&editingContains(selection.anchorNode)&&editingContains(selection.focusNode)){savedRange=selection.getRangeAt(0).cloneRange();activeText();showTools(editing.element);reportFormat();}
  });
  // The preview lives on its own origin. Its input event knows about the
  // newest text before the parent's storage message can run.
  window.addEventListener("beforeunload",event=>{
    if(storedDraft>=draftSequence)return;
    event.preventDefault();event.returnValue="";
  });
  document.addEventListener("beforeinput",event=>{if(editingContains(event.target))editing.session?.beforeInput(event);},true);
  document.addEventListener("input",event=>{if(editingContains(event.target)){
    if(replayingHistory||changingHistory)return;
    if(!["historyUndo","historyRedo"].includes(event.inputType))editing.redoCount=0;
    editing.session?.normalize();publishTextDraft();activeText();focusOutline(editing.element);
  }},true);
  document.addEventListener("focusin",event=>{
    const cell=event.target.closest?.("td,th"), table=cell?.closest("table");
    if (table && table.scrollWidth > table.clientWidth) cell.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});
    if (selecting && !editing && event.target.matches?.(focusableTargets))
      reportSelection(event.target.closest("[data-kanso-widget][data-kanso-node]") || event.target);
  });
  document.addEventListener("focusout",event=>{
    if(replayingHistory||!editingContains(event.target)||held||editingContains(event.relatedTarget))return;
    const current=editing;
    // Clipboard dialogs and browser chrome temporarily blur the frame while
    // the caret still belongs to this text. Keep the editing host alive and
    // store its draft; editor actions explicitly commit through the channel.
    queueMicrotask(()=>{
      if(replayingHistory||editing!==current||held)return;
      if(document.hasFocus()&&!editingContains(document.activeElement))finishEdit(true);
      else publishTextDraft();
    });
  });
  document.addEventListener("paste",event=>{
    if(!editing || !editingContains(event.target) || !event.clipboardData || event.clipboardData.files.length)return;
    if(event.clipboardData.getData("text/html") && editing.session)return;
    const text=event.clipboardData.getData("text/plain");
    if(!text)return;
    event.preventDefault();event.stopImmediatePropagation();
    if(generatedInfo.get(editing.element)?.rich===false)document.execCommand("insertText",false,text);
    else {const container=document.createElement("div");text.replace(/\r\n?/g,"\n").split("\n").forEach((line,index)=>{if(index)container.append(document.createElement("br"));container.append(document.createTextNode(line));});document.execCommand("insertHTML",false,container.innerHTML);}
    editing.session?.normalize();activeText();
  },true);
  document.addEventListener("compositionstart",()=>{composing=true;},true);
  document.addEventListener("compositionend",()=>{composing=false;publishTextDraft();if(pendingCommit)setTimeout(()=>finishEdit(true),0);},true);
  document.addEventListener("keydown",event=>{
    if(!selecting)return;
    const overlay=event.target.closest?.("[data-kanso-overlay]");
    if(!event.isComposing&&!composing&&(event.ctrlKey||event.metaKey)&&["z","y"].includes(event.key.toLowerCase())&&(!editing||overlay)){
      event.preventDefault();event.stopImmediatePropagation();finishEdit(true);channel?.postMessage({type:"history",action:event.shiftKey||event.key.toLowerCase()==="y"?"redo":"undo"});return;
    }
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"&&!event.isComposing&&!composing&&event.keyCode!==229){event.preventDefault();event.stopImmediatePropagation();finishEdit(true);channel?.postMessage({type:"save-request"});return;}
    if(overlay)return;
    if(event.key==="ContextMenu"||(event.shiftKey&&event.key==="F10")){
      const el=editing?.element||(event.target instanceof Element&&!event.target.matches("html,body")?event.target:selected);
      if(el){const box=el.getBoundingClientRect();if(openContextMenu(el,{x:box.left,y:box.bottom})){event.preventDefault();event.stopImmediatePropagation();}}return;
    }
    if(event.altKey&&event.key==="F10"){event.preventDefault();event.stopImmediatePropagation();const el=editing?.element||selected;finishEdit(true);toolsDismissed=false;showTools(el);if(toolbarDocked)channel?.postMessage({type:"focus-tools"});else bar.querySelector("button:not(:disabled)")?.focus();return;}
    if(editing && !event.isComposing && !composing && (event.ctrlKey||event.metaKey) && ["z","y"].includes(event.key.toLowerCase())){
      event.preventDefault();event.stopImmediatePropagation();
      textHistory(event.shiftKey||event.key.toLowerCase()==="y"?"redo":"undo");return;
    }
    if(editing){
      if(event.isComposing||composing||event.keyCode===229)return;
      activeText();
      if(generatedInfo.get(editing.element)?.rich===false&&(event.ctrlKey||event.metaKey)&&["b","i","u"].includes(event.key.toLowerCase())){event.preventDefault();return;}
      if(editing.session && (event.ctrlKey||event.metaKey) && event.key.toLowerCase()==="a") {
        event.preventDefault();event.stopImmediatePropagation();const range=document.createRange();range.selectNodeContents(editing.element);getSelection().removeAllRanges();getSelection().addRange(range);savedRange=range.cloneRange();return;
      }
      if(event.key==="Escape"){event.preventDefault();event.stopImmediatePropagation();finishEdit(false);}
      else if(event.key==="Tab"){
        const origin=editing.element, leaves=editing.session?.leaves();
        const adjacent=leaves?.[leaves.indexOf(origin)+(event.shiftKey?-1:1)];
        finishEdit(true);
        if(origin.isConnected)origin.focus({preventScroll:true});
        else if(adjacent?.isConnected){
          event.preventDefault();pendingTabFocus=adjacent;adjacent.focus({preventScroll:true});
        }
      }
      else if((event.ctrlKey||event.metaKey)&&(event.key==="Enter"||event.key.toLowerCase()==="s")){event.preventDefault();event.stopImmediatePropagation();finishEdit(true);}
      else if(event.key==="Enter"){event.preventDefault();event.stopImmediatePropagation();if(event.shiftKey||!splitParagraph())document.execCommand(generatedInfo.get(editing?.element)?.rich===false?"insertText":"insertLineBreak",false,generatedInfo.get(editing?.element)?.rich===false?"\n":undefined);}
      return;
    }
    if(["Delete","Backspace"].includes(event.key)&&selected&&!event.isComposing&&!composing&&event.keyCode!==229&&!event.target.closest?.("input,textarea,select,[contenteditable=true],[contenteditable=plaintext-only]")){
      event.preventDefault();event.stopImmediatePropagation();channel?.postMessage({type:"action",action:"remove",id:selected.dataset.kansoNode,path:filename,generated:generatedInfo.get(selected)?.target});return;
    }
    if(event.altKey&&event.shiftKey&&["ArrowUp","ArrowDown"].includes(event.key)&&selected){
      event.preventDefault();event.stopImmediatePropagation();channel?.postMessage({type:"action",action:event.key==="ArrowUp"?"up":"down",id:selected.dataset.kansoNode,path:filename,generated:generatedInfo.get(selected)?.target});
    } else if((event.ctrlKey||event.metaKey)&&["z","y"].includes(event.key.toLowerCase())){
      event.preventDefault();event.stopImmediatePropagation();channel?.postMessage({type:"history",action:event.shiftKey||event.key.toLowerCase()==="y"?"redo":"undo"});
    } else if (event.key === "Enter" && selected && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      if (selected.hasAttribute("data-kanso-widget")) channel?.postMessage({type:"action",action:"widget",id:selected.dataset.kansoNode,path:filename});
      else if (selected instanceof SVGSVGElement || selected.matches(nativeControls)) channel?.postMessage({type:"action",action:"settings",id:selected.dataset.kansoNode,path:filename});
      else beginEdit(selected);
    }
  },true);
  addEventListener("hashchange",()=>channel?.postMessage({type:"location",path:filename,fragment:location.hash}));
  const refreshControls=(resetHover=false)=>{
    if(resetHover)hoveredElement=null;
    focusOutline(editing?.element||selected);paintOutline(hoverOutline,editing||hoveredElement===selected?null:hoveredElement);
    showBlockHandle(hoveredElement||editing?.element||selected);showTools(editing?.element||selected);
    if(dragSource&&dragGesture?.point)showDragTarget(dragGesture.point);
    else if(insertion&&(insertion.pinned||!resetHover))paintInsertion(insertion.target,insertion.position);
    else clearInsertion();
  };
  addEventListener("scroll",()=>{refreshControls(true);channel?.postMessage({type:"scroll",x:scrollX,y:scrollY});},{passive:true});
  addEventListener("resize",()=>{updateTabStops();refreshControls();});
  window.visualViewport?.addEventListener("resize",()=>showTools(editing?.element||selected));
  window.__kansoReportError = error => channel?.postMessage(error);
  if (!window.__kansoCaptureError) {
    addEventListener("error",event=>channel?.postMessage({type:"error",message:event.message,filename:event.filename,line:event.lineno}));
    addEventListener("unhandledrejection",event=>channel?.postMessage({type:"error",message:String(event.reason)}));
  }
}
export function bridgeCode(parentOrigin, filename, initialSource = "") {
  return "(" + previewBridge.toString() + ")(" + JSON.stringify(parentOrigin) + "," + JSON.stringify(filename) + "," + JSON.stringify(initialSource).replaceAll("<", "\\u003c") + "," + installSvgEditing.toString() + "," + installRenderedEditing.toString() + "," + installImageEditing.toString() + "," + installTextEditing.toString() + ");";
}
