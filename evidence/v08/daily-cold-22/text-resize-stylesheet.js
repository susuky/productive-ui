(() => {
 window.dailySheetPrepare=()=>{
   if(window.dailyRestoreText)window.dailyRestoreText();
   let style=document.getElementById('daily-review-text-scale');
   if(!style){style=document.createElement('style');style.id='daily-review-text-scale';document.head.appendChild(style)}
   style.textContent='';
 };
 window.dailySheetRestore=()=>{const s=document.getElementById('daily-review-text-scale');if(s)s.textContent=''};
 const path=e=>{
   let parts=[];while(e&&e.parentElement){parts.push(e.tagName.toLowerCase()+':nth-child('+([...e.parentElement.children].indexOf(e)+1)+')');e=e.parentElement}
   return ':root:root:root'+(parts.length?' > '+parts.reverse().join(' > '):'');
 };
 window.dailySheetApply=()=>{
   const elements=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
   const rows=elements.map((e,index)=>{const c=getComputedStyle(e);return{e,index,path:path(e),font:c.fontSize,line:c.lineHeight}});
   window.__dailySheetBaseline=new Map(rows.map(r=>[r.e,r]));
   document.getElementById('daily-review-text-scale').textContent=rows.map(r=>r.path+' {font-size:'+parseFloat(r.font)*2+'px !important;line-height:'+(Number.isFinite(parseFloat(r.line))?parseFloat(r.line)*2+'px':r.line)+' !important;}').join('\n');
   return {count:rows.length};
 };
 window.dailySheetMeasure=()=>{
   const elements=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
   const rows=elements.map((e,index)=>{
     const base=window.__dailySheetBaseline.get(e),c=getComputedStyle(e),rect=e.getBoundingClientRect();
     if(!base)return{index,tag:e.tagName,id:e.id,cls:String(e.className),replacement:true};
     return{index,tag:e.tagName,id:e.id,cls:String(e.className).slice(0,140),label:e.getAttribute('aria-label'),path:base.path,fontBefore:base.font,fontAfter:c.fontSize,fontExpected:parseFloat(base.font)*2,lineBefore:base.line,lineAfter:c.lineHeight,lineExpected:Number.isFinite(parseFloat(base.line))?parseFloat(base.line)*2:base.line,fontError:parseFloat(c.fontSize)-parseFloat(base.font)*2,lineError:Number.isFinite(parseFloat(base.line))?parseFloat(c.lineHeight)-parseFloat(base.line)*2:null,rect:JSON.parse(JSON.stringify(rect)),clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,visible:!!e.getClientRects().length};
   });
   return{viewport:{width:innerWidth,height:innerHeight},nodeCount:rows.length,htmlRoot:rows.find(r=>r.tag==='HTML'),replacements:rows.filter(r=>r.replacement),failures:rows.filter(r=>r.replacement||Math.abs(r.fontError)>0.001||(r.lineError!==null&&Math.abs(r.lineError)>0.001)||(r.lineError===null&&r.lineAfter!==r.lineBefore)),document:{scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth},rows};
 };
})()