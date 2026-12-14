import {readFile,writeFile} from 'node:fs/promises'
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/subtitle-probe'
const {work,browser,origin,done}=await import('../../../scripts/work-products/helpers.mjs')
const records=[]
try {
  for(const [file,imageName] of [['karaoke-shift.vtt','karaoke-player-actual.png'],['karaoke-expected.vtt','karaoke-player-expected.png'],['formatted-export.vtt','formatted-player-actual.png'],['formatted-external.vtt','formatted-player-expected.png']]){
    const p=await browser.newPage({viewport:{width:1280,height:800}})
    p.setDefaultTimeout(5000)
    await p.goto(origin+'/apps/subtitle-studio/playback.html')
    await p.setInputFiles('#file',work+'/'+file)
    await p.waitForFunction(()=>[...document.querySelector('video').textTracks].some(t=>t.label==='Your export'&&t.mode==='showing'&&t.cues?.length===1))
    await p.waitForFunction(()=>document.querySelector('video').readyState>=2)
    await p.addStyleTag({content:'video::cue {font-size:32px} video::cue(:past) {color:lime} video::cue(:future) {color:white}'})
    const observed=await p.evaluate(async()=>{
      const v=document.querySelector('video')
      v.muted=true
      v.currentTime=1.35
      await v.play()
      await new Promise(resolve=>{const step=()=>v.currentTime>=1.41?resolve():requestAnimationFrame(step);step()})
      v.pause()
      return {time:v.currentTime,paused:v.paused,tracks:[...v.textTracks].map(t=>({label:t.label,mode:t.mode,cues:[...(t.cues||[])].map(c=>({start:c.startTime,end:c.endTime,text:c.text})),active:[...(t.activeCues||[])].map(c=>({text:c.text,display:c.getCueAsHTML().textContent}))}))}
    })
    await p.screenshot({path:work+'/'+imageName})
    records.push({file,imageName,observed})
    console.log(JSON.stringify(records.at(-1)))
    await p.close()
  }
} finally {
  await writeFile(work+'/native-playback-results.json',JSON.stringify(records,null,2)+'\n')
  await done()
}
