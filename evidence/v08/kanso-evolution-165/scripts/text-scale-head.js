(() => {
 const sheet=document.createElement("style");sheet.id="kanso165-text-scale";document.head.append(sheet);
 const root='html{font-size:16px!important;zoom:1!important;} body,body *{transition:none!important;animation:none!important;}';
 let active=false, baseline=new Map();
 function path(e){if(e===document.body)return 'body'; const p=e.parentElement;return path(p)+' > :nth-child('+([...p.children].indexOf(e)+1)+')';}
 function apply(value=false){active=value;sheet.textContent=root;const elements=[...document.querySelectorAll('body,body *')];baseline=new Map(elements.map(e=>{const s=getComputedStyle(e);return[e,{selector:path(e),font:parseFloat(s.fontSize),line:s.lineHeight}]}));if(active){sheet.textContent=root+[...baseline.values()].map(o=>o.selector+'{font-size:'+(o.font*2)+'px!important;'+(/^\d+(\.\d+)?px$/.test(o.line)?'line-height:'+(parseFloat(o.line)*2)+'px!important;':'')+'}').join('\n');}}
 window.__k165scale=apply;
 window.__k165audit=()=>({active,method:'head stylesheet; no editor-attribute mutations',rootFont:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,viewport:{width:innerWidth,height:innerHeight},document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},elements:[...document.querySelectorAll('body,body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})}).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect(),o=baseline.get(e);return {tag:e.tagName,role:e.getAttribute('role'),name:e.getAttribute('aria-label')||e.getAttribute('title')||e.innerText?.slice(0,100),font:s.fontSize,lineHeight:s.lineHeight,baseFont:o?.font??null,baseLine:o?.line??null,selector:o?.selector??null,rect:{x:r.x,y:r.y,width:r.width,height:r.height},scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}})});
 apply(false);
})();
