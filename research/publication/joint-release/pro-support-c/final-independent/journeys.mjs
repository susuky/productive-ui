import {writeFile,readFile} from 'node:fs/promises'
import {isDeepStrictEqual} from 'node:util'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/final-independent'
const {open,download,browser,done,origin,work,errors}=await import('../../../scripts/work-products/helpers.mjs')
const result={started:new Date().toISOString(),viewport:{width:1440,height:900},checks:[],events:[],downloads:[],screenshots:[],cleanup:false}
let active
const record=async(kind,data)=>{result.events.push({kind,...data});await writeFile(work+'/raw-results.json',JSON.stringify(result,null,2))}
const check=(name,actual,expected)=>{const pass=isDeepStrictEqual(actual,expected);result.checks.push({name,pass,actual,expected});console.log((pass?'PASS ':'FAIL ')+name)}
const screen=async(p,name)=>{await p.screenshot({path:work+'/'+name+'.jpg',quality:88});result.screenshots.push(name+'.jpg')}
const xy=(p,point)=>p.locator('#board').evaluate((b,[x,y])=>{const q=new DOMPoint(x,y).matrixTransform(b.getScreenCTM());return {x:q.x,y:q.y}},point)
const pointer=async(p,point)=>{const a=await xy(p,point);await p.mouse.move(a.x,a.y)}
const drag=async(p,a,b)=>{await pointer(p,a);await p.mouse.down();await pointer(p,b);await p.mouse.up()}
const areaState=p=>p.evaluate(()=>{const b=JSON.parse(localStorage.getItem('area-studio.notebook')||'null');return {saved:b?.pages[b.index]||null,polygons:[...document.querySelectorAll('#board > g[aria-hidden="true"] > polygon')].map(n=>n.getAttribute('points')),result:document.querySelector('#result').textContent,help:document.querySelector('#help').textContent,summary:document.querySelector('#summary').textContent,note:document.querySelector('#note').value,guess:document.querySelector('#guess').value,focus:document.activeElement.id}})
const stateAt=async(p,name)=>{const state=await areaState(p);await record(name,{state});return state}
const choose=async(p,selector,file)=>{const wait=p.waitForEvent('filechooser');await p.locator(selector).click();await (await wait).setFiles(file)}
const getDownload=async(p,selector,file)=>{const text=await download(p,selector,file);result.downloads.push(file);return text}
const cutPolygons=['4,2 11,2 8,7 4,7','4,2 4,7 1,7']
const solvedPolygons=['4,2 11,2 8,7 4,7','11,2 11,7 8,7']
try {
  const p=active=await open('area-studio')
  p.on('dialog',async d=>{result.events.push({kind:'area-dialog',type:d.type(),message:d.message()});await d.accept()})
  await pointer(p,[4,2]);await p.mouse.down();await pointer(p,[4,6])
  await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')
  const cutHeld=await stateAt(p,'area-keyboard-cut-while-pointer-held')
  check('Area held cut + ArrowDown + Enter saves intended endpoints',cutHeld.saved.actions,[{kind:'cut',a:[4,2],b:[4,7]}])
  check('Area held cut renders the committed pieces',cutHeld.polygons,cutPolygons)
  await pointer(p,[5,7]);await p.mouse.up()
  const released=await stateAt(p,'area-after-enter-release')
  check('Area pointer release after Enter adds no extra step',released.saved.actions,cutHeld.saved.actions)
  check('Area pointer release after Enter keeps committed geometry',released.polygons,cutHeld.polygons)
  await drag(p,[2,6],[9,6])
  let state=await stateAt(p,'area-normal-next-drag')
  check('Area next normal drag completes rectangle',state.result,'Rectangle complete')
  check('Area next normal drag saves exactly one displacement',state.saved.actions.at(-1),{kind:'move',id:1,dx:7,dy:0})
  await p.locator('#reset').click()
  await pointer(p,[4,2]);await p.mouse.down();await pointer(p,[4,5]);await p.keyboard.press('ArrowDown');await p.keyboard.press('Escape')
  await pointer(p,[4,7]);await p.mouse.up()
  state=await stateAt(p,'area-escape-cancel-and-release')
  check('Area Escape during held cut leaves no saved action',state.saved.actions,[])
  check('Area Escape during held cut restores the whole shape',state.polygons,['4,2 11,2 8,7 1,7'])
  await pointer(p,[4,2]);await p.mouse.down();await pointer(p,[4,5])
  await p.keyboard.press('Tab')
  check('Area keyboard reaches Reset while pointer remains held',await p.evaluate(()=>document.activeElement.id),'reset')
  await p.keyboard.press('Enter')
  await pointer(p,[4,7]);await p.mouse.up()
  state=await stateAt(p,'area-empty-reset-during-held-cut')
  check('Area Reset clears an unfinished first cut',state.polygons,['4,2 11,2 8,7 1,7'])
  check('Area Reset while held saves no accidental cut',state.saved.actions,[])
  await drag(p,[4,2],[4,7])
  check('Area first normal cut after Reset succeeds',(await areaState(p)).polygons,cutPolygons)
  await pointer(p,[2,6]);await p.mouse.down();await pointer(p,[9,6])
  await p.keyboard.press('ArrowLeft')
  const moveHeld=await stateAt(p,'area-move-keyboard-while-pointer-held')
  check('Area keyboard move while held records one left step',moveHeld.saved.actions.at(-1),{kind:'move',id:1,dx:-1,dy:0})
  check('Area keyboard move while held matches saved location',moveHeld.polygons,['4,2 11,2 8,7 4,7','3,2 3,7 0,7'])
  await pointer(p,[9,7]);await p.mouse.up()
  state=await stateAt(p,'area-after-mixed-move-release')
  check('Area mixed move release leaves saved steps unchanged',state.saved.actions,moveHeld.saved.actions)
  check('Area mixed move release leaves drawn position unchanged',state.polygons,moveHeld.polygons)
  await drag(p,[1,6],[9,6])
  state=await stateAt(p,'area-next-drag-after-mixed-input')
  check('Area normal next drag after mixed input solves rectangle',state.polygons,solvedPolygons)
  check('Area normal next drag records correct displacement',state.saved.actions.at(-1),{kind:'move',id:1,dx:8,dy:0})
  await p.locator('#guess').fill('35')
  await p.locator('#note').fill('The same two pieces cover 7 columns and 5 rows, without overlap.')
  await p.getByRole('button',{name:'Check',exact:true}).click()
  check('Area answer agrees with completed construction',await p.locator('#reply').innerText(),'Correct! 7 × 5 = 35 square units. The same pieces fill the rectangle.')
  await p.locator('#summary').click()
  await p.locator('#files').click()
  const projectText=await getDownload(p,'#transfer','area-held-keyboard.json')
  const areaProject=JSON.parse(projectText)
  check('Area actual JSON download contains three committed steps',areaProject.actions.length,3)
  await p.locator('#reset').click()
  check('Area Reset clears saved construction',(await areaState(p)).saved.actions,[])
  await p.locator('#undo').click()
  state=await stateAt(p,'area-reset-undo')
  check('Area Undo restores reset work and explanation',{actions:state.saved.actions,note:state.note,guess:state.guess},{actions:areaProject.actions,note:areaProject.note,guess:areaProject.guess})
  await p.locator('#reset').click()
  await p.locator('#files').click()
  await choose(p,'#restore',work+'/area-held-keyboard.json')
  await p.waitForFunction(()=>document.querySelector('#result').textContent==='Rectangle complete')
  state=await stateAt(p,'area-files-reopen')
  check('Area Files reopen restores downloaded project',state.saved,areaProject)
  check('Area Files reopen draws saved geometry',state.polygons,solvedPolygons)
  await p.reload()
  await p.locator('#board').waitFor()
  state=await stateAt(p,'area-browser-reload')
  check('Area reload retains project',state.saved,areaProject)
  await p.locator('#board').focus()
  await p.keyboard.press('ArrowDown')
  state=await stateAt(p,'area-next-action-after-reopen')
  check('Area next action after reopen saves normally',state.saved.actions.at(-1),{kind:'move',id:1,dx:0,dy:1})
  check('Area next action after reopen draws saved step',state.polygons,['4,2 11,2 8,7 4,7','11,3 11,8 8,8'])
  await p.keyboard.press('Control+z')
  await p.getByRole('button',{name:'Check',exact:true}).click()
  if(!await p.locator('#log').evaluate(n=>n.open))await p.locator('#summary').click()
  await screen(p,'area-final-reopened')
  check('Area final saved work is consistent after Undo',(await areaState(p)).polygons,solvedPolygons)
  await p.context().close()

  const oldTrack={name:'evening-walk.vtt',header:'WEBVTT',extras:['NOTE Independent evening walk'],selected:1,cues:[
    {id:'arrival',start:400,end:2200,text:'We met beside the old bridge.',settings:''},
    {id:'sign',start:3000,end:5100,text:'Tickets < $5 & coffee is free.\nFile --> Open.',settings:''},
    {id:'emphasis',start:6000,end:8200,text:'<i>Walk slowly</i>; <b>look up</b> & smile.',settings:' align:start'},
    {id:'later',start:8800,end:11000,text:'夜色已深，回家吧。',settings:''}
  ]}
  const current=structuredClone(oldTrack);current.cues[1].start+=100;current.cues[1].end+=100
  const oldProject={track:current,history:[{action:'timing change',track:oldTrack,at:3000}],video:'Sundown.webm',demo:true,at:3100}
  await writeFile(work+'/early-no-payload.json',JSON.stringify(oldProject,null,2))
  check('Subtitle fixture has no payload fields in current or Undo records',JSON.stringify(oldProject).includes('"payload"'),false)
  const s=active=await open('subtitle-studio')
  s.on('dialog',async d=>{result.events.push({kind:'subtitle-dialog',type:d.type(),message:d.message()});await d.accept()})
  await s.locator('#files').click()
  await choose(s,'#options [data-open="json"]',work+'/early-no-payload.json')
  await s.locator('#editor').waitFor({state:'visible'})
  await s.waitForFunction(()=>document.querySelector('#film').readyState>=1)
  check('Subtitle early JSON restores current cue text',await s.locator('#caption').inputValue(),oldTrack.cues[1].text)
  check('Subtitle early JSON restores current timing',[await s.locator('#start').inputValue(),await s.locator('#end').inputValue()],['00:03.100','00:05.200'])
  await s.locator('#undo').click()
  check('Subtitle imported old Undo restores timing',[await s.locator('#start').inputValue(),await s.locator('#end').inputValue()],['00:03.000','00:05.100'])
  check('Subtitle imported old Undo preserves literal signs',await s.locator('#caption').inputValue(),oldTrack.cues[1].text)
  await s.locator('#later').click()
  check('Subtitle next timing change after old Undo works',[await s.locator('#start').inputValue(),await s.locator('#end').inputValue()],['00:03.100','00:05.200'])
  await s.locator('#rows .row').nth(2).click()
  check('Subtitle old formatting is shown as readable caption text',await s.locator('#caption').inputValue(),'Walk slowly; look up & smile.')
  await s.locator('#rows .row').nth(1).click()
  const literal='Tickets < $5; use File --> Open & type &lt;.\nKeep <i>this</i> as typed.'
  await s.locator('#caption').fill(literal)
  await s.locator('#caption').press('Tab')
  await s.keyboard.press('Control+z')
  check('Subtitle normal Undo after migration restores prior words',await s.locator('#caption').inputValue(),oldTrack.cues[1].text)
  await s.locator('#caption').fill(literal)
  await s.locator('#caption').press('Tab')
  await s.reload()
  await s.locator('#editor').waitFor({state:'visible'})
  check('Subtitle reload keeps the literal rewrite',await s.locator('#caption').inputValue(),literal)
  const vtt=await getDownload(s,'#export','evening-final.vtt')
  const srt=await getDownload(s,'#srt','evening-final.srt')
  await s.locator('#files').click()
  const backed=await getDownload(s,'#backup','subtitle-final-project.json')
  await record('subtitle-restored-final-project',{project:JSON.parse(backed),vtt,srt})
  check('Subtitle VTT retains untouched italic and bold markup',vtt.includes('<i>Walk slowly</i>; <b>look up</b> & smile.'),true)
  check('Subtitle SRT download has sequential numbering',(srt.match(/(?:^|\n\n)\d+\n/g)||[]).map(v=>v.trim()),['1','2','3','4'])
  check('Subtitle SRT download retains rewritten literal text',srt.includes(literal),true)
  check('Subtitle SRT download has corrected time',srt.includes('00:00:03,100 --> 00:00:05,200'),true)
  await screen(s,'subtitle-final-editor')
  await s.locator('#files').click()
  await s.getByRole('link',{name:'Check your export',exact:true}).click()
  await s.locator('#file').setInputFiles(work+'/evening-final.vtt')
  await s.waitForFunction(()=>document.querySelector('#result').textContent.startsWith('4 cues'))
  const native=await s.evaluate(()=>[...document.querySelector('video').textTracks[0].cues].map(c=>({id:c.id,start:c.startTime,end:c.endTime,text:c.getCueAsHTML().textContent,markup:[...c.getCueAsHTML().querySelectorAll('i,b')].map(e=>e.tagName.toLowerCase())})))
  const expected=[{id:'arrival',start:.4,end:2.2,text:'We met beside the old bridge.',markup:[]},{id:'sign',start:3.1,end:5.2,text:literal,markup:[]},{id:'emphasis',start:6,end:8.2,text:'Walk slowly; look up & smile.',markup:['i','b']},{id:'later',start:8.8,end:11,text:'夜色已深，回家吧。',markup:[]}]
  await record('subtitle-native-vtt',{cues:native})
  check('Subtitle actual downloaded VTT preserves native text, timing and formatting',native,expected)
  await s.locator('video').evaluate(v=>{v.currentTime=3.6})
  await s.waitForFunction(()=>document.querySelector('video').textTracks[0].activeCues?.length===1)
  check('Subtitle native active cue shows the literal rewritten sentence',await s.evaluate(()=>document.querySelector('video').textTracks[0].activeCues[0].getCueAsHTML().textContent),literal)
  await screen(s,'subtitle-native-final')
  try {
    const decoded=work+'/srt-consumer.vtt'
    const ff=await promisify(execFile)('/usr/bin/ffmpeg',['-hide_banner','-loglevel','error','-y','-i',work+'/evening-final.srt','-f','webvtt',decoded])
    await record('ffmpeg-srt-consumer',{command:['ffmpeg','-hide_banner','-loglevel','error','-y','-i','evening-final.srt','-f','webvtt','srt-consumer.vtt'],stdout:ff.stdout,stderr:ff.stderr,output:await readFile(decoded,'utf8'),exit:0})
    await s.locator('#file').setInputFiles(decoded)
    await s.waitForFunction(()=>document.querySelector('#result').textContent.startsWith('4 cues'))
    const decodedCues=await s.evaluate(()=>[...document.querySelector('video').textTracks[0].cues].map(c=>({start:c.startTime,end:c.endTime,text:c.getCueAsHTML().textContent})))
    await record('subtitle-native-srt-consumer',{cues:decodedCues})
    check('Subtitle actual downloaded SRT retains text and times through FFmpeg consumer',decodedCues,expected.map(({start,end,text})=>({start,end,text})))
    await s.locator('video').evaluate(v=>{v.currentTime=3.6})
    await s.waitForFunction(()=>document.querySelector('video').textTracks[0].activeCues?.length===1)
    await screen(s,'subtitle-srt-consumer-final')
  }catch(e){await record('ffmpeg-srt-consumer-error',{message:e.message});check('SRT independent consumer completed',e.message,null)}
  await s.context().close()
}catch(e){
  result.fatal={message:e.message,stack:e.stack}
  console.error(e.stack)
  if(active&&!active.isClosed())try{await screen(active,'fatal-screen')}catch{}
}finally{
  try{await done();result.cleanup=true}catch(e){result.cleanupError=e.message}
  result.browserErrors=errors
  result.finished=new Date().toISOString()
  result.pass=result.checks.every(c=>c.pass)&&!result.fatal&&result.cleanup
  await writeFile(work+'/raw-results.json',JSON.stringify(result,null,2))
  console.log('RESULT '+JSON.stringify({checks:result.checks.length,failures:result.checks.filter(c=>!c.pass).map(c=>c.name),fatal:result.fatal?.message,cleanup:result.cleanup,pass:result.pass,output:work}))
  if(!result.pass)process.exitCode=1
}
