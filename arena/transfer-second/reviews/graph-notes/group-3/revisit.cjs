const B=require('./base.cjs'),V=require('./flow-lib.cjs'),{fs,path,root,spec,order,dot,nd,na,save,run,ctx,open,mobile,by,txt,snap,act,btn,note,sleep,press,loadFile,selectNode,editNote,revised,correction,readNote,status,pick,trace,editor,writeDOT,dl,handoff,format}=V
const inputs=process.argv.slice(2)
async function checkURL(a,k,w,h){
 let c=await ctx(w,h),p=await c.newPage(),t='journey/'+a+'/',f='revisit/'+a+'/'+k+'-'+w
 try{
 let link=fs.readFileSync(t+k+'.txt','utf8').replace(/^http:\/\/127\.0\.0\.1:\d+\//,B.base)
 p.setDefaultTimeout(3000);await p.goto(link);await p.evaluate(()=>document.fonts.ready);await sleep(p,1550)
 let s=await status(p,a,f)
 console.log(a,k,w,s.selected.join('').trim(),s.note===nd)
 }catch(e){save(f+'-error.txt',e.stack);console.log(a,k,w,e.message.split('\n')[0])}
 finally{await c.close()}
}
async function checkOutput(a){
 const c=await ctx(1440,900),x=await c.newPage(),t='journey/'+a+'/',f='revisit/'+a+'/'
 try{for(let ext of ['svg','png']){
 let file=path.resolve(t+'output.'+ext)
 if(!fs.existsSync(file))continue
 await x.goto(require('url').pathToFileURL(file).href);await sleep(x,320)
 await x.screenshot({path:f+ext+'-opened.png'})
 save(f+ext+'-opened.txt',await x.locator(':root').ariaSnapshot())
 }}finally{await c.close()}}
run(async()=>{for(let a of order){if(inputs.length&&!inputs.includes(a))continue;await Promise.all([checkURL(a,'link',390,844),checkURL(a,'address',1440,900),checkURL(a,'link',1440,900)]);await checkOutput(a)}})

