import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import {auditInterface} from '../skills/productive-ui/scripts/audit-interface.mjs';
import {measureWorkspace} from '../skills/productive-ui/scripts/measure-workspace.mjs';
import {verifyMeasurementRegressions} from './verify-measurements.mjs';
const roots={current:resolve(process.env.DEMO_DOCS_ROOT||'docs'),baseline:resolve('.artifacts/v03-before/docs')};
const output=resolve(process.env.VERIFY_OUTPUT_DIR||'docs');
const fixturePath=resolve('scripts/fixtures/stillwork-workspace.json');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try{
    const parts=new URL(req.url,'http://localhost').pathname.split('/').filter(Boolean),version=parts.shift();
    if(!roots[version]){res.writeHead(404);res.end();return;}
    let file=resolve(roots[version],parts.join('/')||'index.html');
    if(!file.startsWith(roots[version]+'/')){res.writeHead(404);res.end();return;}
    if((await stat(file)).isDirectory())file=resolve(file,'index.html');
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(data);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--disable-dev-shm-usage']});
const result={generatedAt:new Date().toISOString(),browser:browser.version(),checks:[],observations:[]};
async function check(name,task){try{await task();result.checks.push({name,status:'passed'});console.log('PASS '+name);}catch(e){result.checks.push({name,status:'failed',detail:e.message});console.log('FAIL '+name+': '+e.message);}}

async function openWorkspace(page,scene,embed=true){
  await page.goto(base+'/current/demo/index.html?scene=inbox&mode=after');
  await page.locator('.app-shell').waitFor();
  await page.locator('.demo-options>summary').click();
  const chooser=page.waitForEvent('filechooser');await page.locator('#import-workspace').click();
  await(await chooser).setFiles(fixturePath);await page.locator('#confirm-notes-import').click();
  await page.goto(base+'/current/demo/index.html?scene='+scene+'&mode=after'+(embed?'&embed=1':''));
  await page.locator('.app-shell').waitFor();
}

try{
  await verifyMeasurementRegressions(browser,check);
  await check('auditor finds known failures and accepts readable text',async()=>{
    const page=await browser.newPage({viewport:{width:800,height:600}});
    await page.setContent('<body style="background:white;color:#182233"><p style="color:#999;font-size:10px">Too small and pale</p><p style="font-size:16px">Readable</p><button style="width:12px;height:12px;padding:0"></button></body>');
    const audit=await page.evaluate(auditInterface);
    for(const rule of ['small-text','text-contrast','target-size','control-name'])assert.ok(audit.findings.some(x=>x.rule===rule),rule);
    assert.ok(!audit.findings.some(x=>x.text==='Readable'));
    await page.setContent('<style>body{background:white;color:#182233}input,select,textarea{color:#eee;background:white;min-height:40px}input::placeholder{color:#eee;opacity:1}</style><label>Value<input id="value" value="Unreadable value"></label><label>Option<select id="option"><option>Unreadable option</option></select></label><label>Draft<textarea id="draft">Unreadable draft</textarea></label><label>Search<input id="placeholder" placeholder="Unreadable placeholder"></label><svg width="200" height="50"><text id="svg-text" x="1" y="20" fill="#eee">Unreadable chart label</text></svg>');
    const fields=await page.evaluate(auditInterface);
    for(const id of ['value','option','draft','placeholder','svg-text'])assert.ok(fields.findings.some(x=>x.selector==='#'+id&&x.rule==='text-contrast'),'Contrast on '+id);

    await page.close();
  });
  await check('collapsed disclosures exclude hidden content from audits and visible records',async()=>{
    const page=await browser.newPage({viewport:{width:800,height:600}});
    await page.setContent("<style>body{color:#182233;background:white;font:16px sans-serif}button{display:block;width:150px;height:44px;margin:4px}summary{font-size:16px}details{font-size:10px}#folded{color:#999;background:white;font-size:10px}</style><section id=\"workspace\"><button class=\"row\" id=\"outside\">Visible action</button><details id=\"closed\"><summary><span>More options</span></summary>Hidden raw copy<button class=\"row\" id=\"folded\">Hidden action</button><details open><summary>Nested options</summary><button class=\"row\" id=\"nested\">Nested action</button></details></details><details open><summary>Open options</summary><button class=\"row\" id=\"opened\">Open action</button></details></section>");
    const closed=await page.evaluate(auditInterface);
    const closedSpace=await page.evaluate(measureWorkspace,{workspace:'#workspace',records:'.row',text:'#outside'});
    assert.equal(closed.observed.controls,4);
    assert.equal(closedSpace.records.total,4);
    assert.equal(closedSpace.records.fullyVisible,2);
    assert.ok(!closed.findings.some(x=>['#closed','#folded','#nested'].includes(x.selector)));
    assert.ok(closed.observed.textNodes>=4,'Visible summaries remain inspected');
    await page.getByText('More options',{exact:true}).click();
    const opened=await page.evaluate(auditInterface);
    const openedSpace=await page.evaluate(measureWorkspace,{workspace:'#workspace',records:'.row',text:'#outside'});
    assert.equal(opened.observed.controls,7);
    assert.equal(openedSpace.records.fullyVisible,4);
    assert.ok(opened.findings.some(x=>x.selector==='#folded'&&x.rule==='text-contrast'));
    assert.ok(opened.findings.some(x=>x.selector==='#closed'&&x.text==='Hidden raw copy'));
    await page.getByText('More options',{exact:true}).click();
    assert.equal((await page.evaluate(auditInterface)).observed.controls,4);
    result.observations.push({fixture:'native-disclosure',closed,closedSpace,opened,openedSpace});
    await page.close();
  });
  await check('contrast and data readability across all demo scenes',async()=>{
    const failures=[];
    for(const viewport of [{width:1440,height:900},{width:390,height:640}]){
      for(const scene of ['inbox','editor','analytics']){
        const page=await browser.newPage({viewport});
        await page.goto(base+'/current/demo/index.html?scene='+scene+'&mode=after&embed=1');
        await page.locator('.app-shell').waitFor();
        const empty=await page.evaluate(auditInterface,{root:'.app-shell',minTextPx:12,targetPx:24});
        result.observations.push({scene,viewport,state:'empty',...empty});
        const emptyCore=empty.findings.filter(x=>['text-contrast','control-name','page-overflow'].includes(x.rule));
        if(emptyCore.length)failures.push({scene,viewport,state:'empty',findings:emptyCore});
        await openWorkspace(page,scene);
        await page.locator('.app-shell').waitFor();
        const report=await page.evaluate(auditInterface,{root:'.app-shell',minTextPx:12,targetPx:24});
        result.observations.push({scene,viewport,...report});
        const core = report.findings.filter(x=>['text-contrast','control-name','page-overflow'].includes(x.rule));
        if(core.length)failures.push({scene,viewport,findings:core});
        if(scene==='analytics'){
          const size=await page.locator('td').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
          assert.ok(size>=13,'data text '+size);
        }
        await page.close();
      }
    }
    assert.deepEqual(failures,[]);
  });

  await check('product collection and install share the phone header and remain in the first frame at true 2x text',async()=>{
    for(const width of [320,390])for(const two of [false,true]){
      const page=await browser.newPage({viewport:{width,height:420}});
      await page.goto(base+'/current/index.html');
      let fonts=[];
      if(two)fonts=await page.evaluate(()=>{
        const all=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
        const rows=all.map(e=>({e,tag:e.tagName,font:parseFloat(getComputedStyle(e).fontSize),line:getComputedStyle(e).lineHeight,appearance:getComputedStyle(e).appearance}));
        for(const r of rows){r.e.style.setProperty('font-size',r.font*2+'px','important');if(r.line!=='normal')r.e.style.setProperty('line-height',parseFloat(r.line)*2+'px','important');}
        return rows.map(({e,...r})=>({...r,actualFont:getComputedStyle(e).fontSize,actualLine:getComputedStyle(e).lineHeight,actualAppearance:getComputedStyle(e).appearance}));
      });
      const workLink=page.getByRole('link',{name:'The work',exact:true});
      const entry=await workLink.boundingBox();
      const install=await page.getByRole('button',{name:'Copy install command',exact:true}).boundingBox();
      for(const box of [entry,install])assert.ok(box&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=420&&box.height>=44);
      assert.ok(Math.abs((entry.y+entry.height/2)-(install.y+install.height/2))<8);
      if(two){assert.ok(fonts.some(r=>r.tag==='HTML'));assert.ok(fonts.every(r=>Math.abs(parseFloat(r.actualFont)-r.font*2)<.02));assert.ok(fonts.every(r=>r.actualAppearance===r.appearance));}
      result.observations.push({fixture:'first-frame-product-collection',viewport:{width,height:420},two,entry,install,fonts});
      await workLink.click();
      await page.waitForURL('**/work/');
      assert.ok(await page.getByRole('searchbox',{name:'Find a project',exact:true}).isVisible());
      await page.close();
    }
  });
  await check('mobile formatting controls keep 44px hit areas without overflow',async()=>{
    const page=await browser.newPage({viewport:{width:320,height:568}});
    await openWorkspace(page,'editor');
    await page.locator('[data-note]').first().click();
    await page.locator('.notes-data-menu > summary').click();
    const controls=[];
    for(const el of await page.locator('.document-tools .icon-btn,.outline-menu summary').all()){
      controls.push({label:await el.getAttribute('aria-label'),box:await el.boundingBox()});
    }
    result.observations.push({fixture:'mobile-formatting-controls',viewport:{width:320,height:568},controls});
    for(const {label,box} of controls){
      assert.ok(box&&box.width>=44&&box.height>=44&&box.x>=0&&box.x+box.width<=320,JSON.stringify({label,box}));
    }
    await page.close();
  });
}finally{
  await mkdir(output,{recursive:true});
  await writeFile(resolve(output,'quality-checks.json'),JSON.stringify(result,null,2)+'\n');
  await browser.close();await new Promise(ok=>server.close(ok));
}
console.log(JSON.stringify({passed:result.checks.filter(x=>x.status==='passed').length,failed:result.checks.filter(x=>x.status==='failed').length}));
process.exitCode=result.checks.some(x=>x.status==='failed')?1:0;
