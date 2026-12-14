import {run} from './browse.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
const tag=process.argv[2]||'main'
const src=JSON.parse(await readFile('input/inputs/breakwater.json','utf8'))
const dusk=JSON.parse(await readFile('input/inputs/dusk.json','utf8'))
await run(async open=>{
for(const [w,h] of [[1440,900],[320,480],[390,640]]){
 const phone=w<700, p=await open(w,h)
 const q=s=>p.locator(s)
 const act=async(a,i)=>q('[data-action="'+a+'"]'+(i!=null?'[data-i="'+i+'"]':'')+':visible')[phone?'tap':'click']()
 const choose=async c=>q('[data-code="'+c+'"]')[phone?'tap':'click']()
 const out=async()=>{
  if(phone)await act('share')
  const d=p.waitForEvent('download')
  await act('export')
  const path='output/'+tag+w+'.json'
  await (await d).saveAs(path)
  return JSON.parse(await readFile(path,'utf8'))
 }
 const set=async(k,n,i)=>{
   const inp=q('[data-k="'+k+'"]'+(i==null?'':'[data-i="'+i+'"]'))
   await inp.fill(String(n));await inp.press('Enter')
 }
 try{
  await q('li').first().waitFor()
  assert.deepEqual(await out(),src)
  const read=async()=>q('#metrics').innerText()
  const stock=async()=>q('#inventory').textContent()
  console.log(w,await read(),await stock())
  assert.ok((await stock()).includes('3.20 m short'))
  if(!phone){
    await q('[data-action="plus"][data-i="0"]').focus()
    await p.keyboard.press('Enter')
    await p.keyboard.press('Control+z')
    await p.keyboard.press('Control+Shift+z')
    assert.equal((await out()).stripes[0].ends,15)
    await act('undo')
    console.log('Keyboard undo & redo pass')
  }
  await act('one')
  await act('lot',1)
  await choose('I09')
  await act('plus',1)
  await act('undo')
  await p.reload()
  await act('redo')
  const edited=structuredClone(src)
  edited.stripes[1]={yarn:'I09',ends:13}
  assert.deepEqual(await out(),edited)
  console.log('Reload + redo pass')
  await act('options',1);await act('duplicate')
  await act('options',2);await act('lower')
  await act('options',3);await act('trash')
  assert.deepEqual(await out(),edited)
  await act('add')
  await choose('S08')
  await q('#addEnds').fill('7')
  await q('#newStripe button')[phone?'tap':'click']()
  edited.stripes.push({yarn:'S08',ends:7})
  assert.deepEqual(await out(),edited)
  console.log('Duplicate/move/delete/add pass')
  await act('setup')
  for(const [key,n] of Object.entries({name:'June sample',pieces:2,clothCm:12.5,takeUpPct:8,loomCm:15,gapCm:3,endsPerCm:6.25,repeat:3})){
    await set(key,n)
    edited[key]=n
  }
  await p.reload()
  assert.deepEqual(await out(),edited)
  console.log('Settings preserved',await read())
  await act('plans')
  await act('open',1)
  assert.deepEqual(await out(),dusk)
  assert.ok((await stock()).includes('3.60 m short'))
  console.log('Dusk',await read(),await stock())
  if(phone)await act('share')
  await act('sheet')
  assert.ok((await q('.sheet').innerText()).includes('3.60 m'))
  if(!phone){
    await p.pdf({path:'output/'+tag+'.pdf',format:'A4'})
    await q('dialog').screenshot({path:'output/'+tag+'sheet.png'})
  }
  await act('close')
  await q('#file').setInputFiles({name:'wrong.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...dusk,repeat:0}))})
  await q('.problem').waitFor()
  console.log('Import rejected:',await q('.problem').innerText())
  await act('close')
  await q('#file').setInputFiles({name:'copy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(edited))})
  await p.waitForFunction(()=>document.querySelector('#planName').textContent==='June sample')
  assert.deepEqual(await out(),edited)
  await set('ends',0,1)
  await q('#bad').waitFor()
  await act('discard')
  assert.deepEqual(await out(),edited)
  console.log('PASS',w)
 }catch(e){
  console.log(w,'FAIL',e.stack);await p.screenshot({path:'output/'+tag+w+'fail.png'})
 }
}
})
