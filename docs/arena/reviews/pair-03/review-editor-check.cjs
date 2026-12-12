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
const loadAudio=async(file=path.resolve(side+'/sample.wav'))=>{
if(await txt('OK').isVisible())await click(txt("OK"));await wait(250);await click(btn("File"));await wait(170);const [fc]=await Promise.all([p.waitForEvent('filechooser'),click(txt("Load from Computer"))]);await fc.setFiles(file);await wait(800)};
const drag=async(f,g)=>{const x=u=>49+(width-64)*u/8,y=190;await p.mouse.move(x(f),y);await p.mouse.down();await p.mouse.move(x(g),y,{steps:20});await p.mouse.up();await wait(100)};
const regs=async()=>log((await p.locator('body').ariaSnapshot()).split('\n').filter(t=>/region|selection|Import|Export|Undo|Save|name|passage|Start|End|textbox|Cancel|Intro|Cutaway|Opening/i.test(t)).join('\n'));
await loadAudio();if(side==='A')await click(btn(/^Regions/));await wait(200);
const add=async(name)=>{if(side==='B'){await click(btn(/^Add region/));await wait(100)}await click(role('textbox'));await p.keyboard.type(name);await key('Enter');await wait(150)};
const takeover=async(l)=>{if(view==='desktop'){await l.press('Enter')}else{await click(l)}await wait(160)};
const panel=async(label)=>log(label,(await p.locator('body').ariaSnapshot()).split('\n').filter(x=>/Select|region|Intro|Opening|Undo|Start|End|rename|elete|textbox|confirm|Cancel|Save|range|Cutaway|status|alert|selection|spinbutton|duration/i.test(x)).slice(-17).join('\n'));

const controls=async()=>log('controls',await p.locator('button').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().height>1).map(e=>e.getAttribute('title')||e.getAttribute('aria-label')||e.innerText).slice(0,32)));
await controls();
if(side==='A'){await role("textbox").fill("Empty");await click(btn("Add region"));await wait(100);log("no selection",(await body()).slice(-300));await role("textbox").clear()}else{log("no selection add disabled",await btn("Add region").isDisabled())}
await drag(1,2.5);if(side==='B')await click(btn("Add region"));await click(role("textbox"));await p.keyboard.type('  ');await key('Enter');await wait(180);log('empty label',(await body()).slice(-300));if(side==='B')await key("Escape");else await role('textbox').clear();await wait(120);
await click(btn("Edit"));await wait(140);log("menu",(await body()).slice(0,270));
await key("Escape");await wait(180);await click(btn("File"));await wait(240);await click(txt("Export / Download"));await wait(200);log("export",(await body()).slice(-550));await shot("audio-export");
}
