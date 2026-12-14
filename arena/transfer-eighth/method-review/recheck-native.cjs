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
 const report={at:new Date().toISOString(),playwright:require('playwright/package.json').version,external:[],sqlime:[]};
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
  for(const ext of ['sqlite','sql']){
    const ctx=await fresh(),p=await ctx.newPage();const part={width,height,ext};report.sqlime.push(part);
    try {
      const target=home+'/sql-workspaces/product/#fixtures/workshop.'+ext;
      const hit=s=>click(p.locator(s));
      async function enter(text){await hit('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText(text);}
      async function run(text){await enter(text);await hit('#execute');return await p.locator('#result').innerText()}
      await p.goto(target);
      await p.locator('#result table').waitFor();part.actual=await vp(p);part.toolbar=await p.locator('#toolbar').isVisible();
      part.loadedPath=p.url().slice(home.length);
      part.totals=await run("SELECT (SELECT count(*) FROM people) p, (SELECT count(*) FROM workshops) w, (SELECT count(*) FROM bookings) b, count(*) r, sum(paid_twd) n, sqlite_version() sqlite FROM confirmed_roster;");
      if(ext==='sqlite'){
       const only='SELECT COUNT(*) AS workshop_count FROM workshops;';
       const full='SELECT * FROM absent_review_probe;\n'+only;
       await enter(full);
       await p.keyboard.press('Control+End');
       for(const letter of only)await p.keyboard.press('Shift+ArrowLeft');
       part.selection=await p.evaluate(()=>getSelection().toString());
       if(part.selection!==only)throw Error('Incorrect user selection');
       await p.keyboard.press('Control+Enter');
       part.selectedResult=await p.locator('#result').innerText();
       await run(full);
       part.wholeStatement=await p.locator('#status').innerText();
       part.before105=await run('SELECT booking_id,status,paid_twd,note FROM bookings WHERE booking_id=105;');
       part.after105=await run(q.C.currentSQL);
       part.A2=await run(q.A.currentSQL);
      }
    }catch(e){part.error=String(e)}
    finally{await ctx.close()}
    console.log(JSON.stringify(part));
  }
 }
 }finally{if(browser)await browser.close();server.close();fs.writeFileSync(path.join(__dirname,'recheck-native.json'),JSON.stringify(report,null,2)+'\n')}
})().catch(err=>{console.error(err);process.exitCode=1});

