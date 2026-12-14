if(fs.existsSync('functional/Z26/320x480/run.json')&&JSON.parse(fs.readFileSync('functional/Z26/320x480/run.json')).finishedAt){
globalThis.phoneSelection=async (a,i)=>{
 al=a;[w,h]=sizes[i];m=true;dir='functional/'+a+'/'+w+'x'+h
 let run=JSON.parse(fs.readFileSync(dir+'/run.json')),file=run.outputs['extended-file'].file
 let {c,v,url}=await isolated(file)
 try{
  await v.goto(url);await sleep(400);let g=await glyphs(v,true),list=g.letters,s=list.map(q=>q.v).join(''),idx=s.indexOf('A&B <C>'),point=list[idx],cd=await c.newCDPSession(v)
  let info={receiver:[w,h],viewport:await view(v),file,at:now(),point,delayMs:880,action:'touchStart, wait, touchEnd at the first letter of A&B <C>'}
  if(point){
   let touchPoints=[{x:point.mx,y:point.my,id:1,radiusX:1,radiusY:1}]
   await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});await sleep(880)
   await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(450)
   info.selectedText=await v.evaluate(()=>window.getSelection().toString())
   await v.screenshot({path:dir+'/native-longpress.png'})
  }
  json(dir+'/native-longpress.json',info)
 }finally{await c.close()}
}
globalThis.originalCheck=async()=>{
 if(ctx)await ctx.close()
 al='original/asciiflow-original-site';w=1440;h=900;m=false
 dir='supplement/stock-focus';mkdir(dir);log=[]
 record={startedAt:now(),configuredViewport:{width:w,height:h,isMobile:false,hasTouch:false,deviceScaleFactor:1},tests:{},outputs:{}}
 ctx=await fresh();await pageStart(origin+'/blind/svg/'+al+'/index.html')
 record.actualViewport=await view();snap()
 await newDesk();await tool('box');await drag(60,160,250,300);await textArrow();await shot('drawing')
 await txt('drawing',true);await exp();note('immediate focus',await focus());await undoRedo()
 let u=await txt('undo',true);await exp();note('immediate focus',await focus());await undoRedo(false)
 let r=await txt('redo',true);await exp()
 record.initial={undoOK:compare('undo',baseline('undo'),u),redoOK:compare('redo',baseline('extended'),r)}
 if(r===baseline('extended'))await recover2()
 record.finishedAt=now();snap();say('stock complete',JSON.stringify(record.initial),JSON.stringify(record.recoveryS02))
}
await fnExpr(async()=>{await originalCheck()})
for(let a of aliases)for(let i of [1,2])await phoneSelection(a,i)
info('supplement complete',now())
}else info('Functional batch paused; no additional action taken.')
