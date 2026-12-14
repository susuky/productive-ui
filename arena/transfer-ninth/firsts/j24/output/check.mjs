import {session,sizes,api} from './harness.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {AxeBuilder} from '@axe-core/playwright'
const tag=process.argv[2]||'first'
await session(async open=>{
 const results=await Promise.allSettled(sizes.map(async (size,i)=>{await new Promise(r=>setTimeout(r,i*2400));
  const {page,context,action,id,go,shot,paste,text,width,height,phone,errors}=await open(size,size[0]===390)
  const cfg=page.locator('select')
  const btn=name=>page.getByRole('button',{name})
  const region=page.getByRole('region',{name:'SVG preview'})
  const expected=width===1440 ? api.replace('API              ','A<&> "Q"         '): api
  await paste(expected)
  const actual=await text()
  assert.equal(actual,expected)
  await go('export-button')
  await shot(tag+'-initial')
  await cfg.nth(1).selectOption('hash')
  const prep=expected.split('\n').map(r=>'# '+r)
  assert.deepEqual(await region.locator('text').allTextContents(),prep)
  const info=await region.evaluate(el=>{
   const svg=el.querySelector('svg')
   const r=svg.getBoundingClientRect()
   return [el.clientWidth,el.clientHeight,el.scrollWidth,el.scrollHeight,r.x,r.y,r.width,r.height,svg.viewBox.baseVal.width,svg.viewBox.baseVal.height]
  })
  console.log('preview',width,info)
  const [item]=await Promise.all([page.waitForEvent('download'),action(btn(/download SVG/))])
  const target=tag+'-download-'+width+'.svg'
  await item.saveAs(target)
  const xml=await readFile(target,'utf8')
  console.log('download',width,item.suggestedFilename(),xml.length,xml.slice(0,135),xml.slice(-340))
  const reader=await context.newPage()
  await reader.route(new URL(target,import.meta.url).href,route=>route.continue())
  await reader.goto(new URL(target,import.meta.url).href)
  await reader.evaluate(()=>document.fonts.ready)
  console.log(width,'reader',await reader.evaluate(()=>({document:document.documentElement.tagName,error:document.querySelector('parsererror')?.textContent?.slice(0,200),fonts:[...document.fonts].map(f=>[f.family,f.status]),bounds:document.querySelector('g')?.getBoundingClientRect().toJSON()})))
  for(const host of [page,reader]){
   const rows=await host.locator('svg text').evaluateAll(lines=>lines.map(line=>[line.getNumberOfChars(),getComputedStyle(line).whiteSpace,line.getStartPositionOfChar(0).x,line.getStartPositionOfChar(line.getNumberOfChars()-1).x]))
   console.log('paint',width,rows.slice(0,3))
   assert.deepEqual(rows.map(r=>r[0]),prep.map(r=>r.length))
   assert.ok(rows.every(r=>Math.abs(r[3]-(16+9*(r[0]-1)))<1))
  }
  if(width===1440)await reader.screenshot({path:tag+'-opened.png',clip:{x:0,y:0,width:265,height:300}})
  assert.deepEqual(await reader.locator('text').allTextContents(),prep)
  assert.equal(await reader.locator('script,image,foreignObject').count(),0)
  const selected=await reader.locator('text').nth(2).evaluate(n=>{n.selectSubString(4,3);return window.getSelection().toString()})
  assert.equal(selected,prep[2].slice(4,7))
  await reader.close()
  await action(btn('Text preview'))
  assert.equal(await id('export-text').textContent(),prep.join('\n'))
  await go('copy-to-clipboard')
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),prep.join('\n'))
  await action(btn('SVG preview'))
  await cfg.nth(0).selectOption('basic')
  await cfg.nth(1).selectOption('triple-quotes')
  const issues=await page.evaluate(auditInterface,{root:'[data-testid="export-dialog"]'})
  const axe=await new AxeBuilder({page}).include('[data-testid="export-dialog"]').analyze()
  console.log('export audit',width,JSON.stringify(issues.findings),JSON.stringify(axe.violations.map(({id,nodes})=>[id,nodes.map(n=>[n.target,n.html.slice(0,100)])])))
  await action(btn(/Zoom SVG/))
  console.log('zoom',width,await region.evaluate(el=>[el.clientWidth,el.clientHeight,el.scrollWidth,el.scrollHeight]))
  await action(btn(/Fit SVG/))
  await go('export-button')
  assert.equal(await text(),expected)
  await page.reload()
  await go('export-button')
  assert.equal(await cfg.nth(0).inputValue(),'basic')
  assert.equal(await cfg.nth(1).inputValue(),'triple-quotes')
  assert.equal(await text(),expected)
  assert.deepEqual(errors,[])
  await context.close()
  console.log(width,'PASS')
 }))
 for(const [i,r] of results.entries())if(r.status==='rejected'){console.log('failure',sizes[i],r.reason);process.exitCode=1}
})
