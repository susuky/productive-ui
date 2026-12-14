import assert from 'node:assert/strict'
import {readFile, writeFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'

process.env.WORK_PRODUCTS_OUTPUT_DIR = '.artifacts/support-c/subtitle-probe'
const {work, open, browser, origin, download, done} = await import('../../../scripts/work-products/helpers.mjs')
const run = promisify(execFile)
const results = {browser:browser.version(),cases:[]}
const save = (name,body) => writeFile(work+'/'+name,body)
const nativePage = await browser.newPage()
await nativePage.setContent('<!doctype html><title>Independent native track parser</title>')

async function native(content) {
  return nativePage.evaluate(content => new Promise((resolve,reject) => {
    const video=document.createElement('video'), element=document.createElement('track')
    const url=URL.createObjectURL(new Blob([content],{type:'text/vtt'}))
    const timer=setTimeout(()=>{video.remove();URL.revokeObjectURL(url);reject(Error('Native track load timeout'))},3000)
    element.kind='subtitles'
    element.onload=()=>{
      clearTimeout(timer)
      const rows=[...element.track.cues].map(c=>{
        const fragment=c.getCueAsHTML(), walker=document.createTreeWalker(fragment,NodeFilter.SHOW_PROCESSING_INSTRUCTION)
        const timestamps=[]
        while(walker.nextNode())timestamps.push(walker.currentNode.data)
        const box=document.createElement('div');box.append(fragment)
        return {id:c.id,start:c.startTime,end:c.endTime,text:c.text,display:box.textContent,html:box.innerHTML,timestamps,
          line:c.line,lineAlign:c.lineAlign,position:c.position,positionAlign:c.positionAlign,size:c.size,align:c.align,vertical:c.vertical,snapToLines:c.snapToLines,
          region:c.region?{id:c.region.id,width:c.region.width,lines:c.region.lines,regionAnchorX:c.region.regionAnchorX,regionAnchorY:c.region.regionAnchorY,viewportAnchorX:c.region.viewportAnchorX,viewportAnchorY:c.region.viewportAnchorY,scroll:c.region.scroll}:null}
      })
      video.remove();URL.revokeObjectURL(url);resolve(rows)
    }
    element.onerror=()=>{clearTimeout(timer);video.remove();URL.revokeObjectURL(url);reject(Error('Native track rejected file'))}
    video.append(element);document.body.append(video);element.track.mode='hidden';element.src=url
  }),content)
}
async function renderNative(content,at,name) {
  const p=await browser.newPage({viewport:{width:1024,height:640}})
  await p.setContent('<!doctype html><title>Independent subtitle playback</title><style>body{margin:24px;background:#131313}video{width:960px;height:540px}video::cue{font-size:32px}video::cue(:past){color:lime}video::cue(:future){color:white}</style><video muted preload="auto" src="'+origin+'/apps/subtitle-studio/sundown.webm"></video>')
  await p.waitForFunction(()=>document.querySelector('video').readyState>=2)
  await p.evaluate(({content,at})=>new Promise((resolve,reject)=>{
    const v=document.querySelector('video'), t=document.createElement('track')
    t.kind='subtitles';t.default=true
    t.onload=()=>{v.addEventListener('seeked',()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)),{once:true});v.currentTime=at}
    t.onerror=()=>reject(Error('Playback track rejected'))
    v.append(t);t.track.mode='showing';t.src=URL.createObjectURL(new Blob([content],{type:'text/vtt'}))
  }),{content,at})
  await p.screenshot({path:work+'/'+name})
  const active=await p.evaluate(()=>[...document.querySelector('video').textTracks[0].activeCues].map(c=>({start:c.startTime,end:c.endTime,text:c.text,display:c.getCueAsHTML().textContent})))
  await p.close()
  return active
}
async function upload(name,content) {
  await save(name,content)
  const p=await open('subtitle-studio')
  await p.setInputFiles('#vtt',{name,mimeType:name.endsWith('.srt')?'application/x-subrip':'text/vtt',buffer:Buffer.from(content)})
  await p.waitForFunction(name=>document.querySelector('#filename').textContent===name||document.querySelector('#alert').textContent,name)
  return p
}
async function state(p) {
  return p.evaluate(()=>({project:JSON.parse(localStorage.getItem('subtitle-studio.project')),field:document.querySelector('#caption').value,alert:document.querySelector('#alert').textContent,rows:document.querySelectorAll('.row').length}))
}
async function exportAttempt(p,selector,name) {
  const wait=p.waitForEvent('download',{timeout:1000}).catch(()=>null)
  await p.click(selector)
  const d=await wait
  if(d){await d.saveAs(work+'/'+name);return {downloaded:true,body:await readFile(work+'/'+name,'utf8')}}
  return {downloaded:false,alert:await p.locator('#alert').textContent()}
}
async function ffmpeg(source,target) {
  try {
    const r=await run('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',work+'/'+source,work+'/'+target])
    return {ok:true,body:await readFile(work+'/'+target,'utf8'),stderr:r.stderr}
  } catch(e) {return {ok:false,error:e.message,stderr:e.stderr}}
}
function record(value) {
  results.cases.push(value)
  console.log(JSON.stringify(value))
}
try {
  const core='\uFEFF55\r\n00:00:03,000 --> 00:00:04,000\r\nLast.\r\n再見。\r\n\r\n2\r\n00:00:01,001 --> 00:00:02,500\r\n42\r\n\r\n10\r\n00:00:02,500 --> 00:00:03,000\r\nA & B < 5\r\n'
  {
    const p=await upload('core.srt',core)
    const vtt=await download(p,'#export','core-export.vtt')
    const srt=await download(p,'#srt','core-export.srt')
    const parsed=await native(vtt)
    assert.deepEqual(parsed.map(c=>[c.start,c.end,c.display]),[[1.001,2.5,'42'],[2.5,3,'A & B < 5'],[3,4,'Last.\n再見。']])
    assert.deepEqual([...srt.matchAll(/^(\d+)\n/gm)].map(x=>x[1]),['1','42','2','3'])
    record({name:'core-formatting',passed:true,checks:['UTF-8 BOM','CRLF','nonsequential indices','numeric caption','multiline bilingual text','chronological export','renumbered SRT'],native:parsed,srt})
    await p.context().close()
  }
  const metadata='WEBVTT Subtitle probe\n\nNOTE Keep this note\nProduction metadata.\n\nSTYLE\n::cue(.speaker) { color: yellow; }\n\nREGION\nid:side\nwidth:40%\nlines:3\nregionanchor:0%,100%\nviewportanchor:5%,90%\n\nopening\n00:01.000 --> 00:02.500 line:80% position:20% align:start size:60%\n<v Alice><c.speaker><i>你好 &amp; Hello</i></c></v>\nSecond line.\n\nregion-item\n00:00:02.500 --> 00:00:04.000 region:side\n42\n\nlate\n100:00:00.001 --> 100:00:01.999 vertical:rl line:20% position:80%\nLong recording.\n'
  {
    const p=await upload('metadata.vtt',metadata)
    const vtt=await download(p,'#export','metadata-export.vtt')
    const before=await native(metadata), after=await native(vtt)
    assert.deepEqual(after,before)
    for(const block of ['WEBVTT Subtitle probe','NOTE Keep this note','::cue(.speaker)','REGION\nid:side'])assert(vtt.includes(block))
    await p.selectOption('#target','both');await p.click('#later')
    const shifted=await download(p,'#export','metadata-shift.vtt'), moved=await native(shifted)
    assert.equal(moved[0].start,1.1);assert.equal(moved[0].end,2.6)
    assert.deepEqual({...moved[0],start:1,end:2.5},before[0])
    record({name:'metadata-settings',passed:true,checks:['header','NOTE','STYLE','REGION','cue identifiers','two legal timestamp forms','100-hour timestamps','voice/class/italic markup','cue positioning after timing edit'],before,after:moved})
    await p.context().close()
  }
  const karaoke='WEBVTT\n\nword-timing\n00:00:01.000 --> 00:00:03.000\nCount <00:00:01.200>two <00:00:01.800>three.\n'
  {
    const p=await upload('karaoke.vtt',karaoke)
    await p.selectOption('#target','both')
    for(let i=0;i<3;i++)await p.click('#later')
    const vtt=await download(p,'#export','karaoke-shift.vtt')
    const expected=vtt.replace('<00:00:01.200>','<00:00:01.500>').replace('<00:00:01.800>','<00:00:02.100>')
    await save('karaoke-expected.vtt',expected)
    const before=await native(karaoke), after=await native(vtt)
    const actualPlayback=await renderNative(vtt,1.4,'karaoke-actual.png')
    await renderNative(expected,1.4,'karaoke-expected.png')
    record({name:'inline-timestamp-move',passed:false,steps:'Import karaoke.vtt; Move cue; +100 ms three times; Download VTT',before,after,expectedTimestamps:['00:00:01.500','00:00:02.100'],actualPlayback,export:vtt,state:await state(p)})
    await p.context().close()
  }
  const formatted='7\n00:00:01,000 --> 00:00:03,000\n<i>Whisper softly.</i>\n<b>Then listen.</b>\n'
  {
    const p=await upload('formatted.srt',formatted)
    await p.selectOption('#target','both');await p.click('#later')
    const vtt=await download(p,'#export','formatted-export.vtt')
    const actual=await native(vtt), external=await ffmpeg('formatted.srt','formatted-external.vtt')
    const expected=external.ok?await native(external.body):[]
    await p.screenshot({path:work+'/formatted-editor.png'})
    await renderNative(vtt,1.5,'formatted-actual.png')
    if(external.ok)await renderNative(external.body,1.5,'formatted-external.png')
    record({name:'srt-formatting-to-vtt',passed:false,state:await state(p),actual,expected,external,export:vtt})
    await p.context().close()
  }
  const arrowSrt='1\n00:00:01,000 --> 00:00:03,000\nChoose File --> Open.\nThen press Enter.\n'
  {
    const p=await upload('arrow.srt',arrowSrt)
    const external=await ffmpeg('arrow.srt','arrow-external.srt')
    record({name:'literal-arrow-srt-import',passed:false,state:await state(p),external})
    await p.context().close()
  }
  const arrowVtt='WEBVTT\n\nmenu\n00:00:01.000 --> 00:00:03.000\nChoose File --&gt; Open.\nThen press Enter.\n'
  {
    const p=await upload('arrow.vtt',arrowVtt), sourceNative=await native(arrowVtt)
    const vtt=await exportAttempt(p,'#export','arrow-export.vtt')
    const srt=await exportAttempt(p,'#srt','arrow-export.srt')
    await p.screenshot({path:work+'/arrow-export-blocked.png'})
    record({name:'escaped-arrow-vtt-export',passed:vtt.downloaded&&srt.downloaded,sourceNative,state:await state(p),vtt,srt})
    await p.context().close()
  }
  const identifiers='WEBVTT\n\nSTYLE guide\n00:00:01.000 --> 00:00:02.000\nFirst instruction.\n\nordinary\n00:00:03.000 --> 00:00:04.000\nSecond instruction.\n\nREGION north\n00:00:05.000 --> 00:00:06.000\nThird instruction.\n'
  {
    const p=await upload('identifiers.vtt',identifiers), sourceNative=await native(identifiers)
    const before=await state(p)
    await p.selectOption('#target','all');await p.click('#later')
    const vtt=await download(p,'#export','identifiers-shift.vtt'), after=await native(vtt)
    record({name:'identifier-prefixes',passed:before.rows===sourceNative.length,sourceNative,before,after,export:vtt})
    await p.context().close()
  }
} catch(e) {
  results.harnessError=e.stack
  console.error(e.stack)
  process.exitCode=1
} finally {
  await save('probe-results.json',JSON.stringify(results,null,2)+'\n')
  await nativePage.close()
  await done()
}
