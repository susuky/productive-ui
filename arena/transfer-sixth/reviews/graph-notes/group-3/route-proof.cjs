const {run,origin,path,save,fs,base}=require('./common.cjs')
const graph=fs.readFileSync(path.join(base,'judging/graph-review.dot'),'utf8')
run(process.argv[2]||'route-replay',async t=>{
 t.upstream=!!process.env.UPSTREAM;t.report.requests=[]
 await t.init(origin+'/site/index.html',t.upstream?'original':'sender')
 await t.dotInput(graph);await t.toGraph();await t.engine('neato');await t.shot('before')
 const p=t.p
 const c=await p.context().newCDPSession(p)
 await c.send('Profiler.enable');await c.send('Profiler.startPreciseCoverage',{callCount:true,detailed:true})
 await t.act('#share');await t.pause(320);await t.loc('#shareurl').waitFor({state:'visible'})
 const trace=await c.send('Profiler.takePreciseCoverage');await c.send('Profiler.stopPreciseCoverage');await c.detach()
 const paths=[]
 for(const s of trace.result){
  if(!s.url.match(/site\/(review|main|lz-string.min)\.js$/))continue
  const file=(t.upstream?'upstream/':'')+s.url.split('/').pop()
  const src=fs.readFileSync(path.join(t.root,file.replace('upstream/lz-','lz-')),'utf8')
  const line=i=>src.slice(0,i).split('\n').length
  const functions=s.functions.filter(f=>f.ranges[0].count>0).map(f=>{
   const r=f.ranges[0]
   return {name:f.functionName,calls:r.count,from:line(r.startOffset),to:line(r.endOffset),entry:src.slice(r.startOffset,Math.min(r.endOffset,r.startOffset+104)),missed:f.ranges.filter(r=>!r.count).map(r=>[line(r.startOffset),line(r.endOffset)])}
  })
  paths.push({url:s.url,functions})
 }
 t.report.trace=paths;t.report.url=await t.loc('#shareurl').inputValue();await t.shot('active')
 await t.init(t.report.url,'receiver');await t.shot('received')
})
