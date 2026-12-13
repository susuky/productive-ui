const {browserRun,openProduct,entries,sizes,fs,path}=require('./base.cjs'),flow=require('./flow.cjs')
function fileFrom(dir,kind){let src=path.resolve(dir,"native",kind);return path.join(src,fs.readdirSync(src)[0])}
function originalDesktop(a){return (a==="V02"?"retry":"views")+"/"+a+"/1440x900"}
async function transfer(x,f,work){
const {dir,p,alias,phone,sz,snap,wait,record}=x
let tree=await f.chooseFile(work)
if(!tree.includes('19.417476'))throw Error('incorrect received u01')
if(!phone){await f.download("standards");await f.download("results");await f.download("work");return}
async function visible(l,tag){
await f.reveal(l);await wait(200)
let box=await l.boundingBox(),visible=await l.evaluate(el=>{let b=el.getBoundingClientRect();let a=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return !!a&&(el.contains(a)||a.contains(el))})
record('visible-test',{tag,box,visible})
await snap(tag)
return visible}
await visible(p.getByText(/0\.0206/).first(),'received-fit')
await visible(f.field('s3'),'received-s3')
await f.edit('s3','0.70','back-s3')
async function state(tag,fit){
await snap(tag)
await wait(1300)
await visible(f.R('row',/u03/),tag+'-predictions')
await visible(p.getByText(fit).first(),tag+'-fit')
}
await state("back-70",/0\.02(?!\d)/)
await f.toggle();await state('allSix',/0\.025/)
await f.toggle();await state('excludedS5',/0\.02(?!\d)/)
await f.download('standards');await f.download('results')
}
module.exports={fileFrom,originalDesktop,transfer}
if(require.main===module)browserRun(async b=>{for(const e of entries.filter(e=>!process.env.FILTER||process.env.FILTER.includes(e.alias))){
const work=fileFrom(originalDesktop(e.alias),'work'),pages=[]
for(const sz of sizes.filter(sz=>!process.env.ONLY||process.env.ONLY.includes(sz.join('x'))))pages.push(await openProduct(b,e,sz,(process.env.ROUND||'receive')+'/'+e.alias+'/'+sz.join('x')))
await Promise.all(pages.map(async x=>{const f=flow(x)
try{await transfer(x,f,work);console.log(x.dir,'done')}
catch(err){x.record('exception',err.message);console.log(x.dir,err.message.slice(0,300));await x.snap('error')}
finally{await x.ctx.close()}}))
}})
