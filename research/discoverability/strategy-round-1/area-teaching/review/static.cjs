const {run,snap,hit,getfile,pause,route}=require('./probe.cjs');
run('static',async({b,options,base,d,width,alias,steps})=>{
 const c=await b.newContext({...options,javaScriptEnabled:false});
 try{let q=await c.newPage();q.setDefaultTimeout(4400);await q.goto(base+route);await snap(q,d,'no-js');steps.push(['visible',await q.locator('#lessons a[href$=".pdf"]:visible').count()]);
 for(let k of ['question','solution']){let a=q.locator('#lessons a[href="triangle-'+k+'.pdf"]');
 if(alias==='P09'){let [response]=await Promise.all([q.waitForResponse(r=>r.url().endsWith('triangle-'+k+'.pdf')),width===1440?a.click({noWaitAfter:true}):a.tap({noWaitAfter:true})]);await pause(600);steps.push(['no-js PDF',response.url(),response.status(),response.headers()['content-type']]);await q.screenshot({path:d+'/no-js-'+k+'.png'});await q.goto(base+route+'#lessons')}
 else{steps.push(['download',await getfile(q,d,a,'static')])}}
 }finally{await c.close()}
},alias=>alias!=='original')
