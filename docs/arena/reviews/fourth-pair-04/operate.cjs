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

    const point=i=>btn(/^Add.*point/).nth(i), undo=()=>go(btn(/^Undo/));
    const score=async sequence=>{for(const id of sequence)await go(point(id==='A'?0:1));note('point winners',sequence)};
    const board=async label=>{await state(label);note('announced',await p.getByRole('status').innerText())};
    const box=await point(0).boundingBox(),undoBox=await btn(/^Undo/).boundingBox();
    const x=box.x+box.width/2,y=height===480?(side==='A'?221:252):(height===640?(side==='A'?268:305):(side==='A'?399:452));
    if(phone)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
    await pause();note('hit on numeral only',{point:box,undo:undoBox,x,y,result:await p.getByRole('status').innerText()});
    await fresh();await board('start');
    if(view==='mobile'){
      await score('BA');await go(btn(/^Edit.*Maya/));await p.getByRole('textbox').first().fill('Maya Xu');await go(btn(/^Save/));
      await undo();await p.reload();await pause();await board('390 tap BA, rename, undo and reload');
      await score('A'.repeat(11)+'B'.repeat(11));await board('third game first serve');return
    }
    if(!phone){
      const tabs=[];
      for(let i=0;i<8;i++){await key('Tab');tabs.push(await focus());if(await point(0).evaluate(e=>e===document.activeElement))break}
      note('keyboard path to point',tabs);await key('Enter');await key('Space');note('point winners by Enter and Space','AA');
    }else await score('AA');
    await board('first change of service');
    await score('BB'+'AB'.repeat(8));await board('10-10');await score('A');await board('11-10');await score('B');await board('11-11');
    await score('BB');await board('next game');await undo();await board('undo game point');await score('B'+'B'.repeat(10));await board('match point');
    const fields=p.getByRole('textbox');
    await go(btn(/^Edit.*Maya/));note('edit dialog',await p.getByRole('dialog').ariaSnapshot());
    await fields.first().fill('Maya Xu');
    if(await fields.count()===1){await go(btn(/^Save/));await go(btn(/^Edit.*Léo/))}
    await fields.last().fill('Léo Cruz');await go(btn(/^Save/));await score('B');await board('match finished');
    note('scoring actions after victory', (await snap()).split('\n').filter(t=>/button.*[Pp]oint/.test(t)));
    if(await point(0).isVisible()&&await point(0).isEnabled()){await go(point(0));await board('tried extra point')}
    await p.reload(); await pause();await board('reload completed match');await undo();await board('undo winner, names intact');await score('B');
    const file=await getFile(btn(/^Download/),'match.json');
    await fresh();await openFile(btn(/^Open/),file);await board('fresh browser opens match');
    await undo();await board('imported winner undone');await score('A');await board('keep scoring');
    await getFile(btn(/^Download/),'continued.json');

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
