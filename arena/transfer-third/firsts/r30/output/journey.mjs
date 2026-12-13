import {run} from './env.mjs'
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const dir='output/'+process.argv[2]
await mkdir(dir,{recursive:true})
const sample=JSON.parse(await readFile('input/samples/bookmobile.json','utf8'))
const eastPath=['branches',0,'stops',0,'books',0,'copies']
const westPath=['branches',1,'stops',1,'books',1,'copies']
const east='週四借出一本，留兩本。'
const west='西區先留兩本，週五再取。\n聯絡王老師 📚'
async function snap(p,name){await p.screenshot({path:dir+'/'+name+'.png'})}
async function press(p,id) {
  const item=p.locator(id)
  if (!await item.isVisible()) await item.locator('xpath=ancestor::div[@class="tools"]/button[1]').click()
  await item.click()
}
async function save(p,id,name){
  const d=p.waitForEvent('download')
  await press(p,id)
  const file=await d
  await file.saveAs(dir+'/'+name)
  console.log('download',name,file.suggestedFilename())
  return JSON.parse(await readFile(dir+'/'+name,'utf8'))
}
async function load(p,id,name){
  const picker=p.waitForEvent('filechooser')
  await press(p,id)
  await (await picker).setFiles(dir+'/'+name)
  await p.waitForTimeout(180)
}
async function check(p,path,value,note){
  const state=await p.evaluate(()=>{
    const box=el=>{const b=el?.getBoundingClientRect();return b&&[b.left,b.top,b.right,b.bottom]}
    const q=s=>document.querySelector(s)
    return {path:q('#path').textContent,row:q('tr.marked-now')?.node.getPath(),tree:box(q('div.jsoneditor-tree')),cell:box(q('.marked-now .jsoneditor-value')),note:box(q('#note')),field:q('#field').textContent,value:q('#value').textContent,noteValue:q('#note').value,screen:[innerWidth,innerHeight],width:document.body.scrollWidth}
  })
  console.log(state)
  assert.deepEqual(state.row,path)
  assert.equal(state.value,value)
  assert.equal(state.noteValue,note)
  assert.equal(state.width,state.screen[0])
  assert(state.cell[1]>=state.tree[1]&&state.cell[3]<=state.tree[3])
  if(note)assert(state.note[3]<=state.screen[1])
}
await run(async open=>{
let p=await open(1280,800)
try {
await snap(p,'desktop-start')
const fields=p.locator('.jsoneditor-field').getByText('copies',{exact:true})
const copies=p.locator('.jsoneditor-field').filter({hasText:/^copies$/})
const value=field=>field.locator('xpath=ancestor::table[1]').locator('.jsoneditor-value')
console.log('copies',await copies.count())
await copies.first().click()
await p.locator('#toggle').click()
await p.locator('#note').fill(east)
await copies.last().click()
await p.locator('#toggle').click()
await p.locator('#note').fill('西區留書')
await p.locator('#note').fill(west)
await value(copies.last()).fill('7')
await p.keyboard.press('Tab')
await p.waitForTimeout(400)
await snap(p,'desktop-edited')
await p.locator('.jsoneditor-undo').click()
assert.equal(await value(copies.last()).textContent(),'2')
await p.locator('.jsoneditor-redo').click()
assert.equal(await value(copies.last()).textContent(),'7')
console.log('native undo and redo passed')
await p.locator('.jsoneditor-collapse-all').click()
await p.locator('#list .entry').first().click()
await check(p,eastPath,'3',east)
await p.locator('#list .entry').last().click()
await snap(p,'desktop-selected')
await check(p,westPath,'7',west)
const plain=await save(p,'#download','plain.json')
sample.branches[1].stops[1].books[1].copies=7
assert.deepEqual(plain,sample)
const work=await save(p,'#exportWork','desktop.work.json')
assert.deepEqual(work.document,sample)
assert.deepEqual(work.bookmarks,[{path:eastPath,note:east},{path:westPath,note:west}])
assert.deepEqual(work.selectedPath,westPath)
for(const [w,h] of [[390,720],[320,510]]){
  p=await open(w,h,true)
  await snap(p,'phone-'+w+'-start')
  await load(p,'#importWork','desktop.work.json')
  await snap(p,'phone-'+w+'-received')
  await check(p,westPath,'7',west)
  await p.locator('#listSwitch').tap()
  await snap(p,'phone-'+w+'-list')
  await p.locator('#list .entry').first().tap()
  await check(p,eastPath,'3',east)
  await p.locator('#listSwitch').tap()
  await p.locator('#list .entry').last().tap()
  await check(p,westPath,'7',west)
}
await p.locator('#note').fill('手機更新 📖')
await p.locator('.marked-now .jsoneditor-value').fill('9')
await p.locator('#note').tap()
await p.waitForTimeout(350)
await snap(p,'phone-updated')
const mobile=await save(p,'#exportWork','mobile.work.json')
sample.branches[1].stops[1].books[1].copies=9
assert.deepEqual(mobile.document,sample)
assert.deepEqual(mobile.bookmarks,[{path:eastPath,note:east},{path:westPath,note:'手機更新 📖'}])
p=await open(1120,690)
await load(p,'#importWork','mobile.work.json')
await snap(p,'desktop-return')
await check(p,westPath,'9','手機更新 📖')
await p.locator('#toggle').click()
assert.equal(await p.locator('#list button').count(),1)
await p.locator('#restore').click()
await check(p,westPath,'9','手機更新 📖')
await p.locator('#toggle').click()
const reduced=await save(p,'#exportWork','reduced.work.json')
assert.deepEqual(reduced.bookmarks,[{path:eastPath,note:east}])
const raw=await save(p,'#download','roundtrip.json')
assert.deepEqual(raw,sample)
console.log('PASS independent transfer and removal')
} catch(e) {
  await snap(p,'failure')
  await writeFile(dir+'/failure.txt',e.stack)
  throw e
}
})
