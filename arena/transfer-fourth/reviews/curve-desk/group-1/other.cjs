const {browserRun,openProduct,entries,sizes,fs,path}=require('./base.cjs'),flow=require('./flow.cjs'),{originalDesktop,fileFrom}=require('./handoff.cjs')
async function fromEmpty(x,f){
await f.newAnalysis()
await f.loadCSV([0]);await x.snap('standards-only')
await f.loadCSV([1]);await x.snap('both-original')
await f.download('standards','both-standards');await f.download('results','both-results')
await f.chooseFile(fileFrom(originalDesktop(x.alias),'work'));await f.download('standards','resumed-standards');await f.download('results','resumed-results')
}
async function fromCSV(x,f){
await f.loadCSV([0],[fileFrom(originalDesktop(x.alias),'standards')]);await x.snap("from-csv");await f.download('standards')
}
async function natural(x,f){
const {p,record,snap,wait,alias,phone}=x,l=f.field('s3')
if(phone||alias==='V02')await f.trigger(l,'first ordinary edit')
else{let tabs=0;while(!(await l.evaluate(el=>el===document.activeElement))&&tabs<65){await p.keyboard.press("Tab");tabs++}record('tabs',tabs)}
await wait(120);record("ordinary-focus",await f.active());await p.keyboard.type('0.76',{delay:48});record("ordinary-typed",await f.active());await snap("ordinary-first")
let received=await f.active()
if(received.value!=='0.76'&&received.target==='INPUT'){
await p.keyboard.press("End");await p.keyboard.press("Backspace");for(let n=1;n<received.value.length;n++)await p.keyboard.press("Backspace")
await p.keyboard.type('0.76',{delay:48});record('clear-and-type',await f.active());await snap("ordinary-second")}
await p.keyboard.press("Enter");await wait(350);await snap('committed')
await f.reverse('undo')
}
browserRun(async b=>{for(const e of entries.filter(e=>!process.env.FILTER||process.env.FILTER.includes(e.alias))){
const cases=[['empty',sizes[0],fromEmpty],['reimport',sizes[0],fromCSV],...sizes.map(s=>['natural',s,natural])].filter(([test])=>!process.env.TEST||process.env.TEST.includes(test))
await Promise.all(cases.map(async ([test,sz,fn])=>{const x=await openProduct(b,e,sz,(process.env.OTHER||'other')+'/'+e.alias+'/'+test+'-'+sz.join('x')),f=flow(x)
try{await fn(x,f);console.log(x.dir,"done")}
catch(err){x.record('exception',err.message);console.log(x.dir,err.message.slice(0,260));await x.snap("error")}
finally{await x.ctx.close()}}))}})
