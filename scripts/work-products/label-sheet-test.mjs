import assert from 'node:assert/strict'
import {readFile, writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import {enlargeText,restoreText} from '../../skills/productive-ui/scripts/text-enlargement.mjs'
import {open,browser,work,done} from './helpers.mjs'

const title='Label Sheet · Printable inventory bin labels'
const name='label-sheet', file=n=>resolve(work,'labels-'+n)
const pdfText=p=>execFileSync('pdftotext',['-layout',p,'-'],{encoding:'utf8'})
function pdfCheck(path,pages,format){
  const info=execFileSync('pdfinfo',[path],{encoding:'utf8'})
  assert.match(info,new RegExp('Pages:\\s+'+pages+'\\b'))
  const dims=info.match(/Page size:\s+([\d.]+) x ([\d.]+) pts/)
  assert.ok(dims,info)
  const expected=format==='a4'?[595.28,841.89]:[612,792]
  assert.ok(expected.every((v,i)=>Math.abs(Number(dims[i+1])-v)<1.3),info)
  return pdfText(path)
}
async function receive(page,sel,name){
  const wait=page.waitForEvent('download')
  await page.locator(sel).click()
  const d=await wait;await d.saveAs(file(name));return readFile(file(name),'utf8')
}
async function noOverflow(p){
  for(const opt of [null,2,{factor:2,includeRoot:false}]){
    if(opt)await p.evaluate(enlargeText,opt)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow at '+JSON.stringify(opt)+' / '+JSON.stringify(p.viewportSize()))
    if(opt)await p.evaluate(restoreText)
  }
}
const rowLabels=p=>p.locator('#paper g[data-slot]').count()
try{
  const p=await open(name,1440,900)
  assert.equal(await p.title(),title)
  assert.equal(await p.locator('#stats').innerText(),'6 items · 26 labels')
  assert.equal(await p.locator('#position').innerText(),'Sheet 1 of 2')
  assert.equal(await rowLabels(p),24)
  await p.screenshot({path:file('desktop.jpg'),quality:87})
  await noOverflow(p)
  const axe=await new AxeBuilder({page:p}).analyze();assert.deepEqual(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[])
  await p.getByRole('button',{name:'Next sheet'}).click()
  assert.equal(await rowLabels(p),2);assert.match(await p.locator('#paper').textContent(),/Spare fuses/)
  await p.reload();assert.equal(await p.locator('#position').innerText(),'Sheet 2 of 2')
  await p.locator('#prev').click()
  await p.pdf({path:file('sample.pdf'),preferCSSPageSize:true,printBackground:true})
  const text=pdfCheck(file('sample.pdf'),2,'a4'),parts=text.split('\f')
  assert.equal((parts[0].match(/RK-01/g)||[]).length,5)
  assert.equal((parts[0].match(/PS-01/g)||[]).length,1)
  assert.equal((parts[1].match(/PS-01/g)||[]).length,2)
  assert.doesNotMatch(text,/Inventory list|Print preview|Download print file/)
  const sample=await receive(p,'#download','sample.html')
  assert.match(sample,/Printable inventory labels/);assert.doesNotMatch(sample,/<script|(?:href|src)="https?:\/\//)
  const independent=await browser.newContext({javaScriptEnabled:false,offline:true})
  const other=await independent.newPage();await other.goto(pathToFileURL(file('sample.html')).href)
  assert.deepEqual(await other.locator('.print-sheet').evaluateAll(ps=>ps.map(q=>q.querySelectorAll('g[data-slot]').length)),[24,2])
  await other.pdf({path:file('transferred.pdf'),preferCSSPageSize:true})
  assert.equal(pdfCheck(file('transferred.pdf'),2,'a4'),text)
  await independent.close()
  await p.locator('#start').fill('23')
  assert.deepEqual(await p.locator('#paper g[data-slot]').evaluateAll(a=>a.map(n=>n.dataset.slot)),['23','24'])
  const half=await receive(p,'#download','half.html')
  assert.equal((half.match(/data-slot="/g)||[]).length,26)
  await p.locator('#stock').selectOption('letter')
  assert.equal(await p.locator('#start').inputValue(),'1')
  await p.locator('#start').fill('10');assert.equal(await rowLabels(p),1)
  await p.pdf({path:file('letter.pdf'),preferCSSPageSize:true})
  assert.match(pdfCheck(file('letter.pdf'),4,'letter').split('\f')[0],/RK-01/)
  await p.locator('#next').click();await p.reload()
  assert.equal(await p.locator('#stock').inputValue(),'letter');assert.equal(await p.locator('#start').inputValue(),'10')
  assert.equal(await p.locator('#position').innerText(),'Sheet 2 of 4')
  await p.locator('#inventory').fill('Name,Code,Qty\nWire ties,WH-02,0')
  assert.equal(await p.locator('#print').isDisabled(),true);assert.equal(await p.locator('#download').isDisabled(),true)
  await p.locator('#fixRow').click()
  assert.equal(await p.locator('#inventory').evaluate(e=>e.value.slice(e.selectionStart,e.selectionEnd)),'Wire ties,WH-02,0')
  await p.reload();assert.match(await p.locator('#errorText').textContent(),/Row 2: Quantity/)
  await p.locator('#inventory').fill('Name,Code,Qty\n"Clips, narrow",WH-02,2\nPlain box,,1')
  assert.equal(await p.locator('#print').isEnabled(),true)
  await p.locator('#file').setInputFiles({name:'sheet.tsv',mimeType:'text/tab-separated-values',buffer:Buffer.from('品名\t數量\t代碼\n束線帶\t2\tST-04\nRack < A\t1\tQ&3')})
  assert.equal(await p.locator('#stats').innerText(),'2 items · 3 labels')
  const editable=await receive(p,'#saveCsv','list.csv')
  assert.match(editable,/"束線帶","ST-04",2/);assert.match(editable,/"Rack < A","Q&3",1/)
  const content=await receive(p,'#download','special.html');assert.match(content,/Rack &lt; A/);assert.match(content,/Q&amp;3/)
  await p.locator('#undoImport').click();assert.match(await p.locator('#inventory').inputValue(),/"Clips, narrow"/)
  await p.locator('#inventory').fill('');assert.match(await p.locator('#emptyTitle').textContent(),/No labels/);assert.equal(await p.locator('#print').isDisabled(),true)
  await p.locator('#inventory').fill('Hex keys');assert.equal(await p.locator('#stats').innerText(),'1 item · 1 label')
  await p.locator('#start').fill('11');assert.match(await p.locator('#errorText').textContent(),/1 to 10/);await p.locator('#fixRow').click();assert.equal(await p.locator('#start').evaluate(e=>e===document.activeElement),true)
  await p.locator('#start').fill('1')
  await p.evaluate(()=>{window.print=()=>{window.dispatchEvent(new Event('beforeprint'));window.printTapped=true}})
  await p.locator('#print').click();assert.ok(await p.evaluate(()=>window.printTapped));assert.equal(await p.locator('#printMount g[data-slot]').count(),1)
  const modelChecks=await p.evaluate(()=>{
    const {parse,paginate,types}=LabelSheets
    const q=parse('\uFEFFQty,Name,Code\r\n2,"Blue, small","A""7"\r\n1,Spare,')
    const bad=['Name,Code,Qty\nNone,AB,1.5','x,sku,1001','"open','a,b,1,2','x,y,999\nw,g,2','a'.repeat(73)]
    return [q.issues,q.rows.map(({name,code,qty})=>[name,code,qty]),paginate(q.labels,types.a4,24).map(s=>s.filter(Boolean).length),bad.map(v=>parse(v).issues.length)]
  })
  assert.deepEqual(modelChecks,[[],[['Blue, small','A"7',2],['Spare','',1]],[1,2],[1,1,1,1,1,1]])
  for(const [width,height] of [[768,900],[390,844],[390,610],[320,568]]){
    const m=await open(name,width,height)
    await noOverflow(m)
    if(width<=760){
      assert.equal(await m.locator('#editor').isVisible(),true);assert.equal(await m.locator('#preview').isVisible(),false)
      await m.locator('#previewTab').click();await noOverflow(m);assert.equal(await m.locator('#preview').isVisible(),true)
      await m.screenshot({path:file('phone-'+width+'-'+height+'.jpg'),quality:85})
      const audit=await new AxeBuilder({page:m}).analyze();assert.deepEqual(audit.violations.map(v=>v.id),[])
      await m.locator('#next').click();assert.equal(await rowLabels(m),2)
      await m.locator('#editTab').click();await m.locator('#inventory').fill('Spare bolts,BL-2,3')
      await m.context().setOffline(true);await m.reload();assert.equal(await m.locator('#inventory').inputValue(),'Spare bolts,BL-2,3')
      await m.locator('#previewTab').click();assert.equal(await rowLabels(m),3)
    }
    await m.context().close()
  }
  console.log('PASS: CSV/TSV, exact quantities and partial sheets; A4 2-page and US Letter 4-page PDFs; independent offline print file; input recovery, import undo, local save, offline reload; 1440/768/390/320 and text enlargement.')
}finally{await done()}
