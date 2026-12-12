const {fs,save,chromium,pause}=require('./probe.cjs');
(async()=>{
 let b=await chromium.launch({headless:true});
 try{for(let [key,url]of [['peabody','https://teach.peabody.kids/area-shapes'],['tobin','https://www.tobinscience.com/m6-geometry.html'],['interactive','https://class.interactivelessons.nl/play/cut-and-move']]){
 let ctx=await b.newContext({viewport:{width:1440,height:900}});let q=await ctx.newPage();q.setDefaultTimeout(4300);let doc={url,at:new Date().toISOString()};let root='review/public/'+key;
 async function record(k){await pause(280);doc[k]=await q.evaluate(()=>({url:location.href,text:document.body.innerText,controls:[...document.querySelectorAll('button,input[type=range]')].map(e=>[e.innerText,e.value,e.getAttribute('aria-pressed'),e.getAttribute('title')])}));await q.screenshot({path:root+'-'+k+'.png'})}
 try{
 let res=await q.goto(url,{waitUntil:'domcontentloaded',timeout:18000});doc.status=res.status();if(doc.status!==200){await record('blocked');continue}
 await pause(1000);await record('opened');
 if(key==='peabody'){
 let sliders=q.locator('input[type=range]');if(await sliders.count()===4){for(let i of [1,2,3])await sliders.nth(i).press('ArrowRight');await sliders.nth(0).press('End');await record('rectangle')}
 let e=q.getByRole('button',{name:/^Trapezoid$/i});await e.click();await record('trapezoid');
 }else if(key==='tobin'){let e=q.getByRole('button',{name:/Cut and slide/i}).first();await e.click();await record('cut')}
 }catch(e){doc.error=e.message}finally{save(root+'.json',doc);console.log(key,doc.status,doc.error,doc.rectangle?.text.includes('35 square units'),doc.cut?.text.includes('Put it back'),doc.trapezoid?.url);await ctx.close()}
 }}finally{await b.close()}
})();
