const { chromium }=require("playwright"), fs=require('fs'), path=require('path'), http=require('http');
const config=JSON.parse(fs.readFileSync('review.json','utf8'));
const server=http.createServer((req,res)=>{
 const filename=path.resolve('.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
 if(!['A','B'].some(side=>filename.startsWith(path.resolve(side)+'/'))||!fs.existsSync(filename)||!fs.statSync(filename).isFile()){res.writeHead(404);return res.end();}
 res.setHeader("Content-Type",({'.js':'text/javascript','.html':'text/html; charset=UTF-8','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.wav':'audio/wav','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff','.webp':'image/webp'})[path.extname(filename)]||'application/octet-stream');
 fs.createReadStream(filename).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true});
 try {
 for(const side of (process.env.SIDES||'AB')) for(const view of (process.env.VIEWS||'desktop short').split(' ')) {
 const [width,height]=config.viewports[view];
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:view!='desktop',isMobile:view!='desktop',acceptDownloads:true,serviceWorkers:'block'});
 await ctx.route('**/*',r=>{let u=r.request().url();return u.startsWith(origin+'/')||u.startsWith("blob:")||u.startsWith("data:")?r.continue():r.abort()});
 const p=await ctx.newPage();p.setDefaultTimeout(2200);
 const id=side+'-'+view,log=(...s)=>console.log(id,...s),key=k=>p.keyboard.press(k), wait=t=>p.waitForTimeout(t),body=()=>p.locator('body').innerText(), txt=t=>p.getByText(t,{exact:typeof t==='string'}).first(), role=(r,n)=>p.getByRole(r,{name:n,exact:typeof n==='string'}).first(),btn=n=>role('button',n), click=l=>view==='desktop'?l.click():l.tap(), shot=name=>p.screenshot({path:'review-'+id+'-'+name+'.png'}), visible=async()=>log((await p.locator('body').ariaSnapshot()).slice(0,4800));
 const focus=()=>p.evaluate(()=>{const e=document.activeElement;return [e.tagName,e.getAttribute('aria-label')||e.innerText?.slice(0,35)||e.placeholder||e.type,Math.round(e.getBoundingClientRect().y)]});
 const tab=async(n=1)=>{for(let i=0;i<n;i++){await key("Tab");log('Tab',await focus())}};
 const csv=async l=>{const [dl]=await Promise.all([p.waitForEvent('download'),click(l)]);return fs.readFileSync(await dl.path(),'utf8')};
 try {log('start');await p.goto(origin+'/'+config.sides[side].entry);await wait(250);
 await journey({p,ctx,view,side,width,height,log,key,wait,body,txt,role,btn,click,shot,visible,focus,tab,csv});
 }catch(e){log('ERROR',e.message.slice(0,700));await shot("error")}
 finally{await ctx.close()}
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1})
async function journey({p,ctx,view,side,width,height,log,key,wait,body,txt,role,btn,click,shot,visible,focus,tab,csv}){
const search=role("searchbox"),filter=role("combobox"),pay=btn(/Record payment INV-106/),edit=btn(/Edit client INV-106/),download=btn(/CSV/),undo=btn(/^Undo/);
const state=async(label)=>{await wait(140);log(label,await search.inputValue(),await filter.inputValue(),(await body()).replace(/\n/g,' ').slice(0,230),(await role('row',/INV-106/).count()?await role('row',/INV-106/).innerText():'filtered').replace(/\n/g,' '))};
if(view==='desktop'){await tab(3);await p.keyboard.type('106');await tab(side==='A'?4:3);await key('Enter')}
else{await click(search);await p.keyboard.type('106');await click(pay)}
await wait(170);log('dialog',await focus(),(await body()).slice(-200));await shot("payment");
for(const val of ['0','950.01','125.25']){await key('Control+a');await p.keyboard.type(val);await key('Enter');await wait(150);log('attempt',val,await focus(),(await body()).slice(-155));}
await state('paid');await shot('paid');
await filter.selectOption({label:'Partial'});log('csv',await csv(download));
await click(edit);await wait(160);await key("Control+a");await p.keyboard.type("Cancelled client");await click(btn("Cancel"));await state('cancelled');
await click(edit);await wait(160);await key("Control+a");await p.keyboard.type("Updated, studio");await key('Enter');await wait(230);await state('renamed');
await p.reload();await wait(160);await state("reloaded");await click(undo);await state('undo rename');await click(undo);await state('undo pay');
await search.clear();if(await btn(/4 overdue/).isVisible())await click(btn(/4 overdue/));else await filter.selectOption({label:"Overdue"});await state("overdue");await shot("overdue");log('after undo',await csv(download))
}
