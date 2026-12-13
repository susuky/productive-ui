const V=require('./flow-lib.cjs'),{fs,path,root,spec,order,dot,nd,na,save,run,ctx,open,mobile,by,txt,snap,act,btn,note,sleep,press,loadFile,selectNode,editNote,revised,correction,readNote,status,pick,trace,editor,writeDOT,dl,handoff,format}=V
const dir=process.argv[2]||'journey',filter=process.argv.slice(3)
async function journey(a){
 let f=dir+'/'+a+'/',c=await ctx(1440,900),phone=await ctx(390,844),p=await open(c,a),q,log=[]
 const step=async(k,fn,pg=p)=>{try{let value=await fn();log.push({k,ok:true,value})}catch(e){log.push({k,ok:false,issue:e.message.split('\n')[0]});save(f+k+'-fail.txt',e.stack);if(!pg.isClosed())await snap(pg,f+k+'-fail')}save(f+'steps.json',log)}
 try{
 await step('import',async()=>{await loadFile(p,a,root+'/original/exhibit.dot');await pick(p,a,'review_design');return status(p,a,f+'start')})
 await step('loop',()=>trace(p,a,f))
 await step('design',async()=>{await pick(p,a,'review_design');await editNote(p,a,nd+'?');await correction(p,a,nd);return status(p,a,f+'design')})
 await step('access',async()=>{await pick(p,a,'review_access');await editNote(p,a,na);return status(p,a,f+'access')})
 await step('relabel',async()=>{await pick(p,a,'review_design');await writeDOT(p,revised);return status(p,a,f+'relabel')})
 await step('zoom',async()=>{await press(p,btn(p,'Zoom in'));await press(p,btn(p,'Zoom in'));await sleep(p,800);return status(p,a,f+'zoom')})
 await step('export',()=>handoff(p,a,f))
 await step('reopen',async()=>{save(f+'address.txt',p.url());await p.close();p=await open(c,a);return status(p,a,f+'reopen')})
 await step('reload-file',async()=>{await loadFile(p,a,f+'transfer.json');return status(p,a,f+'reload-file')})
 await step('access-again',async()=>{await pick(p,a,'review_access');let v=await status(p,a,f+'access-again');await pick(p,a,'review_design');return v})
 for(let ext of ['svg','png'])await step(ext,()=>format(p,ext,f))
 q=await open(phone,a)
 await step('transfer',async()=>{await loadFile(q,a,f+'transfer.json');return status(q,a,f+'received')},q)
 await step('phone-edit',async()=>{await pick(q,a,'review_access');let before=await status(q,a,f+'phone-access');await correction(q,a,na+'\n已交接');let after=await status(q,a,f+'phone-revised');await pick(q,a,'review_design');let design=await status(q,a,f+'phone-design');await handoff(q,a,f+'phone-');return {before,after,design}},q)
 }finally{await c.close();await phone.close();console.log(a,JSON.stringify(log.map(x=>[x.k,x.ok?x.value?.note??'ok':x.issue])))}}
run(async()=>{for(let a of order)if(!filter.length||filter.includes(a))await journey(a)})
