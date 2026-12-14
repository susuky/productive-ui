const {run}=require('./browser.cjs');
const fs=require('node:fs');
const path=require('node:path');
const wrap=(str,kind,basic)=>{
  const lines=str.split('\n'), prefixes=['','','','','# ','// ','/// ','-- ',"' ",'','    ','; '];
  if(kind===1)return "/*\n"+str+"\n */";
  if(kind===2)return "/*\n"+lines.map(s=>' * '+s).join('\n')+"\n */";
  if(kind===3)return (basic?'':'u')+'"""\n'+str+'\n"""';
  if(kind===9)return '```\n'+str+'\n```';
  return lines.map(s=>prefixes[kind]+s).join('\n');
};
async function exercise(p){
  const {page,ctx,act,id,shot,measure,text,paste,width,height,mobile,log,origin,downloads,assert}=p;
  const btn=name=>page.getByRole('button',{name});
  const key=k=>page.keyboard.press(k);
  const go=async (...keys)=>{ for(const k of keys)await key(k) };
  const focus=el=>el.evaluate(e=>e===document.activeElement);
  const preview=()=>page.locator('svg g').textContent();
  const exportButton=id('export-button');
  const svgToggle=()=>btn('preview SVG');
  const rect=async locator=>await locator.boundingBox();
  const inside=async el=>{
    const b=await rect(el);assert.ok(b && b.x>=0 && b.y>=0 && b.x+b.width<=width+1 && b.y+b.height<=height+1,JSON.stringify(b));
  };
  const expectScreen=async()=>{
    const box=await measure();assert.equal(box.width,width);assert.equal(box.scrollWidth,width);assert.equal(box.height,height);assert.equal(box.scrollHeight,height);
    await inside(id('export-dialog'));await inside(id('download-svg'));
  };
  const download=async (expected, useKeyboard=false)=>{
    const [file]=await Promise.all([page.waitForEvent('download'),useKeyboard?key('Enter'):act(id('download-svg'))]);
    const xml=fs.readFileSync(await file.path(),'utf8');
    const name=file.suggestedFilename(); log('file',name,'length',xml.length);
    assert.equal(xml,await page.locator('svg').evaluate(el=>new XMLSerializer().serializeToString(el)));
    const values=await page.evaluate(xml=>{
      const doc=new DOMParser().parseFromString(xml,'image/svg+xml');
      const props=doc.documentElement;
      return {err:doc.querySelector('parsererror')?.textContent, root:props.localName,
        viewBox:props.getAttribute('viewBox'),width:Number(props.getAttribute('width')),height:Number(props.getAttribute('height')),
        text:Array.from(doc.querySelectorAll('text'),t=>t.textContent).join('\n'),bad:doc.querySelectorAll('image,script,foreignObject,a,use').length};
    },xml);
    assert.equal(values.err,undefined);assert.equal(values.root,'svg');assert.equal(values.text,expected);assert.equal(values.bad,0);
    assert.equal(values.viewBox,'0 0 '+values.width+' '+values.height);
    downloads.set('/download.svg',xml);
    const fileTab=await ctx.newPage();await fileTab.goto(origin+'/download.svg');
    const geo=await fileTab.evaluate(async()=>{
      await document.fonts.ready;
      const svg=document.documentElement;
      const rows=Array.from(document.querySelectorAll('text'));
      const box=svg.viewBox.baseVal;
      const overflow=rows.some(t=>{const b=t.getBBox();return b.x<0||b.y<0||b.x+b.width>box.width+.01||b.y+b.height>box.height+.01});
      const range=document.createRange();range.selectNodeContents(document.querySelector('g'));
      const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
      return {overflow,selection:sel.toString(),font:document.fonts.check('15px ASCIIFlowExport'), rowCount:rows.length};
    });
    assert.equal(geo.overflow,false);assert.equal(geo.rowCount,expected.split('\n').length);assert.equal(geo.font,true);
    log('selection identical',geo.selection===expected, 'rows',geo.rowCount);
    if(!mobile){
      await fileTab.keyboard.press('Control+c');
      const clip=await fileTab.evaluate(()=>navigator.clipboard.readText());assert.equal(clip,expected);
      await fileTab.locator('svg').screenshot({path:path.join(__dirname,'wrapped.svg.png')});
      fs.writeFileSync(path.join(__dirname,'wrapped.svg'),xml);
    }
    assert.equal(geo.selection,expected);
    await fileTab.close();await page.bringToFront();return name;
  };
  if(!mobile){
    await act(id('file-button')); await act(page.getByText('[new drawing]'));
    await page.locator('input').fill('Filter & Queue');await key('Enter');
    await page.waitForURL(/Filter/);await act(id('file-button'));
    await act(id('view-button'));await act(page.getByText('[go dark]'));await act(id('view-button'));
    await paste('┌────────────────────────┐\n│ <A & B>  "x"  ►  é Ω   │\n│                        │\n│    </text><script>     │\n└────────────────────────┘\n\n   ◄   \'foo\'     ]]>   ✓');
    const drawing=await text();
    log('named drawing',drawing);
    for(let i=0;i<17 && !(await focus(exportButton));i++)await key('Tab');
    assert.ok(await focus(exportButton));await key('Enter');assert.ok(await focus(btn(/character set/)));
    await go('Tab','Tab','Tab','Tab');assert.ok(await focus(svgToggle()));
    await key('Space');assert.equal(await preview(),drawing);await expectScreen();
    await go('Shift+Tab','Shift+Tab','Shift+Tab');
    const mapped=drawing.replace(/[┌┐└┘]/g,'+').replaceAll('─','-').replaceAll('│','|').replaceAll('►','>').replaceAll('◄','<');
    for(const basic of [false,true]){
      if(basic) await go('Shift+Tab','Enter','ArrowDown','Enter','Tab');
      const base=basic?mapped:drawing;
      for(let i=0;i<12;i++){
        assert.ok(await focus(btn(/wrap/)));await key('Enter');if(i===0)await key('Home');else await key('ArrowDown');await key('Enter');
        assert.equal(await preview(),wrap(base,i,basic));assert.equal(await text(),drawing);
      }
    }
    log('keyboard verified both character sets × all 12 wrap settings');
    await go('Enter','Home','ArrowDown','ArrowDown','Enter');assert.equal(await preview(),wrap(mapped,2,true));
    await go('Tab','Tab','Tab','Tab','Tab','Tab','Tab');assert.ok(await focus(id('download-svg')));
    await shot('keyboard');
    const filename=await download(wrap(mapped,2,true),true);assert.equal(filename,'Filter & Queue.svg');
    await go('Escape','Escape');assert.ok(await focus(exportButton));assert.equal(await text(),drawing);
    await act(id('tool-text'));await page.mouse.click(620,320);await page.keyboard.type('new');await key('Enter');
    assert.ok((await text()).includes('new'));await act(page.getByText('[undo]'));assert.equal(await text(),drawing);
    await act(page.getByText('[redo]'));assert.ok((await text()).includes('new'));
    await page.reload();await page.locator('#ascii-canvas').waitFor();assert.ok((await text()).includes('new'));
    await act(exportButton);await act(svgToggle());assert.ok((await preview()).includes(' * '));
    log('focus restored, text edit and undo/redo after closing export, drawing and settings persisted');
  } else {
    const session=await ctx.newCDPSession(page);
    const swipe=async (x,y,x1,y1)=>{
      const point=async(type,pts)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
      await point('touchStart',[{x,y}]); for(let i=1;i<=9;i++) await point('touchMove',[{x:x+(x1-x)*i/9,y:y+(y1-y)*i/9}]);await page.waitForTimeout(130);await point('touchEnd',[]);await page.waitForTimeout(360);
    };
    await act(id('tool-boxes'));await swipe(35,150,width-37,height-60);
    const box=await text();await page.evaluate(()=>{window.trace=[];for(const name of ['pointerdown','pointerup','touchstart','touchend','click'])document.addEventListener(name,e=>window.trace.push([name,e.target.innerText?.slice(0,12)]))});assert.ok(box.includes('┌')&&box.includes('┘'));log('touch box dimensions',box.split('\n').length,box.indexOf('\n'));
    await act(exportButton);log('export tap',await page.evaluate(()=>window.trace));await act(svgToggle());assert.equal(await preview(),box);
    await act(btn(/character set/));await act(btn(/^basic$/));
    await act(btn(/wrap/));const menu=page.getByRole('group',{name:'wrap'});
    await inside(menu);
    const b=await rect(menu);await swipe(b.x+50,b.y+b.height-18,b.x+50,b.y+15);
    await page.waitForTimeout(360);
    await inside(btn(/semicolon/));await act(btn(/semicolon/));
    const wrapped=wrap(box.replace(/[┌┐└┘]/g,'+').replaceAll('─','-').replaceAll('│','|'),11,true);
    assert.equal(await preview(),wrapped);
    await expectScreen();
    const viewport=page.getByRole('region',{name:/SVG fitted/});
    const bounds=await viewport.evaluate(el=>({w:el.clientWidth,h:el.clientHeight,sw:el.scrollWidth,sh:el.scrollHeight}));
    assert.equal(bounds.w,bounds.sw);assert.equal(bounds.h,bounds.sh);log('fit',bounds);
    await act(btn('100%'));const full=page.getByRole('region',{name:/SVG at/});
    const r=await rect(full);await swipe(r.x+r.width-15,r.y+r.height-20,r.x+20,r.y+20);
    await page.waitForTimeout(200);const scrolled=await full.evaluate(e=>[e.scrollLeft,e.scrollTop]);log('100% pan',scrolled);assert.ok(scrolled[1]>0);
    await act(btn('fit'));await page.waitForTimeout(230);
    if(width===320)await shot('touch');
    await download(wrapped);
    await act(btn('close SVG preview'));await act(exportButton);assert.equal(await text(),box);
    await act(id('tool-line'));await swipe(95,175,95,275);
    const edited=await text();assert.notEqual(edited,box);await act(page.getByText('[undo]'));assert.equal(await text(),box);
    await act(page.getByText('[redo]'));assert.equal(await text(),edited);
    log('touch drawing, settings scroll, SVG preview, download, edit, undo and redo verified');
    await session.detach();
  }
}
run('exercise',exercise, process.argv.includes('--phone') ? require('./browser.cjs').viewports.slice(1) : undefined);
