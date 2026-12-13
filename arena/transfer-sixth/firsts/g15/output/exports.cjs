const assert=require('node:assert/strict')
const prefix=process.argv[2]||'exports'
const dest=s=>'output/'+prefix+s
const wait=p=>p.waitForTimeout(400)
require('./browser.cjs')(async({open,fs,example,url,browser})=>{
const p=await open()
await p.locator('#editor').click();await p.keyboard.press('Control+End')
await p.keyboard.insertText('// keep\n');await wait(p)
await p.locator('g.node[data-id=check_west]').click();await p.fill('#note','West only\nprivate')
for(const format of ['svg','png','json','xdot','plain','ps','raw']){
if(format==='raw'){
await p.selectOption('#format select','svg');await wait(p);await p.check('#raw input')
}else await p.selectOption('#format select',format)
await wait(p)
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#download')])
const file=dest('-'+format+'-'+dl.suggestedFilename())
await dl.saveAs(file)
const data=fs.readFileSync(file)
const content=data.toString()
console.log(format,file,data.length)
assert(!content.includes('West only')); assert(!content.includes('data-relation'))
if(format==='svg'||format==='raw'){
const page=await browser.newPage()
const info=await page.evaluate(content=>{
const d=new DOMParser().parseFromString(content,'image/svg+xml');
return {nodes:[...d.querySelectorAll('g.node>title')].map(n=>n.textContent),edges:d.querySelectorAll('g.edge').length,labels:d.querySelectorAll('g.node text').length}
},content)
console.log(info)
assert.deepEqual(info,{nodes:['intake','check_east','check_west','records','publish'],edges:5,labels:5})
await page.close()
}
if(format==='json'){
const obj=JSON.parse(content);assert.equal(obj.objects.length,5);assert.deepEqual(obj.edges.map(e=>[e.tail,e.head]),[[0,1],[0,2],[1,3],[2,3],[3,4]])
}
if(format==='xdot'){assert.match(content,/check_west -> records/);assert.match(content,/_draw_/)}
if(format==='plain'){assert.match(content,/edge check_east records/);assert.match(content,/node publish/)}
if(format==='ps'){assert.match(content,/^%!PS/);assert.match(content,/Publish/)}
if(format==='png'){
const page=await browser.newPage()
const dimensions=await page.evaluate(async encoded=>{const img=new Image();img.src='data:image/png;base64,'+encoded;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;return [img.naturalWidth,img.naturalHeight,pixels.filter((v,i)=>i%4===0&&v<60).length]},data.toString('base64'))
console.log('PNG decoded',dimensions);assert(dimensions[0]>200&&dimensions[1]>90&&dimensions[2]>100)
await page.close()
}
if(format!=='png'&&format!=='svg')assert.equal(await p.textContent('#text'),content)
}
await p.click('#return');await wait(p)
assert.equal(await p.inputValue('#note'),'West only\nprivate')
console.log('PASS all downloads and note after raw/return')
await p.click('#find');await p.waitForSelector('.ace_search_field');await p.locator('.ace_search_field').first().fill('publish');await p.keyboard.press('Enter');await p.keyboard.press('Escape')
console.log('search selection',await p.evaluate(()=>GraphvizOnline.editor.getSelectedText()))
await p.click('#editor');await p.keyboard.press('Control+,');await p.waitForSelector('#ace_settingsmenu')
console.log('settings',await p.locator('#ace_settingsmenu select').count())
await p.selectOption('#ace_settingsmenu select[id="-theme"]','ace/theme/clouds')
await p.click('.dismiss')
await p.waitForTimeout(300)
console.log('settings hidden',await p.locator('#ace_settingsmenu').isHidden(),'theme',await p.evaluate(()=>GraphvizOnline.editor.getTheme()))
assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getTheme()),'ace/theme/clouds')
await p.locator('#editor').click();await p.keyboard.press('Control+a');await p.keyboard.insertText('digraph { a -> }')
await wait(p)
assert(await p.isVisible('#error'));console.log('syntax error:',await p.textContent('#error'))
await p.screenshot({path:dest('-error.png')})
await p.keyboard.press('Control+z');await wait(p)
assert.equal(await p.inputValue('#note'),'West only\nprivate');assert(await p.isHidden('#error'))
console.log('PASS syntax recovery and native undo')
const custom='digraph G { subgraph cluster_a { "a->b" -> "b:c"[id="abc"]; "a->b" [id="hello",label="X"]; "a->b" -> "d":e; "b:c" -> "d":w; "b:c" [label="X"]; } "d" -> "a->b"; "d"->"d"; }'
await p.keyboard.press('Control+a');await p.keyboard.insertText(custom);await wait(p)
await p.locator('g.node[data-id="a->b"]').click()
assert.deepEqual(await p.locator('#out-list button').evaluateAll(bs=>bs.map(n=>n.dataset.id)),['b:c','d'])
assert.deepEqual(await p.locator('#in-list button').evaluateAll(bs=>bs.map(n=>n.dataset.id)),['d'])
await p.fill('#note','ID with arrow')
await p.click('#out-list button[data-id=d]')
assert.equal(await p.locator('#in-list button').count(),3)
await p.selectOption('#engine select','neato');await wait(p)
await p.click('#out-list button[data-id="a->b"]')
assert.equal(await p.inputValue('#note'),'ID with arrow')
console.log('PASS actual Graphviz quoted IDs, subgraphs, ports, self-loop, custom SVG ID and engine change')
})
