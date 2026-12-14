const {run,fs,path,here}=require('./common.cjs')
run(process.argv[2]||'cross-replay',async t=>{
 t.upstream=true;t.report.requests=[]
 const file=path.join(here,process.argv[3]||'share-01',t.a,t.size.join('x'),'original-url.txt')
 const link=fs.readFileSync(file,'utf8')
 await t.init(link,'unmodified-link-in-bundled-original')
 await t.shot('upstream-opens-original-url')
})
