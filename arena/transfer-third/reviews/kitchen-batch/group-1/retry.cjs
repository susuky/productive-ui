const {fs,path,root,load,products,sizes,input,settle,snapshot,open,run,save}=require('./common.cjs')
const {plan}=require('./planv3.cjs')
const dir=process.argv[2]||'retry'
run(async b=>{fs.mkdirSync(dir,{recursive:true});for(const v of products){for(const size of sizes){
 if(!fs.existsSync('visual/'+v.alias+'-'+size.join('x')+'-error.log'))continue
 const f=dir+'/'+v.alias+'-'+size.join('x'), p=await open(b,v,size),u=plan(p,v,f)
 try{await settle(p,600);await snapshot(p,f+'-initial');await u.recipes();await snapshot(p,f+'-import');await u.four();await u.choose(1);await u.edit(-1);await settle(p,800);await snapshot(p,f+'-active')
 const read=await u.read();console.log(f,read.match(/(?:spinbutton|textbox).*$/m)?.[0],read.match(/checkbox "白米.*$/m)?.[0])
 }catch(e){console.log(f,String(e));await snapshot(p,f+'-error');fs.writeFileSync(f+'-error.log',String(e))}finally{await p.context().close()}
}}})
