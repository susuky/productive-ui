import {run,shot,input,tap,choose,row,assert,writeFile,report} from './driver.mjs'
import {readFile} from 'node:fs/promises'
const original=JSON.parse(await readFile('input/ledger.json','utf-8'))
const prefix=process.argv[2] || 'first'
const results=[]
const record=text=>{results.push(text);console.log('✓',text)}
const text=(p,q)=>p.locator(q).textContent()
const shotAt=(p,n)=>shot(p,prefix+'-'+n)
const checkN=async(p,n)=>assert.equal(await text(p,'#count'),String(n))
async function tab(p,q) {
  for(let i=0;i<36;i++) {
    if(await p.evaluate(s=>document.activeElement?.matches(s),q))return
    await p.keyboard.press('Tab')
  }
  throw Error('Tab did not reach '+q+' from '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,150)))
}
async function hit(p,q) {
  if(p.viewportSize().width<800) return tap(p,q)
  await tab(p,q);await p.keyboard.press('Enter')
}
async function field(p,q,s) {
  await tab(p,q)
  await p.keyboard.press('Control+a');await p.keyboard.press('Backspace')
  await p.keyboard.type(s)
}
async function pick(p,side,id) {
  await field(p,'#'+side+'Search',id)
  assert.equal(await p.locator('#'+side+'List .row').count(),1)
  await p.keyboard.press('Enter')
  assert.equal(await p.locator(row(id)).getAttribute('aria-pressed'),'true')
}
async function post(p,s) {
  await field(p,'#amount',s)
  await p.keyboard.press('Enter')
}
const filePath=(name,ext)=>'output/'+prefix+'-'+name+'.'+ext
async function getFile(p,name,ext) {
  await hit(p,'#files')
  const wait=p.waitForEvent('download')
  await hit(p,ext==='json'?'#download':'#csv')
  const download=await wait
  assert.ok(download.suggestedFilename().endsWith('.'+ext))
  const path=filePath(name,ext)
  await download.saveAs(path)
  const contents=await readFile(path,'utf8')
  return ext==='json'?JSON.parse(contents):contents
}
async function importFile(p,file) {
  await hit(p,'#files')
  const wait=p.waitForEvent('filechooser')
  await hit(p,'#open')
  const chooser=await wait;await chooser.setFiles(file)
}
function verify(b,expected) {
  for (const [k,v] of Object.entries(original)) if(!['allocations','history'].includes(k))assert.deepEqual(b[k],v)
  assert.deepEqual(b.allocations,expected)
}
const alloc=(r,i,amountCents)=>({receiptId:'PAY-'+r,invoiceId:'INV-'+i,amountCents})
const expected=[alloc(903,2402,2511),alloc(903,2403,17489),alloc(905,2403,6000),alloc(902,2402,14989),alloc(902,2403,2511)]
async function desktop(p) {
  await shotAt(p,'desktop-start')
  await post(p,'1');await checkN(p,0)
  assert.match(await text(p,'#notice'),/receipt/)
  await pick(p,'receipt','PAY-903');await post(p,'1');await checkN(p,0);assert.match(await text(p,'#notice'),/invoice/)
  await field(p,'#invoiceSearch','Ari Lee')
  const ari=await p.locator('#invoiceList .row').allTextContents()
  assert.equal(ari.length,2)
  assert.match(ari[0],/Print edition.*INV-2402/);assert.match(ari[1],/Workshop.*INV-2403/)
  await p.keyboard.press('ArrowDown');await p.keyboard.press('Space')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'amount')
  record('Keyboard only · incomplete pair refused, Ari Lee projects both shown, arrow and Space enter amount')
  for (const value of ['0','-0.02','','0.001','3.','1e2','175.01','9999999999999999999999']) {
    await post(p,value)
    await checkN(p,0)
    assert.equal(await p.locator('#amount').getAttribute('aria-invalid'),'true')
    assert.equal(await p.locator('#amount').inputValue(),value)
  }
  const none=await getFile(p,'empty','json');verify(none,[]);assert.deepEqual(none.history,[])
  record('Zero, negative, blank, sub-cent, incomplete decimal, exponent, invoice overpayment and large amount preserved both records and zero history')
  await field(p,'#amount','25.11')
  await field(p,'#receiptSearch','no result')
  await field(p,'#invoiceSearch','none')
  assert.equal(await p.locator('.row').count(),0)
  assert.equal(await p.locator('#amount').inputValue(),'25.11')
  await shotAt(p,'draft-filtered')
  await hit(p,'#allocate');await checkN(p,1)
  assert.match(await text(p,'#from'),/174.89/);assert.match(await text(p,'#to'),/149.89/)
  await field(p,'#receiptSearch','')
  await field(p,'#invoiceSearch','')
  await shotAt(p,'first-allocation')
  await pick(p,'invoice','INV-2403')
  await post(p,'174.90');await checkN(p,1);assert.match(await text(p,'#notice'),/174.89/)
  await post(p,'174.89');await checkN(p,2);assert.match(await text(p,'#to'),/85.11/)
  await post(p,'0.01');await checkN(p,2)
  await pick(p,'receipt','PAY-905')
  await post(p,'60.00');await checkN(p,3)
  assert.match(await text(p,'#to'),/25.11/)
  await pick(p,'receipt','PAY-902')
  await pick(p,'invoice','INV-2402')
  await post(p,'149.89');await checkN(p,4)
  await pick(p,'invoice','INV-2403')
  await post(p,'25.11');await checkN(p,5)
  record('Filtered-out draft kept, receipt cap enforced to one cent, 5 allocations split and combined across 3 receipts and 2 invoices')
  await p.reload();await p.waitForSelector('#undo:enabled')
  await hit(p,'#undo');await checkN(p,4)
  assert.match(await text(p,'#from'),/25.11/);assert.match(await text(p,'#to'),/25.11/)
  await p.reload();await p.waitForSelector('#redo:enabled')
  await hit(p,'#redo');await checkN(p,5)
  record('Reload → Undo → reload → Redo, both exact balances restored')
  await field(p,'#receiptSearch','')
  await tab(p,'#receiptStatus');await p.keyboard.press('End')
  await field(p,'#invoiceSearch','')
  await tab(p,'#invoiceStatus');await p.keyboard.press('End')
  assert.equal(await p.locator('#receiptList .row').count(),3)
  assert.equal(await p.locator('#invoiceList .row').count(),2)
  await shotAt(p,'fully-filtered')
  await field(p,'#receiptSearch','902');await field(p,'#invoiceSearch','2403')
  const csv=await getFile(p,'allocations','csv')
  assert.deepEqual(csv.trim().split(/\r?\n/),['receiptId,invoiceId,amountCents',...expected.map(a=>Object.values(a).join(','))])
  const b=await getFile(p,'handoff','json')
  verify(b,expected);assert.equal(b.history.length,5)
  record('JSON and CSV inspected separately under narrow filters, all original fields incl multiline and Unicode plus all 5 allocations present')
  await importFile(p,{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{bad')})
  await p.waitForSelector('#fileNotice:not(:empty)');assert.match(await text(p,'#fileNotice'),/Invalid/)
  await p.keyboard.press('Escape');await checkN(p,5)
  const bad=structuredClone(b);bad.allocations[4].amountCents=200000;bad.history[4].after.amountCents=200000
  await importFile(p,{name:'bad2.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))})
  await p.waitForSelector('#fileNotice:not(:empty)');assert.match(await text(p,'#fileNotice'),/balance/)
  await p.keyboard.press('Escape')
  verify(await getFile(p,'post-invalid','json'),expected)
  record('Malformed JSON and overallocated import both refused, current workspace retained')
}
async function recipient(p) {
  await importFile(p,filePath('handoff','json'));await p.waitForSelector('#fileBox',{state:'hidden'})
  await checkN(p,5)
  const width=p.viewportSize().width
  await shotAt(p,width+'-received')
  await tap(p,'#undo');await checkN(p,4)
  assert.match(await text(p,'#tab-receipt'),/25.11/);assert.match(await text(p,'#tab-invoice'),/25.11/)
  const b=await getFile(p,width+'-undone','json')
  verify(b,expected.slice(0,4));assert.equal(b.history.length,4);assert.equal(b.redo.length,1)
  record(width+' touch · fresh context imported original JSON and undid last allocation, 4 matching actions retained')
  await tap(p,'#tab-receipt');await tap(p,'#receiptList .reset')
  await choose(p,'PAY-904')
  await tap(p,'#tab-invoice');await tap(p,'#invoiceList .reset')
  await choose(p,'INV-2404')
  await input(p,'amount','338.76');await tap(p,'#allocate')
  await checkN(p,4);assert.match(await text(p,'#notice'),/338.75/)
  await tap(p,'#max');assert.equal(await p.locator('#amount').inputValue(),'338.75')
  await tap(p,'#allocate');await checkN(p,5)
  assert.equal(await p.locator('#redo').isDisabled(),true)
  await shotAt(p,width+'-continued')
  const continued=await getFile(p,width+'-continued','json')
  verify(continued,[...expected.slice(0,4),alloc(904,2404,33875)])
  assert.equal(continued.history.length,5)
  record(width+' touch · filter recovery, maximum, excess refusal, reallocation, new branch, complete second JSON')
  await tap(p,'#log');await shotAt(p,width+'-log')
  await tap(p,'#entries .logRow:nth-child(2) button')
  await input(p,'editAmount','999');await tap(p,'#editForm .primary')
  assert.match(await text(p,'#editError'),/Maximum/)
  await input(p,'editAmount','100.01');await tap(p,'#editForm .primary')
  await tap(p,'#records .close')
  const edited=await getFile(p,width+'-edited','json')
  assert.equal(edited.allocations[3].amountCents,10001)
  await tap(p,'#undo')
  await tap(p,'#log');await tap(p,'#entries .logRow:nth-child(3) button')
  await tap(p,'#remove');await tap(p,'#records .close');await checkN(p,4)
  await p.reload();await p.waitForSelector('#undo:enabled')
  await tap(p,'#undo')
  const corrected=await getFile(p,width+'-corrected','json')
  verify(corrected,continued.allocations)
  record(width+' touch · older allocation edit, over-limit correction blocked, remove and reopened Undo restored exact ordered entries')
}
try {
 await run(async start=>{
  const p=await start(1440)
  await desktop(p);await p.context().close()
  for(const width of [320,390]) {
    const m=await start(width)
    await recipient(m);await m.context().close()
  }
  const second=await start(1440)
  await importFile(second,filePath('320-continued','json'))
  await second.waitForSelector('#fileBox',{state:'hidden'})
  await checkN(second,5);await hit(second,'#undo');await checkN(second,4)
  verify(await getFile(second,'return','json'),expected.slice(0,4))
  record('Desktop keyboard imported recipient’s actual second JSON and undid its new allocation')
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.external,[])
 })
} finally {
 await writeFile('output/'+prefix+'-results.json',JSON.stringify({results,...report},null,2))
}
