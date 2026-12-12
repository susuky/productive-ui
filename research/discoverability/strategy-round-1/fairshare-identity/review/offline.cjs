const {targets,host,context,printJSON,cmp}=require('./start.cjs'),fs=require('node:fs'),path=require('node:path');
async function run(browser,url,t,width,height){
 const dir=path.join(__dirname,process.env.OUT||'access',t.alias,String(width));fs.mkdirSync(dir,{recursive:true});
 const f=s=>path.join(dir,s),record={alias:t.alias,width,height,started:new Date().toISOString(),pages:{},downloads:[],offline:{},docs:[]};
 let c,p;const hit=el=>width<500?el.tap():el.click(), button=name=>p.getByRole('button',{name}).first(), click=name=>hit(button(name));
 async function shot(label){
  await p.waitForTimeout(180);
  const snap=await p.locator('body').ariaSnapshot();
  record.pages[label]={aria:snap,url:p.url().replace(new URL(url).origin,''),text:await p.locator('body').innerText(),overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),links:await p.getByRole('link').evaluateAll(els=>els.map(x=>[x.innerText,x.getAttribute('href'),x.hasAttribute('download')]))};
  await p.screenshot({path:f(label+'.png'),fullPage:true,animations:'disabled'});printJSON(f('access.json'),record);
 }
 async function offline(label,fn){
  try{const r=await fn(); record.offline[label]={status:r?.status(),fromWorker:r?.fromServiceWorker()};await shot(label);record.offline[label].sampleVisible=record.pages[label].text.includes('Sunday noodles')&&record.pages[label].text.includes('Who owes what');}
  catch(e){record.offline[label]={error:e.message};try{await shot(label+'-error')}catch(x){record.offline[label].captureError=x.message}}
 }
 try{
  c=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,javaScriptEnabled:false,acceptDownloads:true});
  p=await c.newPage();p.setDefaultTimeout(4000);await p.goto(url,{waitUntil:'networkidle'});await shot('static');
  const a=record.pages.static.links;
  if(t.alias==='P02'){await hit(p.getByRole('link',{name:/Check a /}));await p.waitForLoadState('networkidle');}
  else if(t.alias!=='original')await hit(p.locator('summary:visible').first());
  await shot('static-open');
  for(const [label,href,download] of record.pages['static-open'].links){
   if(!download||!/\.(csv|json)$/.test(href))continue;
   const pending=p.waitForEvent('download');pending.catch(()=>{});
   await hit(p.locator('a[href="'+href+'"]:visible').first());const d=await pending;await d.saveAs(f('static-'+path.basename(href)));record.downloads.push(href);
  }
  await c.close();c=await context(browser,width,height);p=await c.newPage();p.setDefaultTimeout(4500);await p.goto(url,{waitUntil:'networkidle'});
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  record.tryBottom=await button(/Try Sunday noodles/i).evaluate(el=>el.getBoundingClientRect().bottom);
  await click(/Try Sunday noodles/i);await shot('sample');
  record.visibleDishes=await p.locator('article').evaluateAll(els=>els.filter(e=>e.querySelector('[role="group"]')&&e.getBoundingClientRect().bottom<=innerHeight&&e.getBoundingClientRect().top>=0).length);
  if(width<500){await hit(p.getByRole('link',{name:/Totals/}));await p.waitForTimeout(250);await shot('totals');}
  record.locationBefore=p.url().replace(new URL(url).origin,'');
  await c.setOffline(true);await offline('reload',()=>p.reload({waitUntil:'load',timeout:4500}));
  await offline('root',()=>p.goto(url,{waitUntil:'load',timeout:4500}));await c.setOffline(false);
  if(width===1440){
    for(const file of ['README.md','evidence.md','model.js','../../../LICENSE','sample.json','split.csv','../../assets/fonts/Manrope-OFL.txt']){
      const r=await c.request.get(new URL(file,url).href); record.docs.push([file,r.status(),(await r.body()).length]);
    }
  }
  record.completed=true;
 }catch(e){record.error=e.message;try{await shot('failure')}catch{}}
 finally{record.ended=new Date().toISOString();printJSON(f('access.json'),record);console.log(t.alias,width,record.completed,record.downloads,record.tryBottom,record.visibleDishes,record.locationBefore,record.offline,record.error);if(c)await c.close()}
}
(async()=>{for(const t of targets)await host(t,async(browser,url)=>{for(const [w,h] of cmp.viewports)await run(browser,url,t,w,h)})})();
