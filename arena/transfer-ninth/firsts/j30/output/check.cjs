const fs=require('node:fs')
require('./browser.cjs')(async({p,width,height,log,go,id,btn,metrics,shot,committed,paste,drag,mobile,api,assert,context})=>{
  if(mobile){await p.evaluate(()=>{for(const type of ["pointerdown","pointerup","click","touchend"]) document.addEventListener(type,e=>console.log(type,e.target.textContent?.slice(0,18),e.clientX,e.clientY,performance.now()))}); p.on("console",m=>log(m.text()))}
  const panel=id('export-button'), preview=id('preview-svg'), download=id('download-svg');
  const svg=id('export-dialog').locator('svg');
  const rendered=()=>svg.locator('g').textContent();
  const option=name=>p.getByRole('menuitemradio',{name});
  const checkLayout=async()=>{
    const m=await metrics();
    log('CSS viewport and scroll area',m);
    assert.deepEqual(m,[width,height,width,height]);
    log('preview',await svg.boundingBox(),'download',await download.boundingBox());
    for (const target of [svg,download,id('export-dialog')]){
      const b=await target.boundingBox();
      assert(b.x>=0 && b.x+b.width<=width+.1 && b.y>=0 && b.y+b.height<=height+.1, JSON.stringify(b))
    }
  }
  const getFile=async(label,expected)=>{
    const before=await committed();
    const wait=p.waitForEvent('download');
    await go(download);
    const file=await wait;
    const path='output/'+label+'-'+width+'.svg';
    await file.saveAs(path);
    const buf=fs.readFileSync(path);
    log('download',file.suggestedFilename(),buf.length,'bytes',buf.toString().slice(-400));
    assert(file.suggestedFilename().endsWith('.svg'));
    assert.equal(await committed(),before);
    const standalone=await context.newPage();
    const url=new URL('download.svg',p.url()).href;
    const req=[];
    standalone.on('request',r=>req.push(r.url().slice(0,120)));
    await standalone.route(url,r=>r.fulfill({contentType:'image/svg+xml',body:buf}));
    await standalone.goto(url);
    const result=await standalone.evaluate(async()=>{
      const root=document.documentElement, svg=document.querySelector('svg');
      if(!svg || document.querySelector('parsererror')) return {error:root.textContent.slice(0,300)};
      await document.fonts.ready;
      const rows=Array.from(root.querySelectorAll('text'));
      const bounds=rows.map(t=>t.getBBox());
      const gaps=rows.filter(t=>t.getNumberOfChars()!==t.textContent.length).length;
      const range=new Range();
      range.selectNodeContents(rows[0]);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      const firstSelection=getSelection().toString();
      getSelection().removeAllRanges();
      return {gaps,tag:root.tagName,namespace:root.namespaceURI,fonts:Array.from(document.fonts).map(f=>[f.family,f.status]),selected:firstSelection,
        text:rows.map(t=>t.textContent).join('\n'),group:root.querySelector('g').textContent,
        size:[svg.width.baseVal.value,svg.height.baseVal.value],clipped:bounds.filter(b=>b.x<0||b.y<0||b.x+b.width>svg.width.baseVal.value||b.y+b.height>svg.height.baseVal.value).length}
    });
    log('standalone',req,result);
    if(width===1440&&label==='current')await standalone.screenshot({path:'output/'+label+'-file.png',clip:{x:0,y:0,width:360,height:360}});
    if(!mobile && label==='current') {
      const row=standalone.locator('text').nth(2);
      const b=await row.boundingBox();
      await standalone.mouse.dblclick(b.x+30,b.y+b.height/2);
      const selected=await standalone.evaluate(()=>getSelection().toString());
      log('double click selection',selected);
      assert.equal(selected.trim(),'API');
    }
    assert.equal(result.tag,'svg');assert.equal(result.namespace,'http://www.w3.org/2000/svg');
    assert.equal(result.text,expected); assert.equal(result.group,expected);
    assert.equal(result.selected,expected.split('\n')[0]);
    assert.equal(result.gaps,0); assert.equal(result.clipped,0); assert.equal(result.fonts[0][1],'loaded');
    assert.deepEqual(req,[url]);
    await standalone.close();
  }
  await go(panel); await go(preview);
  assert(await p.getByRole('status').isVisible());
  assert.equal(await download.count(),0); await go(panel);
  log('empty PASS');
  await go(id('tool-boxes')); await drag(width*.23,height*.46,width*.76,height*.71);
  const box=await committed(); assert(box.includes('┌'));
  await go(btn(/undo/)); assert.equal(await committed(),'');
  await go(btn(/redo/)); assert.equal(await committed(),box);
  if(!mobile){
    await go(btn(/undo/));
    await paste(api.replace('API              ','API & <tag> "é"  ')); 
  }
  const raw=await committed(); log('new drawing',raw);
  if(mobile)await go(panel);
  else{
    for(let i=0;i<20 && !(await panel.evaluate(e=>e===document.activeElement));i++) await p.keyboard.press('Tab');
    assert(await panel.evaluate(e=>e===document.activeElement));
    await p.keyboard.press('Enter');
    for(let i=0;i<12 && !(await preview.evaluate(e=>e===document.activeElement));i++) await p.keyboard.press('Tab');
    assert(await preview.evaluate(e=>e===document.activeElement));
  }
  if(mobile)await go(preview);else await p.keyboard.press('Space');
  assert.equal(await rendered(),raw); await shot('preview'); await checkLayout();
  await getFile('current',raw);
  await go(btn(/100%/)); await go(btn(/Fit drawing/));
  await go(btn(/character set/)); await go(option(/basic/));
  await go(btn(/wrap:/)); await go(option(/hash/));
  const changed=await rendered();
  log('changed',changed);
  assert(changed.startsWith('# +-')); assert(!changed.includes('┌')); assert.equal(await committed(),raw);
  await checkLayout();await shot('configured');
  await go(btn(/Preview text/));assert.equal(await id('export-text').textContent(),changed);
  await go(id('copy-to-clipboard'));
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),changed);
  await go(preview); await getFile('configured',changed);
  if(mobile)await go(panel); else await p.keyboard.press('Escape');
  assert.equal(await id('export-dialog').count(),0);
  assert.equal(await committed(),raw); await go(btn(/undo/));assert.equal(await committed(),'');await go(btn(/redo/));assert.equal(await committed(),raw);
  await p.reload(); await p.locator('canvas').waitFor();
  assert.equal(await committed(),raw); await go(panel); await go(preview);assert.equal(await rendered(),changed);
  log('PASS native edit, preview, download, settings, clipboard, back, undo / redo, reload');
})
