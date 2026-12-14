import {writeFile} from 'node:fs/promises'
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/subtitle-probe'
const {work,browser,done}=await import('../../../scripts/work-products/helpers.mjs')
const p=await browser.newPage()
const rows=[]
try {
  for(const position of ['first','after-cue'])for(const identifier of ['STYLE','STYLE ','STYLE\t','STYLE guide','REGION','REGION ','REGION\t','REGION north','NOTE','NOTE text','NOTEbook']){
    const before=position==='after-cue'?'base\n00:00:00.000 --> 00:00:00.500\nEarlier cue.\n\n':''
    const content='WEBVTT\n\n'+before+identifier+'\n00:00:01.000 --> 00:00:02.000\nIdentifier test.\n\nend\n00:00:03.000 --> 00:00:04.000\nFinal cue.\n'
    const parsed=await p.evaluate(content=>new Promise((resolve,reject)=>{
      const v=document.createElement('video'),t=document.createElement('track'),url=URL.createObjectURL(new Blob([content],{type:'text/vtt'}))
      const timeout=setTimeout(()=>reject(Error('timeout')),3000)
      t.onload=()=>{clearTimeout(timeout);const value=[...t.track.cues].map(c=>({id:c.id,start:c.startTime,end:c.endTime,text:c.text}));v.remove();URL.revokeObjectURL(url);resolve(value)}
      t.onerror=()=>{clearTimeout(timeout);reject(Error('track error'))}
      v.append(t);document.body.append(v);t.track.mode='hidden';t.src=url
    }),content)
    rows.push({position,identifier,parsed})
  }
  await writeFile(work+'/native-identifier-results.json',JSON.stringify(rows,null,2)+'\n')
  console.log(JSON.stringify(rows))
} finally {await p.close();await done()}
