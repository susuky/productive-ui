const {run,snap,save,hit,getfile,pause,cp,route,fs,path}=require('./probe.cjs');
run('followup',async({p,c,b,base,d,width,options,alias,steps})=>{
 const nojs=await b.newContext({...options,javaScriptEnabled:false});try{let q=await nojs.newPage();await q.goto(base+route);let a=await snap(q,d,'static');steps.push(['nojs',a.controls.filter(e=>e[0]==='a'&&e[8]>0&&e[9]>0).map(e=>[e[3],e[4]])])}finally{await nojs.close()}
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.goto(base+route+'?shape=triangle');await pause(190);steps.push(['direct',await p.locator('#task option:checked').innerText(),p.url()]);
 await p.locator('#task').selectOption({index:2});steps.push(['selected',await p.locator('#task option:checked').innerText(),p.url()]);
 for(let [idx,answer]of [35,24,24].entries()){await p.locator('#task').selectOption({index:idx});await p.locator('#guess').fill(''+(answer-1));await hit(p,p.locator('#answer button'));steps.push([idx,answer-1,await p.locator('#reply').innerText()]);await p.locator('#guess').fill(''+answer);await hit(p,p.locator('#answer button'));steps.push([idx,answer,await p.locator('#reply').innerText()])}
 await c.setOffline(true);await p.reload();await pause(390);await snap(p,d,'offline');
 if(alias!=='original'){let result=await p.evaluate(async()=>{let items=[];for(let a of document.querySelectorAll('#lessons a[href$=".pdf"]')){try{let r=await fetch(a.href);items.push([a.href,r.status,r.headers.get('content-type'),(await r.blob()).size])}catch(e){items.push([a.href,e.message])}}return items});steps.push(['offline-pdf',result])}
})
