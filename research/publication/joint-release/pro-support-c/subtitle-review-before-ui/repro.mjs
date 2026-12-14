import {readFile,writeFile} from 'node:fs/promises'
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/subtitle-review-before-ui'
const {work,open,download,done}=await import('../../../scripts/work-products/helpers.mjs')
const result={}
try{
 const p=await open('subtitle-studio',1440,900)
 await p.click('.cover')
 await p.waitForFunction(()=>document.querySelectorAll('.row').length===4)
 const stored=await p.evaluate(()=>localStorage.getItem('subtitle-studio.project'))
 const note=await readFile('.artifacts/support-c/subtitle-independent/note-arrow.vtt','utf8')
 await p.click('#files')
 let choose=p.waitForEvent('filechooser')
 await p.click('#options [data-open="vtt"]')
 await (await choose).setFiles({name:'note-arrow.vtt',mimeType:'text/vtt',buffer:Buffer.from(note)})
 await p.waitForFunction(()=>document.body.textContent.includes('Check the time line'))
 result.note={error:(await p.locator('body').innerText()).split('\n').find(line=>line.includes('Check the time line')),existingPreserved:stored===await p.evaluate(()=>localStorage.getItem('subtitle-studio.project'))}
 await p.screenshot({path:work+'/note-import-error.png'})
 const srt='1\n00:00:01,000 --> 00:00:03,000\n<i>Bonjour.</i>\n<b>第二行</b> <u>Ready.</u>\n'
 await p.click('#files')
 choose=p.waitForEvent('filechooser')
 await p.click('#options [data-open="vtt"]')
 await (await choose).setFiles({name:'format.srt',mimeType:'application/x-subrip',buffer:Buffer.from(srt)})
 await p.waitForFunction(()=>document.querySelector('#filename').textContent==='format.srt')
 result.srt={text:await p.inputValue('#caption'),vtt:await download(p,'#export','formatted.vtt')}
 await p.screenshot({path:work+'/srt-literal-markup.png'})
 await p.context().close()
}finally{
 await writeFile(work+'/results.json',JSON.stringify(result,null,2))
 console.log(JSON.stringify(result))
 await done()
}