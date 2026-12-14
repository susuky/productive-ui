const fs=require('node:fs');
const path=require('node:path');
const {run}=require('./browser.cjs');
const actual=page=>page.locator('svg g').textContent();
const geometry=page=>page.evaluate(async()=>{
  await document.fonts.ready;
  const svg=document.querySelector('svg'),t=svg.querySelector('g');
  const rect=el=>{const {x,y,width,height}=el.getBoundingClientRect();return {x,y,width,height}};
  const metrics=Array.from(t.querySelectorAll('text')).map(el=>{const {x,y,width,height}=el.getBBox();return [x,y,width,height,el.getComputedTextLength()]});
  const range=document.createRange();
  range.selectNodeContents(t);
  const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
  const result={svg:rect(svg),viewBox:svg.getAttribute('viewBox'),first:metrics[0],last:metrics.at(-1),selected:sel.toString(),font:document.fonts.check('15px ASCIIFlowExport')};
  sel.removeAllRanges();return result;
});
async function fetchFile(p,note,target){
  const [download]=await Promise.all([p.page.waitForEvent('download'),p.act(p.id('download-svg'))]);
  const body=fs.readFileSync(await download.path(),'utf8');
  const name=download.suggestedFilename();
  p.log(note,'download',name,body.length);
  p.assert.ok(name.endsWith('.svg'));p.assert.match(body,/^<svg/);
  p.assert.equal(body,await p.page.locator('svg').evaluate(el=>new XMLSerializer().serializeToString(el)));
  p.downloads.set('/test.svg',body);
  const tab=await p.ctx.newPage();await tab.goto(p.origin+'/test.svg');
  const info=await tab.evaluate(()=>({root:document.documentElement.localName,doctype:document.contentType,errors:document.querySelector('parsererror')?.textContent,rows:[...document.querySelectorAll('text')].map(s=>s.textContent),remote:performance.getEntriesByType('resource').filter(r=>r.name.startsWith('http')).map(r=>r.name)}));
  p.assert.equal(info.errors,undefined);
  p.assert.equal(info.root,'svg');p.assert.equal(info.doctype,'image/svg+xml');
  p.assert.equal(info.rows.join('\n'),target);p.assert.equal(await actual(tab),target);
  const geom=await geometry(tab); p.log('standalone',geom);p.assert.equal(geom.selected,target);
  if(p.width===1440&&note==='sample'){
    await tab.locator('svg').screenshot({path:path.join(__dirname,'standalone.png')});
    fs.writeFileSync(path.join(__dirname,'sample.svg'),body);
  }
  await tab.close();await p.page.bringToFront();
}
run('preview',async p=>{
  const {page,width,mobile,shot,measure,log,act,id,paste,text,sample,assert}=p;
  const btn=name=>page.getByRole('button',{name});
  await act(id('export-button'));await act(btn('preview SVG'));
  assert.ok(await page.getByRole('status').isVisible());assert.ok(!await id('download-svg').count());
  await act(id('export-button'));await paste(sample); assert.equal(await text(),sample);
  await act(id('export-button'));await act(page.getByText('[preview]'));
  assert.equal(await id('export-text').textContent(),sample);
  await act(btn('preview SVG'));
  await page.locator('svg g').waitFor();
  log('preview',await measure(),await geometry(page));
  await page.waitForTimeout(250);await shot('api');
  await fetchFile(p,'sample',sample);
  await act(btn(/character set/i)); await act(btn(/^basic$/i));
  await act(btn(/wrap/i));await act(btn(/# hash/));
  const formatted=await actual(page); assert.ok(formatted.startsWith('# +'));
  await act(id('copy-to-clipboard'));assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),formatted);
  await act(btn('preview text'));assert.equal(await id('export-text').textContent(),formatted);
  await act(btn('preview SVG'));await fetchFile(p,'basic',formatted);
  await act(id('export-button'));assert.equal(await text(),sample);
});
