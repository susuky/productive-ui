const fs=require('node:fs'), http=require('node:http'), path=require('node:path'),{chromium}=require('playwright');
async function run(dir,operation){
  const review=JSON.parse(fs.readFileSync(path.join(dir,"review.json"))), server=http.createServer((req,res)=>{
    const url=new URL(req.url,"http://localhost"), [,side,...tail]=url.pathname.split("/");
    if(!review.sides[side])return res.writeHead(404).end();
    const root=path.dirname(path.join(dir,review.sides[side].entry)), item=path.join(root,decodeURIComponent(tail.join("/"))||"index.html");
    if(!item.startsWith(root+"/"))return res.writeHead(404).end();
    const type={'.json':'application/json','.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
    fs.readFile(item,(err,b)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':type[path.extname(item)]||'application/octet-stream'}).end(b));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try {
    browser=await chromium.launch({executablePath:"/usr/bin/google-chrome",headless:true,args:['--disable-dev-shm-usage']});
    for(const side of ['A','B']){
      const entry='http://127.0.0.1:'+server.address().port+'/'+side+'/index.html';
      const fresh=async (view='desktop',opts={})=>{
        const [width,height]=review.viewports[view], c=await browser.newContext({viewport:{width,height},isMobile:view!=='desktop',hasTouch:view!=='desktop',acceptDownloads:true,...opts});
        await c.route('**/*',r=>/^(?:file:|data:|blob:|http:\/\/127\.0\.0\.1:)/.test(r.request().url())?r.continue():r.abort());
        const p=await c.newPage();p.setDefaultTimeout(3000);return p
      };
      try{await operation({review,side,entry,fresh,dir,browser})}catch(e){console.error(review.id,side,e.message);process.exitCode=1}
    }
  } finally {await browser?.close();server.closeAllConnections();server.close()}
}

const obs={}, read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const noteFile=path.join(__dirname,'observations.json');
const compact=s=>s.replace(/\s+/g,' ').trim();
async function evaluateSide({fresh,side,entry,review,browser,dir}){
  const observations=obs[side]={browser:browser.version()};
  for(const view of ['desktop','short','mobile']){
    let p=await fresh(view), log=observations[view]=[], touch=view!=='desktop';
    const b=name=>p.getByRole('button',{name}), t=name=>p.getByRole('textbox',{name});
    const act=async el=>touch?el.tap():el.press('Enter');
    const mark=async (label,extra={})=>{
      const geo=await p.evaluate(()=>({width:document.documentElement.scrollWidth,y:scrollY}));
      log.push({label,...geo,...extra})
    };
    const tab=async count=>{const chain=[];for(let i=0;i<count;i++){
      await p.keyboard.press('Tab');chain.push(await p.evaluate(()=>{const a=document.activeElement;
        return [a.getAttribute('aria-label')||a.innerText||a.tagName,a.matches(':focus-visible')]}))
    }return chain};
    const getFile=async (control,name)=>{
      const [dl]=await Promise.all([p.waitForEvent('download'),act(control)]);
      const file=path.join(dir,side+'-'+name);
      await dl.saveAs(file);await mark('Download',{name:path.basename(file),suggested:dl.suggestedFilename()});return file
    };
    const loadFile=async file=>{
      const [picker]=await Promise.all([p.waitForEvent('filechooser'),act(b(/^Open/))]);
      await picker.setFiles(file);await p.waitForTimeout(300);
      const q=p.getByRole('dialog');if(await q.isVisible()){
        await mark('Confirmation',{prompt:await q.innerText()});await act(q.getByRole('button').last());await p.waitForTimeout(180)
      }
    };
    const visit=async()=>{await p.goto(entry);await p.waitForTimeout(230)};
    const reset=async (next=view)=>{await p.context().close();p=await fresh(next);touch=next!=='desktop';await visit()};
    try{
      await visit();
      await mark('Initial',{focusTabStops:touch?undefined:await tab(3)});

      const search=p=>p.getByRole('searchbox');
      const snapshot=async label=>{await p.waitForTimeout(120);await mark(label,{text:compact(await p.locator('body').innerText())})};
      const filter=async name=>{const select=p.getByRole('combobox');if(await select.isVisible())await select.selectOption({label:name});else await act(b(new RegExp('^'+name+'$')))};
      const choose=async()=>{if(side==='A'&&await b(/Alex Chen CR-103/).isVisible())await act(b(/Alex Chen CR-103/))};
      const pickup=async num=>{
        const pick=b(/Pick up Cardamom bun.*CR-103/);
        if(side==='B'){
          await act(pick);if(num===2&&touch)await act(b(/Increase quantity/));else await t(/Pick up now/).fill(String(num));await act(b(/Record pickup/))
        }else{
          await t(/Quantity to pick up now.*Cardamom.*103/).fill(String(num));await act(pick)
        }
        await snapshot('Pick up '+num+' buns');
        if(await b(/^Cancel/).isVisible())await act(b(/^Cancel/))
      };
      const edit=async num=>{
        await act(b(/Edit ordered.*Cardamom.*103/));await t(/Quantity ordered/).fill(String(num));await act(b(/Save quantity/));
        await snapshot('Change ordered to '+num);
        if(await b(/^Cancel/).isVisible())await act(b(/^Cancel/))
      };
      const whole=async()=>{await act(b(/Collect all remaining.*CR-103/));
        if(await p.getByRole('dialog').isVisible()){await snapshot('Whole order prompt');await act(p.getByRole('dialog').getByRole('button').last())}
        await snapshot('Collect rest')
      };
      await search(p).fill('Alex');await filter('Outstanding');await snapshot('Two customers with same name');
      await choose();await pickup(2);
      if(view==='mobile'){await act(b(/Undo/));await snapshot('Mobile undo');continue}
      await pickup(3);await pickup(1.5);await edit(1);await edit(2.5);await edit(5);await pickup(1);
      await p.reload();await p.waitForTimeout(210);await act(b(/Undo/));await snapshot('Undo second pickup after reload');
      if(side==='A'&&await b(/^Orders$/).isVisible())await act(b(/^Orders$/));
      await search(p).fill('CR-103');await filter('Outstanding');await snapshot('Order number and outstanding');
      let file;if(view==='desktop')file=await getFile(b(/^Download/),'orders.json');
      await choose();await whole();if(side==='A'&&await b(/^Orders$/).isVisible())await act(b(/^Orders$/));
      await filter('Collected');await snapshot('Collected only');
      await p.reload();await p.waitForTimeout(210);await act(b(/Undo/));await snapshot('Undo whole order after reload');
      if(view==='short')continue;
      await reset('short');await loadFile(file);await search(p).fill('103');await choose();await snapshot('Fresh phone import');await pickup(1);
      const batch=read(path.join(dir,side,'orders.json'));batch.orders[1].lines[1].collected=3;
      await p.context().close();
      p=await fresh('desktop',{storageState:{cookies:[],origins:[{origin:new URL(entry).origin,localStorage:[{name:'crumb_pickup_v1',value:JSON.stringify(batch)}]}]}});
      await visit();await search(p).fill('102');await snapshot('Existing saved order 102 with 3 tarts collected');

    }catch(e){console.error(side,view,e.message);log.push({error:e.message,ui:(await p.locator('body').ariaSnapshot()).slice(-1100)});process.exitCode=1}
    finally{await p.context().close();fs.writeFileSync(noteFile,JSON.stringify(obs,null,2)+'\n');console.log(side,view,log.length,log.at(-1).label)}
  }
}
run(__dirname,evaluateSide);
