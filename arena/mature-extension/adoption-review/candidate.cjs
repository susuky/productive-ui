// 第三組候選的獨立重播。以實際移交檔驗證被對話框阻擋的匯出及拖放。
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{isDeepStrictEqual:eq}=require('util')
const a=path.resolve('arena/mature-extension'),e=path.join(a,'reviews/editor-versions/group-3'),site=path.join(a,'firsts/u10/site')
const out=path.join(__dirname,process.argv[2]||'candidate-1')
fs.mkdirSync(out)
const valid=path.join(e,'desktop2/X07/downloads/final/draft-and-versions.json'),invalid=path.join(e,'inputs/invalid.json'),sentinel=path.join(e,'inputs/sentinel.json')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),d=read(path.join(a,'judging/editor-versions/review-data.json')),source=read(valid)
const logs=[]
function log(action,detail){logs.push({at:new Date().toISOString(),action,detail});fs.writeFileSync(path.join(out,'steps.json'),JSON.stringify(logs,null,2)+'\n')}
async function verify(b){
 const ctx=await b.newContext({viewport:{width:320,height:480},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true})
 const prefix='http://127.0.0.1:43106/'
 await ctx.route('**/*',r=>r.request().url().startsWith(prefix)?r.fulfill({path:path.join(site,new URL(r.request().url()).pathname)}):r.abort())
 const p=await ctx.newPage();p.setDefaultTimeout(2600);p.on('dialog',r=>r.accept());p.on('pageerror',e=>log('網頁錯誤',e.message))
 const wait=async(ms=200)=>{await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(ms)}
 async function snap(name){
  await wait();await p.screenshot({path:path.join(out,name+'.png')})
  const val=await p.evaluate(()=>({title:document.title,editor:document.querySelector('.CodeMirror').CodeMirror.getValue(),preview:document.getElementById('out').innerHTML,dialogs:[...document.querySelectorAll('dialog[open]')].map(r=>r.innerText),saved:localStorage.getItem('content')}))
  log(name,val);return val
 }
 async function tap(selector){
  const el=p.locator(selector);await el.waitFor({state:'visible'})
  const box=await el.boundingBox(),x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2)
  const hit=await el.evaluate((e,[x,y])=>e.contains(document.elementFromPoint(x,y)),[x,y])
  log('點選',{selector,x,y,hit});if(!hit)throw Error('目前目標受阻 '+selector)
  await p.touchscreen.tap(x,y);await wait()
 }
 async function open(selector,file){const fc=p.waitForEvent('filechooser');await tap(selector);await (await fc).setFiles(file);await wait();log('檔案選取',path.relative(a,file))}
 async function drop(file){
  const cd=await ctx.newCDPSession(p),data={items:[],files:[file],dragOperationsMask:1}
  try{for(const type of ['dragEnter','dragOver','drop'])await cd.send('Input.dispatchDragEvent',{type,x:118,y:87,data})}
  finally{await cd.detach()}
  await wait();log('原生拖放',path.relative(a,file))
 }
 async function exp(label){
  if(!await p.locator('#versions[open]').count())await tap('#versionsbutton')
  const promise=p.waitForEvent('download');await tap('#download-json');const n=await promise
  const file=path.join(out,label+'-'+n.suggestedFilename());await n.saveAs(file);await tap('#close-versions')
  log('下載',path.basename(file));return read(file)
 }
 try{
  await p.goto(prefix+'index.html');await wait(360)
  await p.touchscreen.tap(47,85);await wait();await p.keyboard.press('Control+a');await p.keyboard.insertText(d.baseline);await wait();await tap('#browsersavebutton');await wait(330);await snap('baseline')
  if(await p.locator('.sweet-alert.visible .confirm').count()){await tap('.sweet-alert.visible .confirm');await wait(360)}
  await open('#openbutton',sentinel);await tap('#replace');await snap('first');const before=await exp('before')
  await tap('#versionsbutton');await open('#open-json',invalid);await snap('first-invalid')
  const covered=await p.locator('#download-json').evaluate(el=>{const r=el.getBoundingClientRect();return !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})
  await tap('#cancel-transfer');const afterInvalid=await exp('after-invalid')
  await drop(valid);await snap('valid-drop');await tap('#cancel-transfer');const afterCancel=await exp('after-cancel')
  await drop(invalid);await snap('invalid-drop');await tap('#cancel-transfer');const afterDrop=await exp('after-drop')
  await drop(valid);await tap('#replace');const received=await snap('received-first');const imported=await exp('imported')
  await tap('#versionsbutton');await tap('#version-list button:last-child');await snap('compare');await tap('#restore')
  const restored=await snap('restore');await p.keyboard.press('Control+z');const undone=await snap('one-undo'),back=await exp('undo')
  await p.reload();await wait(250);const reset=await snap('reloaded'),onDisk=await exp('reloaded')
  log('核對',{initial:eq(before,read(sentinel)),covered,afterInvalid:eq(before,afterInvalid),afterCancel:eq(before,afterCancel),afterDrop:eq(before,afterDrop),received:received.editor===d.draft&&eq(imported,source),restored:restored.editor===d.versionA&&restored.title==='Harbor 港口'&&restored.preview.includes('17:00 🚢'),oneUndo:eq(back,source)&&undone.editor===d.draft&&undone.preview===received.preview,browserSave:reset.editor===d.baseline&&eq(onDisk,{draft:d.baseline,versions:source.versions})})
 }catch(err){log('受阻',err.message);await snap('halted');process.exitCode=1}
 finally{await ctx.close()}
}
;(async()=>{let b;try{b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});log('環境',{browser:b.version(),actualTokens:null,actualCostUSD:null});await verify(b)}finally{if(b)await b.close();console.log(logs.slice(-2))}})()
