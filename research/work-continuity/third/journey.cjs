const {chromium}=require('playwright'), fs=require('fs'), path=require('path'), http=require('http'), assert=require('assert/strict');
process.chdir(path.resolve(__dirname,"../../.."));
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')), expected=read('scripts/fixtures/stillwork-workspace.json'), ticket=expected.workspace.tickets.find(t=>t.id===1041);
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=path.join('docs',pathname,pathname.endsWith('/')?'index.html':'');
 fs.readFile(file,(err,bytes)=>{
   if(err){res.writeHead(404).end();return}
   res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg'})[path.extname(file)]||'application/octet-stream'});res.end(bytes);
 })
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true});
 const results={version:browser.version(),views:[]};
 try{
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
  const row={width,height,errors:[],downloads:[]};results.views.push(row);
  const p=await browser.newPage({viewport:{width,height},isMobile:width<700,hasTouch:width<700,acceptDownloads:true});
  p.on('pageerror',e=>row.errors.push(e.message));p.setDefaultTimeout(4500);
  const loc=s=>p.locator(s), key=k=>p.keyboard.press(k), f=s=>path.join(__dirname,width+'-'+s), snap=s=>p.screenshot({path:f(s+'.png')});
  const input=loc('#project-search'), type=loc('#project-type'), job=loc('#project-job'), format=loc('#project-format'), files=loc('#stillwork summary'), sample=p.getByRole('link',{name:'Sample for Stillwork'}), transfer=loc('summary[aria-label="Transfer"]');
  async function download(trigger,name){
    const [d]=await Promise.all([p.waitForEvent('download'),trigger()]);
    const file=f(name+'.json');await d.saveAs(file);assert.equal(await d.failure(),null);
    assert.deepEqual(read(file),expected);row.downloads.push({from:name,path:path.basename(file),url:d.url(),name:d.suggestedFilename(),bytes:fs.statSync(file).size,fixtureMatches:true});
    return file;
  }
  async function state(){
    return {q:await input.inputValue(),type:await type.inputValue(),job:await job.inputValue(),format:await format.inputValue(),cards:await loc('.work-card:visible').evaluateAll(c=>c.map(e=>e.id)),url:new URL(p.url()).search};
  }
  try{
    await p.goto(base+'/work/');
    row.before=(await state()).cards.length;
    await type.selectOption('workspaces');await job.selectOption('write');await format.selectOption('workspace');await input.fill('Stillwork');await key('Enter');
    row.filtered=await state();assert.deepEqual(row.filtered.cards,['stillwork']);
    await type.selectOption('shops');assert.equal((await state()).cards.length,0);await p.goBack();await files.waitFor();assert.deepEqual(await state(),row.filtered);row.filterBack=true;
    await input.focus();
    for(let i=0;i<8 && !(await files.evaluate(e=>e===document.activeElement));i++)await key('Tab');
    assert(await files.evaluate(e=>e===document.activeElement));await key('Enter');await key('Tab');await key('Tab');
    assert(await sample.evaluate(e=>e===document.activeElement));await key('Escape');assert(await files.evaluate(e=>e===document.activeElement&&!e.parentNode.open));row.escapeRestoresFocus=true;
    await key('Space');await key('Tab');await key('Tab');assert(await sample.evaluate(e=>e===document.activeElement));
    await p.waitForFunction(()=>{const r=document.activeElement.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight});await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    row.viewport=await p.evaluate(()=>({height:innerHeight,width:innerWidth,scrollY}));
    row.sampleBox=await sample.boundingBox();row.menuBox=await loc('#stillwork .work-files-menu').boundingBox();
    row.hitTest=await sample.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});
    row.workOverflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);await snap('files');
    const file=await download(()=>width===1440?key('Enter'):sample.tap(),'sample');
    await key('Escape');assert.deepEqual(await state(),row.filtered);
    await p.getByRole('link',{name:'Stillwork Open app'}).click();await transfer.waitFor();row.demoURL=new URL(p.url()).pathname;
    await transfer.click();const example=p.getByRole('link',{name:'Example workspace'});await example.waitFor();await snap('transfer');
    await download(()=>example.click(),'example');if(!await loc('#import-workspace').isVisible())await transfer.click();
    const [chooser]=await Promise.all([p.waitForEvent('filechooser'),loc('#import-workspace').click()]);await chooser.setFiles(file);
    await loc('#notes-import-dialog').waitFor();row.dialog=await loc('#notes-import-description').innerText();await snap('import');
    await loc('#confirm-notes-import').click();await p.getByText('Workspace imported.',{exact:true}).first().waitFor();row.imported=true;
    await loc('#inbox-filter').selectOption('open');await loc('#inbox-search').fill('Leo Martin');
    assert.equal(await loc('#ticket-list .ticket').count(),1);const selected=loc('[data-ticket="1041"]');await selected.focus();await key('Enter');
    await loc('#thread .thread-meta').getByText('#1041',{exact:true}).waitFor();assert.equal(await loc('#thread h2').innerText(),ticket.subject);
    assert.equal(await loc('#thread .original-message').textContent(),ticket.body);
    row.opened={meta:await loc('.thread-meta').innerText(),subject:await loc('#thread h2').innerText(),messageMatches:true};row.demoOverflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    await snap('1041');
    if(width<700){await loc('#back-inbox').tap();await selected.waitFor();assert.equal(await loc('#inbox-search').inputValue(),'Leo Martin');row.mobileBack=true}
    await p.goBack();await files.waitFor();row.returned=await state();assert.deepEqual(row.returned,row.filtered);row.back=true;
    assert(row.hitTest);assert.equal(row.workOverflow,0);assert.equal(row.demoOverflow,0);assert.deepEqual(row.errors,[]);row.pass=true;
  }catch(e){row.failure=e.stack;row.focus=await p.evaluate(()=>document.activeElement.outerHTML.slice(0,220));await snap('failure');row.pass=false;process.exitCode=1}
  finally{await p.close();console.log(JSON.stringify(row));fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(results,null,2))}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());

