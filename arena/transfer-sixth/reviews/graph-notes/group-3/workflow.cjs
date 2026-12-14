const {run,base,origin,fs,path,save,east,west}=require('./common.cjs')
const graph=fs.readFileSync(path.join(base,'judging/graph-review.dot'),'utf8')
async function exportOne(t,id){
 await t.openVisible('#download',t.id.options)
 const [d]=await Promise.all([t.p.waitForEvent('download',{timeout:5200}),t.act('#download')])
 const file=id+'-'+path.basename(d.suggestedFilename())
 await d.saveAs(path.join(t.dir,file))
 t.report.downloads.push({file,suggested:d.suggestedFilename(),bytes:fs.statSync(path.join(t.dir,file)).size})
 await t.dismiss();await t.pause();return file
}
async function pan(t){
 const pos=await t.p.evaluate(()=>{
  const svg=document.querySelector('g.graph').ownerSVGElement, r=svg.getBoundingClientRect()
  for(const u of [.18,.24,.35,.5,.65])for(const v of [.42,.32,.56,.64]){
   const x=Math.round(r.x+r.width*u),y=Math.round(r.y+r.height*v)
   const el=document.elementFromPoint(x,y)
   if(el&&svg.contains(el)&&!el.closest('g.edge,g.node'))return {x,y,tag:el.tagName}
  }
 })
 if(!pos)throw Error('No canvas gap')
 const {x,y}=pos,dx=38,dy=14
 t.event('drag',{...pos,dx,dy,device:t.mobile?'native Chromium touch input':'mouse'})
 if(!t.mobile){
  await t.p.mouse.move(x,y);await t.p.mouse.down();await t.p.mouse.move(x+dx,y+dy,{steps:10});await t.p.mouse.up()
 }else{
  const c=await t.p.context().newCDPSession(t.p)
  for(let k=0;k<=10;k++){await c.send('Input.dispatchTouchEvent',{type:k?'touchMove':'touchStart',touchPoints:[{x:x+dx*k/10,y:y+dy*k/10,id:1}]});await t.pause(19)}
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()
 }
 await t.pause(250)
}
async function dotToggle(t,name){
 if(t.mobile){await t.toDot();await t.shot(name+'-dot');await t.toGraph()}
 else if(t.a==='Y25'){await t.act(t.id.dot);await t.shot(name+'-diagram');await t.act(t.id.dot)}
 else {await t.act(t.id.dot);await t.shot(name+'-dot');await t.act(t.id.diag);await t.shot(name+'-diagram');await t.act(t.id.split)}
 await t.pause(430);await t.shot(name+'-returned')
}
async function openInPlace(t,file){
 if(t.a==='Y24'&&!await t.seen('#open'))t.id.open='#import'
 await t.openVisible(t.id.open)
 const [chooser]=await Promise.all([t.p.waitForEvent('filechooser',{timeout:4500}),t.act(t.id.open)])
 t.event('reopen saved file',file);await chooser.setFiles(path.join(t.dir,file));await t.pause(700);await t.dismiss()
}
async function switchBack(t,name){
 await t.select('west');await t.shot(name+'-west');await t.select('east');await t.shot(name+'-east')
}
async function main(t){
 t.report.requests=[]
 await t.init(origin+'/site/index.html');await t.shot('00-supplied')
 await t.example();await t.shot('01-original')
 await t.dotInput(graph);await t.shot('02-ace');await t.toGraph();await t.shot('02-graph')
 await exportOne(t,'02-dot')
 await t.toDot();await t.act('#editor .ace_scroller',{x:32,y:20});await t.key('Control+z');await t.pause(650);await t.shot('02-undo')
 await t.key('Control+Shift+z');await t.pause(650);await t.shot('02-redo');await t.toGraph()
 if((await t.read()).dot!==graph){t.report.firstFailures.push('original Undo/Redo');await t.dotInput(graph);await t.toGraph();t.report.recovery.push('re-entered working graph')}
 await t.select('east');await t.shot('03-east');await t.note(east);await t.shot('04-first')
 await t.select('west');await t.shot('04-west-blank');await t.note(west);await t.shot('04-west')
 await switchBack(t,'04-reselect')
 if(!t.mobile){
  await t.act('#note');await t.key('Shift+Tab');await t.shot('04-backtab');await t.key('Tab');await t.shot('04-tab')
 }
 await t.toDot();await t.act('#editor .ace_scroller',{x:28,y:12});await t.key('Control+Home');await t.type('// review position\n');await t.pause(750)
 await t.shot('05-changed-source');await t.toGraph();await t.shot('05-rerendered')
 await t.toDot();await t.act('#editor .ace_scroller',{x:29,y:14});await t.key('Control+z');await t.pause(710)
 await t.shot('05-undo');await t.toGraph();await t.shot('05-back');await switchBack(t,'05-reselect')
 await t.engine('neato');await t.shot('06-neato')
 await t.act(t.id.zin);await t.pause(260);await t.shot('06-zoom')
 await pan(t);await t.shot('06-pan');await dotToggle(t,'06-switch')
 await t.act(t.id.fit);await t.pause(330);await t.shot('06-fit');await switchBack(t,'06-after')
 const file=await t.transfer('07-original');await t.shot('07-saved')
 await t.select('west');await t.engine('dot');await t.shot('07-other')
 await openInPlace(t,file);await t.shot('07-reopened');await switchBack(t,'07-check')
 const sent=await t.transfer('08-portable');await t.receive(sent);await t.shot('08-received')
 await t.act('#note');await t.key('Control+End');await t.key('Shift+Home');await t.type('已核，保留原圖');await t.pause(360);await t.shot('09-edited')
 await t.key('Control+z');await t.pause(310);await t.shot('09-undo')
 await t.key('Control+Shift+z');await t.pause(310);await t.shot('09-redo')
 if((await t.read()).note!=='Draft, "北場"\n已核，保留原圖'){
  t.report.firstFailures.push('Check textarea Undo/Redo output');await t.note('Draft, "北場"\n已核，保留原圖');await t.shot('09-retyped');t.report.recovery.push('entered edited note again')
 }
 await switchBack(t,'09-reselect')
 const edited=await t.transfer('09-edited');await t.receive(edited,'second-receiver');await t.shot('09-reopened')
 await switchBack(t,'09-verified');await t.transfer('09-final');await t.shot('09-exported')
 await t.toDot();await t.act('#editor .ace_scroller',{x:24,y:11});await t.key('Control+f');await t.pause(400)
 if(await t.seen('.ace_search input')){await t.key('Control+a');await t.type('east -> north');await t.key('Enter');await t.pause(200);await t.shot('12-ace-target');await t.key('Escape')}
 await t.toGraph();await t.shot('12-workspace')
 await exportOne(t,'12-final')
}
module.exports={main,pan,exportOne,graph}
if(require.main===module)run(process.argv[2]||'work-replay',main)
