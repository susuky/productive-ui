const {fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}=require('./base.cjs'),{flow}=require('./flow.cjs')
const input='digraph positions {\n  x [pos="0,0!"];\n  y [pos="72,72!"];\n  z [pos="144,0!"];\n  x -> y; y -> z; x -> z;\n}'
async function extras(b,a,folder,hostPath,corePath){
 const orig=a=='original/product',dir=folder+'/'+(orig?'original':a),t={...logInit(),steps:[],engineRuns:{},time:new Date().toISOString()}
 fs.mkdirSync(dir,{recursive:true})
 const original=JSON.parse(fs.readFileSync(hostPath+'/original/trace.json','utf8')),u=original.shareURL
 let x
 try{
  x=await flow(b,a,sizes[0],dir,t,u);await x.shotLog('01-open-legacy')
  if(!orig){
   let report=await x.saveReview('legacy');t.legacy=report;t.legacyDot=JSON.parse(fs.readFileSync(report,'utf8')).dot===dot
   let old=JSON.parse(fs.readFileSync(corePath+'/'+a+'-1440/trace.json','utf8'))
   let chosen=old.downloads.find(d=>d.name=='07-saved')
   if(chosen){await x.open(chosen.path);if(await x.l('dialog[open] #proceed').isVisible())await x.act('#proceed')
   await x.wait(430);await x.shotLog('02-open-review');let file=await x.saveReview('local-file');let info=JSON.parse(fs.readFileSync(file,'utf8'));t.local={file,selected:info.selected,engine:info.engine,dot:info.dot===dot,notes:info.notes}}
   await x.ctx.close();x=await flow(b,a,sizes[0],dir,t);await x.view('split')
  }
  await x.input(input);await x.wait(orig?1750:800);await x.shotLog('03-source');t.input=input
  const options=await x.l('#engine select option').evaluateAll(nodes=>nodes.map(n=>n.value))
  for(const opt of options){
   await x.engine(opt);await x.wait(145)
   const svgNames=await x.l('g.node title').allTextContents();let result={names:svgNames,edges:await x.l('g.edge title').allTextContents(),message:await x.l('#review').innerText()}
   if(a=='Y14'&&!await x.l('#download').isVisible())await x.act('#export')
   if(svgNames.length===3&&await x.l('#download').isVisible())result.download=await x.dl('#download','engine-'+opt).catch(e=>{result.error=e.message})
   t.engineRuns[opt]=result;await x.shot('engine-'+opt)
  }
  console.log(a,t.legacyDot,t.local?.selected,Object.entries(t.engineRuns).map(([k,v])=>k+' '+v.names.length+'/'+v.edges.length).join('; '),t.errors.map(e=>e.slice(0,90)))
 }catch(e){t.issue=e.stack;console.error(a,String(e).slice(0,220));if(x)await x.shot('blocked')}
 finally{if(x)await x.ctx.close();save(dir+'/trace.json',t)}
}
;(async()=>{let b=await launch();for(let a of process.argv.slice(5))await extras(b,a,process.argv[2],process.argv[3],process.argv[4]);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
