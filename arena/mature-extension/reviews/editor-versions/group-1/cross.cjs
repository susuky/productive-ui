const {run,order,path,base,write,fs,out,data,fixture,wait}=require('./common.cjs'),{hit,file,btns}=require('./controls.cjs'),{open,close,ann,transfer,select,has,fixtureFile}=require('./stages.cjs'),{attempt,observe,baseline,record,reload}=require('./core.cjs')
const sentinel=path.join(out,'inputs','sentinel.json'),invalid=path.join(out,'inputs','invalid.json')
write('inputs/sentinel.json',{draft:data.sentinelDraft,versions:[data.sentinelVersion]});write('inputs/invalid.json',data.invalid)
async function take(c,src,real){
 await baseline(c)
 await transfer(c,sentinel,'sentinel-first')
 await observe(c,'sentinel-first');await record(c,'before')
 if(real){
 await transfer(c,src,'cancelled',false)
 await observe(c,'cancelled');await record(c,'after-cancel')
 await open(c);await file(c,/^Import JSON/,invalid)
 await c.snap('invalid');await observe(c,'invalid')
 let ds=c.p.locator('dialog[open]')
 if(await ds.count()>1){
 let l=ds.last().getByRole('button',{name:/^(Close|Cancel)$/i})
 if(await l.count())await hit(c,l.first());else await c.p.keyboard.press('Escape')
 }
 await record(c,'after-invalid')
 }
 await transfer(c,src,'received-first')
 await observe(c,'received-first')
 let d=await record(c,'accepted')
 await reload(c,'reload')
 let r=await record(c,'after-reload')
 console.log(c.dir,d.obj.versions.map(x=>x.id),d.obj.draft===data.draft,r.obj.draft===data.baseline)
}
run(async fresh=>{
 let source=process.argv[2]||'core',dest=process.argv[3]||'cross'
 for(let a of process.argv.length>4?process.argv.slice(4):order){
 const dir=path.join(out,source,a,'1440x900','downloads','outgoing')
 if(!fs.existsSync(dir)){console.log('no outgoing',a);continue}
 let f=path.join(dir,fs.readdirSync(dir)[0])
 for(let [key,src,real] of [['actual',f,true],['fixture',fixtureFile,false]]){
 let c=await fresh(a,0,dest+'-'+key)
 await attempt(c,async cur=>take(cur,src,real))
 }
 }
})
