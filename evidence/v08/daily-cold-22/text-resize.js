(() => {
 window.__dailyFontOriginals ||= new Map();
 window.dailyRestoreText = () => {
   for (const [e,s] of window.__dailyFontOriginals) if(e.isConnected) {
     for (const [key,value,priority] of s.original) {
       if(value) e.style.setProperty(key,value,priority); else e.style.removeProperty(key);
     }
   }
 };
 window.dailyDoubleText = () => {
   window.dailyRestoreText();
   const elements=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
   const prior=window.__dailyFontOriginals;
   const rows=elements.map((e,index)=>{
     const c=getComputedStyle(e);
     return {e,index,newNode:!prior.has(e),original:['font-size','line-height'].map(k=>[k,e.style.getPropertyValue(k),e.style.getPropertyPriority(k)]),font:c.fontSize,line:c.lineHeight};
   });
   window.__dailyFontOriginals=new Map(rows.map(r=>[r.e,r]));
   for(const r of rows){
     r.e.style.setProperty('font-size',(parseFloat(r.font)*2)+'px','important');
     r.e.style.setProperty('line-height',Number.isFinite(parseFloat(r.line))?(parseFloat(r.line)*2)+'px':r.line,'important');
   }
   const measured=rows.map(r=>{
     const c=getComputedStyle(r.e),rect=r.e.getBoundingClientRect();
     return {index:r.index,tag:r.e.tagName,id:r.e.id,cls:String(r.e.className).slice(0,140),label:r.e.getAttribute('aria-label'),text:r.e.childElementCount?null:r.e.textContent?.slice(0,120),newNode:r.newNode,fontBefore:r.font,fontAfter:c.fontSize,fontExpected:parseFloat(r.font)*2,lineBefore:r.line,lineAfter:c.lineHeight,lineExpected:Number.isFinite(parseFloat(r.line))?parseFloat(r.line)*2:r.line,fontError:parseFloat(c.fontSize)-parseFloat(r.font)*2,lineError:Number.isFinite(parseFloat(r.line))?parseFloat(c.lineHeight)-parseFloat(r.line)*2:null,visible:!!r.e.getClientRects().length,rect:JSON.parse(JSON.stringify(rect)),clientWidth:r.e.clientWidth,scrollWidth:r.e.scrollWidth,clientHeight:r.e.clientHeight,scrollHeight:r.e.scrollHeight,overflowX:c.overflowX,overflowY:c.overflowY};
   });
   return {viewport:{width:innerWidth,height:innerHeight},nodeCount:measured.length,htmlRoot:measured.find(r=>r.tag==='HTML'),newNodeCount:measured.filter(r=>r.newNode).length,failures:measured.filter(r=>Math.abs(r.fontError)>0.001||(r.lineError!==null&&Math.abs(r.lineError)>0.001)||(r.lineError===null&&r.lineAfter!==r.lineBefore)),document:{scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth},rows:measured};
 };
})()