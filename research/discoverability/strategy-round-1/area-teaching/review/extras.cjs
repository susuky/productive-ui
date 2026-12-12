const {run,snap,save,hit,getfile,pause,cp,route,fs,path}=require('./probe.cjs');
const {measure,tasks}=require('./area.cjs');
async function more({p,c,b,base,d,width,options,steps,alias,errors}){
 await p.evaluate(()=>navigator.serviceWorker.ready);let loc=async (label)=>{let state=await measure(p,label);steps.push([label,p.url(),state.task,state.note,state.status,await p.evaluate(()=>document.activeElement.id)]);await snap(p,d,label)};
 if(alias==='P03'){await hit(p,p.locator('a[href="#lessons"]'));await hit(p,p.locator('#lessons summary'));await hit(p,p.locator('#example'))}else{await hit(p,p.locator('#files'));await hit(p,p.locator('#sample'))}
 await pause(200);await loc('sample-loaded');await hit(p,p.locator('#undo'));await loc('undo');for(let i=0;i<7;i++){if(width===1440)await p.locator('#board').press('ArrowRight');else await p.locator('#arrows [aria-label="Move right"]').tap();if(i===0){await loc('overlap');save(d+'/preview.html',await p.locator('#board').evaluate(e=>e.outerHTML))}}await loc('sample-solved');
 if(alias==='original')return;
 await hit(p,p.locator('a[href="#lessons"]'));let urls=await p.locator('#lessons a').filter({hasText:/Try/}).evaluateAll(links=>links.map(x=>x.href));
 for(let [i,url]of urls.entries()){await p.goto(url);await pause(230);await loc('url-'+i);await p.locator('#note').fill('note '+i);await hit(p,p.locator('#print'));steps.push(['PDF links',i,await p.locator('#menu a[href$=".pdf"]:visible').evaluateAll(arr=>arr.map(x=>x.getAttribute('href')))]);await p.keyboard.press('Escape')}
 await p.locator('#task').selectOption({index:1});await loc('switch');await p.reload();await pause(180);await loc('switch-reloaded');await c.setOffline(true);
 for(let [i,url]of urls.entries()){try{await p.goto(url);await pause(230);await loc('offline-'+i)}catch(e){steps.push(['offline-exception',i,e.message])}}
 await c.setOffline(false);
 let nojs=await b.newContext({...options,javaScriptEnabled:false});
 try{let q=await nojs.newPage();q.setDefaultTimeout(3200);await q.goto(base+route);await hit(q,q.locator('a[href="#lessons"]'));await snap(q,d,'no-js');
 if(alias==='P09'){
 for(let k of ['question','solution']){let a=q.locator('#lessons a[href="triangle-'+k+'.pdf"]');let [response]=await Promise.all([q.waitForResponse(r=>r.url().endsWith('triangle-'+k+'.pdf')),width===1440?a.click({noWaitAfter:true}):a.tap({noWaitAfter:true})]);await pause(390);steps.push(['no-js PDF',response.url(),response.status(),response.headers()['content-type']]);await q.screenshot({path:d+'/no-js-'+k+'.png'});await q.goto(base+route+'#lessons')}}
 }finally{await nojs.close()}
}
run('extras',more)

