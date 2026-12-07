async () => {
  document.getElementById("kanso-review-font200")?.remove();
  document.documentElement.style.setProperty("font-size","16px","important");
  document.documentElement.style.setProperty("zoom","1","important");
  function path(e) {
    if(e===document.body)return "body";
    const scope=e.closest(".mobile-sidebar")?".mobile-sidebar ":".sidebar:not(.mobile-sidebar) ";
    if(e.hasAttribute("data-tree-id"))return scope+'[data-tree-id="'+CSS.escape(e.getAttribute("data-tree-id"))+'"]';
    if(e.classList.contains("tree-virtual-heading")){
      const source=e.querySelector(".section-name"),add=e.querySelector(".section-add:last-child");
      return scope+".tree-virtual-heading"+(source?':has(.section-name[title="'+CSS.escape(source.title)+'"])':':has(.section-add[aria-label="'+CSS.escape(add?.getAttribute("aria-label")||"")+'"])');
    }
    if(e.closest(".workspace-tree")&&e.getAttribute("role")==="tree")return scope+'[role="tree"][aria-label="'+CSS.escape(e.getAttribute("aria-label")||"")+'"]';
    if(e.classList.contains("tree-window-content"))return scope+".tree-window-content";
    if(e.parentElement?.classList.contains("tree-window-content"))return scope+".tree-window-content > div";
    if(e.id&&document.getElementById(e.id)===e)return "#"+CSS.escape(e.id);
    const siblings=[...e.parentElement.children].filter(x=>x.tagName===e.tagName);
    return path(e.parentElement)+">"+e.tagName.toLowerCase()+":nth-of-type("+(siblings.indexOf(e)+1)+")";
  }
  const bySelector=new Map();
  function collect(nodes){
    for(const e of nodes){
      if(!(e instanceof HTMLElement))continue;
      const s=getComputedStyle(e), f=parseFloat(s.fontSize), n=parseFloat(s.lineHeight), l=Number.isFinite(n)?n:f*1.2, selector=path(e);
      bySelector.set(selector,{e,selector,originalFont:f,originalLineHeight:s.lineHeight,finiteLineHeight:l,requestedFont:f*2,requestedLineHeight:l*2});
    }
  }
  const settle=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const rail=[...document.querySelectorAll(".sidebar-scroll")].find(e=>e.checkVisibility());
  if(rail?.checkVisibility()){
    const original=rail.scrollTop;
    for(let y=0;y<rail.scrollHeight;y+=Math.max(100,rail.clientHeight/2)){
      rail.scrollTop=y;await settle();collect(document.querySelectorAll(".workspace-tree,.workspace-tree *"));
    }
    rail.scrollTop=original;await settle();
  }
  collect(document.querySelectorAll("body,body *"));
  const rows=[...bySelector.values()];
  const style=document.createElement("style");style.id="kanso-review-font200";
  style.textContent=rows.map(r=>r.selector+"{font-size:"+r.requestedFont+"px!important;line-height:"+r.requestedLineHeight+"px!important}").join("\n");
  document.head.append(style);window.__font155Rows=rows;
  return rows.map(({e,...r})=>r);
}