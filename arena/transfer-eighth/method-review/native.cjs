const {chromium} = require('playwright');
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const base=path.resolve(__dirname,'../inputs'), q=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../private/sql-workspaces/queries.json'),'utf8'));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.wasm':'application/wasm','.svg':'image/svg+xml','.sql':'text/plain; charset=utf-8','.ico':'image/x-icon','.png':'image/png'};
const server=http.createServer((req,res)=>{
 let url=new URL(req.url,'http://localhost').pathname;
 if(url.endsWith('/')) url+='index.html';
 const target=path.resolve(base,'.'+url);
 if(!target.startsWith(base+'/')||!fs.existsSync(target)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'});
 fs.createReadStream(target).pipe(res);
});
(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const home='http://127.0.0.1:'+server.address().port;
 const report={at:new Date().toISOString(),playwright:require('playwright/package.json').version,external:[],loans:[],sqlime:[]};
 let browser;
 try{
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
 report.chromium=browser.version();
 for(const [width,height] of [[1440,900],[390,640],[320,480]]){
  const mobile=width!==1440;
  async function fresh(){
   let c=await browser.newContext({locale:'en-US',deviceScaleFactor:1,viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
   c.setDefaultTimeout(4500);
   await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(home+'/'))return r.continue();report.external.push(u);return r.abort()});
   return c;
  }
  const click=l=>mobile?l.tap():l.click();
  const vp=p=>p.evaluate(()=>[innerWidth,innerHeight,visualViewport.scale,navigator.maxTouchPoints]);
  const shot=(p,name)=>p.screenshot({path:path.join(__dirname,name+'-'+width+'.png')});
  const loan={width,height};report.loans.push(loan);
  {
   const ctx=await fresh();let p=await ctx.newPage();
   try{
    const target=home+'/tool-loans/product/index.html';
    const hit=s=>click(p.locator(s));
    await p.goto(target);loan.actual=await vp(p);
    loan.current=await p.locator('#loans tr').count();await hit('[data-view="all"]');
    loan.all=await p.locator('#loans tr').count();
    await hit('#filesButton');const chooser=p.waitForEvent('filechooser');await hit('#importWork');
    await (await chooser).setFiles(path.join(base,'tool-loans/sample.json'));
    await p.locator('#files').waitFor({state:'hidden'});
    await hit('#newLoan');await hit('#member');
    await p.locator('#find').fill('Jamie Park');loan.names=await p.locator('#results button').allInnerTexts();
    await p.locator('#find').fill('M-003');await hit('#results button');await hit('#asset');
    await p.locator('#find').fill('Cordless drill');loan.tools=await p.locator('#results button').evaluateAll(els=>els.map(e=>[e.innerText,e.disabled]));
    await p.locator('#find').fill('T-004');await hit('#results button');
    await hit('#note');await p.keyboard.insertText('研習，借出\nÉté');await hit('#submitLoan');
    loan.issued=await p.locator('#loans tr').first().innerText();
    await p.close();p=await ctx.newPage();await p.goto(target);
    loan.reopen=await p.locator('#loans tr').first().innerText();
    await click(p.locator('button[aria-label*="T-004"]'));loan.returned=await p.locator('#message').innerText();
    await hit('#undo');loan.undo=await p.locator('#message').innerText();
    await shot(p,'loans');
    if(!mobile){
      await hit('#filesButton');
      for(const [s,filename] of [['#exportWork','native-loans.json'],['#exportRows','native-items.csv']]){
        const d=p.waitForEvent('download');await hit(s);await (await d).saveAs(path.join(__dirname,filename));
      }
      await p.goto(home+'/tool-loans/product/');await hit('[data-view="all"]');
      loan.differentPath=await p.locator('#loans tr').count();
    }
   }catch(e){loan.error=String(e)}finally{await ctx.close()}
  }
  console.log('loans',JSON.stringify(loan));
  for(const ext of ['sqlite','sql']){
   const ctx=await fresh();let p=await ctx.newPage();const part={width,height,ext};report.sqlime.push(part);
   try{
    const target=home+'/sql-workspaces/product/index.html';
    const file='workshop.'+ext;
    const hit=s=>click(p.locator(s));
    async function enter(text){await hit('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText(text);}
    async function run(text){await enter(text);await hit('#execute');return await p.locator('#result').innerText()}
    await p.goto(target+(mobile?'#../fixtures/'+file:''));
    if(!mobile){
      await p.locator('#status').getByText('demo database').waitFor();
      const chooser=p.waitForEvent('filechooser');await hit('#toolbar label');
      await (await chooser).setFiles(path.join(base,'sql-workspaces/fixtures',file));
    }
    await p.locator('#result table').waitFor();part.actual=await vp(p);part.toolbar=await p.locator('#toolbar').isVisible();
    part.loadedPath=p.url().slice(home.length);part.initial=await p.locator('#result tbody tr').count();
    part.totals=await run("SELECT (SELECT count(*) FROM people) p, (SELECT count(*) FROM workshops) w, (SELECT count(*) FROM bookings) b, count(*) r, sum(paid_twd) n, sqlite_version() sqlite FROM confirmed_roster;");
    if(ext==='sqlite'){
     part.A=await run(q.A.originalSQL);
     await p.waitForTimeout(250);await shot(p,'sqlime');
     await hit('#show-tables');part.tables=await p.locator('#result').innerText();
     await hit('button[data-arg="bookings"]');part.bookingSchema=await p.locator('#result').innerText();
     const two='SELECT COUNT(*) AS people_count FROM people;\nSELECT COUNT(*) AS workshop_count FROM workshops;';
     part.allSQL=await run(two);await p.keyboard.press('Control+End');await hit('#editor');await p.keyboard.press('Control+End');await p.keyboard.press('Shift+Home');
     part.selection=await p.evaluate(()=>getSelection().toString());
     if(part.selection!=='SELECT COUNT(*) AS workshop_count FROM workshops;'){await p.keyboard.press('Control+End');await p.keyboard.press('Control+Shift+ArrowUp');part.selection=await p.evaluate(()=>getSelection().toString());}
     await p.keyboard.press('Control+Enter');part.selectedResult=await p.locator('#result').innerText();
     part.edit=await run(q.C.currentSQL);
     part.after=await run('SELECT COUNT(*) r, SUM(paid_twd) n FROM confirmed_roster;');
     part.B=await run(q.B.currentSQL);
     await p.close();p=await ctx.newPage();await p.goto(target);
     await p.locator('#status').getByText('demo database').waitFor();
     part.afterReopen=await p.locator('#status').innerText();
     if(!mobile)await hit('#toolbar a[href="settings.html"]');else await p.goto(home+'/sql-workspaces/product/settings.html');
     part.settings=await p.locator('h1').innerText();
    }
   }catch(e){part.error=String(e);part.status=await p.locator('#status').innerText().catch(()=>null)}finally{await ctx.close()}
   console.log('sqlime',JSON.stringify(part));
  }
 }
 }finally{if(browser)await browser.close();server.close();fs.writeFileSync(path.join(__dirname,'native-evidence.json'),JSON.stringify(report,null,2)+'\n')}
})().catch(err=>{console.error(err);process.exitCode=1});

