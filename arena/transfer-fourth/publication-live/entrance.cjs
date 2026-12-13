const {out,save,url,study,start,opts,shot,pause,snapshot}=require('./common.cjs');
(async()=>{const b=await start();try{await Promise.all([1440,390,320].map(async w=>{const p=await b.newPage(opts(w));const log=[];p.on('pageerror',e=>log.push(e.message));p.on('response',r=>{if(r.status()>=400)log.push(r.status()+' '+r.url())});p.setDefaultTimeout(15000);try{
const a=await p.goto(url);await pause(500);const first=await snapshot(p);save('visitor/return-'+w+'.json',{at:new Date(),status:a.status(),...first});await shot(p,'visitor/return-'+w);
await p.getByRole('tab',{name:'Results'}).or(p.locator('#runs-tab')).click();await pause(300);let res=await snapshot(p);save('visitor/results-'+w+'.json',res);await shot(p,'visitor/results-'+w);if(w===390)console.log(res.controls.slice(0,25));const link=p.locator('a[href*="transfer-fourth-study"]').first();
if(await link.isVisible()){await link.click();await p.waitForLoadState('domcontentloaded')}else {log.push('Arena 未顯示研究連結，直接進入研究頁');await p.goto(study)}
await pause(500);const state=await snapshot(p);save('visitor/entry-'+w+'.json',{at:new Date(),...state,log});await shot(p,'visitor/entry-'+w);console.log(w, first.content, state.content,log);if(w===390)console.log(state.text.slice(0,2550),state.controls.slice(0,18))
}finally{await p.close()}}))}finally{await b.close()}})();
