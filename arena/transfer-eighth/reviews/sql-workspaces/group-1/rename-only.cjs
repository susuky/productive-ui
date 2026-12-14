const {aliases,sizes,wait,write,read,time,withBrowser,fs,path}=require('./common.cjs'),controls=require('./controls.cjs'),{execFileSync}=require('child_process');
const {A,B}=read('../../judging/queries.json')
async function run(a,v,fresh){
 const size=v.join('x'),dir='rename-only/'+a+'/'+size+'/',input=(a==='Y15'?'replay':'core')+'/'+a+'/'+size+'/two-drafts.json'
 fs.mkdirSync(dir,{recursive:true})
 const b=await fresh(v,'index.html'),log=[],ui=controls(b,log),ev={alias:a,size,configuredViewport:v,...await b.metrics(),input,actions:log,started:time(),evidence:['SW04-method.md',input]}
 try {
  await ui.receive(input);await ui.choose(B.originalName);await ui.save(B.name,'',true)
  ev.renamed=await b.L('body').innerText()
  if(a==='Y15'){await ui.hit('#edit-query');await ui.hit('#remove-query')}
  if(a==='Y01')await ui.hit('#remove-query')
  if(a==='Y06'){await ui.hit('#more');await ui.hit(ui.by('button:visible','Remove query'))}
  if(a==='Y34'){await ui.hit('#more');await ui.hit('#remove')}
  await wait(150);ev.removal=await b.L('body').innerText();await ui.hit(ui.by('button:visible','Undo'));await wait(130)
  if(await ui.text()!==B.currentSQL)await ui.choose(B.name)
  ev.afterUndo=await b.L('body').innerText();ev.sql=await ui.text()
  await b.snap(dir+'undo.png');await ui.choose(A.name);let f=dir+'renamed.json';await ui.send(f);ev.evidence.push(f,dir+'undo.png')
  const r=ev.parsed=JSON.parse(execFileSync('python3',['verify.py',f,'undo'],{encoding:'utf8'}))
  ev.status=r.draftsMatch&&r.databaseMatches&&r.currentMatches&&ev.sql===B.currentSQL?'pass':'fail'
 }catch(e){ev.status='blocked';ev.firstException=e.message;await b.snap(dir+'blocked.png')}
 ev.finished=time();write(dir+'observed.json',ev);console.log(a,size,ev.status,ev.firstException?.slice(0,160)||'');await b.close()
}
;(async()=>{for(let a of aliases)await withBrowser(a,async fresh=>Promise.all(sizes.map(v=>run(a,v,fresh))))})()

