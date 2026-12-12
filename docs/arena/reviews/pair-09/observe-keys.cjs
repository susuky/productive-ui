const {chromium}=require('playwright'), fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const order=JSON.parse(fs.readFileSync('review.json','utf8'));
const types={'.html':'text/html; charset=utf-8','.wav':'audio/wav','.mp3':'audio/mpeg','.ico':'image/x-icon','.mjs':'text/javascript','.wasm':'application/wasm','.ttf':'font/ttf','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
  const name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname.slice(1));
  if(!/^[AB]\//.test(name)||name.includes('..')){res.writeHead(404).end();return}
  fs.readFile(name,(err,file)=>{if(err){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream'}).end(file);});
});
const check=async (act,views,reportName)=>{
  let browser;const records=[];
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    browser=await chromium.launch({headless:true});
    for(const v of views) for(const side of ['A','B']){
      const [width,height]=order.viewports[v], mobile=v!=='desktop';
      const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
      await ctx.route('**/*',route=>{const u=new URL(route.request().url());return u.protocol==='http:'&&u.hostname!=='127.0.0.1'||u.protocol==='https:'?route.abort():route.continue()});const p=await ctx.newPage(),steps=[];
      const log=(label,value)=>steps.push({label,value});
      p.setDefaultTimeout(3500);
      p.on('pageerror',e=>log('browser error',e.message));
      const shot=async name=>p.screenshot({path:'observe-'+side+'-'+v+'-'+name+'.png',animations:'disabled'});
      const snap=()=>p.locator('body').ariaSnapshot();
      const words=async()=> (await p.locator('body').innerText()).replace(/[\t\n]+/g,' | ');
      const focus=()=>p.evaluate(()=>{const el=document.activeElement,r=el.getBoundingClientRect();return [el.tagName,el.getAttribute('aria-label')||el.innerText.slice(0,55)||el.placeholder,Math.round(r.y),Math.round(r.height)]});
      const csv=async button=>{const [d]=await Promise.all([p.waitForEvent('download'),button.press('Enter')]);const data=fs.readFileSync(await d.path(),'utf8');log('CSV '+d.suggestedFilename(),data);return data};
      const key=async k=>{await p.keyboard.press(k);log(k,await focus())};
      const click=async loc=>mobile?loc.tap():loc.click();
      const btn=name=>p.getByRole('button',{name}).first();
      try{
        await p.goto('http://127.0.0.1:'+server.address().port+'/'+order.sides[side].entry);
        await p.evaluate(()=>document.fonts.ready);
        log('width',await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]));
        await act({p,v,side,log,shot,snap,words,key,csv,click,btn,focus,mobile});
      }catch(e){log('probe failed',e.message.slice(0,500));log('snapshot',await snap())}
      finally{await ctx.close()}
      records.push({v,side,steps});
      console.log(v,side,steps.map(x=>x.label+'='+JSON.stringify(x.value)).join('\n'));
    }
  } finally {
    try{await browser?.close()}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
    fs.writeFileSync(reportName+'.json',JSON.stringify(records,null,2));
  }
};
const audioTask=async({p,v,side,log,shot,snap,words,key,click,btn,focus,mobile})=>{
  const file=path.resolve('../../../arena/tasks/audio-regions/sample.wav');
  let firstOpen=true;const open=async (name='sample.wav')=>{
    const ok=p.getByText('OK',{exact:true}).last();if(firstOpen)await ok.waitFor();else await p.waitForTimeout(400);firstOpen=false;if(await ok.isVisible()){await click(ok);await p.waitForTimeout(180)}
    await click(btn(/^File$/));const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click(btn(/Load from Computer/i))]);
    await chooser.setFiles(name==='sample.wav'?file:{name,mimeType:'audio/wav',buffer:fs.readFileSync(file)});
    await btn(/Add region/i).waitFor();await p.waitForTimeout(250);
  };
  const excerpt=async()=>{const s=await snap();return s.slice(s.lastIndexOf('- region ')).trim().slice(-950)};
  const width=order.viewports[v][0],X=t=>Math.round(49+(width-64)*t/8),y=mobile?170:293;
  const drag=async(a,b,kind=mobile?'touch':'mouse')=>{
    const start=X(a),end=X(b);
    if(kind==='mouse'){await p.mouse.move(start,y);await p.mouse.down();await p.mouse.move(end,y,{steps:18});await p.mouse.up()}
    else{
      const c=await p.context().newCDPSession(p);const ev=(type,x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
      try{await ev('touchStart',start);await p.waitForTimeout(220);
      for(let i=1;i<=12;i++)await ev('touchMove',Math.round(start+(end-start)*i/12));await ev('touchEnd')}
      finally{await c.detach()}
    }
    await p.waitForTimeout(130);
  };
  const named=p.getByRole('textbox').first(),add=btn(/Add region/i),del=btn(/delete/i),rename=btn(/rename/i);
  await open();await drag(1,2.5);
  const aim=async (loc,max=24)=>{
    for(let i=0;i<max;i++){
      if((await loc.count()) && await loc.evaluate(el=>document.activeElement===el)){log('focused',[i,await focus()]);return true}
      await p.keyboard.press('Tab')
    }
    log('unreached',[await focus(),await excerpt()]);return false
  };
  await btn(/^Regions \d/).focus();
  if(!await aim(side==='A'?named:add))return;
  if(side==='B')await key('Enter');await p.keyboard.type('First passage');await key('Enter');
  await p.waitForTimeout(140);await shot('first-keys');
  if(!await aim(rename,44))return;
  await key('Enter');log('rename focus',await focus());await p.keyboard.press('Control+a');await p.keyboard.type('Temporary');await key('Escape');await p.waitForTimeout(120);log('cancelled',await excerpt());
  if(await btn(/^Cancel$/).isVisible())await click(btn(/^Cancel$/));
  if(!await aim(btn(/^Delete /),44))return;await key('Enter');await p.waitForTimeout(450);await shot('before-undo');
  if(!await aim(btn(/^Undo delete/),44))return;await key('Enter');await p.waitForTimeout(250);log('after undo',await excerpt());await shot('after-undo');
};
check(audioTask,['short','desktop'],'observe-keys');