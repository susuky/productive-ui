const {run,snap,save,hit,getfile,pause,cp,route,fs,path}=require('./probe.cjs');
const {upload,time}=require('./subtitle.cjs');
run('documented',async({p,c,b,base,d,width,options,alias,steps})=>{
 let nojs=await b.newContext({...options,javaScriptEnabled:false});try{let q=await nojs.newPage();await q.goto(base+route);let a=await snap(q,d,'no-js');steps.push(['nojs',a.controls.filter(e=>e[0]==='a'&&e[8]>0&&e[9]>0).map(e=>[e[3],e[4]])])}finally{await nojs.close()}
 await p.evaluate(()=>navigator.serviceWorker.ready);await hit(p,p.locator('.cover'));await pause(420);await p.locator('#target').selectOption({label:'All cues'});await p.locator('#target').press('Tab');for(let i=0;i<3;i++)await p.keyboard.press('[');await pause(220);await getfile(p,d,p.locator('#export'),'all-early');for(let i=0;i<3;i++)await p.keyboard.press('Control+z');await pause(270);await getfile(p,d,p.locator('#export'),'undo');await c.setOffline(true);
 await p.reload();await pause(380);await snap(p,d,'offline');steps.push(['offline',await time(p)]);await hit(p,p.locator('#files'));await upload(p,'dialog [data-open=vtt]','P05/observations/position.vtt');await hit(p,p.locator('#later'));await snap(p,d,'position');await getfile(p,d,p.locator('#export'),'format');if(alias==='P07')await getfile(p,d,p.locator('#srt'),'format');
 await c.setOffline(false)
})
