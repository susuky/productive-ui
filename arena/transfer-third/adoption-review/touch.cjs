// Run in arena/transfer-third. Compare the two partially obstructed toolbars on the smallest receiving phone.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'), {pathToFileURL}=require('node:url'),{isDeepStrictEqual:eq}=require('node:util')
const target=path.resolve(__dirname,process.argv[2]||'touch-1')
fs.mkdirSync(target)
const read=f=>JSON.parse(fs.readFileSync(f,'utf-8'))
async function probe(b,id){
 const ctx=await b.newContext({viewport:{width:320,height:480},deviceScaleFactor:1,isMobile:true,hasTouch:true,offline:true,acceptDownloads:true})
 const p=await ctx.newPage(),source='reviews/json-notes/group-1/'+id+'/1440x900-work-desktop.json'
 const log={id,source,version:b.version(),events:[]}
 const file=label=>path.join(target,id+'-'+label)
 const event=(step,detail)=>{log.events.push({step,detail});fs.writeFileSync(file('observed.json'),JSON.stringify(log,null,2)+'\n')}
 const button=name=>p.getByRole('button',{name,exact:typeof name==='string'})
 const wait=async(ms=320)=>{await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(ms)}
 const screen=async step=>{await wait();await p.screenshot({path:file(step+'.png')});fs.writeFileSync(file(step+'.txt'),await p.locator('body').ariaSnapshot())}
 const hit=async (step,btn,pos)=>{
   const bounds=await btn.boundingBox()
   try{await btn.tap({timeout:900,...(pos?{position:pos}:{})});event(step,{bounds,pos,ok:true});return true}
   catch(e){event(step,{bounds,pos,ok:false,error:e.message});await screen(step+'-blocked');return false}
 }
 p.setDefaultTimeout(2600)
 p.on('dialog',async d=>{event('confirm',d.message());await d.accept()})
 try{
  await p.goto(pathToFileURL(path.resolve(process.env.ANONYMOUS_ROOT||path.join(__dirname,'replay'),'json-notes',id,'index.html')).href)
  await wait()
  await button(id==='V29'?'工作檔':'檔案').tap()
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),button('匯入工作檔').tap()])
  await chooser.setFiles(path.resolve(source));await wait(520)
  if(await p.getByRole('dialog').count())await p.getByRole('dialog').getByRole('button',{name:/確認|匯入|取代/}).last().tap()
  await screen('received-first')
  event('received',{note:await p.getByRole('textbox',{name:/筆記/}).inputValue(),field:await p.getByRole('row',{name:/^copies\s*:\s*7$/}).first().innerText()})
  if(id==='V28'){
   await p.getByRole('cell',{name:'7',exact:true}).getByText('7',{exact:true}).tap()
   await p.keyboard.press('Control+a');await p.keyboard.insertText('8')
   await p.getByRole('textbox',{name:/筆記/}).tap()
   await screen('edit-eight')
   const undo=button(/復原|Undo/), redo=button(/重做|Redo/)
   event('before-undo',{undoEnabled:await undo.isEnabled(),before:await p.getByRole('row',{name:/^copies\s*:\s*8$/}).first().innerText()})
   await hit('undo-center',undo)
   event('after-undo',{redoEnabled:await redo.isEnabled(),retained8:await p.getByRole('row',{name:/^copies\s*:\s*8$/}).count()})
   await hit('tree-center',button('Tree ▾'))
  }else{
   await button('Tree ▾').tap();await button('Code').tap({position:{x:15,y:10}})
   await screen('code')
   if(!await hit('code-center',button('Code ▾')))await hit('edge',button('Code ▾'),{x:20,y:27})
   await hit('tree-option',button('Tree'),{x:15,y:10})
   await screen('return')
   event('returned',{tree:await button('Tree ▾').isVisible()})
  }
  await button(id==='V29'?'JSON':'檔案').tap()
  const [download]=await Promise.all([p.waitForEvent('download'),button('下載 JSON').tap()])
  await download.saveAs(file('document.json'))
  const expected=read('judging/json-notes/judging-input.json')
  expected.route='冬日巡迴 📚';expected.branches[1].stops[1].books[0].copies=id==='V28'?8:7
  event('native-download',{name:download.suggestedFilename(),exact:eq(read(file('document.json')),expected)})
 }catch(e){event('interrupted',e.message);await screen('interrupted')}
 finally{await ctx.close();console.log(id,log.events.map(e=>[e.step,e.detail?.error?e.detail.error.split('\n').find(s=>s.includes('intercept')):e.detail]))}
}
;(async()=>{const b=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--disable-gpu']})
 try{for(const id of (process.argv.length>3?process.argv.slice(3):['V28','V29']))await probe(b,id)}finally{await b.close()}})()
