globalThis.phoneScreen=async (a,i)=>{
 al=a;[w,h]=sizes[i];m=true;dir='functional/'+a+'/'+w+'x'+h
 let run=JSON.parse(fs.readFileSync(dir+'/run.json')),file=run.outputs['extended-file'].file
 let {c,v,url}=await isolated(file)
 try{
  await v.goto(url);await sleep(400);let g=await glyphs(v,true),list=g.letters,s=list.map(q=>q.v).join(''),idx=s.indexOf('A&B <C>'),point=list[idx],cd=await c.newCDPSession(v)
  let info={receiver:[w,h],viewport:await view(v),file,at:now(),point,delayMs:880,action:'touchStart, wait, touchEnd at the first letter of A&B <C>'}
  if(point){
   let touchPoints=[{x:point.mx*info.viewport.scale,y:point.my*info.viewport.scale,id:1,radiusX:1,radiusY:1}]
   info.screenTarget=touchPoints[0];await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});await sleep(880)
   await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(450)
   info.selectedText=await v.evaluate(()=>window.getSelection().toString())
   await v.screenshot({path:dir+'/screen-longpress.png'})
  }
  json(dir+'/screen-longpress.json',info)
 }finally{await c.close()}
}
for(let a of aliases)for(let i of [1,2])await phoneScreen(a,i)
info('Screen touch check complete',now())
