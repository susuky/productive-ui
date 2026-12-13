const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const {execFileSync}=require('node:child_process');
const dir=path.resolve('output',process.argv[2]||'run1');
fs.mkdirSync(dir,{recursive:true});
const write=(f,data)=>fs.writeFileSync(path.join(dir,f),JSON.stringify(data,null,2));
const report=[];
const server=http.createServer((req,res)=>{
  const name=req.url.split('/').pop()||'index.html';
  if (!/^[\w.-]+$/.test(name)||!fs.existsSync('site/'+name)) {res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.svg':'image/svg+xml','.css':'text/css','.csv':'text/csv'})[path.extname(name)]||'application/octet-stream');
  res.end(fs.readFileSync('site/'+name));
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const url=origin+'/meet/day/';
  let browser;
  try{
    browser=await chromium.launch({
      headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
      args:['--disable-gpu','--no-sandbox','--use-mock-keychain','--password-store=basic']
    });
    for(const [width,height] of [[1440,900],[390,640],[320,480]]) {
      const phone=width<500;
      const prefix=width+'x'+height;
      const options={viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone,acceptDownloads:true};
      const evidence={prefix,browser:browser.version(),options,checks:[],views:[],errors:[],external:[],files:[]};report.push(evidence);
      const check=msg=>{evidence.checks.push(msg);console.log(prefix,msg)};
      let ctx,p,phase;
      async function fresh(){
        ctx=await browser.newContext(options);
        await ctx.route('**/*',route=>{
          const target=route.request().url();
          if (!target.startsWith(origin+'/')) {evidence.external.push(target);return route.abort()}
          return route.continue();
        });
        await openTab();
      }
      async function openTab(){
        p=await ctx.newPage();p.setDefaultTimeout(2800);
        p.on('pageerror',e=>evidence.errors.push(e.message));
        p.on('console',msg=>{if(msg.type()==='error')evidence.errors.push(msg.text())});
        await p.goto(url,{waitUntil:'load'});
        await p.locator('.heat').first().waitFor();
      }
      const loc=s=>p.locator(s);
      const row=id=>'[data-edit="'+id+'"]';
      const move=id=>'[data-move="'+id+'"]';
      const target=(h,l)=>'[data-target="'+h+','+l+'"]';
      async function snap(label) {
        phase=label;
        const metrics=await p.evaluate(()=>({
          width:window.innerWidth,height:window.innerHeight,cssWidth:document.documentElement.clientWidth,
          cssHeight:document.documentElement.clientHeight,bodyWidth:document.documentElement.scrollWidth,
          dpr:devicePixelRatio,lang:navigator.language,touch:navigator.maxTouchPoints,scroll:window.scrollY,
          dialog:document.querySelector('dialog[open]')?.getBoundingClientRect().toJSON()
        }));
        evidence.views.push({label,...metrics});
        await p.screenshot({path:path.join(dir,prefix+'-'+label+'.png')});
        assert.equal(metrics.cssWidth,width);
        assert.equal(metrics.cssHeight,height);
        assert.equal(metrics.bodyWidth,width);
        assert.equal(metrics.dpr,1);assert.equal(metrics.lang,'en-US');
        if (phone) assert.ok(metrics.touch>0);
        if(metrics.dialog) assert.ok(metrics.dialog.width<=width && metrics.dialog.height<=height);
      }
      async function hit(s){
        phase='activate '+s;
        if (phone) await loc(s).tap();
        else await loc(s).click();
      }
      async function keyboardOpen(s) {
        if (phone) return hit(s);
        for (let i=0;i<48;i++){
          if(await loc(s).evaluate(el=>el===document.activeElement)) return p.keyboard.press('Enter');
          await p.keyboard.press('Tab');
        }
        throw Error('Unable to tab to '+s);
      }
      async function typeTime(value) {
        phase='change time to '+value;
        if(phone) await hit('#seed');
        else assert.equal(await loc('#seed').evaluate(el=>el===document.activeElement),true);
        await p.keyboard.press('Control+a');
        await p.keyboard.press('Backspace');
        await p.keyboard.type(value);
      }
      async function correct(id,value) {
        await hit(row(id));await typeTime(value);await hit('.field button');
        assert.equal(await loc('dialog').isVisible(),false);
      }
      async function inspect(id,parts){
        const text=await loc(row(id)).getAttribute('aria-label');
        for (const x of parts) assert.ok(text.includes(x),text+' should contain '+x);
      }
      async function laneOrder(){
        return loc('.line').evaluateAll(nodes=>nodes.map(n=>n.dataset.entry||null));
      }
      const first=['S010','S006','S003','S011','S007','S012','S008','S002','S004','S009','S001','S005'].map(k=>'E50-'+k);
      const second=[null,null,'E100-S006','E100-S014',null,null,'E100-S013','E100-S001','E100-S004','E100-S002','E100-S005','E100-S003'];
      const event50='[data-event="E50"]',event100='[data-event="E100"]';
      async function download(selector,stage='') {
        await hit('#export');
        const get=p.waitForEvent('download');
        await hit(selector);
        const item=await get;
        const file=path.join(dir,prefix+'-'+stage+item.suggestedFilename());
        await item.saveAs(file);
        evidence.files.push(path.basename(file));
        return file;
      }
      async function choose(file) {
        const get=p.waitForEvent('filechooser');
        await hit('#open');
        await (await get).setFiles(file);
        await loc('dialog[open]').waitFor();
      }
      try{
        await fresh();
        await snap('initial');
        assert.deepEqual(await laneOrder(),first);
        await inspect('E50-S007',['Ava Chen','South','00:36.15','Heat 1, lane 5']);
        await inspect('E50-S001',['Ava Chen','North','00:32.40','Heat 2, lane 5']);
        await inspect('E50-S012',['Unseeded']);
        await keyboardOpen(row('E50-S007'));
        await snap('edit');
        await typeTime('00:69.50');
        await hit('.field button');
        assert.match(await loc('#error').textContent(),/59/);
        await snap('invalid-clock');
        await hit('.close');
        await inspect('E50-S007',['00:36.15']);
        await hit(row('E50-S007'));
        await typeTime('00:29.03');
        await p.reload();
        assert.equal(await loc('#seed').inputValue(),'00:29.03');
        if(phone) await hit('.field button'); else await p.keyboard.press('Enter');
        assert.deepEqual(await laneOrder(),first);
        await inspect('E50-S007',['00:29.03','Heat 1, lane 5']);
        await inspect('E50-S001',['00:32.40','Heat 2, lane 5']);
        check('50 m lane order, both Ava IDs, invalid clock recovery, draft reload, exact hundredth, stable placements');
        await hit(event100);
        assert.deepEqual(await laneOrder(),second);
        await inspect('E100-S001',['01:12.30']);
        await inspect('E100-S014',['Unseeded']);
        await snap('other-event');
        await hit(move('E100-S014'));
        await hit(target(1,6));
        await inspect('E100-S014',['Heat 1, lane 6']);
        await correct('E100-S001','01:12.29');
        await hit(event50);
        assert.deepEqual(await laneOrder(),first);
        await inspect('E50-S001',['00:32.40']);
        check('100 m partial heat, unseeded vacancy move and independent same-ID correction');
        await hit(row('E50-S001'));await hit('#goScratch');
        await inspect('E50-S001',['Scratched','Vacant','Heat 2, lane 5']);
        assert.deepEqual(await laneOrder(),first);
        await snap('scratch');
        await hit(move('E50-S006'));
        await snap('choose-lane');
        await hit(target(2,4));
        const swapped=first.slice();[swapped[1],swapped[9]]=[swapped[9],swapped[1]];
        assert.deepEqual(await laneOrder(),swapped);
        if (phone) await hit('#undo'); else await p.keyboard.press('Control+z');
        assert.deepEqual(await laneOrder(),first);
        await hit('#redo');
        assert.deepEqual(await laneOrder(),swapped);
        await hit(move('E50-S005'));await hit(target(2,5));
        await inspect('E50-S005',['Heat 2, lane 5']);
        assert.match(await loc('.reserve').innerText(),/S001/);
        await snap('filled-vacancy');
        await hit('#undo');
        assert.deepEqual(await laneOrder(),swapped);
        check('Scratch retained in lane, occupied cross-heat swap, undo/redo, move into scratch and retain prior lane');
        await p.close();
        await openTab();
        assert.deepEqual(await laneOrder(),swapped);
        await inspect('E50-S001',['Scratched','Heat 2, lane 5']);
        await inspect('E50-S007',['00:29.03']);
        await hit('#undo');assert.deepEqual(await laneOrder(),first);
        await hit('#redo');assert.deepEqual(await laneOrder(),swapped);
        await snap('reopened');
        check('Closed and reopened tab, persisted placements, scratch, time and undo/redo');
        await hit('#print');
        await p.close();await openTab();
        const pdf=path.join(dir,prefix+'-heat-sheets.pdf');
        await p.pdf({path:pdf,format:'A4',printBackground:false});
        const printed=execFileSync('pdftotext',['-layout',pdf,'-'],{encoding:'utf8'});
        fs.writeFileSync(pdf+'.txt',printed);
        const sheets=printed.split('\f').filter(x=>x.trim());
        assert.equal(sheets.length,2);
        for (const x of ['50 m Freestyle','S001','S007','North, Masters','Scratched','Vacant','00:29.03','Unseeded']) assert.ok(sheets[0].includes(x),x);
        assert.ok(sheets[1].includes('100 m Freestyle') && sheets[1].includes('01:12.29'));
        check('Print control and native A4 PDF, page per event and correct scratch, IDs, unseeded and times');
        await hit('#export');await snap('export');await hit('.close');
        const file=await download('#json');
        const table=await download('#csv');
        const data=JSON.parse(fs.readFileSync(file,'utf8'));
        const current=id=>data.entries.find(r=>r.entry_id===id);
        assert.equal(data.original_entries.length,20);assert.equal(data.entries.length,20);
        assert.equal(current('E50-S007').seed_time,'00:29.03');
        assert.equal(current('E50-S001').status,'scratched');
        assert.equal(current('E50-S001').prior_lane,5);
        assert.equal(current('E50-S009').lane,2);
        assert.equal(current('E100-S014').lane,6);
        assert.equal(data.original_entries.find(r=>r.entry_id==='E50-S007').seed_time,'00:36.15');
        const csv=fs.readFileSync(table,'utf8');
        assert.equal(csv.trim().split('\r\n').length,21);
        assert.equal(csv.match(/"North, Masters"/g).length,2);
        assert.match(csv,/E50-S001.*scratched/);
        await choose(table);await loc('#again').waitFor();
        await snap('wrong-file');await hit('.close');
        assert.deepEqual(await laneOrder(),swapped);
        check('Native CSV and JSON downloads, 20 entries, original records, quoted commas, incompatible file recovery');
        await ctx.close();
        await fresh();assert.deepEqual(await laneOrder(),first);
        await choose(file);await loc('#accept').waitFor();await snap('open-file');
        await hit('#accept');
        assert.deepEqual(await laneOrder(),swapped);
        await inspect('E50-S001',['Scratched','00:32.40']);
        await inspect('E50-S007',['00:29.03']);
        await hit(event100);
        await inspect('E100-S001',['01:12.29']);
        await inspect('E100-S014',['Heat 1, lane 6','Unseeded']);
        await hit(event50);
        await snap('received');
        await correct('E50-S007','00:28.97');
        await inspect('E50-S007',['00:28.97','Heat 1, lane 5']);
        const continued=await download('#json','continued-');
        const next=JSON.parse(fs.readFileSync(continued,'utf8'));
        assert.deepEqual(next.original_entries,data.original_entries);
        for(const r of next.entries) assert.deepEqual(r,{...current(r.entry_id),...(r.entry_id==='E50-S007'?{seed_time:'00:28.97'}:{})});
        check('Fresh browser context opened actual downloaded meet, corrected S007, re-exported with every other field stable');
        await hit(move('E50-S005'));await hit(target(2,5));
        const vacated=await download('#csv','filled-');
        assert.match(fs.readFileSync(vacated,'utf8'),/E50-S001,E50,50 m Freestyle,,,S001,Ava Chen,North,00:32.40,scratched,2,5/);
        await hit(row('E50-S001'));await hit('#goScratch');
        await snap('restore-picker');await hit(target(2,6));
        await inspect('E50-S001',['Heat 2, lane 6']);
        await inspect('E50-S005',['Heat 2, lane 5']);
        await hit('#undo');await hit('#undo');
        assert.deepEqual(await laneOrder(),swapped);
        await inspect('E50-S001',['Scratched','Heat 2, lane 5']);
        check('Displaced scratch outside lanes kept in CSV with prior location, restored into vacancy, both changes undone');
        await hit('#reseed');await snap('reseed');await hit('#confirmSeed');
        await inspect('E50-S007',['Heat 2, lane 3']);
        await inspect('E50-S012',['Heat 1, lane 1']);
        await hit(event100);
        await inspect('E100-S014',['Heat 1, lane 6']);
        await hit(event50);await hit('#undo');
        assert.deepEqual(await laneOrder(),swapped);
        await hit(move('E50-S001'));
        await inspect('E50-S001',['Heat 2, lane 5']);
        await correct('E50-S001','00:31.85');
        await hit('#reseed');await hit('#confirmSeed');
        await inspect('E50-S001',['Heat 2, lane 5']);
        await inspect('E50-S002',['Heat 2, lane 1']);
        await correct('E50-S002','');
        await inspect('E50-S002',['Unseeded']);
        await snap('tie-and-clear');
        check('Explicit event reseed excludes scratches, keeps other event, reseed undo, restore, ID tie order and cleared blank');
        await hit(move('E50-S001'));await hit(target(2,3));
        await inspect('E50-S001',['Ava Chen','North','Heat 2, lane 3','00:31.85']);
        await inspect('E50-S007',['Ava Chen','South','Heat 2, lane 5','00:28.97']);
        await snap('two-avas');
        await hit('#undo');
        await inspect('E50-S001',['Heat 2, lane 5']);
        await hit('#reseed');await hit('#confirmSeed');
        await inspect('E50-S002',['Unseeded','Heat 1, lane 1']);
        await inspect('E50-S012',['Unseeded','Heat 1, lane 6']);
        check('Two Ava Chen records swapped without mixing IDs or teams, undo, unseeded tie by entry ID');
        if(phone){
          await ctx.close();await fresh();
          await choose(path.join(dir,'1440x900-riverside-2027-03-20-meet.json'));
          await hit('#accept');
          await inspect('E50-S007',['00:29.03']);
          await inspect('E50-S001',['Scratched','Heat 2, lane 5']);
          await correct('E50-S007','00:29.02');
          await p.reload();await inspect('E50-S007',['00:29.02']);
          check('Fresh phone opened actual desktop download, made correction and reloaded');
        }
        assert.deepEqual(evidence.external,[]);assert.deepEqual(evidence.errors,[]);
        await ctx.close(); evidence.ok=true;
      }catch(err){
        console.error(prefix,phase,err.stack);evidence.failure={phase,error:err.stack};evidence.ok=false;
        if(p && !p.isClosed())await p.screenshot({path:path.join(dir,prefix+'-failure.png')}).catch(()=>{});
        if(ctx) await ctx.close().catch(()=>{});
      } finally { write('report.json',report); }
    }
    if(!report.every(r=>r.ok))process.exitCode=1;
  }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;server.close()});
