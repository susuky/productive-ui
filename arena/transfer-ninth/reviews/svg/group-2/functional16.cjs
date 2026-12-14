globalThis.isolated=async (file,desktop=false)=>{
 let c=await browser.newContext({viewport:desktop?{width:1440,height:1220}:{width:w,height:h},isMobile:!desktop&&m,hasTouch:!desktop&&m,locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']})
 let requests=[],url=origin+'/only/'+path.basename(file)
 await c.route('**/*',async r=>{
  let raw=r.request().url();if(raw==url)return r.fulfill({path:path.resolve(file),contentType:'image/svg+xml'})
  if(raw.startsWith('data:')||raw.startsWith('blob:'))return r.continue()
  requests.push(raw);return r.abort()
 })
 let v=await c.newPage();v.setDefaultTimeout(4000)
 return {c,v,url,requests}
}
globalThis.readSVG=async(file,label,src,cap=false)=>{
 let {c,v,url,requests}=await isolated(file)
 try{
  note('independent SVG only',file,url)
  await v.goto(url)
  let g=await glyphs(v,true)
  if(cap)await shot(label+'-file',v)
  let grid=analyze(label+'-file',src,g)
  let independent=g.xml==='image/svg+xml'&&g.namespace==='http://www.w3.org/2000/svg'&&!g.parseError&&!g.links.length&&!g.cssExternal&&requests.length===0
  note('xml',label,grid,independent,requests)
  record.outputs[label+'-file'].independent=independent
  record.outputs[label+'-file'].requestsBlocked=requests
  record.outputs[label+'-file'].file=file
  snap();return independent&&grid
 }finally{await c.close();await p.bringToFront()}
}
globalThis.selectAndEmbed=async(file)=>{
 let {c,v,url,requests}=await isolated(file,true)
 try{
  let result={input:[w,h],receiver:[1440,1220],method:'desktop native mouse selection and Ctrl+C on original file, OS clipboard read, then img in blank document',file,attempts:[],requests}
  await v.goto(url);let geom=await glyphs(v,true)
  let list=geom.letters||[],s=list.map(c=>c.v).join(''),target='A&B <C>',at=s.indexOf(target)
  if(at>=0){
   let a=list[at],b=list[at+target.length-1],Y=(a.my+b.my)/2
   for(let offset of [.12,.32,.01]){
    let x=a.x+(a.xEnd-a.x)*offset,x2=b.xEnd-(b.xEnd-b.x)*offset
    await v.mouse.move(x,Y);await v.mouse.down();await v.mouse.move(x2,Y,{steps:20});await v.mouse.up()
    await v.keyboard.press('Control+c');await sleep(125)
    let selection=await v.evaluate(()=>window.getSelection().toString()),clipboard=await v.evaluate(()=>navigator.clipboard.readText())
    result.attempts.push({x,x2,Y,selection,clipboard})
    if(result.attempts.length===1||selection===target)await shot('selected-'+result.attempts.length,v)
    if(selection===target&&clipboard===target)break
   }
  }
  let copied=result.attempts.find(q=>q.selection===target||q.clipboard===target)
  storeText('selection',result.attempts.at(-1)?.selection||'')
  storeText('selection-clipboard',result.attempts.at(-1)?.clipboard||'')
  result.literal=geom.literal
  await check('S06',!!copied&&at>=0,'桌面原生滑鼠拖選及 Ctrl+C，選取「'+result.attempts.at(-1)?.selection+'」；剪貼簿「'+result.attempts.at(-1)?.clipboard+'」')
  await v.goto('about:blank')
  await v.setContent('<!doctype html><html><body><img src="'+url+'" width="280" style="vertical-align:top"> <img src="'+url+'" width="800" style="vertical-align:top"></body></html>',{waitUntil:'load'})
  result.embedded=await v.locator('img').evaluateAll(async ns=>{await Promise.all(ns.map(n=>n.decode()));return ns.map(n=>({w:n.width,h:n.height,naturalWidth:n.naturalWidth,naturalHeight:n.naturalHeight}))})
  await shot('embedded',v)
  json(dir+'/receive.json',result)
  let visible=result.embedded.every((o,i)=>o.w===[280,800][i]&&o.h>150)
  say('S07 rendered',visible);record.embedReview={rendered:visible,inspect:'embedded.png'};snap()
 }finally{await c.close();await p.bringToFront()}
}
globalThis.savePreview=async (label,source,cap=false)=>{
 await preSvg(label);await wait(cap?1600:180)
 let lookup=await glyphs(p),grid=analyze(label+'-preview',source,lookup)
 if(cap)await shot(label+'-svg')
 say('preview',label,grid)
 return grid
}
globalThis.download=async label=>native(()=>button(/download.*svg/i),label)
globalThis.f4567=async (existing=null)=>{
 let src=readText('extended'),grid=await savePreview('extended',src,!existing)
 await check('S04',grid,'第一份 SVG 預覽逐格核對 '+grid)
 let file=existing||await download('extended')
 let standalone=await readSVG(file,'extended',src,true)
 await check('S05',standalone,'以同尺寸新環境專供第一份原檔，檢查 XML、外部依賴、逐格內容')
 await selectAndEmbed(file)
 return file
}
globalThis.basicSettings=async ()=>{
 await exp()
 if(al==='Z26'){
  await setNative('character set','basic');await setNative('wrap','# hash')
 }else{
  await button(/character set:?\s*extended/i);await choose(/basic/i);await button(/^wrap:?\s*none/i);await choose(/#.*hash/i)
 }
}
globalThis.f89=async file1=>{
 await basicSettings()
 let t=await txt('basic'),clip=await copy('basic-clipboard')
 await shot('basic-text')
 let grid=await savePreview('basic',t,true)
 let matches=compare('basic',baseline('basic'),t),same=compare('basic-copy',t,clip)
 await check('S08',matches&&grid&&same&&clip===t,'basic + # hash，共 '+t.split('\n').length+' 行。純文字與剪貼簿 '+(t===clip)+'，SVG 逐格 '+grid)
 let file=await download('basic'),second=await readSVG(file,'basic',t,true)
 let original=await readSVG(file1,'first-again',readText('extended'))
 await check('S09',second&&original,'新環境重開兩檔。第二份與 basic 文字逐格一致 '+second+'，第一份維持原圖 '+original)
 await exp()
}
globalThis.mark=async()=>{
 await tool('text');await hit(80,256);await type('X7');await key('Enter');await wait(500)
}
globalThis.round=async(name,expected,cap=false)=>{
 let native=await txt(name,true),eq=compare(name,expected,native)
 let grid=await savePreview(name,native,cap)
 let file=await download(name)
 let actual=await readSVG(file,name,native)
 await exp()
 return {eq,grid,actual,ok:eq&&grid&&actual}
}
globalThis.f10=async()=>{
 await mark()
 let add=await round('marked',baseline('marked'),true)
 await workingUndo()
 let back=await round('back',readText('basic'),true)
 await check('S10',add.ok&&back.ok,'X7 加入'+JSON.stringify(add)+'，復原'+JSON.stringify(back))
 if(!back.eq&&readText('back')===readText('marked')){
  await button(/^\[?undo/i);record.recoveryS10=await round('back-control',readText('basic'));snap()
 }
}
globalThis.changeFile=async name=>{
 await tool('files');let item=btn(name)
 if(await item.isVisible())await use(item)
 await wait(350)
 if(await p.getByRole('button',{name:/^> /}).count())await tool('files')
 await wait(200)
}
globalThis.f11=async()=>{
 let url=p.url();note('reopening',url);await p.close();await pageStart(url)
 let t=await txt('reopened',true),persist=compare('reopened',readText('basic'),t)
 let svg=await savePreview('reopened',t)
 await exp();await changeFile('default')
 let d=await txt('default',true);let empty=compare('default',baseline('default'),d)
 await exp();await changeFile('Desk')
 let desk=await round('desk',readText('basic'))
 await check('S11',persist&&svg&&empty&&desk.ok,'重開 Desk '+persist+'，SVG '+svg+'，default 空圖 '+empty+'，回 Desk '+desk.ok)
}
globalThis.f12=async()=>{
 await tool('files');await shot('share-list')
 let row=btn('> Desk').locator('..'),share=row.getByRole('button',{name:'share',exact:true})
 await use(share);await wait(450)
 let url=storeText('share',await p.evaluate(()=>navigator.clipboard.readText()))
 if(!url.startsWith(origin+'/')||!url.includes('#/share/'))throw Error('share link not copied')
 let owner=ctx
 ctx=await fresh();await pageStart(url)
 record.receiverViewport=await view();note('read-only',await visible())
 await shot('received')
 let readonly=await btn('fork & edit').count()>0
 let t=await txt('received',true),same=compare('received',readText('extended'),t)
 await exp()
 await tool('fork & edit');await tool('fork');await wait(600)
 note('editable',await visible())
 let fork=await round('fork',readText('extended'),true)
 await mark()
 let change=await round('recipient-change',baseline('recipient-change'),true)
 await check('S12',readonly&&same&&fork.ok&&change.ok,'原分享網址交新工作階段，唯讀 '+readonly+'，內容 '+same+'，副本 SVG '+fork.ok+'，副本 X7 編輯及 SVG '+change.ok)
 await owner.close();record.finishedAt=now();say('done');snap()
}
globalThis.nextSteps=async file=>{await f89(file);await f10();await f11();await f12()}
globalThis.oneRun=async (a,i)=>{
 await beg(a,i);await f123()
 let file=await f4567()
 await exp()
 if(record.tests.S02.status==='failed')await recover2()
 await nextSteps(file)
}
globalThis.todo=async (k=1)=>{for(let i=k;i<12;i++)await oneRun(aliases[Math.floor(i/3)],i%3)}

await fnExpr(async()=>{await check('S04',record.outputs['extended-preview'].geomMatch,'第一份預覽逐格核對，已保存下載前畫面');await check('S05',await readSVG(first,'extended',readText('extended'),true),'以同尺寸新環境專供第一份原檔，檢查 XML、外部依賴、逐格內容');await selectAndEmbed(first);await nextSteps(first);await todo()})
