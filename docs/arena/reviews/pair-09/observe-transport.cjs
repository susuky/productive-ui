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
  await open();const timing=async()=>(await snap()).split('\n').filter(s=>s.includes('00:')||s.includes('Selection:')).slice(0,2);
  await click(btn(//));await p.waitForTimeout(480);log('play',await timing());await click(btn(//));await p.waitForTimeout(150);log('pause',await timing());
  await drag(1,2.5);log('range',await timing());await p.keyboard.press('Shift+x');await p.waitForTimeout(280);log('cut',await timing());await shot('cut');
  await p.keyboard.press('Shift+z');await p.waitForTimeout(330);log('undo cut',await timing());await shot('uncut');
  await click(btn(/^File$/));await click(btn(/^Export \/ Download/));await p.waitForTimeout(150);await shot('export-options');
  await click(p.getByText('wav (44100hz)',{exact:true}).last());log('format',(await snap()).split('\n').filter(u=>/wav|whole file/.test(u)));
  const [audio]=await Promise.all([p.waitForEvent('download',{timeout:12000}),click(p.getByText('Export',{exact:true}).last())]);const bytes=fs.readFileSync(await audio.path());
  log('WAV',[audio.suggestedFilename(),bytes.length,bytes.toString('ascii',0,4),bytes.toString('ascii',8,12),(bytes.length-44)/bytes.readUInt32LE(28)]);
};
check(audioTask,['desktop','short'],'observe-transport');