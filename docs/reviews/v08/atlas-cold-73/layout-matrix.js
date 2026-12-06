(async()=>{
const viewports=[{width:1440,height:960},{width:320,height:780},{width:390,height:480},{width:390,height:844}];
const states=['home','session','session-note','nutrition','meal-note'];
const results=[];
for(const vp of viewports){
 await page.setViewportSize(vp);
 for(const scale of [1,2]){
  for(const state of states){
   const route=state==='home'?'#/overview':state.startsWith('session')?'#/train?session=6c77ee14-0170-4a21-b7b0-954a2e000c1b':'#/nutrition';
   await page.goto('http://127.0.0.1:22873/'+route,{waitUntil:'domcontentloaded'});
   await page.reload({waitUntil:'networkidle'});
   await page.evaluate(()=>window.scrollTo(0,0));
   if(state==='session-note')await page.getByRole('button',{name:'當日筆記',exact:true}).click();
   if(state==='meal-note'){
    await page.getByRole('button',{name:/^午間便當｜香煎豆腐/}).click();
    await page.getByRole('button',{name:'編輯備註',exact:true}).click();
   }
   await page.waitForTimeout(250);
   let fonts=null;
   if(scale===2){
    fonts=await page.evaluate(()=>{
     const list=[...document.querySelectorAll('body *')].filter(el=>el.id!=='root'&&(['INPUT','TEXTAREA','SELECT','OPTION'].includes(el.tagName)||[...el.childNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim())));
     const values=list.map(el=>({el,size:parseFloat(getComputedStyle(el).fontSize)}));
     for(const x of values)x.el.style.setProperty('font-size',x.size*2+'px','important');
     return {htmlFont:getComputedStyle(document.documentElement).fontSize,rootFont:getComputedStyle(document.querySelector('#root')).fontSize,htmlZoom:getComputedStyle(document.documentElement).zoom,rootZoom:getComputedStyle(document.querySelector('#root')).zoom,textSizes:values.map(x=>({tag:x.el.tagName,text:(x.el.innerText||x.el.getAttribute('aria-label')||x.el.name||'').slice(0,100),before:x.size,after:parseFloat(getComputedStyle(x.el).fontSize),ratio:parseFloat(getComputedStyle(x.el).fontSize)/x.size,zoom:getComputedStyle(x.el).zoom}))};
    });
   }
   await page.waitForTimeout(300);
   const name='matrix-'+vp.width+'x'+vp.height+'-'+scale+'x-'+state;
   const shot=await take(name);
   const measure=await page.evaluate(()=>{
    const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
    const visible=el=>!!el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
    return {at:new Date().toISOString(),documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,viewportHeight:innerHeight,dialogs:[...document.querySelectorAll('[role=dialog]')].map(el=>({rect:rect(el),clientHeight:el.clientHeight,scrollHeight:el.scrollHeight})),textareas:[...document.querySelectorAll('textarea')].filter(visible).map(el=>({name:el.name,rect:rect(el),font:getComputedStyle(el).fontSize,clientWidth:el.clientWidth,scrollWidth:el.scrollWidth,clientHeight:el.clientHeight,scrollHeight:el.scrollHeight,valueLength:el.value.length})),horizontalOverflow:[...document.querySelectorAll('button,input,select,textarea,h1,h2,h3')].filter(visible).map(el=>({tag:el.tagName,text:(el.innerText||el.getAttribute('aria-label')||el.name||'').slice(0,80),rect:rect(el)})).filter(x=>x.rect.x< -1||x.rect.right>innerWidth+1),controls:[...document.querySelectorAll('[role=dialog] button')].filter(visible).map(el=>({text:el.innerText,label:el.getAttribute('aria-label'),rect:rect(el),font:getComputedStyle(el).fontSize}))};
   });
   const result={name,state,viewport:vp,scale,fonts,measure};
   fs.writeFileSync(path.join(out,name+'-measure.json'),JSON.stringify(result,null,2));results.push(result);
   console.log(JSON.stringify({matrixProgress:name,documentWidth:measure.documentWidth,overflowCount:measure.horizontalOverflow.length,textareas:measure.textareas.map(x=>({height:x.clientHeight,scrollHeight:x.scrollHeight,font:x.font}))}));
  }
 }
}
fs.writeFileSync(path.join(out,'layout-matrix.json'),JSON.stringify(results,null,2));
return {states:results.length,overflows:results.filter(x=>x.measure.horizontalOverflow.length).map(x=>({name:x.name,overflow:x.measure.horizontalOverflow})),fontRatios:[...new Set(results.flatMap(x=>x.fonts?.textSizes.map(y=>y.ratio)||[]))]};
})()
