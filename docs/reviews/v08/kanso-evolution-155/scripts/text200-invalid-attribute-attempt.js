() => {
  document.getElementById("kanso-review-font200")?.remove();
  document.documentElement.style.setProperty("font-size","16px","important");
  document.documentElement.style.setProperty("zoom","1","important");
  function path(e) { if(e===document.body)return "body"; const siblings=[...e.parentElement.children].filter(x=>x.tagName===e.tagName);return path(e.parentElement)+">"+e.tagName.toLowerCase()+":nth-of-type("+(siblings.indexOf(e)+1)+")"; }
  const rows=[...document.querySelectorAll("body,body *")].filter(e=>e instanceof HTMLElement).map((e,index)=>{
    const s=getComputedStyle(e), f=parseFloat(s.fontSize), n=parseFloat(s.lineHeight), l=Number.isFinite(n)?n:f*1.2;
    e.setAttribute("data-kanso-font155",String(index)); return {e,selector:path(e),fontSelector:'[data-kanso-font155="'+index+'"]',originalFont:f,originalLineHeight:s.lineHeight,finiteLineHeight:l,requestedFont:f*2,requestedLineHeight:l*2};
  });
  const style=document.createElement("style");style.id="kanso-review-font200";
  style.textContent=rows.map(r=>r.fontSelector+"{font-size:"+r.requestedFont+"px!important;line-height:"+r.requestedLineHeight+"px!important}").join("\n");
  document.head.append(style);window.__font155Rows=rows;
  return rows.map(({e,...r})=>r);
}