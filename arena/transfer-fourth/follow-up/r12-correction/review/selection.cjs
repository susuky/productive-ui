const {run,opts,snapshot,shot,save,sample,pause}=require('./common.cjs');run(async (b,url)=>{await Promise.all([1440,390,320].map(async w=>{let log=[],p=await b.newPage(opts(w));p.setDefaultTimeout(2200);p.on('pageerror',e=>log.push({error:e.message}));p.on('dialog',async d=>{log.push({dialog:d.message()});await d.accept()});
const take=async step=>{let s=await snapshot(p);save('selection/'+w+'-'+step+'.json',s);await shot(p,'selection/'+w+'-'+step);return s};
const press=async l=>w<=390?l.tap():l.click();
try{
await p.goto(url+'after/map-rounds/V23/index.html');let f=p.waitForEvent('filechooser');await press(p.locator('#import'));await (await f).setFiles(sample);await pause(600);await press(p.locator('#home'));await pause(950);await take('map');
for(let i of [1,2,3,4,5,6]){let l=p.locator('div[aria-label^="'+i+' 號"]');let box=await l.boundingBox();let x=box.x+box.width/2,y=box.y+box.height/2;log.push({ms:Date.now(),requested:i,x,y,hit:await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[aria-label]')?.getAttribute('aria-label'),[x,y])});if(w===1440)await p.mouse.click(x,y);else await p.touchscreen.tap(x,y);log.at(-1).shown=await p.locator('body').innerText();await pause(72)}
const s=await take('last');console.log('width',w,log.map(({x,y,hit})=>[x,y,hit]),s.text.slice(-440));
await press(p.getByRole('button',{name:/^編輯 6 號/}));const e=await take('edit');if(w===390)console.log(e.controls.slice(-10));
await p.locator('textarea:visible').fill('驗收 6,"巡場" 🌿\n投影已調好');await press(p.getByRole('button',{name:/儲存|保存|套用/}));await press(p.locator('#export'));const exp=await take('export');if(w===390)console.log(exp.controls.slice(-10));
}catch(e){log.push({error:e.message});console.log(w,e.message)}finally{save('selection/'+w+'-log.json',log);await p.close()}
}))});
