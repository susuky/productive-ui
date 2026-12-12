const {targets,host,context,printJSON,cmp}=require('./start.cjs'),fs=require('node:fs'),path=require('node:path');
const selected=process.argv.slice(2),out=path.resolve(__dirname,process.env.OUT||'links');
async function run(browser,url,t,width,height){
 const dir=path.join(out,t.alias,String(width));fs.mkdirSync(dir,{recursive:true});
 const f=s=>path.join(dir,s),record={alias:t.alias,width,height,started:new Date().toISOString(),pages:{},downloads:[],issues:[],locations:[]};
 let c,p;const hit=el=>width<500?el.tap():el.click();
 async function reset(){
  if(c)await c.close();
  c=await context(browser,width,height);p=await c.newPage();p.setDefaultTimeout(3500);
  p.on('pageerror',e=>record.issues.push(e.message));
  p.on('dialog',async d=>{record.issues.push(['Dialog',d.message()]);await d.accept()});
  await p.goto(url,{waitUntil:'networkidle'});
 }
 async function screen(label){
  await p.waitForTimeout(150);
  const page=await p.evaluate(()=>({title:document.title,path:location.pathname,text:document.body.innerText,scrollWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,
   links:[...document.querySelectorAll('a')].filter(a=>a.getClientRects().length>0&&a.innerText.trim()).map(a=>({href:a.getAttribute('href'),download:a.getAttribute('download'),label:a.innerText})), 
   buttons:[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length>0).map(b=>b.innerText)
  }));
  page.aria=await p.locator('body').ariaSnapshot();
  record.pages[label]=page;
  if(page.scrollWidth>width+1)record.issues.push(['overflow',label,page.scrollWidth]);
  await p.screenshot({path:f(label+'.png'),fullPage:true,animations:'disabled'});
  printJSON(f('links.json'),record);return page;
 }
 async function saveLinks(page,label){
  for(const a of page.links){
   if(a.download===null)continue;
   if(!/\.(csv|json)$/i.test(a.href))continue;
   const name=path.basename(a.href);
   if(fs.existsSync(f(name)))continue;
   try{
    const pending=p.waitForEvent('download',{timeout:4500});pending.catch(()=>{});
    await hit(p.locator('a[href="'+a.href+'"]:visible').last());const d=await pending;
    await d.saveAs(f(name));record.downloads.push([label,name,d.suggestedFilename()]);
   }catch(e){record.issues.push(['link',a,e.message])}
  }
 }
 try{
  await reset();
  const landing=await screen('landing');
  await saveLinks(landing,'landing');
  if(t.alias==='P02'){
    await hit(p.getByRole('link',{name:/Check a /i}));await p.waitForLoadState('networkidle');
  }else if(t.alias!=='original')await hit(p.locator('summary:visible').first());
  if(t.alias!=='original'){
   const proof=await screen('proof');
   await saveLinks(proof,'proof');
   if(width===1440)console.log(t.alias,proof.text,proof.links,proof.buttons);
  }
  await reset();
  await hit(p.getByRole('button',{name:'Files'}));const menu=await screen('files');await saveLinks(menu,'files');
  if(width===1440)console.log(t.alias,menu.links);
  const imports=record.downloads.filter(a=>a[1].endsWith('.json')).map(a=>a[1]);
  for(const name of imports){
    await reset();
    const choose=p.waitForEvent('filechooser');choose.catch(()=>{});
    await hit(p.getByRole('button',{name:'Open JSON',exact:true}));await (await choose).setFiles(f(name));
    await screen('open-'+name);
    const pending=p.waitForEvent('download');pending.catch(()=>{});
    await hit(p.getByRole('button',{name:/^CSV/}));const d=await pending;await d.saveAs(f('export-'+name.replace(/json$/,'csv')));
    record.downloads.push(['verified '+name,'export-'+name.replace(/json$/,'csv'),d.suggestedFilename()]);
  }
  record.completed=true;
 }catch(e){record.error=e.message;try{await screen('failure')}catch{}}
 finally{
  record.ended=new Date().toISOString();printJSON(f('links.json'),record);console.log(t.alias,width,record.completed,record.downloads,record.issues,record.error);
  if(c)await c.close();
 }
}
(async()=>{
 for(const t of targets.filter(t=>selected.length===0||selected.includes(t.alias)))await host(t,async(browser,url)=>{for(const [w,h] of cmp.viewports)await run(browser,url,t,w,h)});
})();
