const {aliases,sizes,wait,write,read,time,withBrowser,fs,path}=require('./common.cjs'),controls=require('./controls.cjs');
async function test(a,v,fresh){
 const size=v.join('x'),dir='close-list/'+a+'/'+size+'/',input=(a==='Y15'||a==='Y06'?'replay':'core')+'/'+a+'/'+size+'/H.json'
 fs.mkdirSync(dir,{recursive:true});let b=await fresh(v,'index.html'),log=[],ui=controls(b,log),ev={alias:a,size,configuredViewport:v,...await b.metrics(),input,actions:log,started:time()}
 try{await ui.receive(input);await ui.browse();await wait(500)
 const exit=b.L('button:visible[aria-label*="lose"],button:visible[title*="lose"]').last()
 ev.target=await exit.evaluate(e=>{let r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,q=document.elementFromPoint(x,y);return {x,y,w:r.width,h:r.height,text:e.ariaLabel||e.title,hit:q.tagName,hitClass:q.className,hitIntended:e.contains(q)}})
 await b.p.touchscreen.tap(ev.target.x,ev.target.y);await wait(220)
 ev.remainedOpen=await exit.isVisible();await b.snap(dir+'after-tap.png')
 if(ev.remainedOpen){await ui.hit(ui.by('dialog:visible button:visible','Attendance — 木刻'));await wait(200);ev.recovered=!(await exit.isVisible())}
 ev.final=await ui.text()
 }catch(e){ev.problem=e.message.slice(0,440)}
 ev.finished=time();write(dir+'observed.json',ev);console.log(a,size,ev.target,ev.remainedOpen,ev.recovered,ev.problem);await b.close()
}
;(async()=>{for(let a of aliases)await withBrowser(a,async fresh=>Promise.all(sizes.slice(1).map(v=>test(a,v,fresh))))})()

