async () => {
 const pathOf=e=>{let a=[];for(let n=e;n&&n.nodeType===1;n=n.parentElement){let ix=n.parentElement?Array.from(n.parentElement.children).filter(s=>s.localName===n.localName).indexOf(n)+1:1;a.unshift(n.localName+':nth-of-type('+ix+')')}return a.join('>')};
 const els=Array.from(document.querySelectorAll('*')).filter(e=>e!==document.documentElement);
 const before=els.map((e,i)=>{const c=getComputedStyle(e);return {i,path:pathOf(e),tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',name:e.getAttribute('aria-label'),text:Array.from(e.childNodes).filter(n=>n.nodeType===3).map(n=>n.nodeValue).join(''),value:('value' in e?e.value:null),font:c.fontSize,line:c.lineHeight,appearance:c.appearance,fieldSizing:c.fieldSizing,minWidth:c.minWidth,zoom:c.zoom,width:c.width,height:c.height,inlineStyle:e.getAttribute('style'),visible:!!e.getClientRects().length}});
 const rootBefore={font:getComputedStyle(document.documentElement).fontSize,line:getComputedStyle(document.documentElement).lineHeight,zoom:getComputedStyle(document.documentElement).zoom};
 const style=document.createElement('style');
 style.dataset.e77TextEnlargement='once';
 style.textContent=before.map(b=>b.path+'{font-size:'+String(parseFloat(b.font)*2)+'px!important;'+(/^[0-9.]+px$/.test(b.line)?'line-height:'+String(parseFloat(b.line)*2)+'px!important;':'')+'}').join('\n');
 document.head.appendChild(style);
 await new Promise(resolve=>setTimeout(resolve,400));
 const after=before.map(b=>{const e=document.querySelector(b.path);if(!e)return null;const c=getComputedStyle(e);return {font:c.fontSize,line:c.lineHeight,appearance:c.appearance,fieldSizing:c.fieldSizing,minWidth:c.minWidth,zoom:c.zoom,width:c.width,height:c.height,inlineStyle:e.getAttribute('style'),visible:!!e.getClientRects().length}});
 return {rootBefore,rootAfter:{font:getComputedStyle(document.documentElement).fontSize,line:getComputedStyle(document.documentElement).lineHeight,zoom:getComputedStyle(document.documentElement).zoom},elements:before.map((b,i)=>({before:b,after:after[i]}))};
}