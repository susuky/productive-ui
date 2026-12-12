const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'), http=require('node:http'), {execFileSync}=require('node:child_process');
const dir=__dirname, packet=JSON.parse(fs.readFileSync(path.join(dir,'review.json'))), out=file=>path.join(dir,file);
const n=+packet.id.slice(-2), observations={id:packet.id,browser:'',runs:[]};
async function review(browser,side,view){
  const root=path.dirname(out(packet.sides[side].entry)),[width,height]=packet.viewports[view],phone=view!=='desktop';
  const server=http.createServer((req,res)=>{
    const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png'})[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port, entry=origin+'/'+path.basename(packet.sides[side].entry);
  const run={side,view,events:[]},note=(event,data)=>run.events.push([event,data]),prefix=side+'-'+view+'-';
  observations.runs.push(run);
  let ctx,p;
  const fresh=async(options={},uri=entry)=>{
    if(ctx)await ctx.close();
    ctx=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,...options});
    await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')||r.request().url().startsWith('file:')?r.continue():r.abort());
    p=await ctx.newPage(); p.setDefaultTimeout(2600);
    p.on('dialog',async d=>{note('dialog',d.message());await d.accept()});
    await p.goto(uri); await pause();
  };
  const pause=async(ms=160)=>p.waitForTimeout(ms), body=async()=>p.locator('body').innerText(), snap=async()=>p.locator('body').ariaSnapshot();
  const btn=name=>p.getByRole('button',{name}), go=loc=>phone?loc.tap():loc.click(), key=k=>p.keyboard.press(k);
  const focus=()=>p.evaluate(()=>{const el=document.activeElement,s=getComputedStyle(el);return [el.getAttribute('aria-label')||el.innerText?.slice(0,42)||el.type,s.outline,s.boxShadow,el.matches(':focus-visible')]});
  const state=async label=>{await pause(90);note(label,{text:(await body()).replace(/\s+/g,' ').trim(),width:await p.evaluate(()=>document.documentElement.scrollWidth),scroll:await p.evaluate(()=>scrollY)})};
  const getFile=async(loc,file)=>{const [dl]=await Promise.all([p.waitForEvent('download'),go(loc)]);const target=out(prefix+file);await dl.saveAs(target);note('download',[dl.suggestedFilename(),prefix+file]);return target};
  const openFile=async (loc,file)=>{const [u]=await Promise.all([p.waitForEvent('filechooser'),go(loc)]);await u.setFiles(file);await pause(180)};
  try{
    await fresh();

    const all=()=>btn(/^Collect all.*CR-103/), take=()=>btn(/^Pick up Cardamom.*CR-103/), change=()=>btn(/^Edit .*Cardamom.*CR-103/);
    const query=()=>p.getByRole('searchbox'), dialog=()=>p.getByRole('dialog'),amount=()=>dialog().getByRole(side==='A'?'spinbutton':'textbox');
    const save=()=>dialog().getByRole('button',{name:/^(?:Pick up$|Record pickup|Save)/});
    const list=async()=>{if(await btn(/Back to order/).isVisible())await go(btn(/Back to order/))};
    const select=async()=>{if(side==='B'&&await btn(/^08:15 Alex/).isVisible())await go(btn(/^08:15 Alex/))};
    const search=async s=>{await list();await query().fill(s);await pause(100)};
    const filter=async label=>{if(side==='A'){const tab=p.getByRole('radio',{name:new RegExp(label)});await tab.scrollIntoViewIfNeeded();const r=await tab.boundingBox();await (phone?p.touchscreen:p.mouse)[phone?'tap':'click'](r.x+r.width/2,r.y+r.height/2)}else await p.getByRole('combobox').selectOption({label})};
    const record=async label=>{await pause(130);note(label,{width:await p.evaluate(()=>document.documentElement.scrollWidth),scroll:await p.evaluate(()=>scrollY),lines:(await body()).replace(/\s+/g,' ').trim(),details:(await snap()).split('\n').filter(x=>/Undo|alert:|status:|picked up|collected .*left|ordered.*CR-103/.test(x)).slice(0,10)})};
    const reject=async value=>{await amount().fill(value);if(await save().isEnabled())await go(save());await pause();note('attempt '+value,await dialog().isVisible()?await dialog().ariaSnapshot():await body())};
    if(view==='mobile'){
      const legacy=JSON.parse(fs.readFileSync(path.join(root,'orders.json')));legacy.orders[2].lines[0].collected=1;
      await fresh({storageState:{cookies:[],origins:[{origin,localStorage:[{name:'crumb_pickup_v1',value:JSON.stringify(legacy)}]}]}});
      await search('CR-103');await select();await record('existing crumb_pickup_v1 with one bun taken');
      await go(take());await go(save());await go(change());await amount().fill('5');await go(save());
      await record('mobile pickup followed by order correction to 5');await p.reload();await pause();await go(btn(/^Undo/));await search('CR-103');await select();await record('mobile picked one, reloaded and undid');return
    }
    await state('initial');if(!phone){
      const tabs=[];for(let i=0;i<7;i++){await key('Tab');tabs.push(await focus());if(await query().evaluate(el=>document.activeElement===el))break}
      note('tab to search',tabs);await p.keyboard.type('Alex');
    }else await search('Alex');
    await filter('Collected');await state('Alex + collected');
    await filter('Outstanding');await state('Alex + outstanding');await select();
    if(!phone){await take().press('Enter')}else await go(take());
    note('pickup dialog',await dialog().ariaSnapshot());await go(btn(/Increase quantity/));if(!phone)await amount().press('Enter');else await go(save());
    await record('picked up two buns on CR-103');
    await go(take());await reject('3');await reject('1.5');await go(btn(/^Cancel/));
    await go(change());await reject('1');await reject('3.5');await amount().fill('5');await go(save());await record('correct ordered to 5');
    await go(take());await go(save());await record('return for one more bun');
    await go(all());await record('collect all remaining');
    if(await dialog().isVisible()){note('finish prompt',await dialog().ariaSnapshot());await go(dialog().getByRole('button',{name:/Collect|Confirm/}))}
    await search('CR-103');await filter('Collected');await record('CR-103 + collected');
    await p.reload();await pause();await record('reopened after collect all');await go(btn(/^Undo/));await record('undo all after reload');
    await search('CR-103');await filter('Outstanding');await select();await record('verify quantities after undo');
    const file=await getFile(btn(/^Download/),'orders.json');
    await fresh();await openFile(btn(/^Open/),file);if(await dialog().isVisible()){note('open prompt',await dialog().ariaSnapshot());await go(dialog().getByRole('button',{name:/Open|Replace|Import|Load/}))}await record('fresh client receives all orders');
    await search('CR-103');await select();await record('imported CR-103');
    await go(take());await go(save());await record('next shift records one bun');await getFile(btn(/^Download/),'continued.json');

  }catch(err){note('controller error',err.message.split('\n').slice(0,7)); console.log(prefix,err.message.split('\n').slice(0,4), (await snap().catch(()=>'' )).slice(-1800))}
  finally{if(ctx)await ctx.close();server.close();server.closeAllConnections()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  observations.browser=browser.version();
  try{
    for(const side of ['A','B'])for(const view of ["desktop","short","mobile"])await review(browser,side,view)
  }finally{await browser.close()}
  fs.writeFileSync(out('observations.json'),JSON.stringify(observations,null,2)+'\n');for(const r of observations.runs)console.log(r.side,r.view,r.events.length,r.events.filter(e=>e[0]==='controller error'))
})().catch(e=>{console.error(e);process.exitCode=1});
