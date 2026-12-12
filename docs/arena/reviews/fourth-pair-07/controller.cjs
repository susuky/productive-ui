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

      const state=async label=>{await p.waitForTimeout(110);
        await mark(label,{history:await p.getByRole('listitem').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return [e.innerText,Math.round(r.y),Math.round(r.bottom)]})),text:compact(await p.locator('main').innerText()),
          status:await p.getByRole('status').allTextContents(),points:await b(/^(?:Add|\+1) point for/).evaluateAll(els=>els.map(e=>{const {x,y,width,height}=e.getBoundingClientRect();return [e.disabled,Math.round(x),Math.round(y),Math.round(width),Math.round(height)]}))})
      };
      const point=async sequence=>{for(const who of sequence)await act(b(who==='A'?/^(?:Add|\+1) point for Maya/:/^(?:Add|\+1) point for Léo/))};
      const undo=async()=>act(b(/Undo/));
      await state('Ready');
      await point('AB');await state('After two points');
      if(view==='mobile'){await undo();await state('Undo');continue}
      await point('AB'.repeat(9));await state('10–10');
      await point('A');await state('11–10');
      await point('B');await state('11–11');
      await point('AA');await state('Game 2 opens');
      for(const [name,edit] of [[/Edit name for Maya/,'Maya Lin'],[/Edit name for Léo/,'Léo Martín']]){
        await act(b(name));await t(/name/).fill(edit);await act(b(/Save name/))
      }
      await p.reload();await p.waitForTimeout(200);await undo();await state('Reload and undo game point after both name changes');
      await point('A'+'B'.repeat(11));await state('Decider opens');
      const targets=await b(/^(?:Add|\+1) point for/).evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
      await point('A'.repeat(11));await state('Match point won');
      for(const target of targets){if(touch)await p.touchscreen.tap(...target);else await p.mouse.click(...target)}
      await state('Tried both point targets after win');
      await p.reload();await p.waitForTimeout(200);await undo();await state('Undo match point after reload');
      if(view==='short'){await point('B');await state('Rally after undo');continue}
      const file=await getFile(b(/Download/),'match.json');
      await reset('short');await loadFile(file);await state('Fresh phone from downloaded match');
      await undo();await state('Undo in new browser');
      await point('AA');await state('Win from imported history');

    }catch(e){console.error(side,view,e.message);log.push({error:e.message,ui:(await p.locator('body').ariaSnapshot()).slice(-1100)});process.exitCode=1}
    finally{await p.context().close();fs.writeFileSync(noteFile,JSON.stringify(obs,null,2)+'\n');console.log(side,view,log.length,log.at(-1).label)}
  }
}
run(__dirname,evaluateSide);
