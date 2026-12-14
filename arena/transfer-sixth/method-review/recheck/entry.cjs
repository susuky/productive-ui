const {launch,product,sizes}=require('../../private/browser.cjs')
const fs=require('node:fs')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch()
 const graph='../../inputs/graph-notes/product'
 const dot=fs.readFileSync('../../private/visual-inputs/graph-review.dot','utf8')
 const output={errors:[],outsideBlocked:[]}
 const ready=async env=>env.page.waitForFunction(()=>document.querySelectorAll('#review svg g.node').length===7)
 try{
  const source=await product(browser,graph,sizes[0],output.errors,null,'http://product.test/?engine=neato#'+encodeURIComponent(dot))
  await ready(source)
  output.desktop=await source.viewport()
  source.page.on('requestfailed',request=>output.outsideBlocked.push(new URL(request.url()).origin))
  await source.act('#share')
  await source.page.locator('#shareurl').waitFor()
  const link=await source.page.locator('#shareurl').inputValue()
  assert(new URL(link).searchParams.has('compressed'))
  assert.deepEqual(output.outsideBlocked,['https://api.allorigins.win'])
  const receiver=await product(browser,graph,sizes[2],output.errors,null,link)
  await ready(receiver)
  output.received=await receiver.viewport()
  output.engine=await receiver.page.locator('#engine select').inputValue()
  output.nodes=await receiver.page.locator('#review svg g.node > title').allTextContents()
  output.edges=await receiver.page.locator('#review svg g.edge > title').allTextContents()
  output.dotExact=decodeURIComponent(new URL(receiver.page.url()).hash.slice(1))===dot
  assert(output.dotExact);assert.equal(output.engine,'neato');assert.equal(output.edges.length,9)
  assert.equal(output.received.innerWidth,980);assert.equal(output.received.devicePixelRatio,1)
  assert.equal(output.errors.length,0)
  console.log(JSON.stringify(output,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
