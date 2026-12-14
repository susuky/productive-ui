import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/legacy-arrow-before'
const {work,open,download,done}=await import('../../../scripts/work-products/helpers.mjs')
const expected='File --> Open.\nTickets < $5.'
const cue={id:'legacy',start:1000,end:3000,settings:'',text:expected}
const project={track:{name:'legacy.vtt',header:'WEBVTT',extras:[],cues:[cue],selected:0},history:[],at:1000,video:'',demo:false}
const result={}
try{
 const p=await open('subtitle-studio',1440,900)
 await p.click('#files')
 const choosing=p.waitForEvent('filechooser')
 await p.click('#options [data-open="json"]')
 await (await choosing).setFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))})
 await p.waitForFunction(()=>document.querySelector('#filename').textContent==='legacy.vtt')
 result.editor=await p.inputValue('#caption')
 result.vtt=await download(p,'#export','legacy.vtt')
 result.native=await p.evaluate(text=>new Promise((resolve,reject)=>{
  const video=document.createElement('video'),track=document.createElement('track'),url=URL.createObjectURL(new Blob([text],{type:'text/vtt'}))
  const finish=()=>{video.remove();URL.revokeObjectURL(url)}
  const timeout=setTimeout(()=>{finish();reject(Error('track timeout'))},3000)
  track.onload=()=>{clearTimeout(timeout);const cues=[...track.track.cues].map(c=>({text:c.getCueAsHTML().textContent,start:c.startTime,end:c.endTime}));finish();resolve(cues)}
  track.onerror=()=>{clearTimeout(timeout);finish();reject(Error('track error'))}
  video.append(track);document.body.append(video);track.track.mode='hidden';track.src=url
 }),result.vtt)
 console.log(JSON.stringify(result))
 assert.equal(result.editor,expected)
 assert.deepEqual(result.native,[{text:expected,start:1,end:3}])
 await p.context().close()
}finally{
 await writeFile(work+'/result.json',JSON.stringify(result,null,2))
 await done()
}