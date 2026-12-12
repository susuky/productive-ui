import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const original=JSON.parse(fs.readFileSync('app/mixtures.json'))
const file=new URL('../app/index.html',import.meta.url).href
const errors=[];
function watch(page){
 page.setDefaultTimeout(2500)
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
}
let b,ctx,p;
async function open(){
 ctx=await chromium.launchPersistentContext('checks/temporary-browser',{headless:true,offline:true,viewport:{width:1280,height:750},acceptDownloads:true})
 p=await ctx.newPage();watch(p);await p.goto(file)
}
const locate=(s)=>p.locator(s);
const value=async (s)=>locate(s).inputValue();
const click=async(s)=>locate(s).click();
const enter=async(s,v)=>{await locate(s).fill(String(v));await locate(s).press('Enter')};
const read=async(s)=>locate(s).innerText();
const match=async(s,r)=>assert.match(await read(s),r)
const comp='[data-index="2"][data-type=concentration]',vol='[data-index="2"][data-type=volume]',first='[data-index="0"][data-type=concentration]';
async function save(kind,name){
 await click('#files')
 const done=p.waitForEvent('download')
 await click('#'+kind)
 const dl=await done;
 const path='checks/'+name+'.'+kind;
 await dl.saveAs(path)
 const text=fs.readFileSync(path,'utf8');
 return kind==='json'?JSON.parse(text):text
}
async function load(input){
 await click('#files')
 const picker=p.waitForEvent('filechooser')
 await click('#load')
 const f=await picker
 await f.setFiles(input)
 await p.waitForTimeout(80)
}
async function fresh(width=390){
 const c=await b.newContext({offline:true,viewport:{width,height:600},hasTouch:true});
 p=await c.newPage();watch(p);await p.goto(file);
}
async function mobile(){
 await p.setViewportSize({width:320,height:525});
 await locate(comp).evaluate(e=>e.scrollIntoView({block:'center'}));
 await locate(comp).tap({position:{x:5,y:14}});
 assert.ok(await locate(comp).evaluate(e=>e===document.activeElement))
 await locate(comp).fill('5');
 await match('#mini',/66.50 mL short/);
 await locate('#quickUndo').tap()
 assert.equal(await value(comp),'0.5');
 await locate('article').last().locator('label').last().tap({position:{x:10,y:5}})
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.type),'volume');
 await p.keyboard.press('Escape')
 await locate('article').last().locator('.identity').tap();
 await locate('#fields textarea').fill('New note');
 await locate('#confirm').tap()
 await match('article:last-child .identity',/New note/)
 await p.reload();
 await match('article:last-child .identity',/New note/)
 await click('#undo')
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),320)
 console.log('PASS 320px touch inner edge, label, sticky stock, note edit, reload, undo')
}
try{
 await open()
 await match('#reading b',/^19\.90$/)
 await match('#totals',/490.00.*|490.00/)
 assert.deepEqual(await save('json','seed'),original)
 await enter(comp,5)
 await match('#reading b',/^66\.50$/)
 await match('#reading span',/short/)
 await match('article:nth-child(3) .stockValue',/96.00/)
 assert.equal(await value(first),'2.5');
 await ctx.close()
 await open()
 assert.equal(await value(comp),'5')
 await click('#undo')
 assert.equal(await value(comp),'0.5')
 await p.reload()
 assert.deepEqual(await save('json','undo'),original)
 console.log('PASS initial data, duplicate identities, shortfall and undo through offline browser restart')
 await enter(comp,0)
 await match('article:nth-child(3) .stockValue',/^0.00/)
 await match('article:nth-child(3) .waterValue',/240.00/)
 await enter(comp,12.5)
 await match('article:nth-child(3) .stockValue',/^240.00/)
 await match('article:nth-child(3) .waterValue',/^0.00/)
 for(const [s,v] of [[comp,'13'],[comp,'-1'],[vol,'0'],[vol,''],['[data-type=strength]','0'],['[data-type=strength]','8'],['[data-type=available]','-2']]){
  await locate(s).fill(v)
  assert.equal(await locate(s).getAttribute('aria-invalid'),'true')
  await match('#reading',/Check entries/)
  await p.keyboard.press('Escape')
 }
 await locate(comp).focus();await p.keyboard.press('Control+a');await p.keyboard.type('18');
 await p.reload()
 assert.equal(await value(comp),'12.5')
 await click('#undo');await click('#undo')
 assert.deepEqual(await save('json','validation'),original)
 await enter('[data-type=strength]',25)
 await match('#reading b',/^69.95$/)
 await enter('[data-type=available]',0)
 await match('#reading b',/^50.05$/)
 await p.keyboard.press('Control+z')
 await click('#undo')
 assert.equal(await value('[data-type=strength]'),'12.5')
 await enter('[data-type=available]','100.10')
 await match('#reading b',/^0.00$/)
 await match('#reading span',/left/)
 await enter('[data-type=available]','100.0999')
 await match('#reading b',/^<0.01$/)
 await match('#reading span',/short/)
 await click('#undo');await click('#undo')
 console.log('PASS zero, stock bound, invalid entries, invalid type rollback, whole-plan keyboard undo, exact and tiny shortages')
 await enter(comp,'3.123456789')
 await enter(vol,'14.303057')
 await p.reload()
 assert.equal(await value(vol),'14.303057')
 assert.equal(await value(comp),'3.123456789')
 await click('#add')
 await locate('#fields input').first().fill('Blue wash')
 await locate('#fields [data-type=concentration]').fill('6.25')
 await locate('#fields [data-type=volume]').fill('2.01')
 await locate('#fields textarea').fill('É, "藍"\nLine two')
 await match('#preview',/1.01 mL stock/)
 await click('#confirm')
 await p.reload()
 const native=await save('json','workshop');
 assert.equal(native.mixtures[4].note,'É, "藍"\nLine two')
 assert.equal(native.mixtures[2].concentration,3.123456789)
 assert.equal(native.mixtures[2].volume,14.303057)
 for(const i of [0,1,3])assert.deepEqual(native.mixtures[i],original.mixtures[i])
 assert.equal(native.notes,original.notes)
 const csv=await save('csv','items')
 assert.ok(csv.includes('"É, ""藍""\nLine two"'))
 assert.ok(csv.includes('"3.123456789","14.303057"'))
 assert.ok(csv.includes('"1.01","1.01"'))
 await ctx.close()
 console.log('PASS precise inputs after reload, half-cent rounding, add, Unicode quotes and multiline CSV, JSON originals and untouched neighbours')
 b=await chromium.launch();
 await fresh()
 await load('checks/workshop.json')
 await p.reload()
 assert.deepEqual(await save('json','transferred'),native)
 await enter(comp,'1.4321')
 const revised=await save('json','revised')
 await fresh(320)
 await load('checks/revised.json')
 assert.deepEqual(await save('json','revised-copy'),revised)
 await click('#undo')
 assert.deepEqual(await save('json','restored'),original)
 await load({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"title":')})
 await match('#error',/Import failed/)
 const bad=structuredClone(native);bad.mixtures[0].volume=0
 await load({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))})
 await match('#error',/Volume must be above/)
 assert.deepEqual(await save('json','post-invalid'),original)
 console.log('PASS JSON continued across two independent offline contexts, undo import, invalid and malformed JSON rejected')
 await mobile()
 for(let i=0;i<4;i++)await locate('.remove').first().click()
 await p.reload()
 assert.equal(await locate('article').count(),0)
 await match('#reading b',/^120.00$/)
 const empty=await save('json','empty')
 assert.deepEqual(empty.mixtures,[])
 await click('#undo')
 assert.equal(await locate('article').count(),1)
 await p.reload()
 await match('article .identity',/Middle blue/)
 await load('checks/empty.json')
 await click('#add')
 await locate('#fields input').first().fill('Return')
 await locate('#fields [data-type=concentration]').fill('0')
 await locate('#fields [data-type=volume]').fill('5')
 await click('#confirm')
 await match('article .waterValue',/5.00/)
 console.log('PASS delete all, empty offline return, Undo restored row, import empty and add')
 await fresh()
 await p.evaluate(()=>{window.oldSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('forced write failure')}})
 await enter(vol,15.325)
 await match('#saved',/Unsaved/)
 assert.ok(await locate('#retry').isVisible())
 assert.equal((await save('json','unsaved')).mixtures[2].volume,15.325)
 await p.evaluate(()=>Storage.prototype.setItem=window.oldSet)
 await click('#retry')
 await p.reload()
 assert.equal(await value(vol),'15.325')
 assert.deepEqual(errors,[])
 console.log('PASS forced local write failure, export in-memory state, retry and reload, no page errors or external requests')
}finally{
 if(ctx)await ctx.close()
 if(b)await b.close()
 fs.rmSync('checks/temporary-browser',{force:true,recursive:true})
}
