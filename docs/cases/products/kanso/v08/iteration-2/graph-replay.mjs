import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { build } from 'esbuild';
const out = new URL('./', import.meta.url).pathname;
const compiled = await build({entryPoints:['src/lib/connectedGraphLayout.ts'],bundle:true,write:false,format:'esm'});
const {connectedGraphLayout} = await import('data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].text).toString('base64'));
const ids = Array.from({length:12},(_,i)=>String(i).padStart(2,'0'));
const groups = ids.map(id=>({id,members:[id]}));
const chain = ids.slice(1).map((id,i)=>({source:ids[i],target:id}));
const cases = {
  chain, star: ids.slice(1).map(id=>({source:'00',target:id})),
  cycle:[...chain,{source:'11',target:'00'}],
  disconnected:[...chain.slice(0,3),...chain.slice(5,8)],
};
const layoutChecks=[];
for(const [name,edges] of Object.entries(cases)) {
  const result=connectedGraphLayout(groups,edges,1200,false);
  assert.equal(result.size,12);
  for(const [id,p] of result) {
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));
    for(const [other,q] of result) if(id!==other) assert.ok(Math.abs(p.x-q.x)>=192-0.1 || Math.abs(p.y-q.y)>=84-0.1, name+' overlapping '+id+'/'+other);
  }
  assert.deepEqual([...result],[...connectedGraphLayout(groups,edges,1200,false)]);
  layoutChecks.push({name,nodes:result.size,overlaps:0,stable:true});
}
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
const errors=[],captures=[];
try {
  for(const [phase,base] of [['before',process.env.KANSO_BEFORE||'http://127.0.0.1:4330'],['after',process.env.KANSO_AFTER||'http://127.0.0.1:5200']]) {
    for(const [name,viewport] of [['desktop',{width:1440,height:960}],['phone',{width:390,height:640}]]) {
      const context=await browser.newContext({viewport,reducedMotion:'reduce'});
      const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base+'/?view=graph');
      await page.locator('.react-flow__node').first().waitFor();
      await page.waitForTimeout(1000);
      await page.screenshot({path:out+'graph-'+phase+'-'+name+'.png'});
      captures.push({phase,name,...await page.evaluate(()=>({
        nodes:document.querySelectorAll('.react-flow__node').length,
        edges:document.querySelectorAll('.react-flow__edge').length,
        overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
        nodesBounds:[...document.querySelectorAll('.react-flow__node')].map(n=>({id:n.dataset.id,x:n.getBoundingClientRect().x,y:n.getBoundingClientRect().y,width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height}))
      }))});
      await page.goto(base+'/?view=graph&root=v08-attention&depth=1&note=v08-attention');
      await page.locator('.ks-graph-neighbors').waitFor();
      await page.waitForTimeout(900);
      await page.screenshot({path:out+'graph-local-'+phase+'-'+name+'.png'});
      captures.push({phase,name,local:true,...await page.evaluate(()=>({
        nodes:document.querySelectorAll('.react-flow__node').length,
        edges:document.querySelectorAll('.react-flow__edge').length,
        asideTop:document.querySelector('.ks-graph-neighbors').getBoundingClientRect().top,
        overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)
      }))});
      await context.close();
    }
  }
  const context=await browser.newContext({viewport:{width:1440,height:960},reducedMotion:'reduce'});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  const base=process.env.KANSO_AFTER||'http://127.0.0.1:5200';
  const scope=JSON.stringify(['global','',0,[]]);
  const original=await (await context.request.get(base+'/api/graph/layout?scope='+encodeURIComponent(scope))).json();
  await page.goto(base+'/?view=graph');
  const node=page.locator('.react-flow__node[data-id="v08-attention"]');
  await node.waitFor();await page.waitForTimeout(700);
  const initial=await node.evaluate(n=>n.style.transform);
  const box=await node.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height-8);
  await page.mouse.down();await page.mouse.move(box.x+box.width/2+70,box.y+box.height+32,{steps:12});await page.mouse.up();
  await page.waitForTimeout(700);
  const moved=await node.evaluate(n=>n.style.transform);assert.notEqual(moved,initial);
  await page.reload();await node.waitFor();await page.waitForTimeout(700);
  assert.equal(await node.evaluate(n=>n.style.transform),moved);
  await page.getByRole('button',{name:'重設圖譜排列',exact:true}).click();
  await page.waitForTimeout(700);
  assert.equal(await node.evaluate(n=>n.style.transform),initial);
  await page.reload();await node.waitFor();await page.waitForTimeout(700);
  assert.equal(await node.evaluate(n=>n.style.transform),initial);
  if(Object.keys(original.positions||{}).length) await context.request.patch(base+'/api/graph/layout',{data:{scope,positions:original.positions}});
  await context.close();
  assert.deepEqual(errors,[]);
  await fs.writeFile(out+'graph-results.json',JSON.stringify({layoutChecks,captures,dragReload:true,resetReload:true,pageErrors:errors},null,2));
  console.log(JSON.stringify({layoutChecks:layoutChecks.length,captures:captures.length,dragReload:true,resetReload:true,pageErrors:errors}));
} finally {await browser.close();}
