const {launch,settle,path}=require('./harness.cjs')
;(async()=>{let b=await launch()
try{
 for(let dir of ['flow/Q21','session-first-repair/Q21'])for(let s of ['Front','Spare']){
  const p=await b.newPage({viewport:{width:820,height:1150}})
  try{await p.goto(require('url').pathToFileURL(path.resolve(dir+'/'+s+'.svg')).href);await settle(p);await p.screenshot({path:dir+'/'+s+'-independent.png'})}
  finally{await p.close()}
 }
}finally{await b.close()}
})()

