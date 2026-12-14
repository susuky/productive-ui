const fs=require('node:fs');
require('./browser.cjs')(async({p,width,height,log,go,id,btn,metrics,shot,committed,paste,drag,mobile,api,assert,context})=>{
  const panel=id('export-button'), preview=id('preview-svg'), download=id('download-svg');
  const svg=id('export-dialog').locator('svg');
  const rendered=()=>svg.locator('g').textContent();
  const option=name=>p.getByRole('menuitemradio',{name});
  const key=k=>p.keyboard.press(k);
  const trigger=btn(/wrap:/);
  const setWrap=async name=>{await go(trigger); await go(option(name))};
  const checkLayout=async()=>{
    const m=await metrics();assert.deepEqual(m,[width,height,width,height]);
    for(const t of [svg,download,id('export-dialog')]){
      const b=await t.boundingBox();
      assert(b.x>=0 && b.x+b.width<=width+.1 && b.y>=0 && b.y+b.height<=height+.1, JSON.stringify(b));
    }
  };
  const getFile=async (name)=>{
    const wait=p.waitForEvent('download');
    if(mobile) await go(download);
    else {
      for(let i=0;i<16 && !await download.evaluate(e=>e===document.activeElement);i++) await key('Tab');
      assert(await download.evaluate(e=>e===document.activeElement));
      await key('Enter');
    }
    const file=await wait;
    const path='output/'+name+'-'+width+'.svg'; await file.saveAs(path);
    log('downloaded',file.suggestedFilename());
    const buf=fs.readFileSync(path,'utf8');
    const xml=await p.evaluate(str=>{
      const d=new DOMParser().parseFromString(str,'image/svg+xml');
      return {tag:d.documentElement.tagName,bg:d.querySelector('rect')?.getAttribute('fill'),text:d.querySelector('g')?.textContent,nodeCount:d.querySelectorAll('script, image, foreignObject, iframe, a').length}
    },buf);
    assert.equal(xml.tag,'svg');assert.equal(xml.nodeCount,0);
    assert.equal(xml.text,await rendered()); assert.equal(xml.bg,'#2e3440');
    return file.suggestedFilename();
  };
  await go(id('view-button')); await go(btn(/go dark/)); await go(id('view-button'));
  if (!mobile) {
    await go(id('file-button')); await go(btn(/new drawing/));
    await p.getByRole('textbox').fill('System & API'); await key('Enter'); await go(id('file-button'));
    await go(id('tool-text')); await p.mouse.click(520,530); await p.keyboard.type('LIVE');
    assert.equal(await committed(),'');
    await go(panel); await go(preview); assert.equal(await rendered(),'LIVE');
    assert.equal(await committed(),'');
    await key('Escape'); await p.mouse.click(560,530); await p.keyboard.type('!');
    await key('Enter'); log('scratch preserved + committed',await committed());assert.equal(await committed(),'LIVE!');
    await go(btn(/undo/));assert.equal(await committed(),'');
  }
  const line='┌'+'─'.repeat(130)+'┐';
  const raw=[line,'│ A & <xml> café '.padEnd(131)+'│',...Array(24).fill('│'.padEnd(131)+'│'),'└'+'─'.repeat(130)+'┘','', '    end ►'].join('\n');
  await paste(raw);const original=await committed();
  assert(original.includes('A & <xml>'));
  await go(panel); await go(preview);assert.equal(await rendered(),original);
  await checkLayout();
  await go(btn(/100%/)); 
  const scroller=p.getByRole('region',{name:'Drawing',exact:true});
  const b=await scroller.boundingBox();
  const scroll=()=>scroller.evaluate(e=>[e.scrollLeft,e.scrollTop,e.scrollWidth,e.scrollHeight,e.clientWidth,e.clientHeight]);
  if(mobile) await drag(b.x+b.width*.85,b.y+b.height*.75,b.x+20,b.y+25);
  else{await scroller.hover(); await p.mouse.wheel(230,200);await p.waitForTimeout(170)}
  const s=await scroll();log('actual size scroll',s);
  assert(s[0]>0 || s[1]>0);assert.equal(await committed(),original);
  await go(btn(/Fit drawing/));await checkLayout();log('fit',await scroll());
  if(mobile){
    await setWrap(/semicolon/);assert((await rendered()).startsWith('; ┌'));
    await setWrap(/backticks/); assert((await rendered()).startsWith(String.fromCharCode(96).repeat(3)+'\n'));
    await setWrap(/indent/);assert((await rendered()).startsWith('    ┌'));
    await setWrap(/apostrophe/);assert((await rendered()).startsWith("' ┌"));
  }else{
    await go(trigger);await key('ArrowUp');await p.waitForTimeout(50);await key('ArrowUp');await p.waitForTimeout(50);await key('Enter');
    log('keyboard wrapper',await trigger.textContent());
    assert((await rendered()).startsWith('; ┌'));
    for(let i=0;i<12;i++){
      await go(trigger);await go(p.getByRole('menuitemradio').nth(i)); await checkLayout();
      const current=await rendered();
      await go(btn(/Preview text/));assert.equal(await id('export-text').textContent(),current);
      await go(preview);
    }
    log('PASS all 12 wrapper entries and text parity');
  }
  await checkLayout();
  if(width===320)await shot('dark-fit');
  const file=await getFile('wide');
  if(!mobile){assert.equal(file,'System & API.svg')}
  await go(btn(/100%/)); if(width===390)await shot('dark-actual');
  await go(panel); assert.equal(await committed(),original);
  log('PASS dark mode, wide/multiline, scrolling, fit, wrapper settings, offline SVG');
})
