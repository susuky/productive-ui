const {test}=require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');

async function touchBox(ctx,p,width,height){
  const s=await ctx.newCDPSession(p);
  const send=(type,touchPoints)=>s.send('Input.dispatchTouchEvent',{type,touchPoints});
  const pos=t=>[{x:Math.round(32+t*(width-72)),y:Math.round(height*.56+t*height*.24)}];
  await send('touchStart',pos(0));
  for(let i=1;i<=18;i++)await send('touchMove',pos(i/18));
  await p.waitForTimeout(180);await send('touchEnd',[]);
  await s.detach();
}

async function verify({p,ctx,phone,width,height,id,btn,use,read,paste,shot,example}){
  const preview=btn('Preview SVG'),save=btn('Download SVG');
  const viewport=p.getByLabel('SVG preview',{exact:true});
  const rows=()=>p.locator('[aria-label="SVG preview"] svg text').allTextContents();
  const press=k=>p.keyboard.press(k);
  const active=()=>p.evaluate(()=>document.activeElement.outerHTML.slice(0,125));
  const tabTo=async loc=>{
    for(let i=0;i<20;i++){
      if(await loc.evaluate(e=>document.activeElement===e))return;
      await press('Tab');
    }
    throw Error('Cannot tab to '+loc+' at '+await active());
  };
  const download=async (expected,label)=>{
    const ready=p.waitForEvent('download');
    if(phone)await save.tap();else {await tabTo(save);await press('Enter')}
    const file=await ready;
    const dest='output/'+label+'-'+width+'.svg';
    await file.saveAs(dest);
    const source=fs.readFileSync(dest,'utf8');
    console.log('download',file.suggestedFilename(),source.length,source.slice(0,126));
    assert.match(file.suggestedFilename(),/\.svg$/);
    const blob=await p.evaluate(xml=>URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'})),source);
    const doc=await ctx.newPage();
    await doc.goto(blob);
    await doc.evaluate(()=>document.fonts.ready);
    assert.equal(await doc.locator('parsererror,script,image,foreignObject').count(),0);
    const texts=await doc.locator('svg text').allTextContents();
    assert.equal(texts.join('\n'),expected);
    const stats=await doc.evaluate(()=>{
      const svg=document.documentElement;
      const view=svg.viewBox.baseVal;
      const lines=[...svg.querySelectorAll('text')];
      const bounds=lines.map(line=>line.getBBox());
      const r=document.createRange();
      r.selectNodeContents(lines[0]);
      getSelection().removeAllRanges();getSelection().addRange(r);
      return {selection:getSelection().toString(), font:[...document.fonts].map(f=>[f.family,f.status]),width:view.width,height:view.height,clipped:bounds.some(b=>b.x<0||b.y<0||b.x+b.width>view.width||b.y+b.height>view.height)};
    });
    console.log(stats);
    assert.equal(stats.clipped,false);
    assert.equal(stats.selection,expected.split('\n')[0]);
    assert.equal(stats.font[0][1],'loaded');
    if(label==='extended'&&!phone)await doc.screenshot({path:'output/standalone.png',clip:{x:0,y:0,width:stats.width,height:stats.height}});
    await doc.close();
    await p.evaluate(blob=>URL.revokeObjectURL(blob),blob);
  };
  const checkLayout=async()=>{
    const layout=await id('export-dialog').evaluate(el=>{
      const rect=el.getBoundingClientRect();
      const out=[...el.querySelectorAll('button,select')].filter(e=>{
        const b=e.getBoundingClientRect();
        return b.width&& (b.top<0 || b.bottom>innerHeight || b.left<0 || b.right>innerWidth || e.scrollWidth>e.clientWidth+1);
      });
      return {bottom:rect.bottom,right:rect.right,issues:out.map(el=>el.textContent)};
    });
    console.log('layout',layout);
    assert.deepEqual(layout.issues,[]); assert(layout.bottom<=height&&layout.right<=width);
  };
  if(phone){
    await touchBox(ctx,p,width,height); await p.waitForTimeout(700);
    await use(id('export-button'));
    await use(preview);
  } else {
    await paste(example.replace('API','<&>')+'\n\n    Go  "A" & B   ◄');
    await tabTo(id('export-button')); await press('Enter');
    await id('export-dialog').waitFor();
    await p.waitForFunction(()=>document.activeElement.tagName==='SELECT');
    await tabTo(preview);await press('Space');
  }
  const drawing=await read();
  assert.ok(drawing.includes('┌'));
  await viewport.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  assert.equal((await rows()).join('\n'),drawing);
  await p.waitForTimeout(200);await shot('preview');
  await checkLayout();
  await download(drawing,'extended');
  if(phone){
    // Use the browser automation API for OS-owned native option popups.
    await p.getByLabel('character set',{exact:true}).selectOption('basic');
    await p.getByLabel('wrap',{exact:true}).selectOption('star-filled');
  }else{
    for(let j=0;j<16;j++){
      if(await p.evaluate(()=>document.activeElement.getAttribute('aria-label')==='character set'))break;
      await press('Shift+Tab');
    }
    console.log('format focus',await active());
    await press('End');
    await press('Tab');
    await press('ArrowDown'); await press('ArrowDown');
  }
  const configured=(await rows()).join('\n');
  assert.match(configured,/^\/\*\n \* \+-/);
  if(!phone)assert.ok(configured.includes('<&>'));
  await checkLayout();
  if(phone){
    await shot('configured');
    await use(btn('Show SVG at actual size'));
    await use(btn('Fit SVG to preview'));
  }
  await use(btn('Preview text'));
  assert.equal(await id('export-text').textContent(),configured);
  await use(id('copy-to-clipboard'));
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),configured);
  await download(configured,'basic');
  assert.equal(await read(),drawing);
  if(phone)await use(id('export-button'));else await press('Escape');
  await id('export-dialog').waitFor({state:'hidden'});
  if(phone){await use(id('tool-freeform'));await p.touchscreen.tap(86,height-40);await use(id('tool-boxes'));}
  else {await use(id('tool-text'));await p.mouse.click(660,405);await p.keyboard.type('v2');await press('Enter')}
  const changed=await read();
  assert.notEqual(changed,drawing);
  await use(btn('[undo]'));assert.equal(await read(),drawing);
  await use(btn('[redo]'));assert.equal(await read(),changed);
  await use(id('export-button'));await use(preview);
  assert.notEqual((await rows()).join('\n'),configured);
  await checkLayout();
  await p.reload();await p.waitForSelector('#ascii-canvas');
  assert.equal(await read(),changed);
  await use(id('export-button'));
  assert.equal(await p.getByLabel('wrap',{exact:true}).inputValue(),'star-filled');
  console.log('PASS',width,'preview, files, settings, copy, resume edit, undo/redo, reload');
}
test(verify);

