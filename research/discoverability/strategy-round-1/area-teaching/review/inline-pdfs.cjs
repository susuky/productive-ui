const {run,snap,save,hit,getfile,pause,cp,route,fs,path}=require('./probe.cjs');
run('pdf-view',async({p,c,base,d,width,alias,steps})=>{
 await hit(p,p.locator('a[href="#lessons"]'));let files=[];
 p.on('download',f=>{steps.push(['download',f.suggestedFilename(),f.url()]);files.push(f.saveAs(d+'/'+f.suggestedFilename()))});
 for(let i=0;i<6;i++){
 let a=p.locator('#lessons a[href$=".pdf"]').nth(i);let href=await a.getAttribute('href');let [r]=await Promise.all([p.waitForResponse(x=>x.url().endsWith(href),{timeout:3400}),width===1440?a.click({noWaitAfter:true}):a.tap({noWaitAfter:true})]);
 await pause(450);steps.push([href,r.status(),r.headers()['content-type'],p.url()]);await p.screenshot({path:d+'/'+href+'.png'});if(p.url().endsWith('.pdf'))await p.goBack({waitUntil:'domcontentloaded'});await pause(130)}
 await Promise.all(files)
},a=>a==='P09')
